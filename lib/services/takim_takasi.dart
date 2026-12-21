import '../models/ogrenci.dart';

/// Takımlar kurulduktan sonra çatışan elementleri (ateş–su, toprak–hava)
/// aynı cinsiyetten iki öğrenciyi takas ederek ayırır.
///
/// Dağıtım kızları ve erkekleri ayrı ayrı yerleştiriyor; sular kız,
/// ateşler erkekse sular önce iki takıma bölünüyor ve ateşin gidecek
/// çatışmasız takımı kalmıyordu (denetim #4: 2 ateş + 2 su, 6/6 çatışma).
/// Takas kişi sayısını ve kız/erkek dağılımını değiştirmez; eşli
/// öğrencilere dokunmaz. Aynı çatışma azalışını veren takaslardan puan
/// dengesini en az bozanı seçilir.
void catismalariTakasla(List<List<Ogrenci>> takimlar, Map<String, int> puan) {
  int catisma(Iterable<Ogrenci> t) {
    final l = t.where((o) => o.element != null).toList();
    var c = 0;
    for (var i = 0; i < l.length; i++) {
      for (var j = i + 1; j < l.length; j++) {
        if (ElementSistemi.catisir(l[i].element, l[j].element)) c++;
      }
    }
    return c;
  }

  int toplam(List<Ogrenci> t) => t.fold(0, (s, o) => s + (puan[o.id] ?? o.puan));
  int tumCatisma() => takimlar.fold(0, (s, t) => s + catisma(t));

  // Aynı cinsiyetten, eşsiz iki öğrencinin takası (takım a/i ↔ takım b/j).
  Iterable<(int, int, int, int)> takaslar() sync* {
    for (var a = 0; a < takimlar.length; a++) {
      for (var b = a + 1; b < takimlar.length; b++) {
        for (var i = 0; i < takimlar[a].length; i++) {
          final x = takimlar[a][i];
          if (x.eslesenIdler.isNotEmpty) continue;
          for (var j = 0; j < takimlar[b].length; j++) {
            final y = takimlar[b][j];
            if (y.isMale != x.isMale || y.eslesenIdler.isNotEmpty) continue;
            if (x.element == null && y.element == null) continue;
            if (x.element == y.element) continue;
            yield (a, i, b, j);
          }
        }
      }
    }
  }

  void uygula((int, int, int, int) t) {
    final (a, i, b, j) = t;
    final x = takimlar[a][i];
    takimlar[a][i] = takimlar[b][j];
    takimlar[b][j] = x;
  }

  // Puan dengesi: en güçlü ve en zayıf takım arasındaki fark.
  int dengesizlik() {
    final t = takimlar.map(toplam).toList();
    return t.isEmpty ? 0 : t.reduce((a, b) => a > b ? a : b) - t.reduce((a, b) => a < b ? a : b);
  }

  for (var tur = 0; tur < 200; tur++) {
    final simdi = tumCatisma();
    if (simdi == 0) return;
    // 1) Tek takas. 2) Tek takas çözmüyorsa iki takas birden: her takımda
    // birer su+ateş kalınca tek takas hep 1+1→0+2 verip reddediliyordu,
    // sözü verilen "hep farklı takım" bozuluyordu (denetim #6 kura #1:
    // 2 takım, 6K/6E, 2 su kız + 2 ateş erkek).
    List<(int, int, int, int)>? enIyi;
    var enIyiKazanc = 0;
    var enIyiDenge = 1 << 30;
    void dene(List<(int, int, int, int)> adimlar) {
      final kazanc = simdi - tumCatisma();
      if (kazanc <= 0) return;
      final denge = dengesizlik();
      if (kazanc > enIyiKazanc || (kazanc == enIyiKazanc && denge < enIyiDenge)) {
        enIyi = List.of(adimlar);
        enIyiKazanc = kazanc;
        enIyiDenge = denge;
      }
    }

    final tekler = takaslar().toList();
    for (final t in tekler) {
      uygula(t);
      dene([t]);
      uygula(t); // geri al
    }
    if (enIyi == null) {
      for (var k = 0; k < tekler.length; k++) {
        final t1 = tekler[k];
        uygula(t1);
        for (var m = k + 1; m < tekler.length; m++) {
          final t2 = tekler[m];
          // Aynı öğrenciye iki kez dokunma.
          if ({(t1.$1, t1.$2), (t1.$3, t1.$4)}.intersection({(t2.$1, t2.$2), (t2.$3, t2.$4)}).isNotEmpty) continue;
          uygula(t2);
          dene([t1, t2]);
          uygula(t2);
        }
        uygula(t1);
      }
    }
    final secilen = enIyi;
    if (secilen == null) return;
    secilen.forEach(uygula);
  }
}
