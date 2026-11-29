// Mola / süre bitişi için telefon bildirimi (zamana duyarlı, özel ses) ve
// skor ekranı dışında biten molanın uygulama içi duyurusu.
//
// Yerel kanal sahte: gönderilen alarm listeleri kaydedilir. Saat enjekte;
// mola zamanlayıcısı testWidgets'ın sahte zamanında ilerletilir.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/skor_ekrani.dart' show TakimBilgi;
import 'package:cember/services/alarm_servisi.dart';
import 'package:cember/services/mac_durumu.dart';

late DateTime simdi;
var alarmSayisi = 0;
var molaSesiSayisi = 0;
final gonderilenler = <List<Map<String, Object>>>[];
String yerelYanit = 'bildirim';
var temizlemeSayisi = 0;
final duyurular = <String>[];

final _ayse = Ogrenci(id: 'a1', ad: 'Ayşe', isMale: false);
final _ali = Ogrenci(id: 'a2', ad: 'Ali');
final _zeynep = Ogrenci(id: 'a3', ad: 'Zeynep Nur Kaya', isMale: false);

MacDurumu _mac() {
  MacDurumu.kullaniciAyarla('uid_1');
  final m = MacDurumu();
  m.macBaslat('s1', [
    TakimBilgi(isim: 'A', renkAdi: 'Kırmızı', renk: Colors.red, oyuncular: [_ayse, _ali, _zeynep], kaptan: _ayse),
  ]);
  return m;
}

Future<void> _bekle() async {
  for (var i = 0; i < 5; i++) {
    await Future<void>.delayed(Duration.zero);
  }
}

