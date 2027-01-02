import '../tema.dart';
import '../tema_renkleri.dart';
import '../widgets/cikartma.dart';
import '../widgets/kalem_simgeleri.dart';
import '../widgets/simgeler.dart';
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:wakelock_plus/wakelock_plus.dart';
import '../widgets/girdi.dart';
import '../models/ogrenci.dart';
import '../services/mac_durumu.dart';
import '../services/demo_modu.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';
import '../utils/bekleyen_yazma.dart';
import '../widgets/sus_daireleri.dart';
import '../widgets/yardim_diyalogu.dart';
import '../dil.dart';

class TakimBilgi {
  final String isim;
  final String renkAdi;
  final Color renk;
  final List<Ogrenci> oyuncular;
  /// Dağılım ekranında öğretmen dokunarak değiştirebilir.
  Ogrenci? kaptan;
  int skor;

  TakimBilgi({
    required this.isim,
    required this.renkAdi,
    required this.renk,
    required this.oyuncular,
    this.kaptan,
    this.skor = 0,
  });
}

class _SuruklenenOgrenci {
  final Ogrenci ogrenci;
  final int kaynakTakimIndex;
  _SuruklenenOgrenci({required this.ogrenci, required this.kaynakTakimIndex});
}

class _Ceza {
  /// Mola sürerken oyuncu sürüklenirse yeni takıma taşınır (rozet doğru
  /// takımda görünsün, denetim #6 skor #5).
  int takimIndex;
  final Ogrenci oyuncu;
  int kalanSaniye;
  late Timer timer;
  /// MacDurumu'ndaki kaydı: ekrandan çıkınca mola silinmesin (denetim #5 D7).
  final MacMolasi kayit;

  _Ceza({required this.takimIndex, required this.oyuncu, required this.kayit})
      : bitis = kayit.bitis,
        kalanSaniye = _kalan(kayit.bitis);
  final DateTime bitis;

  static int _kalan(DateTime bitis) =>
      ((bitis.difference(MacDurumu.saat()).inMilliseconds / 1000).ceil()).clamp(0, 120);
}

class SkorEkrani extends StatefulWidget {
  final List<TakimBilgi> takimlar;
  const SkorEkrani({super.key, required this.takimlar});

  @override
  State<SkorEkrani> createState() => _SkorEkraniState();
}

