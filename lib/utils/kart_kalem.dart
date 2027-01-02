import '../models/kontrol_kalemi.dart';
import '../models/ogrenci.dart';

/// Bir kalemin ekranda görünen sayısı: kalıcı sayaç + bugünkü yoklamada
/// eksik işaretlendiyse 1. Liste ve öğrenci kartı AYNI sayıyı gösterir;
/// eskiden listede kıyafet simgesi çıkıyor, kartta "0" yazıyordu (Sabri,
/// 2027-01-02). Sayaç türündeki kalem yoklamada işaretlenmez.
int kalemToplami(Ogrenci o, KontrolKalemi k, Set<String> bugunEksik) =>
    o.kalemDeger(k.id) + (k.tip == KalemTipi.gunluk && bugunEksik.contains(k.id) ? 1 : 0);

/// Öğrenci kartı açıkken bugünkü yoklama işaretlerinin izi.
///
/// "−" önce bugünkü işareti kaldırır, sonra kalıcı sayacı düşürür; "+" kartta
/// kaldırılmış işareti geri koyar, yoksa sayacı artırır. Her düğme ötekinin
/// son adımını geri alır: "+" sonra "−" işareti silip sayacı 1 bırakıyordu
/// (denetim #8). Yoklama yalnız
/// Kaydet'te yazılır ([yoklamaKaydi]); iptalde hiçbir şey değişmez.
class KartKalemIzi {
  final Set<String> ilkEksik;
  final Set<String> eksik;

  /// Bu kartta kalıcı sayaca eklenen (+) ya da ondan düşülen (−) miktar.
  final Map<String, int> _sayacFarki = {};

  KartKalemIzi(Set<String> bugunEksik)
      : ilkEksik = Set.unmodifiable(bugunEksik),
        eksik = {...bugunEksik};

  bool get degisti => eksik.length != ilkEksik.length;

  void degistir(Ogrenci o, KontrolKalemi k, int delta) {
    if (k.tip == KalemTipi.gunluk) {
      final fark = _sayacFarki[k.id] ?? 0;
      if (delta < 0 && fark <= 0 && eksik.remove(k.id)) return;
      if (delta > 0 && fark >= 0 && ilkEksik.contains(k.id) && eksik.add(k.id)) return;
    }
    final once = o.kalemDeger(k.id);
    o.kalemArti(k.id, delta);
    _sayacFarki[k.id] = (_sayacFarki[k.id] ?? 0) + o.kalemDeger(k.id) - once;
  }

  /// Bugünün yoklama belgesine birleştirilecek kayıt: yalnız kaldırılan
  /// kalemler (`geldi` ve öbür kalemler başka cihazda değişmiş olabilir).
  Map<String, dynamic> yoklamaKaydi(String ogrenciId) => {
        ogrenciId: {
          'kalemler': {for (final id in ilkEksik.difference(eksik)) id: true},
        },
      };
}
