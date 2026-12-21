import 'package:flutter/material.dart';

import '../models/ogrenci.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import '../utils/egitim_yili.dart';
import '../utils/metin.dart';
import '../utils/toplu_ekleme.dart';
import '../widgets/simgeler.dart';
import '../widgets/kalem_simgeleri.dart';
import '../utils/bekleyen_yazma.dart';
import '../dil.dart';

/// Geçmiş yılların sınıflarından öğrenci seçip bu sınıfa aktarır.
///
/// Şubeler her yıl karıştığı için sınıf toptan taşınmıyor: öğretmen 6A'dan
/// üç, 6C'den dört öğrenciyi seçip 7E'ye ekleyebiliyor. Aktarılan kayıt
/// yenidir; eski sınıftaki kayıt arşivde olduğu gibi kalır.
class GecenYildanEkleEkrani extends StatefulWidget {
  final String hedefSinifId;
  final String hedefSinifAd;
  const GecenYildanEkleEkrani({super.key, required this.hedefSinifId, required this.hedefSinifAd});

  @override
  State<GecenYildanEkleEkrani> createState() => _GecenYildanEkleEkraniState();
}

class _EskiSinif {
  final String id, ad, yil;
  final List<Ogrenci> ogrenciler;
  _EskiSinif(this.id, this.ad, this.yil, this.ogrenciler);
}

class _GecenYildanEkleEkraniState extends State<GecenYildanEkleEkrani> {
  late final FirestoreService _db = FirestoreService(uid: AuthService().uid);
  final _aramaC = TextEditingController();
  List<_EskiSinif> _siniflar = [];
  Set<String> _mevcutAdlar = {};
  /// Seçim anahtarı: "sınıfId/öğrenciId".
  final Set<String> _secili = {};
  bool _yukleniyor = true;
  bool _hata = false;
  bool _kaydediyor = false;

  @override
  void initState() {
    super.initState();
    _yukle();
  }

  @override
  void dispose() {
    _aramaC.dispose();
    super.dispose();
  }

  Future<void> _yukle() async {
    setState(() { _yukleniyor = true; _hata = false; });
    try {
      final simdiki = EgitimYili.simdiki;
      final snap = await _db.siniflarGetir();
      final eskiler = snap.docs.where((d) {
        final yil = EgitimYili.sinifin(d.data() as Map<String, dynamic>?);
        return yil.compareTo(simdiki) < 0;
      }).toList();
      final sonuc = await Future.wait(eskiler.map((d) async {
        final data = d.data() as Map<String, dynamic>?;
        final ogrenciler = await _db.ogrencileriGetir(d.id);
        return _EskiSinif(d.id, (data?['ad'] ?? d.id).toString(), EgitimYili.sinifin(data), ogrenciler);
      }));
      // En yeni yıl üstte, yıl içinde sınıf adına göre.
      sonuc.sort((a, b) {
        final y = b.yil.compareTo(a.yil);
        return y != 0 ? y : trKarsilastir(a.ad, b.ad);
      });
      final mevcut = await _db.mevcutOgrenciAdlari(widget.hedefSinifId);
      if (!mounted) return;
      setState(() {
        _siniflar = sonuc.where((s) => s.ogrenciler.isNotEmpty).toList();
        _mevcutAdlar = mevcut.map(adAnahtari).toSet();
        _yukleniyor = false;
      });
    } catch (_) {
      if (mounted) setState(() { _hata = true; _yukleniyor = false; });
    }
  }

  bool _sinifta(Ogrenci o) => _mevcutAdlar.contains(adAnahtari(o.ad));

  /// Aynı (Türkçe duyarsız) ada sahip başka bir kayıt zaten seçili mi?
  /// Öğrenci iki eski sınıfta da kayıtlıysa ikisi birden aktarılınca hedefte
  /// iki kayıt oluşuyordu; özelliğin amacı bunu önlemek (Kararlar, 2026-10-03).
  bool _baskaAyniAdSecili(_EskiSinif s, Ogrenci o) {
    final ak = adAnahtari(o.ad);
    for (final es in _siniflar) {
      for (final eo in es.ogrenciler) {
        if (es.id == s.id && eo.id == o.id) continue;
        if (_secili.contains('${es.id}/${eo.id}') && adAnahtari(eo.ad) == ak) return true;
      }
    }
    return false;
  }

