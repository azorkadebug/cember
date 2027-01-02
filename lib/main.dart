import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'firebase_options.dart';
import 'utils/acilis_sinyali.dart';
import 'utils/bekleyen_yazma.dart';
import 'widgets/acilis_bekleme.dart';
import 'screens/giris_ekrani.dart';
import 'screens/profil_ekrani.dart';
import 'screens/siniflar_ekrani.dart';
import 'screens/tanitim_ekrani.dart';
import 'services/analytics_service.dart';
import 'services/firestore_service.dart';
import 'services/alarm_servisi.dart' show AlarmServisi, BildirimTercihi;
import 'services/demo_modu.dart';
import 'services/mac_durumu.dart';
import 'services/sifreleme_service.dart';
import 'tema.dart';
import 'tema_renkleri.dart';
import 'dil.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // DateFormat('… MMMM …', 'tr') ay adlarını buradan alır; çağrılmazsa
  // intl yalnızca en_US tanır ve LocaleDataException atar.
  await initializeDateFormatting('tr');
  await initializeDateFormatting('en');
  await DilTercihi.yukle();
  await TemaTercihi.yukle();
  await DemoModu.yukle();
  await BildirimTercihi.yukle();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  // Çevrimdışı önbellek: spor salonunda internet gidince liste ve yoklama
  // önbellekten gelsin, yazmalar kuyruğa girip bağlanınca gitsin. Kapalıyken
  // sekme yenilenince bekleyen yazmalar kayboluyordu (denetim #3 Y3).
  try {
    FirebaseFirestore.instance.settings = const Settings(
      persistenceEnabled: true,
      cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
    );
  } catch (_) {}
  // Skor ekranı dışındayken biten mola: hangi ekranda olursan ol üstte
  // haber ver (eskiden sessizce düşüyordu).
  MacDurumu.molaBittiDuyuru = (renkAdi, oyuncu) {
    genelMesajAnahtari.currentState?.showSnackBar(SnackBar(
      duration: const Duration(seconds: 8),
      showCloseIcon: true,
      content: Text(renkAdi.isEmpty
          ? cev('Mola bitti: ${oyuncu.gorunenAd} oyuna dönebilir.', 'Break over: ${oyuncu.gorunenAd} can return to the game.')
          : cev('Mola bitti: ${oyuncu.gorunenAd} (${renkGoster(renkAdi)}) oyuna dönebilir.', 'Break over: ${oyuncu.gorunenAd} (${renkGoster(renkAdi)}) can return to the game.')),
    ));
  };
  gecRet = (e) => genelMesajAnahtari.currentState?.showSnackBar(SnackBar(
        duration: const Duration(seconds: 8),
        showCloseIcon: true,
        content: Text(cev('Bekleyen değişiklik kaydedilemedi. ${FirestoreService.hataMesaji(e)}', "A pending change couldn't be saved. ${FirestoreService.hataMesaji(e)}")),
      ));
  AlarmServisi.izinYok = () => genelMesajAnahtari.currentState?.showSnackBar(SnackBar(
        duration: const Duration(seconds: 8),
        showCloseIcon: true,
        content: Text(cev('Bildirimler kapalı: telefon kilitliyken süre ve mola uyarısı gelmez. Ayarlar → Çember → Bildirimler\'den açabilirsin.', "Notifications are off, so you won't get timer or break alerts while your phone is locked. Turn them on in Settings → Çember → Notifications.")),
      ));
  runApp(const CemberApp());
  AcilisBekleme.ilkKareKontrol();
}

/// Ekrandan bağımsız bildirim şeridi (mola bitti gibi arka plan olayları).
final genelMesajAnahtari = GlobalKey<ScaffoldMessengerState>();