class _SkorEkraniState extends State<SkorEkrani> with TickerProviderStateMixin, WidgetsBindingObserver {
  /// Yalnız ekranı saniyede bir tazeler. Sürenin kendisi MacDurumu'nda,
  /// bitiş anına bağlı tutulur (denetim #4 Y4, #5 Y3): ekran kapanınca,
  /// sayfa yenilenince ya da Sınıflarım bandından duraklatılınca bile tek
  /// doğru değer orada.
  Timer? _timer;
  final MacDurumu _mac = MacDurumu();
  int get _kalanSaniye => _mac.kalanSaniye;
  int get _toplamSaniye => _mac.toplamSaniye;
  bool get _timerCalisiyor => _mac.timerCalisiyor;
  bool get _timerBitti => _mac.timerBitti;
  /// Bitişi bu ekran açıkken mi gördük? Ekran dışında biten süre için alarm
  /// MacDurumu'nda zaten çaldı; dönüşte kırmızı katman yeniden açılmaz.
  bool _gorulenBitti = false;
  late AnimationController _pulseCtrl;
  final List<_Ceza> _cezalar = [];
  /// Sunum modu: tablet/projeksiyon için tam ekran, devasa skor, dokununca
  /// +1 (Sabri'nin listesi #1, 2026-09-05). Ekran uyanık tutulur.
  bool _sunum = false;
  /// Süre bitti uyarısı (tam ekran kırmızı, titreşim, düdük) — iki modda da.
  bool _alarmGoster = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // Açıkken molaları bu ekran bitirir; MacDurumu ekran dışını üstlenir.
    MacDurumu.skorEkraniSayisi++;
    _pulseCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 600));
    // Düdük sessiz modda da çalsın ama müziği kesmesin (denetim #4 Y5);
    // ayrıntı MacDurumu.sesBaglaminiKur'da.
    unawaited(MacDurumu.sesBaglaminiKur());
    // Ekran dışındayken dolmuş olabilir: önce bitir (alarm orada bir kez
    // çalar), sonra "görüldü" say ki katman dönüşte yeniden açılmasın.
    _mac.kontrolEt();
    _gorulenBitti = _mac.timerBitti;
    _mac.addListener(_macDegisti);
    if (_mac.timerCalisiyor) _sayaciKur();
    _uyanikligiAyarla();
    _molalariGeriYukle();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // Arka plandan dönünce süreyi hemen duvar saatine göre tazele; bittiyse
    // alarmı bir kez çal.
    if (state == AppLifecycleState.resumed && _timerCalisiyor) {
      _tik();
    }
  }

  /// Süreyi bitiş anından hesaplar; dolduysa MacDurumu bitirir ve
  /// dinleyici (_macDegisti) kırmızı katmanı açar.
  void _tik() {
    if (_mac.kontrolEt()) return;
    setState(() {
      if (_kalanSaniye <= 10 && _kalanSaniye > 0 && !_pulseCtrl.isAnimating) _nabizBaslat();
    });
  }

  void _sayaciKur() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) => _tik());
  }

  /// Süre başka yerden de değişebilir (bant ⏸/▶, ekran dışında bitiş);
  /// ekran her değişimde MacDurumu'ndan tazelenir.
  void _macDegisti() {
    if (!mounted) return;
    final yeniBitti = _mac.timerBitti && !_gorulenBitti;
    _gorulenBitti = _mac.timerBitti;
    if (_mac.timerCalisiyor) {
      if (!(_timer?.isActive ?? false)) _sayaciKur();
    } else {
      _timer?.cancel();
      if (!_alarmGoster) _pulseCtrl.reset();
    }
    _uyanikligiAyarla();
    if (yeniBitti) {
      _sureBittiAlarmi();
    } else {
      setState(() {});
    }
  }

  @override
  void dispose() {
    // Süre ve molalar MacDurumu'nda zaten kayıtlı; çıkışta kaydedilecek bir
    // şey yok (eskiden yalnız burada kaydediliyordu, denetim #5 Y3).
    _mac.removeListener(_macDegisti);
    MacDurumu.skorEkraniSayisi--;
    WidgetsBinding.instance.removeObserver(this);
    _timer?.cancel();
    _pulseCtrl.dispose();
    for (var c in _cezalar) { c.timer.cancel(); }
    if (_uyanik) unawaited(WakelockPlus.disable());
    super.dispose();
  }

  /// Süre akarken hazır süre çipine ya da Sıfırla'ya yanlışlıkla dokunmak
  /// maç süresini sorgusuz siliyordu (denetim #6 skor #2).
  Future<bool> _akanSureyiBozmaOnayi() async {
    if (!_mac.timerCalisiyor) return true;
    final evet = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev('Süre çalışıyor', 'Timer is running')),
        content: Text(cev('Kalan süre silinip yeni süre kurulacak. Emin misin?', 'The remaining time will be cleared and a new timer set. Are you sure?')),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(cev('Vazgeç', 'Cancel'))),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: Text(cev('Evet', 'Yes'))),
        ],
      ),
    );
    return evet == true && mounted;
  }

  Future<void> _sureAyarla(int saniye) async {
    if (await _akanSureyiBozmaOnayi()) _mac.sureAyarla(saniye);
  }

  void _baslaDurdur() {
    if (_timerBitti) return;
    // Süre seçilmeden BAŞLAT: MacDurumu varsayılan 1 dakikayla başlatır.
    _mac.baslaDurdur();
    // Nabız animasyonu süre boyunca değil yalnız son 10 sn'de: 60 fps
    // sürekli çizim 10 dk'lık maçta tableti ısıtıyordu (denetim #3 O1).
    if (_timerCalisiyor && _kalanSaniye <= 10) _nabizBaslat();
  }

  Future<void> _sifirla() async {
    if (await _akanSureyiBozmaOnayi()) _mac.sifirla();
  }

  String _sureFmt(int saniye) {
    final m = saniye ~/ 60;
    final s = saniye % 60;
    return "${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}";
  }

  /// Süre bitince: tam ekran kırmızı katman. Eskiden yalnız sayaç kırmızıya
  /// dönüyordu; salonda kimse fark etmiyordu. Düdük ve titreşim
  /// MacDurumu.alarmCal'da: ekran dışında bitse de bir kez çalsın
  /// (denetim #5 O3).
  void _sureBittiAlarmi() {
    setState(() => _alarmGoster = true);
    _nabizBaslat();
  }

  /// "Hareketi azalt" açıksa alarm/son 10 sn nabzı yok; kırmızı katman
  /// sabit kalır (denetim #6 görsel #2).
  void _nabizBaslat() {
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return;
    _pulseCtrl.repeat(reverse: true);
  }

  void _sunumuAcKapa() {
    setState(() => _sunum = !_sunum);
    _uyanikligiAyarla();
  }

  /// Ekran uyanık: sunum modunda ve süre çalışırken. Eskiden yalnız sunumda
  /// açıktı; normal skor ekranında süre akarken telefon kilitleniyor,
  /// bitiş düdüğü sessiz modda titreşime düşüyordu (denetim #6 skor #1).
  bool _uyanik = false;
  void _uyanikligiAyarla() {
    final istenen = _sunum || _mac.timerCalisiyor;
    if (istenen == _uyanik) return;
    _uyanik = istenen;
    unawaited((istenen ? WakelockPlus.enable() : WakelockPlus.disable()).catchError((_) {}));
  }

  void _cezaVer(int takimIndex) {
    final t = widget.takimlar[takimIndex];
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          OzelSimgeWidget(OzelSimge.mola, color: ctx.renk.tehlike, size: 22),
          const SizedBox(width: 8),
          Expanded(child: Text(cev("2 dk Mola — ${renkGoster(t.renkAdi)}", "2 min Break — ${renkGoster(t.renkAdi)}"))),
        ]),
        content: SizedBox(
          width: double.maxFinite,
          child: ListView.builder(
            shrinkWrap: true,
            itemCount: t.oyuncular.length,
            itemBuilder: (context, i) {
              final o = t.oyuncular[i];
              // Zaten cezalı mı?
              final zatenCezali = _cezalar.any((c) => c.oyuncu.id == o.id);
              return ListTile(
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                leading: CinsiyetSimgesi(o.isMale, boyut: 18),
                title: Text(o.gorunenAd, style: TextStyle(
                    color: zatenCezali ? ctx.renk.metinUcuncul : ctx.renk.metin,
                    fontWeight: FontWeight.w700)),
                trailing: zatenCezali
                    ? Text(cev("Molada", "On break"), style: TextStyle(color: ctx.renk.tehlike, fontSize: 13, fontWeight: FontWeight.w700))
                    : null,
                enabled: !zatenCezali,
                onTap: () {
                  Navigator.pop(ctx);
                  _cezaBaslat(takimIndex, o);
                },
              );
            },
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("İptal", "Cancel")),
          ),
        ],
      ),
    );
  }

  void _cezaBaslat(int takimIndex, Ogrenci oyuncu) {
    final ceza = _Ceza(takimIndex: takimIndex, oyuncu: oyuncu, kayit: _mac.molaEkle(takimIndex, oyuncu.id));
    setState(() => _cezaIzle(ceza));
  }

  void _cezaIzle(_Ceza ceza) {
    ceza.timer = Timer.periodic(const Duration(seconds: 1), (t) {
      setState(() {
        ceza.kalanSaniye = _Ceza._kalan(ceza.bitis);
        if (ceza.kalanSaniye <= 0) {
          t.cancel();
          _cezalar.remove(ceza);
          _mac.molaKaldir(ceza.kayit);
          _cezaBittiUyari(ceza.takimIndex, ceza.oyuncu, ceza.bitis);
        }
      });
    });
    _cezalar.add(ceza);
  }

  /// Ekrandan çıkıp dönünce süren molalar kaldığı yerden devam eder
  /// (denetim #5 D7). Ekran dışındayken bitenler sessizce düşer: oyuncu
  /// oyuna dönmüş sayılır.
  void _molalariGeriYukle() {
    for (final m in _mac.molalar) {
      // Mola sürerken oyuncu başka takıma sürüklenmiş olabilir: önce kayıtlı
      // takımda, sonra diğerlerinde ara (eskiden mola sessizce siliniyordu,
      // denetim #6 skor #5; MacDurumu._oyuncuBul ile aynı sıra).
      int? takim;
      Ogrenci? oyuncu;
      final sira = [
        if (m.takimIndex < widget.takimlar.length) m.takimIndex,
        for (var i = 0; i < widget.takimlar.length; i++)
          if (i != m.takimIndex) i,
      ];
      for (final i in sira) {
        final o = widget.takimlar[i].oyuncular.where((o) => o.id == m.oyuncuId).firstOrNull;
        if (o != null) {
          takim = i;
          oyuncu = o;
          break;
        }
      }
      if (oyuncu == null || takim == null || !m.bitis.isAfter(MacDurumu.saat())) {
        _mac.molaKaldir(m);
        continue;
      }
      _cezaIzle(_Ceza(takimIndex: takim, oyuncu: oyuncu, kayit: m));
    }
  }

  void _cezaBittiUyari(int takimIndex, Ogrenci oyuncu, DateTime bitis) {
    // "Dı dı dın" (düdükten ayrı). Uygulama içi ses playback oturumunda
    // sessiz modu da aşar. Telefon bildirimi zaten çaldıysa ikinci ses yok.
    if (MacDurumu.uygulamaIciSesGerekir(bitis)) MacDurumu.molaSesiCal();

    final t = widget.takimlar[takimIndex];
    // Sunumda engelleyici pencere skoru kilitliyor, molalar bitince üst üste
    // yığılıyordu (denetim #6 skor #8): şerit kullan, skor dokunulur kalsın.
    if (_sunum) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        duration: const Duration(seconds: 6),
        showCloseIcon: true,
        content: Row(children: [
          Container(
              width: 14,
              height: 14,
              decoration: BoxDecoration(color: t.renk, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 1.5))),
          const SizedBox(width: 10),
          Expanded(child: Text(cev('Mola bitti: ${oyuncu.gorunenAd} oyuna dönebilir!', 'Break over: ${oyuncu.gorunenAd} can return to the game!'))),
        ]),
      ));
      return;
    }
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          Icon(Icons.check_circle_rounded, color: ctx.renk.basari, size: 28),
          const SizedBox(width: 10),
          Expanded(child: Text(cev("Mola bitti", "Break over"))),
        ]),
        content: Row(children: [
          Container(width: 10, height: 10, decoration: BoxDecoration(color: t.renk, shape: BoxShape.circle)),
          const SizedBox(width: 8),
          Expanded(
            child: Text.rich(TextSpan(children: [
              // gorunenAd: demo modunda gerçek ad ekranda görünmemeli
              TextSpan(text: oyuncu.gorunenAd, style: TextStyle(color: ctx.renk.metin, fontWeight: FontWeight.w800)),
              TextSpan(text: cev(" oyuna dönebilir!", " can return to the game!"), style: TextStyle(color: ctx.renk.metinGovde)),
            ])),
          ),
        ]),
        actions: [
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              onPressed: () => Navigator.pop(ctx),
              child: Text(cev("Tamam", "OK"), style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ),
        ],
      ),
    );
  }

  /// Etkinliği skor ekranından bitirir. Skor ekranını açan her yer
  /// 'geridon' dışındaki sonuçta MacDurumu().macBitir() çağırıyor; eskiden
  /// bitirmenin tek yolu Sınıflarım şeridindeki ⏹ idi.
  void _bitirOnay() {
    final t = widget.takimlar;
    String ad(TakimBilgi k) => k.isim.isNotEmpty ? k.isim : renkGoster(k.renkAdi);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(color: ctx.renk.tehlikeZemin, borderRadius: BorderRadius.circular(10)),
            child: Icon(Icons.stop_rounded, color: ctx.renk.tehlike),
          ),
          const SizedBox(width: 12),
          Expanded(child: Text(cev("Etkinliği Bitir", "End Activity"), style: TextStyle(fontWeight: FontWeight.w700))),
        ]),
        content: Text(
          cev("${t.map((k) => '${ad(k)} ${k.skor}').join(' – ')}\n\n"
          "Etkinlik bitecek, skor ve süre sıfırlanacak.", "${t.map((k) => '${ad(k)} ${k.skor}').join(' – ')}\n\nThe activity will end, and the score and timer will be reset."),
          style: TextStyle(color: ctx.renk.metinGovde, height: 1.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("İptal", "Cancel"), style: TextStyle(color: ctx.renk.metinIkincil)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: ctx.renk.silDolgu, foregroundColor: Colors.white,
            ),
            onPressed: () {
              Navigator.pop(ctx);
              Navigator.pop(context, 'bitir');
            },
            child: Text(cev("Evet, Bitir", "Yes, End"), style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  List<_Ceza> _takimCezalari(int takimIndex) {
    return _cezalar.where((c) => c.takimIndex == takimIndex).toList();
  }

  /// Takımın en kısa kalan molası (saniye).
  int _enYakinMola(int takimIndex) =>
      _takimCezalari(takimIndex).map((c) => c.kalanSaniye).fold<int>(1 << 30, (a, b) => a < b ? a : b);


  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) {
        if (didPop) return;
        if (_alarmGoster) { setState(() => _alarmGoster = false); return; }
        if (_sunum) { _sunumuAcKapa(); return; }
        // Süre bilinçli olarak DURDURULMUYOR: bitiş anı MacDurumu'nda,
        // ekran dışında da işler, dolunca orada alarm çalar. Eskiden burada
        // _baslaDurdur() çağrılıp sayaç sessizce donuyordu (denetim O1).
        Navigator.pop(context, 'geridon');
      },
      child: Scaffold(
      backgroundColor: context.renk.sayfa,
      appBar: _sunum ? null : AppBar(
        backgroundColor: context.renk.sayfa,
        foregroundColor: context.renk.metin,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
        elevation: 0,
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          tooltip: cev('Sınıfa dön', 'Back to class'),
          onPressed: () => Navigator.pop(context, 'geridon'),
        ),
        title: Text(cev("Skor Tablosu", "Scoreboard"), style: TextStyle(color: context.renk.metin)),
        actions: [
          IconButton(
            icon: const Icon(Icons.stop_circle_outlined),
            tooltip: cev('Etkinliği bitir', 'End activity'),
            onPressed: _bitirOnay,
          ),
          IconButton(
            icon: const Icon(Icons.fullscreen_rounded),
            tooltip: cev('Sunum modu', 'Presentation mode'),
            onPressed: _sunumuAcKapa,
          ),
          IconButton(
            icon: const Icon(Icons.help_outline_rounded),
            tooltip: cev('Yardım', 'Help'),
            onPressed: () => YardimDiyalogu.goster(
              context,
              baslik: cev('Skor Tablosu — Yardım', 'Scoreboard — Help'),
              bolumler: [
                YardimBolumu(
                  ikon: Icons.add_circle_rounded,
                  baslik: cev('Skor +/-', 'Score +/-'),
                  aciklama: cev('Her takımın altındaki "+" ve "−" düğmeleri ile skoru artır/azalt. Yanlış basarsan "−" ile geri al.', 'Use the "+" and "−" buttons under each team to change the score. Tapped by mistake? Undo it with "−".'),
                  renk: Color(0xFF43A047),
                ),
                YardimBolumu(
                  ikon: Icons.fullscreen_rounded,
                  baslik: cev('Sunum modu', 'Presentation mode'),
                  aciklama: cev('Sağ üstteki tam ekran simgesi tabloyu salondan okunur hâle getirir: takım adı ve skor devasa, süre altta. Takımın alanına dokununca +1, basılı tutunca −1. Ekran uyanık kalır. Süre bitince tam ekran kırmızı uyarı, titreşim ve düdük.', 'The full-screen icon at the top right makes the board readable from across the gym: huge team names and scores, with the timer below. Tap a team\'s area for +1, press and hold for −1. The screen stays awake. When time runs out you get a full-screen red alert, vibration and a whistle.'),
                  renk: Color(0xFF00897B),
                ),
                YardimBolumu(
                  ikon: Icons.timer_rounded,
                  baslik: cev('Süre sayacı', 'Timer'),
                  aciklama: cev('Geri sayım: hazır süreyi seç (0:30 … 10:00) ya da "Özel" ile istediğin süreyi (ör. 6:00, 15:00) ayarla; Başlat/Durdur ile yönet. Sıfırla, seçili süreye geri döndürür. Süre bitince tam ekran uyarı, titreşim ve düdük.', 'Countdown: choose a preset (0:30 … 10:00) or set your own with "Custom" (e.g. 6:00, 15:00), then use Start/Stop. Reset goes back to the selected time. When time runs out you get a full-screen alert, vibration and a whistle.'),
                  renk: Color(0xFF1976D2),
                ),
                YardimBolumu(
                  ikon: Icons.report_rounded,
                  baslik: cev('2 dakika mola', '2-minute break'),
                  aciklama: cev('Takım kartındaki "Mola" düğmesi → oyuncuyu seç. Oyuncu 2 dakika oyundan çıkar (üstte kırmızı şerit), süre dolunca kendiliğinden döner. Buz hokeyi/futsal mantığı: dışlama yerine soğuma molası. Perdede "molada" görünür, "ceza" değil.', 'Tap "Break" on a team card → choose a player. They sit out for 2 minutes (red strip at the top) and return automatically when time is up. Like in ice hockey or futsal, but as a cool-down instead of a punishment: the board says "on break", not "penalty".'),
                  renk: Color(0xFFE53935),
                ),
                YardimBolumu(
                  ikon: Icons.flag_circle_rounded,
                  baslik: cev('Sınıfa dön / etkinliği bitir', 'Back to class / end the activity'),
                  aciklama: cev('Sol üstteki ok ile sınıf ekranına dönebilirsin: skor ve süre saklanır, uygulama açık kaldığı sürece süre işlemeye devam eder. Sınıflarım ekranındaki "Etkinlik sürüyor" şeridine dokununca skor tablosu açılır. Etkinliği bitirmek için sağ üstteki ⏹ simgesine (ya da şeritteki ⏹ düğmesine) bas.', 'Use the arrow at the top left to go back to the class: the score and time are kept, and the timer keeps running while the app is open. Tap the "Activity in progress" strip in Your Classes to reopen the scoreboard. To end the activity, tap ⏹ at the top right (or on the strip).'),
                  renk: Color(0xFF8E24AA),
                ),
                YardimBolumu(
                  ikon: Icons.tips_and_updates_rounded,
                  baslik: cev('Önerilen kullanım', 'Suggested use'),
                  aciklama: cev('Basketbol için 10 dk timer + 0\'a sayma. Voleybol için süre yok, sadece skor (25 puan vb.). Futbol/futsal için 5-10 dk yarı + ceza sistemi. Bilgi yarışması/münazara için sadece skor da yeter.', 'Basketball: 10 min timer counting down to 0. Volleyball: no timer, just the score (to 25, for example). Soccer/futsal: 5–10 min halves plus 2-minute player breaks. Quizzes and debates: just the score.'),
                  renk: Color(0xFFFB8C00),
                ),
              ],
            ),
          ),
        ],
      ),
      body: Stack(children: [
        // Krem zeminde yavaşça süzülen renkli daireler (Teneffüs).
        if (!_sunum)
          const Positioned.fill(
            child: SusDaireleri(daireler: [
              SusDaire(Offset(1.0, 0.10), 230, Color(0xB3FFD84D), genlik: 14),
              SusDaire(Offset(-0.03, 0.40), 170, Color(0x994DD9C6), genlik: 12),
              SusDaire(Offset(0.98, 0.66), 110, Color(0x99FF6B57)),
              SusDaire(Offset(0.06, 0.92), 210, Color(0x80B794F6), genlik: 14),
              SusDaire(Offset(0.02, 0.08), 40, Color(0xB34FA3F7), genlik: 8),
            ]),
          ),
        if (_sunum)
          SafeArea(child: _sunumGovdesi())
        else
          // 1440 px'te 700 px'lik kartların ortasında 44 px'lik düğmeler
          // kalıyordu; masaüstü/iPad'de gövde 720'ye sınırlı (Center değil
          // Align — iPad kaydırma notu, tema.dart).
          SingleChildScrollView(
            child: Align(
              alignment: Alignment.topCenter,
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
                child: Column(
                  children: [
                    Padding(padding: const EdgeInsets.fromLTRB(16, 4, 16, 4), child: _skorPaneli()),
                    _timerWidget(),
                    if (_cezalar.isNotEmpty) _cezaBannerleri(),
                    const SizedBox(height: 16),
                    _takimListeleri(),
                  ],
                ),
              ),
            ),
          ),
        if (_alarmGoster) _alarmKatmani(),
      ]),
    ),
    );
  }

  // ------------------------------------------------------------------
  // "Teneffüs" skor ekranı (2026-10-04): krem zemin, her takım kendi forma
  // renginde çıkartma kart. Sayfa kaydırılır: yatay telefonda ve 4 takımda
  // sayaç ve kadrolar ekran dışında kalıyordu (denetim #3).
  // ------------------------------------------------------------------
  static const _tabular = [FontFeature.tabularFigures()];

  /// Fredoka'da sabit genişlikli rakam (tnum) yok; "1" "0"dan %33 dar, süre
  /// her saniye sağa sola kayıyordu (Gemini Y3). Her rakam en geniş rakam
  /// kadar kutuda.
  Widget _sabitRakamli(String metin, TextStyle stil) => Builder(builder: (context) {
        final olcek = MediaQuery.textScalerOf(context);
        var genislik = 0.0;
        for (var i = 0; i < 10; i++) {
          final tp = TextPainter(text: TextSpan(text: '$i', style: stil), textDirection: TextDirection.ltr, textScaler: olcek)
            ..layout();
          if (tp.width > genislik) genislik = tp.width;
          tp.dispose();
        }
        return Semantics(
          label: metin,
          child: ExcludeSemantics(
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              for (final h in metin.split(''))
                RegExp(r'\d').hasMatch(h)
                    ? SizedBox(width: genislik, child: Text(h, textAlign: TextAlign.center, style: stil))
                    : Text(h, style: stil),
            ]),
          ),
        );
      });

  String _takimAdi(TakimBilgi t) => t.isim.isNotEmpty ? t.isim : renkGoster(t.renkAdi);

  Widget _skorPaneli() {
    final n = widget.takimlar.length;
    return LayoutBuilder(builder: (context, c) {
      if (n <= 2) {
        // Yatay telefonda ikinci takım ve süre ekran dışında kalıyordu
        // (denetim #8): yer varsa iki kart yan yana.
        if (n == 2 && c.maxWidth >= 640) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, spacing: 8, children: [
              for (var i = 0; i < n; i++) Expanded(child: _skorKarti(i, genis: true, yanYana: true)),
            ]),
          );
        }
        return Column(children: [
          for (var i = 0; i < n; i++)
            Padding(padding: const EdgeInsets.only(bottom: 8), child: _skorKarti(i, genis: true)),
        ]);
      }
      final w = (c.maxWidth - 8) / 2;
      return Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [for (var i = 0; i < n; i++) SizedBox(width: w, child: _skorKarti(i, genis: false))],
      );
    });
  }

  Widget _skorKarti(int i, {required bool genis, bool yanYana = false}) {
    final t = widget.takimlar[i];
    // Yan yana kartlarda uzun ad iki satır olunca Mola düğmeleri farklı
    // hizada kalıyordu (denetim #8): ikisi de iki satırlık yer ayırır.
    final ikiSatir = yanYana && widget.takimlar.any((t) => _takimAdi(t).length > 14);
    final cezaSayisi = _takimCezalari(i).length;
    // Sarı/beyaz formada beyaz yazı okunmuyordu (denetim Y4).
    final metin = AppTema.ustMetin(t.renk);
    final ad = _takimAdi(t);
    // Skor kutusuna sığacak kadar küçülür: 100'e çıkınca +/− düğmeleri
    // kartın dışına itiliyordu (denetim #3, 320 px).
    final skor = Semantics(
      liveRegion: true,
      label: cev('$ad skoru ${t.skor}', '$ad score ${t.skor}'),
      excludeSemantics: true,
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: Text('${t.skor}',
            style: TextStyle(
                fontFamily: AppTema.baslikFontu,
                fontWeight: FontWeight.w700,
                fontSize: genis ? 96 : 64,
                height: 1,
                color: metin,
                fontFeatures: _tabular)),
      ),
    );
    // Dar kartta (3+ takım) 44/52 px; 320 px'te 48/64 sığmıyordu.
    final dugmeler = Row(mainAxisSize: MainAxisSize.min, children: [
      _yuvarlakDugme(Icons.remove_rounded, cev('$ad skorunu azalt', 'Decrease $ad score'),
          () => setState(() { if (t.skor > 0) { t.skor--; MacDurumu().kaydet(); } }), kucuk: !genis),
      SizedBox(width: genis ? 10 : 6),
      _yuvarlakDugme(Icons.add_rounded, cev('$ad skorunu artır', 'Increase $ad score'),
          () => setState(() { t.skor++; MacDurumu().kaydet(); }), ana: true, kucuk: !genis),
    ]);
    final baslik = Column(
      crossAxisAlignment: genis ? CrossAxisAlignment.start : CrossAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: [
        // En uzun kelime satıra sığmıyorsa yazı küçülür; yoksa "Kraker
        // Ko/mandoları" diye kelime ortasından bölünüyordu (denetim #4).
        LayoutBuilder(builder: (context, kutu) {
          var stil = TextStyle(
              fontFamily: AppTema.baslikFontu, fontSize: genis ? 24 : 18, fontWeight: FontWeight.w600, color: metin, height: 1.1);
          final olcek = MediaQuery.textScalerOf(context);
          final enUzun = ad.split(' ').map((k) {
            final tp = TextPainter(text: TextSpan(text: k, style: stil), textDirection: TextDirection.ltr, textScaler: olcek)..layout();
            return tp.width;
          }).fold(0.0, (a, b) => b > a ? b : a);
          if (kutu.maxWidth.isFinite && enUzun > kutu.maxWidth) {
            stil = stil.copyWith(fontSize: stil.fontSize! * kutu.maxWidth / enUzun * 0.94);
          }
          return ConstrainedBox(
            constraints: BoxConstraints(minHeight: ikiSatir ? olcek.scale(24) * 1.1 * 2 : 0),
            child: Text(ad,
                maxLines: genis ? 2 : 1,
                overflow: TextOverflow.ellipsis,
                textAlign: genis ? TextAlign.start : TextAlign.center,
                style: stil),
          );
        }),
        const SizedBox(height: 2),
        Text(cev('${renkGoster(t.renkAdi)} · ${t.oyuncular.length} kişi', '${renkGoster(t.renkAdi)} · ${adet(t.oyuncular.length, 'player')}'),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(color: metin, fontSize: 13, fontWeight: FontWeight.w700)),
      ],
    );
    // Mola −/+'dan ayrı satırda: 4 takımda aralarında 2 px kalıyordu (denetim #3).
    final mola = _molaDugmesi(i, cezaSayisi);
    return Cikartma(
      renk: t.renk,
      kenarRengi: AppTema.ana,
      dolgu: EdgeInsets.all(genis ? 16 : 12),
      child: genis
          ? Row(children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [baslik, const SizedBox(height: 14), mola],
                ),
              ),
              const SizedBox(width: 12),
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 170),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  SizedBox(height: 92, child: skor),
                  const SizedBox(height: 8),
                  dugmeler,
                ]),
              ),
            ])
          : Column(mainAxisSize: MainAxisSize.min, children: [
              baslik,
              const SizedBox(height: 4),
              SizedBox(height: 64, child: skor),
              const SizedBox(height: 8),
              dugmeler,
              const SizedBox(height: 12),
              mola,
            ]),
    );
  }

  /// Beyaz yuvarlak (−, sıfırla) ya da limon hap (+) çıkartma düğme.
  Widget _yuvarlakDugme(IconData icon, String etiket, VoidCallback onTap, {bool ana = false, bool kucuk = false, bool temali = false}) {
    // temali: takım renginin değil temanın kartında duruyor (süre kutusu).
    final r = context.renk;
    final kenar = BorderSide(color: temali ? r.kenar : AppTema.ana, width: 2.5);
    final ShapeBorder sekil = ana ? StadiumBorder(side: kenar) : CircleBorder(side: kenar);
    return Semantics(
      button: true,
      label: etiket,
      excludeSemantics: true,
      child: SertGolgeli(
        daire: !ana,
        kayma: 3,
        child: Material(
          color: ana ? const Color(0xFFFFD84D) : temali ? r.kart : Colors.white,
          shape: sekil,
          child: InkWell(
            customBorder: sekil,
            onTap: onTap,
            child: SizedBox(
              width: ana ? (kucuk ? 52 : 64) : (kucuk ? 44 : 48),
              height: kucuk ? 44 : 48,
              child: Icon(icon, color: temali ? r.metin : AppTema.ana, size: kucuk ? 24 : 28),
            ),
          ),
        ),
      ),
    );
  }

  Widget _molaDugmesi(int i, int cezaSayisi) {
    final aktif = cezaSayisi > 0;
    final yazi = aktif ? Colors.white : AppTema.ana;
    const sekil = StadiumBorder(side: BorderSide(color: AppTema.ana, width: 2));
    return Semantics(button: true, label: cev('${_takimAdi(widget.takimlar[i])}:', '${_takimAdi(widget.takimlar[i])}:'), child: Material(
      color: aktif ? AppTema.ana : Colors.white,
      shape: sekil,
      child: InkWell(
        customBorder: sekil,
        onTap: () => _cezaVer(i),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            // "2 dk" diyalog başlığında; dar kartta etiket sığsın diye kısa.
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              OzelSimgeWidget(OzelSimge.mola, color: yazi, size: 18),
              const SizedBox(width: 6),
              Flexible(
                child: Text(aktif ? cev('Mola ($cezaSayisi)', 'Break ($cezaSayisi)') : cev('Mola', 'Break'),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(color: yazi, fontSize: 15, fontWeight: FontWeight.w800)),
              ),
            ]),
          ),
        ),
      ),
    ));
  }

  Widget _cezaBannerleri() {
    final r = context.renk;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
      child: Cikartma(
        renk: r.yokZemin,
        kayma: 3,
        dolgu: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        // Üçten fazla ceza aynı anda olursa şerit sınırsız büyüyüp altındaki
        // takım listesini eziyordu; artık kendi içinde kayıyor.
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxHeight: 150),
          child: SingleChildScrollView(
            child: Column(
              children: _cezalar.map((c) {
                final t = widget.takimlar[c.takimIndex];
                final progress = c.kalanSaniye / 120;
                return Row(
                  children: [
                    OzelSimgeWidget(OzelSimge.mola, color: r.yokMetin, size: 18),
                    const SizedBox(width: 6),
                    Container(
                      width: 12, height: 12,
                      decoration: BoxDecoration(color: t.renk, shape: BoxShape.circle, border: Border.all(color: AppTema.ana, width: 1.5)),
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(c.oyuncu.gorunenAd,
                          style: TextStyle(color: r.metin, fontWeight: FontWeight.w700, fontSize: 14),
                          overflow: TextOverflow.ellipsis),
                    ),
                    SizedBox(
                      width: 44,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: progress,
                          backgroundColor: r.kart,
                          valueColor: AlwaysStoppedAnimation(r.yokMetin),
                          minHeight: 8,
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      _sureFmt(c.kalanSaniye),
                      style: TextStyle(color: r.yokMetin, fontWeight: FontWeight.w800, fontSize: 14, fontFeatures: _tabular),
                    ),
                    InkWell(
                      onTap: () {
                        c.timer.cancel();
                        _mac.molaKaldir(c.kayit);
                        setState(() => _cezalar.remove(c));
                        // Tek yanlış dokunuş molayı siliyordu (denetim #8).
                        ScaffoldMessenger.of(context)
                          ..hideCurrentSnackBar()
                          ..showSnackBar(SnackBar(
                            duration: const Duration(seconds: 5),
                            persist: false,
                            content: Text(cev('${c.oyuncu.gorunenAd}: mola iptal edildi.', "${c.oyuncu.gorunenAd}'s break canceled.")),
                            action: SnackBarAction(
                              label: cev('Geri Al', 'Undo'),
                              onPressed: () {
                                if (!mounted || !_mac.molaGeriEkle(c.kayit)) return;
                                setState(() => _cezaIzle(_Ceza(takimIndex: c.takimIndex, oyuncu: c.oyuncu, kayit: c.kayit)));
                              },
                            ),
                          ));
                      },
                      customBorder: const CircleBorder(),
                      child: Semantics(
                        label: cev('${c.oyuncu.gorunenAd} molasını iptal et', "Cancel ${c.oyuncu.gorunenAd}'s break"),
                        button: true,
                        child: SizedBox(width: 44, height: 44, child: Icon(Icons.close_rounded, color: r.metin, size: 20)),
                      ),
                    ),
                  ],
                );
              }).toList(),
            ),
          ),
        ),
      ),
    );
  }

  Color _sureRengi() {
    final r = context.renk;
    if (_timerBitti) return r.tehlike;
    if (_kalanSaniye <= 10 && _kalanSaniye > 0 && _timerCalisiyor) return r.uyari;
    return r.metin;
  }

  Widget _timerWidget() {
    final r = context.renk;
    final progress = _toplamSaniye > 0 ? _kalanSaniye / _toplamSaniye : 0.0;
    final sureRengi = _sureRengi();
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Cikartma(
        dolgu: const EdgeInsets.fromLTRB(16, 14, 16, 16),
        child: Column(
          children: [
            AnimatedBuilder(
              animation: _pulseCtrl,
              builder: (context, child) {
                final scale = _timerCalisiyor && _kalanSaniye <= 10 ? 1.0 + _pulseCtrl.value * 0.05 : 1.0;
                return Transform.scale(
                  scale: scale,
                  child: _sabitRakamli(_sureFmt(_kalanSaniye),
                      TextStyle(
                          fontFamily: AppTema.baslikFontu,
                          color: sureRengi,
                          fontSize: 56,
                          fontWeight: FontWeight.w700,
                          height: 1.05)),
                );
              },
            ),
            if (_toplamSaniye > 0) ...[
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(6),
                child: LinearProgressIndicator(
                  value: progress,
                  backgroundColor: r.yuzeyGri,
                  valueColor: AlwaysStoppedAnimation(sureRengi == r.metin ? r.vurgu : sureRengi),
                  minHeight: 8,
                ),
              ),
            ],
            const SizedBox(height: 12),
            Wrap(alignment: WrapAlignment.center, spacing: 6, runSpacing: 8, children: [
              ..._sureDugmeleri(),
            ]),
            const SizedBox(height: 14),
            Wrap(
              alignment: WrapAlignment.center,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 14,
              runSpacing: 10,
              children: [
                Tooltip(message: cev('Süreyi sıfırla', 'Reset timer'), child: _yuvarlakDugme(Icons.replay_rounded, cev('Süreyi sıfırla', 'Reset timer'), _sifirla, temali: true)),
                _baslatDugmesi(),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _baslatDugmesi({bool kisa = false}) {
    final r = context.renk;
    final zemin = _timerBitti ? r.tehlike : _timerCalisiyor ? r.murekkepDolgu : r.vurgu;
    // Koyu temada tehlike açık kırmızı: beyaz yazı 2,28:1 kalıyordu (denetim #6 görsel #1).
    final yazi = _timerBitti ? AppTema.ustMetin(zemin) : _timerCalisiyor ? r.murekkepUstu : r.vurguMetin;
    final etiket = _timerBitti ? (kisa ? cev("BİTTİ", "DONE") : cev("SÜRE BİTTİ", "TIME'S UP")) : _timerCalisiyor ? cev("DURDUR", 'STOP') : cev("BAŞLAT", "START");
    final sekil = StadiumBorder(side: BorderSide(color: r.kenar, width: 2.5));
    return SertGolgeli(
      kayma: 3,
      child: Material(
        color: zemin,
        shape: sekil,
        child: InkWell(
          customBorder: sekil,
          onTap: _baslaDurdur,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 11),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Icon(
                _timerBitti ? Icons.alarm_off_rounded : _timerCalisiyor ? Icons.pause_rounded : Icons.play_arrow_rounded,
                color: yazi, size: 28,
              ),
              const SizedBox(width: 8),
              Text(etiket,
                  style: TextStyle(fontFamily: AppTema.baslikFontu, color: yazi, fontWeight: FontWeight.w600, fontSize: 19)),
            ]),
          ),
        ),
      ),
    );
  }

  static const _hazirSureler = [30, 60, 120, 180, 300, 600];

  static String _sureEtiketi(int saniye) =>
      '${saniye ~/ 60}:${(saniye % 60).toString().padLeft(2, '0')}';

  /// Hazır süreler + "Özel" (seçili süre hazırlardan değilse onu gösterir).
  List<Widget> _sureDugmeleri() {
    final ozelSecili = _toplamSaniye > 0 && !_hazirSureler.contains(_toplamSaniye);
    return [
      for (final s in _hazirSureler) _presetBtn(_sureEtiketi(s), s),
      _presetBtn(ozelSecili ? _sureEtiketi(_toplamSaniye) : cev('Özel', 'Custom'), _toplamSaniye,
          secili: ozelSecili, onTap: _ozelSureSec, simge: Icons.edit_rounded),
    ];
  }

  /// Hazırlarda olmayan süre (6:00, 15:00…): hızlı seçim + dakika/saniye ±.
  Future<void> _ozelSureSec() async {
    // Seçili süreyle açılır (denetim: hep 15:00 açılıyordu); seçim yoksa 15.
    var dk = _toplamSaniye > 0 ? (_toplamSaniye ~/ 60).clamp(0, 90) : 15;
    var sn = _toplamSaniye > 0 && dk < 90 ? (_toplamSaniye % 60) ~/ 15 * 15 : 0;
    final sonuc = await showDialog<int>(
      context: context,
      builder: (ctx) => StatefulBuilder(builder: (ctx, setD) {
        final r = ctx.renk;
        Widget adim(String etiket, IconData ikon, bool etkin, VoidCallback f) => IconButton.filledTonal(
              tooltip: etiket,
              onPressed: etkin ? () => setD(f) : null,
              icon: Icon(ikon),
              iconSize: 28,
            );
        Widget sutun(String baslik, String deger, {required VoidCallback eksi, required VoidCallback arti,
            required bool eksiEtkin, required bool artiEtkin}) =>
            Column(mainAxisSize: MainAxisSize.min, children: [
              Text(baslik, style: TextStyle(color: r.metinIkincil, fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 4),
              Row(mainAxisSize: MainAxisSize.min, children: [
                adim(cev('$baslik azalt', 'Decrease $baslik'), Icons.remove_rounded, eksiEtkin, eksi),
                SizedBox(
                  width: 64,
                  child: Text(deger,
                      textAlign: TextAlign.center,
                      style: TextStyle(
                          fontFamily: AppTema.baslikFontu, fontSize: 34, fontWeight: FontWeight.w700, fontFeatures: _tabular)),
                ),
                adim(cev('$baslik artır', 'Increase $baslik'), Icons.add_rounded, artiEtkin, arti),
              ]),
            ]);
        return AlertDialog(
          title: Text(cev('Süre seç', 'Set time')),
          content: SingleChildScrollView(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Wrap(alignment: WrapAlignment.center, spacing: 6, runSpacing: 6, children: [
                for (final d in const [4, 6, 8, 12, 15, 20, 25, 30, 40, 45])
                  ChoiceChip(
                    label: Text(cev('$d dk', '$d min'), style: const TextStyle(fontWeight: FontWeight.w700)),
                    selected: dk == d && sn == 0,
                    onSelected: (_) => setD(() { dk = d; sn = 0; }),
                  ),
              ]),
              const SizedBox(height: 18),
              Wrap(alignment: WrapAlignment.center, spacing: 12, runSpacing: 12, children: [
                sutun(cev('Dakika', 'Minutes'), '$dk',
                    // Üst sınır 90:00 (90:45 seçilebiliyordu).
                    eksi: () => dk--, arti: () { dk++; if (dk >= 90) sn = 0; }, eksiEtkin: dk > 0, artiEtkin: dk < 90),
                sutun(cev('Saniye', 'Seconds'), sn.toString().padLeft(2, '0'),
                    eksi: () => sn -= 15, arti: () => sn += 15, eksiEtkin: sn > 0, artiEtkin: sn < 45 && dk < 90),
              ]),
            ]),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: Text(cev('İptal', 'Cancel'))),
            FilledButton(
              onPressed: dk * 60 + sn > 0 ? () => Navigator.pop(ctx, dk * 60 + sn) : null,
              child: Text(cev('${_sureEtiketi(dk * 60 + sn)} ayarla', 'Set ${_sureEtiketi(dk * 60 + sn)}')),
            ),
          ],
        );
      }),
    );
    if (sonuc != null && mounted) await _sureAyarla(sonuc);
  }

  Widget _presetBtn(String label, int saniye, {bool? secili, VoidCallback? onTap, IconData? simge}) {
    final r = context.renk;
    secili ??= _toplamSaniye == saniye;
    final sekil = StadiumBorder(side: BorderSide(color: r.kenar, width: 2));
    return Semantics(button: true, selected: secili, child: Material(
      color: secili ? const Color(0xFFFFD84D) : r.kart,
      shape: sekil,
      child: InkWell(
        customBorder: sekil,
        onTap: onTap ?? () => _sureAyarla(saniye),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44, minWidth: 56),
          child: Center(
            widthFactor: 1,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                if (simge != null) ...[
                  Icon(simge, size: 15, color: secili ? AppTema.ana : r.metin),
                  const SizedBox(width: 4),
                ],
                Text(label,
                    style: TextStyle(
                        color: secili ? AppTema.ana : r.metin, fontWeight: FontWeight.w800, fontSize: 15, fontFeatures: _tabular)),
              ]),
            ),
          ),
        ),
      ),
    ));
  }

  /// Ad yalnız ekranda değişiyordu, sınıf listesi eski kalıyordu (denetim #8).
  Future<void> _adiKaydet(Ogrenci o, String yeniAd) async {
    final eski = o.ad;
    setState(() => o.ad = yeniAd);
    try {
      final mac = MacDurumu();
      if (mac.sinifId == null) return;
      final db = FirestoreService(uid: AuthService().uid);
      var sinif = mac.sinifId!;
      // Sınıflar arası yarışmada oyuncu öbür sınıfın öğrencisi olabilir.
      for (final id in [mac.sinifId!, ...mac.ekSinifIdler]) {
        if (mac.ekSinifIdler.isEmpty) break;
        if ((await db.ogrencileriGetir(id, sadeceOnbellek: true)).any((x) => x.id == o.id)) {
          sinif = id;
          break;
        }
      }
      final gitti = await kuyrukluYaz(db.ogrenciAlanlariniGuncelle(sinif, o.id, {'ad': yeniAd}));
      if (!gitti && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
      }
    } catch (e) {
      if (!mounted) return;
      setState(() => o.ad = eski);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(cev('İsim kaydedilemedi. ${FirestoreService.hataMesaji(e)}', "Couldn't save the name. ${FirestoreService.hataMesaji(e)}")),
        backgroundColor: AppTema.tehlike,
      ));
    }
  }

  /// Oyuncuyu başka takıma geçirir (sürükleyerek ya da isim penceresinden).
  void _takimaTasi(Ogrenci o, int kaynakIndex, int hedefIndex) {
    setState(() {
      final kaynak = widget.takimlar[kaynakIndex];
      kaynak.oyuncular.remove(o);
      widget.takimlar[hedefIndex].oyuncular.add(o);
      // Kaptan sürüklenince kaynak takım kaptansız kalıyordu; yeni
      // takımın kendi kaptanı var, kaynakta sıradaki oyuncu kaptan olur
      // (denetim #6 kura #4).
      if (identical(kaynak.kaptan, o) || kaynak.kaptan?.id == o.id) {
        kaynak.kaptan = kaynak.oyuncular.firstOrNull;
      }
      for (final c in _cezalar) {
        if (c.oyuncu.id == o.id) c.takimIndex = hedefIndex;
      }
    });
    // Kadro değişikliği kaydedilmiyordu: yeniden açılışta eski kadro
    // geliyor, moladaki oyuncunun bildirimi eski takımı gösteriyordu.
    MacDurumu().kaydet();
  }

  void _isimDuzenle(Ogrenci o, int takimIndex) {
    // Demo modunda pencere gerçek adı gösteriyordu (denetim #3).
    if (DemoModu.aktif) {
      ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(cev('Demo modunda ad düzenlenemez.', "Names can't be edited in demo mode."))));
      return;
    }
    final c = TextEditingController(text: o.ad);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev("Oyuncu", "Player")),
        scrollable: true,
        content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          // Kendiliğinden odaklanmaz: takım değiştirmek isteyene klavye açılıyordu.
          TextField(
            controller: c,
            textCapitalization: TextCapitalization.words,
            maxLength: GirdiSiniri.ogrenciAdi,
            buildCounter: gizliSayac,
            decoration: InputDecoration(labelText: cev('Öğrencinin adı', 'Student name')),
          ),
          const SizedBox(height: 12),
          // Sürükleyemeyen için de yol (denetim #8).
          for (var j = 0; j < widget.takimlar.length; j++)
            if (j != takimIndex)
              TextButton.icon(
                style: TextButton.styleFrom(minimumSize: const Size(0, 44), alignment: Alignment.centerLeft),
                icon: const Icon(Icons.swap_horiz_rounded),
                label: Text(cev('${_takimAdi(widget.takimlar[j])} takımına geçir', 'Move to ${_takimAdi(widget.takimlar[j])}')),
                onPressed: () {
                  Navigator.pop(ctx);
                  _takimaTasi(o, takimIndex, j);
                },
              ),
        ]),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("İptal", "Cancel"), style: TextStyle(color: ctx.renk.metinIkincil)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: ctx.renk.vurgu, foregroundColor: ctx.renk.vurguMetin,
            ),
            onPressed: () {
              final yeniAd = c.text.trim();
              if (yeniAd.isNotEmpty && yeniAd != o.ad) {
                unawaited(_adiKaydet(o, yeniAd));
              }
              Navigator.pop(ctx);
            },
            child: Text(cev("Kaydet", "Save"), style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    ).then((_) => c.dispose());
  }

  Widget _oyuncuSatiri(Ogrenci o, {required bool isKaptan, required bool isCezali, required Color takimRenk}) {
    final r = context.renk;
    final elementAdi = o.element != null ? ElementSistemi.etiketler[o.element] : null;
    final etiket = [
      o.gorunenAd,
      if (isKaptan) cev('kaptan', 'captain'),
      if (isCezali) cev('molada', 'on break'),
      if (o.eslesenIdler.isNotEmpty) cev('eşli', 'paired'),
      ?elementAdi,
      o.isMale ? cev('erkek', 'boy') : cev('kız', 'girl'),
    ].join(', ');
    // 32 px'ti, satırlar bitişikti (denetim #3): 44 px.
    return Semantics(
      button: true,
      label: cev('$etiket. İsmi düzenlemek için dokun, taşımak için basılı tut', '$etiket. Tap to edit the name, press and hold to move'),
      excludeSemantics: true,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 44),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
          child: Row(
            children: [
              CinsiyetSimgesi(o.isMale, boyut: 16),
              if (o.element != null) ...[
                const SizedBox(width: 3),
                ElementSimgesi(o.element!, boyut: 14, sade: true),
              ],
              if (o.eslesenIdler.isNotEmpty) ...[
                const SizedBox(width: 3),
                Icon(Icons.link_rounded, size: 14, color: r.metinUcuncul),
              ],
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  o.gorunenAd,
                  style: TextStyle(
                    color: isCezali ? r.tehlike : r.metin,
                    fontWeight: isKaptan ? FontWeight.w800 : FontWeight.w600,
                    fontSize: 14,
                    fontStyle: isCezali ? FontStyle.italic : FontStyle.normal,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (isKaptan) Icon(Icons.star_rounded, color: r.uyari, size: 18),
              if (isCezali) OzelSimgeWidget(OzelSimge.mola, color: r.tehlike, size: 16),
            ],
          ),
        ),
      ),
    );
  }


  // ------------------------------------------------------------------
  // SUNUM MODU
  // ------------------------------------------------------------------
  Widget _sunumGovdesi() {
    final n = widget.takimlar.length;
    return LayoutBuilder(builder: (context, c) {
      final yatay = c.maxWidth > c.maxHeight;
      Widget paneller;
      if (n <= 2 || (yatay && n <= 4)) {
        paneller = Row(children: [
          for (var i = 0; i < n; i++)
            Expanded(child: Padding(padding: const EdgeInsets.all(6), child: _sunumTakimPaneli(i))),
        ]);
      } else {
        // Izgara yüksekliği süre şeridini 200 px sayıyordu, şerit daha
        // uzun olunca 4 takımda alt sıra şeridin altında kalıyordu
        // (denetim #4). Satırlar artık kalan alanı paylaşır.
        // Yatayda 5+ takım üç sütun; dikeyde iki.
        final sutun = yatay ? 3 : 2;
        final satir = (n + sutun - 1) ~/ sutun;
        paneller = Column(children: [
          for (var s = 0; s < satir; s++)
            Expanded(
              child: Row(children: [
                for (var i = s * sutun; i < s * sutun + sutun; i++)
                  Expanded(
                    child: i < n
                        ? Padding(padding: const EdgeInsets.all(6), child: _sunumTakimPaneli(i))
                        : const SizedBox.shrink(),
                  ),
              ]),
            ),
        ]);
      }
      return Column(children: [
        Expanded(child: paneller),
        _sunumSureSeridi(),
      ]);
    });
  }

  Widget _sunumTakimPaneli(int i) {
    final t = widget.takimlar[i];
    final metin = AppTema.ustMetin(t.renk);
    final cezaSayisi = _takimCezalari(i).length;
    final sekil = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(28),
      side: const BorderSide(color: AppTema.ana, width: 3),
    );
    return Semantics(
      button: true,
      label: cev('${_takimAdi(t)} skoru ${t.skor}. Artırmak için dokun, azaltmak için basılı tut', '${_takimAdi(t)} score ${t.skor}. Tap to increase, press and hold to decrease'),
      // VoiceOver'da yukarı/aşağı kaydırma ile de +1/−1 (alt "−" düğmesi
      // semantikten gizliydi, denetim #6 görsel #5).
      value: '${t.skor}',
      increasedValue: '${t.skor + 1}',
      decreasedValue: '${t.skor > 0 ? t.skor - 1 : 0}',
      onIncrease: () => setState(() { t.skor++; MacDurumu().kaydet(); }),
      onDecrease: () => setState(() { if (t.skor > 0) { t.skor--; MacDurumu().kaydet(); } }),
      excludeSemantics: true,
      // Sunumda büyük yazı ayarı adı büyütüp skoru 12 px'e eziyordu
      // (denetim #3): panel kendi ölçeğinde kalır.
      child: MediaQuery.withNoTextScaling(
        child: Container(
          margin: const EdgeInsets.only(right: 5, bottom: 5),
          decoration: ShapeDecoration(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
            shadows: const [BoxShadow(color: AppTema.ana, offset: Offset(5, 5))],
          ),
          child: Material(
            color: t.renk,
            shape: sekil,
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: () => setState(() { t.skor++; MacDurumu().kaydet(); }),
              onLongPress: () => setState(() { if (t.skor > 0) { t.skor--; MacDurumu().kaydet(); } }),
              child: LayoutBuilder(builder: (context, kutu) {
                // Alçak panelde (6+ takım, dar ya da yatay ekran) renk adı
                // ve alt düğmeler gizlenir; dokun +1 / basılı tut −1 kalır.
                final kompakt = kutu.maxHeight < 190;
                return Padding(
                padding: kompakt ? const EdgeInsets.fromLTRB(12, 8, 12, 6) : const EdgeInsets.fromLTRB(16, 16, 16, 12),
                child: Column(children: [
                  if (kompakt)
                    SizedBox(
                      // Çok alçak panelde ad da küçülür (FittedBox), taşmaz.
                      height: (kutu.maxHeight * 0.28).clamp(14.0, 36.0),
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(_takimAdi(t),
                            style: TextStyle(fontFamily: AppTema.baslikFontu, color: metin, fontWeight: FontWeight.w600, fontSize: 30)),
                      ),
                    )
                  else
                    // Tek satıra sığdırılınca uzun ad yandakinden küçük
                    // kalıyor, renk adları farklı hizaya düşüyordu (Gemini
                    // Y2). Hep aynı puntoda, iki satırlık sabit yükseklikte.
                    SizedBox(
                      height: MediaQuery.textScalerOf(context).scale(26) * 1.15 * 2,
                      child: Center(
                        child: Text(_takimAdi(t),
                            textAlign: TextAlign.center,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(fontFamily: AppTema.baslikFontu, color: metin, fontWeight: FontWeight.w600, fontSize: 26, height: 1.15)),
                      ),
                    ),
                  if (!kompakt) Text(renkGoster(t.renkAdi), style: TextStyle(color: metin, fontSize: 15, fontWeight: FontWeight.w700)),
                  Expanded(
                    child: Center(
                      child: FittedBox(
                        fit: BoxFit.contain,
                        child: Text('${t.skor}',
                            style: TextStyle(
                                fontFamily: AppTema.baslikFontu,
                                color: metin,
                                fontWeight: FontWeight.w700,
                                fontSize: 260,
                                height: 1,
                                fontFeatures: _tabular)),
                      ),
                    ),
                  ),
                  // Alt şerit dokunuşu yutar: "−"yi ıskalamak ya da mola
                  // rozetine basmak +1 veriyordu (denetim #6 skor #4).
                  if (!kompakt) GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () {},
                    onLongPress: () {},
                    child: Row(children: [
                    _yuvarlakDugme(Icons.remove_rounded, cev('${_takimAdi(t)} skorunu azalt', 'Decrease ${_takimAdi(t)} score'),
                        () => setState(() { if (t.skor > 0) { t.skor--; MacDurumu().kaydet(); } })),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Align(
                        alignment: Alignment.centerRight,
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          child: cezaSayisi > 0
                    ? Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: const ShapeDecoration(color: AppTema.ana, shape: StadiumBorder()),
                        child: Row(mainAxisSize: MainAxisSize.min, children: [
                          const OzelSimgeWidget(OzelSimge.mola, color: Colors.white, size: 16),
                          const SizedBox(width: 6),
                          // Sunumda en yakın molanın kalan süresi (denetim #6 skor #6).
                          Text(
                              cezaSayisi > 1
                                  ? cev('Mola ($cezaSayisi) ${_sureFmt(_enYakinMola(i))}', 'Break ($cezaSayisi) ${_sureFmt(_enYakinMola(i))}')
                                  : cev('Mola ${_sureFmt(_enYakinMola(i))}', 'Break ${_sureFmt(_enYakinMola(i))}'),
                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontFeatures: _tabular)),
                        ]),
                      )
                    // alpha 110 ile neredeyse görünmüyordu (denetim #3).
                    : Text(cev('dokun +1', 'tap +1'), style: TextStyle(color: metin, fontSize: 14, fontWeight: FontWeight.w800)),
                        ),
                      ),
                    ),
                  ])),
                ]),
              );
              }),
            ),
          ),
        ),
      ),
    );
  }

  Widget _sunumSureSeridi() {
    final r = context.renk;
    final progress = _toplamSaniye > 0 ? _kalanSaniye / _toplamSaniye : 0.0;
    final sureRengi = _sureRengi();
    return Padding(
      padding: const EdgeInsets.fromLTRB(6, 0, 6, 6),
      child: Cikartma(
        dolgu: const EdgeInsets.fromLTRB(16, 10, 12, 10),
        child: LayoutBuilder(builder: (context, c) {
        // Dar ekranda (320 px) süre ve dört düğme tek satıra sığmıyordu.
        final dar = c.maxWidth < 440;
        final sure = FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: _sabitRakamli(_sureFmt(_kalanSaniye),
                    TextStyle(
                        fontFamily: AppTema.baslikFontu,
                        color: sureRengi,
                        fontSize: 72,
                        fontWeight: FontWeight.w700,
                        height: 1)),
              );
        // Takım adının üstüne biniyordu (denetim #3); şeritte.
        final cik = _yuvarlakDugme(Icons.fullscreen_exit_rounded, cev('Sunum modundan çık', 'Exit presentation mode'), _sunumuAcKapa);
        final kontroller = [
          _yuvarlakDugme(Icons.replay_rounded, cev('Süreyi sıfırla', 'Reset timer'), _sifirla),
          const SizedBox(width: 6),
          _baslatDugmesi(kisa: true),
        ];
        return Column(mainAxisSize: MainAxisSize.min, children: [
          if (dar) ...[
            Row(children: [Expanded(child: sure), const SizedBox(width: 8), cik]),
            const SizedBox(height: 6),
            Row(mainAxisAlignment: MainAxisAlignment.center, children: kontroller),
          ] else
            Row(children: [
              Expanded(child: sure),
              const SizedBox(width: 8),
              ...kontroller,
              const SizedBox(width: 6),
              cik,
            ]),
          if (_toplamSaniye > 0) ...[
            const SizedBox(height: 8),
            ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: LinearProgressIndicator(
                value: progress,
                backgroundColor: r.yuzeyGri,
                valueColor: AlwaysStoppedAnimation(sureRengi == r.metin ? r.vurgu : sureRengi),
                minHeight: 8,
              ),
            ),
          ],
          const SizedBox(height: 8),
          Wrap(alignment: WrapAlignment.center, spacing: 6, runSpacing: 6, children: [
            ..._sureDugmeleri(),
          ]),
        ]);
        }),
      ),
    );
  }

  Widget _alarmKatmani() {
    return Positioned.fill(
      // VoiceOver arkadaki düğmelere geçmesin (denetim #8).
      child: BlockSemantics(child: Semantics(
        liveRegion: true,
        label: cev('Süre bitti. ${MacDurumu.sonucBasligi(widget.takimlar) ?? ''}', "Time's up. ${MacDurumu.sonucBasligi(widget.takimlar) ?? ''}"),
        child: AnimatedBuilder(
          animation: _pulseCtrl,
          builder: (context, _) => Material(
            color: Color.lerp(const Color(0xFFB3261E), const Color(0xFFE53935), _pulseCtrl.value),
            child: InkWell(
              onTap: () { _pulseCtrl.reset(); setState(() => _alarmGoster = false); },
              // Yatay küçük ekranda (SE, 375 px yükseklik) taşmasın.
              child: LayoutBuilder(builder: (context, c) => SingleChildScrollView(
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: c.maxHeight, minWidth: c.maxWidth),
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                const Icon(Icons.alarm_rounded, color: Colors.white, size: 96),
                const SizedBox(height: 16),
                FittedBox(
                  child: Text(cev('SÜRE BİTTİ', "TIME'S UP"),
                      style: TextStyle(fontFamily: AppTema.baslikFontu, color: Colors.white, fontSize: 72, fontWeight: FontWeight.w700, letterSpacing: 2)),
                ),
                // Renk noktası kaldırıldı: kırmızı takımda kırmızı zeminde
                // boş halka gibi görünüyordu. Uzun ad/beraberlik FittedBox'la
                // 12-14 px'e küçülüyordu → alt alta, en çok 3 satır.
                if (MacDurumu.sonucBasligi(widget.takimlar) case final baslik?) ...[
                  const SizedBox(height: 14),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(baslik,
                        textAlign: TextAlign.center,
                        maxLines: 3,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                            fontFamily: AppTema.baslikFontu, color: Colors.white, fontSize: 36, fontWeight: FontWeight.w700, height: 1.15)),
                  ),
                ],
                const SizedBox(height: 12),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: Text(
                    // Takım adı ortasından satır kırılmasın ("Roket / Kalemler 1").
                    widget.takimlar.map((t) => '${t.isim} ${t.skor}'.replaceAll(' ', '\u00A0')).join('   •   '),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white.withAlpha(230), fontSize: 22, fontWeight: FontWeight.w700),
                  ),
                ),
                const SizedBox(height: 40),
                // %70 beyaz 3,7:1'di (denetim #3).
                Text(cev('Kapatmak için dokun', 'Tap to close'), style: TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w700)),
              ]),
                ),
              )),
            ),
          ),
        ),
      )),
    );
  }

  /// Kadrolar: en çok 2 sütun. 4 takımda 4 dar sütun ~85 px'e iniyor, adlar
  /// "Asy…" oluyordu (denetim #3). Sayfa kaydığı için listeler tam boy.
  Widget _takimListeleri() {
    final n = widget.takimlar.length;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
      child: LayoutBuilder(builder: (context, c) {
        final sutun = n < 2 ? 1 : 2;
        final w = (c.maxWidth - 8 * (sutun - 1)) / sutun;
        return Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [for (var i = 0; i < n; i++) SizedBox(width: w, child: _takimListesi(i))],
        );
      }),
    );
  }

  Widget _takimListesi(int i) {
    final r = context.renk;
    final t = widget.takimlar[i];
    final cezaliIdler = _takimCezalari(i).map((c) => c.oyuncu.id).toSet();
    final ustMetin = AppTema.ustMetin(t.renk);
    return DragTarget<_SuruklenenOgrenci>(
      onWillAcceptWithDetails: (details) => details.data.kaynakTakimIndex != i,
      onAcceptWithDetails: (details) {
        _takimaTasi(details.data.ogrenci, details.data.kaynakTakimIndex, i);
      },
      builder: (context, candidateData, rejectedData) {
        final uzerindeHover = candidateData.isNotEmpty;
        return Cikartma(
          kayma: 3,
          yaricap: 18,
          kenarKalinligi: uzerindeHover ? 3.5 : 2,
          kenarRengi: uzerindeHover ? r.vurgu : r.kenar,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 10),
                decoration: BoxDecoration(
                  color: t.renk,
                  border: Border(bottom: BorderSide(color: r.kenar, width: 2)),
                ),
                // Uzun takım adında sondaki oyuncu sayısı da kesiliyordu
                // (Gemini Y1); yalnız ad kısalır, sayı hep görünür.
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Flexible(
                    // "Turbo Kaplumb…" diye kesiliyordu: küçülüp sığar.
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text(
                        '${_takimAdi(t)} (${t.oyuncular.length})',
                        style: TextStyle(fontFamily: AppTema.baslikFontu, color: ustMetin, fontWeight: FontWeight.w600, fontSize: 16),
                        maxLines: 1,
                      ),
                    ),
                  ),
                ]),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Column(
                  children: [
                    for (final o in t.oyuncular)
                      Builder(builder: (context) {
                        final isKaptan = t.kaptan != null && o.id == t.kaptan!.id;
                        final isCezali = cezaliIdler.contains(o.id);
                        return LongPressDraggable<_SuruklenenOgrenci>(
                          data: _SuruklenenOgrenci(ogrenci: o, kaynakTakimIndex: i),
                          delay: const Duration(milliseconds: 200),
                          feedback: Material(
                            color: Colors.transparent,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                              decoration: ShapeDecoration(
                                color: t.renk,
                                shape: const StadiumBorder(side: BorderSide(color: AppTema.ana, width: 2)),
                                shadows: const [BoxShadow(color: AppTema.ana, offset: Offset(3, 3))],
                              ),
                              child: Text(o.gorunenAd,
                                  style: TextStyle(color: ustMetin, fontWeight: FontWeight.w800, fontSize: 14)),
                            ),
                          ),
                          childWhenDragging: Opacity(
                            opacity: 0.3,
                            child: _oyuncuSatiri(o, isKaptan: isKaptan, isCezali: isCezali, takimRenk: t.renk),
                          ),
                          child: InkWell(
                            onTap: () => _isimDuzenle(o, i),
                            child: _oyuncuSatiri(o, isKaptan: isKaptan, isCezali: isCezali, takimRenk: t.renk),
                          ),
                        );
                      }),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
