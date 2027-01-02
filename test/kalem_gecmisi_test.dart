// Öğrenci Geçmişi: kıyafet hangi gün eksikti, sarı kart ne zaman verildi
// (Sabri, 2027-01-02).
import 'package:cember/models/kontrol_kalemi.dart';
import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/gecmis_ekrani.dart';
import 'package:cember/services/firestore_service.dart';
import 'package:cember/tema_renkleri.dart';
import 'package:cember/utils/kalem_gecmisi.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';

const _kiyafet = KontrolKalemi(id: 'kiyafet', ad: 'Kıyafet', ikon: 'shirt');
const _kart = KontrolKalemi(id: 'sari_kart', ad: 'Sarı Kart', ikon: 'card', tip: KalemTipi.sayac);

const _yoklamalar = <String, Map>{
  '2026-10-12': {'ada': {'geldi': true, 'kalemler': {'kiyafet': false}}, 'ece': {'geldi': false, 'kalemler': {'kiyafet': false}}},
  '2026-10-19': {'ada': {'geldi': true, 'kalemler': {'kiyafet': true}}},
  '2026-10-26': {'ada': {'geldi': true, 'kalemler': {'kiyafet': false}}},
};

class _SahteDb implements FirestoreService {
  bool hata = false, onbellekten = false;
  @override
  Future<List<Ogrenci>> ogrencileriGetir(String sinifId, {bool sadeceOnbellek = false}) async => [
        Ogrenci(id: 'ada', ad: 'Ada Karacan', kalemSayaclari: {'sari_kart': 3}, kalemGecmisi: {'2027-01-04': {'sari_kart': 2}}),
        Ogrenci(id: 'ece', ad: 'Ece Demir', kalemSayaclari: {'kiyafet': 4}),
        Ogrenci(id: 'can', ad: 'Can Ak'),
      ];
  @override
  Future<({List<Map<String, dynamic>> gunler, bool onbellekten})> yoklamaGecmisi(String sinifId) async {
    if (hata) throw Exception('unavailable');
    return (gunler: [for (final e in _yoklamalar.entries) {'tarih': e.key, 'kayitlar': e.value}], onbellekten: onbellekten);
  }

  @override
  dynamic noSuchMethod(Invocation i) => super.noSuchMethod(i);
}

