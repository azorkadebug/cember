// Telefon ve tablet için QR kartlarının A4 PDF'i. Mobil tarayıcılarda window.print() güvenilir
// olmadığından dosya burada üretilir. Yazı ve çerçeve tuvale çizilip JPEG olarak, QR kareleri vektör
// olarak yazılır. Bilgisayardaki baskı ogretmen.css @media print ile yapılır; tasarım değişirse ikisi de.
import { qrcode } from '/oryantiring/kutuphane/qrcode.mjs';

const EN = 210, BOY = 297;
const S = 8; // piksel/mm (yaklaşık 200 dpi)
const PT = 72 / 25.4;
const BASLIK = '"Figtree Baslik", system-ui, sans-serif';
const GOVDE = '"Figtree Govde", system-ui, sans-serif';
const KOD = 'ui-monospace, Menlo, Consolas, monospace';
const KOYU = '#12302A', TURUNCU = '#FF5A1F';

const baslik = (n) => (n.tur === 'basla' ? 'BAŞLA' : n.tur === 'bitis' ? 'BİTİŞ' : String(n.no));
const yer = (n) => (n.tur === 'hedef' && n.ad !== `Hedef ${n.no}` ? n.ad || '' : '');

function yaziTipi(c, boy, agirlik, aile) { c.font = `${agirlik} ${boy * S}px ${aile}`; }

/** Metni genişliğe göre böler; tek başına sığmayan sözcük harften bölünür. */
function bol(c, metin, en) {
  const satirlar = [];
  let s = '';
  for (const sozcuk of metin.trim().split(/\s+/)) {
    const aday = s ? `${s} ${sozcuk}` : sozcuk;
    if (c.measureText(aday).width <= en * S) { s = aday; continue; }
    if (s) satirlar.push(s);
    s = '';
    for (const harf of sozcuk) {
      if (s && c.measureText(s + harf).width > en * S) { satirlar.push(s); s = ''; }
      s += harf;
    }
  }
  if (s) satirlar.push(s);
  return satirlar;
}

/** (x, y) kutusunun ortasına yazar; sığana kadar küçültür. Ölçüler mm. */
function yaz(c, metin, x, y, en, boy, { punto, satir = 1, agirlik = 600, aile = GOVDE, renk = '#000', hiza = 'center' }) {
  if (!metin) return;
  let satirlar;
  for (let p = punto; ; p *= 0.93) {
    yaziTipi(c, p, agirlik, aile);
    satirlar = bol(c, metin, en);
    if ((satirlar.length <= satir && satirlar.length * p * 1.15 <= boy + 0.01) || p < punto * 0.3) { punto = p; break; }
  }
  c.fillStyle = renk;
  c.textAlign = hiza;
  c.textBaseline = 'alphabetic';
  const px = hiza === 'center' ? x + en / 2 : hiza === 'right' ? x + en : x;
  const ilk = y + boy / 2 - ((satirlar.length - 1) * punto * 1.15) / 2 + punto * 0.35;
  satirlar.forEach((t, i) => c.fillText(t, px * S, (ilk + i * punto * 1.15) * S));
}

function kutu(c, x, y, en, boy, r) {
  c.beginPath();
  c.moveTo((x + r) * S, y * S);
  c.arcTo((x + en) * S, y * S, (x + en) * S, (y + boy) * S, r * S);
  c.arcTo((x + en) * S, (y + boy) * S, x * S, (y + boy) * S, r * S);
  c.arcTo(x * S, (y + boy) * S, x * S, y * S, r * S);
  c.arcTo(x * S, y * S, (x + en) * S, y * S, r * S);
  c.closePath();
}

