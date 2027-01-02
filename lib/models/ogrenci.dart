import 'dart:math';
import 'package:flutter/material.dart';
import '../services/demo_modu.dart';
import '../services/sifreleme_service.dart';
import '../dil.dart';

/// Öğrencilere atanabilecek elementler ve çatışma kuralları.
/// Aynı takıma düşmemeleri gereken çiftler: ateş↔su, toprak↔hava.
class ElementSistemi {
  static const Map<String, String> semboller = {
    'ates': '🔥',
    'su': '💧',
    'toprak': '🌱',
    'hava': '💨',
  };

  /// Arayüzde emoji yerine ikon (tasarım listesi #6). `semboller` metin
  /// bağlamları (yardım, log) için kaldı.
  static const Map<String, IconData> ikonlar = {
    'ates': Icons.local_fire_department_rounded,
    'su': Icons.water_drop_rounded,
    'toprak': Icons.eco_rounded,
    'hava': Icons.air_rounded,
  };
  static const Map<String, Color> renkler = {
    'ates': Color(0xFFE53935),
    'su': Color(0xFF1E88E5),
    'toprak': Color(0xFF43A047),
    'hava': Color(0xFF78909C),
  };

  static Map<String, String> get etiketler => {
    'ates': cev('Ateş', 'Fire'),
    'su': cev('Su', 'Water'),
    'toprak': cev('Toprak', 'Earth'),
    'hava': cev('Hava', 'Air'),
  };

  static const Map<String, String> catismalar = {
    'ates': 'su',
    'su': 'ates',
    'toprak': 'hava',
    'hava': 'toprak',
  };

  static String? sembol(String? element) => element != null ? semboller[element] : null;
  static String? etiket(String? element) => element != null ? etiketler[element] : null;
  static bool catisir(String? a, String? b) {
    if (a == null || b == null) return false;
    return catismalar[a] == b;
  }
}

class Ogrenci {
  String id, ad, not;
  String get gorunenAd => DemoModu.isimGetir(ad, isMale);
  int puan, ayakkabiEksik, kiyafetEksik, sariKart, saglikDurumu;
  bool buradaMi, isMale;
  /// Kontrol kalemi değerleri — kalem id'sine göre (yeni branş-bağımsız sistem).
  Map<String, int> kalemSayaclari;
  /// Karttan elle verilen sayaçların günü: "2027-01-02" → {kalem: kaç}.
  /// 2.0.5'ten önceki artışların tarihi yok (bkz. utils/kalem_gecmisi.dart).
  /// YALNIZ FirestoreService.ogrenciFarklariniYaz yazar (artım); toMap'e
  /// BİLEREK girmiyor. Yeni yıl kopyası taşımaz.
  Map<String, Map<String, int>> kalemGecmisi;
  /// Belgede `kalemSayaclari` haritası gerçekten var mı? Eski şemalı
  /// (v1.0/1.0.1) belgede yok; sayaçlar yalnız eski alanlarda durur ve
  /// `kalemSayaclari` buradan tohumlanır. Haritasız belgeye
  /// `kalemSayaclari.sari_kart` artımı yazmak haritayı YALNIZ o anahtarla
  /// yaratıp diğer sayaçları görünmez kılıyordu (denetim #5 O2); bu bayrak
  /// kart kaydında tohumlanmış haritanın bütün olarak yazılmasını sağlar.
  bool kalemHaritasiVar;
  String? element;
  /// Takım kurarken hep aynı takıma düşmesi istenen öğrencilerin id'leri
  /// (karşılıklı — A, B'nin listesindeyse B de A'nın listesindedir).
  /// Element sisteminden bağımsız: elementler kavgalı öğrencileri AYIRMAK
  /// için, bu ise tam tersi bir ihtiyaç için (Sabri'nin isteği, 2026-08-31).
  List<String> eslesenIdler;
  List<Map<String, dynamic>> saglikNotlari;
  List<Map<String, dynamic>> rozetler;
  /// Geçen yıldan aktarılan öğrencinin eski kaydı: `sinifId`, `sinifAd`,
  /// `egitimYili`, `ogrenciId`. Öğrenci kartında "Geçen yıl: 6A" diye
  /// görünür; eski kayıt arşivden silinse de bu bilgi kalır.
  Map<String, String>? oncekiKayit;
  /// Sıralı kaptanlık (Sabri, 2026-11-28: "bazılarına çok çıkıyor"): bu
  /// eğitim yılında kaç kez kaptan oldu, en son ne zaman (ms). YALNIZ
  /// FirestoreService.kaptanliklariKaydet yazar (artım); toMap'e BİLEREK
  /// girmiyor ki kart kaydı bayat sayıyla üstüne yazmasın. Yeni yıl kopyası
  /// taşımaz → her yıl sıfırdan.
  int kaptanSayisi;
  int? sonKaptanlik;

