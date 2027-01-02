import '../tema.dart';
import '../tema_renkleri.dart';
import '../utils/bekleyen_yazma.dart';
import '../utils/metin.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'dart:async';
import 'package:flutter/foundation.dart' show kIsWeb, defaultTargetPlatform, TargetPlatform;
import '../services/alarm_servisi.dart' show BildirimTercihi;
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../widgets/girdi.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../services/analytics_service.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';
import '../widgets/yardim_diyalogu.dart';
import '../widgets/cikartma.dart';
import '../services/demo_modu.dart';
import '../services/ders_onerisi.dart';
import 'admin_ekrani.dart';
import '../dil.dart';

class ProfilEkrani extends StatefulWidget {
  /// true ise ilk kayıt akışı (geri tuşu yok, zorunlu doldurma)
  final bool ilkKayit;

  /// ilkKayit=true iken kaydet tamamlandığında çağrılır. main.dart'taki
  /// _ProfilKontrol bu callback ile state'i günceller — nested Navigator
  /// kullanmamıza gerek kalmaz (iPad'de siyah ekran bug'ı bu yüzdendi).
  final VoidCallback? onIlkKayitTamamlandi;

  const ProfilEkrani({super.key, this.ilkKayit = false, this.onIlkKayitTamamlandi});

  @override
  State<ProfilEkrani> createState() => _ProfilEkraniState();
}

class _ProfilEkraniState extends State<ProfilEkrani> {
  // late: alan başlatıcısı olarak çalışırsa, hesap silme/çıkış sırasında
  // oturum kapanmışken bu widget yeniden kurulduğunda hata fırlatır.
  late final _db = FirestoreService(uid: AuthService().uid);
  final _adCtrl = TextEditingController();
  final _okulCtrl = TextEditingController();
  final _sehirCtrl = TextEditingController();
  String _brans = 'Beden Eğitimi';
  bool _yukleniyor = true;
  bool _kaydediliyor = false;
  /// Kaydedilmemiş değişiklik var mı — geri tuşunda uyarmak için.
  /// Eskiden PopScope yalnızca ilk kayıt akışını koruyordu.
  bool _kirli = false;

  static const _branslar = [
    'Beden Eğitimi',
    'Matematik',
    'Fen Bilimleri',
    'Türkçe',
    'Sosyal Bilgiler',
    'İngilizce',
    'Müzik',
    'Görsel Sanatlar',
    'Teknoloji ve Tasarım',
    'Din Kültürü',
    'Rehberlik',
    'Diğer',
  ];

  @override
  void initState() {
    super.initState();
    _profilYukle();
  }

  /// Profil okunamadı: alanlar boş. Kaydet önce yeniden okur, yoksa boş
  /// form kayıtlı okulu/branşı silerdi (denetim #8).
  bool _okunamadi = false;

  Future<bool> _profilOku() async {
    try {
      final data = await _db.profilGetir().timeout(const Duration(seconds: 10));
      if (!mounted) return false;
      if (data != null) {
        // Yeniden okumada öğretmenin yazdıkları ezilmez.
        if (_adCtrl.text.isEmpty) _adCtrl.text = data['ad'] ?? '';
        if (_okulCtrl.text.isEmpty) _okulCtrl.text = data['okul'] ?? '';
        if (_sehirCtrl.text.isEmpty) _sehirCtrl.text = data['sehir'] ?? '';
        _brans = data['brans'] ?? 'Beden Eğitimi';
      }
      _okunamadi = false;
      return true;
    } catch (_) {
      _okunamadi = true;
      return false;
    }
  }