List<String> get _sonKimlikler =>
    gonderilenler.isEmpty ? const [] : gonderilenler.last.map((a) => a['id'] as String).toList();

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    AlarmServisi.sifirla();
    AlarmServisi.destekleniyor = () => true;
    yerelYanit = 'bildirim';
    gonderilenler.clear();
    AlarmServisi.gonder = (liste) async {
      gonderilenler.add(liste);
      return yerelYanit;
    };
    await MacDurumu.tamTemizlik();
    simdi = DateTime(2026, 11, 15, 10);
    MacDurumu.saat = () => simdi;
    alarmSayisi = 0;
    MacDurumu.alarmCal = () => alarmSayisi++;
    molaSesiSayisi = 0;
    MacDurumu.molaSesiCal = () => molaSesiSayisi++;
    MacDurumu.skorEkraniSayisi = 0;
    duyurular.clear();
    MacDurumu.molaBittiDuyuru = (renk, o) => duyurular.add('$renk:${o.ad}');
    BildirimTercihi.adGoster.value = false;
    temizlemeSayisi = 0;
    AlarmServisi.temizleGonder = () async => temizlemeSayisi++;
  });

  tearDown(() async {
    MacDurumu().macBitir();
    await _bekle();
    AlarmServisi.sifirla();
  });

  group('Bildirim metinleri', () {
    TakimBilgi t(String renk, int skor, [String isim = '']) =>
        TakimBilgi(isim: isim, renkAdi: renk, renk: Colors.red, oyuncular: const [], skor: skor);

    test('kısa ad', () {
      expect(MacDurumu.kisaAd('Ayşe'), 'Ayşe');
      expect(MacDurumu.kisaAd('Ali Yılmaz'), 'Ali Y.');
      expect(MacDurumu.kisaAd(' Zeynep  Nur Kaya '), 'Zeynep Nur K.');
      expect(MacDurumu.kisaAd('Ece Şahin'), 'Ece Ş.');
      expect(MacDurumu.kisaAd('Ali Can (2)'), 'Ali C.');
      expect(MacDurumu.kisaAd('Ali 12'), 'Ali');
    });

    test('ad ve renk boşsa "Takım N"', () {
      expect(MacDurumu.sonucBasligi([t('', 3), t('', 1)]), 'Takım 1 kazandı!');
    });

    test('kazanan takımın adı, berabere, 3+ takım', () {
      expect(MacDurumu.sonucMetni([t('Kırmızı', 5, 'Turbo Tavşanlar'), t('Mavi', 3, 'Uçan Filler')]),
          'Turbo Tavşanlar kazandı! Kırmızı 5 – Mavi 3');
      expect(MacDurumu.sonucMetni([t('Kırmızı', 2), t('Mavi', 4)]), 'Mavi kazandı! Kırmızı 2 – Mavi 4');
      expect(MacDurumu.sonucMetni([t('Kırmızı', 2, 'A'), t('Mavi', 2, 'B')]), 'Berabere! Kırmızı 2 – Mavi 2');
      expect(MacDurumu.sonucMetni([t('Kırmızı', 4, 'A'), t('Mavi', 4, 'B'), t('Sarı', 1, 'C')]),
          'A ve B berabere! Kırmızı 4 – Mavi 4 – Sarı 1');
      expect(MacDurumu.sonucMetni([t('Kırmızı', 1, 'A'), t('Mavi', 3, 'B'), t('Sarı', 2, 'C')]),
          'B kazandı! Kırmızı 1 – Mavi 3 – Sarı 2');
    });

    test('skor değişince süre bildirimi yeni metinle yeniden gönderilir', () async {
      final m = _mac();
      m.sureAyarla(300);
      m.baslat();
      await _bekle();
      expect(gonderilenler.last.single['govde'], 'Maç süresi doldu. Kırmızı 0');
      m.takimlar![0].skor = 3;
      await m.kaydet();
      await _bekle();
      expect(gonderilenler.last.single['govde'], 'Maç süresi doldu. Kırmızı 3');
    });
  });

  group('Telefona kurulan alarmlar', () {
    test('mola sürerken başka takıma sürüklenen oyuncu: yeni takımın rengi ve adı', () async {
      BildirimTercihi.adGoster.value = true;
      MacDurumu.kullaniciAyarla('uid_1');
      final m = MacDurumu();
      final mavi = TakimBilgi(isim: 'B', renkAdi: 'Mavi', renk: Colors.blue, oyuncular: []);
      m.macBaslat('s1', [
        TakimBilgi(isim: 'A', renkAdi: 'Kırmızı', renk: Colors.red, oyuncular: [_ayse, _ali, _zeynep]),
        mavi,
      ]);
      m.molaEkle(0, 'a3');
      m.takimlar![0].oyuncular.remove(_zeynep);
      mavi.oyuncular.add(_zeynep);
      await m.kaydet();
      await _bekle();
      expect(gonderilenler.last.single['govde'], 'Zeynep Nur K. (Mavi) oyuna dönebilir.');
    });

    test('ayar ya da demo modu değişince bildirim metni hemen yenilenir', () async {
      final m = _mac();
      m.molaEkle(0, 'a3');
      await _bekle();
      expect(gonderilenler.last.single['govde'], contains('Kırmızı takımındaki'));
      BildirimTercihi.adGoster.value = true;
      await _bekle();
      expect(gonderilenler.last.single['govde'], startsWith('Zeynep Nur K.'));
    });

    test('maç bitince ve uygulama öne gelince çalmış bildirimler silinir', () async {
      final m = _mac();
      m.didChangeAppLifecycleState(AppLifecycleState.resumed);
      await _bekle();
      expect(temizlemeSayisi, 1);
      m.macBitir();
      await _bekle();
      expect(temizlemeSayisi, 2);
    });

    test('varsayılan: mola bildiriminde AD YOK, yalnız takım rengi', () async {
      final m = _mac();
      m.molaEkle(0, 'a3');
      await _bekle();
      expect(gonderilenler.last.single['govde'], 'Kırmızı takımındaki oyuncu oyuna dönebilir.');
    });

    test('ayar açıkken: ad + soyadın baş harfi ve takım rengi var, tam ad YOK', () async {
      BildirimTercihi.adGoster.value = true;
      final m = _mac();
      m.molaEkle(0, 'a3');
      await _bekle();
      final mola = gonderilenler.last.single;
      expect(mola['id'], 'mola_a3');
      expect(mola['baslik'], 'Mola bitti');
      expect(mola['ses'], 'mola_bitti.wav');
      expect(mola['govde'], 'Zeynep Nur K. (Kırmızı) oyuna dönebilir.');
      expect(mola['govde'], isNot(contains('Kaya')));
      expect(mola['zaman'], simdi.add(const Duration(seconds: 120)).millisecondsSinceEpoch);
    });

    test('süre başlayınca kurulur; durdur, bant ⏸ ve sıfırla iptal eder', () async {
      final m = _mac();
      m.sureAyarla(300);
      m.baslat();
      await _bekle();
      expect(_sonKimlikler, ['sure']);
      expect(gonderilenler.last.single['ses'], 'sure_bitti.wav');
      m.durdur();
      await _bekle();
      expect(_sonKimlikler, isEmpty);
      m.baslat();
      await _bekle();
      expect(_sonKimlikler, ['sure']);
      m.duraklat();
      await _bekle();
      expect(_sonKimlikler, isEmpty);
      m.devamEt();
      await _bekle();
      expect(_sonKimlikler, ['sure']);
      m.sifirla();
      await _bekle();
      expect(_sonKimlikler, isEmpty);
    });

    test('devam edince yeni bitiş anıyla yeniden kurulur', () async {
      final m = _mac();
      m.sureAyarla(300);
      m.baslat();
      await _bekle();
      final ilk = gonderilenler.last.single['zaman'] as int;
      simdi = simdi.add(const Duration(seconds: 60));
      m.durdur();
      simdi = simdi.add(const Duration(seconds: 30));
      m.baslat();
      await _bekle();
      expect(gonderilenler.last.single['zaman'], ilk + 30 * 1000);
    });

    test('mola iptali, maç bitişi ve çıkış alarmları kaldırır', () async {
      final m = _mac();
      final mola = m.molaEkle(0, 'a1');
      m.molaEkle(0, 'a2');
      await _bekle();
      expect(_sonKimlikler, ['mola_a1', 'mola_a2']);
      m.molaKaldir(mola);
      await _bekle();
      expect(_sonKimlikler, ['mola_a2']);
      m.macBitir();
      await _bekle();
      expect(_sonKimlikler, isEmpty);

      _mac().molaEkle(0, 'a1');
      await _bekle();
      expect(_sonKimlikler, ['mola_a1']);
      await MacDurumu.tamTemizlik();
      await _bekle();
      expect(_sonKimlikler, isEmpty);
    });

    test('liste değişmediyse yerel tarafa tekrar gidilmez', () async {
      final m = _mac();
      m.molaEkle(0, 'a1');
      await _bekle();
      final sayi = gonderilenler.length;
      await m.kaydet();
      await m.kaydet();
      await _bekle();
      expect(gonderilenler.length, sayi);
    });

    test('web/Android: yerel tarafa hiç gidilmez', () async {
      AlarmServisi.destekleniyor = () => false;
      _mac().molaEkle(0, 'a1');
      await _bekle();
      expect(gonderilenler, isEmpty);
      expect(AlarmServisi.yol, AlarmYolu.yok);
    });

    test('yerel hata uygulamayı durdurmaz, yol "yok" olur', () async {
      AlarmServisi.gonder = (_) async => throw Exception('kanal yok');
      _mac().molaEkle(0, 'a1');
      await _bekle();
      expect(AlarmServisi.yol, AlarmYolu.yok);
    });
  });

  group('Uygulama içi düdük iki kez çalmasın', () {
    test('Bildirim: zamanında (uygulama önde) düdük çalar; geç fark edildiyse çalmaz', () async {
      yerelYanit = 'bildirim';
      final m = _mac();
      m.sureAyarla(60);
      m.baslat();
      await _bekle();
      expect(AlarmServisi.yol, AlarmYolu.bildirim);
      simdi = simdi.add(const Duration(seconds: 60));
      expect(m.kontrolEt(), isTrue);
      expect(alarmSayisi, 1);

      m.sifirla();
      m.baslat();
      await _bekle();
      simdi = simdi.add(const Duration(minutes: 5)); // arka plandan dönüş
      expect(m.kontrolEt(), isTrue);
      expect(alarmSayisi, 1);
    });

    test('Yerel alarm yok (izin reddi): düdük her zaman çalar', () async {
      yerelYanit = 'yok';
      final m = _mac();
      m.sureAyarla(60);
      m.baslat();
      await _bekle();
      simdi = simdi.add(const Duration(minutes: 5));
      expect(m.kontrolEt(), isTrue);
      expect(alarmSayisi, 1);
    });
  });

  group('Skor ekranı dışında biten mola', () {
    testWidgets('duyurulur, mola düşer, "dı dı dın" çalar (düdük değil)', (tester) async {
      final m = _mac();
      m.molaEkle(0, 'a1');
      await tester.runAsync(_bekle);
      simdi = simdi.add(const Duration(seconds: 120));
      await tester.pump(const Duration(seconds: 121));
      expect(duyurular, ['Kırmızı:Ayşe']);
      expect(m.molalar, isEmpty);
      expect(molaSesiSayisi, 1);
      expect(alarmSayisi, 0);
    });

    testWidgets('skor ekranı açıkken dokunmaz (ekran kendisi bitirir)', (tester) async {
      MacDurumu.skorEkraniSayisi = 1;
      final m = _mac();
      m.molaEkle(0, 'a1');
      simdi = simdi.add(const Duration(seconds: 120));
      await tester.pump(const Duration(seconds: 121));
      expect(duyurular, isEmpty);
      expect(m.molalar, hasLength(1));
    });

    testWidgets('erken iptal edilen mola duyurulmaz', (tester) async {
      final m = _mac();
      final mola = m.molaEkle(0, 'a1');
      m.molaKaldir(mola);
      simdi = simdi.add(const Duration(seconds: 120));
      await tester.pump(const Duration(seconds: 121));
      expect(duyurular, isEmpty);
    });

    testWidgets('yeniden açılışta süren mola yine izlenir', (tester) async {
      final m = _mac();
      m.molaEkle(0, 'a1');
      await tester.pump();
      final ham = (await SharedPreferences.getInstance()).getString('aktif_mac_uid_1')!;
      await MacDurumu.tamTemizlik();
      SharedPreferences.setMockInitialValues({'aktif_mac_uid_1': ham});
      MacDurumu.ogrenciKaynagi = (uid, sinifId) async => [_ayse, _ali];
      simdi = simdi.add(const Duration(seconds: 30));
      expect(await MacDurumu().yukle('uid_1'), isTrue);
      expect(duyurular, isEmpty);
      simdi = simdi.add(const Duration(seconds: 90));
      await tester.pump(const Duration(seconds: 91));
      expect(duyurular, ['Kırmızı:Ayşe']);
    });
  });
}