  static Map<String, String> get rozetTanimlari => {
    'cevre_dostu': cev('🌿 Çevre Dostu', '🌿 Eco Champion'),
    'yardimci_antrenor': cev('🏅 Yardımcı Antrenör', '🏅 Assistant Coach'),
    'centilmen': cev('🤝 Centilmen', '🤝 Good Sport'),
    'lider': cev('👑 Lider', '👑 Leader'),
    'fair_play': cev('🕊️ Fair Play', '🕊️ Fair Play'),
    'guler_yuz': cev('😊 Güler Yüz', '😊 Bright Smile'),
    'takim_ruhu': cev('💪 Takım Ruhu', '💪 Team Spirit'),
    'strateji_ustasi': cev('🧠 Strateji Ustası', '🧠 Strategy Master'),
  };

  Ogrenci({
    required this.id,
    required this.ad,
    this.puan = 100,
    this.buradaMi = true,
    this.ayakkabiEksik = 0,
    this.kiyafetEksik = 0,
    this.sariKart = 0,
    this.saglikDurumu = 0,
    this.not = "",
    this.isMale = true,
    this.element,
    List<String>? eslesenIdler,
    List<Map<String, dynamic>>? saglikNotlari,
    List<Map<String, dynamic>>? rozetler,
    Map<String, int>? kalemSayaclari,
    Map<String, Map<String, int>>? kalemGecmisi,
    this.kalemHaritasiVar = true,
    this.oncekiKayit,
    this.kaptanSayisi = 0,
    this.sonKaptanlik,
  }) : eslesenIdler = eslesenIdler ?? [],
       saglikNotlari = saglikNotlari ?? [],
       rozetler = rozetler ?? [],
       kalemSayaclari = kalemSayaclari ?? {},
       kalemGecmisi = kalemGecmisi ?? {};

  /// Bir kontrol kaleminin mevcut değeri.
  int kalemDeger(String id) => kalemSayaclari[id] ?? 0;

  /// Kalem değerini değiştir; 0'ın altına düşmez (eksi sayaç engellenir),
  /// 0 olunca haritadan temizlenir.
  void kalemArti(String id, int delta) {
    final yeni = ((kalemSayaclari[id] ?? 0) + delta).clamp(0, 999);
    if (yeni == 0) {
      kalemSayaclari.remove(id);
    } else {
      kalemSayaclari[id] = yeni;
    }
  }

  /// Alan üst sınırları. Firestore doküman limiti 1 MiB; sınırsız serbest
  /// metin ve sınırsız büyüyen liste, dokümanı bir noktadan sonra
  /// güncellenemez hâle getirir.
  static const int adMaxUzunluk = 60;
  static const int notMaxUzunluk = 500;
  static const int saglikNotuMaxUzunluk = 1000;
  static const int saglikNotuMaxAdet = 50;
  static const int rozetMaxAdet = 50;

  static String _kirp(String s, int maks) =>
      s.length <= maks ? s : s.substring(0, maks);

