import '../models/kontrol_kalemi.dart';
import '../models/ogrenci.dart';

/// Öğrencinin bir kalemdeki geçmişi: hangi gün kaç kez + tarihi bilinmeyen.
class KalemGecmisi {
  /// ISO gün ("2027-01-02") → kaç kez; en yeni gün önce.
  final Map<String, int> gunler;

  /// Tarih tutulmadan önce (2.0.5 öncesi) birikmiş sayaç.
  final int tarihsiz;

  const KalemGecmisi(this.gunler, this.tarihsiz);

  int get toplam => gunler.values.fold(tarihsiz, (a, b) => a + b);
}

Map<String, int> _yenidenEskiye(Map<String, int> m) =>
    Map.fromEntries(m.entries.toList()..sort((a, b) => b.key.compareTo(a.key)));

int _tarihliToplam(Ogrenci o, String id) =>
    o.kalemGecmisi.values.fold(0, (t, m) => t + ((m[id] ?? 0) > 0 ? m[id]! : 0));

/// [yoklamalar]: gün → o günün `kayitlar` haritası. Yoklamada eksik
/// işaretlenen günler ile karttan elle artırılanlar birleşir; gelmediği gün
/// eksik sayılmaz (liste ve kartla aynı kural).
KalemGecmisi kalemGecmisi(Ogrenci o, KontrolKalemi k, Map<String, Map> yoklamalar) {
  final gunler = <String, int>{};
  if (k.tip == KalemTipi.gunluk) {
    yoklamalar.forEach((gun, kayitlar) {
      final r = kayitlar[o.id];
      if (r is! Map || r['geldi'] == false) return;
      final kalemler = r['kalemler'];
      if (kalemler is Map && kalemler[k.id] == false) gunler[gun] = 1;
    });
  }
  var tarihli = 0;
  // Sayaçtan fazlası gösterilmez: 2.0.5 öncesi bir cihaz kartı silince geçmiş
  // kaydı kalıyordu (denetim #8). En yeni kayıttan düşülür (gecmisFarklari gibi).
  var fazla = _tarihliToplam(o, k.id) - o.kalemDeger(k.id);
  for (final gun in o.kalemGecmisi.keys.toList()..sort((a, b) => b.compareTo(a))) {
    var n = o.kalemGecmisi[gun]![k.id] ?? 0;
    if (n <= 0) continue;
    if (fazla > 0) {
      final d = n < fazla ? n : fazla;
      n -= d;
      fazla -= d;
      if (n == 0) continue;
    }
    tarihli += n;
    gunler[gun] = (gunler[gun] ?? 0) + n;
  }
  final tarihsiz = o.kalemDeger(k.id) - tarihli;
  return KalemGecmisi(_yenidenEskiye(gunler), tarihsiz > 0 ? tarihsiz : 0);
}

/// Gelmediği günler, en yeni önce.
KalemGecmisi yokGecmisi(Ogrenci o, Map<String, Map> yoklamalar) => KalemGecmisi(
    _yenidenEskiye({
      for (final e in yoklamalar.entries)
        if (e.value[o.id] case {'geldi': false}) e.key: 1,
    }),
    0);

/// Kartta değişen sayaçların gün bazında farkları: gün → kalem → fark.
/// Artış bugüne yazılır; azalış en yeni tarihli kayıttan başlayarak düşülür
/// (yanlış basılan "+" geri alınır), tarihli kayıt bitince kalan azalış
/// tarihsiz sayaca aittir, geçmişe yazılmaz.
///
/// [oncekiSayaclar] verilirse (kart açılırkenki sayaçlar) sayaçtan fazla kalmış
/// eski geçmiş kaydı da aynı yazmada temizlenir.
Map<String, Map<String, int>> gecmisFarklari(Ogrenci o, Map<String, int> farklar, String bugun,
    {Map<String, int>? oncekiSayaclar}) {
  final sonuc = <String, Map<String, int>>{};
  farklar.forEach((id, fark) {
    if (fark > 0) (sonuc[bugun] ??= {})[id] = fark;
    var kalan = fark < 0 ? -fark : 0;
    if (oncekiSayaclar != null) {
      final fazla = _tarihliToplam(o, id) - (oncekiSayaclar[id] ?? 0);
      if (fazla > 0) kalan += fazla;
    }
    if (kalan == 0) return;
    for (final gun in o.kalemGecmisi.keys.toList()..sort((a, b) => b.compareTo(a))) {
      final n = o.kalemGecmisi[gun]![id] ?? 0;
      if (n <= 0) continue;
      final d = n < kalan ? n : kalan;
      final m = sonuc[gun] ??= {};
      m[id] = (m[id] ?? 0) - d;
      if (m[id] == 0) m.remove(id);
      if ((kalan -= d) == 0) break;
    }
  });
  sonuc.removeWhere((_, m) => m.isEmpty);
  return sonuc;
}