  Future<void> _aktar() async {
    if (_secili.isEmpty || _kaydediyor) return;
    final kopyalar = <Ogrenci>[];
    for (final s in _siniflar) {
      for (final o in s.ogrenciler) {
        if (_secili.contains('${s.id}/${o.id}')) {
          kopyalar.add(o.yeniYilKopyasi(sinifId: s.id, sinifAd: s.ad, egitimYili: s.yil));
        }
      }
    }
    // Aynı adlı iki FARKLI öğrenci gerçekten olabilir: engelleme, sor.
    final tekrar = tekrarEdenAdlar(kopyalar.map((o) => o.ad));
    if (tekrar.isNotEmpty) {
      final devam = await showDialog<bool>(
        context: context,
        builder: (c) => AlertDialog(
          title: Text(cev("Aynı İsim İki Kez Seçili", "Same Name Selected Twice")),
          content: Text(cev("Şu isimler iki eski sınıftan da seçili, hedef sınıfta ikişer kayıt olur: "
              // Demo modunda gerçek ad görünmesin (denetim #6 kod #12).
              "${tekrar.map((ad) => kopyalar.firstWhere((o) => o.ad == ad).gorunenAd).join(', ')}.\n\nAynı öğrenciyse birini seçimden çıkar; "
              "gerçekten iki ayrı öğrenciyse yine de ekle.", "These names are selected from two old classes and would be added twice: ${tekrar.map((ad) => kopyalar.firstWhere((o) => o.ad == ad).gorunenAd).join(', ')}.\n\nIf it's the same student, deselect one. If they really are two different students, add them anyway.")),
          actions: [
            TextButton(onPressed: () => Navigator.pop(c, false), child: Text(cev("Vazgeç", "Cancel"))),
            ElevatedButton(onPressed: () => Navigator.pop(c, true), child: Text(cev("Yine de Ekle", "Add Anyway"))),
          ],
        ),
      );
      if (devam != true || !mounted) return;
    }
    setState(() => _kaydediyor = true);
    try {
      final gitti = await kuyrukluYaz(_db.ogrencilerTopluEkle(widget.hedefSinifId, kopyalar));
      if (!gitti && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
      }
      if (mounted) Navigator.pop(context, kopyalar.length);
    } catch (e) {
      if (!mounted) return;
      setState(() => _kaydediyor = false);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(cev("Öğrenciler eklenemedi. ${FirestoreService.hataMesaji(e)}", "Couldn't add students. ${FirestoreService.hataMesaji(e)}")),
        backgroundColor: AppTema.tehlike,
      ));
    }
  }

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    return Scaffold(
      backgroundColor: r.sayfa,
      appBar: AppBar(
        backgroundColor: r.sayfa,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
        foregroundColor: r.metin,
        elevation: 0,
        title: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(cev("Geçen Yıldan Ekle", "Add from Last Year"), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          Text(cev("Hedef: ${widget.hedefSinifAd}", "To: ${widget.hedefSinifAd}"), style: const TextStyle(fontFamily: AppTema.govdeFontu, fontSize: 12, fontWeight: FontWeight.w600)),
        ]),
      ),
      body: Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
          child: _govde(),
        ),
      ),
      bottomNavigationBar: _yukleniyor || _hata || _siniflar.isEmpty ? null : _altCubuk(),
    );
  }

  Widget _govde() {
    final r = context.renk;
    if (_yukleniyor) return Center(child: CircularProgressIndicator(color: r.vurgu));
    if (_hata) {
      return Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(cev("Geçmiş sınıflar okunamadı.", "Couldn't load past classes."), style: TextStyle(color: r.tehlike)),
          const SizedBox(height: 8),
          TextButton(onPressed: _yukle, child: Text(cev("Tekrar Dene", "Try Again"))),
        ]),
      );
    }
    if (_siniflar.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Icon(Icons.history_rounded, size: 64, color: r.bosDurumIkonu),
            const SizedBox(height: 12),
            Text(cev("Geçmiş yıllarda öğrencili sınıf yok", "No past classes with students"),
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: r.metinIkincil)),
            const SizedBox(height: 6),
            Text(cev("Geçen yılın sınıfları burada görünür. Bir sınıfı geçmiş yıla taşımak için Sınıflarım'da kartın ⋯ menüsünden 'Geçmiş Yıla Taşı'nı seç.", "Last year's classes appear here. To move a class to a past year, open the ⋯ menu on its card in Your Classes and choose 'Move to Past Year'."),
                textAlign: TextAlign.center, style: TextStyle(fontSize: 13, color: r.metinUcuncul)),
          ]),
        ),
      );
    }
    final q = kucult(_aramaC.text.trim());
    final bolumler = <Widget>[];
    for (final s in _siniflar) {
      // Görünen ada göre ara ve sırala: gerçek ada göre arama/sıralama demo
      // modunda sahte adı gerçek kişiye bağlıyordu (denetim #3).
      final liste = (q.isEmpty ? [...s.ogrenciler] : s.ogrenciler.where((o) => kucult(o.gorunenAd).contains(q)).toList())
        ..sort((a, b) => trKarsilastir(a.gorunenAd, b.gorunenAd));
      if (liste.isEmpty) continue;
      final secilebilir = liste.where((o) => !_sinifta(o)).toList();
      final hepsiSecili = secilebilir.isNotEmpty && secilebilir.every((o) => _secili.contains('${s.id}/${o.id}') || _baskaAyniAdSecili(s, o));
      bolumler.add(Padding(
        padding: const EdgeInsets.fromLTRB(4, 16, 0, 4),
        child: Row(children: [
          Expanded(
            child: Text("${buyut(s.ad)}  ·  ${s.yil}",
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.1, color: r.metinUcuncul)),
          ),
          if (secilebilir.isNotEmpty)
            TextButton(
              onPressed: () => setState(() {
                for (final o in secilebilir) {
                  final k = '${s.id}/${o.id}';
                  if (hepsiSecili) {
                    _secili.remove(k);
                  } else if (!_baskaAyniAdSecili(s, o)) {
                    // Başka sınıftan aynı adla seçilmişse atla: toplu seçim
                    // aynı kişiyi iki kez eklemesin. Tek tek seçilebilir.
                    _secili.add(k);
                  }
                }
              }),
              child: Text(hepsiSecili ? cev("Seçimi Kaldır", "Deselect All") : cev("Tümünü Seç", "Select All")),
            ),
        ]),
      ));
      bolumler.add(Material(
        color: r.kart,
        borderRadius: BorderRadius.circular(12),
        clipBehavior: Clip.antiAlias,
        child: Column(children: [
          for (final o in liste) _satir(s, o),
        ]),
      ));
    }
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        TextField(
          controller: _aramaC,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            hintText: cev("Öğrenci ara...", "Search students..."),
            prefixIcon: const Icon(Icons.search_rounded),
          ),
        ),
        const SizedBox(height: 8),
        Text(cev("Ad, cinsiyet, beceri puanı, element ve sağlık notları taşınır. Yoklama, sayaçlar, notlar ve rozetler yeni yılda sıfırdan başlar.", "Name, gender, skill score, element and health notes are copied. Attendance, counters, notes and badges start fresh in the new year."),
            style: TextStyle(fontSize: 12, color: r.metinIkincil)),
        if (bolumler.isEmpty)
          Padding(
            padding: const EdgeInsets.only(top: 32),
            child: Center(child: Text(cev("Aramaya uyan öğrenci yok.", "No students match your search."), style: TextStyle(color: r.metinUcuncul))),
          ),
        ...bolumler,
      ],
    );
  }

  Widget _satir(_EskiSinif s, Ogrenci o) {
    final k = '${s.id}/${o.id}';
    final sinifta = _sinifta(o);
    final r = context.renk;
    return CheckboxListTile(
      value: sinifta || _secili.contains(k),
      onChanged: sinifta ? null : (v) => setState(() => v == true ? _secili.add(k) : _secili.remove(k)),
      controlAffinity: ListTileControlAffinity.leading,
      activeColor: r.vurgu,
      dense: true,
      title: Row(children: [
        CinsiyetSimgesi(o.isMale, boyut: 16),
        const SizedBox(width: 6),
        Flexible(child: Text(o.gorunenAd, overflow: TextOverflow.ellipsis,
            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600,
                color: sinifta ? r.metinUcuncul : (r.metin)))),
        if (o.saglikNotlari.isNotEmpty) ...[
          const SizedBox(width: 6),
          const OzelSimgeWidget(OzelSimge.saglik, size: 16, color: Colors.teal),
        ],
      ]),
      subtitle: sinifta
          ? Text(cev("Zaten bu sınıfta", "Already in this class"), style: TextStyle(fontSize: 12, color: r.metinUcuncul))
          : (_secili.contains(k) && _baskaAyniAdSecili(s, o)
              ? Text(cev("Aynı adla başka sınıftan da seçili", "Same name also selected from another class"), style: TextStyle(fontSize: 12, color: r.uyari))
              : null),
    );
  }

  Widget _altCubuk() {
    final n = _secili.length;
    final r = context.renk;
    return SafeArea(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: r.kart,
          boxShadow: [BoxShadow(color: Colors.black.withAlpha(15), blurRadius: 10, offset: const Offset(0, -2))],
        ),
        child: Row(children: [
          Expanded(
            child: Text(n == 0 ? cev("Öğrenci seç", "Select students") : cev("$n öğrenci seçildi", "${adet(n, 'student')} selected"),
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: r.metin)),
          ),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: r.vurgu,
              foregroundColor: r.vurguMetin,
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
              elevation: 2,
            ),
            onPressed: n == 0 || _kaydediyor ? null : _aktar,
            icon: _kaydediyor
                ? SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: r.vurguMetin))
                : const Icon(Icons.group_add_rounded),
            label: Text(n == 0 ? cev("Ekle", "Add") : cev("$n Öğrenci Ekle", "Add ${adet(n, 'Student')}"), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
          ),
        ]),
      ),
    );
  }
}
