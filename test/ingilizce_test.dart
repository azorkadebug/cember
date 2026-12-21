// İngilizce sürüm (2026-12-21): çeviri ekranda, veri Türkçe kalmalı.
import 'package:cember/dil.dart';
import 'package:cember/models/kontrol_kalemi.dart';
import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/skor_ekrani.dart';
import 'package:cember/services/mac_durumu.dart';
import 'package:cember/tema.dart';
import 'package:cember/utils/metin.dart';
import 'package:cember/utils/sinif_ozeti.dart';
import 'package:cember/utils/takim_adlari_en.dart';
import 'package:cember/utils/toplu_ekleme.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    await initializeDateFormatting('tr');
    await initializeDateFormatting('en');
  });
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    DilTercihi.secim.value = DilSecimi.en;
  });
  tearDown(() => DilTercihi.secim.value = DilSecimi.sistem);

  test('sistem seçiliyken yalnız Türkçe telefonda Türkçe', () {
    final eski = DilTercihi.telefonDili;
    addTearDown(() => DilTercihi.telefonDili = eski);
    DilTercihi.secim.value = DilSecimi.sistem;
    DilTercihi.telefonDili = () => 'tr';
    expect(dilKodu, 'tr');
    DilTercihi.telefonDili = () => 'de';
    expect(dilKodu, 'en');
  });

  test('yüzde işareti dile göre yer değiştirir', () {
    expect(yuzdeGoster(0.917), '92%');
    DilTercihi.secim.value = DilSecimi.tr;
    expect(yuzdeGoster(0.917), '%92');
  });

  test('seçim cihazda saklanır', () async {
    await DilTercihi.ayarla(DilSecimi.en);
    DilTercihi.secim.value = DilSecimi.sistem;
    await DilTercihi.yukle();
    expect(DilTercihi.secim.value, DilSecimi.en);
  });

  test('renk Türkçe saklanır, İngilizce görünür, aynı formaya düşer', () {
    expect(renkGoster('Kırmızı'), 'Red');
    expect(renkGoster('KIRMIZI'), 'Red');
    expect(renkGoster('Fosforlu'), 'Fosforlu');
    for (final r in ['red', 'Blue', 'NAVY', ' purple ']) {
      final kayit = renkKaydi(r);
      expect(AppTema.formaRengi(kayit), isNot(AppTema.ana), reason: '$r → $kayit');
    }
    expect(renkKaydi('blue'), 'Mavi');
    expect(renkKaydi('pink'), 'Pembe');
    DilTercihi.secim.value = DilSecimi.tr;
    expect(renkGoster('Kırmızı'), 'Kırmızı');
  });

  test('harf kuralları: Ivy bulunur, baş harf I kalır, q/w/x sırası', () {
    expect(kucult('IVY WILLIAMS'), 'ivy williams');
    expect(kucult('Işık').contains(kucult('isi')), isFalse);
    expect(kucult('Irmak').contains(kucult('irm')), isTrue);
    expect(basHarfler('ivy ingram'), 'II');
    final l = ['Zoe', 'William', 'Quinn', 'Adam', 'Violet']..sort(trKarsilastir);
    expect(l, ['Adam', 'Quinn', 'Violet', 'William', 'Zoe']);
  });

  test('tarih, sonuç, kalem ve element İngilizce', () {
    expect(yoklamaGunEtiketi(DateTime(2026, 9, 28), DateTime(2026, 12, 21)), 'September 28');
    TakimBilgi t(String renk, int skor, [String isim = '']) =>
        TakimBilgi(isim: isim, renkAdi: renk, renk: Colors.red, oyuncular: [], skor: skor);
    expect(MacDurumu.sonucMetni([t('Kırmızı', 2), t('Mavi', 4)]), 'Blue won! Red 2 – Blue 4');
    expect(MacDurumu.sonucMetni([t('Kırmızı', 2), t('Mavi', 2)]), startsWith("It's a tie!"));
    expect(bransSablonu('beden_egitimi').varsayilanKalemler.first.ad, 'PE Uniform');
    expect(bransSablonu('beden_egitimi').varsayilanKalemler.first.id, 'kiyafet');
    expect(ElementSistemi.etiket('ates'), 'Fire');
    expect(adet(1, 'student'), '1 student');
    expect(adet(2, 'class', 'classes'), '2 classes');
  });

  test('hazır kalem Türkçe saklanır, geçerli dilde görünür; özel ad korunur', () {
    final k = bransSablonu('beden_egitimi').varsayilanKalemler.first;
    expect(k.ad, 'PE Uniform');
    expect(k.toMap()['ad'], 'Kıyafet');
    for (final kayitli in ['Kıyafet', 'PE Uniform']) {
      expect(KontrolKalemi.fromMap({'id': 'kiyafet', 'ad': kayitli}).ad, 'PE Uniform');
    }
    expect(KontrolKalemi.fromMap({'id': 'kiyafet', 'ad': 'Eşofman'}).toMap()['ad'], 'Eşofman');
    DilTercihi.secim.value = DilSecimi.tr;
    expect(KontrolKalemi.fromMap({'id': 'kiyafet', 'ad': 'PE Uniform'}).ad, 'Kıyafet');
  });

  test('aynı ad denetimi: Işık ile İşık ayrı, LIAM ile Liam aynı', () {
    expect(adAnahtari('Işık Kaya'), isNot(adAnahtari('İşık Kaya')));
    expect(adAnahtari('LIAM  Hill'), adAnahtari('Liam Hill'));
    DilTercihi.secim.value = DilSecimi.tr;
    expect(adAnahtari('ILGIN'), adAnahtari('Ilgın'));
  });

  testWidgets('telefonun dili değişince haber verir', (w) async {
    final eski = DilTercihi.telefonDili;
    addTearDown(() {
      DilTercihi.telefonDili = eski;
      DilTercihi.uygula();
    });
    DilTercihi.telefonDili = () => 'tr';
    await DilTercihi.yukle();
    expect(DilTercihi.kod.value, 'tr');
    DilTercihi.telefonDili = () => 'en';
    w.binding.handleLocaleChanged();
    expect(DilTercihi.kod.value, 'en');
  });

  test('sözlükteki her rengin kendi forma rengi var', () {
    for (final r in ['Brown', 'Turquoise', 'Maroon']) {
      expect(AppTema.formaRengi(renkKaydi(r)), isNot(AppTema.ana), reason: r);
    }
  });

  test('takım adları tekrarsız ve kısa', () {
    expect(takimAdlariEn.toSet().length, takimAdlariEn.length);
    expect(takimAdlariEn.where((a) => a.length > 24), isEmpty);
  });
}
