import ActivityKit
import SwiftUI
import WidgetKit

// "Teneffüs" görünümü (lib/tema.dart, tema_renkleri.dart): krem sayfa,
// mürekkep kenarlı ve bulanıksız kaydırılmış gölgeli "çıkartma" kartlar,
// takım kartı kendi forma renginde, başlık/skor Fredoka. Dinamik Ada hep
// siyah olduğu için orada koyu Teneffüs: kenar mürekkep yerine krem.

private enum Teneffus {
  static let krem = Color(rgb: 0xFFF6EA)
  static let kremKenar = Color(rgb: 0xF4F1EA)
  static let murekkep = Color(rgb: 0x1F2430)
  static let limon = Color(rgb: 0xFFD84D)
  /// Koyu temanın turkuazı (adada); açıkta mürekkep üstü vurgu 0x00796B.
  static let turkuazKoyu = Color(rgb: 0x4DB6AC)
  static let turkuazAcik = Color(rgb: 0x00796B)
  /// Krem/beyaz üstünde 5,2:1 turuncu (AppTema.uyari).
  static let molaAcik = Color(rgb: 0x8A5300)
  static let molaKoyu = Color(rgb: 0xFFB74D)

  static func fredoka(_ boy: CGFloat, kalin: Bool = true) -> Font {
    .custom(kalin ? "Fredoka-Bold" : "Fredoka-SemiBold", size: boy)
  }
  /// Fredoka'da sabit genişlikli rakam yok; akan sayaç titremesin diye
  /// yuvarlak sistem yazısı (Fredoka'ya en yakın) + sabit rakam.
  static func sayacYazisi(_ boy: CGFloat) -> Font {
    .system(size: boy, weight: .bold, design: .rounded).monospacedDigit()
  }
}

private extension Color {
  init(rgb: UInt32) {
    self.init(red: Double((rgb >> 16) & 0xFF) / 255,
              green: Double((rgb >> 8) & 0xFF) / 255,
              blue: Double(rgb & 0xFF) / 255)
  }
}

private func dakikaSaniye(_ s: Int) -> String {
  String(format: "%d:%02d", max(s, 0) / 60, max(s, 0) % 60)
}

/// Çıkartma: dolgu + kenar + sağ alta kaymış düz gölge (Cikartma widget'ı).
private struct Cikartma<Icerik: View>: View {
  var dolgu: Color
  var kenar: Color = Teneffus.murekkep
  var yaricap: CGFloat = 16
  var kayma: CGFloat = 3
  var kalinlik: CGFloat = 2.5
  @ViewBuilder var icerik: () -> Icerik

  var body: some View {
    let sekil = RoundedRectangle(cornerRadius: yaricap, style: .continuous)
    icerik()
      .background(sekil.fill(dolgu))
      .overlay(sekil.strokeBorder(kenar, lineWidth: kalinlik))
      .background(sekil.fill(kenar).offset(x: kayma, y: kayma))
  }
}

/// Kalan süre: çalışıyorsa iOS'un kendi geri sayımı, duruyorsa sabit metin.
private struct Sayac: View {
  let durum: CemberMacAttributes.ContentState
  var body: some View {
    if durum.bitti {
      Text("Bitti!")
    } else if let bitis = durum.bitis {
      Text(timerInterval: Date.now...max(bitis, Date.now), countsDown: true, showsHours: false)
    } else {
      Text(dakikaSaniye(durum.durKalan))
    }
  }
}

private struct GeriSayim: View {
  let bitis: Date
  var body: some View {
    Text(timerInterval: Date.now...max(bitis, Date.now), countsDown: true, showsHours: false)
  }
}

private func sureGoster(_ d: CemberMacAttributes.ContentState) -> Bool { d.sureVar || d.bitti }

// MARK: - Kilit ekranı (açık Teneffüs)