function simge(c, x, y, boy) {
  const k = (boy * S) / 40;
  c.save();
  c.translate(x * S, y * S);
  c.scale(k, k);
  const cizgi = (d, dolgu) => { c.fillStyle = dolgu; c.fill(new Path2D(d)); };
  cizgi('M9 2h22a7 7 0 0 1 7 7v22a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7V9a7 7 0 0 1 7-7z', '#fff');
  cizgi('M38 9v22a7 7 0 0 1-7 7H9a7 7 0 0 1-5-2L36 4a7 7 0 0 1 2 5z', TURUNCU);
  c.beginPath(); c.arc(20, 20, 9.5, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.lineWidth = 2.4; c.strokeStyle = KOYU; c.stroke();
  cizgi('M20 13l3 7h-6z', '#23805A');
  cizgi('M20 27l3-7h-6z', '#F6B042');
  c.restore();
}

function marka(c, x, y, en, boy, okul, { punto, simgeBoy, r, pay }) {
  kutu(c, x, y, en, boy, r); c.fillStyle = KOYU; c.fill();
  simge(c, x + pay, y + (boy - simgeBoy) / 2, simgeBoy);
  const sol = x + pay + simgeBoy + pay * 0.6;
  yaziTipi(c, punto, 900, BASLIK);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const ty = (y + boy / 2 + punto * 0.35) * S;
  const a = c.measureText('ÇEMBER ').width, b = c.measureText('ORYANTİRİNG').width;
  c.fillStyle = '#fff'; c.fillText('ÇEMBER', sol * S, ty);
  c.fillStyle = '#FFA06E'; c.fillText('ORYANTİRİNG', sol * S + a, ty);
  const okulX = sol + (a + b) / S + pay;
  yaz(c, okul, okulX, y, x + en - pay - okulX, boy, { punto: punto * 0.55, satir: 2, renk: '#fff', hiza: 'right' });
}

/** Turuncu-beyaz bayrak zemini; QR kareleri sayfaya vektör olarak eklenir. */
function bayrakQr(c, qrler, n, x, y, boy, pay, adres) {
  const [X, Y, B] = [x * S, y * S, boy * S];
  c.fillStyle = '#fff'; c.fillRect(X, Y, B, B);
  c.beginPath(); c.moveTo(X + B, Y); c.lineTo(X + B, Y + B); c.lineTo(X, Y + B); c.closePath();
  c.fillStyle = TURUNCU; c.fill();
  c.lineWidth = 0.6 * S; c.strokeStyle = '#000';
  c.beginPath(); c.moveTo(X + B, Y); c.lineTo(X, Y + B); c.stroke();
  c.strokeRect(X, Y, B, B);
  qrler.push({ metin: `${adres}#q=${n.jeton}`, x: x + pay, y: y + pay, boy: boy - 2 * pay });
}

function kesikli(c, x, y, en, boy) {
  c.save(); c.setLineDash([2 * S, 1.5 * S]); c.lineWidth = 0.3 * S; c.strokeStyle = '#777';
  c.strokeRect(x * S, y * S, en * S, boy * S); c.restore();
}

const NOT = 'Okul etkinliği, lütfen sökmeyin.', SITE = 'cember.org/oryantiring';

function tekli(c, q, n, okul, adres) {
  const x = 10, y = 13, en = 190;
  kutu(c, x + 0.8, y + 0.8, en - 1.6, 269.4, 5); c.lineWidth = 1.6 * S; c.strokeStyle = '#000'; c.stroke();
  marka(c, x + 9, y + 8, 172, 20, okul, { punto: 8.5, simgeBoy: 14, r: 4, pay: 6 });
  const ad = yer(n);
  yaz(c, baslik(n), x + 9, y + 30, 172, ad ? 34 : 50, { punto: 35, satir: 1, agirlik: 900, aile: BASLIK });
  yaz(c, ad, x + 9, y + 64, 172, 17, { punto: 7.4, satir: 2, agirlik: 800 });
  bayrakQr(c, q, n, x + 19, y + 84, 152, 13, adres);
  yaz(c, 'ELLE GİRİŞ KODU', x + 9, y + 241, 82, 6, { punto: 3.4 });
  yaz(c, n.jeton, x + 9, y + 247, 82, 14, { punto: 10, agirlik: 800, aile: KOD });
  yaz(c, NOT, x + 95, y + 241, 86, 7, { punto: 4, hiza: 'right' });
  yaz(c, SITE, x + 95, y + 248, 86, 9, { punto: 5.6, agirlik: 800, hiza: 'right' });
}

function dortlu(c, q, n, okul, adres, i) {
  const x = 10 + (i % 2) * 95, y = 10.5 + Math.floor(i / 2) * 138;
  kesikli(c, x, y, 95, 138);
  marka(c, x + 3.5, y + 3.5, 88, 11, okul, { punto: 4.2, simgeBoy: 7.5, r: 2.5, pay: 3 });
  const ad = yer(n);
  yaz(c, baslik(n), x + 3.5, y + 15.5, 88, ad ? 14 : 23, { punto: ad ? 12 : 16, agirlik: 900, aile: BASLIK });
  yaz(c, ad, x + 3.5, y + 29.5, 88, 9.5, { punto: 4.2, satir: 2 });
  bayrakQr(c, q, n, x + 5, y + 40, 85, 7, adres);
  yaz(c, n.jeton, x + 3.5, y + 126, 42, 9, { punto: 5.6, agirlik: 800, aile: KOD });
  yaz(c, NOT, x + 46, y + 126, 45.5, 4, { punto: 2.5, hiza: 'right' });
  yaz(c, SITE, x + 46, y + 130, 45.5, 4.5, { punto: 3, agirlik: 800, hiza: 'right' });
}

function sekizli(c, q, n, okul, adres, i) {
  const x = 10 + (i % 2) * 95, y = 10.5 + Math.floor(i / 2) * 69, sx = x + 67, en = 25;
  kesikli(c, x, y, 95, 69);
  bayrakQr(c, q, n, x + 3, y + 3.5, 62, 5, adres);
  kutu(c, sx, y + 3.5, en, 17, 2.5); c.fillStyle = KOYU; c.fill();
  simge(c, sx + en / 2 - 3.25, y + 4.5, 6.5);
  yaz(c, 'ÇEMBER', sx + 1, y + 11.5, en - 2, 3.5, { punto: 2.7, agirlik: 900, aile: BASLIK, renk: '#fff' });
  yaz(c, 'ORYANTİRİNG', sx + 1, y + 15, en - 2, 3.5, { punto: 2.7, agirlik: 900, aile: BASLIK, renk: '#FFA06E' });
  yaz(c, baslik(n), sx, y + 22, en, 13, { punto: 11, agirlik: 900, aile: BASLIK });
  yaz(c, yer(n), sx, y + 36, en, 15, { punto: 3.3, satir: 4 });
  yaz(c, n.jeton, sx, y + 52, en, 6, { punto: 3.9, agirlik: 800, aile: KOD });
  yaz(c, NOT, sx, y + 58.5, en, 4.6, { punto: 1.95, satir: 2 });
  yaz(c, SITE, sx, y + 63, en, 3, { punto: 2.1, agirlik: 800 });
}

/** QR'ın PDF çizim komutları: beyaz sessiz alan (4 kare) ve satır satır siyah dikdörtgenler. */
function qrKomut({ metin, x, y, boy }) {
  const qr = qrcode(0, 'Q');
  qr.addData(metin);
  qr.make();
  const n = qr.getModuleCount(), k = boy / (n + 8);
  const dik = (dx, dy, en, yuk) => `${(dx * PT).toFixed(3)} ${((BOY - dy - yuk) * PT).toFixed(3)} ${(en * PT).toFixed(3)} ${(yuk * PT).toFixed(3)} re`;
  const p = [`1 g ${dik(x, y, boy, boy)} f 0 g`];
  for (let s = 0; s < n; s += 1) {
    for (let a = 0; a < n; a += 1) {
      if (!qr.isDark(s, a)) continue;
      let son = a;
      while (son + 1 < n && qr.isDark(s, son + 1)) son += 1;
      p.push(dik(x + (a + 4) * k, y + (s + 4) * k, (son - a + 1) * k, k));
      a = son;
    }
  }
  p.push('f');
  return p.join('\n');
}

function pdfYaz(sayfalar) {
  const kod = new TextEncoder();
  const parcalar = [], yerler = [];
  let konum = 0;
  const ekle = (v) => { const b = typeof v === 'string' ? kod.encode(v) : v; parcalar.push(b); konum += b.length; };
  const nesne = (no, ...govde) => { yerler[no] = konum; ekle(`${no} 0 obj\n`); govde.forEach(ekle); ekle('\nendobj\n'); };
  const W = (EN * PT).toFixed(2), H = (BOY * PT).toFixed(2);
  ekle('%PDF-1.4\n');
  nesne(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
  nesne(2, `<< /Type /Pages /Count ${sayfalar.length} /Kids [${sayfalar.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  sayfalar.forEach((s, i) => {
    const no = 3 + i * 3;
    const cizim = `q ${W} 0 0 ${H} 0 0 cm /R Do Q\n${s.komut}\n`;
    nesne(no, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /R ${no + 1} 0 R >> >> /Contents ${no + 2} 0 R >>`);
    nesne(no + 1, `<< /Type /XObject /Subtype /Image /Width ${EN * S} /Height ${BOY * S} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.resim.length} >>\nstream\n`, s.resim, '\nendstream');
    nesne(no + 2, `<< /Length ${cizim.length} >>\nstream\n${cizim}endstream`);
  });
  const xref = konum;
  ekle(`xref\n0 ${yerler.length}\n0000000000 65535 f \n${yerler.slice(1).map((k) => `${String(k).padStart(10, '0')} 00000 n \n`).join('')}`);
  ekle(`trailer\n<< /Size ${yerler.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parcalar, { type: 'application/pdf' });
}

/** @param adet sayfadaki QR sayısı: 1, 4 ya da 8 */
export async function baskiPdf(noktalar, adet, okul, adres) {
  await Promise.all([`900 40px ${BASLIK}`, `600 40px ${GOVDE}`, `800 40px ${GOVDE}`]
    .map((f) => document.fonts.load(f, 'ÇEMBERİŞ şğ 0123').catch(() => {})));
  const tuval = document.createElement('canvas');
  tuval.width = EN * S;
  tuval.height = BOY * S;
  const c = tuval.getContext('2d');
  const ciz = { 1: tekli, 4: dortlu, 8: sekizli }[adet];
  const sayfalar = [];
  for (let i = 0; i < noktalar.length; i += adet) {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, tuval.width, tuval.height);
    const qrler = [];
    noktalar.slice(i, i + adet).forEach((n, k) => ciz(c, qrler, n, okul || '', adres, k));
    const resim = await new Promise((tamam, hata) => {
      tuval.toBlob((b) => (b ? tamam(b) : hata(new Error('Sayfa çizilemedi.'))), 'image/jpeg', 0.9);
    });
    sayfalar.push({ resim: new Uint8Array(await resim.arrayBuffer()), komut: qrler.map(qrKomut).join('\n') });
  }
  tuval.width = 0; // iPhone tuval belleğini hemen bıraksın
  return pdfYaz(sayfalar);
}
