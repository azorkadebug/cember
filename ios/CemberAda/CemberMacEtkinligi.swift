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
  /// Koyu temanın turkuazı (adada).
  static let turkuazKoyu = Color(rgb: 0x4DB6AC)
  /// Krem/beyaz üstünde 5,2:1 turuncu (AppTema.uyari).
  static let molaAcik = Color(rgb: 0x8A5300)
  static let molaKoyu = Color(rgb: 0xFFB74D)
  /// Duran süre: beyaz kartta 7,5:1, siyah adada 12:1 (soluk opaklık
  /// 3,6:1'de kalıyordu, Neon denetimi 2026-12-21).
  static let durduAcik = Color(rgb: 0x4B5563)
  static let durduKoyu = Color(rgb: 0xC7C9D1)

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
      .background {
        if kayma > 0 { sekil.fill(kenar).offset(x: kayma, y: kayma) }
      }
  }
}

/// Kalan süre: çalışıyorsa iOS'un kendi geri sayımı, duruyorsa sabit metin.
private struct Sayac: View {
  let durum: CemberMacAttributes.ContentState
  var body: some View {
    if durum.bitti {
      Text(durum.en == true ? "Done!" : "Bitti!")
    } else if let bitis = durum.bitis {
      Text(timerInterval: Date.now...max(bitis, Date.now), countsDown: true, showsHours: false)
    } else {
      HStack(spacing: 3) {
        Image(systemName: "pause.fill").font(.system(size: 0.5 * simgeBoyu, weight: .bold))
        Text(dakikaSaniye(durum.durKalan))
      }
    }
  }
  var simgeBoyu: CGFloat = 24
}

/// Çizilecek durum: uygulama uyurken süre dolduysa (iOS kartı "eski" sayar)
/// bitmiş gibi göster; süresi geçen mola 0:00'da asılı kalmasın.
private func guncel(_ d: CemberMacAttributes.ContentState, eski: Bool) -> CemberMacAttributes.ContentState {
  guard eski, !d.bitti else { return d }
  var y = d
  if d.bitis != nil {
    y.bitti = true
    y.bitis = nil
    y.durKalan = 0
  } else {
    y.molalar = d.molalar.filter { $0.bitis > Date.now }
  }
  return y
}

/// Kartta en çok 4 takım yer bulur; fazlası varsa önde olanlar gösterilir.
private func gosterilenler(_ d: CemberMacAttributes.ContentState) -> [(sira: Int, takim: CemberMacAttributes.Takim)] {
  let hepsi = d.takimlar.enumerated().map { (sira: $0.offset, takim: $0.element) }
  guard hepsi.count > 4 else { return hepsi }
  return Array(hepsi.sorted { $0.takim.skor != $1.takim.skor ? $0.takim.skor > $1.takim.skor : $0.sira < $1.sira }.prefix(4))
}

private func fazlaTakim(_ d: CemberMacAttributes.ContentState) -> String? {
  let n = d.takimlar.count - 4
  guard n > 0 else { return nil }
  return d.en == true ? "+\(n) more" : "+\(n) takım"
}

private func durduMu(_ d: CemberMacAttributes.ContentState) -> Bool { d.bitis == nil && !d.bitti }

