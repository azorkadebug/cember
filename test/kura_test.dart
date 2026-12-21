import 'package:cember/dil.dart';
import 'package:cember/models/ogrenci.dart';
import 'package:cember/screens/kura_ekrani.dart';
import 'package:cember/tema_renkleri.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('kura: gelmeyen çıkmaz, tekrar yokken herkes bir kez çıkar', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final ogrenciler = [
      for (var i = 0; i < 5; i++) Ogrenci(id: 'o$i', ad: 'Öğrenci $i', isMale: i.isEven),
    ];
    await tester.pumpWidget(MaterialApp(
      theme: cemberTemasi(Brightness.light),
      home: MediaQuery(
        data: const MediaQueryData(disableAnimations: true, size: Size(390, 844)),
        child: KuraEkrani(sinifId: 's1', ogrenciler: ogrenciler, gelmeyenler: const {'o4'}, renkler: const {}),
      ),
    ));
    await tester.pump();
    final cikanlar = <String>{};
    for (var i = 0; i < 4; i++) {
      await tester.tap(find.byIcon(Icons.casino_rounded));
      await tester.pump(const Duration(milliseconds: 400));
      final ad = ogrenciler.firstWhere((o) => find.text(o.ad).evaluate().isNotEmpty).ad;
      cikanlar.add(ad);
    }
    expect(cikanlar.length, 4, reason: 'tekrar yok: 4 gelen 4 farklı');
    expect(cikanlar.contains('Öğrenci 4'), isFalse, reason: 'gelmeyen kuraya girmez');
    expect(find.text(cev('4 / 4 çekildi', '4 / 4 picked')), findsOneWidget);
  });

  testWidgets('kura: dünden kalan buradaMi:false kurayı daraltmaz (denetim #5 Y1)', (tester) async {
    SharedPreferences.setMockInitialValues({});
    // Eski belge: tarihsiz `buradaMi:false` kalmış, bugün yoklamada yok yazılmamış.
    final ogrenciler = [
      for (var i = 0; i < 5; i++) Ogrenci(id: 'o$i', ad: 'Öğrenci $i', isMale: i.isEven),
    ]..[4].buradaMi = false;
    await tester.pumpWidget(MaterialApp(
      theme: cemberTemasi(Brightness.light),
      home: MediaQuery(
        data: const MediaQueryData(disableAnimations: true, size: Size(390, 844)),
        child: KuraEkrani(sinifId: 's2', ogrenciler: ogrenciler, renkler: const {}),
      ),
    ));
    await tester.pump();
    expect(find.text(cev('0 / 5 çekildi', '0 / 5 picked')), findsOneWidget);
  });

  // Denetim #6 görsel #3: yatay telefonda sabit Column taşıyordu.
  for (final boyut in const [Size(844, 390), Size(667, 375), Size(320, 568), Size(1024, 1366)]) {
    for (final olcek in const [1.0, 1.5]) {
      testWidgets('kura: ${boyut.width.toInt()}x${boyut.height.toInt()} ölçek $olcek taşmaz', (tester) async {
        SharedPreferences.setMockInitialValues({});
        tester.view.devicePixelRatio = 1;
        tester.view.physicalSize = boyut;
        addTearDown(tester.view.reset);
        await tester.pumpWidget(MaterialApp(
          theme: cemberTemasi(Brightness.light),
          home: Builder(
            builder: (context) => MediaQuery(
              data: MediaQuery.of(context).copyWith(disableAnimations: true, textScaler: TextScaler.linear(olcek)),
              child: KuraEkrani(
                sinifId: 's3',
                ogrenciler: [Ogrenci(id: 'a', ad: 'Abdurrahman Uzunsoyadlıoğlu', isMale: true)],
                renkler: const {},
              ),
            ),
          ),
        ));
        await tester.pump();
        expect(tester.takeException(), isNull);
        await tester.ensureVisible(find.byIcon(Icons.casino_rounded));
        await tester.pump();
        await tester.tap(find.byIcon(Icons.casino_rounded));
        await tester.pump(const Duration(milliseconds: 400));
        expect(tester.takeException(), isNull);
        expect(find.text('Abdurrahman Uzunsoyadlıoğlu'), findsOneWidget);
      });
    }
  }
}
