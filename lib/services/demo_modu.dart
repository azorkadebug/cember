import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../dil.dart';

class DemoModu {
  /// Ekranlar ve üst şerit dinler. Tercih cihazda saklanır: sunum sırasında
  /// sayfa yenilenince demo kapanıp gerçek adlar görünüyordu (denetim #3).
  static final ValueNotifier<bool> durum = ValueNotifier(false);
  static const _anahtar = 'demo_modu';

  static bool get aktif => durum.value;
  static set aktif(bool v) {
    if (durum.value == v) return;
    durum.value = v;
    if (!v) sifirla();
    SharedPreferences.getInstance().then((p) => p.setBool(_anahtar, v)).catchError((_) => false);
  }

  static Future<void> yukle() async {
    try {
      final p = await SharedPreferences.getInstance();
      durum.value = p.getBool(_anahtar) ?? false;
    } catch (_) {}
  }

  static List<String> get _kizIsimleri => DilTercihi.ingilizce ? _kizEn : _kizTr;
  static List<String> get _erkekIsimleri => DilTercihi.ingilizce ? _erkekEn : _erkekTr;

  static const _kizTr = [
    'Elif Yıldız', 'Zeynep Kaya', 'Defne Arslan', 'Ecrin Demir', 'Azra Çelik',
    'Mira Şahin', 'Asya Öztürk', 'Lina Aydın', 'Nisa Koç', 'Selin Erdoğan',
    'Duru Polat', 'Ada Özkan', 'Nehir Aksoy', 'Ela Kurt', 'Ceren Yılmaz',
    'İpek Doğan', 'Beren Kılıç', 'Nazlı Çetin', 'Ece Güneş', 'Melis Aktaş',
  ];

  static const _erkekTr = [
    'Yusuf Akar', 'Kerem Tunç', 'Burak Yıldırım', 'Emir Karaca', 'Arda Korkmaz',
    'Mert Özdemir', 'Baran Şen', 'Kuzey Turan', 'Deniz Bulut', 'Alp Güler',
    'Çınar Başar', 'Atlas Erdem', 'Rüzgar Çoban', 'Toprak Sezer', 'Doruk Ünal',
    'Poyraz Avcı', 'Ayaz Kaplan', 'Ege Sönmez', 'Can Tekin', 'Onur Yalçın',
  ];

  static const _kizEn = [
    'Emma Parker', 'Olivia Reed', 'Ava Brooks', 'Mia Foster', 'Lily Carter',
    'Chloe Bennett', 'Zoe Mitchell', 'Ella Hughes', 'Grace Turner', 'Ruby Collins',
    'Nora Hayes', 'Hazel Price', 'Lucy Morgan', 'Ivy Cooper', 'Sadie Ward',
    'Maya Bailey', 'Alice Gray', 'Clara Fox', 'Leah Barnes', 'Stella Wells',
  ];

  static const _erkekEn = [
    'Liam Walker', 'Noah Hill', 'Ethan Scott', 'Lucas Green', 'Mason Clark',
    'Logan Adams', 'Owen Baker', 'Henry Nelson', 'Jack Murphy', 'Leo Rivera',
    'Theo Cook', 'Max Bell', 'Oscar Kelly', 'Finn Howard', 'Caleb Ross',
    'Dylan Long', 'Isaac Perry', 'Ryan Powell', 'Adam Hughes', 'Felix Stone',
  ];

  static int _kizSayac = 0;
  static int _erkekSayac = 0;
  static final Map<String, String> _esleme = {};

  static void sifirla() {
    _kizSayac = 0;
    _erkekSayac = 0;
    _esleme.clear();
  }

  static String isimGetir(String gercekIsim, bool isMale) {
    if (!aktif) return gercekIsim;
    if (_esleme.containsKey(gercekIsim)) return _esleme[gercekIsim]!;

    String sahteIsim;
    if (isMale) {
      sahteIsim = _sirali(_erkekIsimleri, _erkekSayac);
      _erkekSayac++;
    } else {
      sahteIsim = _sirali(_kizIsimleri, _kizSayac);
      _kizSayac++;
    }
    _esleme[gercekIsim] = sahteIsim;
    return sahteIsim;
  }

  /// İlk 20 listedeki gibi; sonrası ad ve soyadları kaydırarak eşler.
  /// 21. öğrenciden itibaren adlar baştan tekrar ediyordu (Gemini Y8).
  static String _sirali(List<String> liste, int sira) {
    final n = liste.length;
    if (sira < n) return liste[sira];
    final ad = liste[sira % n].split(' ').first;
    final soyad = liste[(sira % n + sira ~/ n) % n].split(' ').last;
    return '$ad $soyad';
  }
}
