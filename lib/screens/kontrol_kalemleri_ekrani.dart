import 'package:flutter/material.dart';
import '../widgets/cikartma.dart';
import '../widgets/girdi.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import '../widgets/kalem_simgeleri.dart';
import '../models/kontrol_kalemi.dart';
import '../services/firestore_service.dart';
import '../services/auth_service.dart';
import '../utils/bekleyen_yazma.dart';
import '../dil.dart';

/// Sınıfın kontrol/yoklama kalemlerini düzenleme ekranı.
/// Öğretmen kalem ekler/siler/adlandırır, türünü (günlük/sayaç) ve ikonunu seçer.
class KontrolKalemleriEkrani extends StatefulWidget {
  final String sinifId;
  final List<KontrolKalemi> kalemler;
  const KontrolKalemleriEkrani({super.key, required this.sinifId, required this.kalemler});

  @override
  State<KontrolKalemleriEkrani> createState() => _KontrolKalemleriEkraniState();
}

class _KontrolKalemleriEkraniState extends State<KontrolKalemleriEkrani> {
  late final FirestoreService _db;
  late List<KontrolKalemi> _kalemler;
  bool _kaydediyor = false;
  /// Ekleme/silme/düzenleme/sıralama sonrası true. Geri tuşunda kaydedilmemiş
  /// değişiklik uyarısı vermek için — eskiden geri ok her şeyi sessizce atıyordu.
  bool _kirli = false;

  static Map<String, String> get _ikonAdlari => {
    'check': cev('Onay', 'Check'), 'shirt': cev('Forma', 'Jersey'), 'shoe': cev('Ayakkabı', 'Sports Shoes'), 'card': cev('Kart', 'Card'),
    'brush': cev('Fırça', 'Brush'), 'palette': cev('Boya paleti', 'Paint palette'), 'book': cev('Kitap', 'Book'), 'notebook': cev('Defter', 'Notebook'),
    'music': cev('Müzik', 'Music'), 'homework': cev('Ödev', 'Homework'), 'pencil': cev('Kalem', 'Pencil'), 'ruler': cev('Cetvel', 'Ruler'),
  };
  static const _ikonSecenekleri = [
    'check', 'shirt', 'shoe', 'card', 'brush', 'palette',
    'book', 'notebook', 'music', 'homework', 'pencil', 'ruler',
  ];

  @override
  void initState() {
    super.initState();
    _db = FirestoreService(uid: AuthService().uid);
    _kalemler = widget.kalemler.map((k) => k.copyWith()).toList();
  }

