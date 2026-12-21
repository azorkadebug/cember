// Denetim #6 skor #11: yarım kalan maç, öğrenci adları okunamadığında
// (bağlantı hatası) cihazdan silinmemeli.
import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/skor_ekrani.dart';
import 'package:cember/services/mac_durumu.dart';
import 'package:cloud_firestore/cloud_firestore.dart' show FirebaseException;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('bağlantı hatasında maç kaydı durur, sonraki denemede geri gelir', () async {
    SharedPreferences.setMockInitialValues({});
    final kadro = [Ogrenci(id: 'a', ad: 'Ayşe', isMale: false), Ogrenci(id: 'b', ad: 'Can', isMale: true)];
    final eski = MacDurumu.ogrenciKaynagi;
    addTearDown(() => MacDurumu.ogrenciKaynagi = eski);
    final mac = MacDurumu();
    MacDurumu.ogrenciKaynagi = (_, _) async => kadro;
    await mac.yukle('u1');
    mac.macBaslat('s1', [
      TakimBilgi(isim: 'A', renkAdi: 'Kırmızı', renk: Colors.red, oyuncular: [kadro[0]], skor: 4),
      TakimBilgi(isim: 'B', renkAdi: 'Mavi', renk: Colors.blue, oyuncular: [kadro[1]], skor: 2),
    ]);
    await mac.kaydet();

    MacDurumu.ogrenciKaynagi =
        (_, _) async => throw FirebaseException(plugin: 'cloud_firestore', code: 'unavailable');
    expect(await mac.yukle('u1'), isFalse);
    expect(mac.aktif, isFalse);

    MacDurumu.ogrenciKaynagi = (_, _) async => kadro;
    expect(await mac.yukle('u1'), isTrue);
    expect(mac.takimlar!.map((t) => t.skor), [4, 2]);
    mac.macBitir();
  });

  test('dil değişince yeniden kurulum süren maçı bozmaz', () async {
    SharedPreferences.setMockInitialValues({});
    final kadro = [Ogrenci(id: 'a', ad: 'Ayşe', isMale: false), Ogrenci(id: 'b', ad: 'Can', isMale: true)];
    final eski = MacDurumu.ogrenciKaynagi;
    addTearDown(() => MacDurumu.ogrenciKaynagi = eski);
    final mac = MacDurumu();
    MacDurumu.ogrenciKaynagi = (_, _) async => kadro;
    await mac.yukle('u1');
    mac.macBaslat('s1', [
      TakimBilgi(isim: 'A', renkAdi: 'Kırmızı', renk: Colors.red, oyuncular: [kadro[0]], skor: 4),
      TakimBilgi(isim: 'B', renkAdi: 'Mavi', renk: Colors.blue, oyuncular: [kadro[1]], skor: 2),
    ]);
    MacDurumu.ogrenciKaynagi =
        (_, _) async => throw FirebaseException(plugin: 'cloud_firestore', code: 'unavailable');
    await mac.gerekirseYukle('u1');
    expect(mac.aktif, isTrue);
    expect(mac.takimlar!.map((t) => t.skor), [4, 2]);
    mac.macBitir();
  });
}
