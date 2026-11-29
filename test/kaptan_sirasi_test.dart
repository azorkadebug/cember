// Sıralı kaptanlık (Sabri, 2026-11-28: "bazılarına çok kaptanlık çıkıyor").
import 'dart:math';
import 'package:flutter_test/flutter_test.dart';
import 'package:cember/models/ogrenci.dart';

void main() {
  test('en az kaptan olan seçilir; eşitse en uzun süredir olmayan', () {
    final a = Ogrenci(id: 'a', ad: 'A', kaptanSayisi: 2, sonKaptanlik: 10);
    final b = Ogrenci(id: 'b', ad: 'B', kaptanSayisi: 1, sonKaptanlik: 50);
    final c = Ogrenci(id: 'c', ad: 'C', kaptanSayisi: 1, sonKaptanlik: 20);
    expect(Ogrenci.kaptanSec([a, b, c], Random(1))!.id, 'c');
    final d = Ogrenci(id: 'd', ad: 'D', kaptanSayisi: 1);
    expect(Ogrenci.kaptanSec([a, b, c, d], Random(1))!.id, 'd', reason: 'hiç tarihi olmayan en önde');
    expect(Ogrenci.kaptanSec([], Random(1)), isNull);
  });

  test('elle atlanan öğrenci (sayaç aynı, tarih bugün) bir sonraki oyunda öne gelmez', () {
    final atlanan = Ogrenci(id: 'a', ad: 'A', sonKaptanlik: 100); // bugün atlandı
    final b = Ogrenci(id: 'b', ad: 'B', sonKaptanlik: 50);
    final c = Ogrenci(id: 'c', ad: 'C');
    expect(Ogrenci.kaptanSec([atlanan, b, c], Random(1))!.id, 'c');
    expect(Ogrenci.kaptanSec([atlanan, b], Random(1))!.id, 'b');
  });

  test('bozuk sonKaptanlik (NaN/sonsuz) listeyi çökertmez', () {
    expect(Ogrenci.fromMap('x', {'ad': 'X', 'sonKaptanlik': double.nan}).sonKaptanlik, isNull);
    expect(Ogrenci.fromMap('x', {'ad': 'X', 'sonKaptanlik': double.infinity}).sonKaptanlik, isNull);
  });

  test('fromMap sayaç ve tarihi okur; toMap YAZMAZ (bayat üstüne yazma olmasın)', () {
    final o = Ogrenci.fromMap('x', {'ad': 'X', 'kaptanSayisi': 3, 'sonKaptanlik': 1234});
    expect(o.kaptanSayisi, 3);
    expect(o.sonKaptanlik, 1234);
    expect(o.toMap().containsKey('kaptanSayisi'), isFalse);
    expect(o.toMap().containsKey('sonKaptanlik'), isFalse);
    expect(Ogrenci.fromMap('y', {'ad': 'Y'}).kaptanSayisi, 0);
  });

  test('24 öğrenci, her ders rastgele 4 takım: kimse 2 kezi geçmez, hiç olamayan en çok 3', () {
    final r = Random(42);
    for (var deneme = 0; deneme < 200; deneme++) {
      final sinif = [for (var i = 0; i < 24; i++) Ogrenci(id: '$i', ad: 'Ö$i')];
      var saat = 0;
      // 6 ders × 4 kaptan = 24: tur tamamlanır.
      for (var ders = 0; ders < 6; ders++) {
        final karisik = [...sinif]..shuffle(r);
        for (var t = 0; t < 4; t++) {
          final takim = karisik.sublist(t * 6, t * 6 + 6);
          final k = Ogrenci.kaptanSec(takim, r)!;
          k.kaptanSayisi++;
          k.sonKaptanlik = ++saat;
        }
      }
      final sayilar = sinif.map((o) => o.kaptanSayisi).toList();
      // Takım rastgele kurulduğu için kusursuz tur garanti değil; ama
      // kimse 2'yi geçmemeli ve 0'da kalan çok az olmalı.
      expect(sayilar.reduce(max), lessThanOrEqualTo(2), reason: 'deneme $deneme: $sayilar');
      expect(sayilar.where((s) => s == 0).length, lessThanOrEqualTo(3), reason: 'deneme $deneme: $sayilar');
    }
  });

  // Referans (üretim kodunu çağırmaz): eski tamamen rastgele seçimin
  // ne kadar kümelendiğini gösterir.
  test('referans: eski tamamen rastgele seçimde aynı çocuk 3+ kez olabiliyordu', () {
    final r = Random(42);
    var enCok = 0;
    for (var deneme = 0; deneme < 200; deneme++) {
      final sayac = List.filled(24, 0);
      for (var ders = 0; ders < 6; ders++) {
        final karisik = List.generate(24, (i) => i)..shuffle(r);
        for (var t = 0; t < 4; t++) {
          sayac[karisik[t * 6 + r.nextInt(6)]]++;
        }
      }
      enCok = max(enCok, sayac.reduce(max));
    }
    expect(enCok, greaterThanOrEqualTo(3));
  });
}
