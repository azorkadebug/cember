import 'dart:async';

import 'package:cember/dil.dart';

/// Test ortamının dili en_US; testler Türkçe metin arıyor. İngilizceyi sınayan
/// testler `DilTercihi.secim`i kendileri değiştirir.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  DilTercihi.telefonDili = () => const String.fromEnvironment('DIL', defaultValue: 'tr');
  DilTercihi.uygula();
  await testMain();
}