private struct TakimCikartmasi: View {
  let takim: CemberMacAttributes.Takim
  var skorBoyu: CGFloat = 32
  var body: some View {
    Cikartma(dolgu: Color(rgb: takim.renk)) {
      VStack(spacing: 0) {
        Text(takim.ad).font(Teneffus.fredoka(12, kalin: false)).lineLimit(1).minimumScaleFactor(0.7)
        Text("\(takim.skor)").font(Teneffus.fredoka(skorBoyu)).lineLimit(1).minimumScaleFactor(0.5)
      }
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, 8).padding(.vertical, 4)
      .frame(maxWidth: .infinity)
    }
  }
}

private struct MolaCipleri: View {
  let molalar: [CemberMacAttributes.Mola]
  var koyu = false
  var body: some View {
    HStack(spacing: 8) {
      ForEach(Array(molalar.prefix(3).enumerated()), id: \.offset) { _, m in
        HStack(spacing: 4) {
          Circle().fill(Color(rgb: m.renk))
            .overlay(Circle().strokeBorder(koyu ? Teneffus.kremKenar : Teneffus.murekkep, lineWidth: 1.5))
            .frame(width: 10, height: 10)
          Text(m.ad.isEmpty ? "Mola" : m.ad).font(Teneffus.fredoka(12, kalin: false)).lineLimit(1)
          GeriSayim(bitis: m.bitis).font(Teneffus.sayacYazisi(12))
            .foregroundStyle(koyu ? Teneffus.molaKoyu : Teneffus.molaAcik)
        }
        .padding(.horizontal, 8).padding(.vertical, 3)
        .background(Capsule().fill(koyu ? Color.white.opacity(0.12) : .white))
        .overlay(Capsule().strokeBorder(koyu ? Teneffus.kremKenar.opacity(0.6) : Teneffus.murekkep, lineWidth: 1.5))
      }
      if molalar.count > 3 { Text("+\(molalar.count - 3)").font(Teneffus.fredoka(12, kalin: false)) }
    }
    .foregroundStyle(koyu ? Teneffus.kremKenar : Teneffus.murekkep)
  }
}

private struct KilitEkrani: View {
  let durum: CemberMacAttributes.ContentState
  var body: some View {
    VStack(alignment: .leading, spacing: 10) {
      HStack(alignment: .center, spacing: 10) {
        ForEach(Array(durum.takimlar.prefix(4).enumerated()), id: \.offset) { _, t in
          TakimCikartmasi(takim: t, skorBoyu: durum.takimlar.count > 2 ? 26 : 32)
        }
        if sureGoster(durum) {
          Cikartma(dolgu: durum.bitti ? Teneffus.limon : .white) {
            Sayac(durum: durum)
              .font(Teneffus.sayacYazisi(26))
              .foregroundStyle(durum.bitis == nil && !durum.bitti ? Teneffus.murekkep.opacity(0.55) : Teneffus.murekkep)
              .lineLimit(1).minimumScaleFactor(0.6)
              .padding(.horizontal, 10).padding(.vertical, 10)
              .frame(minWidth: 84)
          }
          .fixedSize()
        }
      }
      if durum.bitti, let sonuc = durum.sonuc {
        Text(sonuc).font(Teneffus.fredoka(15)).foregroundStyle(Teneffus.murekkep)
      } else if !durum.molalar.isEmpty {
        MolaCipleri(molalar: durum.molalar)
      }
    }
    .padding(.horizontal, 14).padding(.top, 14).padding(.bottom, 16)
  }
}

// MARK: - Dinamik Ada (koyu Teneffüs)

/// Adada küçük forma rengi çıkartması içinde skor.
private struct SkorRozeti: View {
  let takim: CemberMacAttributes.Takim
  var boy: CGFloat = 13
  var body: some View {
    Text("\(takim.skor)")
      .font(Teneffus.fredoka(boy))
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, boy * 0.4).padding(.vertical, 1)
      .background(Capsule().fill(Color(rgb: takim.renk)))
      .overlay(Capsule().strokeBorder(Teneffus.kremKenar, lineWidth: 1.5))
  }
}