  Map<String, dynamic> toMap() {
    return {
      // Düz metin. Eskiden AES-CBC ile şifreleniyordu, ama anahtar
      // kullanıcının UID'sinden türetiliyordu ve aynı UID sınıf
      // dokümanında `ownerId` alanında düz metin duruyor — yani şifreli
      // kaydı okuyabilen anahtarı da elde ediyordu. Koruma Firestore
      // kurallarından geliyor. Ayrıntı: sifreleme_service.dart
      'ad': _kirp(ad, adMaxUzunluk),
      'puan': puan.clamp(0, 9999),
      // Eski PE alanları geriye dönük uyumluluk için yeni haritadan senkronlanır
      // (v1.0/1.0.1 iOS istemcileri bu alanları okuyor).
      // Sayaç sıfıra inince anahtar silinir; eski alan da 0 olmalı, nesnedeki
      // bayat değere düşmemeli (denetim #3 D3).
      'ayakkabiEksik': kalemSayaclari['ayakkabi'] ?? 0,
      'kiyafetEksik': kalemSayaclari['kiyafet'] ?? 0,
      'sariKart': kalemSayaclari['sari_kart'] ?? 0,
      'saglikDurumu': saglikDurumu,
      'kalemSayaclari': kalemSayaclari,
      'not': _kirp(not, notMaxUzunluk),
      'isMale': isMale,
      'buradaMi': buradaMi,
      // Artık şifrelenmiyor. Bayrak açıkça false yazılıyor ki eski
      // istemciler (v1.0/1.0.1) bu kaydı çözmeye çalışmasın.
      'sifrelendi': false,
      // Koşulsuz: null da gerçek bir değer (ifade kaldırıldı). Koşullu
      // yazılınca update() alanı olduğu gibi bırakıyor, ifade kaldırılamıyordu
      // (denetim #3 Y5).
      'element': element,
      // element'in aksine koşulsuz yazılıyor: boş liste de gerçek bir
      // değerdir ve son eşi kaldırıldığında Firestore'daki eski değeri
      // silmesi gerekir (update() olmayan alanı değiştirmeden bırakır).
      'eslesenIdler': eslesenIdler,
      'saglikNotlari': _sonN(saglikNotlari, saglikNotuMaxAdet),
      'rozetler': _sonN(rozetler, rozetMaxAdet),
      // Koşullu: aktarılmamış öğrencide alan hiç yazılmaz, aktarılmışta
      // bir kez yazılır ve sonra değişmez.
      if (oncekiKayit != null) 'oncekiKayit': oncekiKayit,
    };
  }

  /// Yeni eğitim yılı için temiz kopya. Kimlik bilgileri ve sağlık notları
  /// taşınır; yoklama, sayaçlar, not, rozetler ve eşleşmeler taşınmaz —
  /// "yeni yıl temiz sayfa" (Sabri, 2026-10-02). Eşleşmeler zaten eski
  /// sınıfın öğrenci id'lerini gösteriyor, yeni sınıfta anlamsız.
  Ogrenci yeniYilKopyasi({required String sinifId, required String sinifAd, required String egitimYili}) {
    return Ogrenci(
      id: '',
      ad: ad,
      puan: puan,
      isMale: isMale,
      element: element,
      // Sağlık işareti notlarla tutarlı taşınır: not varsa işaret de olsun,
      // yoksa özel nitelikli veri yeni yılda listede işaretsiz kalıyordu
      // (denetim #5 4-O2).
      saglikDurumu: saglikNotlari.length,
      saglikNotlari: saglikNotlari.map((n) => Map<String, dynamic>.from(n)).toList(),
      oncekiKayit: {
        'sinifId': sinifId,
        'sinifAd': sinifAd,
        'egitimYili': egitimYili,
        'ogrenciId': id,
      },
    );
  }

