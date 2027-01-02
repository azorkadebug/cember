import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'analytics_service.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'sayfa_yenile_stub.dart' if (dart.library.html) 'sayfa_yenile_web.dart';
import 'package:flutter/foundation.dart'
    show kIsWeb, defaultTargetPlatform, TargetPlatform;
import 'package:google_sign_in/google_sign_in.dart';
import 'package:sign_in_with_apple/sign_in_with_apple.dart';

import 'demo_modu.dart';
import 'ders_onerisi.dart';
import 'mac_durumu.dart';
import 'sifreleme_service.dart';
import '../models/ogrenci.dart';
import '../dil.dart';

class AuthService {
  /// Admin yetkisi. Kalıcı çözüm Firebase custom claim (`token.admin`);
  /// UID sabiti claim atanana kadar geriye dönük uyumluluk için duruyor.
  static const String _adminUid = 'A1Xyb80fR7NQ6KuwBt6NUa5p2743';

  final FirebaseAuth _auth = FirebaseAuth.instance;

  User? get currentUser => _auth.currentUser;

  /// Oturum yoksa null. Force-unwrap yapılmıyor: hesap silme ve çıkış
  /// sırasında `authStateChanges` null yayınlarken hâlâ ağaçta olan
  /// widget'lar bu getter'ı çağırabiliyor.
  String? get uidOrNull => _auth.currentUser?.uid;

  String get uid {
    final u = _auth.currentUser?.uid;
    if (u == null) throw StateError(cev('Oturum açık değil', "You're not signed in"));
    return u;
  }

  bool get isAdmin => _auth.currentUser?.uid == _adminUid;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  /// Custom claim tabanlı admin kontrolü — claim atandığında UID sabiti
  /// kaldırılabilir. Token önbellekten okunur, ağ isteği yapmaz.
  Future<bool> adminMi() async {
    final user = _auth.currentUser;
    if (user == null) return false;
    if (user.uid == _adminUid) return true;
    try {
      final token = await user.getIdTokenResult();
      return token.claims?['admin'] == true;
    } catch (_) {
      return false;
    }
  }

  // --- E-posta / şifre ---

  static final RegExp _emailRegex = RegExp(r'^[\w.+-]+@[\w-]+\.[\w.-]+$');

  /// Şifre kuralı: en az 10 karakter, harf ve rakam.
  /// İstemci kontrolü atlatılabilir (Auth REST API'sine doğrudan istek
  /// atılabilir), bu yüzden Firebase Console → Authentication → Settings →
  /// Password policy ile sunucu tarafı da açılmalı.
  static String? sifreHatasi(String sifre) {
    if (sifre.length < 10) return cev('Şifre en az 10 karakter olmalı.', 'Password must be at least 10 characters.');
    if (!RegExp(r'[A-Za-zÇĞİÖŞÜçğıöşü]').hasMatch(sifre)) {
      return cev('Şifre en az bir harf içermeli.', 'Password must contain at least one letter.');
    }
    if (!RegExp(r'[0-9]').hasMatch(sifre)) {
      return cev('Şifre en az bir rakam içermeli.', 'Password must contain at least one number.');
    }
    return null;
  }

  Future<void> signInWithEmail(String email, String password) async {
    await _auth.signInWithEmailAndPassword(
        email: email.trim(), password: password);
  }

  Future<void> signUpWithEmail(String email, String password) async {
    final e = email.trim();
    if (!_emailRegex.hasMatch(e)) {
      throw FirebaseAuthException(code: 'invalid-email');
    }
    final hata = sifreHatasi(password);
    if (hata != null) {
      throw FirebaseAuthException(code: 'weak-password', message: hata);
    }
    final cred =
        await _auth.createUserWithEmailAndPassword(email: e, password: password);
    // Doğrulama e-postası gönderilemezse kayıt yine de geçerli — engelleme.
    try {
      await _epostaDili();
      await cred.user?.sendEmailVerification();
    } catch (_) {}
  }

  /// Firebase e-postaları uygulama dilinde gitsin; ayarlanamazsa gönderim
  /// engellenmez, konsoldaki varsayılan dil kullanılır.
  Future<void> _epostaDili() async {
    try {
      await _auth.setLanguageCode(dilKodu);
    } catch (_) {}
  }

  /// Şifre sıfırlama e-postası gönderir.
  ///
  /// Hata bilerek yutuluyor: `user-not-found` fırlatmak, bir e-postanın
  /// sistemde kayıtlı olup olmadığını doğrulamayı sağlar (kullanıcı
  /// numaralandırma). Çağıran taraf her durumda aynı mesajı göstermeli.
  Future<void> sifreSifirla(String email) async {
    try {
      await _epostaDili();
      await _auth.sendPasswordResetEmail(email: email.trim());
    } on FirebaseAuthException catch (_) {
    } catch (_) {}
  }

