/// Türkçe'ye duyarlı metin yardımcıları.
///
/// Dart'ın `toLowerCase()`'i "İ"yi "i̇" (i + birleşik nokta), "I"yı "i"
/// yapar; "İrem" araması "irem" ile eşleşmez, sıralamada Ş ve Ç sona düşer.
library;

import '../dil.dart';

String trKucult(String s) => s.replaceAll('İ', 'i').replaceAll('I', 'ı').toLowerCase();

/// `trKucult`'un tersi: "i" → "İ", "ı" → "I".
String trBuyut(String s) => s.replaceAll('i', 'İ').replaceAll('ı', 'I').toUpperCase();

/// Arama, sıralama ve baş harfler için geçerli dile göre küçük/büyük harf.
/// İngilizcede "Ivy" → "ivy"; Türkçe adlardaki "ı" da "i" ile bulunur.
String kucult(String s) => DilTercihi.ingilizce
    ? s.replaceAll('İ', 'i').toLowerCase().replaceAll('ı', 'i')
    : trKucult(s);

String buyut(String s) => DilTercihi.ingilizce ? s.toUpperCase() : trBuyut(s);

/// "Ayşe Yılmaz" → "AY", "Can" → "C" (Türkçe büyük harf). Liste, yoklama ve
/// takım dağılımındaki baş harf yuvarlakları için.
String basHarfler(String ad) {
  final parca = ad.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
  if (parca.isEmpty) return '?';
  final ilk = String.fromCharCodes(parca.first.runes.take(1));
  final son = parca.length > 1 ? String.fromCharCodes(parca.last.runes.take(1)) : '';
  return buyut('$ilk$son');
}

const _sira = 'aâbcçdefgğhıiîjklmnoöpqrsştuüûvwxyz';

/// Türk alfabesine göre karşılaştırma (a < b → negatif). Harf dışı
/// karakterler kod noktasıyla sıralanır.
int trKarsilastir(String a, String b) {
  final x = kucult(a), y = kucult(b);
  final n = x.length < y.length ? x.length : y.length;
  for (var i = 0; i < n; i++) {
    if (x[i] == y[i]) continue;
    final ix = _sira.indexOf(x[i]), iy = _sira.indexOf(y[i]);
    if (ix >= 0 && iy >= 0) return ix - iy;
    // Harf dışı (rakam, tire, boşluk) harften önce gelir: "5-A" < "5S".
    if (ix >= 0) return 1;
    if (iy >= 0) return -1;
    return x.codeUnitAt(i) - y.codeUnitAt(i);
  }
  return x.length - y.length;
}
