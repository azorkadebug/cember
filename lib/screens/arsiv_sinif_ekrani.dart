import 'package:flutter/material.dart';

import '../models/ogrenci.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import '../utils/egitim_yili.dart';
import '../utils/metin.dart';
import '../widgets/simgeler.dart';
import '../widgets/kalem_simgeleri.dart';
import '../utils/bekleyen_yazma.dart';
import '../dil.dart';

/// Geçmiş bir yılın sınıfı, salt okunur.
///
/// Arşivdeki sınıfta yoklama alınmaz, takım kurulmaz: öğretmen yalnız
/// kimin olduğunu görür, sınıfı bu yıla geri alır ya da siler. Öğrencileri
/// yeni sınıfa taşımak hedef sınıftaki "Geçen Yıldan Ekle" ile yapılır.
class ArsivSinifEkrani extends StatefulWidget {
  final String sinifId;
  final String sinifAd;
  final String egitimYili;
  const ArsivSinifEkrani({super.key, required this.sinifId, required this.sinifAd, required this.egitimYili});

  @override
  State<ArsivSinifEkrani> createState() => _ArsivSinifEkraniState();
}

class _ArsivSinifEkraniState extends State<ArsivSinifEkrani> {
  late final FirestoreService _db = FirestoreService(uid: AuthService().uid);
  late Future<List<Ogrenci>> _ogrenciler = _getir();

  Future<List<Ogrenci>> _getir() async =>
      (await _db.ogrencileriGetir(widget.sinifId))..sort((a, b) => trKarsilastir(a.gorunenAd, b.gorunenAd));

  Future<void> _buYilaAl() async {
    try {
      final gitti = await kuyrukluYaz(_db.sinifEgitimYiliniGuncelle(widget.sinifId, EgitimYili.simdiki));
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(gitti ? cev("${widget.sinifAd} bu yılın sınıflarına alındı.", "${widget.sinifAd} is back in this year's classes.") : kuyrukMesaji),
      ));
      Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(cev("Taşınamadı. ${FirestoreService.hataMesaji(e)}", "Couldn't move the class. ${FirestoreService.hataMesaji(e)}")),
        backgroundColor: AppTema.tehlike,
      ));
    }
  }

  Future<void> _sil() async {
    final onay = await showDialog<bool>(
      context: context,
      builder: (ctx) {
        final r = ctx.renk;
        return AlertDialog(
        title: Row(children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(color: r.yokZemin, borderRadius: BorderRadius.circular(10)),
            child: Icon(Icons.delete_forever_rounded, color: r.yokMetin),
          ),
          const SizedBox(width: 12),
          Expanded(child: Text(cev("Sınıf silinsin mi?", "Delete this class?"), style: TextStyle(fontWeight: FontWeight.w700))),
        ]),
        content: Text(
            cev("${widget.sinifAd} (${widget.egitimYili}) sınıfı, öğrencileri ve yoklama geçmişiyle birlikte kalıcı olarak silinecek. "
            "Bu yıla aktardığın öğrenciler etkilenmez.", "${widget.sinifAd} (${widget.egitimYili}), its students and its attendance history will be permanently deleted. Students you already copied to this year aren't affected."),
            style: TextStyle(color: r.metinGovde, height: 1.5)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(cev("İptal", "Cancel"))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: r.silDolgu,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(cev("Evet, Sil", "Yes, Delete")),
          ),
        ],
      );
      },
    );
    if (onay != true) return;
    try {
      await _db.sinifSil(widget.sinifId);
      if (mounted) Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(cev("Silinemedi. ${FirestoreService.hataMesaji(e)}", "Couldn't delete. ${FirestoreService.hataMesaji(e)}")),
        backgroundColor: AppTema.tehlike,
      ));
    }
  }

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
          Text(widget.sinifAd, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          Text(cev("Arşiv · ${widget.egitimYili}", "Archive · ${widget.egitimYili}"), style: const TextStyle(fontFamily: AppTema.govdeFontu, fontSize: 12, fontWeight: FontWeight.w600)),
        ]),
        actions: [
          PopupMenuButton<String>(
            tooltip: cev('Sınıf işlemleri', 'Class options'),
            onSelected: (s) => s == 'al' ? _buYilaAl() : _sil(),
            itemBuilder: (_) => [
              PopupMenuItem(
                value: 'al',
                child: ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(Icons.unarchive_rounded),
                  title: Text(cev('Bu Yıla Geri Al', 'Move Back to This Year')),
                ),
              ),
              PopupMenuItem(
                value: 'sil',
                child: ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(Icons.delete_rounded, color: r.tehlike),
                  title: Text(cev('Sınıfı Sil', 'Delete Class'), style: TextStyle(color: r.tehlike, fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ],
      ),
      body: Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
          child: FutureBuilder<List<Ogrenci>>(
            future: _ogrenciler,
            builder: (context, snap) {
              if (snap.hasError) {
                return Center(
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Text(cev("Öğrenciler okunamadı.", "Couldn't load students."), style: TextStyle(color: r.tehlike)),
                    TextButton(
                      onPressed: () => setState(() => _ogrenciler = _getir()),
                      child: Text(cev("Tekrar Dene", "Try Again")),
                    ),
                  ]),
                );
              }
              if (!snap.hasData) return Center(child: CircularProgressIndicator(color: r.vurgu));
              final liste = snap.data!;
              return ListView(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
                children: [
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(color: r.uyariZemin, borderRadius: BorderRadius.circular(12)),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Icon(Icons.inventory_2_rounded, size: 18, color: r.uyari),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                            cev("Bu sınıf arşivde ve salt okunur. Öğrencilerini yeni sınıflarına aktarmak için o sınıfta ⋮ menüsünden \"Geçen Yıldan Ekle\"yi kullan.", "This class is archived and read-only. To copy its students, open your new class and choose \"Add from Last Year\" in the ⋮ menu."),
                            style: TextStyle(fontSize: 13, color: r.uyari, height: 1.4)),
                      ),
                    ]),
                  ),
                  const SizedBox(height: 12),
                  Text(cev("${liste.length} öğrenci", adet(liste.length, 'student')),
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.1, color: r.metinUcuncul)),
                  const SizedBox(height: 8),
                  if (liste.isEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: 24),
                      child: Center(child: Text(cev("Bu sınıfta öğrenci yok.", "No students in this class."), style: TextStyle(color: r.metinUcuncul))),
                    ),
                  for (final o in liste)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Material(
                        color: r.kart,
                        borderRadius: BorderRadius.circular(12),
                        child: ListTile(
                          dense: true,
                          leading: CinsiyetSimgesi(o.isMale),
                          title: Text(o.gorunenAd, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                          trailing: o.saglikNotlari.isEmpty
                              ? null
                              : const OzelSimgeWidget(OzelSimge.saglik, size: 18, color: Colors.teal),
                        ),
                      ),
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}
