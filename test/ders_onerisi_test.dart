import 'package:cember/services/demo_modu.dart';
import 'package:cember/services/ders_onerisi.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

// 2026-12-21 pazartesi.
DateTime pzt(int haftaOnce, int saat, int dk) => DateTime(2026, 12, 21 - 7 * haftaOnce, saat, dk);
const hepsi = {'7A', '8B', '5C'};
String? oner(List<DersKaydi> k, DateTime an, {List<DersKaydi> gizli = const [], Set<String> gecerli = hepsi}) =>
    DersOnerisi.hesapla(k, gizli, an, gecerli);

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  final an = pzt(0, 13, 35);
  final ikiHafta = [DersKaydi('7A', pzt(1, 13, 32)), DersKaydi('7A', pzt(2, 13, 40))];

  test('iki farklı hafta gerekir', () {
    expect(oner([ikiHafta.first], an), isNull);
    expect(oner([ikiHafta.first, DersKaydi('7A', pzt(1, 13, 50))], an), isNull);
    expect(oner(ikiHafta, an), '7A');
  });
  test('başka gün ve pencere dışı saat önermez', () {
    expect(oner(ikiHafta, DateTime(2026, 12, 22, 13, 35)), isNull);
    final ayniSaat = [DersKaydi('7A', pzt(1, 13, 40)), DersKaydi('7A', pzt(2, 13, 40))];
    expect(oner(ayniSaat, pzt(0, 14, 0)), '7A');
    expect(oner(ayniSaat, pzt(0, 14, 1)), isNull);
  });
  test('program değişince yeni sınıf iki haftada öne geçer', () {
    final k = [for (var h = 3; h <= 8; h++) DersKaydi('7A', pzt(h, 13, 32)),
      DersKaydi('8B', pzt(1, 13, 33)), DersKaydi('8B', pzt(2, 13, 33))];
    expect(oner(k, an), '8B');
    expect(oner(k.where((x) => x.gun != pzt(1, 0, 0)).toList(), an), isNull, reason: 'kararsızken susar');
  });
  test('tatil öğrenileni silmez', () {
    expect(oner([DersKaydi('7A', pzt(9, 13, 32)), DersKaydi('7A', pzt(10, 13, 32))], an), '7A');
  });
  test('eşit puanda saati yakın olan kazanır', () {
    final k = [for (final h in [1, 2]) ...[DersKaydi('7A', pzt(h, 13, 30)), DersKaydi('8B', pzt(h, 14, 5))]];
    expect(oner(k, pzt(0, 13, 45)), '7A');
    expect(oner(k, pzt(0, 13, 50)), '8B'); // 7A 20 dk, 8B 15 dk uzak
    expect(oner(k, pzt(0, 14, 0)), '8B');
  });
  test('silinen sınıf önerilmez', () => expect(oner(ikiHafta, an, gecerli: {'8B'}), isNull));
  test('gizleme: bugün, ikinci haftada kalıcı', () {
    expect(oner(ikiHafta, an, gizli: [DersKaydi('7A', an)]), isNull);
    expect(oner(ikiHafta, an, gizli: [DersKaydi('7A', pzt(1, 13, 35))]), '7A');
    expect(oner(ikiHafta, an, gizli: [DersKaydi('7A', pzt(1, 13, 35)), DersKaydi('7A', pzt(2, 13, 35))]), isNull);
  });

  group('kayıt', () {
    setUp(() { SharedPreferences.setMockInitialValues({}); DersOnerisi.acik.value = true; });
    Future<void> ikiKez() async {
      await DersOnerisi.kaydet('7A', pzt(2, 13, 32));
      await DersOnerisi.kaydet('7A', pzt(1, 13, 32));
    }
    test('yeniden yükleyince durur, hesaplar karışmaz, çıkışta silinir', () async {
      await DersOnerisi.yukle('a');
      await ikiKez();
      await DersOnerisi.yukle('b');
      expect(DersOnerisi.oner(an, hepsi), isNull);
      await DersOnerisi.yukle('a');
      expect(DersOnerisi.oner(an, hepsi), '7A');
      await DersOnerisi.tamTemizlik();
      expect((await SharedPreferences.getInstance()).getKeys(), isEmpty);
      await DersOnerisi.yukle('a');
      expect(DersOnerisi.oner(an, hepsi), isNull);
    });
    test('kapatınca silinir; bozuk kayıt çökertmez; demo modunda susar', () async {
      await DersOnerisi.yukle('a');
      await ikiKez();
      DemoModu.durum.value = true;
      expect(DersOnerisi.oner(an, hepsi), isNull);
      DemoModu.durum.value = false;
      await DersOnerisi.ayarla(false);
      await DersOnerisi.ayarla(true);
      expect(DersOnerisi.oner(an, hepsi), isNull);
      SharedPreferences.setMockInitialValues({'ders_onerisi_a': '{bozuk'});
      await DersOnerisi.yukle('a');
      expect(DersOnerisi.oner(an, hepsi), isNull);
    });
    test('gizlemeyi geri al', () async {
      await DersOnerisi.yukle('a');
      await ikiKez();
      expect(DersOnerisi.gizle('7A', an), isFalse);
      expect(DersOnerisi.oner(an, hepsi), isNull);
      DersOnerisi.gizlemeyiGeriAl('7A', an);
      expect(DersOnerisi.oner(an, hepsi), '7A');
    });
  });
}
