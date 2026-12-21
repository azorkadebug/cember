import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

/// iPhone Dinamik Ada + kilit ekranı canlı etkinliği: süren maçın skoru,
/// süresi ve molaları (ios/Runner/AppDelegate.swift → CemberAda,
/// çizim ios/CemberAda/). Sabri 2026-12-21: "iPhone ve iPad'in adasına uygun".
///
/// Durum MacDurumu'ndan her değişiklikte gelir (alarm eşitlemesiyle aynı
/// noktadan); aynısı ikinci kez gönderilmez. null = maç yok, kart kapanır.
/// iPad (iPadOS 17+) kartı kilit ekranında gösterir, Dinamik Ada yalnız
/// iPhone 14 Pro ve sonrasında. Web ve Android'de bir şey olmaz.
class AdaServisi {
  AdaServisi._();

  static const MethodChannel _kanal = MethodChannel('cember/ada');

  @visibleForTesting
  static Future<String?> Function(Map<String, Object?>? durum) gonder =
      (d) => _kanal.invokeMethod<String>('esitle', d);

  @visibleForTesting
  static bool Function() destekleniyor = () => !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;

  static String? _son;
  static Future<void> _sira = Future.value();

  static Future<void> esitle(Map<String, Object?>? durum) {
    if (!destekleniyor()) return Future.value();
    final anahtar = jsonEncode(durum);
    if (anahtar == _son) return _sira;
    _son = anahtar;
    _sira = _sira.then((_) async {
      try {
        await gonder(durum);
      } catch (e) {
        debugPrint('AdaServisi: $e');
        _son = null;
      }
    });
    return _sira;
  }

  @visibleForTesting
  static void sifirla() {
    _son = null;
    _sira = Future.value();
    gonder = (d) => _kanal.invokeMethod<String>('esitle', d);
    destekleniyor = () => !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;
  }
}