/// Bitince tek başına önde olan takım (kupa); berabere ya da tek takımda nil.
private func kazananIndex(_ d: CemberMacAttributes.ContentState) -> Int? {
  guard d.bitti, d.takimlar.count >= 2, let enYuksek = d.takimlar.map(\.skor).max() else { return nil }
  let onde = d.takimlar.indices.filter { d.takimlar[$0].skor == enYuksek }
  return onde.count == 1 ? onde[0] : nil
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
  var adBoyu: CGFloat = 12
  var skorBoyu: CGFloat = 32
  var yukseklik: CGFloat = 62
  var yaricap: CGFloat = 16
  var aralik: CGFloat = -1
  var kazanan = false
  var body: some View {
    let kalinlik: CGFloat = 2.5
    Cikartma(dolgu: Color(rgb: takim.renk), yaricap: yaricap, kalinlik: kalinlik) {
      VStack(spacing: aralik) {
        Text(takim.ad).font(Teneffus.fredoka(adBoyu, kalin: false)).lineLimit(1).minimumScaleFactor(0.7)
        Text("\(takim.skor)").font(Teneffus.fredoka(skorBoyu)).lineLimit(1).minimumScaleFactor(0.5)
      }
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, 10)
      .padding(.vertical, 4)
      .frame(maxWidth: .infinity)
      .frame(height: yukseklik)
      .overlay {
        // Kazanan vurgusu: dış mürekkep kenarın hemen içinde limon çerçeve;
        // ad, skor ya da komşu karta değmez, adadaki limon kenarlıkla tutarlı.
        if kazanan {
          RoundedRectangle(cornerRadius: max(yaricap - kalinlik + 0.5, 4), style: .continuous)
            .strokeBorder(Teneffus.limon, lineWidth: 3)
            .padding(kalinlik - 0.5)
        }
      }
    }
  }
}

