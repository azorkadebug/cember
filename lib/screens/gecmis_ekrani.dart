import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../dil.dart';
import '../models/kontrol_kalemi.dart';
import '../models/ogrenci.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import '../utils/kalem_gecmisi.dart';
import '../utils/metin.dart';
import '../widgets/cikartma.dart';
import '../widgets/kalem_simgeleri.dart';

/// "Kıyafetini hangi günler getirmedi, sarı kartı ne zaman aldı?"
/// (Sabri, 2027-01-02). Salt okunur.
///
/// [ogrenciId] verilirse o öğrencinin bütün kalemleri; verilmezse sınıf:
/// üstten kalem seçilir, en çok eksiği olan en üstte.
class GecmisEkrani extends StatefulWidget {
  final String sinifId;
  final String? sinifAd;
  final List<KontrolKalemi> kalemler;
  final String? ogrenciId;

  /// Testler için.
  final FirestoreService? db;
  const GecmisEkrani({super.key, required this.sinifId, this.sinifAd, required this.kalemler, this.ogrenciId, this.db});

  @override
  State<GecmisEkrani> createState() => _GecmisEkraniState();
}

class _GecmisEkraniState extends State<GecmisEkrani> {
  late final FirestoreService _db = widget.db ?? FirestoreService(uid: AuthService().uid);
  late Future<(List<Ogrenci>, Map<String, Map>)> _veri = _getir();

  /// Seçili kalem; null: "Gelmedi".
  late KontrolKalemi? _secili = widget.kalemler.firstOrNull;

  Future<(List<Ogrenci>, Map<String, Map>)> _getir() async {
    final (ogrenciler, yoklamalar) = await (
      _db.ogrencileriGetir(widget.sinifId),
      _db.yoklamaGecmisi(widget.sinifId),
    ).wait;
    ogrenciler.sort((a, b) => trKarsilastir(a.gorunenAd, b.gorunenAd));
    return (
      ogrenciler,
      {
        for (final y in yoklamalar)
          if (y['kayitlar'] case final Map k) y['tarih'] as String: k,
      },
    );
  }

  KalemGecmisi _gecmis(Ogrenci o, KontrolKalemi? k, Map<String, Map> y) =>
      k == null ? yokGecmisi(o, y) : kalemGecmisi(o, k, y);

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    return Scaffold(
      backgroundColor: r.sayfa,
      appBar: AppBar(
        backgroundColor: r.sayfa,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
        foregroundColor: r.metin,
        elevation: 0,
        title: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(cev('Öğrenci Geçmişi', 'Student History'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          if (widget.sinifAd != null)
            Text(widget.sinifAd!,
                style: const TextStyle(fontFamily: AppTema.govdeFontu, fontSize: 13, fontWeight: FontWeight.w600)),
        ]),
      ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 720),
            child: FutureBuilder(
              future: _veri,
              builder: (context, s) {
                if (s.connectionState == ConnectionState.done && s.hasError) return _hata();
                if (!s.hasData) return const Center(child: CircularProgressIndicator());
                final (ogrenciler, yoklamalar) = s.data!;
                if (widget.ogrenciId == null) return _sinif(ogrenciler, yoklamalar);
                final o = ogrenciler.where((o) => o.id == widget.ogrenciId).firstOrNull;
                return o == null ? _bos(cev('Öğrenci bulunamadı.', 'Student not found.')) : _ogrenci(o, yoklamalar);
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _bos(String metin) => Padding(
        padding: const EdgeInsets.all(28),
        child: Text(metin,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 16, height: 1.4, fontWeight: FontWeight.w700, color: context.renk.metinIkincil)),
      );

  Widget _hata() => Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        _bos(cev('Geçmiş yüklenemedi. İnternetini kontrol et.', "Couldn't load the history. Check your internet.")),
        ElevatedButton(
          onPressed: () => setState(() {
            _veri = _getir();
          }),
          child: Text(cev('Tekrar dene', 'Try again')),
        ),
      ]);

  Widget _simge(KontrolKalemi? k) => k == null
      ? Icon(Icons.event_busy_rounded, size: 24, color: context.renk.metin)
      : KalemCikartmasi(k.ikon, boyut: 26);

