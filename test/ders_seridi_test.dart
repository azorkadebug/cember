// Şerit dar telefonda ve büyük yazıda taşmasın; dokunma ve gizleme ayrı.
import 'package:cember/tema.dart';
import 'package:cember/tema_renkleri.dart';
import 'package:cember/widgets/ders_seridi.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  for (final w in [320.0, 375.0, 380.0, 720.0]) {
    for (final olcek in [1.0, 1.5]) {
      for (final ad in ['7A', '8. Sınıf Oryantasyon Futbol Kulübü']) {
        testWidgets('$w px, ölçek $olcek, $ad', (tester) async {
          tester.view.physicalSize = Size(w, 600);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.reset);
          var ac = 0, gizle = 0;
          await tester.pumpWidget(MaterialApp(
            theme: cemberTemasi(Brightness.dark),
            builder: (c, child) => MediaQuery(
                data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(olcek)), child: child!),
            home: Scaffold(
              body: ListView(padding: const EdgeInsets.all(16), children: [
                DersSeridi(ad: ad, kod: '8SO', renk: AppTema.sinifRenkleri[3], aciklama: true,
                    onAc: () => ac++, onGizle: () => gizle++),
              ]),
            ),
          ));
          expect(tester.takeException(), isNull);
          await tester.tap(find.text('Bu saatte genelde'));
          expect([ac, gizle], [1, 0]);
          await tester.tap(find.byIcon(Icons.close_rounded));
          expect([ac, gizle], [1, 1]);
        });
      }
    }
  }
}