  /// Takımın kaptanı: bu yıl en az kaptan olmuş; eşitse en uzun süredir
  /// olmamış (hiç olmamış en önde); o da eşitse rastgele. Sonuç: sınıfta
  /// herkes bir kez kaptan olmadan kimse ikinci kez olmaz (takım dağılımının
  /// izin verdiği ölçüde — kaptan, takımına düşenler arasından seçilir).
  static Ogrenci? kaptanSec(List<Ogrenci> takim, Random rastgele) {
    if (takim.isEmpty) return null;
    final enAz = takim.map((o) => o.kaptanSayisi).reduce((a, b) => a < b ? a : b);
    final az = takim.where((o) => o.kaptanSayisi == enAz).toList();
    final enEski = az.map((o) => o.sonKaptanlik ?? -1).reduce((a, b) => a < b ? a : b);
    final adaylar = az.where((o) => (o.sonKaptanlik ?? -1) == enEski).toList();
    return adaylar[rastgele.nextInt(adaylar.length)];
  }

  /// Listenin son [n] kaydı — sınırsız birikmeyi engeller.
  static List<Map<String, dynamic>> _sonN(
          List<Map<String, dynamic>> liste, int n) =>
      liste.length <= n ? liste : liste.sublist(liste.length - n);

  factory Ogrenci.fromMap(String id, Map<String, dynamic> map) {
    // `sifrelendi: true` olan ESKİ kayıtlar çözülür; yeni kayıtlar düz metin.
    return Ogrenci(
      id: id,
      ad: SifrelemeService.alanCoz(map, 'ad'),
      // Tip toleransı: 100.0, "5", null gibi değerler tek bir dokümanda bile
      // olsa tüm sınıf listesi çöküyordu (denetim #3 O3).
      puan: _tamSayi(map['puan'], 100).clamp(0, 9999),
      buradaMi: _mantik(map['buradaMi'], true),
      ayakkabiEksik: _tamSayi(map['ayakkabiEksik'], 0),
      kiyafetEksik: _tamSayi(map['kiyafetEksik'], 0),
      sariKart: _tamSayi(map['sariKart'], 0),
      saglikDurumu: _tamSayi(map['saglikDurumu'], 0),
      not: SifrelemeService.alanCoz(map, 'not'),
      isMale: _mantik(map['isMale'], true),
      element: map['element'] is String ? map['element'] as String : null,
      eslesenIdler: map['eslesenIdler'] is List
          ? (map['eslesenIdler'] as List).map((e) => e.toString()).toList()
          : null,
      saglikNotlari: _haritaListesi(map['saglikNotlari']),
      rozetler: _haritaListesi(map['rozetler']),
      kalemSayaclari: _kalemSayaclariCoz(map),
      kalemGecmisi: _kalemGecmisiCoz(map['kalemGecmisi']),
      kalemHaritasiVar: map['kalemSayaclari'] is Map,
      oncekiKayit: _oncekiKayitCoz(map['oncekiKayit']),
      kaptanSayisi: _tamSayi(map['kaptanSayisi'], 0).clamp(0, 9999),
      sonKaptanlik: switch (map['sonKaptanlik']) {
        final num n when n.isFinite => n.toInt(),
        _ => null,
      },
    );
  }

  static Map<String, String>? _oncekiKayitCoz(dynamic v) {
    if (v is! Map) return null;
    final m = <String, String>{
      for (final e in v.entries)
        if (e.value is String) e.key.toString(): e.value as String,
    };
    return m['sinifAd'] == null ? null : m;
  }

  static Map<String, Map<String, int>> _kalemGecmisiCoz(dynamic v) => {
        if (v is Map)
          for (final gun in v.entries)
            if (gun.value is Map)
              gun.key.toString(): {
                for (final k in (gun.value as Map).entries)
                  // İki cihaz aynı kartı geri alırsa artım eksiye inebilir.
                  if (_tamSayi(k.value, 0) > 0) k.key.toString(): _tamSayi(k.value, 0),
              },
      };

  static int _tamSayi(dynamic v, int varsayilan) {
    if (v is num) return v.toInt();
    if (v is String) return int.tryParse(v) ?? varsayilan;
    return varsayilan;
  }

  static bool _mantik(dynamic v, bool varsayilan) => v is bool ? v : varsayilan;

  static List<Map<String, dynamic>>? _haritaListesi(dynamic v) {
    if (v is! List) return null;
    return v.whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
  }

