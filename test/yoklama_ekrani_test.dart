import 'dart:async';

import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/siniflar_ekrani.dart';
import 'package:cember/screens/yoklama_ekrani.dart';
import 'package:cember/services/firestore_service.dart';
import 'package:cember/utils/bugun_burada.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';

/// Firestore yerine bellekte tutan sahte servis: her kaydı [bekleyen]
/// tamamlanana kadar "ağda" bekletir.
class _SahteDb implements FirestoreService {
  final gunler = <String, Map<String, dynamic>?>{};
  final yazilan = <(String, Map<String, dynamic>)>[];
  final okunan = <String>[];
  Completer<void>? bekleyen;
  bool okumaHatasi = false;

  @override
  Future<List<Ogrenci>> ogrencileriGetir(String sinifId, {bool sadeceOnbellek = false}) async =>
      okumaHatasi ? throw Exception('ağ') : [Ogrenci(id: 'ali', ad: 'Ali'), Ogrenci(id: 'ece', ad: 'Ece')];

  @override
  Future<Map<String, dynamic>?> yoklamaGetir(String sinifId, String tarihKey) async {
    okunan.add(tarihKey);
    return gunler[tarihKey];
  }

  @override
  Future<void> buradaMiGuncelle(String sinifId, String ogrenciId, bool buradaMi) async {}

  @override
  Future<void> yoklamaKaydet(String sinifId, String tarihKey, Map<String, dynamic> kayitlar) async {
    yazilan.add((tarihKey, kayitlar));
    await bekleyen?.future;
  }

  @override
  dynamic noSuchMethod(Invocation i) => super.noSuchMethod(i);
}

void main() {
  setUpAll(() => initializeDateFormatting('tr'));

  test('boş fark "kayitlar" alanını hiç göndermez (öbür cihazın kaydını silerdi)', () {
    expect(FirestoreService.yoklamaVerisi('2026-12-22', {}).keys, unorderedEquals(['tarih', 'guncellendi']));
    expect(FirestoreService.yoklamaVerisi('2026-12-22', {'ali': {'geldi': false}})['kayitlar'],
        {'ali': {'geldi': false}});
  });

  test('iki sütun: tablet evet, yatay büyük iPhone hayır', () {
    expect(SiniflarEkrani.ikiSutunMu(const Size(956, 440)), isFalse);
    expect(SiniflarEkrani.ikiSutunMu(const Size(1024, 768)), isTrue);
    expect(SiniflarEkrani.ikiSutunMu(const Size(768, 1024)), isFalse);
  });

  late _SahteDb db;
  late DateTime saat;
  late Bugun bugun;

  Future<void> ac(WidgetTester t) async {
    db = _SahteDb();
    saat = DateTime(2026, 12, 21, 10);
    bugun = Bugun.test(() => saat);
    await t.pumpWidget(MaterialApp(
      home: YoklamaEkrani(sinifId: 's', kalemler: const [], db: db, bugun: bugun),
    ));
    await t.pumpAndSettle();
  }

  Future<void> kapat(WidgetTester t) async {
    await t.pumpWidget(const SizedBox());
    bugun.dispose();
    await t.pump(const Duration(seconds: 10));
  }

  testWidgets('kayıt sürerken konan işaret ikinci Kaydet ile yazılır', (t) async {
    await ac(t);
    db.bekleyen = Completer();
    await t.tap(find.text('Kaydet'));
    await t.pump();
    await t.tap(find.text('Geldi').first);
    await t.pump();
    expect(find.text('Yok'), findsOneWidget);
    db.bekleyen!.complete();
    db.bekleyen = null;
    await t.pumpAndSettle();
    await t.tap(find.text('Kaydet'));
    await t.pumpAndSettle();
    expect(db.yazilan, hasLength(2));
    expect(db.yazilan.last.$2, {'ali': {'geldi': false}});
    await kapat(t);
  });

  testWidgets('gün dönünce temiz ekran yeni güne geçer', (t) async {
    await ac(t);
    saat = DateTime(2026, 12, 22, 9);
    bugun.kontrolEt();
    await t.pumpAndSettle();
    expect(db.okunan, ['2026-12-21', '2026-12-22']);
    await kapat(t);
  });

  testWidgets('gün dönünce işaret varsa sorar, dünü kaydedip geçer', (t) async {
    await ac(t);
    await t.tap(find.text('Geldi').first);
    await t.pump();
    saat = DateTime(2026, 12, 22, 9);
    bugun.kontrolEt();
    await t.pumpAndSettle();
    expect(find.text('Yeni gün başladı'), findsOneWidget);
    await t.tap(find.text('Kaydet ve geç'));
    await t.pumpAndSettle();
    expect(db.yazilan.single.$1, '2026-12-21');
    expect(db.okunan.last, '2026-12-22');
    await kapat(t);
  });

  // Denetim #8: uyarı çıkmıyor, o günün yoklaması boş kalıyordu.
  testWidgets('kayıtsız günde Hepsi Geldi: çıkarken sorulur, Kaydet günü yazar', (t) async {
    await ac(t);
    await t.tap(find.text('Hepsi Geldi'));
    await t.pump();
    final gezgin = t.state<NavigatorState>(find.byType(Navigator).first);
    unawaited(gezgin.maybePop());
    await t.pumpAndSettle();
    expect(find.text('Kaydedilmemiş değişiklikler'), findsOneWidget);
    await t.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text('Kaydet')));
    await t.pumpAndSettle();
    expect(db.yazilan, hasLength(1));
    await kapat(t);
  });

  // Önceki günün işaretleri, yüklenemeyen güne kaydedilebiliyordu.
  testWidgets('gün değişip yüklenemezse çıkarken sorulmaz, hiçbir şey yazılmaz', (t) async {
    await ac(t);
    await t.tap(find.text('Hepsi Geldi'));
    await t.pump();
    db.okumaHatasi = true;
    await t.tap(find.byIcon(Icons.calendar_today_rounded));
    await t.pumpAndSettle();
    await t.tap(find.text('18'));
    await t.tap(find.text('OK'));
    await t.pumpAndSettle();
    await t.tap(find.text('Kaydetmeden çık'));
    await t.pumpAndSettle();
    expect(find.text('Yoklama yüklenemedi'), findsOneWidget);
    unawaited(t.state<NavigatorState>(find.byType(Navigator).first).maybePop());
    await t.pumpAndSettle();
    expect(find.text('Kaydedilmemiş değişiklikler'), findsNothing);
    expect(db.yazilan, isEmpty);
    await kapat(t);
  });
}
