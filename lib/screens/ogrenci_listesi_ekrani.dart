import '../tema.dart';
import '../tema_renkleri.dart';
import '../widgets/kalem_simgeleri.dart';
import '../utils/metin.dart';
import '../utils/sinif_ozeti.dart';
import '../utils/toplu_ekleme.dart';
import '../utils/bugun_burada.dart';
import '../utils/kalem_gecmisi.dart';
import '../utils/kart_kalem.dart';
import '../utils/kart_saglik.dart';
import '../utils/kayit_onayi.dart';
import 'dart:math';
import 'dart:async';
import 'package:flutter/foundation.dart' show kIsWeb, listEquals, mapEquals;
import 'package:flutter/material.dart';
import '../widgets/girdi.dart';
import '../widgets/simgeler.dart';
import '../widgets/cikartma.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/ogrenci.dart';
import '../models/kontrol_kalemi.dart';
import '../services/deneme_sinifi.dart';
import '../services/takim_takasi.dart';
import '../services/auth_service.dart';
import '../services/analytics_service.dart';
import '../services/firestore_service.dart';
import '../services/demo_modu.dart';
import '../services/mac_durumu.dart';
import '../services/puan_servisi.dart';
import '../widgets/sus_daireleri.dart';
import '../widgets/yardim_diyalogu.dart';
import 'skor_ekrani.dart';
import 'yoklama_ekrani.dart';
import 'gecmis_ekrani.dart';
import 'kontrol_kalemleri_ekrani.dart';
import 'kura_ekrani.dart';
import 'gecen_yildan_ekle_ekrani.dart';
import '../utils/bekleyen_yazma.dart';
import '../dil.dart';
import '../utils/takim_adlari_en.dart';

// Rastgele takım adları: yalnız Türkçe, ilkokul/ortaokul çocuğunun hemen
// anlayıp güleceği, ENERJİK adlar (Sabri, 2026-11-28: "Türev Canavarları"nı
// 5. sınıf anlamıyor, "Yoklama Ustaları" komik değil — ders/matematik
// esprileri, öğretmen gözünden "tembel öğrenci" şakaları ve uykulu/perişan
// adlar çıkarıldı). Önceki kurallar sürüyor: İngilizce yok (2026-10-04),
// kimseyi etiketleyen, kaba, mafya/çete-suç ya da taraftar göndermesi yok
// (denetim #4: Sus Len, Biber Gazı Spor…). 2026-11-29 denetimi: kulüp/-spor
// adları, afet (deprem, tsunami), silah/patlayıcı (dinamit, torpido, ışın
// kılıcı), siyasi çağrışım (Reis), alaycı nidalar, kişi adıyla başlayanlar
// (Volkan) çıktı; "Roket" 6'dan 3'e indi; en çok ~20 karakter.
List<String> get _takimIsimHavuzu => DilTercihi.ingilizce ? takimAdlariEn : _takimAdlariTr;

const List<String> _takimAdlariTr = [
  // Hız & güç
  "Turbo Tavşanlar", "Şimşek Ayaklar", "Roket Kirpiler", "Jet Kaplumbağalar",
  "Fırtına Kartalları", "Yıldırım Çitaları", "Kasırga Kaplanları", "Fokur Fokur Kazanlar",
  "Ateş Topları", "Meteor Yağmuru", "Kuyruklu Yıldızlar", "Süpernova",
  "Hortum Takımı", "Gök Gürültüsü", "Şelale Takımı", "Kahkaha Dalgası",
  "Şimşek Şemsiyeler", "Kar Topu Ordusu", "Buz Kırıcılar", "Lav Lambaları",
  "Rüzgar Gibi Geçenler", "Sesten Hızlı Sincaplar", "Işık Hızı", "Ay Yürüyüşçüleri",
  // Ses efektli
  "Vınnn Takımı", "Bum Bum Takımı", "Zıp Zıp Kurbağalar", "Hop Hop Kangurular",
  "Gümbür Gümbür", "Vız Vız Arılar", "Pat Pat Patatesler", "Hoppala Takımı",
  "Fır Fır Fırıldaklar", "Şak Şak Yengeçler", "Tak Tak Ağaçkakanlar", "Zınk Takımı",
  // Absürt hayvanlar
  "Korsan Papağanlar", "Viking Kedileri", "Şimşek Hamsterlar", "Panik Ahtapotlar",
  "Halaycı Arılar", "Roketli Salyangozlar", "Tıpış Tıpış Tilkiler", "Taklacı Tavuklar",
  "Lazer Koyunları", "Bumerang Balıkları", "Çılgın Karıncalar", "Patenci Flamingolar",
  "Parkurcu Pandalar", "Göbek Atan Yunuslar", "Hapşıran Zürafalar", "Kaykaycı Kirpiler",
  "Gözlüklü Baykuşlar", "Davulcu Ördekler", "Karateci Kediler", "Dansçı Ahtapotlar",
  "Ninja Penguenler", "Gitarcı Goriller", "Süper Salyangozlar", "Pelerinli Pandalar",
  "Uçan Filler", "Dans Eden Develer", "Paraşütçü Pelikanlar", "Sörfçü Sincaplar",
  "Kahkahacı Sırtlanlar", "Disko Dinozorlar", "Patenci Ayılar", "Zıplayan Zebralar",
  // Yemekli & komik
  "Uçan Lahmacunlar", "Galaktik Börekler", "Patlayan Mısırlar", "Kozmik Köfteciler",
  "Kıpır Domatesler", "Kaptan Patlıcan", "Kızgın Bamyalar", "Fırtınalı Fasulyeler",
  "Hızlı Havuçlar", "Lazerli Lokumlar", "Cips Fırtınası", "Çikolata Şelalesi",
  "Susamlı Şimşekler", "Ketçap Canavarları", "Kantin Korsanları", "Kraker Komandoları",
  "Turşu Yıldızları", "Gizemli Gofretler", "Fırıldak Fındıklar", "Uçan Köfteler",
  "Pilav Kahramanları", "Çorba Savaşçıları", "Pişmaniye Paşaları", "Ayran Fırtınası",
  "Pofuduk Poğaçalar", "Fırlayan Tostlar", "Uzaylı Patatesler", "Karpuz Kayıkları",
  "Dondurma Dalgası", "Kıtır Kurabiyeler", "Hulahoplu Horozlar", "Sakız Balonu",
  // Okul & teneffüs (hepsi tanıdık eşya)
  "Teneffüs Kaplanları", "Teneffüs Tayfası", "Zil Korsanları", "Silgi Savaşçıları",
  "Uçan Tebeşirler", "Defter Ejderhaları", "Çılgın Silgiler", "Kozmik Kalemtıraşlar",
  "Işıklı Kalemler", "Seksekçi Serçeler", "Roket Kalemler", "Uçan Çantalar",
  "Beslenme Tayfası", "Zil Çaldı Koşun", "Pelerinli Cetveller", "Saklambaç Kralları",
  // Süper kahraman & epik
  "Kaptan Kek", "Süper Simit", "Pelerinli Pankekler", "Efsane Çocuklar",
  "Durdurulamazlar", "Yenilmezler Takımı", "Kimse Bizi Tutamaz", "Bugün Bizim Günümüz",
  "Altın Ayaklar", "Elmas Dirsekler", "Atomik Ayakkabılar", "Demir Elmalar",
  "Gol Makineleri", "Süper Yıldızlar", "Şampiyonlar Takımı", "Gizli Ajanlar",
  "Yıkılmaz Yumurtalar", "Ejder Çorapları", "Sabun Köpükleri", "Uçan Halıcılar",
  // Neşeli nidalar
  "Vay Canına", "Haydi Bakalım", "Tam İsabet", "Tamamdır Kaptan",
  // Yemekli (eski çakma spor yerine)
  "Közde Mısırlar", "Bıcır Börekler", "Minik Mantılar", "Limonlu Lahmacunlar", "Tostçu Timsahlar", "Simitçi Martılar",
  // Fable önerileri (2026-11-29): yansımalı, hareketli hayvan, uzay, oyun
  "Pıtır Pıtır Pumalar", "Cıvıl Civcivler", "Lıkır Lıkır Lamalar", "Çıt Çıt Çekirgeler",
  "Şıpır Şıpır Samurlar", "İp Atlayan Ayılar", "Şarkıcı Şempanzeler", "Kayakçı Kunduzlar",
  "Bisikletli Balinalar", "Islıkçı Istakozlar", "Misketçi Maymunlar", "Gezegen Gezginleri",
  "Kutup Işıkları", "Halkalı Satürnler", "Samanyolu Kâşifleri", "Gökkuşağı Kuşları",
  "Topaç Tayfası", "Yoyo Yıldızları", "Ebelemece Ekibi", "Uçurtma Takımı",
  "Salıncak Sultanları", "Kaydırakçılar",
];

class OgrenciListesiEkrani extends StatefulWidget {
  final String sinifId;
  final String? sinifAd;
  /// Arama sonucundan gelindiğinde liste yüklenir yüklenmez bu öğrencinin
  /// kartı açılır (bkz. ogrenci_arama_ekrani.dart).
  final String? acilacakOgrenciId;
  /// Geniş ekranda Sınıflarım'ın sağ sütununa gömülü: geri oku yok.
  final bool gomulu;
  /// Sınıfın Sınıflarım'daki rengi; verilmezse kimlikten sabit bir renk.
  final Color? renk;
  const OgrenciListesiEkrani({super.key, required this.sinifId, this.sinifAd, this.acilacakOgrenciId, this.gomulu = false, this.renk});
  @override
  State<OgrenciListesiEkrani> createState() => _OgrenciListesiEkraniState();
}

class _OgrenciListesiEkraniState extends State<OgrenciListesiEkrani> {
  late final FirestoreService _db;

  /// Öğrenci akışları bir kez kurulur. `build()` içinde `_db.ogrencilerStream(...)`
  /// çağırmak her yeniden çizimde yeni bir Stream nesnesi üretiyordu;
  /// StreamBuilder de aboneliği iptal edip yeniden kuruyor ve koleksiyonun
  /// tamamı Firestore'dan tekrar okunuyordu.
  ///
  /// Başlık istatistiği ile liste ayrı akışlar kullanıyor (bugünkü davranış
  /// korunuyor); ikisini tek akışta birleştirmek okuma sayısını yarıya
  /// indirir ama build ağacının yeniden düzenlenmesi gerekir.
  late final Stream<QuerySnapshot> _ogrencilerAkisiBaslik =
      _db.ogrencilerStream(widget.sinifId);
  late final Stream<QuerySnapshot> _ogrencilerAkisiListe =
      _db.ogrencilerStream(widget.sinifId);
  /// Yeniden abonelikte ilk olaya kadar veri yok sayılıp 0/0/0 yazılıyordu
  /// (denetim #4 Y2).
  QuerySnapshot? _sonBaslik, _sonListe;
  /// Başlıktaki Mevcut/Yok yalnız BUGÜN yoklama alındıysa sayı gösterir;
  /// yoksa "15 Mevcut" yoklama alınmış gibi görünüyordu (denetim #3).
  late final Stream<QuerySnapshot> _sonYoklamaAkisi = _db.sonYoklamaStream(widget.sinifId);
  QuerySnapshot? _sonYoklama;
  /// Bugünkü yoklamada eksik işaretlenen günlük kalemler (öğrenci id →
  /// kalem id'leri). Listede çıkartma olarak görünür; eskiden yalnız
  /// karttaki sayaçlar görünüyordu, yoklamadaki işaret listeye yansımıyordu
  /// (denetim #4, Sabri).
  Map<String, Set<String>> _bugunEksikler = const {};
  /// Bugünkü yoklamada "Yok" olanlar: listedeki "Yok" işaretinin, takım
  /// kurmanın ve kuranın tek kaynağı. Eskiden öğrenci belgesindeki tarihsiz
  /// `buradaMi` okunuyordu, dün yok yazılan bugün de yok görünüyordu
  /// (denetim #5 Y1).
  Set<String> _bugunGelmeyenler = const {};
  StreamSubscription<QuerySnapshot>? _yoklamaAbonelik;
  QuerySnapshot? _yoklamaAbonelikSon;

  static String _bugunAnahtari() => Bugun().value;

  bool _burada(Ogrenci o) => !_bugunGelmeyenler.contains(o.id);

  /// Bugünkü yoklamada eksik kalemleri; gelmeyende eksik sayılmaz.
  Set<String> _bugunEksik(Ogrenci o) => _burada(o) ? _bugunEksikler[o.id] ?? const {} : const {};

  /// Son yoklama belgesinden bugünün eksik kalemlerini ve gelmeyenleri
  /// çıkarır. Gün değişince (gece yarısı, uygulama öne gelince) yeniden
  /// çağrılır: dünkü belge bugüne ait olmadığı için ikisi de boşalır.
  /// Bugünün yoklaması ilk kez okundu (ya da okunamadı): aramadan açılan kart
  /// beklemezse bugünkü eksiği 0 gösteriyordu (denetim #8).
  final _yoklamaHazir = Completer<void>();

  Future<void> _yoklamayiAc(BuildContext context) async {
    // Sınıf bilgisi gelmeden açılınca kontrol kalemleri boş
    // görünüyordu (denetim #6 sınıf #7): önce bekle; okuma
    // başarısızsa branşın varsayılan kalemleri.
    if (_ekranAciliyor) return;
    _ekranAciliyor = true;
    try {
      await _sinifBilgisiHazir;
    } finally {
      _ekranAciliyor = false;
    }
    if (!context.mounted) return;
    final kalemler = _kalemlerOkundu ? _kontrolKalemleri : kontrolKalemleriCoz(null, null);
    await Navigator.push(context, MaterialPageRoute<void>(
      builder: (_) => YoklamaEkrani(sinifId: widget.sinifId, sinifAd: _sinifAd, kalemler: kalemler),
    ));
    unawaited(PuanServisi.uygunsaIste());
  }

