#!/usr/bin/env python3
"""WhatsApp/Telegram vb. link önizlemeleri: 1200x630 JPG + Open Graph etiketleri.

Yeni oyun ekleyince (kapak/<yol>.webp hazır olduktan sonra) depo kökünden çalıştır:
  python3 scripts/paylasim-karti.py            # hepsi
  python3 scripts/paylasim-karti.py mantar     # tek oyun (ana kart: "ana")
Gereken: Google Chrome, Pillow, internet (Barlow Condensed yazı tipi).
"""
import html, pathlib, re, subprocess, sys, tempfile
from PIL import Image

KOK = pathlib.Path(__file__).resolve().parent.parent
OYUN = KOK / 'web/oyunlar'
CIKTI = OYUN / 'paylasim'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SITE = 'https://cember.org'
# Etiket varsayılan olarak sol altta; orada oyuncu/çember varsa başka yere.
YER = {'kho-kho': 'sag', 'yoshi': 'sag', 'yuvayi-yagmala': 'orta'}
# Ana kartın altı kapağı
ANA = ['mantar', 'castleball', 'yoshi', 'tic-tac-ball', 'kaleli-yakan-top', 'iki-top']

STIL = '''<meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;
background:#fffdf9;font-family:"Barlow Condensed";color:#21170f}
.k{position:absolute;left:0;top:-22px;width:1200px;height:675px}
.e{position:absolute;bottom:28px;display:flex;align-items:center;gap:20px;height:96px;padding:0 30px 0 16px;
background:#fffdf9;border-radius:20px;box-shadow:0 6px 24px #21170f40;font-size:62px;font-weight:700;white-space:nowrap}
.e img{width:66px;height:66px;border-radius:15px}
.sol{left:28px}.sag{right:28px}.orta{left:50%;transform:translateX(-50%)}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.g img{display:block;width:100%;height:231px;object-fit:cover}
.b{position:absolute;bottom:0;height:162px;width:100%;display:flex;align-items:center;gap:28px;padding:0 44px}
.b img{width:96px;height:96px;border-radius:22px}.b b{font-size:84px;line-height:1}.b i{font-style:normal;color:#0b9e9e}
.b span{margin-left:auto;font-size:38px;font-weight:600;color:#6b5a4a;text-align:right;line-height:1.1}
</style>'''
LOGO = f'<img src="{(KOK / "web/icons/Icon-192.png").as_uri()}">'


def kapak(yol):
    return (OYUN / 'kapak' / f'{yol}.webp').as_uri()


def ciz(yol, govde):
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        (t / 'k.html').write_text(STIL + govde, encoding='utf-8')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--mute-audio', '--hide-scrollbars',
                        f'--user-data-dir={t}/p', '--window-size=1200,800', '--virtual-time-budget=8000',
                        f'--screenshot={t}/k.png', (t / 'k.html').as_uri()],
                       check=True, timeout=60, stderr=subprocess.DEVNULL)
        im = Image.open(t / 'k.png').convert('RGB').crop((0, 0, 1200, 630))
        CIKTI.mkdir(exist_ok=True)
        # WhatsApp büyük görselleri atlayabiliyor: 300 KB altında tut
        for q in (86, 80, 74, 68, 60):
            im.save(CIKTI / f'{yol}.jpg', quality=q, optimize=True, progressive=False)
            if (CIKTI / f'{yol}.jpg').stat().st_size < 290_000:
                break


def etiketle(dosya, adres, yol, baslik, aciklama):
    s = dosya.read_text(encoding='utf-8')
    s = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\n', '', s)
    d = lambda x: html.escape(x, quote=True)
    img = f'{SITE}/oyunlar/paylasim/{yol}.jpg'
    og = ''.join(f'<meta property="og:{k}" content="{d(v)}">\n' for k, v in [
        ('type', 'website'), ('site_name', 'Çember'), ('locale', 'tr_TR'), ('url', SITE + adres),
        ('title', baslik), ('description', aciklama), ('image', img), ('image:type', 'image/jpeg'),
        ('image:width', '1200'), ('image:height', '630'), ('image:alt', baslik)])
    og += '<meta name="twitter:card" content="summary_large_image">\n'
    s, n = re.subn(r'(<meta name="description"[^>]*>\n)', lambda m: m[1] + og, s, count=1)
    assert n == 1, f'{dosya}: description etiketi yok'
    dosya.write_text(s, encoding='utf-8')


def main():
    sec = sys.argv[1:]
    for d in sorted(OYUN.glob('*/index.html')):
        yol = d.parent.name
        if sec and yol not in sec:
            continue
        s = d.read_text(encoding='utf-8')
        ad = html.unescape(re.search(r'<title>(.*?) · Çember</title>', s)[1])
        ac = html.unescape(re.search(r'name="description" content="([^"]*)"', s)[1]).split(': ', 1)[-1]
        ac = {'i': 'İ', 'ı': 'I'}.get(ac[0], ac[0].upper()) + ac[1:]
        ciz(yol, f'<img class="k" src="{kapak(yol)}"><div class="e {YER.get(yol, "sol")}">{LOGO}{html.escape(ad)}</div>')
        etiketle(d, f'/oyunlar/{yol}/', yol, f'{ad} nasıl oynanır?', ac)
        print(yol, (CIKTI / f'{yol}.jpg').stat().st_size // 1024, 'KB |', ac)
    if not sec or 'ana' in sec:
        ciz('ana', '<div class="g">' + ''.join(f'<img src="{kapak(y)}">' for y in ANA) + f'</div><div class="b">{LOGO}'
            '<b><i>Çember</i> Oyunlar</b><span>Beden eğitimi dersleri için<br>animasyonlu oyunlar</span></div>')
        etiketle(OYUN / 'index.html', '/oyunlar/', 'ana', 'Çember Oyunlar',
                 'Beden eğitimi dersleri için oyunlar, animasyonlu anlatımlarıyla.')
        print('ana', (CIKTI / 'ana.jpg').stat().st_size // 1024, 'KB')


main()