  /// `kalemSayaclari` yoksa (eski belge), branşı olmayan = Beden Eğitimi
  /// varsayımıyla eski PE alanlarından tohumlar.
  static Map<String, int> _kalemSayaclariCoz(Map<String, dynamic> map) {
    final raw = map['kalemSayaclari'];
    if (raw is Map) {
      // Artımlı yazma (FieldValue.increment) yarışta 0'ın altına düşebilir;
      // okurken 0-999'a kırpılır.
      final m = raw.map((k, v) => MapEntry(k.toString(), _tamSayi(v, 0).clamp(0, 999)));
      m.removeWhere((k, v) => v == 0);
      return m;
    }
    final m = <String, int>{};
    final kiyafet = (map['kiyafetEksik'] as num?)?.toInt() ?? 0;
    final ayakkabi = (map['ayakkabiEksik'] as num?)?.toInt() ?? 0;
    final kart = (map['sariKart'] as num?)?.toInt() ?? 0;
    if (kiyafet != 0) m['kiyafet'] = kiyafet;
    if (ayakkabi != 0) m['ayakkabi'] = ayakkabi;
    if (kart != 0) m['sari_kart'] = kart;
    return m;
  }
}

class TopluOgrenciSatiri {
  final TextEditingController adCtrl = TextEditingController();
  final TextEditingController puanCtrl = TextEditingController();
  final GlobalKey rowKey = GlobalKey();
  bool isMale = true;
  bool cinsiyetSecildi = false;

  bool _disposed = false;
  void dispose() {
    if (_disposed) return;
    _disposed = true;
    adCtrl.dispose();
    puanCtrl.dispose();
  }
}

/// "Hızlı Öğrenci Ekle"de kaydedilmeden kapanan satırlar.
///
/// YALNIZ BELLEKTE tutulur, bilerek diske (SharedPreferences/localStorage)
/// yazılmaz: öğrenci adları cihazda kalmasın (bkz. mac_durumu.dart güvenlik
/// notu). Anahtar kullanıcı + sınıf; çıkışta `temizle()` çağrılır, web'de
/// çıkış zaten sayfayı yeniliyor.
///
/// Neden var: iPad Safari'de pencere takılıp kapanınca ya da kayıt hata
/// verince öğretmen 10 ismi baştan yazmak zorunda kalıyordu (2 Eki 2026).
class TopluEklemeTaslagi {
  TopluEklemeTaslagi._();
  static final Map<String, List<Map<String, Object>>> _taslaklar = {};

  static String _anahtar(String uid, String sinifId) => '$uid/$sinifId';

  static void sakla(String uid, String sinifId, List<TopluOgrenciSatiri> satirlar) {
    final dolu = satirlar
        .where((s) => s.adCtrl.text.trim().isNotEmpty)
        .map((s) => <String, Object>{
              'ad': s.adCtrl.text,
              'puan': s.puanCtrl.text,
              'isMale': s.isMale,
              'cinsiyetSecildi': s.cinsiyetSecildi,
            })
        .toList();
    if (dolu.isEmpty) {
      _taslaklar.remove(_anahtar(uid, sinifId));
    } else {
      _taslaklar[_anahtar(uid, sinifId)] = dolu;
    }
  }

  /// Taslak varsa satırlara çevirip döndürür (taslak silinmez; kayıt
  /// başarılı olunca `sil` çağrılır).
  static List<TopluOgrenciSatiri>? geriYukle(String uid, String sinifId) {
    final t = _taslaklar[_anahtar(uid, sinifId)];
    if (t == null) return null;
    return t.map((m) {
      final s = TopluOgrenciSatiri();
      s.adCtrl.text = m['ad'] as String;
      s.puanCtrl.text = m['puan'] as String;
      s.isMale = m['isMale'] as bool;
      s.cinsiyetSecildi = m['cinsiyetSecildi'] as bool;
      return s;
    }).toList();
  }

  static void sil(String uid, String sinifId) => _taslaklar.remove(_anahtar(uid, sinifId));

  static void temizle() => _taslaklar.clear();
}