private struct MolaCipleri: View {
  let molalar: [CemberMacAttributes.Mola]
  var en = false
  var koyu = false
  var body: some View {
    HStack(spacing: 8) {
      ForEach(Array(molalar.prefix(3).enumerated()), id: \.offset) { _, m in
        HStack(spacing: 4) {
          Circle().fill(Color(rgb: m.renk))
            .overlay(Circle().strokeBorder(koyu ? Teneffus.kremKenar : Teneffus.murekkep, lineWidth: 1.5))
            .frame(width: 10, height: 10)
          Text(m.ad.isEmpty ? (en ? "Break" : "Mola") : m.ad).font(Teneffus.fredoka(12, kalin: false)).lineLimit(1)
          GeriSayim(bitis: m.bitis).font(Teneffus.sayacYazisi(12))
            .multilineTextAlignment(.center)
            .frame(width: 40)
            .foregroundStyle(koyu ? Teneffus.molaKoyu : Teneffus.molaAcik)
        }
        .padding(.horizontal, 8).padding(.vertical, 3)
        .background(Capsule().fill(koyu ? Color.white.opacity(0.12) : .white))
        .background(Capsule().fill(koyu ? Color.clear : Teneffus.murekkep).offset(x: 2, y: 2))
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
    let d = durum
    let kupa = kazananIndex(d)
    let cok = d.takimlar.count > 2
    let gorunen = gosterilenler(d)
    let fazla = fazlaTakim(d)
    VStack(alignment: .leading, spacing: 8) {
      HStack(alignment: .center, spacing: 10) {
        if cok {
          // 3-4 takım: 2×2 ızgara, adlar kesilmesin (Neon #1).
          Grid(horizontalSpacing: 10, verticalSpacing: 8) {
            ForEach(0..<((gorunen.count + 1) / 2), id: \.self) { satir in
              GridRow {
                ForEach(0..<2, id: \.self) { sutun in
                  let i = satir * 2 + sutun
                  if i < gorunen.count {
                    TakimCikartmasi(
                      takim: gorunen[i].takim,
                      adBoyu: 11,
                      skorBoyu: 19,
                      yukseklik: 48,
                      yaricap: 13,
                      aralik: -2,
                      kazanan: kupa == gorunen[i].sira
                    )
                  } else {
                    Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
                  }
                }
              }
            }
          }
        } else {
          ForEach(Array(d.takimlar.enumerated()), id: \.offset) { i, t in
            TakimCikartmasi(takim: t, kazanan: kupa == i)
          }
        }
        if sureGoster(d) {
          // Bittiğinde limon çıkartma: mürekkep kenar ve sert gölgeyle net silüet.
          Cikartma(dolgu: d.bitti ? Teneffus.limon : .white) {
            VStack(spacing: 4) {
              Sayac(durum: d, simgeBoyu: 26)
                .font(Teneffus.sayacYazisi(26))
                .foregroundStyle(durduMu(d) ? Teneffus.durduAcik : Teneffus.murekkep)
                .lineLimit(1).minimumScaleFactor(0.6)
                .multilineTextAlignment(.center)
              if let fazla { Text(fazla).font(Teneffus.fredoka(12, kalin: false)).foregroundStyle(Teneffus.murekkep) }
            }
              // Sabit genişlik: canlı sayaç (timerInterval) fazla yer
              // isteyebiliyor. Turuncu blok hatasına (2026-12-21) karşı
              // tahminî önlem; sebep telefonda KANITLANMADI.
              .frame(width: 100, height: cok ? 104 : 62)
          }
        } else if let fazla {
          Text(fazla).font(Teneffus.fredoka(12, kalin: false)).foregroundStyle(Teneffus.murekkep)
        }
      }
      if d.bitti, let sonuc = d.sonuc {
        HStack(spacing: 6) {
          Image(systemName: "trophy.fill").foregroundStyle(Teneffus.molaAcik)
          Text(sonuc)
        }
        .font(Teneffus.fredoka(15)).foregroundStyle(Teneffus.murekkep)
        .frame(maxWidth: .infinity)
      } else if !d.molalar.isEmpty {
        MolaCipleri(molalar: d.molalar, en: d.en == true).frame(maxWidth: .infinity)
      }
    }
    .padding(.horizontal, 14).padding(.top, 11).padding(.bottom, 13)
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
      .lineLimit(1).minimumScaleFactor(0.7)
      .padding(.horizontal, 6)
      .frame(minWidth: boy + 9, minHeight: boy + 9)
      .background(Capsule().fill(Color(rgb: takim.renk)))
      .overlay(Capsule().strokeBorder(Teneffus.kremKenar, lineWidth: 1.5))
  }
}

private struct AdaTakimi: View {
  let takim: CemberMacAttributes.Takim
  var kazanan = false
  var body: some View {
    Cikartma(
      dolgu: Color(rgb: takim.renk),
      kenar: kazanan ? Teneffus.limon : Teneffus.kremKenar,
      yaricap: 18,
      kayma: 0,
      kalinlik: kazanan ? 3 : 2
    ) {
      VStack(spacing: -1) {
        Text(takim.ad).font(Teneffus.fredoka(11, kalin: false)).lineLimit(1).minimumScaleFactor(0.7)
        Text("\(takim.skor)").font(Teneffus.fredoka(28)).lineLimit(1).minimumScaleFactor(0.5)
      }
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, 10)
      .padding(.vertical, 4)
      .frame(width: 102, height: 60)
    }
  }
}

/// 3-4 takımda adanın altındaki eşit kartlar (hiçbir takım ikincil olmasın).
private struct AdaKucukTakim: View {
  let takim: CemberMacAttributes.Takim
  var kazanan = false
  var body: some View {
    Cikartma(
      dolgu: Color(rgb: takim.renk),
      kenar: kazanan ? Teneffus.limon : Teneffus.kremKenar,
      yaricap: 13,
      kayma: 0,
      kalinlik: kazanan ? 3 : 2
    ) {
      VStack(spacing: -1) {
        Text(takim.ad).font(Teneffus.fredoka(10, kalin: false)).lineLimit(1).minimumScaleFactor(0.65)
        Text("\(takim.skor)").font(Teneffus.fredoka(19)).lineLimit(1).minimumScaleFactor(0.6)
      }
      .foregroundStyle(Color(rgb: takim.yazi))
      .padding(.horizontal, 8)
      .padding(.vertical, 4)
      .frame(maxWidth: .infinity)
      .frame(height: 50)
    }
  }
}

/// Adanın sayaç rengi: çalışırken turkuaz (mola olsa da — mola ayrı turuncu
/// noktayla), dururken açık gri + ⏸, bitince limon.
private func adaSayacRengi(_ d: CemberMacAttributes.ContentState, varsayilan: Color) -> Color {
  d.bitti ? Teneffus.limon : durduMu(d) ? Teneffus.durduKoyu : varsayilan
}

/// Kompakt adada gösterilecek takımlar: 2 takımda ikisi, 3-4'te skoru en
/// yüksek iki takım (lider kaybolmasın).
private func kompaktTakimlar(_ d: CemberMacAttributes.ContentState) -> [CemberMacAttributes.Takim] {
  guard d.takimlar.count > 2 else { return d.takimlar }
  return Array(d.takimlar.enumerated().sorted { $0.element.skor != $1.element.skor ? $0.element.skor > $1.element.skor : $0.offset < $1.offset }
    .prefix(2).map(\.element))
}

@available(iOS 16.2, *)
struct CemberMacEtkinligi: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: CemberMacAttributes.self) { context in
      KilitEkrani(durum: guncel(context.state, eski: context.isStale))
        .activityBackgroundTint(Teneffus.krem)
        .activitySystemActionForegroundColor(Teneffus.murekkep)
    } dynamicIsland: { context in
      let d = guncel(context.state, eski: context.isStale)
      let kupa = kazananIndex(d)
      let ikili = d.takimlar.count <= 2
      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          if ikili, let t = d.takimlar.first { AdaTakimi(takim: t, kazanan: kupa == 0).padding(.leading, 4) }
        }
        DynamicIslandExpandedRegion(.trailing) {
          if ikili, d.takimlar.count == 2 { AdaTakimi(takim: d.takimlar[1], kazanan: kupa == 1).padding(.trailing, 4) }
        }
        DynamicIslandExpandedRegion(.center) {
          if sureGoster(d) {
            Sayac(durum: d, simgeBoyu: ikili ? 28 : 22)
              .font(Teneffus.sayacYazisi(ikili ? 28 : 22))
              .foregroundStyle(adaSayacRengi(d, varsayilan: Teneffus.kremKenar))
              .lineLimit(1).minimumScaleFactor(0.6)
              .multilineTextAlignment(.center)
              .frame(maxWidth: 120)
          } else {
            Text("Çember").font(Teneffus.fredoka(14)).foregroundStyle(Teneffus.turkuazKoyu)
          }
        }
        DynamicIslandExpandedRegion(.bottom) {
          VStack(spacing: 8) {
            if !ikili {
              HStack(spacing: 6) {
                ForEach(gosterilenler(d), id: \.sira) { g in
                  AdaKucukTakim(takim: g.takim, kazanan: kupa == g.sira)
                }
              }
            }
            if d.bitti, let sonuc = d.sonuc {
              HStack(spacing: 5) { Image(systemName: "trophy.fill"); Text(sonuc) }
                .font(Teneffus.fredoka(14)).foregroundStyle(Teneffus.limon)
            } else if !d.molalar.isEmpty {
              MolaCipleri(molalar: d.molalar, en: d.en == true, koyu: true)
            }
          }
          .padding(.horizontal, 4)
        }
      } compactLeading: {
        HStack(spacing: 3) {
          ForEach(Array(kompaktTakimlar(d).enumerated()), id: \.offset) { _, t in
            SkorRozeti(takim: t, boy: 11)
          }
        }
        .padding(.leading, 2)
      } compactTrailing: {
        HStack(spacing: 3) {
          if !d.molalar.isEmpty && !d.bitti {
            Circle().fill(Teneffus.molaKoyu).frame(width: 6, height: 6)
          }
          if sureGoster(d) {
            Sayac(durum: d, simgeBoyu: 13).foregroundStyle(adaSayacRengi(d, varsayilan: Teneffus.turkuazKoyu))
          } else if let m = d.molalar.first {
            GeriSayim(bitis: m.bitis).foregroundStyle(Teneffus.molaKoyu)
          } else {
            Image(systemName: "sportscourt.fill").foregroundStyle(Teneffus.turkuazKoyu)
          }
        }
        .font(Teneffus.sayacYazisi(13))
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(maxWidth: 54)
        .padding(.trailing, 2)
      } minimal: {
        if let bitis = d.bitis, !d.bitti {
          GeriSayim(bitis: bitis).font(Teneffus.sayacYazisi(11)).foregroundStyle(Teneffus.turkuazKoyu)
            .multilineTextAlignment(.center).frame(maxWidth: 36)
        } else if let t = kompaktTakimlar(d).first {
          SkorRozeti(takim: t, boy: 11)
        }
      }
      .keylineTint(Teneffus.turkuazKoyu)
    }
  }
}