void main() {
  setUpAll(() => initializeDateFormatting('tr'));

  test('yoklamadaki eksik günler en yeni önce; gelmediği gün eksik sayılmaz', () {
    final g = kalemGecmisi(Ogrenci(id: 'ada', ad: 'Ada'), _kiyafet, _yoklamalar);
    expect(g.gunler.keys, ['2026-10-26', '2026-10-12']);
    expect(g.toplam, 2);
    final ece = Ogrenci(id: 'ece', ad: 'Ece');
    expect(kalemGecmisi(ece, _kiyafet, _yoklamalar).toplam, 0);
    expect(yokGecmisi(ece, _yoklamalar).gunler.keys, ['2026-10-12']);
  });

  test('elle artırılan aynı güne eklenir, eski sayaç tarihsiz kalır', () {
    final o = Ogrenci(id: 'ada', ad: 'Ada', kalemSayaclari: {'kiyafet': 3}, kalemGecmisi: {'2026-10-26': {'kiyafet': 1}});
    final g = kalemGecmisi(o, _kiyafet, _yoklamalar);
    expect(g.gunler, {'2026-10-26': 2, '2026-10-12': 1});
    expect(g.tarihsiz, 2);
    expect(g.toplam, 5);
  });

  test('artış bugüne, azalış en yeni günden başlayarak yazılır', () {
    final o = Ogrenci(id: 'a', ad: 'A', kalemGecmisi: {
      '2026-10-12': {'sari_kart': 2},
      '2026-11-02': {'sari_kart': 1},
    });
    expect(gecmisFarklari(o, {'sari_kart': 2}, '2027-01-04'), {'2027-01-04': {'sari_kart': 2}});
    expect(gecmisFarklari(o, {'sari_kart': -2}, '2027-01-04'), {'2026-11-02': {'sari_kart': -1}, '2026-10-12': {'sari_kart': -1}});
    // Tarihli kayıttan fazlası tarihsiz sayaçtan düşmüştür.
    expect(gecmisFarklari(o, {'sari_kart': -9}, '2027-01-04'), {'2026-11-02': {'sari_kart': -1}, '2026-10-12': {'sari_kart': -2}});
    expect(gecmisFarklari(Ogrenci(id: 'b', ad: 'B'), {'sari_kart': -1}, '2027-01-04'), isEmpty);
  });

  test('eski sürümden silinen kart geçmişte kalmaz, sonraki yazmada temizlenir', () {
    final o = Ogrenci(id: 'a', ad: 'A', kalemSayaclari: {'sari_kart': 1}, kalemGecmisi: {
      '2026-10-12': {'sari_kart': 1},
      '2026-11-02': {'sari_kart': 1},
    });
    final g = kalemGecmisi(o, _kart, const {});
    expect(g.gunler, {'2026-10-12': 1});
    expect(g.tarihsiz, 0);
    expect(gecmisFarklari(o, {'sari_kart': 1}, '2027-01-04', oncekiSayaclar: {'sari_kart': 1}),
        {'2027-01-04': {'sari_kart': 1}, '2026-11-02': {'sari_kart': -1}});
    expect(gecmisFarklari(o, {'sari_kart': 1}, '2026-11-02', oncekiSayaclar: {}),
        {'2026-10-12': {'sari_kart': -1}});
    expect(gecmisFarklari(o, {'sari_kart': -1}, '2027-01-04', oncekiSayaclar: {'sari_kart': 2}),
        {'2026-11-02': {'sari_kart': -1}});
  });

  test('alan adları; bozuk/eksi değerler okunurken atılır; toMap yazmaz', () {
    expect(FirestoreService.gecmisGuncellemeAlanlari({'2027-01-04': {'sari_kart': 1}}).keys, ['kalemGecmisi.2027-01-04.sari_kart']);
    final o = Ogrenci.fromMap('a', {'ad': 'A', 'kalemGecmisi': {'2027-01-04': {'sari_kart': -1, 'kiyafet': 2}, 'x': 5}});
    expect(o.kalemGecmisi, {'2027-01-04': {'kiyafet': 2}});
    expect(o.toMap().containsKey('kalemGecmisi'), isFalse);
    expect(Ogrenci.fromMap('a', {'ad': 'A', 'kalemGecmisi': 'bozuk'}).kalemGecmisi, isEmpty);
  });

  Future<void> ac(WidgetTester t, {String? ogrenciId, _SahteDb? db, double olcek = 1, Size boyut = const Size(390, 844)}) async {
    t.view.physicalSize = boyut;
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(
      theme: cemberTemasi(Brightness.light),
      builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(olcek)), child: w!),
      home: GecmisEkrani(sinifId: 's', sinifAd: '5A', kalemler: const [_kiyafet, _kart], ogrenciId: ogrenciId, db: db ?? _SahteDb()),
    ));
    await t.pumpAndSettle();
  }

  testWidgets('sınıf: çok olan üstte, kalem değişince liste değişir', (t) async {
    await ac(t);
    expect(t.getTopLeft(find.text('Ece Demir')).dy, lessThan(t.getTopLeft(find.text('Ada Karacan')).dy));
    expect(find.text('26 Eki Pzt'), findsOneWidget);
    expect(find.text('tarihi kayıtlı değil: 4'), findsOneWidget);
    expect(find.text('Can Ak'), findsNothing);
    expect(find.text('Diğer 1 öğrencide kayıt yok.'), findsOneWidget);

    await t.tap(find.text('Sarı Kart'));
    await t.pumpAndSettle();
    expect(find.text('Ece Demir'), findsNothing);
    expect(find.text('4 Oca Pzt ×2'), findsOneWidget);
    expect(find.text('3 kez'), findsOneWidget);

    await t.tap(find.text('Gelmedi'));
    await t.pumpAndSettle();
    expect(find.text('Ece Demir'), findsOneWidget);
    expect(find.text('12 Eki Pzt'), findsOneWidget);
  });

  testWidgets('sınıf: eksik sayısı açık yazar, karta dokununca öğrencinin geçmişi açılır (denetim #8)', (t) async {
    await ac(t);
    expect(find.textContaining(RegExp(r'^\d+ eksik$')), findsWidgets);
    await t.tap(find.text('Ada Karacan'));
    await t.pumpAndSettle();
    expect(find.text('Kıyafet (eksik)'), findsOneWidget);
  });

  testWidgets('öğrenci: bütün kalemler tek ekranda', (t) async {
    await ac(t, ogrenciId: 'ada');
    expect(find.text('Kıyafet (eksik)'), findsOneWidget);
    expect(find.text('2 kez'), findsOneWidget);
    expect(find.text('Sarı Kart'), findsOneWidget);
    expect(find.text('hiç'), findsOneWidget); // Gelmedi
  });

  testWidgets('sunucuya ulaşılamadıysa eksik olabileceği yazar', (t) async {
    final db = _SahteDb()..onbellekten = true;
    await ac(t, db: db);
    expect(find.text('İnternet yok: geçmiş eksik olabilir.'), findsOneWidget);
    expect(find.text('Ada Karacan'), findsOneWidget);
    db.onbellekten = false;
    await t.tap(find.byTooltip('Tekrar dene'));
    await t.pumpAndSettle();
    expect(find.text('İnternet yok: geçmiş eksik olabilir.'), findsNothing);
  });

  testWidgets('hata: tekrar dene', (t) async {
    final db = _SahteDb()..hata = true;
    await ac(t, db: db);
    db.hata = false;
    await t.tap(find.text('Tekrar dene'));
    await t.pumpAndSettle();
    expect(find.text('Ada Karacan'), findsOneWidget);
  });

  for (final id in [null, 'ada']) {
    testWidgets('dar ekran + büyük yazı taşmaz (${id ?? 'sınıf'})', (t) async {
      await ac(t, ogrenciId: id, olcek: 2, boyut: const Size(320, 568));
      expect(t.takeException(), isNull);
    });
  }
}
