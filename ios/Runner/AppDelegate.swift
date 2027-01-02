import Flutter
import UIKit
import UserNotifications
import ActivityKit
import StoreKit

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    if let registrar = engineBridge.pluginRegistry.registrar(forPlugin: "CemberAlarm") {
      CemberAlarm.kaydet(registrar.messenger())
    }
    if let registrar = engineBridge.pluginRegistry.registrar(forPlugin: "CemberAda") {
      CemberAda.kaydet(registrar.messenger())
    }
    if let registrar = engineBridge.pluginRegistry.registrar(forPlugin: "CemberPuan") {
      CemberPuan.kaydet(registrar.messenger())
    }
  }
}

/// Mola ve maç süresi bitişini telefona bildirim olarak kurar
/// (lib/services/alarm_servisi.dart).
///
/// Tek komut `esitle`: Dart istenen bildirimlerin TAM listesini yollar
/// ([{id, zaman(ms), baslik, govde, ses}]). Listede olmayan bekleyen bildirim
/// iptal, eksik olan kurulur. Dönüş: "bildirim" | "yok".
///
/// Zamana duyarlı bildirim: Odak'ı deler; telefon sessizdeyse yalnız titreşim.
/// Ses dosyası Flutter varlıklarından Library/Sounds'a kopyalanır (iOS özel
/// bildirim sesini yalnız uygulama paketinden ya da oradan çalar).
///
/// AlarmKit (iOS 26) bilerek yok: sessiz modu deliyor ama alarm ekranı açıp
/// kapatılana kadar çalıyor; Sabri "alarm gibi değil, tok bir bildirim sesi"
/// istedi (2026-11-15).
enum CemberAlarm {
  static let bildirimOnEki = "cember.alarm."

  static func kaydet(_ messenger: FlutterBinaryMessenger) {
    let kanal = FlutterMethodChannel(name: "cember/alarm", binaryMessenger: messenger)
    kanal.setMethodCallHandler { call, result in
      if call.method == "temizle" {
        // Çalmış bildirimler Bildirim Merkezi'nde öğrenci adıyla kalmasın.
        let merkez = UNUserNotificationCenter.current()
        merkez.getDeliveredNotifications { teslim in
          let kimlikler = teslim.map(\.request.identifier).filter { $0.hasPrefix(bildirimOnEki) }
          if !kimlikler.isEmpty { merkez.removeDeliveredNotifications(withIdentifiers: kimlikler) }
          DispatchQueue.main.async { result(nil) }
        }
        return
      }
      guard call.method == "esitle" else {
        result(FlutterMethodNotImplemented)
        return
      }
      let ham = ((call.arguments as? [String: Any])?["alarmlar"] as? [[String: Any]]) ?? []
      let istenen = ham.compactMap(Istenen.init)
      Task { @MainActor in
        let tamam = await bildirimleEsitle(istenen)
        result(tamam ? "bildirim" : "yok")
      }
    }
  }

  struct Istenen {
    let id: String
    let zaman: Date
    let baslik: String
    let govde: String
    let ses: String?
    let ms: Int64

    init?(_ m: [String: Any]) {
      guard let id = m["id"] as? String,
            let ms = (m["zaman"] as? NSNumber)?.int64Value,
            let baslik = m["baslik"] as? String,
            let govde = m["govde"] as? String else { return nil }
      self.id = id
      self.ms = ms
      self.zaman = Date(timeIntervalSince1970: Double(ms) / 1000)
      self.baslik = baslik
      self.govde = govde
      self.ses = m["ses"] as? String
    }

    /// Kimlik + zaman + metin özeti: zaman (duraklat/devam) ya da metin
    /// (süre bildirimindeki skor) değişince yeni kimlik çıkar, eskisi listede
    /// olmadığı için iptal edilir. Uygulama yeniden açılınca aynı kimlikler
    /// üretildiği için ayrıca kayıt tutmak gerekmez.
    var bildirimKimligi: String { "\(bildirimOnEki)\(id).\(ms).\(metinOzeti)" }

    /// Kararlı FNV-1a özeti (Swift'in hashValue'su her açılışta değişir).
    private var metinOzeti: String {
      var h: UInt32 = 2166136261
      for b in "\(baslik)\u{1F}\(govde)".utf8 {
        h ^= UInt32(b)
        h = h &* 16777619
      }
      return String(h, radix: 16)
    }
  }