class CemberApp extends StatelessWidget {
  const CemberApp({super.key});
  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<ThemeMode>(
      valueListenable: TemaTercihi.mod,
      builder: (context, themeMode, _) => ValueListenableBuilder<String>(
      valueListenable: DilTercihi.kod,
      builder: (context, _, _) => MaterialApp(
      // Dil değişince bütün ekranlar baştan kurulsun: const alt ağaçlar
      // yoksa eski dilde kalır.
      key: ValueKey(dilKodu),
      title: 'Çember',
      debugShowCheckedModeBanner: false,
      scaffoldMessengerKey: genelMesajAnahtari,
      // Bunlar olmadan Material'ın yerleşik metinleri İngilizce kalıyordu:
      // geri tuşu ipucu "Back", tarih seçici, kopyala/yapıştır menüsü.
      locale: Locale(dilKodu),
      supportedLocales: const [Locale('tr'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      theme: cemberTemasi(Brightness.light),
      darkTheme: cemberTemasi(Brightness.dark),
      // Varsayılan telefonun ayarı; Profil'den Açık/Koyu seçilebilir.
      // Skor ekranı iki temada da kendi lacivert paletinde kalır.
      themeMode: themeMode,
      // iOS "Daha Büyük Metin" 2x'e kadar çıkıyor; sabit yükseklikli kartlar
      // ve 44 px'lik düğmeler 1,5 üstünde kırpılıyor (denetim D8).
      builder: (context, child) {
        final mq = MediaQuery.of(context);
        sayfaZemininiAyarla(Theme.of(context).scaffoldBackgroundColor.toARGB32());
        return MediaQuery(
          data: mq.copyWith(textScaler: mq.textScaler.clamp(maxScaleFactor: 1.5)),
          child: _DemoSeridi(child: child ?? const SizedBox.shrink()),
        );
      },
      navigatorObservers: [AnalyticsService.observer],
      home: const AuthWrapper(),
      ),
      ),
    );
  }
}

/// Demo modu açıkken her ekranın üstünde ince turuncu şerit: sunum yapan
/// öğretmen adların gizli olduğunu her an görsün (denetim #3 — önceden
/// yalnız ana sayfadaki göz simgesi ve geçici bir bildirim vardı).
class _DemoSeridi extends StatelessWidget {
  final Widget child;
  const _DemoSeridi({required this.child});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<bool>(
      valueListenable: DemoModu.durum,
      builder: (context, aktif, _) {
        if (!aktif) return child;
        final mq = MediaQuery.of(context);
        return Column(children: [
          Material(
            color: const Color(0xFF8A5300),
            child: Semantics(
              liveRegion: true,
              child: Padding(
                padding: EdgeInsets.only(top: mq.padding.top),
                child: SizedBox(
                  height: 24,
                  width: double.infinity,
                  child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.visibility_off_rounded, size: 14, color: Colors.white),
                    SizedBox(width: 6),
                    Text(cev('DEMO MODU · isimler gizli', 'DEMO MODE · names hidden'),
                        style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.5)),
                  ]),
                ),
              ),
            ),
          ),
          Expanded(
            child: MediaQuery(
              data: mq.removePadding(removeTop: true),
              child: child,
            ),
          ),
        ]);
      },
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});
  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const AcilisBekleme();
        }
        if (snapshot.hasData) {
          final uid = snapshot.data!.uid;
          // Eski (sifrelendi:true) kayıtları çözebilmek için — yeni
          // yazmalar düz metin.
          SifrelemeService.initialize(uid);
          AnalyticsService.setUserId(uid);
          // Yarım kalan maç YALNIZCA bu kullanıcının kaydından yüklenir;
          // isimler yerelden değil Firestore'dan tazelenir.
          MacDurumu().gerekirseYukle(uid);
          return _ProfilKontrol(uid: uid);
        }
        return const _TanitimVeyaGiris();
      },
    );
  }
}

/// Giriş yapılmamışsa: ilk açılışta tanıtım carousel'i, sonrasında giriş ekranı.
class _TanitimVeyaGiris extends StatefulWidget {
  const _TanitimVeyaGiris();

  @override
  State<_TanitimVeyaGiris> createState() => _TanitimVeyaGirisState();
}

class _TanitimVeyaGirisState extends State<_TanitimVeyaGiris> {
  bool? _goruldu; // null = kontrol ediliyor

  @override
  void initState() {
    super.initState();
    TanitimEkrani.goruldueMu().then((v) {
      if (mounted) setState(() => _goruldu = v);
    }).catchError((_) {
      // Depolama erişilemezse (ör. eklenti sorunu) tanıtımı atla — uygulama açılsın.
      if (mounted) setState(() => _goruldu = true);
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_goruldu == null) {
      return const AcilisBekleme();
    }
    if (!_goruldu!) {
      return TanitimEkrani(onTamamlandi: () => setState(() => _goruldu = true));
    }
    return const GirisEkrani();
  }
}

class _ProfilKontrol extends StatefulWidget {
  final String uid;
  const _ProfilKontrol({required this.uid});

  @override
  State<_ProfilKontrol> createState() => _ProfilKontrolState();
}

class _ProfilKontrolState extends State<_ProfilKontrol> {
  bool _kontrol = true;
  bool _profilTamam = false;
  bool _hata = false;

  @override
  void initState() {
    super.initState();
    _kontrolEt();
  }

  Future<void> _kontrolEt() async {
    if (!_kontrol) setState(() { _kontrol = true; _hata = false; });
    try {
      final var_ = await FirestoreService(uid: widget.uid).profilVarMi();
      if (mounted) setState(() { _profilTamam = var_; _kontrol = false; });
    } catch (_) {
      // Hata durumunda profili "tamam" sayıp devam etmek fail-open bir
      // desendi: bağlantı yokken kullanıcı profilsiz ana ekrana düşüp boş
      // durumla karşılaşıyordu. Artık açıkça tekrar deneme sunuluyor.
      if (mounted) setState(() { _hata = true; _kontrol = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_kontrol) {
      return const AcilisBekleme();
    }
    if (_hata) {
      final r = context.renk;
      return Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.wifi_off_rounded, size: 48, color: r.ikonPasif),
                const SizedBox(height: 16),
                Text(cev("Bağlantı kurulamadı", "Couldn't connect"),
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                Text(cev("İnternet bağlantını kontrol edip tekrar dene.", "Check your internet connection and try again."),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: r.koyuMu ? r.metinIkincil : Colors.grey.shade600)),
                const SizedBox(height: 24),
                FilledButton.icon(
                  style: FilledButton.styleFrom(backgroundColor: r.koyuMu ? r.vurgu : AppTema.ana),
                  onPressed: _kontrolEt,
                  icon: const Icon(Icons.refresh_rounded),
                  label: Text(cev("Tekrar dene", "Try again")),
                ),
              ],
            ),
          ),
        ),
      );
    }
    if (!_profilTamam) {
      // Direkt ProfilEkrani; callback ile profil tamamlanınca state güncellenir.
      // Eski sürümde nested Navigator vardı, iPad'de siyah ekran bug'ına sebep
      // oluyordu — bu yüzden kaldırıldı.
      return ProfilEkrani(
        ilkKayit: true,
        onIlkKayitTamamlandi: () => setState(() => _profilTamam = true),
      );
    }
    return const SiniflarEkrani();
  }
}
