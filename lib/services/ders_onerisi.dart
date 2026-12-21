import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'demo_modu.dart';

/// Bir sınıfın açıldığı (ya da önerisinin gizlendiği) an. Yerel tarih ve gün
/// içindeki dakika tutulur; öğrenci bilgisi yoktur, cihazdan çıkmaz.
class DersKaydi {
  final String sinifId;

  /// Yerel tarih, saatsiz.
  final DateTime gun;
  final int dakika;

  DersKaydi(this.sinifId, DateTime an)
      : gun = DateTime(an.year, an.month, an.day),
        dakika = an.hour * 60 + an.minute;

  DersKaydi._(this.sinifId, this.gun, this.dakika);

  Map<String, dynamic> toJson() => {
        's': sinifId,
        'g': '${gun.year}-${'${gun.month}'.padLeft(2, '0')}-${'${gun.day}'.padLeft(2, '0')}',
        'd': dakika,
      };

  static DersKaydi fromJson(Map<String, dynamic> j) =>
      DersKaydi._(j['s'] as String, DateTime.parse(j['g'] as String), j['d'] as int);
}

/// "Bu saatte genelde" şeridi: öğretmenin aynı gün ve saatte alışkanlıkla
/// açtığı sınıfı tahmin eder (Sabri, 2026-12-21).
class DersOnerisi {
  DersOnerisi._();

  static const pencereDk = 20;
  static const enAzHafta = 2;
  static const aktifHaftaSayisi = 6;

  /// Aynı derste ikinci kez açmak yeni kayıt sayılmaz.
  static const ayniDersDk = 45;
  static const _enCokKayit = 400;

  static const _onEk = 'ders_onerisi_';
  static const _acikAnahtari = 'ders_onerisi_tercihi';

  static final ValueNotifier<bool> acik = ValueNotifier(true);
  static DateTime Function() saat = DateTime.now;

  static String? _uid;
  static List<DersKaydi> _acilislar = [];
  static List<DersKaydi> _gizlenenler = [];
  static bool aciklandi = true;

  static Future<void> yukle(String uid) async {
    _uid = uid;
    _acilislar = [];
    _gizlenenler = [];
    try {
      final p = await SharedPreferences.getInstance();
      acik.value = p.getBool(_acikAnahtari) ?? true;
      aciklandi = p.getBool('$_onEk${uid}_aciklandi') ?? false;
      final ham = p.getString('$_onEk$uid');
      if (ham == null) return;
      final j = jsonDecode(ham) as Map<String, dynamic>;
      List<DersKaydi> coz(String k) => [
            for (final e in (j[k] as List? ?? const [])) DersKaydi.fromJson(Map<String, dynamic>.from(e as Map)),
          ];
      _acilislar = coz('acilis');
      _gizlenenler = coz('gizli');
    } catch (_) {
      // Bozuk kayıt: öğrenme baştan başlar.
      _acilislar = [];
      _gizlenenler = [];
    }
  }

  static Future<void> _yaz() async {
    final uid = _uid;
    if (uid == null) return;
    try {
      final p = await SharedPreferences.getInstance();
      await p.setString(
          '$_onEk$uid',
          jsonEncode({
            'acilis': [for (final k in _acilislar) k.toJson()],
            'gizli': [for (final k in _gizlenenler) k.toJson()],
          }));
    } catch (_) {}
  }

  static Future<void> kaydet(String sinifId, DateTime an) async {
    if (!acik.value || DemoModu.aktif || _uid == null) return;
    final yeni = DersKaydi(sinifId, an);
    final tekrar = _acilislar.any(
        (k) => k.sinifId == sinifId && k.gun == yeni.gun && (k.dakika - yeni.dakika).abs() < ayniDersDk);
    if (tekrar) return;
    _acilislar = [..._acilislar, yeni];
    if (_acilislar.length > _enCokKayit) {
      _acilislar = _acilislar.sublist(_acilislar.length - _enCokKayit);
    }
    await _yaz();
  }

  static String? oner(DateTime an, Set<String> gecerli) {
    if (!acik.value || DemoModu.aktif) return null;
    return hesapla(_acilislar, _gizlenenler, an, gecerli);
  }