  // --- Google ---

  static AuthProvider get _googlePenceresi => GoogleAuthProvider()
    ..addScope('email')
    ..addScope('profile');

  Future<void> signInWithGoogle() async {
    if (kIsWeb) {
      // Web: popup ile giriş
      await _auth.signInWithPopup(_googlePenceresi);
    } else {
      await _auth.signInWithCredential(await _googleKimligi());
    }
  }

  Future<AuthCredential> _googleKimligi() async {
      // Mobil/Desktop: google_sign_in paketi
      // iOS: clientId (iOS OAuth istemcisi) yeterli — canlıda böyle çalışıyor.
      // Android: Firebase'in kabul edeceği idToken almak için serverClientId
      // (web OAuth istemcisi) ŞART; ayrıca SHA-1'in Firebase'e kayıtlı olması gerek.
      final isIOS = defaultTargetPlatform == TargetPlatform.iOS;
      final googleSignIn = GoogleSignIn.instance;
      await googleSignIn.initialize(
        clientId: isIOS
            ? '73438566042-j4s7hrbqavmf51a5m40o0535m9frqfnj.apps.googleusercontent.com'
            : null,
        serverClientId: isIOS
            ? null
            : '73438566042-vh7qepftjj2ot3m3s4b55c3s22u8m4kv.apps.googleusercontent.com',
      );

      final account = await googleSignIn.authenticate();
      final idToken = account.authentication.idToken;

      final clientAuth =
          await account.authorizationClient.authorizeScopes(['email', 'profile']);
      final accessToken = clientAuth.accessToken;

      return GoogleAuthProvider.credential(idToken: idToken, accessToken: accessToken);
  }

  // --- Apple ---

  /// Kriptografik olarak güvenli rastgele nonce. `Random()` DEĞİL —
  /// tahmin edilebilir nonce replay korumasını değersiz kılar.
  static String _rastgeleNonce([int uzunluk = 32]) {
    const karakterler =
        '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-._';
    final rnd = Random.secure();
    return List.generate(
        uzunluk, (_) => karakterler[rnd.nextInt(karakterler.length)]).join();
  }

  static String _sha256(String girdi) =>
      sha256.convert(utf8.encode(girdi)).toString();

  static AuthProvider get _applePenceresi => OAuthProvider('apple.com')
    ..addScope('email')
    ..addScope('name');

  Future<void> signInWithApple() async {
    if (kIsWeb) {
      await _auth.signInWithPopup(_applePenceresi);
    } else {
      final (oauthCredential, ad) = await _appleKimligi();
      final userCredential = await _auth.signInWithCredential(oauthCredential);

      // Apple yalnızca İLK sign-in'de fullName/email döndürür. Firebase
      // displayName'i otomatik doldurmuyor — biz manuel yapmazsak profil
      // formunda "Ad Soyad" boş kalır ve kullanıcıdan tekrar isteriz.
      // Apple Guideline 4 Design: zaten verilen bilgileri yeniden istemek yasak.
      if (ad.isNotEmpty && userCredential.user?.displayName == null) {
        await userCredential.user?.updateDisplayName(ad);
        await userCredential.user?.reload();
      }
    }
  }

  Future<(AuthCredential, String)> _appleKimligi() async {
      // Nonce, Apple'ın döndürdüğü kimlik token'ını BU giriş denemesine
      // bağlar. Olmadığında başka bir oturumdan yakalanmış geçerli bir
      // token enjekte edilerek o hesaba girilebilir (replay).
      // Apple'a hash'i, Firebase'e ham hâli gider.
      final rawNonce = _rastgeleNonce();
      final hashedNonce = _sha256(rawNonce);

      final appleCredential = await SignInWithApple.getAppleIDCredential(
        scopes: [
          AppleIDAuthorizationScopes.email,
          AppleIDAuthorizationScopes.fullName
        ],
        nonce: hashedNonce,
      );
      // accessToken geçilmiyor: `authorizationCode` bir access token değil,
      // tek kullanımlık yetkilendirme kodudur ve Firebase bunu Apple için
      // kullanmaz. Token iptali gerekirse ayrıca sunucuya gönderilmeli.
      final oauthCredential = OAuthProvider('apple.com').credential(
        idToken: appleCredential.identityToken,
        rawNonce: rawNonce,
      );
      final ad = [appleCredential.givenName, appleCredential.familyName]
          .whereType<String>()
          .where((s) => s.isNotEmpty)
          .join(' ');
      return (oauthCredential, ad);
  }