  Future<void> _kaydet() async {
    setState(() => _kaydediyor = true);
    // sira'yı mevcut listeye göre yeniden numarala
    final sirali = <KontrolKalemi>[
      for (var i = 0; i < _kalemler.length; i++) _kalemler[i].copyWith(sira: i),
    ];
    try {
      final gitti = await kuyrukluYaz(_db.kontrolKalemleriGuncelle(widget.sinifId, sirali));
      if (!gitti && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(kuyrukMesaji)));
      }
      if (mounted) Navigator.pop(context, sirali);
    } catch (e) {
      if (mounted) {
        setState(() => _kaydediyor = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(cev('Kaydedilemedi, tekrar dene.', "Couldn't save. Try again.")),
          backgroundColor: AppTema.tehlike,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        ));
      }
    }
  }

  void _kalemDuzenle({KontrolKalemi? mevcut, int? index}) {
    final adCtrl = TextEditingController(text: mevcut?.ad ?? '');
    KalemTipi tip = mevcut?.tip ?? KalemTipi.gunluk;
    String ikon = mevcut?.ikon ?? 'check';

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setLocal) {
          final r = context.renk;
          return AlertDialog(
          title: Text(mevcut == null ? cev('Kalem Ekle', 'Add Item') : cev('Kalemi Düzenle', 'Edit Item'),
              style: const TextStyle(fontWeight: FontWeight.w700)),
          content: SingleChildScrollView(
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              TextField(
                controller: adCtrl,
                autofocus: true,
                textCapitalization: TextCapitalization.sentences,
                maxLength: GirdiSiniri.kalemAdi,
                buildCounter: gizliSayac,
                decoration: InputDecoration(
                  hintText: cev('Örn: Kitap, Boya, Sarı Kart...', 'E.g. Book, Paint, Yellow Card...'),
                ),
              ),
              const SizedBox(height: 16),
              Text(cev('Tür', 'Type'), style: TextStyle(fontWeight: FontWeight.w600, color: r.metinGovde, fontSize: 13)),
              const SizedBox(height: 6),
              Row(children: [
                _tipChip(cev('Günlük ✓/✗', 'Daily ✓/✗'), tip == KalemTipi.gunluk, () => setLocal(() => tip = KalemTipi.gunluk)),
                const SizedBox(width: 8),
                _tipChip(cev('Sayaç', 'Counter'), tip == KalemTipi.sayac, () => setLocal(() => tip = KalemTipi.sayac)),
              ]),
              const SizedBox(height: 6),
              Text(
                tip == KalemTipi.gunluk
                    ? cev('Her ders "getirdi mi?" olarak işaretlenir (kitap, boya...).', 'Marked each lesson as brought or missing (book, paint...).')
                    : cev('Sezon boyu birikir (sarı kart, olumsuz davranış...).', 'Adds up over the school year (yellow card, misbehavior...).'),
                style: TextStyle(color: r.metinIkincil, fontSize: 12),
              ),
              const SizedBox(height: 16),
              Text(cev('İkon', 'Icon'), style: TextStyle(fontWeight: FontWeight.w600, color: r.metinGovde, fontSize: 13)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8, runSpacing: 8,
                children: _ikonSecenekleri.map((anahtar) {
                  final secili = anahtar == ikon;
                  // VoiceOver 12 simgeyi etiketsiz okuyordu (denetim #6 görsel #9).
                  return Semantics(
                    button: true,
                    selected: secili,
                    label: _ikonAdlari[anahtar] ?? anahtar,
                    excludeSemantics: true,
                    child: GestureDetector(
                    onTap: () => setLocal(() => ikon = anahtar),
                    child: Container(
                      width: 44, height: 44,
                      decoration: BoxDecoration(
                        color: secili ? (r.vurguZemin) : r.yuzeyAna,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: secili ? r.vurgu : Colors.transparent, width: 2),
                      ),
                      child: KalemSimgesi(anahtar, color: secili ? (r.vurguKoyu) : r.ikonAna, size: 22),
                    ),
                  ));
                }).toList(),
              ),
            ]),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text(cev('İptal', 'Cancel'), style: TextStyle(color: r.metinIkincil)),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: r.vurgu, foregroundColor: r.vurguMetin,
              ),
              onPressed: () {
                final ad = adCtrl.text.trim();
                if (ad.isEmpty) return;
                setState(() {
                  _kirli = true;
                  if (mevcut == null) {
                    _kalemler.add(KontrolKalemi(
                      id: 'k_${DateTime.now().microsecondsSinceEpoch}',
                      ad: ad, ikon: ikon, tip: tip, sira: _kalemler.length,
                    ));
                  } else {
                    _kalemler[index!] = mevcut.copyWith(ad: ad, ikon: ikon, tip: tip);
                  }
                });
                Navigator.pop(context);
              },
              child: Text(cev('Tamam', 'OK'), style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        );
        },
      ),
    ).then((_) => adCtrl.dispose());
  }

  Widget _tipChip(String label, bool secili, VoidCallback onTap) {
    final r = context.renk;
    return MergeSemantics(child: Semantics(button: true, selected: secili, child: _tipChipGovde(r, label, secili, onTap)));
  }

  Widget _tipChipGovde(CemberRenkleri r, String label, bool secili, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        // ~34 px'ti; dokunma hedefi en az 44 (Gemini Y7).
        constraints: const BoxConstraints(minHeight: 44),
        alignment: Alignment.center,
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: secili ? r.vurgu : r.yuzeyGri,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Text(label, style: TextStyle(
          color: secili ? r.vurguMetin : (r.metinGovde),
          fontWeight: FontWeight.w600, fontSize: 13,
        )),
      ),
    );
  }

  /// Geri çıkmadan önce kaydedilmemiş değişiklik varsa sorar.
  Future<bool> _cikisOnayi() async {
    final cikilsin = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(cev('Kaydedilmemiş değişiklikler', 'Unsaved changes')),
        content: Text(cev('Kalemlerde yaptığın değişiklikler kaydedilmedi. Çıkarsan kaybolacak.', "Your changes to the items aren't saved. They'll be lost if you leave.")),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(cev('Vazgeç', 'Cancel')),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(cev('Kaydetmeden çık', 'Leave without saving'), style: TextStyle(color: ctx.renk.tehlike, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
    return cikilsin ?? false;
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_kirli,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        if (await _cikisOnayi() && mounted) {
          if (context.mounted) Navigator.pop(context);
        }
      },
      child: _govde(),
    );
  }

  Widget _govde() {
    final r = context.renk;
    return Scaffold(
      backgroundColor: r.sayfa,
      appBar: AppBar(
        backgroundColor: r.sayfa,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
        foregroundColor: r.metin,
        title: Text(cev('Kontrol Kalemleri', 'Checklist Items')),
        actions: [
          TextButton(
            onPressed: _kaydediyor ? null : _kaydet,
            child: _kaydediyor
                ? SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: r.metin))
                : Text(cev('Kaydet', 'Save'), style: TextStyle(color: r.vurguKoyu, fontSize: 17, fontWeight: FontWeight.w800)),
          ),
        ],
      ),
      body: _kalemler.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Icon(Icons.checklist_rounded, size: 64, color: r.bosDurumIkonu),
                  const SizedBox(height: 16),
                  Text(cev('Henüz kalem yok', 'No items yet'), style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: r.metinIkincil)),
                  const SizedBox(height: 6),
                  Text(cev('Aşağıdaki "Kalem Ekle" ile branşına uygun kalemler ekle\n(kitap, boya, forma, sarı kart...).', 'Use "Add Item" below to add items for your subject\n(book, paint, PE uniform, yellow card...).'),
                      textAlign: TextAlign.center, style: TextStyle(color: r.metinUcuncul)),
                ]),
              ),
            )
          // 1440 px'te kartlar tam genişlikti; sil/tutamak isimden 1250 px
          // uzaktaydı (denetim O5).
          : Align(
              alignment: Alignment.topCenter,
              child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: AppTema.icerikMaxGenislik),
              child: ReorderableListView.builder(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
              itemCount: _kalemler.length,
              // Flutter masaüstü/web'de kendi sürükleme tutamağını satırın
              // sağına otomatik bindiriyordu; aşağıdaki elle eklenen ikonla
              // üst üste iki tutamak görünüyor, üstelik elle eklenen olan
              // hiçbir listener'a sarılı olmadığı için çalışmıyordu.
              buildDefaultDragHandles: false,
              onReorder: (eski, yeni) => setState(() {
                _kirli = true;
                if (yeni > eski) yeni--;
                final k = _kalemler.removeAt(eski);
                _kalemler.insert(yeni, k);
              }),
              itemBuilder: (context, i) {
                final k = _kalemler[i];
                return Padding(
                  key: ValueKey(k.id),
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Cikartma(kayma: 3, kenarKalinligi: 2, yaricap: 18, child: ListTile(
                    onTap: () => _kalemDuzenle(mevcut: k, index: i),
                    leading: SizedBox(width: 34, child: Center(child: KalemCikartmasi(k.ikon, boyut: 30))),
                    title: Text(k.ad, style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text(k.tip == KalemTipi.sayac ? cev('Sayaç', 'Counter') : cev('Günlük ✓/✗', 'Daily ✓/✗'),
                        style: TextStyle(color: r.metinIkincil, fontSize: 12)),
                    trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                      IconButton(
                        icon: Icon(Icons.delete_outline_rounded, color: r.tehlike),
                        tooltip: cev('Kalemi sil', 'Delete item'),
                        onPressed: () => setState(() {
                          _kirli = true;
                          _kalemler.removeAt(i);
                        }),
                      ),
                      // Tek ve gerçekten sürükleyen tutamak.
                      Semantics(
                        label: cev('${k.ad} sırasını değiştirmek için basılı tutup sürükle', 'Press and hold, then drag to reorder ${k.ad}'),
                        excludeSemantics: true,
                        child: ReorderableDragStartListener(
                          index: i,
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
                            child: Icon(Icons.drag_handle_rounded, color: r.metinIkincil),
                          ),
                        ),
                      ),
                    ]),
                  )),
                );
              },
            ),
              ),
            ),
      floatingActionButton: SertGolgeli(child: FloatingActionButton.extended(
        backgroundColor: r.vurgu,
        foregroundColor: r.vurguMetin,
        onPressed: () => _kalemDuzenle(),
        icon: const Icon(Icons.add_rounded),
        label: Text(cev('Kalem Ekle', 'Add Item')),
      )),
    );
  }
}
