import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// "Mola bildiriminde öğrenci adı" tercihi (Profil → Uygulama). Varsayılan
/// KAPALI: App Store'daki her öğretmen için kilit ekranında ad çıkması
/// bilinçli bir seçim olsun (Sabri, 2026-11-29). Cihazda saklanır.
class BildirimTercihi {
  BildirimTercihi._();
  static const _anahtar = 'bildirimde_ogrenci_adi';
  static final ValueNotifier<bool> adGoster = ValueNotifier(false);

  static Future<void> yukle() async {
    try {
      final p = await SharedPreferences.getInstance();
      adGoster.value = p.getBool(_anahtar) ?? false;
    } catch (_) {}
  }

  static Future<void> ayarla(bool v) async {
    adGoster.value = v;
    try {
      final p = await SharedPreferences.getInstance();
      await p.setBool(_anahtar, v);
    } catch (_) {}
  }
}

/// Telefonun kendisinin çalacağı bir alarm: maç süresi ya da oyuncu molası.
@immutable
class PlanliAlarm {
  /// Uygulama içi kimlik: 'sure' ya da 'mola_' + oyuncu kimliği.
  final String id;
  final DateTime zaman;
  final String baslik;
  final String govde;
  /// Bildirim sesi: assets/sounds altındaki dosya adı (yerel taraf
  /// Library/Sounds'a kopyalar).
  final String ses;
  const PlanliAlarm({
    required this.id,
    required this.zaman,
    required this.baslik,
    required this.govde,
    required this.ses,
  });

  Map<String, Object> toMap() => {
        'id': id,
        'zaman': zaman.millisecondsSinceEpoch,
        'baslik': baslik,
        'govde': govde,
        'ses': ses,
      };

  @override
  bool operator ==(Object other) =>
      other is PlanliAlarm &&
      other.id == id &&
      other.zaman.millisecondsSinceEpoch == zaman.millisecondsSinceEpoch &&
      other.baslik == baslik &&
      other.govde == govde &&
      other.ses == ses;

  @override
  int get hashCode => Object.hash(id, zaman.millisecondsSinceEpoch, baslik, govde, ses);
}

/// Telefon bildirimi kurabildi mi.
///
/// AlarmKit (iOS 26) bilerek kullanılmıyor: sessiz modu deliyor ama alarm
/// ekranı açıp kapatılana kadar çalıyor; Sabri "alarm gibi değil, tok bir
/// bildirim sesi" istedi (2026-11-15).
enum AlarmYolu {
  /// Zamana duyarlı yerel bildirim: Odak'ı deler; telefon sessizdeyse yalnız
  /// titreşim.
  bildirim,
  /// Kurulamadı (web, Android, izin yok): yalnız uygulama içi uyarı.
  yok,
}

/// Mola ve süre bitişini uygulama arka plandayken / telefon kilitliyken de
/// duyurmak için iOS'a zamanlanmış yerel bildirim kurar.
///
/// Tek giriş noktası [esitle]: istenen alarmların TAM listesi verilir; yerel
/// taraf listede olmayanı iptal eder, eksik olanı kurar. Böylece duraklat,
/// sıfırla, mola iptali, maç bitişi ve çıkış ayrı ayrı iptal çağrısı
/// gerektirmez; uygulama yeniden açılınca kalan eski alarmlar da temizlenir.
///
/// MAHREMİYET: bildirim kilit ekranında görünür, öğrencilerin önünde
/// açılabilir. Öğrencinin tam adı ASLA yazılmaz. Varsayılan yalnız takım
/// rengi; öğretmen [BildirimTercihi.adGoster]'i açarsa ad + soyadın baş
/// harfi ("Ayşe K."). Teslim edilmiş bildirimler uygulama öne gelince ve maç
/// bitince Bildirim Merkezi'nden silinir ([teslimEdilenleriTemizle]) ki ad
/// dersten sonra telefonda kalmasın (denetim 2026-11-28).
class AlarmServisi {
  AlarmServisi._();

  static const MethodChannel _kanal = MethodChannel('cember/alarm');

  /// Yerel tarafa gönderen işlev; testte sahtesi verilir. null dönerse
  /// platform desteklemiyor demektir.
  @visibleForTesting
  static Future<String?> Function(List<Map<String, Object>> alarmlar) gonder = _varsayilanGonder;

  /// Yalnız iOS uygulamasında yerel alarm var; web ve Android'de uygulama
  /// içi uyarı yeterli (Android mağazada yok).
  @visibleForTesting
  static bool Function() destekleniyor =
      () => !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;

  static List<PlanliAlarm> _sonGonderilen = const [];
  static AlarmYolu _yol = AlarmYolu.yok;

  /// Alarm istendi ama bildirim izni kapalı; oturumda bir kez (denetim #8).
  static VoidCallback? izinYok;
  static bool _izinSoylendi = false;
  static Future<void> _sira = Future.value();

  /// Son kurulumda kullanılan yol.
  static AlarmYolu get yol => _yol;

  static Future<String?> _varsayilanGonder(List<Map<String, Object>> alarmlar) =>
      _kanal.invokeMethod<String>('esitle', {'alarmlar': alarmlar});

  /// Teslim edilmiş (çalmış) Çember bildirimlerini siler; testte sahtesi.
  @visibleForTesting
  static Future<void> Function() temizleGonder = _varsayilanTemizle;
  static Future<void> _varsayilanTemizle() => _kanal.invokeMethod<void>('temizle');

  /// Bildirim Merkezi'nde kalmış mola/süre bildirimlerini siler (uygulama
  /// öne gelince, maç bitince). Hata uygulamayı durdurmaz.
  static Future<void> teslimEdilenleriTemizle() async {
    if (!destekleniyor()) return;
    try {
      await temizleGonder();
    } catch (e) {
      debugPrint('AlarmServisi temizle: $e');
    }
  }

  /// İstenen alarm listesini telefona bildirir. Liste son gönderilenle
  /// aynıysa bir şey yapmaz. Çağrılar sırayla gider; hata uygulamayı
  /// durdurmaz (alarm kurulamazsa uygulama içi uyarı yine çalışır).
  static Future<void> esitle(List<PlanliAlarm> istenen) {
    if (!destekleniyor()) return Future.value();
    // Geçmiş zamanlı olanları yerel taraf atlar (saat burada değil orada).
    final liste = [...istenen]..sort((a, b) => a.id.compareTo(b.id));
    if (listEquals(liste, _sonGonderilen)) return _sira;
    _sonGonderilen = liste;
    _sira = _sira.then((_) async {
      try {
        final sonuc = await gonder(liste.map((a) => a.toMap()).toList());
        _yol = switch (sonuc) {
          'bildirim' => AlarmYolu.bildirim,
          _ => liste.isEmpty ? _yol : AlarmYolu.yok,
        };
        if (sonuc == 'yok' && !_izinSoylendi && liste.any((a) => a.zaman.isAfter(DateTime.now()))) {
          _izinSoylendi = true;
          izinYok?.call();
        }
      } catch (e) {
        debugPrint('AlarmServisi: $e');
        _sonGonderilen = const [];
        if (liste.isNotEmpty) _yol = AlarmYolu.yok;
      }
    });
    return _sira;
  }

  @visibleForTesting
  static void sifirla() {
    _sonGonderilen = const [];
    _izinSoylendi = false;
    izinYok = null;
    _yol = AlarmYolu.yok;
    _sira = Future.value();
    gonder = _varsayilanGonder;
    temizleGonder = _varsayilanTemizle;
    destekleniyor = () => !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;
  }
}