  // --- Oturum ---

  /// Çıkış. Firebase oturumunu kapatmak YETMEZ: paylaşılan bir cihazda
  /// (okul tableti, ortak bilgisayar) sonraki öğretmen öncekinin verisini
  /// görebilir. Yerel durumun tamamı burada temizleniyor.
  Future<void> signOut() async {
    // Google oturumu kapatılmazsa cihazda hesap seçili kalır ve bir sonraki
    // "Google ile Giriş" hesap seçici göstermeden aynı hesaba geri girer.
    if (!kIsWeb) {
      try {
        await GoogleSignIn.instance.signOut();
      } catch (_) {}
    }

    final eskiUid = _auth.currentUser?.uid;
    await MacDurumu.tamTemizlik(eskiUid);
    await DersOnerisi.tamTemizlik();
    DemoModu.aktif = false;
    DemoModu.sifirla();
    SifrelemeService.temizle();
    TopluEklemeTaslagi.temizle();

    // Çıkıştan sonraki olaylar önceki kullanıcıya yazılmasın (denetim #4 O11);
    // "son bakılan öğrenciler" listesi de cihazda kalmasın (D8).
    try { await AnalyticsService.setUserId(null); } catch (_) {}
    // Kuranın öğrenci kimlikleri de; "tekrar yok" yalnız bir tercih, kalır.
    try {
      final p = await SharedPreferences.getInstance();
      for (final k in p.getKeys().toList()) {
        if (k == 'son_bakilan_ogrenciler' || (k.startsWith('kura_') && k != 'kura_tekrar_yok') || k.startsWith('sifre_gocu_tamam_')) await p.remove(k);
      }
    } catch (_) {}
    await _auth.signOut();
    if (kIsWeb) {
      // Paylaşılan okul bilgisayarında kalıcı önbellek çıkıştan sonra
      // diskte 46 öğrenci adı bırakıyordu (denetim #4 Y6). terminate()
      // sonrası istemci yeniden kullanılamadığı için (denetim #3 K1) sayfa
      // yenileniyor; giriş ekranı temiz bir istemciyle açılır.
      try {
        await FirebaseFirestore.instance.terminate();
        await FirebaseFirestore.instance.clearPersistence();
      } catch (_) {}
      sayfayiYenile();
    }
    // Mobilde önbellek kalır: sorgular kullanıcıya göre süzülür, cihaz
    // kişiseldir; sonlandırma yeniden başlatma gerektirir.
  }

  /// Hassas işlemler (hesap silme) öncesi oturumu tazeler.
  ///
  /// Firebase, son girişin üzerinden ~5 dakika geçmişse `user.delete()` için
  /// `requires-recent-login` fırlatır. Kullanıcı uygulamayı açıp profile
  /// gidip onay diyaloglarını geçtiğinde oturum neredeyse her zaman eskidir,
  /// yani bu istisna değil normal durumdur.
  Future<void> yenidenDogrula() async {
    final user = _auth.currentUser;
    if (user == null) {
      throw FirebaseAuthException(
          code: 'no-current-user', message: cev('Oturum açık değil.', "You're not signed in."));
    }
    final eskiUid = user.uid;
    final saglayici = user.providerData.isNotEmpty
        ? user.providerData.first.providerId
        : 'password';

    // signInWith* DEĞİL: başka hesap seçilirse oturum o hesaba geçiyordu
    // (denetim #8). reauthenticateWith* oturumu değiştirmez, 'user-mismatch'
    // fırlatır.
    switch (saglayici) {
      case 'google.com':
        await (kIsWeb
            ? user.reauthenticateWithPopup(_googlePenceresi)
            : user.reauthenticateWithCredential(await _googleKimligi()));
        break;
      case 'apple.com':
        await (kIsWeb
            ? user.reauthenticateWithPopup(_applePenceresi)
            : user.reauthenticateWithCredential((await _appleKimligi()).$1));
        break;
      default:
        // E-posta/şifre: çağıran taraf şifreyi sorup
        // yenidenDogrulaSifreIle() çağırmalı.
        throw FirebaseAuthException(
          code: 'reauth-password-required',
          message: cev('Devam etmek için şifreni girmen gerekiyor.', 'You need to enter your password to continue.'),
        );
    }

    // KRİTİK KONTROL: sağlayıcı hesap seçici gösterdiğinde kullanıcı BAŞKA
    // bir hesap seçmiş olabilir. Bunu yakalamazsak, ardından çalışacak
    // silme işlemi yanlış hesabın verisini siler.
    if (_auth.currentUser?.uid != eskiUid) {
      throw FirebaseAuthException(
        code: 'reauth-farkli-hesap',
        message: cev('Farklı bir hesapla giriş yapıldı. İşlem iptal edildi.', 'You signed in with a different account. The action was canceled.'),
      );
    }
  }

