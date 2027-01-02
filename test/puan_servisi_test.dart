// App Store puanlama penceresi: yalnız gerçekten kullanan öğretmene, iş
// bitince, seyrek ve maç/demo sırasında hiç.
import 'package:cember/services/demo_modu.dart';
import 'package:cember/services/mac_durumu.dart';
import 'package:cember/services/puan_servisi.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late int istek;
  late DateTime simdi;

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    PuanServisi.sifirla();
    istek = 0;
    simdi = DateTime(2027, 1, 4, 10);
    PuanServisi.destekleniyor = () => true;
    PuanServisi.saat = () => simdi;
    PuanServisi.bekleme = Duration.zero;
    PuanServisi.gonder = () async {
      istek++;
      return true;
    };
  });
  tearDown(() {
    DemoModu.durum.value = false;
    MacDurumu.skorEkraniSayisi = 0;
    PuanServisi.sifirla();
  });

  /// 3 günde 5 iş: koşullar tam dolar, henüz sorulmaz.
  Future<void> doldur() async {
    for (final gun in [0, 0, 1, 1, 2]) {
      simdi = DateTime(2027, 1, 4 + gun, 10);
      await PuanServisi.basariKaydet();
    }
  }

  test('3 günde 5 işten sonra bir kez sorar', () async {
    await doldur();
    expect(await PuanServisi.uygunsaIste(), isTrue);
    expect(await PuanServisi.uygunsaIste(), isFalse);
    expect(await PuanServisi.etkinlikBitti(), isFalse);
    expect(istek, 1);
  });

  test('tek günde çok iş yetmez', () async {
    for (var i = 0; i < 10; i++) {
      expect(await PuanServisi.etkinlikBitti(), isFalse);
    }
    expect(istek, 0);
  });

  test('4 iş yetmez', () async {
    for (var g = 0; g < 4; g++) {
      simdi = DateTime(2027, 1, 4 + g, 10);
      expect(await PuanServisi.etkinlikBitti(), isFalse);
    }
    expect(istek, 0);
  });

  test('120 gün geçmeden yeniden sormaz, geçince sorar', () async {
    await doldur();
    await PuanServisi.uygunsaIste();
    final ilk = simdi;
    simdi = ilk.add(const Duration(days: 119));
    expect(await PuanServisi.etkinlikBitti(), isFalse);
    simdi = ilk.add(const Duration(days: 121));
    expect(await PuanServisi.etkinlikBitti(), isTrue);
    expect(istek, 2);
  });

  test('demo modunda ve skor ekranı açıkken sormaz', () async {
    await doldur();
    DemoModu.durum.value = true;
    expect(await PuanServisi.uygunsaIste(), isFalse);
    DemoModu.durum.value = false;
    MacDurumu.skorEkraniSayisi = 1;
    expect(await PuanServisi.etkinlikBitti(), isFalse);
    MacDurumu.skorEkraniSayisi = 0;
    expect(await PuanServisi.etkinlikBitti(), isTrue);
  });

  test('istek iletilemezse 120 gün beklemez', () async {
    await doldur();
    PuanServisi.gonder = () async => false;
    expect(await PuanServisi.uygunsaIste(), isFalse);
    PuanServisi.gonder = () async => true;
    expect(await PuanServisi.etkinlikBitti(), isTrue);
  });

  test('web/Android: sayaç tutmaz, sormaz', () async {
    PuanServisi.destekleniyor = () => false;
    await doldur();
    expect(await PuanServisi.uygunsaIste(), isFalse);
    expect((await SharedPreferences.getInstance()).getKeys(), isEmpty);
  });

  test('sayım beklenmeden sorulunca da son iş sayılır (denetim #8)', () async {
    for (final gun in [0, 0, 1, 1]) {
      simdi = DateTime(2027, 1, 4 + gun, 10);
      await PuanServisi.basariKaydet();
    }
    simdi = DateTime(2027, 1, 6, 10);
    final kayit = PuanServisi.basariKaydet(); // beklenmiyor
    expect(await PuanServisi.uygunsaIste(), isTrue);
    await kayit;
  });
}
