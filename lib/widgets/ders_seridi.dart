import 'package:flutter/material.dart';
import '../tema.dart';
import '../tema_renkleri.dart';
import 'cikartma.dart';
import '../dil.dart';

/// Sınıf ızgarasının üstündeki kısayol: bu gün ve saatte genelde açılan
/// sınıf. Izgaranın sırasına ve renklerine dokunmaz.
class DersSeridi extends StatelessWidget {
  final String ad;
  final String kod;

  /// Sınıfın ızgaradaki rengi.
  final Color renk;
  final bool aciklama;
  final VoidCallback onAc;
  final VoidCallback onGizle;

  const DersSeridi({
    super.key,
    required this.ad,
    required this.kod,
    required this.renk,
    required this.onAc,
    required this.onGizle,
    this.aciklama = false,
  });

  @override
  Widget build(BuildContext context) {
    final r = context.renk;
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Cikartma(
          yaricap: 18,
          child: Row(children: [
            Expanded(
              child: Semantics(
                button: true,
                label: cev('$ad sınıfını aç. Bu saatte genelde açtığın sınıf.', 'Open $ad. You usually open this class at this time.'),
                excludeSemantics: true,
                onTap: onAc,
                child: InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: onAc,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(10, 9, 4, 9),
                    child: Row(children: [
                      Container(
                        constraints: const BoxConstraints(minWidth: 54, minHeight: 48),
                        padding: const EdgeInsets.symmetric(horizontal: 8),
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: renk,
                          borderRadius: BorderRadius.circular(13),
                          border: Border.all(color: AppTema.ana, width: 2),
                        ),
                        child: Text(kod,
                            style: TextStyle(
                                fontFamily: AppTema.baslikFontu,
                                fontSize: 23,
                                fontWeight: FontWeight.w700,
                                color: AppTema.ustMetin(renk))),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(cev('Bu saatte genelde', 'At this time you usually'),
                              style: TextStyle(color: r.metinIkincil, fontSize: 13, fontWeight: FontWeight.w700)),
                          Text(cev('$ad sınıfını açıyorsun', 'open $ad'),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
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
            // Sahada tek elle açarken yanlışlıkla kapatılmasın.
            const SizedBox(width: 8),
            Container(width: 1.5, height: 32, color: r.cizgi),
            const SizedBox(width: 2),
            IconButton(
              tooltip: cev('$ad önerisini gizle', 'Hide $ad suggestion'),
              constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
              icon: Icon(Icons.close_rounded, size: 20, color: r.metinIkincil),
              onPressed: onGizle,
            ),
            const SizedBox(width: 4),
          ]),
        ),
        if (aciklama)
          Padding(
            padding: const EdgeInsets.fromLTRB(6, 11, 6, 0),
            child: Text(cev('Çember, bu gün ve saatte sık açtığın sınıfı buraya koyar. Profil’den kapatabilirsin.', 'Çember shows the class you often open on this day at this time. You can turn it off in Profile.'),
                style: TextStyle(color: r.metinIkincil, fontSize: 12.5)),
          ),
      ]),
    );
  }
}