  void _okunamadiGoster() => ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(cev('Profil bilgilerin yüklenemedi. İnternetini kontrol et.', "Couldn't load your profile. Check your internet.")),
        backgroundColor: AppTema.tehlike,
      ));

  Future<void> _profilYukle() async {
    if (!await _profilOku() && mounted) _okunamadiGoster();
    _ilkMetinler = [_adCtrl.text, _okulCtrl.text, _sehirCtrl.text];
    // Ön doldurma bittikten SONRA dinle, yoksa açılışta kirli görünür.
    for (final c in [_adCtrl, _okulCtrl, _sehirCtrl]) {
      c.addListener(_kirliIsaretle);
    }
    // İlk kayıt akışında Ad Soyad'ı sırayla şu kaynaklardan pre-fill et.
    // Apple Guideline 4: Sign in with Apple sonrası bu bilgi REQUIRED olamaz —
    // alan tamamen boş bırakılabilir, _kaydet "Öğretmen" varsayılanı atar.
    if (widget.ilkKayit && _adCtrl.text.isEmpty) {
      final user = AuthService().currentUser;
      final displayName = user?.displayName;
      if (displayName != null && displayName.isNotEmpty) {
        // 1. Auth'tan gelen ad-soyad (Apple ilk eşleşmede + Google her zaman)
        _adCtrl.text = displayName;
      } else if (user?.email != null && user!.email!.contains('@')) {
        // 2. Apple ad göndermediyse e-posta prefix'i (örn. demo@cember.org → "demo")
        _adCtrl.text = user.email!.split('@').first;
      }
      // 3. Hiçbiri yoksa boş kalır — kullanıcı isterse doldurur, _kaydet
      //    boş ise "Öğretmen" atar (Apple'ın REQUIRED yasağına uygun)
    }
    if (mounted) setState(() => _yukleniyor = false);
  }

  Future<void> _kaydet() async {
    // Apple Guideline 4: Sign in with Apple sonrası ad/email REQUIRED
    // yapamayız. Boş bırakırsa varsayılan değer atıyoruz, kullanıcı sonra
    // Profilim ekranından düzenleyebilir.
    final ad = _adCtrl.text.trim().isEmpty ? cev("Öğretmen", "Teacher") : _adCtrl.text.trim();

    setState(() => _kaydediliyor = true);
    if (_okunamadi) {
      final tamam = await _profilOku();
      if (!mounted) return;
      setState(() => _kaydediliyor = false);
      if (!tamam) _okunamadiGoster();
      // Gelen bilgiler formda görünsün; öğretmen bakıp yeniden kaydeder.
      return;
    }
    try {
      final gitti = await kuyrukluYaz(_db.profilKaydet({
        'ad': ad,
        'okul': _okulCtrl.text.trim(),
        'sehir': _sehirCtrl.text.trim(),
        'brans': _brans,
        'email': AuthService().currentUser?.email ?? '',
      }));
      if (!gitti && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
      }
    } catch (e) {
      if (mounted) {
        setState(() => _kaydediliyor = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(cev('Kaydedilemedi. ${FirestoreService.hataMesaji(e)}', "Couldn't save. ${FirestoreService.hataMesaji(e)}")),
          backgroundColor: AppTema.tehlike,
        ));
      }
      return;
    }

    if (widget.ilkKayit) {
      unawaited(AnalyticsService.profilTamamlandi(sehir: _sehirCtrl.text.trim(), brans: _brans));
    }

    if (mounted) {
      setState(() { _kaydediliyor = false; _kirli = false; });
      if (widget.ilkKayit) {
        // Callback varsa onu kullan (main.dart'tan çağrı, nested Navigator yok)
        // Yoksa eski davranış: pop ile sinyal ver (backward compat)
        if (widget.onIlkKayitTamamlandi != null) {
          widget.onIlkKayitTamamlandi!();
        } else {
          Navigator.pop(context, true);
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(cev("Profil kaydedildi.", "Profile saved.")),
          backgroundColor: AppTema.basari,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        ));
        Navigator.pop(context);
      }
    }
  }

  List<String> _ilkMetinler = const ['', '', ''];

  void _kirliIsaretle() {
    // Alana yalnız dokunmak (seçim değişimi) da kirli sayılıyordu (denetim #4 O6).
    final degisti = [_adCtrl.text, _okulCtrl.text, _sehirCtrl.text]
        .asMap().entries.any((e) => e.value != _ilkMetinler[e.key]);
    if (degisti != _kirli && mounted) setState(() => _kirli = degisti);
  }

  /// Web çıkışında bekleyen yazmalar birkaç saniye beklenir; gitmediyse
  /// öğretmene sorulur. true: çıkılabilir.
  Future<bool> _cikistaKayitlarGitti() async {
    final gitti = await bekleyenYazmalarGitti(
        () => FirebaseFirestore.instance.waitForPendingWrites());
    if (gitti || !mounted) return true;
    final cik = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev('Gönderilmemiş kayıtlar var', 'You have unsynced changes')),
        content: Text(cev('Gönderilmemiş kayıtlar var; şimdi çıkarsan silinecek. '
            'İnternet gelince tekrar dene.', "Some changes haven't synced yet and will be deleted if you sign out now. Try again when you're online.")),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(cev('Vazgeç', 'Cancel'))),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(cev('Çık', 'Sign Out'),
                style: TextStyle(color: ctx.renk.tehlike, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
    return cik ?? false;
  }

  /// Dil değişince uygulama baştan kurulur, yazılmış form alanları gider.
  Future<void> _dilDegistir(DilSecimi yeni) async {
    if (_kirli && !await _cikisOnayi()) return;
    await DilTercihi.ayarla(yeni);
  }

  /// Kaydedilmemiş değişiklikle çıkmadan önce sorar.
  Future<bool> _cikisOnayi() async {
    final cikilsin = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev('Kaydedilmemiş değişiklikler', 'Unsaved changes')),
        content: Text(cev('Profilinde yaptığın değişiklikler kaydedilmedi. Çıkarsan kaybolacak.', "Your profile changes aren't saved. They'll be lost if you leave.")),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(cev('Vazgeç', 'Cancel'))),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(cev('Kaydetmeden çık', 'Leave without saving'),
                style: TextStyle(color: ctx.renk.tehlike, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
    return cikilsin ?? false;
  }

  @override
  void dispose() {
    _adCtrl.dispose();
    _okulCtrl.dispose();
    _sehirCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    return PopScope(
      // İlk kayıt akışında geri tuşu zaten kapalı; normal düzenlemede ise
      // yalnızca kaydedilmemiş değişiklik varsa araya giriyoruz.
      canPop: !widget.ilkKayit && !_kirli,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop || widget.ilkKayit) return;
        if (await _cikisOnayi() && mounted) {
          if (context.mounted) Navigator.pop(context);
        }
      },
      child: Scaffold(
        backgroundColor: r.sayfa,
        appBar: AppBar(
          backgroundColor: r.sayfa,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
          foregroundColor: r.metin,
          title: Text(widget.ilkKayit ? cev("Profilini Tamamla", "Complete Your Profile") : cev("Profilim", "Profile"),
              style: const TextStyle(fontWeight: FontWeight.w800)),
          centerTitle: true,
          automaticallyImplyLeading: !widget.ilkKayit,
          actions: widget.ilkKayit ? null : [
            IconButton(
              icon: const Icon(Icons.help_outline_rounded),
              tooltip: cev('Yardım', 'Help'),
              onPressed: () => YardimDiyalogu.goster(
                context,
                baslik: cev('Profilim — Yardım', 'Profile — Help'),
                bolumler: [
                  YardimBolumu(
                    ikon: Icons.person_rounded,
                    baslik: cev('Profil bilgileri', 'Profile details'),
                    aciklama: cev('Ad, okul, şehir ve branş bilgileri. Apple/Google ile giriş yaptıysan Ad Soyad otomatik dolar — istersen değiştirebilirsin. Branş listede yoksa "Diğer" seç.', 'Your name, school, city and subject. If you signed in with Apple or Google, your name is filled in for you, and you can change it. If your subject isn\'t listed, choose "Other".'),
                    renk: Color(0xFF1976D2),
                  ),
                  YardimBolumu(
                    ikon: Icons.email_outlined,
                    baslik: cev('E-posta', 'Email'),
                    aciklama: cev('Hangi hesapla giriş yaptığını gösterir. Değiştirilemez — yeni e-posta için yeni hesap açman lazım.', "Shows which account you're signed in with. It can't be changed; to use a new email, create a new account."),
                    renk: Color(0xFF43A047),
                  ),
                  YardimBolumu(
                    ikon: Icons.delete_forever_rounded,
                    baslik: cev('Hesabımı sil (Tehlikeli Bölge)', 'Delete my account (Danger Zone)'),
                    aciklama: cev('Tüm sınıfların, öğrencilerin, kayıtların ve profilin kalıcı olarak silinir. İki aşamalı onay var (SIL yazman gerek). İşlem geri ALINAMAZ — silinince Çember\'i yeniden indirip yeni hesap açman gerekir.', "Permanently deletes all your classes, students, records and your profile. You confirm in two steps (you need to type DELETE). This CAN'T be undone; to use Çember again you'd need to create a new account."),
                    renk: Color(0xFFE53935),
                  ),
                  YardimBolumu(
                    ikon: Icons.privacy_tip_rounded,
                    baslik: cev('Gizlilik politikası', 'Privacy policy'),
                    aciklama: cev('KVKK uyumlu. Verilerin Google Firebase altyapısında, şifreli bağlantı üzerinden saklanır; güvenlik kuralları sayesinde diğer öğretmenler sınıflarını göremez. Detay: cemberapp-2a101.web.app/privacy.html', 'Compliant with Turkey\'s data protection law (KVKK). Your data is stored on Google Firebase over an encrypted connection, and security rules mean other teachers can\'t see your classes. Details: cemberapp-2a101.web.app/privacy-en.html'),
                    renk: Color(0xFF8E24AA),
                  ),
                ],
              ),
            ),
          ],
        ),
        body: _yukleniyor
            ? Center(child: CircularProgressIndicator(color: r.vurgu))
            : SafeArea(
                bottom: true,
                child: SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(24, 24, 24, 48),
                  // Center yerine Align.topCenter: SingleChildScrollView unbounded
                  // height verdiği için Center vertical olarak deli davranıyor,
                  // tall içerik ekran dışına taşıyor ve scroll bozuluyor (iPad bug).
                  child: Align(
                  alignment: Alignment.topCenter,
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 480),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (widget.ilkKayit) ...[
                          Text(cev("Hoş geldin!", "Welcome!"),
                              style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
                          const SizedBox(height: 4),
                          Text(cev("Seni daha iyi tanıyalım.", "Tell us a little about yourself."),
                              style: TextStyle(color: r.metinIkincil, fontSize: 14)),
                          const SizedBox(height: 28),
                        ],
                        _buildField(cev("Ad Soyad", "Full Name"), _adCtrl, Icons.person_rounded),
                        const SizedBox(height: 16),
                        _buildField(cev("Okul", "School"), _okulCtrl, Icons.school_rounded),
                        const SizedBox(height: 16),
                        _buildField(cev("Şehir", "City"), _sehirCtrl, Icons.location_city_rounded, maxLength: GirdiSiniri.sehir),
                        const SizedBox(height: 16),
                        Text(cev("Branş", "Subject"), style: TextStyle(color: r.metinGovde, fontWeight: FontWeight.w600, fontSize: 13)),
                        const SizedBox(height: 8),
                        // Çıplak DropdownButton, diğer alanların prefixIcon +
                        // OutlineInputBorder desenine uymuyordu; odak durumu
                        // da yoktu. Artık _buildField ile aynı görünüyor.
                        DropdownButtonFormField<String>(
                          initialValue: _brans,
                          isExpanded: true,
                          borderRadius: BorderRadius.circular(14),
                          decoration: InputDecoration(
                            prefixIcon: Icon(Icons.school_rounded, color: r.ikonAna, size: 20),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          ),
                          items: _branslar.map((b) => DropdownMenuItem(value: b, child: Text(bransGoster(b)))).toList(),
                          onChanged: (val) => setState(() {
                            _brans = val!;
                            _kirli = true;
                          }),
                        ),
                        const SizedBox(height: 32),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              minimumSize: const Size.fromHeight(52),
                              backgroundColor: r.vurgu,
                              foregroundColor: r.vurguMetin,
                              elevation: 2,
                            ),
                            onPressed: _kaydediliyor ? null : _kaydet,
                            child: _kaydediliyor
                                ? SizedBox(height: 22, width: 22, child: CircularProgressIndicator(color: r.vurguMetin, strokeWidth: 2.5))
                                : Text(cev("Kaydet", "Save"), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                          ),
                        ),
                        // Görünüm cihaz ayarı: hemen uygulanır, form verisi
                        // değil — "kaydedilmemiş değişiklik" sayılmaz.
                        const SizedBox(height: 28),
                        Text(cev("Görünüm", "Appearance"), style: TextStyle(color: r.metinGovde, fontWeight: FontWeight.w600, fontSize: 13)),
                        const SizedBox(height: 8),
                        ValueListenableBuilder<ThemeMode>(
                          valueListenable: TemaTercihi.mod,
                          builder: (context, mod, _) => SizedBox(
                            width: double.infinity,
                            child: SegmentedButton<ThemeMode>(
                              segments: [
                                ButtonSegment(
                                  value: ThemeMode.system,
                                  icon: Icon(Icons.brightness_auto_rounded),
                                  label: Text(cev("Sistem", "System")),
                                ),
                                ButtonSegment(
                                  value: ThemeMode.light,
                                  icon: Icon(Icons.light_mode_rounded),
                                  label: Text(cev("Açık", "Light")),
                                ),
                                ButtonSegment(
                                  value: ThemeMode.dark,
                                  icon: Icon(Icons.dark_mode_rounded),
                                  label: Text(cev("Koyu", "Dark")),
                                ),
                              ],
                              selected: {mod},
                              showSelectedIcon: false,
                              onSelectionChanged: (secim) => TemaTercihi.ayarla(secim.first),
                            ),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(cev("Sistem: telefonunun açık/koyu ayarına uyar. Bu cihazda saklanır.", "System follows your phone's light/dark setting. Saved on this device."),
                            style: TextStyle(color: r.metinUcuncul, fontSize: 12)),
                        const SizedBox(height: 28),
                        Text(cev('Dil', 'Language'), style: TextStyle(color: r.metinGovde, fontWeight: FontWeight.w600, fontSize: 13)),
                        const SizedBox(height: 8),
                        ValueListenableBuilder<DilSecimi>(
                          valueListenable: DilTercihi.secim,
                          builder: (context, secim, _) => SizedBox(
                            width: double.infinity,
                            child: SegmentedButton<DilSecimi>(
                              segments: [
                                ButtonSegment(value: DilSecimi.sistem, label: Text(cev('Sistem', 'System'))),
                                const ButtonSegment(value: DilSecimi.tr, label: Text('Türkçe')),
                                const ButtonSegment(value: DilSecimi.en, label: Text('English')),
                              ],
                              selected: {secim},
                              showSelectedIcon: false,
                              onSelectionChanged: (s) => _dilDegistir(s.first),
                            ),
                          ),
                        ),
                        if (!widget.ilkKayit) ...[
                          // Sınıflarım'ın üst çubuğundaki demo, yardım, admin ve
                          // çıkış buraya taşındı (Sabri, 2026-10-04): ana ekranda
                          // yalnız arama ve profil kalsın.
                          const SizedBox(height: 28),
                          Text(cev("Uygulama", "App"), style: TextStyle(color: r.metinGovde, fontWeight: FontWeight.w600, fontSize: 13)),
                          const SizedBox(height: 8),
                          Cikartma(
                            kayma: 3,
                            yaricap: 20,
                            child: Column(children: [
                              ValueListenableBuilder<bool>(
                                valueListenable: DemoModu.durum,
                                builder: (context, aktif, _) => SwitchListTile(
                                  secondary: Icon(aktif ? Icons.visibility_off_rounded : Icons.visibility_rounded, color: r.ikonAna),
                                  title: Text(cev('Demo modu', 'Demo mode'), style: TextStyle(fontWeight: FontWeight.w800)),
                                  subtitle: Text(cev('Öğrenci adları sahte isimlerle görünür (sunum, ekran görüntüsü)', 'Shows made-up student names (for presentations and screenshots)'),
                                      style: TextStyle(color: r.metinIkincil, fontSize: 13)),
                                  value: aktif,
                                  onChanged: (v) => DemoModu.aktif = v,
                                ),
                              ),
                              Divider(height: 1, color: r.cizgi),
                              ValueListenableBuilder<bool>(
                                valueListenable: DersOnerisi.acik,
                                builder: (context, acik, _) => SwitchListTile(
                                  secondary: Icon(Icons.schedule_rounded, color: r.ikonAna),
                                  title: Text(cev('Ders saati önerisi', 'Class suggestion by schedule'), style: TextStyle(fontWeight: FontWeight.w800)),
                                  subtitle: Text(
                                      cev('Bu gün ve saatte sık açtığın sınıfı en üstte gösterir. İki hafta sonra önermeye başlar. Yalnız bu cihazda saklanır; kapatınca silinir.', 'Shows the class you usually open on this day at this time at the top. Suggestions start after two weeks. This history is stored only on this device and deleted when you turn this off.'),
                                      style: TextStyle(color: r.metinIkincil, fontSize: 13)),
                                  value: acik,
                                  onChanged: DersOnerisi.ayarla,
                                ),
                              ),
                              // Yalnız iOS uygulamasında telefon bildirimi var.
                              if (!kIsWeb && defaultTargetPlatform == TargetPlatform.iOS) ...[
                                Divider(height: 1, color: r.cizgi),
                                ValueListenableBuilder<bool>(
                                  valueListenable: BildirimTercihi.adGoster,
                                  builder: (context, acik, _) => SwitchListTile(
                                    secondary: Icon(Icons.notifications_active_rounded, color: r.ikonAna),
                                    title: Text(cev('Mola bildiriminde öğrenci adı', 'Student name in break notifications'),
                                        style: TextStyle(fontWeight: FontWeight.w800)),
                                    subtitle: Text(
                                        acik
                                            ? cev('Kilit ekranında “Ali Y. (Kırmızı) oyuna dönebilir” yazar. Tam ad hiç yazılmaz.', 'The lock screen shows “Ali Y. (Red) can return to the game”. Full names are never shown.')
                                            : cev('Kilit ekranında yalnız takım rengi yazar: “Kırmızı takımındaki oyuncu oyuna dönebilir”.', 'The lock screen shows only the team color: “The Red team player can return to the game”.'),
                                        style: TextStyle(color: r.metinIkincil, fontSize: 13)),
                                    value: acik,
                                    onChanged: BildirimTercihi.ayarla,
                                  ),
                                ),
                              ],
                              Divider(height: 1, color: r.cizgi),
                              ListTile(
                                leading: Icon(Icons.help_outline_rounded, color: r.ikonAna),
                                title: Text(cev('Nasıl kullanılır?', 'How does it work?'), style: TextStyle(fontWeight: FontWeight.w800)),
                                trailing: Icon(Icons.chevron_right_rounded, color: r.ikonPasif),
                                onTap: () => YardimDiyalogu.siniflarim(context),
                              ),
                              if (AuthService().isAdmin) ...[
                                Divider(height: 1, color: r.cizgi),
                                ListTile(
                                  leading: Icon(Icons.admin_panel_settings_rounded, color: r.ikonAna),
                                  title: Text(cev('Admin paneli', 'Admin panel'), style: TextStyle(fontWeight: FontWeight.w800)),
                                  trailing: Icon(Icons.chevron_right_rounded, color: r.ikonPasif),
                                  onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AdminEkrani())),
                                ),
                              ],
                              Divider(height: 1, color: r.cizgi),
                              ListTile(
                                leading: Icon(Icons.logout_rounded, color: r.ikonAna),
                                title: Text(cev('Çıkış Yap', 'Sign Out'), style: TextStyle(fontWeight: FontWeight.w800)),
                                // Profil üstte açıkken çıkış yapılınca yığında kalıp
                                // giriş ekranının üstünde duruyordu; önce köke dön.
                                onTap: () async {
                                  // Web'de çıkış önbelleği siler; kuyruktaki
                                  // yoklama/kart kayıtları gitmeden silinmesin.
                                  if (kIsWeb && !await _cikistaKayitlarGitti()) return;
                                  if (!context.mounted) return;
                                  Navigator.of(context).popUntil((rota) => rota.isFirst);
                                  unawaited(AuthService().signOut());
                                },
                              ),
                            ]),
                          ),
                          const SizedBox(height: 20),
                          Center(
                            child: Text(
                              AuthService().currentUser?.email ?? '',
                              // grey.shade400 üzerinde 1,7:1'di (denetim Y7).
                              style: TextStyle(color: r.metinIkincil, fontSize: 13),
                            ),
                          ),
                          // Uygulama içinde politikaya tıklanabilir bağlantı yoktu (denetim #4 Y7).
                          Center(
                            child: TextButton.icon(
                              onPressed: () => launchUrl(Uri.parse(gizlilikPolitikasiUrl), mode: LaunchMode.externalApplication),
                              icon: const Icon(Icons.privacy_tip_outlined, size: 18),
                              label: Text(cev('Gizlilik Politikası ve Aydınlatma Metni', 'Privacy Policy and Data Notice')),
                            ),
                          ),
                          const SizedBox(height: 48),
                          Divider(color: r.cizgi, height: 1),
                          const SizedBox(height: 20),
                          Text(
                            cev("Tehlikeli Bölge", "Danger Zone"),
                            style: TextStyle(
                              color: r.yokMetin,
                              fontWeight: FontWeight.w800,
                              fontSize: 13,
                              letterSpacing: 0.5,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            cev("Hesabını silmek tüm sınıflarını, öğrenci kayıtlarını, profil bilgilerini ve giriş hesabını kalıcı olarak siler. Bu işlem geri alınamaz.", "Deleting your account permanently deletes all your classes, student records, profile details and sign-in account. This can't be undone."),
                            style: TextStyle(color: r.metinIkincil, fontSize: 13, height: 1.5),
                          ),
                          const SizedBox(height: 14),
                          SizedBox(
                            width: double.infinity,
                            child: OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(
                                minimumSize: const Size.fromHeight(48),
                                foregroundColor: r.yokMetin,
                                side: BorderSide(color: r.yokSerit),
                              ),
                              icon: const Icon(Icons.delete_forever_rounded, size: 20),
                              label: Text(cev("Hesabımı Sil", "Delete My Account"), style: TextStyle(fontWeight: FontWeight.w700)),
                              onPressed: _hesapSilmeBaslat,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                ),
              ),
      ),
    );
  }

  // ============================================================
  // Hesap silme akışı
  // ============================================================

  Future<void> _hesapSilmeBaslat() async {
    final onay1 = await _ilkUyariGoster();
    if (onay1 != true || !mounted) return;

    final onay2 = await _silOnayiGoster();
    if (onay2 != true || !mounted) return;

    await _hesapSilmeYurut();
  }

  Future<bool?> _ilkUyariGoster() {
    return showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          Icon(Icons.warning_amber_rounded, color: ctx.renk.yokMetin, size: 28),
          const SizedBox(width: 10),
          Expanded(child: Text(cev("Hesabını silmek üzeresin", "You're about to delete your account"))),
        ]),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(cev("Şunlar kalıcı olarak silinecek:", "The following will be permanently deleted:")),
            const SizedBox(height: 10),
            _silinecekItem(cev("Tüm sınıfların", "All your classes")),
            _silinecekItem(cev("Tüm öğrenci kayıtların", "All your student records")),
            _silinecekItem(cev("Profil bilgilerin", "Your profile details")),
            _silinecekItem(cev("Giriş hesabın (Google/Apple/e-posta)", "Your sign-in account (Google/Apple/email)")),
            const SizedBox(height: 14),
            Text(
              cev("Bu işlem geri alınamaz.", "This can't be undone."),
              style: TextStyle(fontWeight: FontWeight.w800, color: ctx.renk.yokMetin),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(cev("Vazgeç", "Cancel")),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: TextButton.styleFrom(foregroundColor: ctx.renk.yokMetin),
            child: Text(cev("Devam", "Continue")),
          ),
        ],
      ),
    );
  }

  Widget _silinecekItem(String text) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 3),
        child: Row(children: [
          Icon(Icons.close_rounded, size: 18, color: context.renk.yokMetin),
          const SizedBox(width: 8),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 14))),
        ]),
      );

  Future<bool?> _silOnayiGoster() {
    final ctrl = TextEditingController();
    return showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setLocalState) {
          // Türkçe klavye "sil"i "SİL" yapar; Türkçe dışı klavyede "SIL" de kabul.
          final yazilan = buyut(ctrl.text.trim());
          final canConfirm = yazilan == cev('SİL', 'DELETE') || (!DilTercihi.ingilizce && yazilan == 'SIL');
          return AlertDialog(
            title: Text(cev("Son onay", "Final confirmation")),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  cev("Onaylamak için aşağıdaki kutuya SİL yaz:", "To confirm, type DELETE in the box below:"),
                  style: TextStyle(fontSize: 14),
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: ctrl,
                  autofocus: true,
                  textCapitalization: TextCapitalization.characters,
                  maxLength: GirdiSiniri.onayKelimesi,
                  buildCounter: gizliSayac,
                  onChanged: (_) => setLocalState(() {}),
                  decoration: InputDecoration(
                    hintText: cev('SİL', 'DELETE'),
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx, false),
                child: Text(cev("Vazgeç", "Cancel")),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: canConfirm
                      ? (ctx.renk.silDolgu)
                      : ctx.renk.cizgi,
                  foregroundColor: Colors.white,
                ),
                onPressed: canConfirm ? () => Navigator.pop(ctx, true) : null,
                child: Text(cev("Hesabımı Sil", "Delete My Account")),
              ),
            ],
          );
        },
      ),
    );
  }

  /// Silme yetkisini HİÇBİR VERİ SİLMEDEN önce tazeler.
  ///
  /// Eski akış önce Firestore verisini siliyor, sonra `deleteAccount()`
  /// çağırıyordu. Firebase, son girişin üzerinden ~5 dakika geçmişse
  /// `requires-recent-login` fırlatır — ki kullanıcı uygulamayı açıp
  /// profile gidip iki onay diyaloğunu geçtiğinde oturum neredeyse her
  /// zaman eskidir. Sonuç: veri gidiyor, hesap kalıyordu.
  Future<bool> _silmeYetkisiniTazele() async {
    final auth = AuthService();
    try {
      await auth.yenidenDogrula();
      return true;
    } on FirebaseAuthException catch (e) {
      if (e.code != 'reauth-password-required') {
        if (mounted) _hataGoster(AuthService.hataMesaji(e));
        return false;
      }
    } catch (e) {
      if (AuthService.iptalMi(e)) return false;
      if (mounted) _hataGoster(AuthService.hataMesaji(e));
      return false;
    }

    // E-posta/şifre hesabı: şifreyi sor.
    if (!mounted) return false;
    final sifre = await _sifreSor();
    if (sifre == null || !mounted) return false;
    try {
      await auth.yenidenDogrulaSifreIle(sifre);
      return true;
    } catch (e) {
      if (mounted) _hataGoster(AuthService.hataMesaji(e));
      return false;
    }
  }

  Future<String?> _sifreSor() {
    final ctrl = TextEditingController();
    return showDialog<String>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        title: Text(cev("Şifreni doğrula", "Confirm your password")),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              cev("Güvenlik için hesabını silmeden önce şifreni bir kez daha girmen gerekiyor.", "For your security, enter your password again before deleting your account."),
              style: TextStyle(fontSize: 14, height: 1.4),
            ),
            const SizedBox(height: 14),
            TextField(
              controller: ctrl,
              autofocus: true,
              obscureText: true,
              maxLength: 128,
              buildCounter: (_, {required currentLength, required isFocused, maxLength}) => null,
              decoration: InputDecoration(
                hintText: cev('Şifren', 'Your password'),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("Vazgeç", "Cancel")),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: ctx.renk.silDolgu,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: () => Navigator.pop(ctx, ctrl.text),
            child: Text(cev("Doğrula", "Confirm")),
          ),
        ],
      ),
    ).then((v) {
      ctrl.dispose();
      return (v == null || v.isEmpty) ? null : v;
    });
  }

  Future<void> _hesapSilmeYurut() async {
    // 1) Önce yetkiyi tazele — bu aşamada hiçbir veri silinmedi, kullanıcı
    //    vazgeçer veya doğrulama başarısız olursa kayıpsız çıkılır.
    final yetki = await _silmeYetkisiniTazele();
    if (!yetki || !mounted) return;

    // Yükleme göstergesi
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        child: Center(
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(28),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  CircularProgressIndicator(color: ctx.renk.vurgu),
                  const SizedBox(height: 16),
                  Text(cev("Verilerin siliniyor...", "Deleting your data..."),
                      style: TextStyle(fontWeight: FontWeight.w600)),
                ],
              ),
            ),
          ),
        ),
      ),
    ).ignore();

    try {
      // 2) Firestore verileri (sınıflar, öğrenciler, yoklamalar, profil).
      //    Oturum hâlâ açık olmalı — kurallar `request.auth` istiyor.
      await _db.tumVerileriSil();
      await AnalyticsService.sifirla();
      // 3) Auth hesabı. Oturum az önce tazelendiği için
      //    `requires-recent-login` beklenmiyor.
      await AuthService().deleteAccount();
      // Yerel maç kaydı, demo eşlemesi ve Firestore önbelleğini de temizle.
      await AuthService().signOut();

      if (mounted) {
        // Loader'ı kapat + navigation stack'ini temizle (siniflar > profil > dialog).
        // popUntil((r) => r.isFirst) tüm pushed route'ları temizler, AuthWrapper
        // root'unda kalırız. Firebase auth state değişimi de bu sırada algılanıp
        // GirisEkrani gösterir. (Önceki kod sadece loader'ı pop ediyordu, profil
        // ekranı stack'te kalıyor ve login'e dönmüyordu — özellikle iPad'de bug.)
        Navigator.of(context, rootNavigator: true)
            .popUntil((route) => route.isFirst);
      }
    } on FirebaseAuthException catch (e) {
      if (mounted) Navigator.of(context, rootNavigator: true).pop();
      if (!mounted) return;
      if (e.code == 'requires-recent-login') {
        // Yetki adımı geçildiği için buraya normalde düşülmez.
        _yenidenGirisHatasiGoster();
      } else {
        _hataGoster(AuthService.hataMesaji(e));
      }
    } catch (e) {
      if (mounted) Navigator.of(context, rootNavigator: true).pop();
      if (mounted) _hataGoster(e is FirebaseException || e is TimeoutException ? FirestoreService.hataMesaji(e) : AuthService.hataMesaji(e));
    }
  }

  void _yenidenGirisHatasiGoster() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev("Yeniden giriş yap", "Sign in again")),
        content: Text(
          cev("Güvenlik nedeniyle hesabını silmek için yakın zamanda giriş yapmış olman gerekiyor. Çıkış yapıp tekrar giriş yaptıktan sonra silme işlemini yeniden dene.", "For your security, you need to have signed in recently to delete your account. Sign out, sign in again and retry."),
          style: TextStyle(height: 1.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("Tamam", "OK")),
          ),
          ElevatedButton(
            onPressed: () async {
              Navigator.pop(ctx);
              await AuthService().signOut();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: ctx.renk.vurgu,
              foregroundColor: ctx.renk.vurguMetin,
            ),
            child: Text(cev("Çıkış Yap", "Sign Out")),
          ),
        ],
      ),
    );
  }

  void _hataGoster(String mesaj) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(mesaj),
      backgroundColor: AppTema.tehlike,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ));
  }

  Widget _buildField(String label, TextEditingController ctrl, IconData icon, {int maxLength = GirdiSiniri.profilAlani}) {
    final r = context.renk;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(color: r.metinGovde, fontWeight: FontWeight.w600, fontSize: 13)),
        const SizedBox(height: 8),
        // Görsel etiket ayrı bir Text; ekran okuyucu alanı boş "input" diye
        // okuyordu (denetim Y8). Satır içi label/hint alan doluyken
        // semantikten düşüyor; Semantics sarmalı her durumda adı verir.
        Semantics(
          label: label,
          child: TextField(
          controller: ctrl,
          textCapitalization: TextCapitalization.words,
          maxLength: maxLength,
          buildCounter: gizliSayac,
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(
            prefixIcon: Icon(icon, color: r.ikonAna, size: 20),
          ),
          ),
        ),
      ],
    );
  }
}