private struct AdaTakimi: View {
  let takim: CemberMacAttributes.Takim
  var body: some View {
    Cikartma(dolgu: Color(rgb: takim.renk), kenar: Teneffus.kremKenar, yaricap: 14, kayma: 0, kalinlik: 2) {
      VStack(spacing: 0) {
        Text(takim.ad).font(Teneffus.fredoka(11, kalin: false)).lineLimit(1).minimumScaleFactor(0.7)
        Text("\(takim.skor)").font(Teneffus.fredoka(30)).lineLimit(1).minimumScaleFactor(0.5)
      }
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, 6).padding(.vertical, 3)
      .frame(width: 84)
    }
  }
}

@available(iOS 16.2, *)
struct CemberMacEtkinligi: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: CemberMacAttributes.self) { context in
      KilitEkrani(durum: context.state)
        .activityBackgroundTint(Teneffus.krem)
        .activitySystemActionForegroundColor(Teneffus.murekkep)
    } dynamicIsland: { context in
      let d = context.state
      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          if let t = d.takimlar.first { AdaTakimi(takim: t).padding(.leading, 2) }
        }
        DynamicIslandExpandedRegion(.trailing) {
          if d.takimlar.count >= 2 { AdaTakimi(takim: d.takimlar[1]).padding(.trailing, 2) }
        }
        DynamicIslandExpandedRegion(.center) {
          if sureGoster(d) {
            Sayac(durum: d)
              .font(Teneffus.sayacYazisi(28))
              .foregroundStyle(d.bitti ? Teneffus.limon : d.bitis == nil ? Teneffus.kremKenar.opacity(0.55) : Teneffus.kremKenar)
              .lineLimit(1).minimumScaleFactor(0.6)
          } else {
            Text("Çember").font(Teneffus.fredoka(14)).foregroundStyle(Teneffus.turkuazKoyu)
          }
        }
        DynamicIslandExpandedRegion(.bottom) {
          VStack(spacing: 6) {
            if d.takimlar.count > 2 {
              HStack(spacing: 8) {
                ForEach(Array(d.takimlar.dropFirst(2).enumerated()), id: \.offset) { _, t in
                  HStack(spacing: 4) {
                    Text(t.ad).font(Teneffus.fredoka(12, kalin: false)).foregroundStyle(Teneffus.kremKenar).lineLimit(1)
                    SkorRozeti(takim: t)
                  }
                }
              }
            }
            if d.bitti, let sonuc = d.sonuc {
              Text(sonuc).font(Teneffus.fredoka(14)).foregroundStyle(Teneffus.limon)
            } else if !d.molalar.isEmpty {
              MolaCipleri(molalar: d.molalar, koyu: true)
            }
          }
        }
      } compactLeading: {
        HStack(spacing: 3) {
          ForEach(Array(d.takimlar.prefix(d.takimlar.count == 2 ? 2 : 3).enumerated()), id: \.offset) { _, t in
            SkorRozeti(takim: t, boy: 12)
          }
        }
      } compactTrailing: {
        Group {
          if sureGoster(d) {
            Sayac(durum: d)
              .foregroundStyle(d.bitti ? Teneffus.limon
                               : d.bitis == nil ? Teneffus.kremKenar.opacity(0.55)
                               : d.molalar.isEmpty ? Teneffus.turkuazKoyu : Teneffus.molaKoyu)
          } else if let m = d.molalar.first {
            GeriSayim(bitis: m.bitis).foregroundStyle(Teneffus.molaKoyu)
          } else {
            Image(systemName: "sportscourt.fill").foregroundStyle(Teneffus.turkuazKoyu)
          }
        }
        .font(Teneffus.sayacYazisi(13))
        .frame(maxWidth: 46)
      } minimal: {
        if let bitis = d.bitis, !d.bitti {
          GeriSayim(bitis: bitis).font(Teneffus.sayacYazisi(11)).foregroundStyle(Teneffus.turkuazKoyu)
        } else if let t = d.takimlar.first {
          SkorRozeti(takim: t, boy: 11)
        }
      }
      .keylineTint(Teneffus.turkuazKoyu)
    }
  }
}