  /// assets/sounds/<ad> → Library/Sounds/<ad> (yoksa ya da boyu farklıysa).
  static func sesiHazirla(_ ad: String) -> UNNotificationSound {
    let fm = FileManager.default
    guard let lib = fm.urls(for: .libraryDirectory, in: .userDomainMask).first else { return .default }
    let klasor = lib.appendingPathComponent("Sounds", isDirectory: true)
    let hedef = klasor.appendingPathComponent(ad)
    let anahtar = FlutterDartProject.lookupKey(forAsset: "assets/sounds/\(ad)")
    guard let kaynak = Bundle.main.path(forResource: anahtar, ofType: nil) else {
      NSLog("CemberAlarm ses bulunamadı: \(anahtar)")
      return .default
    }
    do {
      try fm.createDirectory(at: klasor, withIntermediateDirectories: true)
      // attributesOfItem değil: o, Apple'ın gizlilik bildirimi istediği API.
      let kaynakBoy = (try? URL(fileURLWithPath: kaynak).resourceValues(forKeys: [.fileSizeKey]))?.fileSize
      let hedefBoy = (try? hedef.resourceValues(forKeys: [.fileSizeKey]))?.fileSize
      if kaynakBoy != hedefBoy {
        try? fm.removeItem(at: hedef)
        try fm.copyItem(atPath: kaynak, toPath: hedef.path)
      }
      return UNNotificationSound(named: UNNotificationSoundName(ad))
    } catch {
      NSLog("CemberAlarm ses: \(error)")
      return .default
    }
  }

  @MainActor
  static func bildirimleEsitle(_ istenen: [Istenen]) async -> Bool {
    let merkez = UNUserNotificationCenter.current()
    let bekleyen = await merkez.pendingNotificationRequests()
      .map(\.identifier)
      .filter { $0.hasPrefix(bildirimOnEki) }
    let hedef = Dictionary(istenen.map { ($0.bildirimKimligi, $0) }, uniquingKeysWith: { a, _ in a })
    let silinecek = bekleyen.filter { hedef[$0] == nil }
    if !silinecek.isEmpty { merkez.removePendingNotificationRequests(withIdentifiers: silinecek) }
    if istenen.isEmpty { return true }

    var ayar = await merkez.notificationSettings()
    if ayar.authorizationStatus == .notDetermined {
      // İzin yalnız gerçekten kurulacak bir bildirim varken sorulur (ilk mola).
      _ = try? await merkez.requestAuthorization(options: [.alert, .sound])
      ayar = await merkez.notificationSettings()
    }
    guard ayar.authorizationStatus == .authorized || ayar.authorizationStatus == .provisional else {
      return false
    }

    let bekleyenKume = Set(bekleyen)
    for (kimlik, a) in hedef where !bekleyenKume.contains(kimlik) {
      let saniye = a.zaman.timeIntervalSinceNow
      guard saniye > 0.5 else { continue }
      let icerik = UNMutableNotificationContent()
      icerik.title = a.baslik
      icerik.body = a.govde
      icerik.sound = a.ses.map(sesiHazirla) ?? .default
      icerik.interruptionLevel = .timeSensitive
      let tetik = UNTimeIntervalNotificationTrigger(timeInterval: saniye, repeats: false)
      do {
        try await merkez.add(UNNotificationRequest(identifier: kimlik, content: icerik, trigger: tetik))
      } catch {
        NSLog("CemberAlarm bildirim: \(error)")
        return false
      }
    }
    return true
  }
}