  /// Sağa kaydırınca; [geriAl] şeridi yalnız ilk işarette çıkar.
  void _yokIsaretle(Ogrenci o, bool geldi, {bool geriAl = true}) {
    // Ekranda hemen görünsün; yoklama akışı aynı sonucu getirir.
    setState(() => _bugunGelmeyenler =
        geldi ? ({..._bugunGelmeyenler}..remove(o.id)) : {..._bugunGelmeyenler, o.id});
    // Asıl kayıt bugünün yoklaması (denetim #4 Y1, #5 Y1).
    // Hata sessizce yutuluyor, ekrandaki işaret yanlış kalıyordu
    // (denetim #6 sınıf #11): geri al ve söyle.
    final messenger = ScaffoldMessenger.of(context);
    unawaited(_db.yoklamaTekOgrenci(widget.sinifId, _bugunAnahtari(), o.id, geldi).catchError((Object e) {
      if (!mounted) return;
      setState(() => _bugunGelmeyenler =
          geldi ? {..._bugunGelmeyenler, o.id} : ({..._bugunGelmeyenler}..remove(o.id)));
      messenger.showSnackBar(SnackBar(
        content: Text(cev('Yoklama yazılamadı. ${FirestoreService.hataMesaji(e)}', "Couldn't save attendance. ${FirestoreService.hataMesaji(e)}")),
        backgroundColor: AppTema.tehlike,
      ));
    }));
    // `buradaMi` yalnız App Store'daki eski sürümler okusun diye
    // yazılıyor; bu sürüm onu okumaz. Tek alan: tüm dokümanı geri
    // yazmak ikinci cihazın puan/sayaç değişikliklerini siler.
    unawaited(_db.buradaMiGuncelle(widget.sinifId, o.id, geldi).catchError((_) {}));
    if (!geriAl) return;
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(
        duration: const Duration(seconds: 4),
        persist: false,
        content: Text(geldi ? cev('${o.gorunenAd}: geldi', '${o.gorunenAd}: present') : cev('${o.gorunenAd}: yok', '${o.gorunenAd}: absent')),
        action: SnackBarAction(
          label: cev('Geri Al', 'Undo'),
          onPressed: () { if (mounted) _yokIsaretle(o, !geldi, geriAl: false); },
        ),
      ));
  }

  void _yoklamaIsle() {
    final bugun = _yoklamaAbonelikSon?.docs.where((d) => d.id == _bugunAnahtari()).firstOrNull;
    final veri = bugun?.data() as Map<String, dynamic>?;
    final kayitlar = (veri?['kayitlar'] as Map?) ?? const {};
    final eksikler = <String, Set<String>>{};
    kayitlar.forEach((ogrId, kayit) {
      final kalemler = kayit is Map ? kayit['kalemler'] : null;
      if (kalemler is! Map) return;
      final eksik = {for (final e in kalemler.entries) if (e.value == false) e.key as String};
      if (eksik.isNotEmpty) eksikler[ogrId as String] = eksik;
    });
    final gelmeyenler = bugunGelmeyenler(bugun?.id, veri, Bugun().simdi);
    if (mounted) setState(() { _bugunEksikler = eksikler; _bugunGelmeyenler = gelmeyenler; });
  }

  int secilenTakimSayisi = 2;
  List<String> formaRenkleri = ['Kırmızı', 'Mavi', 'Sarı', 'Yeşil', 'Siyah', 'Beyaz', 'Turuncu', 'Lacivert'];
  String? _sinifAd;
  List<KontrolKalemi> _kontrolKalemleri = [];
  /// Sınıf belgesi okundu mu (boş liste öğretmenin seçimi olabilir).
  bool _kalemlerOkundu = false;
  final _random = Random();
  String _aramaMetni = '';
  final _aramaCtrl = TextEditingController();
  bool _otomatikKartAcildi = false;
  bool _kartKapaniyor = false;
  final _kartOnaylari = <KayitOnayi<List<String>>>[];
  /// Kontrol kalemleri/forma renkleri yüklendi mi (arama kartı bunu bekler).
  late final Future<void> _sinifBilgisiHazir;

  void _hataGoster(String mesaj) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(mesaj),
      backgroundColor: AppTema.tehlike,
    ));
  }

  @override
  void dispose() {
    for (final k in _kartOnaylari) {
      k.iptal();
    }
    _yoklamaAbonelik?.cancel();
    Bugun().removeListener(_yoklamaIsle);
    _aramaCtrl.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant OgrenciListesiEkrani eski) {
    super.didUpdateWidget(eski);
    // İki sütunda sınıf adı değişince başlık eski kalıyordu (denetim #3 O4).
    if (eski.sinifAd != widget.sinifAd && widget.sinifAd != null) _sinifAd = widget.sinifAd;
  }

  Future<void> _kaptanSirasiniSifirla() async {
    final onay = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: Text(cev('Kaptan sırası sıfırlansın mı?', 'Reset the captain rotation?')),
        content: Text(cev('Bu sınıftaki herkesin kaptanlık sayısı 0 olur; sıra baştan başlar. '
            'Yeni eğitim yılında sıra zaten kendiliğinden sıfırlanır.', "Everyone's captain count in this class goes back to 0 and the rotation starts over. It also resets by itself each school year.")),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: Text(cev('Vazgeç', 'Cancel'))),
          TextButton(onPressed: () => Navigator.pop(c, true), child: Text(cev('Sıfırla', 'Reset'))),
        ],
      ),
    );
    if (onay != true || !mounted) return;
    try {
      final gitti = await kuyrukluYaz(_db.kaptanSirasiniSifirla(widget.sinifId));
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(gitti ? cev('Kaptan sırası sıfırlandı.', 'Captain rotation reset.') : kuyrukMesaji)));
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(cev('Sıfırlanamadı. ${FirestoreService.hataMesaji(e)}', "Couldn't reset. ${FirestoreService.hataMesaji(e)}"))));
    }
  }

  List<String> _rastgeleTakimIsimleri(int adet) {
    final havuz = [..._takimIsimHavuzu]..shuffle(_random);
    return havuz.take(adet).toList();
  }

  @override
  void initState() {
    super.initState();
    _db = FirestoreService(uid: AuthService().uid);
    _sinifAd = widget.sinifAd; // sınıf listesinden geldiyse anında göster; yoksa fetch dolduracak
    _sinifBilgisiHazir = _formaRenkleriniYukle();
    _yoklamaAbonelik = _db.sonYoklamaStream(widget.sinifId).listen((snap) {
      _yoklamaAbonelikSon = snap;
      _yoklamaIsle();
      if (!_yoklamaHazir.isCompleted) _yoklamaHazir.complete();
    }, onError: (_) { if (!_yoklamaHazir.isCompleted) _yoklamaHazir.complete(); });
    Bugun().addListener(_yoklamaIsle);
  }

  List<KontrolKalemi> _kontrolKalemleriCoz(Map<String, dynamic>? data) =>
      kontrolKalemleriCoz(data?['kontrolKalemleri'], data?['brans'] as String?);

  Future<void> _formaRenkleriniYukle() async {
    try {
      final data = await _db.sinifBilgisiGetir(widget.sinifId);
      final ad = (data?['ad'] as String?)?.trim();
      final kalemler = _kontrolKalemleriCoz(data);
      if (!mounted) return;
      setState(() {
        if (ad != null && ad.isNotEmpty) _sinifAd = ad;
        _deneme = data?['deneme'] == true;
        _kontrolKalemleri = kalemler;
        _kalemlerOkundu = true;
        formaRenkleri = data != null && data['formaRenkleri'] != null
            ? List<String>.from(data['formaRenkleri'])
            : ['Kırmızı', 'Mavi', 'Sarı', 'Yeşil', 'Siyah', 'Beyaz', 'Turuncu', 'Lacivert'];
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        formaRenkleri = ['Kırmızı', 'Mavi', 'Sarı', 'Yeşil', 'Siyah', 'Beyaz', 'Turuncu', 'Lacivert'];
      });
    }
  }

  /// Yeni öğretmene kurulan Deneme Sınıfı mı (açıklama şeridi).
  bool _deneme = false;

  /// Sınıf bilgisi beklenirken ikinci dokunuş aynı ekranı iki kez açmasın.
  bool _ekranAciliyor = false;

  /// Sınıf bilgisini bekler, okunamadıysa bir kez daha dener.
  Future<void> _sinifBilgisiyle(BuildContext context, void Function() ac) async {
    if (_ekranAciliyor) return;
    _ekranAciliyor = true;
    try {
      await _sinifBilgisiHazir;
      if (!_kalemlerOkundu && mounted) await _formaRenkleriniYukle();
    } finally {
      _ekranAciliyor = false;
    }
    if (context.mounted) ac();
  }

  /// Okunamadıysa varsayılanla açılınca Kaydet sınıfın kalemlerini/renklerini
  /// siliyordu (denetim #8).
  Future<void> _sinifAyariyla(BuildContext context, void Function() ac) => _sinifBilgisiyle(context, () {
        if (_kalemlerOkundu) return ac();
        _hataGoster(cev('Sınıf ayarları yüklenemedi. İnternetini kontrol edip tekrar dene.', "Couldn't load the class settings. Check your internet and try again."));
      });

  /// Kalemler okunamadıysa varsayılanlar (Yoklama düğmesi gibi); boş listeyle
  /// yalnız "Gelmedi" görünüyordu (denetim #8).
  Future<void> _gecmisiAc(BuildContext context, {String? ogrenciId}) => _sinifBilgisiyle(
      context,
      () => unawaited(Navigator.push(context, MaterialPageRoute<void>(
            builder: (_) => GecmisEkrani(
                sinifId: widget.sinifId,
                sinifAd: _sinifAd,
                kalemler: _kalemlerOkundu ? _kontrolKalemleri : kontrolKalemleriCoz(null, null),
                ogrenciId: ogrenciId),
          ))));

  Future<void> _kalemleriAc(BuildContext context) async {
    final yeni = await Navigator.push<List<KontrolKalemi>>(context, MaterialPageRoute(
      builder: (_) => KontrolKalemleriEkrani(sinifId: widget.sinifId, kalemler: _kontrolKalemleri),
    ));
    if (yeni != null && mounted) setState(() => _kontrolKalemleri = yeni);
  }

  Color get _sinifRengi => widget.renk ?? AppTema.sinifRengiKimlikten(widget.sinifId);

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    // Büyük yazıda başlık bloğu uzar; sabit 160 px'te istatistikler alttan
    // kırpılıyordu (denetim #3).
    final olcek = MediaQuery.textScalerOf(context).scale(1);
    // Yatay telefonda başlık ekranın yarısını kaplıyor, tek öğrenci
    // görünüyordu (denetim #8): ad ve çipler düğmelerin yanına çıkar.
    final alcak = MediaQuery.sizeOf(context).height < 500;
    return Scaffold(
      backgroundColor: r.sayfa,
      body: NestedScrollView(
        headerSliverBuilder: (context, innerBoxIsScrolled) => [
          // Eylemler maketteki gibi beyaz, mürekkep kenarlı yuvarlak düğmeler.
          Theme(
            data: Theme.of(context).copyWith(
              iconButtonTheme: IconButtonThemeData(
                style: IconButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: AppTema.ana,
                  side: const BorderSide(color: AppTema.ana, width: 2.5),
                  fixedSize: const Size(44, 44),
                ),
              ),
            ),
            child: SliverAppBar(
            // 120 iken flexibleSpace'teki büyük başlık, 56px'lik toolbar
            // şeridiyle aynı yüksekliğe düşüp aksiyon ikonlarının üstüne
            // çiziliyordu. Başlık artık Column'un başındaki SizedBox ile
            // şeridin ALTINA itiliyor; expandedHeight de ona göre büyüdü.
            expandedHeight: alcak ? 32 + 80 * olcek : 122 + 56 * olcek,
            floating: false,
            pinned: true,
            automaticallyImplyLeading: !widget.gomulu,
            // "Teneffüs": başlık sınıfın renginde, altı yuvarlak ve mürekkep kenarlı.
            backgroundColor: _sinifRengi,
            foregroundColor: AppTema.ana,
            surfaceTintColor: Colors.transparent,
            clipBehavior: Clip.antiAlias,
            shape: const RoundedRectangleBorder(
              borderRadius: BorderRadius.vertical(bottom: Radius.circular(28)),
              side: BorderSide(color: AppTema.ana, width: 2.5),
            ),
            centerTitle: true,
            title: innerBoxIsScrolled
                ? Text(_sinifAd ?? '',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                        fontFamily: AppTema.baslikFontu, fontWeight: FontWeight.w600, fontSize: 21, color: AppTema.ana))
                : null,
            actions: [
              IconButton(
                icon: const Icon(Icons.fact_check_rounded),
                tooltip: cev('Yoklama', 'Attendance'),
                onPressed: () => _yoklamayiAc(context),
              ),
              const SizedBox(width: 8),
              // Rastgele öğrenci (Sabri, 2026-10-05).
              IconButton(
                icon: const Icon(Icons.casino_rounded),
                tooltip: cev('Kura çek', 'Pick a student'),
                onPressed: () => Navigator.push(context, MaterialPageRoute(
                  builder: (_) => KuraEkrani(
                    sinifId: widget.sinifId,
                    sinifAd: _sinifAd,
                    ogrenciler: _tumOgrenciler,
                    gelmeyenler: _bugunGelmeyenler,
                    renkler: _renkler,
                  ),
                )),
              ),
              const SizedBox(width: 8),
              IconButton(
                icon: const Icon(Icons.help_outline_rounded),
                tooltip: cev('Yardım', 'Help'),
                onPressed: () => YardimDiyalogu.goster(
                  context,
                  baslik: cev('Öğrenciler & Takımlar — Yardım', 'Students & Teams — Help'),
                  bolumler: [
                    YardimBolumu(
                      ikon: Icons.person_add_alt_rounded,
                      baslik: cev('Öğrenci ekleme', 'Adding students'),
                      aciklama: cev('Sağ üstteki ⋮ menüsünden "Hızlı Öğrenci Ekle" ile toplu ekle: her satıra bir isim, cinsiyet ve puan. Aynı isim varsa uyarır.', 'Use "Quick Add Students" in the ⋮ menu at the top right to add several students at once: one name per row, with gender and points. It warns you about duplicate names.'),
                      renk: Color(0xFF1976D2),
                    ),
                    YardimBolumu(
                      ikon: Icons.sticky_note_2_rounded,
                      baslik: cev('Hızlı not', 'Quick note'),
                      aciklama: cev('Öğrencinin satırına basılı tut → not penceresi açılır. Notu olan öğrencinin yanında sarı not kâğıdı görünür; notun içeriği listede gösterilmez, diğer öğretmenler göremez.', "Press and hold a student's row to open the note window. Students with a note show a yellow notepad icon. The note itself is never shown in the list, and other teachers can't see it."),
                      renk: Color(0xFFFFA63D),
                    ),
                    YardimBolumu(
                      ikon: Icons.bolt_rounded,
                      baslik: cev('Yetenek puanı', 'Skill score'),
                      aciklama: cev('Her öğrenciye bir yetenek puanı verebilirsin (varsayılan 100). Takım kurucu puanları yılan sıralamasıyla dağıtıp takım toplamlarını dengeler. Öğrenci kartındaki "Bilgiler" bölümünden değiştir; 70-130 arası yeterli.', 'You can give each student a skill score (100 by default). The team maker uses it to balance team totals with a snake draft. Change it under "Details" on the student card; a range of 70–130 is enough.'),
                      renk: Color(0xFFFFB300),
                    ),
                    YardimBolumu(
                      ikon: Icons.local_fire_department_rounded,
                      baslik: cev('Element', 'Element'),
                      aciklama: cev('Öğrenci kartındaki "Element" satırından ata: ateş, su, toprak, hava. Çatışan elementler (ateş ile su, toprak ile hava) hep FARKLI takımlara düşer; kavgalı ya da ayrılması gereken öğrenciler için. Aynı elementler genelde aynı takımda toplanır.', 'Set it in the "Element" row on the student card: fire, water, earth or air. Clashing elements (fire and water, earth and air) always go to DIFFERENT teams, so use them for students who need to be kept apart. Students with the same element usually end up together.'),
                      renk: Color(0xFFE53935),
                    ),
                    YardimBolumu(
                      ikon: Icons.link_rounded,
                      baslik: cev('Eşleştirme 🔗', 'Pairing 🔗'),
                      aciklama: cev('Öğrenci kartındaki "Eşleş" satırından iki öğrenciyi birbirine bağla. Takım kurucu bu ikiliyi hep aynı takıma koyar; elementten bağımsızdır. Birlikte oynamaktan hoşlanan iki arkadaşı ayırmamak için.', 'Link two students in the "Pair" row on the student card. The team maker always puts them on the same team, whatever their elements. Handy for friends who like playing together.'),
                      renk: Color(0xFF3949AB),
                    ),
                    YardimBolumu(
                      ikon: Icons.casino_rounded,
                      baslik: cev('Kura', 'Random Pick'),
                      aciklama: cev('Üstteki zar simgesi rastgele bir öğrenci seçer; yalnız gelenler kuraya girer. "Çıkan öğrenci tekrar çıkmasın" açıkken aynı gün herkes bir kez çıkmadan kimse ikinci kez çıkmaz. Kim çıktığı yalnız bu cihazda tutulur.', 'The dice icon at the top picks a random student from those present. With "Don\'t repeat students" on, nobody is picked twice in a day until everyone has had a turn. Picks are stored only on this device.'),
                      renk: Color(0xFFB794F6),
                    ),
                    YardimBolumu(
                      ikon: Icons.checklist_rounded,
                      baslik: cev('Yoklama', 'Attendance'),
                      aciklama: cev('Üstteki ✓ simgesiyle tarihli yoklama al; kontrol kalemleriyle (kitap, forma, boya…) birlikte kaydedilir. Listede bir öğrenciyi sağa kaydırarak da hızlıca "Yok" yazabilirsin; ikisi aynı kayda işler. Yalnız gelenler takım kurmaya girer.', 'Use the ✓ icon at the top to take attendance by date, saved together with your checklist items (book, PE uniform, paint…). You can also swipe right on a student in the list to mark them absent; both update the same record. Only students who are present go into teams.'),
                      renk: Color(0xFF00897B),
                    ),
                    YardimBolumu(
                      ikon: Icons.sports_score_rounded,
                      baslik: cev('Takım Kur', 'Make Teams'),
                      aciklama: cev('Alttaki "Takım Kur" düğmesi öğrencileri adil gruplara ayırır: oyun, yarışma ya da grup çalışması için. Önce kızları, sonra erkekleri puana göre sıralayıp yılan sıralamasıyla dağıtır; elementli ve eşli öğrencileri önce yerleştirir. Sonuç: en fazla 1 kişi farkı, denk puanlar, çatışan elementler ayrı.', 'The "Make Teams" button at the bottom splits students into fair groups for games, contests or group work. It places paired students and those with elements first, then drafts girls and then boys by points in snake order. The result: team sizes differ by at most 1, points are balanced and clashing elements are kept apart.'),
                      renk: Color(0xFF43A047),
                    ),
                    YardimBolumu(
                      ikon: Icons.visibility_off_rounded,
                      baslik: cev('Demo modu', 'Demo mode'),
                      aciklama: cev('Profil ekranındaki Demo modu anahtarı: AÇIK iken öğrenci adları rastgele sahte isimlerle gösterilir. Sunum, ekran görüntüsü veya gösterimler için ideal — gerçek öğrenci adları sızmaz.', 'The Demo mode switch on the Profile screen: when it is ON, students appear under made-up names. Ideal for presentations and screenshots, because real names never show.'),
                      renk: Color(0xFFFB8C00),
                    ),
                    YardimBolumu(
                      ikon: Icons.assignment_late_rounded,
                      baslik: cev('Kontrol kalemleri', 'Checklist items'),
                      aciklama: cev('Branşına göre kontrol kalemleri tanımla (forma, kitap, boya, enstrüman…): günlük ✓/✗ ya da sezon boyu sayaç. ⋮ menüsünden "Kontrol Kalemleri" ile düzenle; hangi gün eksik getirildiğini "Öğrenci Geçmişi"nde gör. Sağlık notları ve rozetler öğrenci kartında.', 'Set up items for your subject (PE uniform, book, paint, instrument…): a daily ✓/✗ or a year-long counter. Edit them under "Checklist Items" in the ⋮ menu; see which days items were missing under "Student History". Health notes and badges are on the student card.'),
                      renk: Color(0xFF8E24AA),
                    ),
                  ],
                ),
              ),
              // Beş ikon dar ekranda başlıkla yarışıyordu; üçü taşır menüye
              // alındı. Yoklama ve Yardım en sık kullanılanlar, dışarıda kaldı.
              const SizedBox(width: 8),
              PopupMenuButton<String>(
                icon: const Icon(Icons.more_vert_rounded),
                tooltip: cev('Daha fazla', 'More'),
                onSelected: (secim) async {
                  switch (secim) {
                    case 'gecmis':
                      unawaited(_gecmisiAc(context));
                    case 'kalemler':
                      unawaited(_sinifAyariyla(context, () => unawaited(_kalemleriAc(context))));
                    case 'hizliEkle':
                      _hizliSinifEkleDialog();
                    case 'gecenYil':
                      unawaited(_gecenYildanEkle());
                    case 'renkler':
                      unawaited(_sinifAyariyla(context, _renkYonetimi));
                    case 'kaptanSifirla':
                      unawaited(_kaptanSirasiniSifirla());
                  }
                },
                itemBuilder: (_) => [
                  PopupMenuItem(
                    value: 'gecmis',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.event_note_rounded),
                      title: Text(cev('Öğrenci Geçmişi', 'Student History')),
                    ),
                  ),
                  PopupMenuItem(
                    value: 'kalemler',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.tune_rounded),
                      title: Text(cev('Kontrol Kalemleri', 'Checklist Items')),
                    ),
                  ),
                  PopupMenuItem(
                    value: 'hizliEkle',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.group_add_rounded),
                      title: Text(cev('Hızlı Öğrenci Ekle', 'Quick Add Students')),
                    ),
                  ),
                  PopupMenuItem(
                    value: 'gecenYil',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.history_rounded),
                      title: Text(cev('Geçen Yıldan Ekle', 'Add from Last Year')),
                    ),
                  ),
                  PopupMenuItem(
                    value: 'renkler',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.palette_outlined),
                      title: Text(cev('Takım Renkleri', 'Team Colors')),
                    ),
                  ),
                  PopupMenuItem(
                    value: 'kaptanSifirla',
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(Icons.star_outline_rounded),
                      title: Text(cev('Kaptan Sırasını Sıfırla', 'Reset Captain Rotation')),
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 12),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                children: [
                  // Maketteki süs daireleri (sağ üstte limon, sol altta beyaz),
                  // yavaşça süzülür.
                  Positioned.fill(
                    child: SusDaireleri(renkliZemin: true, daireler: [
                      SusDaire(const Offset(0.94, 0.08), 150,
                          _sinifRengi == const Color(0xFFFFD84D) ? Colors.white.withAlpha(110) : const Color(0xFFFFD84D).withAlpha(140),
                          genlik: 12),
                      SusDaire(const Offset(0.03, 0.96), 96, Colors.white.withAlpha(46)),
                      SusDaire(const Offset(0.86, 0.6), 18, Colors.white.withAlpha(90), genlik: 6),
                    ]),
                  ),
                  SafeArea(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(alcak && !widget.gomulu ? 72 : 20, alcak ? 4 : kToolbarHeight, 20, alcak ? 12 : 16),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.end,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Büyük yazıda "ZZ4 DEN…" oluyordu: sığmazsa küçülür.
                      // Yatayda düğmelerle aynı satırda: altlarına girmesin.
                      Padding(padding: EdgeInsets.only(right: alcak ? 204 : 0), child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: Alignment.centerLeft,
                        child: Text(
                        _sinifAd ?? '',
                        maxLines: 1,
                        style: const TextStyle(
                            fontFamily: AppTema.baslikFontu,
                            color: AppTema.ana,
                            fontSize: 44,
                            fontWeight: FontWeight.w700,
                            height: 1.05),
                      ))),
                      const SizedBox(height: 10),
                      // İstatistikler çıkartma çipler.
                      StreamBuilder<QuerySnapshot>(
                        stream: _ogrencilerAkisiBaslik,
                        initialData: _sonBaslik,
                        builder: (context, snapshot) {
                          if (snapshot.hasData) _sonBaslik = snapshot.data;
                          final total = snapshot.hasData ? snapshot.data!.docs.length : 0;
                          return StreamBuilder<QuerySnapshot>(
                            stream: _sonYoklamaAkisi,
                            initialData: _sonYoklama,
                            builder: (context, ySnap) {
                              if (ySnap.hasData) _sonYoklama = ySnap.data;
                              // Sayım ana sayfadaki halkayla aynı kaynaktan: bugünkü
                              // yoklama kaydı (kaydı olmayan öğrenci "geldi").
                              final bugunku = ySnap.data?.docs.where((d) => d.id == _bugunAnahtari()).firstOrNull;
                              final ozet = bugunku == null || !snapshot.hasData
                                  ? null
                                  : yoklamaOzeti(bugunku.data() as Map<String, dynamic>?, snapshot.data!.docs.map((d) => d.id));
                              // Wrap'ta ikinci çip alt satıra düşüp başlığın
                              // altında yarım kalıyordu (320 px / büyük yazı,
                              // denetim #4): tek satır, sığmazsa küçülür.
                              // Kayınca "2 yok" ekran dışında kalıyordu (#8).
                              final cipler = Row(
                                mainAxisSize: MainAxisSize.min,
                                spacing: 8,
                                children: [
                                  _baslikCipi(Icons.people_alt_rounded, cev("$total öğrenci", adet(total, 'student')), Colors.white, AppTema.ana),
                                  if (ozet != null) ...[
                                    _baslikCipi(Icons.check_rounded, cev("${ozet.gelen} geldi", "${ozet.gelen} present"), const Color(0xFF63C77A), AppTema.ana),
                                    _baslikCipi(Icons.close_rounded, cev("${ozet.toplam - ozet.gelen} yok", "${ozet.toplam - ozet.gelen} absent"), AppTema.ana, Colors.white),
                                  ] else
                                    _baslikCipi(Icons.fact_check_rounded, cev("Yoklama alınmadı", "No attendance yet"), Colors.white, AppTema.ana),
                                ],
                              );
                              // Başparmak üstteki simgeye zor ulaşıyor: çipler de
                              // yoklamayı açar (denetim #8).
                              return Semantics(
                                button: true,
                                hint: cev('Yoklamayı açar', 'Opens attendance'),
                                child: GestureDetector(
                                  behavior: HitTestBehavior.opaque,
                                  onTap: () => _yoklamayiAc(context),
                                  child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: cipler),
                                ),
                              );
                            },
                          );
                        },
                      ),
                    ],
                  ),
                ),
              ),
                ],
              ),
            ),
          ),
          ),
        ],
        body: Column(
          children: [
            // Aktif maç banner'ı
            // Maç bitince yeniden çizime kadar "devam ediyor" kalıyordu (denetim #3 O5).
            ListenableBuilder(
              listenable: MacDurumu(),
              builder: (_, _) => MacDurumu().aktif && MacDurumu().sinifId == widget.sinifId
                  ? _aktifMacBanner()
                  : const SizedBox.shrink(),
            ),
            if (_deneme)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
                child: Cikartma(
                  renk: const Color(0xFFFFD84D),
                  kenarRengi: AppTema.ana,
                  kayma: 3,
                  yaricap: 18,
                  dolgu: const EdgeInsets.fromLTRB(14, 10, 14, 12),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Padding(
                      padding: EdgeInsets.only(top: 2),
                      child: Icon(Icons.science_rounded, color: AppTema.ana, size: 22),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(DenemeSinifi.aciklama,
                          style: const TextStyle(color: AppTema.ana, fontSize: 14, fontWeight: FontWeight.w700, height: 1.35)),
                    ),
                  ]),
                ),
              ),
            // Arama çubuğu; geniş ekranda listeyle aynı genişlikte.
            Center(heightFactor: 1, child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
              child: Padding(
              padding: EdgeInsets.fromLTRB(16, alcak ? 8 : 12, 16, 4),
              child: TextField(
                controller: _aramaCtrl,
                onChanged: (val) => setState(() => _aramaMetni = kucult(val)),
                decoration: InputDecoration(
                  hintText: cev("Öğrenci ara...", "Search students..."),
                  prefixIcon: Icon(Icons.search_rounded, color: r.metinUcuncul),
                  suffixIcon: _aramaMetni.isEmpty
                      ? null
                      : IconButton(
                          icon: const Icon(Icons.close_rounded, size: 20),
                          tooltip: cev('Aramayı temizle', 'Clear search'),
                          onPressed: () {
                            _aramaCtrl.clear();
                            setState(() => _aramaMetni = '');
                          },
                        ),
                  contentPadding: const EdgeInsets.symmetric(vertical: 12),
                  isDense: true,
                ),
              ),
            ))),
            Expanded(child: _bulutListeInsaEt()),
          ],
        ),
      ),
      bottomNavigationBar: IgnorePointer(
        ignoring: _kartKapaniyor,
        child: Container(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
              decoration: BoxDecoration(
                color: r.sayfa,
                border: Border(top: BorderSide(color: r.cizgi, width: 1.5)),
              ),
              child: SafeArea(
                child: Center(heightFactor: 1, child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
                child: Row(
                  children: [
                    // Açılır menü yerine sayaç (Sabri: menüyü açıp seçmek
                    // sıkıcı): tek dokunuşla bir artır/azalt. Sınır aynı:
                    // 2 ile sınıfın forma rengi sayısı arası.
                    _takimSayaci(),
                    const SizedBox(width: 10),
                    Expanded(
                      child: SertGolgeli(
                        // 320 px'te sayacın yanında sığsın diye küçülebilir.
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                            minimumSize: const Size.fromHeight(54),
                          ),
                          onPressed: _takimKuruluyor ? null : _takimlariKur,
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            child: Row(mainAxisSize: MainAxisSize.min, children: [
                              Icon(Icons.auto_awesome_rounded),
                              SizedBox(width: 8),
                              Text(cev("Takım Kur", "Make Teams"), style: TextStyle(fontSize: 19)),
                            ]),
                          ),
                        ),
                      ),
                    ),
                  ],
                ))),
              ),
            ),
      ),
    );
  }

  /// Geçmiş yılların sınıflarından öğrenci seçip bu sınıfa aktarır.
  Future<void> _gecenYildanEkle() async {
    final eklenen = await Navigator.push<int>(context, MaterialPageRoute(
      builder: (_) => GecenYildanEkleEkrani(
        hedefSinifId: widget.sinifId,
        hedefSinifAd: _sinifAd ?? cev('Bu sınıf', 'This class'),
      ),
    ));
    if (eklenen == null || eklenen == 0 || !mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(cev("$eklenen öğrenci geçen yıldan eklendi.", "${adet(eklenen, 'student')} added from last year.")),
      backgroundColor: AppTema.basari,
    ));
  }

  int get _enCokTakim => formaRenkleri.length > 2 ? formaRenkleri.length : 2;

  Widget _takimSayaci() {
    final r = context.renk;
    final n = secilenTakimSayisi.clamp(2, _enCokTakim);
    Widget dugme(IconData ikon, String ipucu, bool etkin, int fark) => IconButton(
          tooltip: ipucu,
          onPressed: etkin ? () => setState(() => secilenTakimSayisi = n + fark) : null,
          icon: Icon(ikon, size: 24),
          style: IconButton.styleFrom(
            minimumSize: const Size(44, 44),
            backgroundColor: r.kart,
            foregroundColor: r.metin,
            disabledBackgroundColor: r.kart,
            // 1,3:1'di, düğme yok sanılıyordu (denetim #8).
            disabledForegroundColor: r.ikonPasif,
            side: BorderSide(color: etkin ? r.kenar : r.cizgi, width: 2.5),
          ),
        );
    return Row(mainAxisSize: MainAxisSize.min, children: [
      dugme(Icons.remove_rounded, cev('Takım sayısını azalt', 'Fewer teams'), n > 2, -1),
      Semantics(
        liveRegion: true,
        label: cev('$n takım', '$n teams'),
        excludeSemantics: true,
        child: SizedBox(
          width: 58,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text('$n',
                textScaler: TextScaler.noScaling,
                style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 26, fontWeight: FontWeight.w700, color: r.metin, height: 1)),
            Text(cev('takım', 'teams'),
                textScaler: TextScaler.noScaling,
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: r.metinIkincil)),
          ]),
        ),
      ),
      dugme(Icons.add_rounded, cev('Takım sayısını artır', 'More teams'), n < _enCokTakim, 1),
    ]);
  }

  Widget _baslikCipi(IconData ikon, String metin, Color zemin, Color yazi) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: zemin,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppTema.ana, width: 2.5),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(ikon, size: 17, color: yazi),
        const SizedBox(width: 5),
        Text(metin, style: TextStyle(color: yazi, fontSize: 15, fontWeight: FontWeight.w800)),
      ]),
    );
  }

  Widget _aktifMacBanner() {
    return GestureDetector(
      onTap: () {
        Navigator.push<String>(context, MaterialPageRoute(
          builder: (_) => SkorEkrani(takimlar: MacDurumu().takimlar!),
        )).then((sonuc) {
          if (sonuc != 'geridon') MacDurumu().macBitir();
          if (sonuc == 'bitir') unawaited(PuanServisi.etkinlikBitti());
          setState(() {});
        });
      },
      // Sınıflarım'daki bantla aynı sarı bilet (eskiden ayrı, lacivert
      // bir tasarımdı — denetim #3).
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
        child: Cikartma(
          renk: const Color(0xFFFFD84D),
          kenarRengi: AppTema.ana,
          yaricap: 18,
          dolgu: const EdgeInsets.fromLTRB(14, 8, 8, 8),
          child: Row(
            children: [
              const Icon(Icons.timer_rounded, color: AppTema.ana, size: 24),
              const SizedBox(width: 10),
              Expanded(
                child: Text(cev("Etkinlik sürüyor", "Activity in progress"),
                    style: TextStyle(fontFamily: AppTema.baslikFontu, color: AppTema.ana, fontWeight: FontWeight.w600, fontSize: 18)),
              ),
              Container(
                constraints: const BoxConstraints(minHeight: 44),
                padding: const EdgeInsets.symmetric(horizontal: 16),
                alignment: Alignment.center,
                decoration: const ShapeDecoration(
                  color: Colors.white,
                  shape: StadiumBorder(side: BorderSide(color: AppTema.ana, width: 2)),
                ),
                child: Text(cev("Devam Et", "Resume"), style: TextStyle(color: AppTema.ana, fontWeight: FontWeight.w800, fontSize: 15)),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _bulutListeInsaEt() {
    return StreamBuilder<QuerySnapshot>(
      stream: _ogrencilerAkisiListe,
      initialData: _sonListe,
      builder: (context, snapshot) {
        if (snapshot.hasData) _sonListe = snapshot.data;
        if (snapshot.hasError && !snapshot.hasData) {
          return Center(child: Padding(
            padding: const EdgeInsets.all(32),
            child: Text(FirestoreService.hataMesaji(snapshot.error!), textAlign: TextAlign.center,
                style: TextStyle(color: context.renk.metinIkincil)),
          ));
        }
        if (!snapshot.hasData) return Center(child: CircularProgressIndicator(color: context.renk.vurgu));
        List<Ogrenci> liste = snapshot.data!.docs
            .map((d) => Ogrenci.fromMap(d.id, d.data() as Map<String, dynamic>))
            .toList();
        if (liste.isEmpty) {
          return Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.person_add_alt_1_rounded, size: 80, color: context.renk.bosDurumIkonu),
                const SizedBox(height: 16),
                Text(cev("Henüz öğrenci yok", "No students yet"), style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: context.renk.metinIkincil)),
                const SizedBox(height: 8),
                Text(cev("Sağ üstteki ⋮ menüsünden \"Hızlı Öğrenci Ekle\" ile başla", "Start with \"Quick Add Students\" in the ⋮ menu at the top right"),
                    textAlign: TextAlign.center, style: TextStyle(color: context.renk.metinUcuncul)),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: _gecenYildanEkle,
                  icon: const Icon(Icons.history_rounded),
                  label: Text(cev("Geçen Yıldan Ekle", "Add from Last Year")),
                ),
              ],
            ),
          );
        }
        // Alfabetik sıralama
        liste.sort((a, b) => trKarsilastir(a.gorunenAd, b.gorunenAd));
        // Eşleştirme seçicisi arama filtresinden etkilenmemeli — sınıfın
        // tamamı adayları olarak kalsın.
        final tumOgrenciler = List<Ogrenci>.from(liste);
        // Öğrenci aramasından gelindiyse kartı bir kez, ilk veride aç.
        if (!_otomatikKartAcildi && widget.acilacakOgrenciId != null) {
          _otomatikKartAcildi = true;
          final hedef = tumOgrenciler.where((o) => o.id == widget.acilacakOgrenciId).firstOrNull;
          if (hedef != null) {
            // Kalemler yüklenmeden açılınca kart "kontrol kalemi yok"
            // gösteriyordu (denetim #3 O6).
            unawaited(Future.wait([
              _sinifBilgisiHazir,
              _yoklamaHazir.future.timeout(const Duration(seconds: 3), onTimeout: () {}),
            ]).then((_) {
              if (mounted) _ogrenciKartiAc(hedef, tumOgrenciler);
            }));
          }
        }
        // Arama filtresi — ekranda görünen ada göre. Demo modunda gerçek ada
        // göre aramak, kullanıcının gördüğü isimle sonuç bulamamasına yol açar.
        if (_aramaMetni.isNotEmpty) {
          liste = liste
              .where((o) => kucult(o.gorunenAd).contains(_aramaMetni))
              .toList();
          // Sonuç yokken ekran bomboş kalıyordu (denetim #6 sınıf #16).
          if (liste.isEmpty) {
            return Center(
              child: Text(cev('Bu isimde öğrenci yok.', 'No student with that name.'),
                  style: TextStyle(fontWeight: FontWeight.w700, color: context.renk.metinIkincil)),
            );
          }
        }
        return _listeInsaEt(liste, tumOgrenciler);
      },
    );
  }

  Widget _listeInsaEt(List<Ogrenci> liste, List<Ogrenci> tumOgrenciler) {
    // 1440 px'te satırlar 1900 px uzunluğa yayılıyordu: solda isim, sağ uçta
    // tek bir onay ikonu, arada kocaman boşluk. Center DEĞİL Align — bkz.
    // profil_ekrani.dart'taki iPad kaydırma notu.
    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
        child: _liste(liste, tumOgrenciler),
      ),
    );
  }

  List<Ogrenci> _tumOgrenciler = const [];
  Map<String, Color> _renkler = const {};

  Widget _liste(List<Ogrenci> liste, List<Ogrenci> tumOgrenciler) {
    _tumOgrenciler = tumOgrenciler;
    // tumOgrenciler görünen ada göre alfabetik; renkler bu sırayla.
    _renkler = AppTema.ogrenciRenkHaritasi(tumOgrenciler.map((o) => o.id));
    return ListView.builder(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 100),
      itemCount: liste.length,
      itemBuilder: (context, i) {
        final o = liste[i];
        final r = context.renk;
        return Padding(
          padding: const EdgeInsets.only(bottom: 6),
          child: Dismissible(
            key: Key(o.id),
            direction: DismissDirection.startToEnd,
            confirmDismiss: (_) async {
              _yokIsaretle(o, !_burada(o));
              return false; // Kartı silme, sadece toggle
            },
            background: Container(
              alignment: Alignment.centerLeft,
              padding: const EdgeInsets.only(left: 24),
              margin: const EdgeInsets.only(right: 3, bottom: 3),
              decoration: BoxDecoration(
                color: _burada(o)
                    ? (r.yokZemin)
                    : (r.geldiZemin),
                borderRadius: BorderRadius.circular(18),
              ),
              child: Row(
                children: [
                  // green.shade700, green.shade100 zemin üzerinde 3,1:1
                  // veriyordu; AppTema.basari (green900) 5,9:1.
                  Icon(_burada(o) ? Icons.cancel_rounded : Icons.check_circle_rounded,
                      color: _burada(o) ? (r.yokMetin) : r.basari),
                  const SizedBox(width: 8),
                  Text(_burada(o) ? cev("Yok yaz", "Mark absent") : cev("Geldi", "Mark present"),
                      style: TextStyle(fontWeight: FontWeight.w700, color: _burada(o) ? (r.yokMetin) : r.basari)),
                ],
              ),
            ),
            child: Cikartma(
              yaricap: 18,
              kayma: 3,
              kenarKalinligi: 2,
              onTap: () => _ogrenciKartiAc(o, tumOgrenciler),
              // Hızlı not (Sabri'nin isteği, 2026-08-28) satırdaki simge
              // yerine basılı tutunca; içerik listede hiç görünmez.
              onLongPress: () => _notHizliDuzenle(o),
                // Alt satırı/çıkartması olmayan öğrencide satır kısalıyor,
                // yuvarlak kartın kenarına değiyordu (Sabri): hepsi aynı
                // asgari yükseklikte, içerik ortada.
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: 62),
                  child: Row(
                  children: [
                    // Cinsiyet şeridi yerine baş harfli renkli yuvarlak (renk
                    // öğrenciye sabit); cinsiyet adın yanındaki simgede.
                    Padding(
                      padding: const EdgeInsets.only(left: 10),
                      child: Semantics(
                        label: o.isMale ? cev('Erkek öğrenci', 'Boy') : cev('Kız öğrenci', 'Girl'),
                        child: Container(
                          width: 42,
                          height: 42,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: !_burada(o) ? const Color(0xFFE6E2DA) : AppTema.ogrenciRengi(o.id, _renkler),
                            shape: BoxShape.circle,
                            border: Border.all(color: r.kenar, width: 2),
                          ),
                          child: Text(
                            basHarfler(o.gorunenAd),
                            textScaler: TextScaler.noScaling,
                            style: const TextStyle(
                                fontFamily: AppTema.baslikFontu, fontSize: 16, fontWeight: FontWeight.w600, color: AppTema.ana),
                          ),
                        ),
                      ),
                    ),
                    Expanded(child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                                  children: [
                                CinsiyetSimgesi(o.isMale, boyut: 16),
                                const SizedBox(width: 3),
                                Flexible(
                                  child: Text(o.gorunenAd,
                                      maxLines: 2, overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontWeight: FontWeight.w800, fontSize: 16,
                                        color: _burada(o) ? r.metin : r.metinUcuncul,
                                      )),
                                ),
                              ],
                            ),
                            // Maketteki kısa bilgi satırı: element, eksikler,
                            // sarı kart, not var. Puan yazmaz (Sabri: kartta
                            // görürüm); notun İÇERİĞİ hiçbir zaman listede yok.
                            if (_bilgiSatiri(o).isNotEmpty)
                              Padding(
                                padding: const EdgeInsets.only(top: 1),
                                child: Text(_bilgiSatiri(o),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(color: r.metinIkincil, fontSize: 13.5, fontWeight: FontWeight.w700)),
                              ),
                          ],
                        ),
                      ),
                      _rozetGrubu(o),
                    ],
                  ),
                )),
                  ],
                ),
                ),
            ),
          ),
        );
      },
    );
  }

  /// "Su · eşli · not var" gibi kısa bilgi.
  String _bilgiSatiri(Ogrenci o) {
    if (!_burada(o)) return cev('bugün gelmedi', 'absent today');
    // Kalem eksikleri yazıyla değil sağdaki çıkartmalarla (Sabri).
    final parcalar = <String>[
      ?ElementSistemi.etiket(o.element),
      if (o.eslesenIdler.isNotEmpty) cev('eşli', 'paired'),
      if (o.not.isNotEmpty) cev('not var', 'has a note'),
    ];
    return parcalar.join(' · ');
  }

  /// Sağdaki çıkartmalar: kare içinde kare yok (Sabri, 2026-10-04) —
  /// sarı kart eğik sarı etiket, rozet mor yıldız, sağlık kırmızı çanta,
  /// Yok mürekkep etiket; en sonda hızlı not.
  Widget _rozetGrubu(Ogrenci o) {
    final r = context.renk;
    final cikartmalar = <Widget>[
      if (!_burada(o))
        Transform.rotate(
          angle: -0.07,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: ShapeDecoration(color: r.murekkepDolgu, shape: const StadiumBorder()),
            child: Text(cev("Yok", "Absent"), style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 15, color: r.murekkepUstu, fontWeight: FontWeight.w600)),
          ),
        ),
      for (final k in _kontrolKalemleri)
        if (o.kalemDeger(k.id) > 0 && k.id == 'sari_kart')
          Transform.rotate(
            angle: 0.1,
            child: Container(
              constraints: const BoxConstraints(minWidth: 28),
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                // İkinci sarı kart kırmızı (eski davranış).
                color: o.kalemDeger(k.id) >= 2 ? const Color(0xFFFF6B57) : const Color(0xFFFFD84D),
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: AppTema.ana, width: 2),
              ),
              child: Text('${o.kalemDeger(k.id)}',
                  style: const TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 15, fontWeight: FontWeight.w700, color: AppTema.ana)),
            ),
          )
        else if (kalemToplami(o, k, _bugunEksik(o)) > 0)
          // Kıyafet/ayakkabı eksik ve diğer sayaçlar: çerçevesiz renkli
          // çıkartma, 2+ ise köşede sayı. Bugünkü yoklamadaki eksik dahil.
          KalemCikartmasi(k.ikon, sayi: kalemToplami(o, k, _bugunEksik(o))),
      if (o.saglikDurumu != 0) const KalemCikartmasi('saglik'),
      if (o.not.isNotEmpty) const NotCikartmasi(),
      if (o.rozetler.isNotEmpty)
        Container(
          width: 30, height: 30,
          alignment: Alignment.center,
          // Mor üstünde beyaz sayı 3,6:1'di (Gemini Y5); lila + mürekkep 7:1.
          decoration: const ShapeDecoration(
            color: Color(0xFFB794F6),
            shape: CircleBorder(side: BorderSide(color: AppTema.ana, width: 2)),
          ),
          child: o.rozetler.length > 1
              ? Text('${o.rozetler.length}',
                  style: const TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 14, fontWeight: FontWeight.w700, color: AppTema.ana))
              : const Icon(Icons.star_rounded, color: AppTema.ana, size: 18),
        ),
    ];
    final etiket = [
      if (!_burada(o)) cev('yok', 'absent'),
      for (final k in _kontrolKalemleri)
        if (kalemToplami(o, k, _bugunEksik(o)) > 0)
          '${k.ad} ${kalemToplami(o, k, _bugunEksik(o))}',
      if (o.saglikDurumu != 0) cev('sağlık notu', 'health note'),
      if (o.not.isNotEmpty) cev('not var', 'has a note'),
      if (o.rozetler.isNotEmpty) cev('${o.rozetler.length} rozet', adet(o.rozetler.length, 'badge')),
    ].join(', ');
    return Row(mainAxisSize: MainAxisSize.min, children: [
      if (cikartmalar.isNotEmpty)
        Semantics(
          button: true,
          label: cev('İşaretler: $etiket', 'Status: $etiket'),
          excludeSemantics: true,
          child: GestureDetector(
            onTap: () => _ogrenciKartiAc(o, _tumOgrenciler),
            behavior: HitTestBehavior.opaque,
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                for (final c in cikartmalar) Padding(padding: const EdgeInsets.only(left: 6), child: c),
              ]),
            ),
          ),
        ),
    ]);
  }


  Color _kalemRengi(KontrolKalemi k) {
    if (k.tip == KalemTipi.sayac) return Colors.amber.shade700;
    final palet = [Colors.deepOrange, Colors.purple, Colors.teal, Colors.indigo, Colors.pink.shade400, Colors.green];
    return palet[k.id.hashCode.abs() % palet.length];
  }

  Widget _artieksi(String ikonAnahtari, Color renk, String label, int val, Function(int) onEdit, {String? altYazi}) {
    // Kare içinde kare yok (Sabri): simge doğrudan, − kart renginde / + sarı
    // yuvarlak çıkartma; etiket esnek (320 px + büyük yazıda taşıyordu).
    final bilgi = Row(children: [
      // Listedeki çıkartmaların aynısı (Sabri: üçü siyah, sağlık kırmızıydı).
      SizedBox(width: 30, child: Center(child: KalemCikartmasi(ikonAnahtari, boyut: 28))),
      const SizedBox(width: 10),
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
          if (altYazi != null)
            Text(altYazi,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: context.renk.metinIkincil)),
        ]),
      ),
    ]);
    final sayac = Row(mainAxisSize: MainAxisSize.min, children: [
      _kartSayacDugmesi(Icons.remove_rounded, cev('$label azalt', 'Decrease $label'), () => onEdit(-1), false),
      SizedBox(
        width: 38,
        child: Text("$val",
            textAlign: TextAlign.center,
            style: const TextStyle(fontFamily: AppTema.baslikFontu, fontWeight: FontWeight.w700, fontSize: 20)),
      ),
      _kartSayacDugmesi(Icons.add_rounded, cev('$label artır', 'Increase $label'), () => onEdit(1), true),
    ]);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      // Yan yana sığmayınca "Ayakka/bı (ek…" diye bölünüyordu (denetim #8).
      child: _darKart(context)
          ? Column(crossAxisAlignment: CrossAxisAlignment.end, children: [bilgi, const SizedBox(height: 4), sayac])
          : Row(children: [Expanded(child: bilgi), sayac]),
    );
  }

  /// Öğrenci kartı yan yana düzene sığmaz: dar ekran ve büyük yazı.
  static bool _darKart(BuildContext context) =>
      MediaQuery.sizeOf(context).width / (MediaQuery.textScalerOf(context).scale(10) / 10) < 290;

  Widget _kartSayacDugmesi(IconData ikon, String ipucu, VoidCallback onTap, bool arti) {
    final r = context.renk;
    final sekil = CircleBorder(side: BorderSide(color: r.kenar, width: 2));
    return Material(
      color: arti ? const Color(0xFFFFD84D) : r.kart,
      shape: sekil,
      child: InkWell(
        customBorder: sekil,
        onTap: onTap,
        child: Tooltip(
          message: ipucu,
          child: SizedBox(width: 44, height: 44, child: Icon(ikon, size: 22, color: arti ? AppTema.ana : r.metin)),
        ),
      ),
    );
  }

  Widget _saglikSatiri(Ogrenci o, StateSetter setDialogState, KartSaglikIzi iz) {
    final r = context.renk;
    // Geçmiş düğmesi 30 px'ti (denetim #3): satırın sol kısmı 44 px hedef.
    final bilgi = InkWell(
            borderRadius: BorderRadius.circular(12),
            onTap: o.saglikNotlari.isEmpty ? null : () => _saglikGecmisiDialog(o, iz, setDialogState),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Row(children: [
                const SizedBox(width: 30, child: Center(child: KalemCikartmasi('saglik', boyut: 28))),
                const SizedBox(width: 10),
                Flexible(child: Text(cev("Sağlık", "Health"), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700))),
                if (o.saglikNotlari.isNotEmpty) ...[
                  const SizedBox(width: 6),
                  Icon(Icons.history_rounded, size: 18, color: r.metinIkincil),
                ],
              ]),
            ),
          );
    final sayac = Row(mainAxisSize: MainAxisSize.min, children: [
        // Sayaç notlardan ayrı düşürülemez (denetim #5 2-O7): "−" geçmişi açar,
        // sayaç silinen notla birlikte iner. Not sayısından fazla kalmış
        // (eski hatadan) sayaç ise 0'a kadar doğrudan düşer.
        _kartSayacDugmesi(Icons.remove_rounded, cev('Sağlık notunu sil', 'Delete health note'),
            () {
              if (KartSaglikIzi.yetimSayac(o)) {
                setDialogState(() => iz.yetimSayaciDusur(o));
              } else if (o.saglikNotlari.isNotEmpty) {
                _saglikGecmisiDialog(o, iz, setDialogState);
              }
            }, false),
        SizedBox(
          width: 38,
          child: Text("${o.saglikDurumu}",
              textAlign: TextAlign.center,
              style: const TextStyle(fontFamily: AppTema.baslikFontu, fontWeight: FontWeight.w700, fontSize: 20)),
        ),
        _kartSayacDugmesi(Icons.add_rounded, cev('Sağlık notu ekle', 'Add health note'), () {
          // Sunucu 50'den fazlasında kartın tüm kaydını reddeder (firestore.rules
          // listeSiniri); eklemeden önce söylenir (denetim #5 1-O3).
          if (KartSaglikIzi.dolu(o)) {
            _hataGoster(cev('En fazla ${Ogrenci.saglikNotuMaxAdet} sağlık notu tutuluyor. Yenisini eklemek için geçmişten eski bir notu sil.', 'You can keep up to ${Ogrenci.saglikNotuMaxAdet} health notes. Delete an old one from the history to add a new one.'));
            return;
          }
          _saglikNotuEkleDialog(o, setDialogState, iz);
        }, true),
      ]);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: _darKart(context)
          ? Column(crossAxisAlignment: CrossAxisAlignment.end, children: [bilgi, const SizedBox(height: 4), sayac])
          : Row(children: [Expanded(child: bilgi), sayac]),
    );
  }

  void _saglikNotuEkleDialog(Ogrenci o, StateSetter setDialogState, KartSaglikIzi iz) {
    final notCtrl = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          OzelSimgeWidget(OzelSimge.saglik, color: ctx.renk.vurgu, size: 22),
          const SizedBox(width: 8),
          Text(cev("Sağlık Notu", "Health Note"), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        ]),
        content: TextField(
          controller: notCtrl,
          autofocus: true,
          textCapitalization: TextCapitalization.sentences,
          maxLength: GirdiSiniri.saglikNotu,
          buildCounter: gizliSayac,
          decoration: InputDecoration(
            hintText: cev("Örn: derse katılamaz, dikkat edilmeli...", "E.g. can't join class, needs extra care..."),
            helperText: cev("Teşhis/hastalık adı yazma — yalnızca derste ne yapman gerektiğini not al.", "Don't enter a diagnosis or medical condition. Just note what you need to do in class."),
            helperMaxLines: 2,
            helperStyle: const TextStyle(fontSize: 12),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          ),
          maxLines: 2,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("İptal", "Cancel")),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              // Sabit teal koyu temada 3,6:1'di (Gemini Y5); tema vurgusu.
              backgroundColor: ctx.renk.vurgu,
              foregroundColor: ctx.renk.vurguMetin,
            ),
            onPressed: () {
              // Boş not kabul ediliyordu (denetim #6 sınıf #17).
              if (notCtrl.text.trim().isEmpty) return;
              final now = DateTime.now();
              final tarih = "${now.day.toString().padLeft(2, '0')}.${now.month.toString().padLeft(2, '0')}.${now.year}";
              setDialogState(() => iz.ekle(o, {'tarih': tarih, 'not': notCtrl.text.trim()}));
              Navigator.pop(ctx);
            },
            child: Text(cev("Ekle", "Add"), style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  void _saglikGecmisiDialog(Ogrenci o, KartSaglikIzi iz, StateSetter kartSetState) {
    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(builder: (ctx, setD) => AlertDialog(
        title: Row(children: [
          Icon(Icons.history_rounded, color: ctx.renk.vurgu, size: 22),
          const SizedBox(width: 8),
          Flexible(child: Text(cev("${o.gorunenAd} - Sağlık Geçmişi", "${o.gorunenAd} - Health History"), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
        ]),
        content: SizedBox(
          width: double.maxFinite,
          child: ListView.separated(
            shrinkWrap: true,
            itemCount: o.saglikNotlari.length,
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (_, i) {
              final kayit = o.saglikNotlari[o.saglikNotlari.length - 1 - i];
              return ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                leading: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(color: ctx.renk.vurguZemin, borderRadius: BorderRadius.circular(8)),
                  child: Text(kayit['tarih'] ?? '', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: ctx.renk.vurgu)),
                ),
                title: Text(DemoModu.aktif ? cev('Demo modunda gizli', 'Hidden in demo mode') : (kayit['not'] ?? '-'), style: const TextStyle(fontSize: 14)),
                // Sağlık notu hiçbir yerden silinemiyordu (denetim #4 O2).
                trailing: IconButton(
                  icon: Icon(Icons.delete_outline_rounded, color: ctx.renk.tehlike, size: 20),
                  tooltip: cev('Notu sil', 'Delete note'),
                  onPressed: () {
                    final sonuc = iz.sil(o, kayit);
                    setD(() {});
                    // Kart ekranındaki sayaç da güncellensin.
                    try { kartSetState(() {}); } catch (_) {}
                    // Bu oturumda eklenip kaydedilmemiş not sunucuda yok.
                    if (sonuc.sunucudan) {
                      unawaited(_db.saglikNotuSil(widget.sinifId, o.id, kayit, sayaciAzalt: sonuc.sayaciAzalt)
                          .catchError((_) => _hataGoster(cev('Not silinemedi.', "Couldn't delete the note."))));
                    }
                    if (o.saglikNotlari.isEmpty) Navigator.pop(ctx);
                  },
                ),
              );
            },
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("Kapat", "Close")),
          ),
        ],
      )),
    );
  }

  void _rozetVerDialog(Ogrenci o, StateSetter parentSetState) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          const Icon(Icons.emoji_events_rounded, color: Colors.amber, size: 22),
          const SizedBox(width: 8),
          Flexible(child: Text(cev("${o.gorunenAd} - Rozet Ver", '${o.gorunenAd} - Give a Badge'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
        ]),
        // Yatay telefonda rozet listesi taşıyordu (Gemini orta #2).
        content: SingleChildScrollView(
          child: SizedBox(
          width: double.maxFinite,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            if (o.rozetler.isNotEmpty) ...[
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(color: ctx.renk.uyariZemin, borderRadius: BorderRadius.circular(10)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(cev("Mevcut Rozetler:", "Current Badges:"), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: ctx.renk.uyari)),
                    const SizedBox(height: 4),
                    Wrap(
                      spacing: 4, runSpacing: 4,
                      children: o.rozetler.reversed.map((r) {
                        final tanim = Ogrenci.rozetTanimlari[r['rozet']] ?? r['rozet'];
                        // Sıkıştırılmış çipte silme hedefi ~28 px'ti (Gemini Y7).
                        return Chip(
                          label: Text("$tanim  ${r['tarih']}", style: const TextStyle(fontSize: 12)),
                          deleteIcon: Icon(Icons.close_rounded, size: 16, color: ctx.renk.tehlike),
                          onDeleted: () {
                            Navigator.pop(ctx);
                            _rozetSilOnay(o, r, parentSetState);
                          },
                        );
                      }).toList(),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
            ...Ogrenci.rozetTanimlari.entries.map((e) {
              return Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: InkWell(
                  borderRadius: BorderRadius.circular(10),
                  onTap: () {
                    // firestore.rules listeSiniri: 50'den fazlasını sunucu
                    // reddeder, çip görünüp kalıyordu (denetim #5 1-O3).
                    if (o.rozetler.length >= Ogrenci.rozetMaxAdet) {
                      Navigator.pop(ctx);
                      _hataGoster(cev('En fazla ${Ogrenci.rozetMaxAdet} rozet tutuluyor. Yenisini vermek için eski bir rozeti sil.', 'You can keep up to ${Ogrenci.rozetMaxAdet} badges. Delete an old one to give a new one.'));
                      return;
                    }
                    final now = DateTime.now();
                    final tarih = "${now.day.toString().padLeft(2, '0')}.${now.month.toString().padLeft(2, '0')}.${now.year}";
                    final rozet = {'rozet': e.key, 'tarih': tarih};
                    o.rozetler.add(rozet);
                    unawaited(_db.rozetEkle(widget.sinifId, o.id, rozet).catchError((_) {
                      // Yazım olmadıysa çip de kalmasın.
                      o.rozetler.remove(rozet);
                      try { parentSetState(() {}); } catch (_) {}
                      _hataGoster(cev('Rozet kaydedilemedi. Bağlantını kontrol edip tekrar dene.', "Couldn't save the badge. Check your connection and try again."));
                    }));
                    parentSetState(() {});
                    Navigator.pop(ctx);
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    decoration: BoxDecoration(
                      color: ctx.renk.yuzeyGri,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: ctx.renk.cizgiAcik),
                    ),
                    child: Row(children: [
                      Text(e.value, style: const TextStyle(fontSize: 14)),
                    ]),
                  ),
                ),
              );
            }),
          ]),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("Kapat", "Close")),
          ),
        ],
      ),
    );
  }

  void _rozetSilOnay(Ogrenci o, Map<String, dynamic> rozet, StateSetter parentSetState) {
    final tanim = Ogrenci.rozetTanimlari[rozet['rozet']] ?? rozet['rozet'];
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev("Rozet Sil", "Delete Badge")),
        content: Text(cev("$tanim rozetini silmek istediğine emin misin?", "Delete the \"$tanim\" badge?")),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(cev("İptal", "Cancel")),
          ),
          ElevatedButton(
            // Colors.red beyaz yazıyla 3,68:1'di (denetim #6 görsel #12).
            style: ElevatedButton.styleFrom(backgroundColor: context.renk.silDolgu, foregroundColor: Colors.white),
            onPressed: () {
              final yer = o.rozetler.indexOf(rozet);
              o.rozetler.remove(rozet);
              // Hata sessizce yutuluyordu (denetim #8): geri koy ve söyle.
              unawaited(_db.rozetSil(widget.sinifId, o.id, rozet).catchError((Object e) {
                o.rozetler.insert(yer.clamp(0, o.rozetler.length), rozet);
                if (!mounted) return;
                setState(() {});
                _hataGoster(cev('Rozet silinemedi. ${FirestoreService.hataMesaji(e)}', "Couldn't delete the badge. ${FirestoreService.hataMesaji(e)}"));
              }));
              parentSetState(() {});
              Navigator.pop(ctx);
            },
            child: Text(cev("Sil", "Delete")),
          ),
        ],
      ),
    );
  }

  // Tam "Öğrenci Düzenle" penceresini açmadan hızlıca not eklemek/düzenlemek
  // için (2026-08-28) — sınıf listesindeki not satırından tetiklenir.
  void _notHizliDuzenle(Ogrenci o) {
    if (DemoModu.aktif) {
      ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(cev('Demo modunda notlar gizli.', 'Notes are hidden in demo mode.'))));
      return;
    }
    final nC = TextEditingController(text: o.not);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Row(children: [
          const Icon(Icons.sticky_note_2_rounded, color: Colors.amber, size: 22),
          const SizedBox(width: 8),
          Flexible(child: Text(o.gorunenAd, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16))),
        ]),
        // minLines=maxLines: sabit yükseklikte kutu — yoksa 1 satırdan
        // başlayıp yazdıkça büyüyor, pencere her tuşta yeniden boyutlanıp
        // titriyordu (Sabri'nin isteği, 2026-08-28).
        content: SizedBox(
          width: 320,
          child: TextField(
            controller: nC,
            maxLength: GirdiSiniri.ogrenciNotu,
            buildCounter: gizliSayac,
            autofocus: true,
            minLines: 3,
            maxLines: 3,
            decoration: InputDecoration(
              labelText: cev("Özel Not", "Private Note"),
              floatingLabelBehavior: FloatingLabelBehavior.always,
            ),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: Text(cev("İptal", "Cancel"))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: ctx.renk.vurgu, foregroundColor: ctx.renk.vurguMetin,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            ),
            onPressed: () {
              o.not = nC.text;
              // Tüm dokümanı mutlak yazıyordu; başka cihazın sayaç/rozet
              // değişikliğini eziyordu (denetim #3 Y1). Yalnız not.
              unawaited(_db
                  .ogrenciAlanlariniGuncelle(widget.sinifId, o.id, {'not': o.not})
                  .catchError((_) => _hataGoster(cev('Not kaydedilemedi.', "Couldn't save the note."))));
              Navigator.pop(ctx);
            },
            child: Text(cev("Kaydet", "Save"), style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    ).then((_) => nC.dispose());
  }


  /// Bir öğrencinin her şeyi tek yerde: kontrol kalemleri, not, rozetler,
  /// takım kurma ayarları (ifade + eşleşme) ve kimlik bilgileri.
  /// Eskiden satır → "Öğrenci Düzenle", sağdaki rozet alanı → kalem
  /// penceresi, "Not ekle" → hızlı not olmak üzere üç ayrı pencere vardı;
  /// hangisine dokunulacağı ekrandan anlaşılmıyordu (2026-09-05, Sabri
  /// "yapalım, beğenmezsem geri döneriz" dedi).
  ///
  /// Kaydetme modeli: tek Kaydet. Sayaçlar FARK olarak işlemle yazılır (iki
  /// cihaz aynı anda sarı kart verince ikisi de sayılsın), diğer alanlar
  /// sayaçlara dokunmadan güncellenir. İptal/dışarı tıklama bellekteki
  /// nesneyi açılıştaki hâline döndürür. Rozetler istisna: verildiği anda
  /// yazılır (eski davranış korunuyor).
  void _ogrenciKartiAc(Ogrenci o, List<Ogrenci> tumOgrenciler) {
    // Demo modunda kart gerçek adı ve notu göstermemeli (denetim #3): alanlar
    // sahte adla/boş açılır, salt okunur kalır ve kaydedilmez.
    final demo = DemoModu.aktif;
    final adC = TextEditingController(text: demo ? o.gorunenAd : o.ad);
    final pC = TextEditingController(text: o.puan.toString());
    final nC = TextEditingController(text: demo ? '' : o.not);
    final dokunulanEslerinIdleri = <String>{};

    // Açılış anının kopyası — iptalde geri almak için.
    final ilkIsMale = o.isMale;
    final ilkElement = o.element;
    final saglikIzi = KartSaglikIzi(o);
    final kalemIzi = KartKalemIzi(_bugunEksik(o));
    // Kart gece yarısını geçerse işaret yine açıldığı günün yoklamasından silinir.
    final yoklamaGunu = _bugunAnahtari();
    final ilkSayaclar = Map<String, int>.from(o.kalemSayaclari);
    final ilkEsler = List<String>.from(o.eslesenIdler);
    final ilkPartnerEsleri = {
      for (final p in tumOgrenciler) p.id: List<String>.from(p.eslesenIdler),
    };
    final ilkAdMetni = adC.text, ilkPuanMetni = pC.text, ilkNotMetni = nC.text;
    // Dışarı dokununca / geri hareketiyle kart uyarısız kapanıyor, eklenmiş
    // sağlık notu dahil her şey geri alınıyordu (denetim #6 sınıf #3).
    bool kirli() =>
        adC.text != ilkAdMetni ||
        pC.text != ilkPuanMetni ||
        nC.text != ilkNotMetni ||
        o.isMale != ilkIsMale ||
        o.element != ilkElement ||
        saglikIzi.eklenen.isNotEmpty ||
        o.saglikDurumu != saglikIzi.ilkSayac ||
        !mapEquals(o.kalemSayaclari, ilkSayaclar) ||
        kalemIzi.degisti ||
        !listEquals(o.eslesenIdler, ilkEsler);
    void geriAl() {
      o.isMale = ilkIsMale;
      o.element = ilkElement;
      saglikIzi.geriAl(o);
      o.kalemSayaclari
        ..clear()
        ..addAll(ilkSayaclar);
      o.eslesenIdler
        ..clear()
        ..addAll(ilkEsler);
      for (final p in tumOgrenciler) {
        final eski = ilkPartnerEsleri[p.id];
        if (eski != null) {
          p.eslesenIdler
            ..clear()
            ..addAll(eski);
        }
      }
    }

    final ilkAd = o.ad, ilkPuan = o.puan, ilkNot = o.not;

    void kaydet(BuildContext sheetCtx) {
      final yeniAd = adC.text.trim();
      if (!demo && yeniAd.isNotEmpty) o.ad = yeniAd;
      // Boş kutu puanı sessizce 100'e döndürüyordu (denetim #6 sınıf #17).
      o.puan = (int.tryParse(pC.text) ?? o.puan).clamp(0, 9999);
      if (!demo) o.not = nC.text;
      // Yalnız DEĞİŞEN alanlar (denetim #3 Y1): açık kart bayat olabilir,
      // dokunulmayan alanı yazmak diğer cihazın değişikliğini siler.
      final alanlar = <String, dynamic>{
        if (o.ad != ilkAd) 'ad': o.ad,
        if (o.puan != ilkPuan) 'puan': o.puan,
        if (o.not != ilkNot) 'not': o.not,
        if (o.isMale != ilkIsMale) 'isMale': o.isMale,
        if (o.element != ilkElement) 'element': o.element ?? FieldValue.delete(),
      };
      final farklar = <String, int>{};
      for (final id in {...ilkSayaclar.keys, ...o.kalemSayaclari.keys}) {
        final fark = (o.kalemSayaclari[id] ?? 0) - (ilkSayaclar[id] ?? 0);
        if (fark != 0) farklar[id] = fark;
      }
      final gunFarklari = gecmisFarklari(o, farklar, _bugunAnahtari(), oncekiSayaclar: ilkSayaclar);
      final yeniNotlar = List<Map<String, dynamic>>.from(saglikIzi.eklenen);
      final saglikFarki = o.saglikDurumu - saglikIzi.ilkSayac;
      final esEkle = o.eslesenIdler.where((e) => !ilkEsler.contains(e)).toList();
      final esKaldir = ilkEsler.where((e) => !o.eslesenIdler.contains(e)).toList();
      final ogrenciAyni = alanlar.isEmpty && farklar.isEmpty && saglikFarki == 0 &&
          yeniNotlar.isEmpty && esEkle.isEmpty && esKaldir.isEmpty;
      // Kart, liste yenilenmeden tekrar açılırsa az önceki artış geri
      // alınabilsin (denetim #8).
      gunFarklari.forEach((gun, m) {
        final g = o.kalemGecmisi[gun] = {...?o.kalemGecmisi[gun]};
        m.forEach((id, d) => g[id] = (g[id] ?? 0) + d);
      });
      // Kapanış animasyonu sırasında ikinci dokunuş alt çubuktaki "AI Takım
      // Kur"a düşüyordu (denetim #3 O7).
      _kartKapaniyor = true;
      Future<void>.delayed(const Duration(milliseconds: 450), () {
        if (mounted) setState(() => _kartKapaniyor = false);
      });
      Navigator.pop(sheetCtx, 'kaydedildi');
      if (ogrenciAyni && !kalemIzi.degisti) return;
      // Beklenmiyor: çevrimdışıyken kuyruğa girer, bağlanınca gider
      // (kalıcı önbellek açık). "Kaydedildi" ancak sunucu kabul edince
      // söylenir; önce söylenip sonra reddedilince öğretmen ikisini birden
      // görüyordu (denetim #5 1-O3, 6-P6).
      final ad = o.gorunenAd;
      // İki yazma da beklenmeden başlar: çevrimdışıyken ikisi de kuyruğa girer.
      Future<List<String>> yaz() async {
        final yoklama = kalemIzi.degisti
            ? _db.yoklamaKaydet(widget.sinifId, yoklamaGunu, kalemIzi.yoklamaKaydi(o.id))
            : Future<void>.value();
        final ogrenci = ogrenciAyni
            ? Future.value(const <String>[])
            : _db.ogrenciFarklariniYaz(
              widget.sinifId, o.id,
              alanlar: alanlar,
              kalemFarklari: farklar,
              gecmisFarklari: gunFarklari,
              saglikFarki: saglikFarki,
              kalemHaritasi: !o.kalemHaritasiVar && farklar.isNotEmpty ? Map<String, int>.from(o.kalemSayaclari) : null,
              yeniSaglikNotlari: yeniNotlar,
              esEkle: esEkle,
              esKaldir: esKaldir,
            );
        final sonuc = await Future.wait<Object?>([ogrenci, yoklama]);
        return sonuc.first! as List<String>;
      }

      _kartOnaylari.add(KayitOnayi<List<String>>(
        yazim: yaz(),
        aktif: () => mounted,
        onay: (eksikEsler, gec) {
          if (farklar.isNotEmpty) o.kalemHaritasiVar = true;
          // Bekleme iletisi zaten "kaydedildi" dedi; ikinci kez söylenmez.
          if (gec && eksikEsler.isEmpty) return;
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(
            content: Text(eksikEsler.isEmpty
                ? cev('$ad kaydedildi', '$ad saved')
                : cev('$ad kaydedildi; ama eşleştirilen öğrenci artık yok (başka cihazda silinmiş), eşleşme yapılamadı.', "$ad saved, but the paired student no longer exists (deleted on another device), so they couldn't be paired.")),
            duration: const Duration(seconds: 2),
          ));
        },
        // Çevrimdışı: yazma kuyrukta, bağlanınca gider (kalıcı önbellek açık).
        bekliyor: () => ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(cev('$ad kaydedildi, internet gelince gönderilecek.', "$ad saved. Changes will sync when you're back online.")),
          duration: const Duration(seconds: 3),
        )),
        hata: (e) => _hataGoster(FirestoreService.kartKaydiHataMesaji(e)),
      ));
    }

    Widget bolumBasligi(String metin, {IconData? ikon}) => Padding(
          padding: const EdgeInsets.fromLTRB(0, 18, 0, 8),
          child: Row(children: [
            if (ikon != null) ...[
              Icon(ikon, size: 19, color: context.renk.metin),
              const SizedBox(width: 6),
            ],
            // Küçük harf aralıklı büyük harf yerine Fredoka başlık (Teneffüs).
            Text(metin[0] + kucult(metin.substring(1)),
                style: TextStyle(
                    fontFamily: AppTema.baslikFontu, fontSize: 18, fontWeight: FontWeight.w600,
                    color: context.renk.metin)),
          ]),
        );

    InputDecoration alanDeko(String etiket) => InputDecoration(
          labelText: etiket,
          floatingLabelBehavior: FloatingLabelBehavior.always,
          isDense: true,
          // Çerçeve temadan (mürekkep kenarlı); eski ince gri kenar koyu
          // temada 1,5:1'di (denetim #3).
        );

    // İptal'e çift dokununca iki soru üst üste açılıyordu (denetim #8).
    var cikisSoruluyor = false;

    showModalBottomSheet<String>(
      barrierLabel: cev('Kapat', 'Close'),
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      // Flutter aşağı sürüklemede PopScope'u atlayıp kapatıyor, kaydedilmemiş
      // değişiklik sorulmadan gidiyordu. Sürükleme başlıkta elle ele alınır.
      enableDrag: false,
      backgroundColor: Colors.transparent,
      // Kart kendi kenarını çiziyor; temanın kenarı şeffaf sayfanın
      // çevresinde ekran tepesine uzanan ikinci bir çerçeve oluyordu ve
      // iPad'de kartın üstüne dokununca kapanmıyordu (Gemini denetimi K1).
      shape: const RoundedRectangleBorder(),
      constraints: const BoxConstraints(maxWidth: 560),
      builder: (sheetCtx) => StatefulBuilder(
        builder: (sheetCtx, setSheetState) => PopScope(
          canPop: false,
          onPopInvokedWithResult: (didPop, _) async {
            if (didPop || cikisSoruluyor) return;
            if (!kirli()) {
              Navigator.pop(sheetCtx);
              return;
            }
            cikisSoruluyor = true;
            final at = await showDialog<bool>(
              context: sheetCtx,
              builder: (c) => AlertDialog(
                title: Text(cev('Kaydedilmedi', 'Not saved')),
                content: Text(cev('Karttaki değişiklikler kaydedilmedi. Çıkarsan kaybolacak.', "Your changes to this card aren't saved. They'll be lost if you leave.")),
                actions: [
                  TextButton(onPressed: () => Navigator.pop(c, false), child: Text(cev('Karta dön', 'Back to card'))),
                  TextButton(onPressed: () => Navigator.pop(c, true), child: Text(cev('Kaydetmeden çık', 'Leave without saving'))),
                ],
              ),
            );
            cikisSoruluyor = false;
            if (at == true && sheetCtx.mounted) Navigator.pop(sheetCtx);
          },
          child: Builder(builder: (sheetCtx) {
          final r = sheetCtx.renk;
          final esAdlari = o.eslesenIdler
              .map((eid) => tumOgrenciler.where((p) => p.id == eid).map((p) => p.gorunenAd).join())
              .where((a) => a.isNotEmpty)
              .toList();
          final ozet = [
            cev('${o.puan} puan', adet(o.puan, 'point')),
            if (o.element != null) cev('Element: ${ElementSistemi.etiket(o.element)}', 'Element: ${ElementSistemi.etiket(o.element)}'),
            if (esAdlari.isNotEmpty) cev('Eşli: ${esAdlari.join(', ')}', 'Paired with: ${esAdlari.join(', ')}'),
          ].join('  ·  ');
          return Padding(
            // Klavye açılınca alt çubuk ve alan görünür kalsın.
            padding: EdgeInsets.only(bottom: MediaQuery.of(sheetCtx).viewInsets.bottom),
            child: ConstrainedBox(
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(sheetCtx).size.height * 0.92,
              ),
              child: Container(
                decoration: BoxDecoration(
                  color: r.sayfa,
                  borderRadius: const BorderRadius.only(topLeft: Radius.circular(28), topRight: Radius.circular(28)),
                  border: Border.all(color: r.kenar, width: 2.5),
                ),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  // Tutamak + başlık: aşağı çekince kapanır (gerekirse sorar).
                  GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onVerticalDragEnd: (d) {
                      if ((d.primaryVelocity ?? 0) > 200) Navigator.maybePop(sheetCtx);
                    },
                    child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Container(
                    margin: const EdgeInsets.only(top: 10),
                    width: 40, height: 4,
                    decoration: BoxDecoration(color: r.cizgi, borderRadius: BorderRadius.circular(2)),
                  ),
                  // Başlık
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 12, 8, 4),
                    child: Row(children: [
                      // Listedeki renkli baş harf yuvarlağı, büyük.
                      Container(
                        width: 58, height: 58,
                        alignment: Alignment.center,
                        decoration: ShapeDecoration(
                          color: AppTema.ogrenciRengi(o.id, _renkler),
                          shape: CircleBorder(side: BorderSide(color: r.kenar, width: 2.5)),
                          shadows: [BoxShadow(color: r.sertGolge, offset: const Offset(3, 3))],
                        ),
                        child: Text(basHarfler(o.gorunenAd),
                            textScaler: TextScaler.noScaling,
                            style: const TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 21, fontWeight: FontWeight.w600, color: AppTema.ana)),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Row(children: [
                            Semantics(
                              label: o.isMale ? cev('Erkek öğrenci', 'Boy') : cev('Kız öğrenci', 'Girl'),
                              child: CinsiyetSimgesi(o.isMale, boyut: 20),
                            ),
                            const SizedBox(width: 4),
                            Flexible(
                              child: Text(o.gorunenAd, maxLines: 2, overflow: TextOverflow.ellipsis,
                                  style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 24, height: 1.15, fontWeight: FontWeight.w600, color: r.metin)),
                            ),
                          ]),
                          Text(ozet, maxLines: 2, overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: r.metinIkincil)),
                        ]),
                      ),
                      IconButton(
                        tooltip: cev('Kapat', 'Close'),
                        icon: Icon(Icons.close_rounded, color: r.metin),
                        style: IconButton.styleFrom(
                          backgroundColor: r.kart,
                          side: BorderSide(color: r.kenar, width: 2),
                        ),
                        onPressed: () => Navigator.maybePop(sheetCtx),
                      ),
                    ]),
                  ),
                    ]),
                  ),
                  // Gövde
                  Flexible(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                        // 1. Kontrol kalemleri — derste en sık dokunulan yer, en üstte.
                        bolumBasligi(cev('KONTROL KALEMLERİ', 'CHECKLIST ITEMS'), ikon: Icons.fact_check_rounded),
                        if (_kontrolKalemleri.isEmpty)
                          Padding(
                            padding: const EdgeInsets.symmetric(vertical: 4),
                            child: Text(cev('Bu sınıfta kontrol kalemi yok. ⋮ menüsünden ekleyebilirsin.', 'This class has no checklist items. Add them from the ⋮ menu.'),
                                style: TextStyle(color: r.metinIkincil, fontSize: 13)),
                          ),
                        Cikartma(
                          kayma: 3,
                          yaricap: 20,
                          dolgu: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                          child: Column(children: [
                            for (final k in _kontrolKalemleri) ...[
                              _artieksi(
                                k.ikon,
                                _kalemRengi(k),
                                k.tip == KalemTipi.sayac ? k.ad : cev('${k.ad} (eksik)', '${k.ad} (missing)'),
                                kalemToplami(o, k, kalemIzi.eksik),
                                (v) => setSheetState(() => kalemIzi.degistir(o, k, v)),
                                altYazi: k.tip == KalemTipi.gunluk && kalemIzi.eksik.contains(k.id)
                                    ? cev('bugünkü yoklamada', "in today's attendance")
                                    : null,
                              ),
                              Divider(height: 1, color: r.cizgi),
                            ],
                            _saglikSatiri(o, setSheetState, saglikIzi),
                          ]),
                        ),
                        Align(
                          alignment: Alignment.centerLeft,
                          child: TextButton.icon(
                            icon: const Icon(Icons.event_note_rounded, size: 20),
                            label: Text(cev('Geçmiş: hangi günler?', 'See dates')),
                            // Bölüm başlıkları ve kartla aynı sol hiza.
                            style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 10)),
                            onPressed: () => _gecmisiAc(sheetCtx, ogrenciId: o.id),
                          ),
                        ),

                        // 2. Not
                        bolumBasligi(cev('NOT', 'NOTE'), ikon: Icons.sticky_note_2_rounded),
                        TextField(
                          controller: nC,
                          readOnly: demo,
                          maxLength: GirdiSiniri.ogrenciNotu,
                          buildCounter: gizliSayac,
                          minLines: 3,
                          maxLines: 3,
                          decoration: alanDeko(cev('Özel Not', 'Private Note')).copyWith(
                            hintText: demo ? cev('Demo modunda notlar gizli', 'Notes are hidden in demo mode') : cev('Diğer öğretmenler göremez', "Other teachers can't see this"),
                            hintStyle: TextStyle(color: r.metinUcuncul),
                          ),
                        ),

                        // 3. Rozetler — anında yazılır
                        bolumBasligi(cev('ROZETLER', 'BADGES'), ikon: Icons.emoji_events_rounded),
                        Wrap(spacing: 6, runSpacing: 6, children: [
                          ...o.rozetler.reversed.map((rz) => Chip(
                                label: Text(Ogrenci.rozetTanimlari[rz['rozet']] ?? rz['rozet'].toString(),
                                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                                backgroundColor: r.kart,
                                deleteButtonTooltipMessage: cev('Rozeti kaldır', 'Delete badge'),
                                onDeleted: () => _rozetSilOnay(o, rz, setSheetState),
                              )),
                          ActionChip(
                            avatar: const Icon(Icons.add, size: 18, color: AppTema.ana),
                            label: Text(cev('Rozet Ver', 'Give a Badge'),
                                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppTema.ana)),
                            backgroundColor: const Color(0xFFFFD84D),
                            onPressed: () => _rozetVerDialog(o, setSheetState),
                          ),
                        ]),

                        // 4. Takım kurma
                        bolumBasligi(cev('TAKIM KURMA', 'TEAMS'), ikon: Icons.groups_rounded),
                        Row(children: [
                          // Büyük yazıda "Elemen/t" diye kırılıyordu (Gemini orta #1).
                          ConstrainedBox(constraints: const BoxConstraints(minWidth: 56), child: Text(cev('Element', 'Element'), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: r.metinIkincil))),
                          ...ElementSistemi.ikonlar.entries.map((e) {
                            final secili = o.element == e.key;
                            final renk = ElementSistemi.renkler[e.key]!;
                            return Padding(
                              padding: const EdgeInsets.only(right: 6),
                              child: Semantics(
                                button: true,
                                selected: secili,
                                label: cev('Element: ${ElementSistemi.etiketler[e.key] ?? e.key}', 'Element: ${ElementSistemi.etiketler[e.key] ?? e.key}'),
                                excludeSemantics: true,
                                child: InkWell(
                                  customBorder: const CircleBorder(),
                                  onTap: () => setSheetState(() => o.element = secili ? null : e.key),
                                  child: AnimatedContainer(
                                    duration: const Duration(milliseconds: 200),
                                    width: 48, height: 48,
                                    decoration: ShapeDecoration(
                                      color: secili ? renk : r.kart,
                                      shape: CircleBorder(side: BorderSide(color: r.kenar, width: secili ? 2.5 : 2)),
                                      shadows: secili ? [BoxShadow(color: r.sertGolge, offset: const Offset(2, 2))] : null,
                                    ),
                                    // Seçilide beyaz simge yeşil/gri/mavide 3,3:1'di (Gemini Y5).
                                    child: Center(child: Icon(e.value, size: 24, color: secili ? AppTema.ustMetin(renk) : renk)),
                                  ),
                                ),
                              ),
                            );
                          }),
                        ]),
                        const SizedBox(height: 10),
                        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          SizedBox(width: 56, child: Padding(
                            padding: const EdgeInsets.only(top: 10),
                            child: Text(cev('Eşleş', 'Pair'), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: r.metinIkincil)),
                          )),
                          Expanded(
                            child: Wrap(spacing: 6, runSpacing: 6, children: [
                              ...o.eslesenIdler.map((eid) {
                                final eslerAday = tumOgrenciler.where((p) => p.id == eid);
                                final ad = eslerAday.isNotEmpty ? eslerAday.first.gorunenAd : "?";
                                return Chip(
                                  avatar: const Icon(Icons.link_rounded, size: 16),
                                  label: Text(ad, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                                  backgroundColor: r.vurguZemin,
                                  deleteButtonTooltipMessage: cev('$ad ile eşleşmeyi kaldır', 'Unpair from $ad'),
                                  onDeleted: () => setSheetState(() {
                                    o.eslesenIdler.remove(eid);
                                    if (eslerAday.isNotEmpty) eslerAday.first.eslesenIdler.remove(o.id);
                                    dokunulanEslerinIdleri.add(eid);
                                  }),
                                );
                              }),
                              ActionChip(
                                avatar: const Icon(Icons.add, size: 16),
                                label: Text(cev("Ekle", "Add"), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                onPressed: () => _eslesenSecDialog(
                                  sheetCtx, o, tumOgrenciler, setSheetState, dokunulanEslerinIdleri,
                                ),
                              ),
                            ]),
                          ),
                        ]),
                        Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Text(cev('Çatışan elementler ayrı takıma, eşleşenler aynı takıma düşer.', 'Clashing elements go to different teams, pairs go to the same team.'),
                              style: TextStyle(fontSize: 12, color: r.metinUcuncul)),
                        ),
                        Padding(
                          padding: const EdgeInsets.only(top: 10),
                          child: Row(children: [
                            Icon(Icons.star_rounded, size: 18, color: r.uyari),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                  o.kaptanSayisi > 0
                                      ? cev('Bu yıl ${o.kaptanSayisi} kez kaptan oldu', 'Captain ${adet(o.kaptanSayisi, 'time')} this year')
                                      : cev('Bu yıl henüz kaptan olmadı', 'Not captain yet this year'),
                                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: r.metinIkincil)),
                            ),
                          ]),
                        ),

                        // 5. Kimlik — en nadir değişen alanlar en altta.
                        bolumBasligi(cev('BİLGİLER', 'DETAILS'), ikon: Icons.badge_rounded),
                        if (o.oncekiKayit != null)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: Row(children: [
                              Icon(Icons.history_rounded, size: 16, color: r.metinUcuncul),
                              const SizedBox(width: 6),
                              Text(cev("Geçen yıl: ${o.oncekiKayit!['sinifAd']}"
                                  "${o.oncekiKayit!['egitimYili'] != null ? ' (${o.oncekiKayit!['egitimYili']})' : ''}", "Last year: ${o.oncekiKayit!['sinifAd']}${o.oncekiKayit!['egitimYili'] != null ? ' (${o.oncekiKayit!['egitimYili']})' : ''}"),
                                  style: TextStyle(fontSize: 13, color: r.metinIkincil)),
                            ]),
                          ),
                        TextField(
                          controller: adC,
                          readOnly: demo,
                          maxLength: GirdiSiniri.ogrenciAdi,
                          buildCounter: gizliSayac,
                          textCapitalization: TextCapitalization.words,
                          decoration: alanDeko(cev('İsim', 'Name')).copyWith(
                            helperText: demo ? cev('Demo modunda ad düzenlenemez', "Names can't be edited in demo mode") : null,
                          ),
                        ),
                        const SizedBox(height: 12),
                        // Büyük yazıda puan alanı çiplerin yanında sıkışıyordu
                        // (Gemini orta #1); çipler alta iner.
                        Builder(builder: (context) {
                          final puanAlani = TextField(
                            controller: pC,
                            maxLength: GirdiSiniri.puanBasamak,
                            buildCounter: gizliSayac,
                            keyboardType: TextInputType.number,
                            decoration: alanDeko(cev('Yetenek Puanı', 'Skill Points')),
                          );
                          final cipler = [
                            _genderChip(cev("Erkek", "Boy"), true, o.isMale, () => setSheetState(() => o.isMale = true)),
                            const SizedBox(width: 6),
                            _genderChip(cev("Kız", "Girl"), false, !o.isMale, () => setSheetState(() => o.isMale = false)),
                          ];
                          if (MediaQuery.textScalerOf(context).scale(10) > 12) {
                            return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                              puanAlani,
                              const SizedBox(height: 10),
                              Row(children: cipler),
                            ]);
                          }
                          return Row(children: [
                            Expanded(child: puanAlani),
                            const SizedBox(width: 12),
                            ...cipler,
                          ]);
                        }),
                      ]),
                    ),
                  ),
                  // Alt eylem çubuğu
                  Container(
                    padding: const EdgeInsets.fromLTRB(12, 10, 16, 10),
                    decoration: BoxDecoration(
                      color: r.sayfa,
                      border: Border(top: BorderSide(color: r.cizgi, width: 1.5)),
                    ),
                    child: Row(children: [
                      // Dar ekran + büyük yazıda üç düğme sığmıyordu (denetim #8).
                      if (_darKart(sheetCtx))
                        IconButton(
                          tooltip: cev("Sil", "Delete"),
                          onPressed: () => _ogrenciSilOnay(sheetCtx, o),
                          icon: Icon(Icons.delete_rounded, color: r.tehlike),
                        )
                      else
                        TextButton.icon(
                          onPressed: () => _ogrenciSilOnay(sheetCtx, o),
                          icon: Icon(Icons.delete_rounded, color: r.tehlike),
                          label: Text(cev("Sil", "Delete"), style: TextStyle(color: r.tehlike, fontWeight: FontWeight.w600)),
                        ),
                      const Spacer(),
                      OutlinedButton(
                        // maybePop: kaydedilmemiş değişiklik varsa sorar
                        // (denetim #8; × ve aşağı çekme gibi).
                        onPressed: () => Navigator.maybePop(sheetCtx),
                        child: Text(cev("İptal", "Cancel")),
                      ),
                      // 3,5 px'ti (denetim #3).
                      const SizedBox(width: 10),
                      SertGolgeli(
                        kayma: 3,
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            padding: EdgeInsets.symmetric(horizontal: _darKart(sheetCtx) ? 16 : 26, vertical: 12),
                          ),
                          onPressed: () => kaydet(sheetCtx),
                          child: Text(cev("Kaydet", "Save")),
                        ),
                      ),
                    ]),
                  ),
                ]),
              ),
            ),
          );
          }),
        ),
      ),
    ).then((sonuc) {
      if (sonuc != 'kaydedildi') geriAl();
      adC.dispose(); pC.dispose(); nC.dispose();
    });
  }

  /// [o] öğrencisini sınıftaki bir başkasıyla eşleştirmek/eşleşmeyi
  /// kaldırmak için seçim penceresi. Karşılıklı bağlantıyı bellekte kurar;
  /// asıl Firestore yazımı _ogrenciKartiAc'taki Kaydet'te olur.
  void _eslesenSecDialog(
    BuildContext context,
    Ogrenci o,
    List<Ogrenci> tumOgrenciler,
    StateSetter disDialogState,
    Set<String> dokunulanEslerinIdleri,
  ) {
    final adaylar = tumOgrenciler.where((p) => p.id != o.id).toList()
      ..sort((a, b) => trKarsilastir(a.gorunenAd, b.gorunenAd));
    final adlar = {for (final p in tumOgrenciler) p.id: p.gorunenAd};
    // 30 kişilik sınıfta arama olmadan kullanılamıyordu; başkasıyla eşli
    // adaylar da ayırt edilmiyordu (denetim O4).
    String arama = '';
    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setPickerState) {
          final gorunen = arama.isEmpty
              ? adaylar
              : adaylar.where((p) => kucult(p.gorunenAd).contains(arama)).toList();
          return AlertDialog(
          title: Text(cev("Kiminle Eşleştir?", "Pair with…")),
          content: SizedBox(
            width: 320,
            height: 400,
            child: adaylar.isEmpty
                ? Center(child: Text(cev("Sınıfta başka öğrenci yok", "No other students in this class")))
                : Column(children: [
                    TextField(
                      autofocus: false,
                      onChanged: (v) => setPickerState(() => arama = kucult(v)),
                      decoration: InputDecoration(
                        hintText: cev('Öğrenci ara...', 'Search students...'),
                        prefixIcon: const Icon(Icons.search_rounded, size: 20),
                        isDense: true,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Expanded(child: ListView.builder(
                    itemCount: gorunen.length,
                    itemBuilder: (_, i) {
                      final p = gorunen[i];
                      final secili = o.eslesenIdler.contains(p.id);
                      final digerEsler = p.eslesenIdler.where((eid) => eid != o.id).map((eid) => adlar[eid] ?? '?').toList();
                      return CheckboxListTile(
                        value: secili,
                        title: Text(p.gorunenAd),
                        subtitle: digerEsler.isEmpty
                            ? null
                            : Text(cev('Zaten eşli: ${digerEsler.join(', ')}', 'Already paired with: ${digerEsler.join(', ')}'),
                                style: TextStyle(fontSize: 12, color: ctx.renk.metinIkincil)),
                        onChanged: (_) {
                          setPickerState(() {
                            if (secili) {
                              o.eslesenIdler.remove(p.id);
                              p.eslesenIdler.remove(o.id);
                            } else {
                              o.eslesenIdler.add(p.id);
                              p.eslesenIdler.add(o.id);
                            }
                            dokunulanEslerinIdleri.add(p.id);
                          });
                          disDialogState(() {});
                        },
                      );
                    },
                  )),
                  ]),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: Text(cev("Kapat", "Close"))),
          ],
        );
        },
      ),
    );
  }

  Widget _genderChip(String label, bool erkek, bool selected, VoidCallback onTap) {
    // Koyu temada açık tema pembesi kartta 3:1'e düşüyordu (Gemini Y5).
    final color = context.renk.koyuMu ? CinsiyetSimgesi.koyuRengi(erkek) : CinsiyetSimgesi.rengi(erkek);
    return Semantics(button: true, selected: selected, child: GestureDetector(
      onTap: onTap,
      // Seçili hap limon sarısı + mürekkep kenar; kenar kalınlığı sabit
      // (seçilince 2 px zıplıyordu, denetim #3).
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        constraints: const BoxConstraints(minHeight: 44),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        decoration: ShapeDecoration(
          color: selected ? const Color(0xFFFFD84D) : context.renk.kart,
          shape: StadiumBorder(side: BorderSide(color: context.renk.kenar, width: 2)),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          CinsiyetSimgesi(erkek, boyut: 18, renk: selected ? AppTema.ana : color),
          const SizedBox(width: 6),
          Text(label, style: TextStyle(
              color: selected ? AppTema.ana : context.renk.metin,
              fontWeight: FontWeight.w800)),
        ]),
      ),
    ));
  }

  void _ogrenciSilOnay(BuildContext dialogContext, Ogrenci o) {
    showDialog(
      context: dialogContext,
      builder: (c2) => AlertDialog(
        title: Text(cev("Öğrenciyi Sil", "Delete Student")),
        content: Text(cev("${o.gorunenAd} isimli öğrenciyi kalıcı olarak silmek istediğine emin misin?", "Permanently delete ${o.gorunenAd}?")),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c2), child: Text(cev("İptal", "Cancel"))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: c2.renk.silDolgu, foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
            onPressed: () async {
              // Çevrimdışıyken pencere sonsuza dek açık kalıyordu, hata da
              // yakalanmıyordu (denetim #6 sınıf #8).
              final messenger = ScaffoldMessenger.of(context);
              try {
                final gitti = await kuyrukluYaz(_db.ogrenciSil(widget.sinifId, o.id,
                    partnerIdler: _tumOgrenciler.where((p) => p.eslesenIdler.contains(o.id)).map((p) => p.id).toList()));
                if (!gitti) messenger.showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
              } catch (e) {
                messenger.showSnackBar(SnackBar(
                  content: Text(cev('Silinemedi. ${FirestoreService.hataMesaji(e)}', "Couldn't delete. ${FirestoreService.hataMesaji(e)}")),
                  backgroundColor: AppTema.tehlike,
                ));
              }
              if (c2.mounted) Navigator.pop(c2);
              if (dialogContext.mounted) Navigator.pop(dialogContext);
            },
            child: Text(cev("Evet, Sil", "Yes, Delete"), style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  // --- HIZLI ÖĞRENCİ EKLE (İsim kontrolü ile) ---
  void _hizliSinifEkleDialog() {
    final uid = AuthService().uid;
    final taslak = TopluEklemeTaslagi.geriYukle(uid, widget.sinifId);
    // Boş satır eklenmeden önce say: `satirlar` taslak listesinin kendisi.
    final geriYuklenen = taslak?.length ?? 0;
    List<TopluOgrenciSatiri> satirlar = taslak ?? List.generate(5, (i) => TopluOgrenciSatiri());
    // Taslaktan dönülünce boş satır bırak, öğretmen kaldığı yerden yazsın.
    while (taslak != null && satirlar.length < 5) {
      satirlar.add(TopluOgrenciSatiri());
    }
    final durum = _TopluKayitDurumu();

    showModalBottomSheet(
      barrierLabel: cev('Kapat', 'Close'),
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      shape: const RoundedRectangleBorder(), // kenarı içerik çiziyor
      builder: (sheetContext) => StatefulBuilder(
        builder: (sheetContext, setSheetState) {
          final r = sheetContext.renk;
          return Container(
            height: MediaQuery.of(context).size.height * 0.85,
            decoration: BoxDecoration(
              color: r.sayfa,
              borderRadius: const BorderRadius.only(topLeft: Radius.circular(28), topRight: Radius.circular(28)),
              border: Border.all(color: r.kenar, width: 2.5),
            ),
            child: Column(
              children: [
                Container(margin: const EdgeInsets.only(top: 12), width: 40, height: 4,
                    decoration: BoxDecoration(color: r.cizgi, borderRadius: BorderRadius.circular(2))),
                Padding(
                  padding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
                  child: Row(children: [
                    Icon(Icons.group_add_rounded, color: r.metin, size: 28),
                    const SizedBox(width: 10),
                    Expanded(
                        child: Text(cev("Hızlı Öğrenci Ekle", "Quick Add Students"),
                            style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 24, fontWeight: FontWeight.w600))),
                  ]),
                ),
                if (geriYuklenen > 0 && !durum.taslakTemizlendi)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(24, 12, 24, 0),
                    child: Row(children: [
                      Icon(Icons.history_rounded, size: 18, color: r.metinIkincil),
                      const SizedBox(width: 8),
                      Expanded(child: Text(cev("Kaydedilmemiş $geriYuklenen isim geri getirildi.", "${adet(geriYuklenen, 'unsaved name')} restored."),
                          style: TextStyle(color: r.metinIkincil, fontSize: 13))),
                      TextButton(
                        onPressed: durum.kaydediyor ? null : () => setSheetState(() {
                          final eski = List.of(satirlar);
                          satirlar
                            ..clear()
                            ..addAll(List.generate(5, (i) => TopluOgrenciSatiri()));
                          durum.taslakTemizlendi = true;
                          TopluEklemeTaslagi.sil(uid, widget.sinifId);
                          WidgetsBinding.instance.addPostFrameCallback((_) {
                            for (final e in eski) {
                              e.dispose();
                            }
                          });
                        }),
                        child: Text(cev("Temizle", "Clear")),
                      ),
                    ]),
                  ),
                const SizedBox(height: 12),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  child: Row(children: [
                    const SizedBox(width: 24),
                    Expanded(flex: 5, child: Text(cev("Ad Soyad", "Full Name"), style: TextStyle(fontWeight: FontWeight.w600, fontSize: 12, color: r.metinIkincil, letterSpacing: 0.3))),
                    SizedBox(width: 52, child: Center(child: Text(cev("Cins.", "Gender"), style: TextStyle(fontWeight: FontWeight.w600, fontSize: 12, color: r.metinIkincil)))),
                    SizedBox(width: 54, child: Center(child: Text(cev("Puan", "Points"), style: TextStyle(fontWeight: FontWeight.w600, fontSize: 12, color: r.metinIkincil, letterSpacing: 0.3)))),
                    const SizedBox(width: 36),
                  ]),
                ),
                const Divider(height: 12),
                Expanded(
                  child: ListView(
                    // iPhone Safari'de (web) klavye yüksekliği gelmiyor
                    // (viewInsets 0); son satırlar klavyenin altında kalıp
                    // yukarı kaydırılamıyordu (Sabri'nin ekranı, iPad'de
                    // "~10. öğrencide takılıyor"). Web'de yarım ekran pay.
                    padding: EdgeInsets.fromLTRB(16, 4, 16,
                        kIsWeb
                            ? MediaQuery.of(sheetContext).size.height * 0.5
                            : MediaQuery.of(sheetContext).viewInsets.bottom + 16),
                    children: List.generate(satirlar.length, (i) {
                      final satir = satirlar[i];
                      void scrollToRow() {
                        WidgetsBinding.instance.addPostFrameCallback((_) {
                          final ctx = satir.rowKey.currentContext;
                          if (ctx != null) {
                            // Listenin ÜSTÜNE hizala: alta hizalayınca satır
                            // klavyenin tam arkasına düşüyordu.
                            Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 250), curve: Curves.easeInOut, alignment: 0.08);
                          }
                        });
                      }
                      return Padding(
                        key: satir.rowKey,
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Row(children: [
                          SizedBox(width: 24, child: Text("${i + 1}", style: TextStyle(color: r.metinUcuncul, fontWeight: FontWeight.w600))),
                          Expanded(
                            flex: 5,
                            child: TextField(
                              controller: satir.adCtrl,
                              onTap: scrollToRow,
                              textCapitalization: TextCapitalization.words,
                              maxLength: GirdiSiniri.ogrenciAdi,
                              buildCounter: gizliSayac,
                              decoration: InputDecoration(
                                hintText: cev("Ad Soyad", "Full Name"),
                                hintStyle: TextStyle(color: r.metinUcuncul, fontSize: 14),
                                // Çerçeve ve dolgu temadan (mürekkep kenar, beyaz).
                                contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10), isDense: true,
                              ),
                              style: const TextStyle(fontSize: 16),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Semantics(
                            // container olmadan düğüm satırın tamamını
                            // kaplıyor, ekran okuyucuda yanlış öğe
                            // tetikleniyordu (denetim #4).
                            container: true,
                            button: true,
                            label: cev('Cinsiyet: ${!satir.cinsiyetSecildi ? "seçilmedi" : (satir.isMale ? "erkek" : "kız")}, değiştirmek için dokun', 'Gender: ${!satir.cinsiyetSecildi ? "not selected" : (satir.isMale ? "boy" : "girl")}, tap to change'),
                            excludeSemantics: true,
                            child: GestureDetector(
                            onTap: () => setSheetState(() {
                              durum.cinsiyetEksik.remove(satir);
                              if (!satir.cinsiyetSecildi) {
                                satir.cinsiyetSecildi = true;
                              } else {
                                satir.isMale = !satir.isMale;
                              }
                            }),
                            child: Container(
                              width: 44, height: 44,
                              decoration: BoxDecoration(
                                color: !satir.cinsiyetSecildi
                                    ? r.kart
                                    : (satir.isMale ? const Color(0xFF4FA3F7) : const Color(0xFFFF8FB1)),
                                shape: BoxShape.circle,
                                border: durum.cinsiyetEksik.contains(satir)
                                    ? Border.all(color: r.yokMetin, width: 3.5)
                                    : Border.all(color: r.kenar, width: 2),
                              ),
                              child: Center(
                                child: !satir.cinsiyetSecildi
                                    ? Icon(Icons.question_mark_rounded, size: 18, color: r.metinUcuncul)
                                    : CinsiyetSimgesi(satir.isMale, boyut: 22, renk: AppTema.ana),
                              ),
                            ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          SizedBox(
                            width: 54,
                            child: TextField(
                              controller: satir.puanCtrl,
                              onTap: scrollToRow,
                              keyboardType: TextInputType.number,
                              textAlign: TextAlign.center,
                              maxLength: GirdiSiniri.puanBasamak,
                              buildCounter: gizliSayac,
                              decoration: InputDecoration(
                                hintText: "100",
                                hintStyle: TextStyle(color: r.metinUcuncul, fontWeight: FontWeight.w600),
                                // Çerçeve ve dolgu temadan (mürekkep kenar, beyaz).
                                contentPadding: const EdgeInsets.symmetric(horizontal: 4, vertical: 10), isDense: true,
                              ),
                              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
                            ),
                          ),
                          IconButton(
                            icon: Icon(Icons.close_rounded, color: context.renk.tehlike, size: 20),
                            tooltip: cev('Satırı sil', 'Delete row'),
                            onPressed: () {
                              setSheetState(() => satirlar.remove(satir));
                              // Önce listeden çıkar/rebuild et, controller'ı sonra dispose et.
                              WidgetsBinding.instance.addPostFrameCallback((_) => satir.dispose());
                            },
                            padding: EdgeInsets.zero, constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
                          ),
                        ]),
                      );
                    })..add(
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        child: Center(
                          child: TextButton.icon(
                            // Üst sınır: tek seferde çok fazla satır hem UI'ı
                            // dondurur hem Firestore batch sınırını zorlar.
                            onPressed: satirlar.length >= GirdiSiniri.topluEklemeMaxSatir
                                ? null
                                : () => setSheetState(() => satirlar.add(TopluOgrenciSatiri())),
                            icon: const Icon(Icons.add_rounded, size: 20),
                            label: Text(
                                satirlar.length >= GirdiSiniri.topluEklemeMaxSatir
                                    ? cev("Satır sınırına ulaşıldı (${GirdiSiniri.topluEklemeMaxSatir})", "Row limit reached (${GirdiSiniri.topluEklemeMaxSatir})")
                                    : cev("Satır Ekle", "Add Row"),
                                style: const TextStyle(fontWeight: FontWeight.w600)),
                            style: TextButton.styleFrom(
                              foregroundColor: r.vurgu,
                              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(10),
                                side: BorderSide(color: r.ikonAna.withAlpha(60), width: 1),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.fromLTRB(24, 12, 24, 24),
                  decoration: BoxDecoration(
                    color: r.kartUstu,
                    boxShadow: [BoxShadow(color: Colors.black.withAlpha(10), blurRadius: 8, offset: const Offset(0, -2))],
                  ),
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                  if (durum.hata != null)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Row(children: [
                        Icon(Icons.error_outline_rounded, size: 18, color: r.yokMetin),
                        const SizedBox(width: 8),
                        Expanded(child: Text(durum.hata!, style: TextStyle(color: r.yokMetin, fontWeight: FontWeight.w600))),
                      ]),
                    ),
                  Row(children: [
                    Text(cev("${satirlar.length} satır", adet(satirlar.length, 'row')), style: TextStyle(color: r.metinIkincil, fontWeight: FontWeight.w600)),
                    const Spacer(),
                    TextButton(
                      onPressed: durum.kaydediyor ? null : () => Navigator.pop(sheetContext),
                      child: Text(cev("İptal", "Cancel"), style: TextStyle(color: r.metinIkincil)),
                    ),
                    const SizedBox(width: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: r.vurgu, foregroundColor: r.vurguMetin,
                        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14), elevation: 2,
                      ),
                      icon: durum.kaydediyor
                          ? SizedBox(width: 20, height: 20,
                              child: CircularProgressIndicator(strokeWidth: 2.4, color: r.vurguMetin))
                          : const Icon(Icons.save_rounded, size: 20),
                      label: Text(durum.kaydediyor ? cev("Kaydediliyor…", "Saving…") : cev("Tümünü Kaydet", "Save All"),
                          style: const TextStyle(fontWeight: FontWeight.w700)),
                      onPressed: durum.kaydediyor
                          ? null
                          : () => _topluKaydet(satirlar, sheetContext, durum, setSheetState),
                    ),
                  ]),
                  ]),
                ),
              ],
            ),
          );
        },
      ),
    ).then((_) {
      // Kaydedilmeden kapandıysa (İptal, dışarı dokunma, hata) yazılanlar
      // bellekte kalsın; aynı sınıfta yeniden açınca geri gelir.
      // Kayıt sürerken dışarı dokunup kapatıldıysa da saklama: yazma devam
      // ediyor, taslak kalırsa aynı isimler ikinci kez kaydedilebilir.
      if (durum.kaydedildi || durum.kaydediyor) {
        TopluEklemeTaslagi.sil(uid, widget.sinifId);
      } else {
        TopluEklemeTaslagi.sakla(uid, widget.sinifId, satirlar);
      }
      // .then() pop anında çalışır ama sheet kapanış animasyonu (~250ms)
      // henüz bitmemiştir; TextField'lar animasyon boyunca hâlâ bu
      // controller'lara bağlı. Animasyon bitene kadar bekleyip dispose et,
      // aksi halde "TextEditingController used after disposed" hatası olur.
      Future.delayed(const Duration(milliseconds: 500), () {
        for (final s in satirlar) {
          s.dispose();
        }
      });
    });
  }

  /// Toplu ekleme. Bu metot `onPressed` içinden await edilmeden çağrılıyor;
  /// gövdesi try/catch ile sarılmazsa bir hata (ağ kopması, kural reddi)
  /// sessizce yutulur ve kullanıcı ne başarı ne hata mesajı görür.
  ///
  /// Hata olunca pencere KAPANMAZ: önceden kapanıyordu ve yazılan isimler
  /// gidiyordu, öğretmen baştan yazmak zorunda kalıyordu (2 Eki 2026).
  Future<void> _topluKaydet(List<TopluOgrenciSatiri> satirlar, BuildContext sheetContext,
      _TopluKayitDurumu durum, StateSetter setSheetState) async {
    // Yavaş bağlantıda çift dokunuş işlemi iki kez koşturuyordu (denetim #3 Y8).
    if (durum.kaydediyor) return;
    // Cinsiyeti seçilmemiş dolu satır sessizce erkek kaydediliyordu (denetim
    // #5): kaydetme, satırları işaretle, yazılanlar pencerede kalsın.
    final eksik = cinsiyetsizSatirlar([
      for (final s in satirlar) (ad: s.adCtrl.text, cinsiyetSecildi: s.cinsiyetSecildi),
    ]);
    // Hiç isim yazılmadan Kaydet "0 öğrenci eklendi!" diyordu (denetim #6 sınıf #5).
    if (satirlar.every((s) => s.adCtrl.text.trim().isEmpty)) {
      setSheetState(() => durum.hata = cev("Önce en az bir isim yaz.", "Enter at least one name first."));
      return;
    }
    if (eksik.isNotEmpty) {
      setSheetState(() {
        durum.cinsiyetEksik = {for (final i in eksik) satirlar[i]};
        durum.hata = cev("${eksik.length} satırda cinsiyet seçilmedi. Kırmızı işaretli "
            "yuvarlağa dokunup seç.", "Gender is missing in ${adet(eksik.length, 'row')}. Tap the red circle to choose.");
      });
      return;
    }
    setSheetState(() {
      durum.kaydediyor = true;
      durum.hata = null;
    });
    try {
      await _topluKaydetYurut(satirlar, sheetContext, durum);
    } catch (_) {
      if (sheetContext.mounted) {
        setSheetState(() => durum.hata = cev("Kaydedilemedi. İsimler duruyor, tekrar dene.", "Couldn't save. The names are still here, try again."));
      }
    } finally {
      if (sheetContext.mounted) setSheetState(() => durum.kaydediyor = false);
    }
  }

  Future<void> _topluKaydetYurut(List<TopluOgrenciSatiri> satirlar,
      BuildContext sheetContext, _TopluKayitDurumu durum) async {
    int eklenen = 0;
    int atlanan = 0;
    // Sunucu 10 sn'de onay vermezse yazma kuyrukta sayılır: kalıcı önbellek
    // açık, kayıt cihazda yapıldı, bağlantı gelince gider. Önceden süresiz
    // bekliyordu ve pencere takılı kalıyordu (yoklama ekranıyla aynı kalıp).
    bool kuyrukta = false;
    Future<void> yaz(List<Ogrenci> liste) async {
      try {
        await _db.ogrencilerTopluEkle(widget.sinifId, liste)
            .timeout(const Duration(seconds: 10));
      } on TimeoutException {
        kuyrukta = true;
      }
    }

    // Tüm mevcut isimleri tek sorguda al; sunucu yavaşsa cihazdaki kopya
    Set<String> mevcutAdlar;
    try {
      mevcutAdlar = await _db.mevcutOgrenciAdlari(widget.sinifId)
          .timeout(const Duration(seconds: 8));
    } on TimeoutException {
      mevcutAdlar = await _db.mevcutOgrenciAdlari(widget.sinifId, sadeceOnbellek: true);
    }

    // Yeni ve çakışan öğrencileri ayır. Karşılaştırma Türkçe büyük/küçük
    // harfe duyarsız ve aynı parti içindeki tekrarı da yakalar (denetim #5).
    final yeniOgrenciler = <Ogrenci>[];
    final cakisanListe = <TopluOgrenciSatiri>[];
    final cakisanlar = <String>[];

    final cakisanIdx = cakisanSatirlar(
        [for (final s in satirlar) s.adCtrl.text], mevcutAdlar);
    for (var i = 0; i < satirlar.length; i++) {
      final s = satirlar[i];
      final ad = s.adCtrl.text.trim();
      if (ad.isEmpty) continue;

      if (cakisanIdx.contains(i)) {
        cakisanlar.add(ad);
        cakisanListe.add(s);
      } else {
        yeniOgrenciler.add(Ogrenci(
          id: '', ad: ad, isMale: s.isMale,
          puan: int.tryParse(s.puanCtrl.text) ?? 100,
        ));
      }
    }

    // Yeni öğrencileri toplu ekle
    if (yeniOgrenciler.isNotEmpty) {
      await yaz(yeniOgrenciler);
      eklenen = yeniOgrenciler.length;
    }

    // Çakışanları sor
    if (cakisanlar.isNotEmpty && sheetContext.mounted) {
      final devamEt = await showDialog<bool>(
        context: sheetContext,
        builder: (c) {
          final r = c.renk;
          return AlertDialog(
          title: Row(children: [
            Icon(Icons.warning_amber_rounded, color: r.ikonAna),
            const SizedBox(width: 8),
            Flexible(child: Text(cev("Aynı İsim Var", "Names Already Exist"), style: TextStyle(fontWeight: FontWeight.w700))),
          ]),
          scrollable: true,
          content: Column(mainAxisSize: MainAxisSize.min, children: [
            Text(cev("Bu isimlerle zaten kayıtlı öğrenci var:", "Students with these names already exist:"), style: TextStyle(color: r.metinGovde)),
            const SizedBox(height: 12),
            ...cakisanlar.map((ad) => Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Row(children: [
                Icon(Icons.person, color: r.ikonAna, size: 18),
                const SizedBox(width: 8),
                Flexible(child: Text(ad, style: const TextStyle(fontWeight: FontWeight.w600))),
              ]),
            )),
            const SizedBox(height: 12),
            Text(cev("Yine de ekleyelim mi?", "Add them anyway?"), style: TextStyle(color: r.metinIkincil)),
          ]),
          actions: [
            TextButton(onPressed: () => Navigator.pop(c, false), child: Text(cev("Atla", "Skip"), style: TextStyle(color: r.metinIkincil))),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: r.vurgu, foregroundColor: r.vurguMetin,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
              onPressed: () => Navigator.pop(c, true),
              child: Text(cev("Yine de Ekle", "Add Anyway"), style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        );
        },
      );

      if (devamEt == true) {
        final cakisanOgrenciler = cakisanListe.map((s) => Ogrenci(
          id: '', ad: s.adCtrl.text.trim(), isMale: s.isMale,
          puan: int.tryParse(s.puanCtrl.text) ?? 100,
        )).toList();
        await yaz(cakisanOgrenciler);
        eklenen += cakisanOgrenciler.length;
      } else {
        atlanan = cakisanlar.length;
      }
    }

    // Not: controller dispose'u sheet kapanışındaki .then() içinde yapılıyor.
    durum.kaydedildi = true;
    if (sheetContext.mounted) Navigator.pop(sheetContext);
    if (mounted) {
      final ozet = atlanan > 0 ? cev("$eklenen eklendi, $atlanan atlandı.", "$eklenen added, $atlanan skipped.") : cev("$eklenen öğrenci eklendi!", "${adet(eklenen, 'student')} added!");
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(kuyrukta ? cev("$ozet Bağlantı yavaş, internet gelince gönderilecek.", "$ozet Slow connection; changes will sync when you're back online.") : ozet),
        backgroundColor: kuyrukta ? AppTema.uyari : AppTema.basari,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ));
    }
  }

  void _renkYonetimi() {
    final c = TextEditingController();
    // Yerel kopya: dışarı dokununca kaydedilmemiş silme ekranda kalıyordu,
    // 0 renk de kaydedilebiliyordu (denetim #8). Üst sınır firestore.rules ile aynı.
    final renkler = List<String>.from(formaRenkleri);
    const enAz = 2, enCok = 20;
    String? hata;
    showDialog<void>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) {
          void ekle() {
            if (c.text.trim().isEmpty) return;
            final yeni = renkKaydi(c.text.trim());
            setDialogState(() {
              hata = renkler.length >= enCok
                  ? cev('En fazla $enCok renk eklenebilir.', 'You can add up to $enCok colors.')
                  : renkler.any((x) => kucult(x) == kucult(yeni))
                      ? cev('Bu renk zaten var.', 'This color is already in the list.')
                      : null;
              if (hata == null) { renkler.add(yeni); c.clear(); }
            });
          }

          return AlertDialog(
            scrollable: true,
            title: Text(cev("Takım Renkleri", "Team Colors")),
            content: SizedBox(
              width: double.maxFinite,
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Wrap(
                  spacing: 8, runSpacing: 8,
                  children: renkler.map((r) => Chip(
                    label: Text(renkGoster(r)),
                    backgroundColor: _takimRenginiBul(r).withAlpha(30),
                    side: BorderSide(color: _takimRenginiBul(r).withAlpha(80)),
                    deleteIconColor: context.renk.tehlike,
                    deleteButtonTooltipMessage: cev('${renkGoster(r)} rengini sil', 'Remove ${renkGoster(r)}'),
                    onDeleted: renkler.length <= enAz ? null : () => setDialogState(() => renkler.remove(r)),
                  )).toList(),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: c,
                  maxLength: GirdiSiniri.renkAdi,
                  buildCounter: gizliSayac,
                  onSubmitted: (_) => ekle(),
                  decoration: InputDecoration(
                    hintText: cev("Yeni Renk Ekle (Örn: Mor)", "Add a Color (e.g. Purple)"),
                    errorText: hata,
                    suffixIcon: IconButton(tooltip: cev('Ekle', 'Add'), icon: const Icon(Icons.add_rounded), onPressed: ekle),
                  ),
                ),
              ]),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(context), child: Text(cev('İptal', 'Cancel'))),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: context.renk.vurgu, foregroundColor: context.renk.vurguMetin,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                onPressed: () {
                  Navigator.pop(context);
                  unawaited(_renkleriKaydet(renkler));
                },
                child: Text(cev("Kaydet", "Save")),
              ),
            ],
          );
        },
      ),
    ).then((_) => c.dispose());
  }

  Future<void> _renkleriKaydet(List<String> renkler) async {
    final eski = formaRenkleri;
    setState(() => formaRenkleri = renkler);
    try {
      final gitti = await kuyrukluYaz(_db.formaRenkleriniGuncelle(widget.sinifId, renkler));
      if (!gitti && mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
    } catch (e) {
      if (!mounted) return;
      setState(() => formaRenkleri = eski);
      _hataGoster(cev('Renkler kaydedilemedi. ${FirestoreService.hataMesaji(e)}', "Couldn't save the colors. ${FirestoreService.hataMesaji(e)}"));
    }
  }

  Color _takimRenginiBul(String renkAdi) => AppTema.formaRengi(renkAdi);

  static bool _elementCatismasiVar(List<Ogrenci> takim) {
    final l = takim.where((o) => o.element != null).toList();
    for (var i = 0; i < l.length; i++) {
      for (var j = i + 1; j < l.length; j++) {
        if (ElementSistemi.catisir(l[i].element, l[j].element)) return true;
      }
    }
    return false;
  }

  /// "Takım Kur"a hızlı iki dokunuş iki dağılım penceresi açıyordu
  /// (denetim #6 kura #9).
  bool _takimKuruluyor = false;

  Future<void> _takimlariKur() async {
    if (_takimKuruluyor) return;
    setState(() => _takimKuruluyor = true);
    try {
      await _takimlariKurAsil();
    } finally {
      if (mounted) setState(() => _takimKuruluyor = false);
    }
  }

  Future<void> _takimlariKurAsil() async {
    // Forma listesi kısaldıysa sayaçta kalan eski değer sınırı aşmasın.
    secilenTakimSayisi = secilenTakimSayisi.clamp(2, _enCokTakim);
    final List<Ogrenci> gelenler;
    try {
      // Bugünün yoklamasından (denetim #5 Y1).
      gelenler = await _db.bugunGelenleriGetir(widget.sinifId);
    } catch (_) {
      _hataGoster(cev('Öğrenci listesi alınamadı. Bağlantını kontrol et.', "Couldn't load the student list. Check your connection."));
      return;
    }

    if (gelenler.length < secilenTakimSayisi) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(cev("$secilenTakimSayisi takım için en az $secilenTakimSayisi gelen öğrenci gerekir (şu an ${gelenler.length}).", "You need at least $secilenTakimSayisi students present for $secilenTakimSayisi teams (${gelenler.length} now).")),
          backgroundColor: AppTema.tehlike, behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        ));
      }
      return;
    }

    // Efektif puan: gerçek puan + rastgele -4/+4
    final Map<String, int> efektifPuan = {};
    for (var o in gelenler) {
      efektifPuan[o.id] = o.puan + _random.nextInt(9) - 4;
    }

    // Kız-erkek ayır
    final kizlar = gelenler.where((o) => !o.isMale).toList();
    final erkekler = gelenler.where((o) => o.isMale).toList();

    // Her grubu efektif puana göre sırala
    kizlar.sort((a, b) => efektifPuan[b.id]!.compareTo(efektifPuan[a.id]!));
    erkekler.sort((a, b) => efektifPuan[b.id]!.compareTo(efektifPuan[a.id]!));

    // Önce kızları, sonra erkekleri dengeli dağıt
    List<List<Ogrenci>> takimlar = List.generate(secilenTakimSayisi, (_) => []);
    // Her takımın toplam efektif puanını tut
    List<int> takimPuanlari = List.filled(secilenTakimSayisi, 0);

    /// Bir oyuncunun belirli bir takıma uygunluk puanı.
    /// Aynı element: +10 (birleştirme bonusu)
    /// Çatışan element: -100 (ayırma cezası — agresif şekilde uzaklaştırır)
    /// Bu skor min-pop takımlar arasında karşılaştırılır; eşit kişi sayısı
    /// hard constraint, element uyumu soft preference.
    int elementUyumPuani(int takimIdx, Ogrenci o) {
      if (o.element == null) return 0;
      int puan = 0;
      for (final m in takimlar[takimIdx]) {
        if (m.element == null) continue;
        if (m.element == o.element) {
          puan += 10;
        } else if (ElementSistemi.catisir(o.element, m.element)) {
          puan -= 100;
        }
      }
      return puan;
    }

    /// Elle eşleştirilmiş öğrenciler (bkz. Ogrenci.eslesenIdler) aynı takıma
    /// düşsün diye element bonusundan çok daha ağır basan bir puan verir —
    /// ama yine de takım sayısı dengesinin (1. adımdaki hard constraint)
    /// önüne geçmez.
    int eslesUyumPuani(int takimIdx, Ogrenci o) {
      if (o.eslesenIdler.isEmpty) return 0;
      int puan = 0;
      for (final m in takimlar[takimIdx]) {
        if (o.eslesenIdler.contains(m.id)) puan += 1000;
      }
      return puan;
    }

    // Eşli öğrenciler (Ogrenci.eslesenIdler) TEK BİRİM olarak yerleşir:
    // biri yerleşince partnerleri de aynı takıma alınır. Eskiden partner
    // yalnızca "en az kişili takımlar" kümesindeyse +1000 puan işliyordu;
    // kızlar puan sırasıyla dizilirken partner bir önceki adımda takımı
    // doldurunca bonus hiç devreye girmiyor, 8 dağıtımın 3'ünde ikili
    // ayrılıyordu (denetim Y1). Şimdi geçici +1 dengesizlik sonraki
    // yerleşimlerle kapanıyor; nihai fark ≤ birim büyüklüğü.
    final gelenIdler = {for (final o in gelenler) o.id: o};
    final yerlesti = <String>{};
    void birimiYerlestir(int hedef, Ogrenci o) {
      if (yerlesti.contains(o.id)) return;
      yerlesti.add(o.id);
      takimlar[hedef].add(o);
      takimPuanlari[hedef] += efektifPuan[o.id]!;
      for (final eid in o.eslesenIdler) {
        final es = gelenIdler[eid];
        if (es != null) birimiYerlestir(hedef, es);
      }
    }

    void dengeliDagit(List<Ogrenci> liste) {
      for (var o in liste) {
        if (yerlesti.contains(o.id)) continue;
        // 1. HARD: En az kişiye sahip takımları bul (count balance ≤ 1)
        final minKisi = takimlar.map((t) => t.length).reduce((a, b) => a < b ? a : b);
        final enAzKisiTakimlar = <int>[
          for (var t = 0; t < secilenTakimSayisi; t++)
            if (takimlar[t].length == minKisi) t,
        ];

        // 2. SOFT: Her min-pop takım için eşleşme + element uyumu puanı
        final uyumPuanlari = {
          for (final t in enAzKisiTakimlar) t: eslesUyumPuani(t, o) + elementUyumPuani(t, o),
        };
        final maxUyum = uyumPuanlari.values.reduce((a, b) => a > b ? a : b);

        // En yüksek element-uyum puanına sahip takımları aday seç
        var adaylar = enAzKisiTakimlar.where((t) => uyumPuanlari[t] == maxUyum).toList();
        // Kişi sayısı eşitken aynı cinsiyetten en az kişisi olan takım:
        // yalnız toplam sayıya bakınca 5K/6E'de erkekler 2-4 bölünebiliyordu
        // (denetim #6 kura #3).
        int ayniCinsiyet(int t) => takimlar[t].where((x) => x.isMale == o.isMale).length;
        final enAzAyni = adaylar.map(ayniCinsiyet).reduce((a, b) => a < b ? a : b);
        adaylar = adaylar.where((t) => ayniCinsiyet(t) == enAzAyni).toList();

        // 3. TIE-BREAKER: Aday takımlar arasında en düşük toplam puana sahip
        // olan (skor dengesi)
        final hedef = adaylar.reduce(
          (a, b) => takimPuanlari[a] <= takimPuanlari[b] ? a : b,
        );
        birimiYerlestir(hedef, o);
      }
    }

    // İfadeli ya da eşli öğrenciler önce yerleşir: elementsiz bir öğrenci
    // beraberliği bozunca su için tek aday kalıyor, o da ateşin takımı
    // oluyordu — 1000 denemede %10-24 çatışma (denetim #3 Y7). Bu sıralamayla
    // 0/1000; puan dengesi değişmiyor (test/takim_kurma_test.dart).
    bool kisitli(Ogrenci o) => o.element != null || o.eslesenIdler.isNotEmpty;
    List<Ogrenci> kisitlilarOnce(List<Ogrenci> l) => [...l.where(kisitli), ...l.where((o) => !kisitli(o))];
    dengeliDagit(kisitlilarOnce(kizlar));
    dengeliDagit(kisitlilarOnce(erkekler));
    // Kızlar ve erkekler ayrı dağıtıldığı için cinsiyetler arası çatışma
    // kalabiliyor; aynı cinsiyetten takasla ayır.
    catismalariTakasla(takimlar, efektifPuan);
    // İlk sıradaki (en güçlü / ilk kısıtlı) öğrenci hep 0. takıma, yani hep
    // Kırmızı'ya düşüyordu (denetim #6 kura #7): forma sırasını karıştır.
    takimlar.shuffle(_random);

    final takimIsimleri = _rastgeleTakimIsimleri(secilenTakimSayisi);
    if (!mounted) return;

    // TakimBilgi listesi oluştur (skor ekranı için de kullanılacak)
    final takimBilgileri = <TakimBilgi>[];
    for (int i = 0; i < secilenTakimSayisi; i++) {
      String takimRenkAdi = formaRenkleri.length > i ? formaRenkleri[i] : 'Siyah';
      Color gorselRenk = _takimRenginiBul(takimRenkAdi);
      String komikIsim = takimIsimleri.length > i ? takimIsimleri[i] : cev("Bilinmeyen", "Unknown");
      final takim = takimlar[i];
      // Sıralı kaptanlık: eskiden tamamen rastgeleydi, aynı çocuk art arda
      // kaptan oluyordu (Sabri, 2026-11-28).
      final kaptan = Ogrenci.kaptanSec(takim, _random);
      takimBilgileri.add(TakimBilgi(
        isim: komikIsim, renkAdi: takimRenkAdi, renk: gorselRenk,
        oyuncular: takim, kaptan: kaptan,
      ));
    }

    unawaited(AnalyticsService.takimKuruldu(takimSayisi: secilenTakimSayisi, oyuncuSayisi: gelenler.length));
    // Elle değiştirilirse atlanan öğrenci sıranın sonuna geçer (sayacı artmaz).
    final otomatikKaptanlar = [for (final t in takimBilgileri) t.kaptan];
    var baslatiliyor = false;

    showModalBottomSheet(
      barrierLabel: cev('Kapat', 'Close'),
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      shape: const RoundedRectangleBorder(), // kenarı içerik çiziyor
      builder: (sheetCtx) => StatefulBuilder(builder: (sheetCtx, setSheet) => Container(
        height: MediaQuery.of(context).size.height * 0.88,
        decoration: BoxDecoration(
          color: sheetCtx.renk.sayfa,
          borderRadius: const BorderRadius.only(topLeft: Radius.circular(28), topRight: Radius.circular(28)),
          border: Border.all(color: sheetCtx.renk.kenar, width: 2.5),
        ),
        child: Column(children: [
          Container(margin: const EdgeInsets.only(top: 12), width: 40, height: 4,
              decoration: BoxDecoration(color: sheetCtx.renk.cizgi, borderRadius: BorderRadius.circular(2))),
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 16, 16, 8),
            child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(cev("Takım Dağılımı", "Teams"),
                    style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 26, fontWeight: FontWeight.w600)),
                Text(cev("${gelenler.length} öğrenci  •  $secilenTakimSayisi takım", "${adet(gelenler.length, 'student')}  •  $secilenTakimSayisi teams"),
                    style: TextStyle(color: sheetCtx.renk.metinIkincil, fontWeight: FontWeight.w700)),
                // ☆ tek başına keşfedilmiyordu (denetim 2026-11-28).
                Text(cev("★ kaptan · değiştirmek için isme dokun", "★ captain · tap a name to change"),
                    style: TextStyle(color: sheetCtx.renk.metinIkincil, fontSize: 13)),
                // Takasla da çözülemeyen element çatışması sessiz kalıyordu
                // (denetim #6 kura #16).
                if (takimBilgileri.any((t) => _elementCatismasiVar(t.oyuncular)))
                  Padding(
                    padding: const EdgeInsets.only(top: 4),
                    child: Text(cev("⚠ Bir takımda çatışan elementler kaldı; Yeniden Karıştır'ı dene.", "⚠ A team still has clashing elements. Try Shuffle Again."),
                        style: TextStyle(color: sheetCtx.renk.uyari, fontSize: 13, fontWeight: FontWeight.w700)),
                  ),
              ])),
              IconButton(
                icon: Icon(Icons.refresh_rounded, color: sheetCtx.renk.metin, size: 28),
                tooltip: cev("Yeniden Karıştır", "Shuffle Again"),
                style: IconButton.styleFrom(
                  backgroundColor: sheetCtx.renk.kart,
                  side: BorderSide(color: sheetCtx.renk.kenar, width: 2.5),
                  minimumSize: const Size(52, 52),
                ),
                onPressed: () { Navigator.pop(sheetCtx); _takimlariKur(); },
              ),
            ]),
          ),
          const Divider(),
          // Takım kartları: içeriğe göre boy, en çok 2 sütun. Sabit oranlı
          // ızgarada 1,5x yazıda oyuncular kesiliyor, 4 takımda kartların
          // yarısı boş kalıyordu (denetim #3).
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
              child: LayoutBuilder(builder: (context, c) {
                final sutun = takimBilgileri.length < 2 ? 1 : 2;
                final w = (c.maxWidth - 8 * (sutun - 1)) / sutun;
                return Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final t in takimBilgileri)
                      SizedBox(
                          width: w,
                          child: _dagilimKarti(t, efektifPuan, kaptanYap: (o) => setSheet(() => t.kaptan = o))),
                  ],
                );
              }),
            ),
          ),
          // Oyunu Başlat butonu
          Container(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
            child: SertGolgeli(
              // Sabit 56 px büyük yazıda yazıyı kesiyordu (Gemini orta #1).
              child: ConstrainedBox(
              constraints: const BoxConstraints(minWidth: double.infinity, minHeight: 56),
              child: ElevatedButton.icon(
                icon: const Icon(Icons.sports_rounded, size: 26),
                label: Text(cev("Oyunu Başlat", "Start Game"), style: TextStyle(fontSize: 20)),
                onPressed: () async {
                  // Çift dokunuşta iki onay penceresi açılıp kaptanlar iki
                  // kez sayılabiliyordu (denetim 2026-11-28).
                  if (baslatiliyor) return;
                  baslatiliyor = true;
                  try {
                  // Süren bir etkinlik varken onaysız üstüne yazılıyordu;
                  // Sınıflarım'daki "Etkinliği Bitir" ise onay istiyor (denetim O2).
                  if (MacDurumu().aktif) {
                    final onay = await showDialog<bool>(
                      context: sheetCtx,
                      builder: (c) => AlertDialog(
                        title: Text(cev('Süren etkinlik silinsin mi?', 'Discard the current activity?')),
                        content: Text(cev('Devam eden etkinliğin skoru ve süresi silinip yeni oyun başlatılacak.', 'The score and timer of the current activity will be cleared and a new game will start.')),
                        actions: [
                          TextButton(onPressed: () => Navigator.pop(c, false), child: Text(cev('Vazgeç', 'Cancel'))),
                          TextButton(
                            onPressed: () => Navigator.pop(c, true),
                            style: TextButton.styleFrom(foregroundColor: c.renk.tehlike),
                            child: Text(cev('Yeni oyunu başlat', 'Start new game')),
                          ),
                        ],
                      ),
                    );
                    if (onay != true || !sheetCtx.mounted || !mounted) return;
                  }
                  Navigator.pop(sheetCtx);
                  MacDurumu().macBaslat(widget.sinifId, takimBilgileri);
                  // Kaptanlık yalnız oyun başlayınca sayılır; Yeniden
                  // Karıştır'da çekilen kaptanlar sayılmaz.
                  unawaited(_db.kaptanliklariKaydet(widget.sinifId, [
                    for (final t in takimBilgileri)
                      if (t.kaptan != null) t.kaptan!,
                  ], atlananlar: [
                    for (var i = 0; i < takimBilgileri.length; i++)
                      if (otomatikKaptanlar[i] != null && otomatikKaptanlar[i]!.id != takimBilgileri[i].kaptan?.id)
                        otomatikKaptanlar[i]!,
                  ]).catchError((Object e) => debugPrint('kaptanlık kaydı: $e')));
                  unawaited(AnalyticsService.macBasladi(takimSayisi: secilenTakimSayisi, oyuncuSayisi: gelenler.length));
                  unawaited(Navigator.push<String>(context, MaterialPageRoute(
                    builder: (_) => SkorEkrani(takimlar: takimBilgileri),
                  )).then((sonuc) {
                    if (sonuc != 'geridon') MacDurumu().macBitir();
                    if (sonuc == 'bitir') unawaited(PuanServisi.etkinlikBitti());
                    setState(() {});
                  }));
                  } finally {
                    baslatiliyor = false;
                  }
                },
              ),
            ),
            ),
          ),
        ]),
      )),
    ).ignore();
  }

  Widget _dagilimKarti(TakimBilgi t, Map<String, int> efektifPuan, {required void Function(Ogrenci) kaptanYap}) {
    final r = context.renk;
    // Sarı formada beyaz metin 1,6:1'di (denetim Y4).
    final metin = AppTema.ustMetin(t.renk);
    // Gerçek puan toplamı; ±4 gürültülü iç puan öğretmeni şaşırtıyordu
    // (denetim #6 kura #8).
    final puan = t.oyuncular.fold<int>(0, (toplam, o) => toplam + o.puan);
    return Cikartma(
      kayma: 3,
      yaricap: 20,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: const EdgeInsets.fromLTRB(10, 10, 10, 8),
            decoration: BoxDecoration(
              color: t.renk,
              border: Border(bottom: BorderSide(color: r.kenar, width: 2)),
            ),
            child: Column(children: [
              Text(t.isim,
                  textAlign: TextAlign.center,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontFamily: AppTema.baslikFontu, color: metin, fontWeight: FontWeight.w600, fontSize: 18, height: 1.1)),
              const SizedBox(height: 2),
              // Tek satırda "(795 pu…" diye kesiliyordu (denetim #3).
              Text(cev("${renkGoster(t.renkAdi)} · ${t.oyuncular.length} kişi", "${renkGoster(t.renkAdi)} · ${adet(t.oyuncular.length, 'player')}"),
                  textAlign: TextAlign.center, style: TextStyle(color: metin, fontSize: 13, fontWeight: FontWeight.w700)),
              Text(cev("$puan puan", adet(puan, 'point')),
                  textAlign: TextAlign.center, style: TextStyle(color: metin, fontSize: 13, fontWeight: FontWeight.w800)),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 8),
            child: Column(children: [
              for (final o in t.oyuncular)
                Builder(builder: (_) {
                  final isKaptan = t.kaptan != null && o.id == t.kaptan!.id;
                  // Dokununca kaptan olur (sakat / o gün isteksiz öğrenci için).
                  return Semantics(
                    button: !isKaptan,
                    selected: isKaptan,
                    label: cev('${o.gorunenAd}${o.kaptanSayisi > 0 ? ', bu yıl ${o.kaptanSayisi} kez kaptan' : ''}'
                        '${isKaptan ? ', kaptan' : ', kaptan yapmak için dokun'}', '${o.gorunenAd}${o.kaptanSayisi > 0 ? ', captain ${adet(o.kaptanSayisi, 'time')} this year' : ''}${isKaptan ? ', captain' : ', tap to make captain'}'),
                    excludeSemantics: true,
                    onTap: isKaptan ? null : () => kaptanYap(o),
                    child: InkWell(
                    borderRadius: BorderRadius.circular(10),
                    onTap: isKaptan ? null : () => kaptanYap(o),
                    child: ConstrainedBox(
                    constraints: const BoxConstraints(minHeight: 44),
                    child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 3, horizontal: 2),
                    child: Row(children: [
                      Container(
                        width: 28, height: 28,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: AppTema.ogrenciRengi(o.id, _renkler),
                          shape: BoxShape.circle,
                          border: Border.all(color: AppTema.ana, width: 1.5),
                        ),
                        child: Text(basHarfler(o.gorunenAd),
                            textScaler: TextScaler.noScaling,
                            style: const TextStyle(
                                fontFamily: AppTema.baslikFontu, fontSize: 11, fontWeight: FontWeight.w600, color: AppTema.ana)),
                      ),
                      const SizedBox(width: 6),
                      CinsiyetSimgesi(o.isMale, boyut: 14),
                      const SizedBox(width: 2),
                      Expanded(
                        child: Text(o.gorunenAd,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: isKaptan ? FontWeight.w800 : FontWeight.w600,
                              color: r.metin,
                            )),
                      ),
                      // Eşleşme yalnız skor tablosunda görünüyordu (denetim O4).
                      if (o.eslesenIdler.isNotEmpty)
                        Padding(
                          padding: const EdgeInsets.only(left: 4),
                          child: Icon(Icons.link_rounded, size: 15, color: r.metinIkincil),
                        ),
                      // Bu yıl kaç kez kaptan oldu: "neden hep o?" sorusunun
                      // cevabı ekranda (Sabri 2026-11-29).
                      if (o.kaptanSayisi > 0)
                        Padding(
                          padding: const EdgeInsets.only(left: 4),
                          child: Text('${o.kaptanSayisi}×',
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: r.metinIkincil)),
                        ),
                      if (isKaptan)
                        Padding(
                          padding: const EdgeInsets.only(left: 2),
                          child: Icon(Icons.star_rounded, size: 17, color: r.uyari),
                        )
                      else
                        Padding(
                          padding: const EdgeInsets.only(left: 2),
                          // r.cizgi 1,4:1'di, görünmüyordu.
                          child: Icon(Icons.star_border_rounded, size: 17, color: r.ikonPasif),
                        ),
                    ]),
                  ))));
                }),
            ]),
          ),
        ],
      ),
    );
  }
}

/// "Hızlı Öğrenci Ekle" penceresinin kayıt durumu (pencereye özgü).
class _TopluKayitDurumu {
  bool kaydediyor = false;
  bool kaydedildi = false;
  bool taslakTemizlendi = false;
  String? hata;
  /// Cinsiyeti seçilmemiş diye kırmızı işaretlenen satırlar.
  Set<TopluOgrenciSatiri> cinsiyetEksik = {};
}
