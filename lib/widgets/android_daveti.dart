import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

import '../dil.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import 'cikartma.dart';

/// Android kapalı testine davet (2026-12-22). Yalnız cember.org'a Android'den
/// girenlere gösterilir; Google Play yayından önce 12 kişi, 14 gün istiyor.
/// Uygulama Play'de yayınlanınca bu dosya ve çağrısı kaldırılır.
class AndroidDaveti {
  AndroidDaveti._();

  static const adres = 'cember@amoro.org';
  static const _anahtar = 'android_daveti_kapandi';

  /// Tercih okunana kadar kapalı sayılır ki kart bir an görünüp kaybolmasın.
  static final ValueNotifier<bool> kapandi = ValueNotifier(true);

  @visibleForTesting
  static bool Function() androidTarayici =
      () => kIsWeb && defaultTargetPlatform == TargetPlatform.android;

  static Future<void> yukle() async {
    if (!androidTarayici()) return;
    try {
      final p = await SharedPreferences.getInstance();
      kapandi.value = p.getBool(_anahtar) ?? false;
    } catch (_) {}
  }

  static Future<void> ayarla(bool v) async {
    kapandi.value = v;
    try {
      await (await SharedPreferences.getInstance()).setBool(_anahtar, v);
    } catch (_) {}
  }

  static Uri get posta {
    final konu = cev('Çember Android denemesi', 'Çember Android test');
    final govde = cev(
        'Merhaba, Çember’in Android uygulamasını denemek istiyorum.\n\nTelefonumda kullandığım Gmail adresi: ',
        'Hello, I would like to test the Çember Android app.\n\nThe Gmail address I use on my phone: ');
    // Uri.queryParameters boşluğu "+" yapar; posta uygulamaları onu olduğu gibi gösterir.
    return Uri.parse('mailto:$adres?subject=${Uri.encodeComponent(konu)}&body=${Uri.encodeComponent(govde)}');
  }
}

class AndroidDavetKarti extends StatelessWidget {
  const AndroidDavetKarti({super.key});

  void _kapat(BuildContext context, String mesaj) {
    AndroidDaveti.ayarla(true);
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(
        content: Text(mesaj),
        action: SnackBarAction(
          label: cev('Geri Al', 'Undo'),
          onPressed: () => AndroidDaveti.ayarla(false),
        ),
      ));
  }

  Future<void> _ac(BuildContext context) async {
    final yaz = await showDialog<bool>(context: context, builder: (_) => const _DavetPenceresi());
    if (yaz != true) return;
    var acildi = false;
    try {
      acildi = await launchUrl(AndroidDaveti.posta, webOnlyWindowName: '_self');
    } catch (_) {}
    if (acildi && context.mounted) {
      _kapat(context, cev('Teşekkürler! E-postayı göndermeyi unutma.', "Thank you! Don't forget to send the email."));
    }
  }

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Cikartma(
        yaricap: 18,
        child: Row(children: [
          Expanded(
            child: Semantics(
              button: true,
              label: cev('Çember Android’e geliyor. İlk deneyenlerden ol.', 'Çember is coming to Android. Be one of the first to try it.'),
              excludeSemantics: true,
              onTap: () => _ac(context),
              child: InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: () => _ac(context),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(10, 9, 4, 9),
                  child: Row(children: [
                    Container(
                      width: 54,
                      height: 48,
                      decoration: BoxDecoration(
                        color: AppTema.sinifRenkleri[2],
                        borderRadius: BorderRadius.circular(13),
                        border: Border.all(color: AppTema.ana, width: 2),
                      ),
                      child: Icon(Icons.android_rounded, size: 28, color: AppTema.ustMetin(AppTema.sinifRenkleri[2])),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(cev('Çember Android’e geliyor', 'Coming to Android'),
                            style: TextStyle(color: r.metinIkincil, fontSize: 13, fontWeight: FontWeight.w700)),
                        Text(cev('İlk deneyenlerden ol', 'Be one of the first'),
                            style: TextStyle(
                                fontFamily: AppTema.baslikFontu,
                                color: r.metin,
                                fontSize: 19,
                                height: 1.15,
                                fontWeight: FontWeight.w600)),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          Container(width: 1.5, height: 32, color: r.cizgi),
          const SizedBox(width: 2),
          IconButton(
            tooltip: cev('Android davetini kapat', 'Close the Android invitation'),
            constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
            icon: Icon(Icons.close_rounded, size: 20, color: r.metinIkincil),
            onPressed: () => _kapat(context, cev('Android daveti kaldırıldı.', 'Android invitation removed.')),
          ),
          const SizedBox(width: 4),
        ]),
      ),
    );
  }
}

class _DavetPenceresi extends StatefulWidget {
  const _DavetPenceresi();

  @override
  State<_DavetPenceresi> createState() => _DavetPenceresiState();
}

class _DavetPenceresiState extends State<_DavetPenceresi> {
  bool _kopyalandi = false;

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    Widget madde(IconData i, String m) => Padding(
          padding: const EdgeInsets.only(top: 12),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(i, size: 20, color: r.metinIkincil),
            const SizedBox(width: 10),
            Expanded(child: Text(m)),
          ]),
        );
    return AlertDialog(
      scrollable: true,
      title: Text(cev('Android uygulamasını dene', 'Try the Android app')),
      content: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(cev('Google, yayından önce en az 12 kişinin uygulamayı denemesini istiyor. Yardım eder misin?',
            'Google asks for at least 12 people to test the app before it is published. Can you help?')),
        madde(Icons.mail_outline_rounded, cev('Bize telefonunda kullandığın Gmail adresini yaz. Test başlayınca kurulum bağlantısını göndereceğiz.',
            'Email us the Gmail address you use on your phone. We will send the install link when the test starts.')),
        madde(Icons.event_available_outlined, cev('Uygulamayı 14 gün telefonunda tut, arada açıp kullan.',
            'Keep the app on your phone for 14 days and use it now and then.')),
        madde(Icons.lock_outline_rounded, cev('Adresini yalnız bu test için kullanırız. Sınıfların aynen kalır.',
            'We use your address only for this test. Your classes stay as they are.')),
        const SizedBox(height: 10),
        TextButton.icon(
          onPressed: () async {
            try {
              await Clipboard.setData(const ClipboardData(text: AndroidDaveti.adres));
              if (mounted) setState(() => _kopyalandi = true);
            } catch (_) {}
          },
          icon: Icon(_kopyalandi ? Icons.check_rounded : Icons.copy_rounded, size: 18),
          label: Text(_kopyalandi ? cev('Adres kopyalandı', 'Address copied') : AndroidDaveti.adres),
        ),
      ]),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context, false), child: Text(cev('Şimdi değil', 'Not now'))),
        ElevatedButton(onPressed: () => Navigator.pop(context, true), child: Text(cev('E-posta yaz', 'Write email'))),
      ],
    );
  }
}
