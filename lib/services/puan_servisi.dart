import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'demo_modu.dart';
import 'mac_durumu.dart';

/// App Store puanlama penceresi (ios/Runner/AppDelegate.swift → CemberPuan).
///
/// Pencereyi Apple çizer; gösterip göstermeyeceğine de Apple karar verir
/// (yılda en çok 3). Biz yalnız uygun anı seçeriz: öğretmen bir işi
/// BİTİRDİKTEN sonra (yoklama kaydı, etkinliği bitirme), uygulamayı gerçekten
/// kullandıysa. Maç sürerken ve demo modunda (ekran yansıtılıyor olabilir)
/// hiç sorulmaz. Web ve Android'de bir şey olmaz.
///
/// Apple kuralı: "Beğendin mi?" gibi ön soru ya da ödül yok; doğrudan
/// pencere istenir.
class PuanServisi {
  PuanServisi._();

  static const enAzBasari = 5;
  static const enAzGun = 3;
  static const araGun = 120;

  static const _basariAnahtari = 'puan_basari';
  static const _gunAnahtari = 'puan_gunler';
  static const _sonAnahtari = 'puan_son_istek';

  static const MethodChannel _kanal = MethodChannel('cember/puan');

  @visibleForTesting
  static Future<bool?> Function() gonder = _varsayilanGonder;
  static Future<bool?> _varsayilanGonder() => _kanal.invokeMethod<bool>('iste');

  @visibleForTesting
  static bool Function() destekleniyor = _varsayilanDestek;
  static bool _varsayilanDestek() => !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;

  @visibleForTesting
  static DateTime Function() saat = DateTime.now;

  /// Ekran geçişi ve "kaydedildi" mesajı bitsin diye kısa bekleme.
  @visibleForTesting
  static Duration bekleme = const Duration(milliseconds: 1500);

  /// Son [uygunsaIste]'den beri yeni bir iş bitti mi: yoklama ekranına girip
  /// kaydetmeden çıkana sorulmaz.
  static bool _taze = false;

  /// Süren sayım: [uygunsaIste] yazılmadan okuyup eksik sayıyordu (denetim #8).
  static Future<void> _sayim = Future.value();
  static bool _istiyor = false;

  /// Başarıyla biten bir iş (yoklama kaydı, biten etkinlik).
  static Future<void> basariKaydet() {
    if (!destekleniyor()) return Future.value();
    _taze = true;
    return _sayim = _sayim.then((_) => _say());
  }

  static Future<void> _say() async {
    try {
      final p = await SharedPreferences.getInstance();
      await p.setInt(_basariAnahtari, (p.getInt(_basariAnahtari) ?? 0) + 1);
      final s = saat();
      final bugun = '${s.year}-${s.month}-${s.day}';
      final gunler = p.getStringList(_gunAnahtari) ?? const [];
      if (gunler.length < enAzGun && !gunler.contains(bugun)) {
        await p.setStringList(_gunAnahtari, [...gunler, bugun]);
      }
    } catch (e) {
      debugPrint('PuanServisi: $e');
    }
  }

  /// Koşullar tutuyorsa Apple'ın penceresini ister. İstediyse true.
  static Future<bool> uygunsaIste() async {
    if (!destekleniyor() || !_taze || _istiyor) return false;
    _taze = false;
    _istiyor = true;
    try {
      await _sayim;
      final p = await SharedPreferences.getInstance();
      if ((p.getInt(_basariAnahtari) ?? 0) < enAzBasari) return false;
      if ((p.getStringList(_gunAnahtari) ?? const []).length < enAzGun) return false;
      final son = p.getInt(_sonAnahtari);
      if (son != null &&
          saat().difference(DateTime.fromMillisecondsSinceEpoch(son)) < const Duration(days: araGun)) {
        return false;
      }
      await Future<void>.delayed(bekleme);
      // Beklerken öğretmen yeni maça girmiş ya da telefonu kilitlemiş olabilir.
      if (DemoModu.aktif || MacDurumu().takimlar != null || MacDurumu.skorEkraniAcik) return false;
      final yasam = WidgetsBinding.instance.lifecycleState;
      if (yasam != null && yasam != AppLifecycleState.resumed) return false;
      if (await gonder() != true) return false;
      await p.setInt(_sonAnahtari, saat().millisecondsSinceEpoch);
      return true;
    } catch (e) {
      debugPrint('PuanServisi: $e');
      return false;
    } finally {
      _istiyor = false;
    }
  }

  /// Etkinlik "Evet, Bitir" ile bittiğinde: say ve uygunsa sor.
  static Future<bool> etkinlikBitti() async {
    await basariKaydet();
    return uygunsaIste();
  }

  @visibleForTesting
  static void sifirla() {
    _taze = false;
    _istiyor = false;
    _sayim = Future.value();
    gonder = _varsayilanGonder;
    destekleniyor = _varsayilanDestek;
    saat = DateTime.now;
    bekleme = const Duration(milliseconds: 1500);
  }
}
