/// Çıkıştan önce çevrimdışı kuyruktaki yazmaların gitmesini bekleme mantığı
/// (arayüzden ayrık, test edilir).
library;

import 'dart:async';
import '../dil.dart';

/// `bekle` (Firestore `waitForPendingWrites`) [sure] içinde biterse true:
/// bekleyen kayıt kalmadı, çıkış güvenli. Süre dolarsa false: kayıtlar hâlâ
/// kuyrukta, çıkış önbelleği temizleyince silinecekler. `bekle` hata
/// verirse (istemci zaten kapalı) bekleyecek bir şey yok sayılır, true.
Future<bool> bekleyenYazmalarGitti(
  Future<void> Function() bekle, {
  Duration sure = const Duration(seconds: 4),
}) async {
  try {
    await bekle().timeout(sure);
    return true;
  } on TimeoutException {
    return false;
  } catch (_) {
    return true;
  }
}

/// Firestore yazması çevrimdışıyken sunucu onayı gelene dek bitmez; ekran
/// "kaydediliyor"da kilitli kalıyordu (denetim #6 kod #7, sınıf #1). Yazma
/// yerel kuyruğa zaten girmiştir: [sure] dolunca beklemeyi bırak, false dön
/// ("internet gelince gönderilecek"). Gerçek hatalar (yetki vb.) yine fırlar.
///
/// Süre dolduktan SONRA gelen ret [gecRet]'e gider; "gönderilecek" denip
/// sessizce kayboluyordu (denetim #8).
Future<bool> kuyrukluYaz(Future<void> yazma, {Duration sure = const Duration(seconds: 8)}) async {
  try {
    await yazma.timeout(sure);
    return true;
  } on TimeoutException {
    unawaited(yazma.then<void>((_) {}, onError: (Object e) => gecRet?.call(e)));
    return false;
  }
}

/// main.dart bağlar: geç reddi öğretmene gösterir.
void Function(Object hata)? gecRet;

/// [kuyrukluYaz] false döndüğünde gösterilecek ortak metin.
String get kuyrukMesaji => cev('İnternet yok: kaydedildi, bağlantı gelince gönderilecek.', "No internet. Saved; it will sync when you're online.");
