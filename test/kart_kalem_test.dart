// Yoklamada eksik işaretlenen kalem kartta da sayılır ve karttan silinebilir
// (Sabri, 2027-01-02: listede kıyafet simgesi vardı, kartta 0 yazıyordu).
import 'package:cember/models/kontrol_kalemi.dart';
import 'package:cember/models/ogrenci.dart';
import 'package:cember/utils/kart_kalem.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  const kiyafet = KontrolKalemi(id: 'kiyafet', ad: 'Kıyafet');
  const ayakkabi = KontrolKalemi(id: 'ayakkabi', ad: 'Ayakkabı');
  const kart = KontrolKalemi(id: 'sari_kart', ad: 'Sarı Kart', tip: KalemTipi.sayac);
  Ogrenci ada([Map<String, int>? s]) => Ogrenci(id: 'ada', ad: 'Ada', kalemSayaclari: s);

  test('yoklamadaki eksik kartta 1 görünür, − ile yoklamadan silinir', () {
    final o = ada();
    final iz = KartKalemIzi({'kiyafet'});
    expect(kalemToplami(o, kiyafet, iz.eksik), 1);
    expect(iz.degisti, isFalse);

    iz.degistir(o, kiyafet, -1);
    expect(kalemToplami(o, kiyafet, iz.eksik), 0);
    expect(o.kalemSayaclari, isEmpty);
    expect(iz.degisti, isTrue);
    expect(iz.yoklamaKaydi('ada'), {'ada': {'kalemler': {'kiyafet': true}}});
  });

  test('sayaç + bugünkü eksik: − önce işareti, sonra sayacı düşürür', () {
    final o = ada({'kiyafet': 2});
    final iz = KartKalemIzi({'kiyafet'});
    expect(kalemToplami(o, kiyafet, iz.eksik), 3);
    iz.degistir(o, kiyafet, -1);
    expect(o.kalemDeger('kiyafet'), 2);
    iz.degistir(o, kiyafet, -1);
    expect(o.kalemDeger('kiyafet'), 1);
    expect(kalemToplami(o, kiyafet, iz.eksik), 1);
  });

  test('− sonra +: işaret geri gelir, kaydedilecek bir şey kalmaz', () {
    final o = ada();
    final iz = KartKalemIzi({'kiyafet'});
    iz.degistir(o, kiyafet, -1);
    iz.degistir(o, kiyafet, 1);
    expect(iz.degisti, isFalse);
    expect(o.kalemSayaclari, isEmpty);
    iz.degistir(o, kiyafet, 1);
    expect(kalemToplami(o, kiyafet, iz.eksik), 2);
    expect(o.kalemDeger('kiyafet'), 1);
  });

  // Denetim #8: işaret siliniyor, kalıcı sayaç 1 kalıyordu.
  test('+ sonra −: işaret de sayaç da açılıştaki gibi', () {
    final o = ada({'kiyafet': 2});
    final iz = KartKalemIzi({'kiyafet'});
    iz..degistir(o, kiyafet, 1)..degistir(o, kiyafet, -1);
    expect(iz.degisti, isFalse);
    expect(o.kalemDeger('kiyafet'), 2);
    // Her adım sırayla geri alınır.
    iz..degistir(o, kiyafet, -1)..degistir(o, kiyafet, -1)..degistir(o, kiyafet, 1);
    expect(iz.degisti, isTrue);
    expect(o.kalemDeger('kiyafet'), 2);
    iz.degistir(o, kiyafet, 1);
    expect(iz.degisti, isFalse);
  });

  test('yalnız kaldırılan kalem yazılır; yoklamasız kalem eskisi gibi', () {
    final o = ada();
    final iz = KartKalemIzi({'kiyafet', 'ayakkabi'});
    iz.degistir(o, ayakkabi, -1);
    expect(iz.yoklamaKaydi('ada'), {'ada': {'kalemler': {'ayakkabi': true}}});

    final bos = KartKalemIzi(const {});
    bos.degistir(o, kiyafet, 1);
    expect(o.kalemDeger('kiyafet'), 1);
    bos.degistir(o, kiyafet, -1);
    bos.degistir(o, kiyafet, -1);
    expect(o.kalemDeger('kiyafet'), 0);
    expect(bos.degisti, isFalse);
  });

  test('sayaç türündeki kalem yoklamadan etkilenmez', () {
    final o = ada({'sari_kart': 1});
    expect(kalemToplami(o, kart, {'sari_kart'}), 1);
    final iz = KartKalemIzi({'sari_kart'});
    iz.degistir(o, kart, -1);
    expect(o.kalemDeger('sari_kart'), 0);
    expect(iz.degisti, isFalse);
  });
}
