import ActivityKit
import Foundation

/// Dinamik Ada / kilit ekranı canlı etkinliği: süren maçın skoru, süresi ve
/// molaları. Hem Runner (başlatır, günceller) hem CemberAda uzantısı (çizer)
/// derler. Dart tarafı: lib/services/ada_servisi.dart.
///
/// Sayaçlar bitiş ANI olarak taşınır; iOS kendisi geri sayar, uygulama arka
/// planda uyusa da süre doğru kalır.
@available(iOS 16.1, *)
struct CemberMacAttributes: ActivityAttributes {
  struct Takim: Codable, Hashable {
    var ad: String
    /// 0xRRGGBB
    var renk: UInt32
    /// Forma renginin üstündeki yazı (AppTema.ustMetin: beyaz ya da koyu).
    var yazi: UInt32
    var skor: Int
  }

  struct Mola: Codable, Hashable {
    /// Mahremiyet ayarına göre "Ayşe K." ya da boş (yalnız takım rengi).
    var ad: String
    var renk: UInt32
    var bitis: Date
  }

  struct ContentState: Codable, Hashable {
    var takimlar: [Takim]
    /// Uygulama dili İngilizce mi; eski kartta alan yoksa Türkçe.
    var en: Bool?
    /// Maçta süre tutuluyor mu (hiç süre seçilmediyse yalnız skor).
    var sureVar: Bool
    /// Süre çalışıyorsa bitiş anı; duruyorsa nil.
    var bitis: Date?
    /// Süre dururken kalan saniye.
    var durKalan: Int
    var bitti: Bool
    /// "Turbo Tavşanlar kazandı!" gibi. Süre çalışırken o anki skora göre
    /// hazır gelir ama yalnız bitince gösterilir.
    var sonuc: String?
    var molalar: [Mola]
  }
}