  /// E-posta/şifre hesapları için yeniden kimlik doğrulama.
  Future<void> yenidenDogrulaSifreIle(String sifre) async {
    final user = _auth.currentUser;
    final email = user?.email;
    if (user == null || email == null) {
      throw FirebaseAuthException(
          code: 'no-current-user', message: cev('Oturum açık değil.', "You're not signed in."));
    }
    await user.reauthenticateWithCredential(
      EmailAuthProvider.credential(email: email, password: sifre),
    );
  }

  /// Firebase Auth hesabını siler.
  ///
  /// ÇAĞRI SIRASI ÖNEMLİ: bu metot Firestore verisi silinmeden ÖNCE
  /// denenmelidir. Tersi sırada `requires-recent-login` alındığında
  /// kullanıcının verisi çoktan silinmiş, hesabı ise duruyor olur.
  Future<void> deleteAccount() async {
    final user = _auth.currentUser;
    if (user == null) {
      throw FirebaseAuthException(
        code: 'no-current-user',
        message: cev('Oturum açık değil.', "You're not signed in."),
      );
    }
    await user.delete();
  }

  // --- Hata çevirisi ---

  /// Ham Firebase hatalarını kullanıcıya gösterilebilir Türkçe mesaja çevirir.
  ///
  /// `user-not-found` ve `wrong-password` bilerek AYNI mesajı döndürür:
  /// ayrı mesajlar bir e-postanın sistemde kayıtlı olup olmadığını
  /// doğrulamayı sağlar (kullanıcı numaralandırma) ve hedefli oltalamanın
  /// ilk adımıdır. Ham hata metni asla yüzeye çıkmamalı.
  static String hataMesaji(Object e) {
    if (e is FirebaseAuthException) {
      switch (e.code) {
        case 'invalid-email':
          return cev('Geçerli bir e-posta adresi gir.', 'Enter a valid email address.');
        case 'email-already-in-use':
          return cev('Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.', 'An account with this email already exists. Try signing in.');
        case 'weak-password':
          return e.message ?? cev('Şifre çok zayıf. En az 10 karakter kullan.', 'Password is too weak. Use at least 10 characters.');
        case 'too-many-requests':
          return cev('Çok fazla deneme yapıldı. Biraz sonra tekrar dene.', 'Too many attempts. Try again in a little while.');
        case 'network-request-failed':
          return cev('İnternet bağlantısı kurulamadı.', "Couldn't connect to the internet.");
        case 'requires-recent-login':
          return cev('Güvenlik için tekrar giriş yapman gerekiyor.', 'For your security, you need to sign in again.');
        case 'reauth-password-required':
          return e.message ?? cev('Devam etmek için şifreni gir.', 'Enter your password to continue.');
        case 'user-mismatch':
          return cev('Bu, açık olan hesap değil. Çember\'e girdiğin hesabı seç.', "That's not the account you're signed in with. Choose the account you use for Çember.");
        case 'reauth-farkli-hesap':
          return e.message ??
              cev('Farklı bir hesapla giriş yapıldı. İşlem iptal edildi.', 'You signed in with a different account. The action was canceled.');
        case 'user-disabled':
          return cev('Bu hesap devre dışı bırakılmış.', 'This account has been disabled.');
        case 'operation-not-allowed':
          return cev('Bu giriş yöntemi şu anda kullanılamıyor.', "This sign-in method isn't available right now.");
        case 'canceled':
        case 'web-context-canceled':
          return cev('Giriş iptal edildi.', 'Sign-in canceled.');
        default:
          // user-not-found / wrong-password / invalid-credential dahil
          return cev('E-posta veya şifre hatalı.', 'Incorrect email or password.');
      }
    }
    return cev('İşlem tamamlanamadı. Lütfen tekrar dene.', "Something went wrong. Please try again.");
  }

  /// Kullanıcının giriş akışını kendi iptal etmesi hata değil — mesaj gösterme.
  static bool iptalMi(Object e) {
    if (e is SignInWithAppleAuthorizationException) {
      return e.code == AuthorizationErrorCode.canceled;
    }
    if (e is GoogleSignInException) {
      return e.code == GoogleSignInExceptionCode.canceled;
    }
    if (e is FirebaseAuthException) {
      return e.code == 'canceled' || e.code == 'web-context-canceled';
    }
    return false;
  }
}
