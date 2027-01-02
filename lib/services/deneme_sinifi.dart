import '../models/ogrenci.dart';
import '../dil.dart';

/// Yeni öğretmen Sınıflarım'ı bomboş görmesin diye kurulan "Deneme Sınıfı"
/// (Sabri, 2026-10-06). Adlar uydurma; her özelliğin bir örneği var:
/// element (ateş/su), eşli ikili, sarı kart, kıyafet eksiği, rozet, not.
class DenemeSinifi {
  static String get ad => cev('Deneme Sınıfı', 'Sample Class');

  /// [idler] en az 12 benzersiz belge kimliği (eşleştirme için önceden
  /// üretilir).
  static List<Ogrenci> ogrenciler(List<String> idler) {
    assert(idler.length >= 12);
    Ogrenci o(int i, String ad, bool erkek, int puan,
            {String? element, List<String>? es, Map<String, int>? kalem, String not = '', List<Map<String, dynamic>>? rozet}) =>
        Ogrenci(
          id: idler[i],
          ad: ad,
          isMale: erkek,
          puan: puan,
          element: element,
          eslesenIdler: es,
          kalemSayaclari: kalem,
          not: not,
          rozetler: rozet,
        );
    return [
      o(0, cev('Elif Yıldırım', 'Emma Parker'), false, 112, element: 'su'),
      o(1, cev('Zeynep Aksoy', 'Olivia Reed'), false, 100,
          not: cev('Bu bir örnek not. Notları diğer öğretmenler göremez; listede öğrencinin satırına basılı tutarak hızlı not ekleyebilirsin.', "This is a sample note. Other teachers can't see your notes; press and hold a student's row in the list to add a quick note.")),
      o(2, cev('Defne Kaya', 'Ava Brooks'), false, 95, element: 'su'),
      o(3, cev('Ecrin Demir', 'Mia Foster'), false, 105, rozet: [{'rozet': 'lider', 'tarih': '01.10.2026'}]),
      o(4, cev('Ada Şahin', 'Lily Carter'), false, 98, es: [idler[5]]),
      o(5, cev('Nehir Polat', 'Chloe Bennett'), false, 103, es: [idler[4]]),
      o(6, cev('Kerem Arslan', 'Liam Walker'), true, 120, element: 'ates', kalem: {'sari_kart': 1}),
      o(7, cev('Emir Koç', 'Noah Hill'), true, 108, element: 'ates'),
      o(8, cev('Yusuf Öztürk', 'Ethan Scott'), true, 97),
      o(9, cev('Mert Erdoğan', 'Lucas Green'), true, 115),
      o(10, cev('Arda Kurt', 'Mason Clark'), true, 101),
      o(11, cev('Baran Aydın', 'Logan Adams'), true, 92),
    ];
  }

  /// Dünkü yoklama: Arda gelmemiş, Yusuf'un forması eksik (yalnız burada;
  /// sayaçta da yazınca geçmişte iki kez sayılıyordu, denetim #8).
  static Map<String, dynamic> dunkuYoklama(List<String> idler) => {
        for (var i = 0; i < 12; i++)
          idler[i]: {
            'geldi': i != 10,
            if (i == 8) 'kalemler': {'kiyafet': false},
          },
      };

  /// Sınıf ekranında gösterilen açıklama.
  static String get aciklama =>
      cev('Bu bir deneme sınıfı: öğrenciler uydurma. Yoklama al, öğrenciye dokun, takım kur, kura çek; '
      'istediğin gibi kurcala. İşin bitince Sınıflarım\'da kartın ⋯ menüsünden silebilirsin.', 'This is a sample class with made-up students. Take attendance, tap a student, make teams, pick a random student; explore as you like. When you\'re done, delete it from the ⋯ menu on its card in Your Classes.');
}