/// Dinamik Ada / kilit ekranı canlı etkinliği (lib/services/ada_servisi.dart).
///
/// Tek komut `esitle`: Dart maçın TAM durumunu yollar ya da maç yoksa nil.
/// Etkinlik yoksa başlatılır, varsa güncellenir; nil gelirse kapatılır.
/// Dönüş: "ada" (etkinlik gösteriliyor) | "yok" (kapalı/desteklenmiyor).
/// iOS 16.2 öncesinde ya da kullanıcı Ayarlar'dan kapattıysa "yok". iPad'de
/// (iPadOS 17+) kart kilit ekranında görünür; ada yalnız iPhone'da.
enum CemberAda {
  static func kaydet(_ messenger: FlutterBinaryMessenger) {
    let kanal = FlutterMethodChannel(name: "cember/ada", binaryMessenger: messenger)
    kanal.setMethodCallHandler { call, result in
      guard call.method == "esitle" else {
        result(FlutterMethodNotImplemented)
        return
      }
      guard #available(iOS 16.2, *) else {
        result("yok")
        return
      }
      let durum = (call.arguments as? [String: Any]).flatMap(durumCoz)
      Task { @MainActor in
        result(await esitle(durum) ? "ada" : "yok")
      }
    }
  }

  @available(iOS 16.2, *)
  static func durumCoz(_ m: [String: Any]) -> CemberMacAttributes.ContentState? {
    func tarih(_ v: Any?) -> Date? {
      (v as? NSNumber).map { Date(timeIntervalSince1970: $0.doubleValue / 1000) }
    }
    func renk(_ v: Any?) -> UInt32 { UInt32(truncatingIfNeeded: (v as? NSNumber)?.int64Value ?? 0x888888) }
    let takimlar = ((m["takimlar"] as? [[String: Any]]) ?? []).map {
      CemberMacAttributes.Takim(ad: $0["ad"] as? String ?? "", renk: renk($0["renk"]),
                                yazi: UInt32(truncatingIfNeeded: ($0["yazi"] as? NSNumber)?.int64Value ?? 0xFFFFFF),
                                skor: ($0["skor"] as? NSNumber)?.intValue ?? 0)
    }
    guard !takimlar.isEmpty else { return nil }
    let molalar: [CemberMacAttributes.Mola] = ((m["molalar"] as? [[String: Any]]) ?? []).compactMap {
      guard let bitis = tarih($0["bitis"]) else { return nil }
      return CemberMacAttributes.Mola(ad: $0["ad"] as? String ?? "", renk: renk($0["renk"]), bitis: bitis)
    }
    return CemberMacAttributes.ContentState(
      takimlar: takimlar,
      en: m["en"] as? Bool,
      sureVar: (m["sureVar"] as? Bool) ?? false,
      bitis: tarih(m["bitis"]),
      durKalan: (m["durKalan"] as? NSNumber)?.intValue ?? 0,
      bitti: (m["bitti"] as? Bool) ?? false,
      sonuc: m["sonuc"] as? String,
      molalar: molalar)
  }

  @available(iOS 16.2, *)
  @MainActor
  static func esitle(_ durum: CemberMacAttributes.ContentState?) async -> Bool {
    let mevcut = Activity<CemberMacAttributes>.activities
    guard let durum else {
      for a in mevcut { await a.end(nil, dismissalPolicy: .immediate) }
      return false
    }
    // Maç süresi bitince kart "eski" sayılır ve uzantı "Bitti!"yi kendisi
    // çizer (uygulama uyanmasa da). Süre yoksa son molaya göre.
    let eskime = durum.bitis ?? durum.molalar.map(\.bitis).max()
    let icerik = ActivityContent(state: durum, staleDate: eskime,
                                 relevanceScore: 100)
    if let a = mevcut.first {
      for fazla in mevcut.dropFirst() { await fazla.end(nil, dismissalPolicy: .immediate) }
      await a.update(icerik)
      return true
    }
    guard ActivityAuthorizationInfo().areActivitiesEnabled else { return false }
    do {
      _ = try Activity.request(attributes: CemberMacAttributes(), content: icerik, pushType: nil)
      return true
    } catch {
      NSLog("CemberAda: \(error)")
      return false
    }
  }
}

/// App Store puanlama penceresi (lib/services/puan_servisi.dart).
///
/// Tek komut `iste`. Pencerenin gerçekten çıkıp çıkmadığını Apple bildirmez;
/// true yalnız isteğin iletildiği anlamına gelir. TestFlight'ta hiç çıkmaz.
enum CemberPuan {
  static func kaydet(_ messenger: FlutterBinaryMessenger) {
    let kanal = FlutterMethodChannel(name: "cember/puan", binaryMessenger: messenger)
    kanal.setMethodCallHandler { call, result in
      guard call.method == "iste" else {
        result(FlutterMethodNotImplemented)
        return
      }
      Task { @MainActor in
        guard let sahne = UIApplication.shared.connectedScenes
          .compactMap({ $0 as? UIWindowScene })
          // Yansıtılan ekran (AirPlay) değil, telefonun kendi ekranı.
          .first(where: { $0.activationState == .foregroundActive && $0.session.role == .windowApplication }) else {
          result(false)
          return
        }
        AppStore.requestReview(in: sahne)
        result(true)
      }
    }
  }
}
