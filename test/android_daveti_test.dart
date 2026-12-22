// Davet yalnız Android tarayıcıda çıkar, dar ekranda taşmaz, kapatınca geri gelmez.
import 'package:cember/dil.dart';
import 'package:cember/tema_renkleri.dart';
import 'package:cember/widgets/android_daveti.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  final asil = AndroidDaveti.androidTarayici;
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    AndroidDaveti.kapandi.value = true;
  });
  tearDown(() {
    AndroidDaveti.androidTarayici = asil;
    DilTercihi.secim.value = DilSecimi.sistem;
  });

  test('Android tarayıcı dışında hiç açılmaz', () async {
    await AndroidDaveti.yukle();
    expect(AndroidDaveti.kapandi.value, isTrue);
  });

  test('kapatma cihazda saklanır', () async {
    AndroidDaveti.androidTarayici = () => true;
    await AndroidDaveti.yukle();
    expect(AndroidDaveti.kapandi.value, isFalse);
    await AndroidDaveti.ayarla(true);
    AndroidDaveti.kapandi.value = false;
    await AndroidDaveti.yukle();
    expect(AndroidDaveti.kapandi.value, isTrue);
  });

  test('e-posta bağlantısında + işareti yok, adres doğru', () {
    final u = AndroidDaveti.posta;
    expect(u.toString(), startsWith('mailto:cember@amoro.org?subject='));
    expect(u.toString(), isNot(contains('+')));
  });

  for (final dil in [DilSecimi.tr, DilSecimi.en]) {
    for (final w in [320.0, 412.0]) {
      for (final olcek in [1.0, 1.5]) {
        testWidgets('${dil.name}, $w px, ölçek $olcek', (tester) async {
          DilTercihi.secim.value = dil;
          tester.view.physicalSize = Size(w, 640);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.reset);
          AndroidDaveti.kapandi.value = false;
          await tester.pumpWidget(MaterialApp(
            theme: cemberTemasi(Brightness.light),
            builder: (c, child) => MediaQuery(
                data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(olcek)), child: child!),
            home: Scaffold(body: ListView(padding: const EdgeInsets.all(16), children: const [AndroidDavetKarti()])),
          ));
          expect(tester.takeException(), isNull);
          await tester.tap(find.text(cev('İlk deneyenlerden ol', 'Be one of the first')));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          await tester.tap(find.text(cev('Şimdi değil', 'Not now')));
          await tester.pumpAndSettle();
          expect(AndroidDaveti.kapandi.value, isFalse);
          await tester.tap(find.byIcon(Icons.close_rounded));
          await tester.pumpAndSettle();
          expect(AndroidDaveti.kapandi.value, isTrue);
          await tester.tap(find.text(cev('Geri Al', 'Undo')));
          await tester.pump();
          expect(AndroidDaveti.kapandi.value, isFalse);
        });
      }
    }
  }
}
