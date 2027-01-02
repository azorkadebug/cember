import 'dart:async';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/foundation.dart' show visibleForTesting;
import '../tema.dart';
import '../models/ogrenci.dart';
import 'deneme_sinifi.dart';
import '../models/kontrol_kalemi.dart';
import '../utils/egitim_yili.dart';
import '../utils/bugun_burada.dart';
import '../dil.dart';

class FirestoreService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;
  final String uid;

  FirestoreService({required this.uid});

  // --- Sınıflar ---

  Stream<QuerySnapshot> siniflarStream() {
    return _db
        .collection('siniflar')
        .where('ownerId', isEqualTo: uid)
        .snapshots();
  }

  Future<QuerySnapshot> siniflarGetir() {
    return _db
        .collection('siniflar')
        .where('ownerId', isEqualTo: uid)
        .get();
  }

  /// Yeni sınıf oluştur. Firestore'un otomatik ID'sini kullanır — sınıf
  /// adını doc ID yapmak yerine `ad` field'ında saklar.
  ///
  /// ÖNCEKİ HATA: doc ID = sınıf adı (örn. "5A") global namespace'teydi.
  /// İki farklı öğretmen aynı adda sınıf oluşturmak isteyince ikinci'sinde
  /// Firestore rules write'ı engelliyordu (mevcut sahip yok) → sessiz fail.
  Future<void> sinifEkle(String sinifAdi,
      {String brans = 'beden_egitimi',
      List<String>? formaRenkleri,
      List<KontrolKalemi>? kontrolKalemleri}) async {
    final kalemler = kontrolKalemleri ?? bransSablonu(brans).varsayilanKalemler;
    await _db.collection('siniflar').add({
      'created': FieldValue.serverTimestamp(),
      'ownerId': uid,
      'ad': sinifAdi,
      'egitimYili': EgitimYili.simdiki,
      'brans': brans,
      'kontrolKalemleri': kalemler.map((k) => k.toMap()).toList(),
      'formaRenkleri': formaRenkleri ?? AppTema.formaRenkAdlari,
    });
  }

  /// Yeni öğretmene bir kez "Deneme Sınıfı" kurar (Sabri, 2026-10-06).
  /// Profilde `denemeSinifi` işareti yoksa: hiç sınıfı yoksa kurar, varsa
  /// yalnız işaretler. İşaret önce yazılır; deneme sınıfı silinse de, iki
  /// cihaz aynı anda açılsa da tekrar kurulmaz. Kurulduysa true döner.
  Future<bool> denemeSinifiGerekirseKur() async {
    final profil = await _db.collection('users').doc(uid).get();
    if (profil.data()?['denemeSinifi'] != null) return false;
    final siniflar = await siniflarGetir();
    final kur = siniflar.docs.isEmpty;
    await profilKaydet({'denemeSinifi': kur ? 'kuruldu' : 'gerekmedi'});
    if (!kur) return false;
    final brans = 'beden_egitimi';
    final sinif = await _db.collection('siniflar').add({
      'created': FieldValue.serverTimestamp(),
      'ownerId': uid,
      'ad': DenemeSinifi.ad,
      'deneme': true,
      'egitimYili': EgitimYili.simdiki,
      'brans': brans,
      'kontrolKalemleri': bransSablonu(brans).varsayilanKalemler.map((k) => k.toMap()).toList(),
      'formaRenkleri': AppTema.formaRenkAdlari,
    });
    // Öğrenciler sınıf yazıldıktan SONRA: kurallar üst dokümanı get() ile
    // okuyor, aynı batch'te henüz yokmuş gibi görür.
    final col = sinif.collection('ogrenciler');
    final idler = [for (var i = 0; i < 12; i++) col.doc().id];
    final dun = DateTime.now().subtract(const Duration(days: 1));
    final anahtar = '${dun.year}-${dun.month.toString().padLeft(2, '0')}-${dun.day.toString().padLeft(2, '0')}';
    final batch = _db.batch();
    for (final o in DenemeSinifi.ogrenciler(idler)) {
      batch.set(col.doc(o.id), {
        ...o.toMap(),
        // Örnek sarı kart "tarihi kayıtlı değil" görünmesin.
        if (o.kalemSayaclari.isNotEmpty) 'kalemGecmisi': {anahtar: o.kalemSayaclari},
      });
    }
    await batch.commit();
    await yoklamaKaydet(sinif.id, anahtar, DenemeSinifi.dunkuYoklama(idler));
    return true;
  }

  /// Firestore batch sınırı 500 — güvenli tarafta 450'lik parçalar.
  static const int _batchBoyutu = 450;

  /// Bir alt koleksiyonun tamamını parçalar hâlinde siler.
  ///
  /// Firestore'da üst dokümanı silmek alt koleksiyonlarını SİLMEZ; tek tek
  /// temizlenmezlerse yetim kalırlar. Üstelik yetkilendirme kuralı üst
  /// dokümanın `ownerId`'sine baktığı için üst silindikten sonra bu
  /// kayıtlar okunamaz ama silinemez hâle gelir.
  /// Silme ortasında internet koparsa onay hiç gelmiyor, "Verilerin
  /// siliniyor…" penceresi kilitli kalıyordu (denetim #8).
  static const _silmeSuresi = Duration(seconds: 30);

  Future<void> _altKoleksiyonuSil(CollectionReference<Map<String, dynamic>> col) async {
    // Varsayılan kaynak çevrimdışıyken/önbellek boşken boş dönüyor, sınıf
    // dokümanı siliniyor, öğrenciler yetim kalıyordu (denetim #3 Y4).
    // Sunucudan iste; olmazsa hata fırlasın, silme hiç başlamasın.
    final snap = await col.get(const GetOptions(source: Source.server)).timeout(_silmeSuresi);
    for (var i = 0; i < snap.docs.length; i += _batchBoyutu) {
      final batch = _db.batch();
      final son = (i + _batchBoyutu < snap.docs.length)
          ? i + _batchBoyutu
          : snap.docs.length;
      for (var j = i; j < son; j++) {
        batch.delete(snap.docs[j].reference);
      }
      await batch.commit().timeout(_silmeSuresi);
    }
  }

  Future<void> sinifSil(String sinifId) async {
    final sinifRef = _db.collection('siniflar').doc(sinifId);
    await _altKoleksiyonuSil(sinifRef.collection('ogrenciler'));
    await _altKoleksiyonuSil(sinifRef.collection('yoklamalar'));
    await sinifRef.delete().timeout(_silmeSuresi);
  }

  /// Sınıfı başka bir eğitim yılına taşır (arşive alma / arşivden geri alma).
  Future<void> sinifEgitimYiliniGuncelle(String sinifId, String yil) async {
    await _db.collection('siniflar').doc(sinifId).update({'egitimYili': yil});
  }

  Future<Map<String, dynamic>?> sinifBilgisiGetir(String sinifId) async {
    final ref = _db.collection('siniflar').doc(sinifId);
    final doc = await ref.get().timeout(const Duration(seconds: 8),
        onTimeout: () => ref.get(const GetOptions(source: Source.cache)));
    return doc.data();
  }

  Future<void> formaRenkleriniGuncelle(String sinifId, List<String> renkler) async {
    await _db.collection('siniflar').doc(sinifId).update({'formaRenkleri': renkler});
  }

  Future<void> sinifAdiniGuncelle(String sinifId, String yeniAd) async {
    await _db.collection('siniflar').doc(sinifId).update({'ad': yeniAd});
  }

  /// Sınıfın kontrol/yoklama kalemlerini günceller.
  Future<void> kontrolKalemleriGuncelle(String sinifId, List<KontrolKalemi> kalemler) async {
    await _db.collection('siniflar').doc(sinifId).update({
      'kontrolKalemleri': kalemler.map((k) => k.toMap()).toList(),
    });
  }

  // --- Yoklama (günlük tarihli kayıt) ---

  /// Belirli bir günün yoklama kaydını getirir (yoksa null).
  Future<Map<String, dynamic>?> yoklamaGetir(String sinifId, String tarihKey) async {
    final doc = await _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('yoklamalar')
        .doc(tarihKey)
        .get();
    return doc.data();
  }

  /// Bugün gelen öğrenciler (takım kurma, yarışma): "bugün burada mı"
  /// tanımı `bugunGelmeyenler`de, kaynak bugünün yoklama belgesi
  /// (denetim #5 Y1). Tek belge okuması; öğrenci belgelerine yazma yok.
  Future<List<Ogrenci>> bugunGelenleriGetir(String sinifId, {DateTime? simdi}) async {
    final s = simdi ?? DateTime.now();
    final ogrenciler = await ogrencileriGetir(sinifId);
    final anahtar = gunAnahtari(s);
    Map<String, dynamic>? yoklama;
    try {
      yoklama = await yoklamaGetir(sinifId, anahtar);
    } catch (_) {
      // Çevrimdışı ve bugünün belgesi önbellekte yoksa get() hata verir;
      // bu cihazda bugün yoklama alınmamış demektir, herkes geldi sayılır.
    }
    return bugunGelenler(ogrenciler, bugunGelmeyenler(anahtar, yoklama, s));
  }

  /// Sınıfın en son tarihli yoklama dokümanı (sınıf kartındaki halka için).
  /// `tarih` tek alanlı sıralama; ek indeks gerekmez.
  Stream<QuerySnapshot> sonYoklamaStream(String sinifId) {
    return _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('yoklamalar')
        .orderBy('tarih', descending: true)
        .limit(1)
        .snapshots();
  }

  /// Listedeki "Yok yaz" kaydırması: bugünün yoklama dokümanına da işler,
  /// yoksa Yoklama ekranı ile sınıf listesi iki ayrı "yok" tutuyordu
  /// (denetim #4 Y1).
  Future<void> yoklamaTekOgrenci(String sinifId, String tarihKey, String ogrenciId, bool geldi) {
    return _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('yoklamalar')
        .doc(tarihKey)
        .set({
      'tarih': tarihKey,
      'guncellendi': FieldValue.serverTimestamp(),
      'kayitlar': {ogrenciId: {'geldi': geldi}},
    }, SetOptions(merge: true));
  }

  /// [sayaciAzalt]: not silinirken sağlık sayacı da aynı yazmada bir düşer
  /// (not listesi ile sayaç ayrışmasın; denetim #5 3-O1/2-O7).
  Future<void> saglikNotuSil(String sinifId, String ogrenciId, Map<String, dynamic> not,
      {bool sayaciAzalt = false}) {
    return _ogrenciRef(sinifId, ogrenciId).update({
      'saglikNotlari': FieldValue.arrayRemove([not]),
      if (sayaciAzalt) 'saglikDurumu': FieldValue.increment(-1),
    });
  }

  /// Kart Kaydet'i sunucuda reddedilince gösterilecek gerçek neden. Genel
  /// "silinmiş ya da bağlantı" metni 50 not/rozet sınırını (firestore.rules
  /// listeSiniri) yanıltıcı biçimde açıklıyordu (denetim #5 1-O3).
  static String kartKaydiHataMesaji(Object e) {
    final m = e.toString();
    if (m.contains('permission-denied')) {
      return cev('Kaydedilemedi: sunucu kaydı kabul etmedi. Bir öğrencide en fazla '
          '${Ogrenci.saglikNotuMaxAdet} sağlık notu ve ${Ogrenci.rozetMaxAdet} rozet tutulur; '
          'fazlasını silip tekrar dene.', "Couldn't save: the server rejected the record. A student can have up to ${Ogrenci.saglikNotuMaxAdet} health notes and ${Ogrenci.rozetMaxAdet} badges; delete some and try again.");
    }
    if (m.contains('not-found')) return cev('Kaydedilemedi: öğrenci silinmiş olabilir.', "Couldn't save: the student may have been deleted.");
    if (m.contains('unavailable') || m.contains('network')) {
      return cev('Kaydedilemedi: bağlantı yok. İnternetini kontrol edip tekrar dene.', "Couldn't save: no connection. Check your internet and try again.");
    }
    return cev('Kaydedilemedi. Tekrar dene.', "Couldn't save. Try again.");
  }

  /// Sayaç değişikliklerinin güncelleme alanları. [tamHarita] verilirse
  /// (eski şemalı belge: haritası yok) harita tohumlanmış hâliyle BÜTÜN
  /// yazılır; yoksa `kalemSayaclari.<id>` artımı haritayı yalnız o anahtarla
  /// yaratıp öteki sayaçları siliyordu (denetim #5 3-O2). Eski düz alanlar
  /// (v1.0/1.0.1 istemcileri) her durumda artımla yansır.
  static Map<String, dynamic> kalemGuncellemeAlanlari(
      Map<String, int> kalemFarklari, {Map<String, int>? tamHarita}) {
    const eskiAd = {'sari_kart': 'sariKart', 'kiyafet': 'kiyafetEksik', 'ayakkabi': 'ayakkabiEksik'};
    final alanlar = <String, dynamic>{};
    var degisti = false;
    kalemFarklari.forEach((id, d) {
      if (d == 0) return;
      degisti = true;
      if (tamHarita == null) alanlar['kalemSayaclari.$id'] = FieldValue.increment(d);
      final eski = eskiAd[id];
      if (eski != null) alanlar[eski] = FieldValue.increment(d);
    });
    if (tamHarita != null && degisti) {
      alanlar['kalemSayaclari'] = Map<String, int>.from(tamHarita);
    }
    return alanlar;
  }

  /// Sayaçların gün kaydı (`kalemGecmisi.<gün>.<kalem>`), artımla: aynı gün
  /// iki cihazdan verilen kartlar ikisi de sayılır.
  static Map<String, dynamic> gecmisGuncellemeAlanlari(Map<String, Map<String, int>> farklar) => {
        for (final gun in farklar.entries)
          for (final k in gun.value.entries) 'kalemGecmisi.${gun.key}.${k.key}': FieldValue.increment(k.value),
      };

  /// Firestore/ağ hatasını öğretmenin anlayacağı Türkçeye çevirir; ham
  /// "[cloud_firestore/permission-denied] ..." metni ekrana düşmesin
  /// (denetim #4 Y10).
  static String hataMesaji(Object e) {
    if (e is TimeoutException) return cev('Bağlantı koptu. İnternetini kontrol edip tekrar dene.', 'The connection was lost. Check your internet and try again.');
    final m = e.toString();
    if (m.contains('permission-denied')) return cev('Bu veriye erişim yetkin yok. Çıkıp tekrar girmeyi dene.', "You don't have access to this data. Try signing out and in again.");
    if (m.contains('resource-exhausted')) return cev('Günlük kullanım sınırı doldu. Yarın tekrar dene.', 'Daily usage limit reached. Try again tomorrow.');
    if (m.contains('unavailable') || m.contains('network')) return cev('Bağlantı yok. İnternetini kontrol edip tekrar dene.', 'No connection. Check your internet and try again.');
    if (m.contains('not-found')) return cev('Kayıt bulunamadı; silinmiş olabilir.', 'Record not found; it may have been deleted.');
    return cev('Bir şeyler ters gitti. Tekrar dene.', 'Something went wrong. Try again.');
  }

  /// Yoklama belgesine yazılacak alanlar. Boş `kayitlar` HİÇ gönderilmez:
  /// Firestore merge'de bile boş haritayı birleştirmez, alanı `{}` ile
  /// değiştirir ve öbür cihazda yazılmış "Yok"ları siler (denetim #7).
  @visibleForTesting
  static Map<String, dynamic> yoklamaVerisi(String tarihKey, Map<String, dynamic> kayitlar) => {
        'tarih': tarihKey,
        'guncellendi': FieldValue.serverTimestamp(),
        if (kayitlar.isNotEmpty) 'kayitlar': kayitlar,
      };

  /// Bir günün yoklamasını kaydeder. [kayitlar]: { ogrenciId: {geldi, kalemler} }.
  Future<void> yoklamaKaydet(
      String sinifId, String tarihKey, Map<String, dynamic> kayitlar) async {
    await _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('yoklamalar')
        .doc(tarihKey)
        .set(yoklamaVerisi(tarihKey, kayitlar),
            // merge: aynı sınıfı iki cihazdan işaretlerken son yazanın
            // diğerinin kayıtlarını silmesini engeller.
            SetOptions(merge: true));
  }

  /// Sınıfın geçmiş yoklamaları, en yeni önce. Sınıf bir eğitim yılına ait;
  /// 250 gün bütün yılı kapsar.
  ///
  /// `onbellekten`: sunucuya ulaşılamadı, cihazdaki kayıtlar eksik olabilir
  /// (çoğu zaman yalnız son gün); ekran bunu söyler (denetim #8).
  Future<({List<Map<String, dynamic>> gunler, bool onbellekten})> yoklamaGecmisi(String sinifId) async {
    final sorgu = _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('yoklamalar')
        .orderBy('tarih', descending: true)
        .limit(250);
    final snap = await sorgu.get().timeout(const Duration(seconds: 8),
        onTimeout: () => sorgu.get(const GetOptions(source: Source.cache)));
    return (
      gunler: snap.docs.map((d) => {...d.data(), 'tarih': d.id}).toList(),
      onbellekten: snap.metadata.isFromCache,
    );
  }

  // --- Profil ---

  Future<Map<String, dynamic>?> profilGetir() async {
    final doc = await _db.collection('users').doc(uid).get();
    return doc.data();
  }

  Future<void> profilKaydet(Map<String, dynamic> data) async {
    await _db.collection('users').doc(uid).set({
      ...data,
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  Future<bool> profilVarMi() async {
    final doc = await _db.collection('users').doc(uid).get();
    return doc.exists && (doc.data()?['ad'] ?? '').toString().isNotEmpty;
  }

  // --- Öğrenciler ---

  Stream<QuerySnapshot> ogrencilerStream(String sinifId) {
    return _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('ogrenciler')
        .snapshots();
  }

  Future<void> ogrenciEkle(String sinifId, Ogrenci ogrenci) async {
    await _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('ogrenciler')
        .add(ogrenci.toMap());
  }

  /// Birden fazla öğrenciyi ekler. Firestore'un 500'lük batch sınırı
  /// aşılmasın diye parçalara bölünür — tek batch'te gönderilirse 500'ü
  /// aşan girişte hiçbir kayıt yazılmaz.
  Future<void> ogrencilerTopluEkle(String sinifId, List<Ogrenci> ogrenciler) async {
    final col = _db.collection('siniflar').doc(sinifId).collection('ogrenciler');
    for (var i = 0; i < ogrenciler.length; i += _batchBoyutu) {
      final batch = _db.batch();
      final son = (i + _batchBoyutu < ogrenciler.length)
          ? i + _batchBoyutu
          : ogrenciler.length;
      for (var j = i; j < son; j++) {
        batch.set(col.doc(), ogrenciler[j].toMap());
      }
      await batch.commit();
    }
  }

  /// Sınıftaki mevcut öğrenci adlarını döndürür (mükerrer kontrolü için).
  ///
  /// Eski kayıtlar şifreli yazılmıştı; ham `ad` alanını okumak şifreli
  /// metni düz metinle karşılaştırmak demekti ve mükerrer kontrolü
  /// sessizce hiç çalışmıyordu. `Ogrenci.fromMap` bayrağa göre çözüyor.
  Future<Set<String>> mevcutOgrenciAdlari(String sinifId, {bool sadeceOnbellek = false}) async {
    final ogrenciler = await ogrencileriGetir(sinifId, sadeceOnbellek: sadeceOnbellek);
    return ogrenciler.map((o) => o.ad.trim()).where((a) => a.isNotEmpty).toSet();
  }

  DocumentReference<Map<String, dynamic>> _ogrenciRef(
          String sinifId, String ogrenciId) =>
      _db
          .collection('siniflar')
          .doc(sinifId)
          .collection('ogrenciler')
          .doc(ogrenciId);

  /// Tek bir alanı günceller — tüm dokümanı geri yazmaz.
  ///
  /// Öğrencinin "burada mı" durumu gibi tek alanlık değişikliklerde tüm
  /// dokümanı yazmak, aynı sınıfı ikinci bir cihazdan yöneten öğretmenin
  /// o sırada girdiği puan/sayaç/not değişikliklerini siler.
  Future<void> buradaMiGuncelle(
      String sinifId, String ogrenciId, bool buradaMi) async {
    await _ogrenciRef(sinifId, ogrenciId).update({'buradaMi': buradaMi});
  }

  /// Oyun başlayınca kaptanların sayacını artırır (sıralı kaptanlık).
  /// [atlananlar]: otomatik seçilip öğretmenin elle değiştirdiği öğrenciler
  /// — sayaçları artmaz, yalnız "son kaptanlık" tarihi bugüne çekilir ki bir
  /// sonraki oyunda yine ilk onlar gelmesin (Sabri 2026-11-29: ayrı "pas"
  /// düğmesi yerine).
  ///
  /// Öğrenci başına AYRI yazma: tek batch'te biri silinmiş olsa (NOT_FOUND)
  /// bütün oyunun kaptanlıkları kayboluyordu (denetim 2026-11-28).
  Future<void> kaptanliklariKaydet(String sinifId, List<Ogrenci> kaptanlar,
      {List<Ogrenci> atlananlar = const [], DateTime? simdi}) async {
    final ms = (simdi ?? DateTime.now()).millisecondsSinceEpoch;
    Future<void> yaz(Ogrenci o, Map<String, Object> alanlar) async {
      try {
        await _ogrenciRef(sinifId, o.id).update(alanlar);
      } on FirebaseException catch (e) {
        if (e.code != 'not-found') rethrow;
      }
    }

    await Future.wait([
      for (final o in kaptanlar) yaz(o, {'kaptanSayisi': FieldValue.increment(1), 'sonKaptanlik': ms}),
      for (final o in atlananlar)
        if (!kaptanlar.any((k) => k.id == o.id)) yaz(o, {'sonKaptanlik': ms}),
    ]);
  }

  /// Sınıfın kaptan sırasını sıfırlar (Sınıf menüsü → Kaptan sırasını sıfırla).
  Future<void> kaptanSirasiniSifirla(String sinifId) async {
    final ogrenciler = await ogrencileriGetir(sinifId);
    await Future.wait([
      for (final o in ogrenciler)
        if (o.kaptanSayisi != 0 || o.sonKaptanlik != null)
          _ogrenciRef(sinifId, o.id)
              .update({'kaptanSayisi': 0, 'sonKaptanlik': FieldValue.delete()}),
    ]);
  }

  /// Rozet ekler/çıkarır. `arrayUnion`/`arrayRemove` sunucu tarafında
  /// çalıştığı için listenin tamamını geri yazmaya gerek kalmaz.
  Future<void> rozetEkle(
      String sinifId, String ogrenciId, Map<String, dynamic> rozet) async {
    await _ogrenciRef(sinifId, ogrenciId)
        .update({'rozetler': FieldValue.arrayUnion([rozet])});
  }

  Future<void> rozetSil(
      String sinifId, String ogrenciId, Map<String, dynamic> rozet) async {
    await _ogrenciRef(sinifId, ogrenciId)
        .update({'rozetler': FieldValue.arrayRemove([rozet])});
  }

  /// Öğrenci kartının tek Kaydet'i: yalnız DEĞİŞEN alanlar, sayaçlar ve
  /// sağlık FARK (FieldValue.increment), sağlık notu ve eşler arrayUnion /
  /// arrayRemove. İşlem (runTransaction) kullanılmıyor: işlem sunucu ister,
  /// çevrimdışı anında düşüyordu ve kayıt sessizce kayboluyordu (denetim #3
  /// K2). Artımlı yazma çevrimdışı kuyruğa girer, sunucuda atomik uygulanır;
  /// aynı anda iki cihazdan verilen sarı kartlar ikisi de sayılır. Mutlak
  /// yazma diğer cihazın ad/not/rozet/eş değişikliğini eziyordu (Y1).
  /// [kalemHaritasi]: eski şemalı öğrencide (belgede harita yok) tohumlanmış
  /// tam harita; bkz. [kalemGuncellemeAlanlari].
  ///
  /// Dönen liste: güncellenemeyen (başka cihazda silinmiş) eş id'leri. Eş
  /// güncellemeleri ana kayıttan AYRI yazılır; var olmayan eş belgesi tüm
  /// kaydı (ad/puan/sayaç) reddettiriyordu (denetim #5 3-D3).
  Future<List<String>> ogrenciFarklariniYaz(
    String sinifId,
    String ogrenciId, {
    Map<String, dynamic> alanlar = const {},
    Map<String, int> kalemFarklari = const {},
    Map<String, int>? kalemHaritasi,
    Map<String, Map<String, int>> gecmisFarklari = const {},
    int saglikFarki = 0,
    List<Map<String, dynamic>> yeniSaglikNotlari = const [],
    List<String> esEkle = const [],
    List<String> esKaldir = const [],
  }) async {
    final ref = _ogrenciRef(sinifId, ogrenciId);
    final guncelleme = <String, dynamic>{
      ...alanlar,
      'sifrelendi': false,
      // 3 PE kalemi v1.0/1.0.1 istemcileri için düz alanlara da yansır.
      ...kalemGuncellemeAlanlari(kalemFarklari, tamHarita: kalemHaritasi),
      ...gecmisGuncellemeAlanlari(gecmisFarklari),
    };
    if (saglikFarki != 0) guncelleme['saglikDurumu'] = FieldValue.increment(saglikFarki);
    if (yeniSaglikNotlari.isNotEmpty) {
      guncelleme['saglikNotlari'] = FieldValue.arrayUnion(yeniSaglikNotlari);
    }
    if (esEkle.isNotEmpty) guncelleme['eslesenIdler'] = FieldValue.arrayUnion(esEkle);

    // TÜM yazmalar sırayla, beklemeden başlatılır: çevrimdışıyken her biri
    // yerel kuyruğa girer (uygulama kapansa da bağlanınca gider). Ardışık
    // `await` eş yazmalarını ana kayıt sunucudan onaylanana kadar
    // başlatmıyordu. Var olmayan eş kararı yalnız sunucunun kesin
    // "not-found" yanıtıyla verilir; okuma yapılmaz, önbelleğe bakılmaz.
    final yazimlar = <Future<void>>[ref.update(guncelleme)];
    // Aynı alana tek güncellemede hem union hem remove yazılamaz; kaldırma
    // ayrı, çok nadir (aynı kayıtta hem ekleme hem çıkarma).
    if (esKaldir.isNotEmpty) {
      yazimlar.add(ref.update({'eslesenIdler': FieldValue.arrayRemove(esKaldir)}));
    }
    final eksik = <String>[];
    Future<void> es(String eid, FieldValue degisiklik) async {
      try {
        await _ogrenciRef(sinifId, eid).update({'eslesenIdler': degisiklik});
      } on FirebaseException catch (e) {
        if (e.code != 'not-found') rethrow;
        eksik.add(eid);
      }
    }
    for (final eid in esEkle) {
      yazimlar.add(es(eid, FieldValue.arrayUnion([ogrenciId])));
    }
    for (final eid in esKaldir) {
      yazimlar.add(es(eid, FieldValue.arrayRemove([ogrenciId])));
    }
    await Future.wait(yazimlar);
    // Olmayan eşe işaret eden kimlik bu öğrencinin listesinde çöp çip kalmasın.
    final temizlenecek = eksik.where(esEkle.contains).toList();
    if (temizlenecek.isNotEmpty) {
      await ref.update({'eslesenIdler': FieldValue.arrayRemove(temizlenecek)});
    }
    return eksik;
  }

  /// Öğrenci kartından kaydederken sayaçlar (kalemSayaclari + geriye dönük
  /// sariKart/kiyafetEksik/ayakkabiEksik) FARK olarak ayrı işlemde yazılır;
  /// burada mutlak değerleriyle üzerine yazılmasın diye dışarıda bırakılır.
  Future<void> ogrenciAlanlariniGuncelle(
      String sinifId, String ogrenciId, Map<String, dynamic> alanlar) async {
    final temiz = Map<String, dynamic>.from(alanlar)
      ..remove('kalemSayaclari')
      ..remove('sariKart')
      ..remove('kiyafetEksik')
      ..remove('ayakkabiEksik');
    await _ogrenciRef(sinifId, ogrenciId).update(temiz);
  }

  /// [partnerIdler]: silinen öğrenciyle eşli olanlar; onların listesinden
  /// id aynı batch'te çıkarılır ki çöp "?" çipi kalmasın (denetim #3).
  Future<void> ogrenciSil(String sinifId, String ogrenciId,
      {List<String> partnerIdler = const []}) async {
    // Ayrı yazmalar: eş başka cihazda silindiyse tek batch'in tamamı
    // "not-found" ile düşüyor, öğrenci hiç silinemiyordu (denetim #8).
    await Future.wait([
      _ogrenciRef(sinifId, ogrenciId).delete(),
      for (final pid in partnerIdler)
        _ogrenciRef(sinifId, pid)
            .update({'eslesenIdler': FieldValue.arrayRemove([ogrenciId])})
            .catchError((Object _) {}, test: (e) => e is FirebaseException && e.code == 'not-found'),
    ]);
  }

  Future<List<Ogrenci>> ogrencileriGetir(String sinifId, {bool sadeceOnbellek = false}) async {
    final snap = await _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('ogrenciler')
        .get(sadeceOnbellek ? const GetOptions(source: Source.cache) : null);
    return snap.docs
        .map((d) => Ogrenci.fromMap(d.id, d.data()))
        .toList();
  }

  /// Eski şifreli kayıtları (`sifrelendi: true`) düz metne göç ettirir.
  ///
  /// Yön v1.1.1'de tersine döndü: şifreleme koruma sağlamadığı hâlde
  /// sunucu tarafı sorguları bozuyordu (bkz. sifreleme_service.dart).
  /// Göç, kayıt okunurken çözülüp düz metin geri yazılarak yapılıyor.
  Future<int> sifrelemeyiMigrate(String sinifId) async {
    final snap = await _db
        .collection('siniflar')
        .doc(sinifId)
        .collection('ogrenciler')
        // Sunucudan: önbellekten eksik okuyup "göç tamam" denmesin.
        .get(const GetOptions(source: Source.server));
    int sayac = 0;
    final batch = _db.batch();
    for (var doc in snap.docs) {
      final data = doc.data();
      if (data['sifrelendi'] == true) {
        // Şifreli veriyi çöz, model üzerinden düz metin yaz
        final ogrenci = Ogrenci.fromMap(doc.id, data);
        batch.update(doc.reference, ogrenci.toMap());
        sayac++;
      }
    }
    if (sayac > 0) await batch.commit();
    return sayac;
  }

  /// Kullanıcıya ait tüm verileri (sınıflar + öğrenciler + profil) kalıcı
  /// olarak siler. Hesap silme akışının Firestore tarafı — geri alınamaz.
  /// Auth hesabı ayrıca silinmeli.
  Future<void> tumVerileriSil() async {
    final siniflar = await _db
        .collection('siniflar')
        .where('ownerId', isEqualTo: uid)
        // Sunucudan: bağlantı koparsa önbellekteki eksik listeyle silinip
        // hesap kapanıyor, kalan sınıflar yetim kalıyordu (denetim #8).
        .get(const GetOptions(source: Source.server))
        .timeout(_silmeSuresi);

    for (final sinif in siniflar.docs) {
      await _altKoleksiyonuSil(sinif.reference.collection('ogrenciler'));
      // Yoklama kayıtları da silinmeli — yoksa öğrencilerin devamsızlık ve
      // ceza kayıtları hesap silindikten sonra veritabanında kalır.
      await _altKoleksiyonuSil(sinif.reference.collection('yoklamalar'));
      await sinif.reference.delete().timeout(_silmeSuresi);
    }

    // Profil dokümanı en son
    await _db.collection('users').doc(uid).delete().timeout(_silmeSuresi);
  }

  /// Tüm sınıflardaki öğrencileri migrate eder
  Future<int> tumSiniflariMigrate() async {
    final siniflar = await _db
        .collection('siniflar')
        .where('ownerId', isEqualTo: uid)
        .get(const GetOptions(source: Source.server));
    int toplam = 0;
    for (var sinif in siniflar.docs) {
      toplam += await sifrelemeyiMigrate(sinif.id);
    }
    return toplam;
  }
}
