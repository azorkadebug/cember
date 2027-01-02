import 'package:flutter/widgets.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'utils/acilis_sinyali.dart';
import 'utils/metin.dart';

/// Uygulama dili (2026-12-21). Türkçe telefonda Türkçe, diğer hepsinde
/// İngilizce; Profil'den elle seçilebilir ve cihazda saklanır.
enum DilSecimi { sistem, tr, en }

class DilTercihi {
  DilTercihi._();

  static const _anahtar = 'dil_secimi';
  static final ValueNotifier<DilSecimi> secim = ValueNotifier(DilSecimi.sistem);

  /// Geçerli dil kodu; seçim ya da telefonun dili değişince haber verir.
  static final ValueNotifier<String> kod = ValueNotifier('tr');
  static final _telefonGozlemcisi = _TelefonDiliGozlemcisi();

  /// Testler telefon dilini buradan sabitler.
  @visibleForTesting
  static String Function() telefonDili =
      () => WidgetsBinding.instance.platformDispatcher.locale.languageCode;

  static bool get ingilizce => switch (secim.value) {
        DilSecimi.tr => false,
        DilSecimi.en => true,
        DilSecimi.sistem => telefonDili() != 'tr',
      };

  static Future<void> yukle() async {
    try {
      final p = await SharedPreferences.getInstance();
      secim.value = DilSecimi.values.asNameMap()[p.getString(_anahtar)] ?? DilSecimi.sistem;
    } catch (_) {}
    uygula();
    WidgetsBinding.instance
      ..removeObserver(_telefonGozlemcisi)
      ..addObserver(_telefonGozlemcisi);
  }

  static Future<void> ayarla(DilSecimi yeni) async {
    secim.value = yeni;
    uygula();
    try {
      await (await SharedPreferences.getInstance()).setString(_anahtar, yeni.name);
    } catch (_) {}
  }

  static void uygula() {
    Intl.defaultLocale = dilKodu;
    kod.value = dilKodu;
    sayfaDiliniAyarla(dilKodu);
  }
}

/// Yüzde: Türkçede "%92", İngilizcede "92%".
String yuzdeGoster(num oran) {
  final n = (oran * 100).round();
  return cev('%$n', '$n%');
}

/// Uygulama açıkken telefonun (ya da tarayıcının) dili değişirse izler.
class _TelefonDiliGozlemcisi with WidgetsBindingObserver {
  @override
  void didChangeLocales(List<Locale>? locales) => DilTercihi.uygula();
}

String get dilKodu => DilTercihi.ingilizce ? 'en' : 'tr';

/// Metnin geçerli dildeki hâli. İki çeviri yan yana durur: biri unutulursa
/// kod derlenmez. `const` olamaz ve `static final`de tutulmamalı; yoksa dil
/// değişince eski dilde kalır.
String cev(String tr, String en) => DilTercihi.ingilizce ? en : tr;

/// İngilizce çoğul: "1 student", "3 students".
String adet(int n, String tekil, [String? cogul]) => '$n ${n == 1 ? tekil : cogul ?? '${tekil}s'}';

const _renkler = {
  'kırmızı': 'Red', 'mavi': 'Blue', 'sarı': 'Yellow', 'yeşil': 'Green',
  'siyah': 'Black', 'beyaz': 'White', 'turuncu': 'Orange', 'mor': 'Purple',
  'lacivert': 'Navy', 'pembe': 'Pink', 'gri': 'Gray', 'kahverengi': 'Brown',
  'turkuaz': 'Turquoise', 'bordo': 'Maroon',
};

/// Forma renkleri veritabanında Türkçe adla durur; yalnız ekranda çevrilir.
/// Öğretmenin kendi yazdığı bilinmeyen renk olduğu gibi kalır.
String renkGoster(String ad) => DilTercihi.ingilizce ? _renkler[trKucult(ad).trim()] ?? ad : ad;

/// "Red" → "Kırmızı": İngilizce yazılan renk de aynı kayda ve forma rengine
/// düşsün. Bilinmeyen ad olduğu gibi döner.
String renkKaydi(String ad) {
  final aranan = ad.trim().toLowerCase();
  for (final e in _renkler.entries) {
    if (e.value.toLowerCase() == aranan) return '${trBuyut(e.key.substring(0, 1))}${e.key.substring(1)}';
  }
  return ad.trim();
}

const _branslar = {
  'Beden Eğitimi': 'Physical Education', 'Matematik': 'Math', 'Türkçe': 'Language Arts',
  'Fen Bilimleri': 'Science', 'Sosyal Bilgiler': 'Social Studies', 'İngilizce': 'English',
  'Görsel Sanatlar': 'Visual Arts', 'Müzik': 'Music', 'Teknoloji ve Tasarım': 'Technology and Design',
  'Din Kültürü': 'Religious Studies', 'Rehberlik': 'School Counseling', 'Diğer': 'Other',
};

/// Profildeki branş da Türkçe saklanır, ekranda çevrilir.
String bransGoster(String ad) => DilTercihi.ingilizce ? _branslar[ad] ?? ad : ad;