  /// Bugün için gizler; başka bir hafta aynı gün ve saatte yine gizlenirse o
  /// saatte bir daha önerilmez. Dönen değer: kalıcı oldu mu.
  static bool gizle(String sinifId, DateTime an) {
    _gizlenenler = [..._gizlenenler, DersKaydi(sinifId, an)];
    _yaz();
    return _kaliciGizli(_gizlenenler, sinifId, an);
  }

  static void gizlemeyiGeriAl(String sinifId, DateTime an) {
    final k = DersKaydi(sinifId, an);
    _gizlenenler =
        _gizlenenler.where((g) => !(g.sinifId == sinifId && g.gun == k.gun && g.dakika == k.dakika)).toList();
    _yaz();
  }

  static Future<void> aciklamaGosterildi() async {
    final uid = _uid;
    if (uid == null) return;
    try {
      await (await SharedPreferences.getInstance()).setBool('$_onEk${uid}_aciklandi', true);
    } catch (_) {}
  }

  /// Profil anahtarı. Kapatınca öğrenilenler de silinir.
  static Future<void> ayarla(bool v) async {
    acik.value = v;
    try {
      await (await SharedPreferences.getInstance()).setBool(_acikAnahtari, v);
    } catch (_) {}
    if (!v) {
      _acilislar = [];
      _gizlenenler = [];
      await _yaz();
    }
  }

  /// Çıkışta ve hesap silmede: cihazdaki bütün hesapların kayıtları gider.
  /// Hesap silinirken uid artık bilinmediği için önekle aranır.
  static Future<void> tamTemizlik() async {
    _uid = null;
    _acilislar = [];
    _gizlenenler = [];
    acik.value = true;
    try {
      final p = await SharedPreferences.getInstance();
      for (final k in p.getKeys().where((k) => k.startsWith(_onEk)).toList()) {
        await p.remove(k);
      }
    } catch (_) {}
  }

  static bool _yakin(DersKaydi k, DateTime an) =>
      k.gun.weekday == an.weekday && (k.dakika - (an.hour * 60 + an.minute)).abs() <= pencereDk;

  static bool _kaliciGizli(List<DersKaydi> gizli, String sinifId, DateTime an) =>
      {for (final g in gizli) if (g.sinifId == sinifId && _yakin(g, an)) g.gun}.length >= 2;

  /// En yeni hafta belirleyici: toplam sayı esas alınınca program değiştikten
  /// sonra eski sınıf haftalarca öneriliyordu (simülasyon, 2026-12-21).
  @visibleForTesting
  static String? hesapla(List<DersKaydi> acilis, List<DersKaydi> gizli, DateTime an, Set<String> gecerli) {
    final bugun = DateTime(an.year, an.month, an.day);
    final dk = an.hour * 60 + an.minute;
    final kayitlar = acilis
        .where((k) => k.gun.weekday == an.weekday && k.gun.isBefore(bugun) && gecerli.contains(k.sinifId))
        .toList();
    // Takvim haftası değil, o gün ders açılmış haftalar: tatil unutturmasın.
    final haftalar = ({for (final k in kayitlar) k.gun}.toList()..sort((a, b) => b.compareTo(a)))
        .take(aktifHaftaSayisi)
        .toList();

    final gunler = <String, Set<DateTime>>{};
    final uzaklik = <String, int>{};
    for (final k in kayitlar) {
      if (!haftalar.contains(k.gun) || !_yakin(k, an) || _kaliciGizli(gizli, k.sinifId, an)) continue;
      gunler.putIfAbsent(k.sinifId, () => {}).add(k.gun);
      final u = (k.dakika - dk).abs();
      if (u < (uzaklik[k.sinifId] ?? 9999)) uzaklik[k.sinifId] = u;
    }
    if (gunler.isEmpty) return null;

    double puan(String id) => gunler[id]!.fold(0.0, (t, g) => t + 1 / (1 << haftalar.indexOf(g)));
    final sirali = gunler.keys.toList()
      ..sort((a, b) {
        final p = puan(b).compareTo(puan(a));
        if (p != 0) return p;
        final u = uzaklik[a]!.compareTo(uzaklik[b]!);
        return u != 0 ? u : a.compareTo(b);
      });
    final kazanan = sirali.first;
    // Önce sırala, sonra eşiği uygula: önce elemek eski sınıfı geri getirir.
    if (gunler[kazanan]!.length < enAzHafta) return null;
    if (gizli.any((g) => g.sinifId == kazanan && g.gun == bugun)) return null;
    return kazanan;
  }
}