  Widget _sinif(List<Ogrenci> ogrenciler, Map<String, Map> yoklamalar) {
    final satirlar = [for (final o in ogrenciler) (o, _gecmis(o, _secili, yoklamalar))];
    // Sıralama kararlı olsun: eşitlikte alfabetik sıra.
    final olanlar = satirlar.where((s) => s.$2.toplam > 0).toList()
      ..sort((a, b) {
        final f = b.$2.toplam.compareTo(a.$2.toplam);
        return f != 0 ? f : trKarsilastir(a.$1.gorunenAd, b.$1.gorunenAd);
      });
    final temiz = satirlar.length - olanlar.length;
    final renkler = AppTema.ogrenciRenkHaritasi(ogrenciler.map((o) => o.id));
    return ListView(padding: const EdgeInsets.fromLTRB(16, 8, 20, 28), children: [
      Wrap(spacing: 8, runSpacing: 4, children: [
        for (final k in <KontrolKalemi?>[...widget.kalemler, null])
          ChoiceChip(
            showCheckmark: false,
            selected: k?.id == _secili?.id,
            selectedColor: const Color(0xFFFFD84D),
            avatar: k == null
                ? Icon(Icons.event_busy_rounded, size: 18, color: k?.id == _secili?.id ? AppTema.ana : context.renk.metin)
                : null,
            label: Text(k?.ad ?? cev('Gelmedi', 'Absent'),
                style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: k?.id == _secili?.id ? AppTema.ana : context.renk.metin)),
            onSelected: (_) => setState(() => _secili = k),
          ),
      ]),
      const SizedBox(height: 12),
      if (olanlar.isEmpty)
        _bos(ogrenciler.isEmpty ? cev('Bu sınıfta öğrenci yok.', 'This class has no students.') : cev('Kimsede kayıt yok.', 'Nothing recorded for anyone.')),
      for (final (o, g) in olanlar)
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: _kart(
            bas: Container(
              width: 40,
              height: 40,
              alignment: Alignment.center,
              decoration: ShapeDecoration(
                color: AppTema.ogrenciRengi(o.id, renkler),
                shape: const CircleBorder(side: BorderSide(color: AppTema.ana, width: 2)),
              ),
              child: Text(basHarfler(o.gorunenAd),
                  textScaler: TextScaler.noScaling,
                  style: const TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 15, fontWeight: FontWeight.w600, color: AppTema.ana)),
            ),
            baslik: o.gorunenAd,
            g: g,
          ),
        ),
      if (olanlar.isNotEmpty && temiz > 0)
        _bos(cev('Diğer $temiz öğrencide kayıt yok.', 'Nothing recorded for the other ${adet(temiz, 'student')}.')),
    ]);
  }

  Widget _ogrenci(Ogrenci o, Map<String, Map> yoklamalar) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 20, 28),
        children: [
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Text(o.gorunenAd,
                style: TextStyle(fontFamily: AppTema.baslikFontu, fontSize: 24, fontWeight: FontWeight.w600, color: context.renk.metin)),
          ),
          for (final k in <KontrolKalemi?>[...widget.kalemler, null])
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _kart(
                bas: SizedBox(width: 30, child: Center(child: _simge(k))),
                baslik: switch (k) {
                  null => cev('Gelmedi', 'Absent'),
                  KontrolKalemi(tip: KalemTipi.sayac) => k.ad,
                  _ => cev('${k.ad} (eksik)', '${k.ad} (missing)'),
                },
                g: _gecmis(o, k, yoklamalar),
              ),
            ),
        ],
      );

  Widget _kart({required Widget bas, required String baslik, required KalemGecmisi g}) {
    final r = context.renk;
    return Cikartma(
      kayma: 3,
      yaricap: 20,
      dolgu: const EdgeInsets.all(14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          bas,
          const SizedBox(width: 10),
          Expanded(
            child: Text(baslik,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: r.metin)),
          ),
          const SizedBox(width: 8),
          Text(g.toplam == 0 ? cev('hiç', 'none') : cev('${g.toplam} kez', adet(g.toplam, 'time')),
              style: TextStyle(
                  fontFamily: AppTema.baslikFontu,
                  fontSize: 17,
                  fontWeight: FontWeight.w600,
                  color: g.toplam == 0 ? r.metinIkincil : r.metin)),
        ]),
        if (g.toplam > 0) ...[
          const SizedBox(height: 10),
          Wrap(spacing: 6, runSpacing: 6, children: [
            for (final e in g.gunler.entries) _gun(_tarih(e.key) + (e.value > 1 ? ' ×${e.value}' : '')),
            if (g.tarihsiz > 0) _gun(cev('tarihi kayıtlı değil: ${g.tarihsiz}', 'no date recorded: ${g.tarihsiz}'), soluk: true),
          ]),
        ],
      ]),
    );
  }

  Widget _gun(String metin, {bool soluk = false}) {
    final r = context.renk;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: ShapeDecoration(
        color: soluk ? null : r.sayfa,
        shape: StadiumBorder(side: BorderSide(color: soluk ? r.cizgi : r.kenar, width: 1.5)),
      ),
      child: Text(metin,
          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: soluk ? r.metinIkincil : r.metin)),
    );
  }

  /// "12 Eki Pzt"; bozuk anahtar olduğu gibi.
  static String _tarih(String gun) {
    final t = DateTime.tryParse(gun);
    return t == null ? gun : DateFormat(cev('d MMM EEE', 'EEE, MMM d'), dilKodu).format(t);
  }
}
