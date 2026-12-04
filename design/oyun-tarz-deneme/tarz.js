// Tarz denemesi: oyun.html#taktik | #tebesir | #karakter | #birlesik (boş = şimdiki)
{
const ad = (location.hash || '').slice(1);
const yalin = /(^|&)yalin/.test(location.search.slice(1)) || window.self !== window.top;
if (yalin) document.body.classList.add('yalin');
const RENK = ['#0b9e9e', '#e8475f', '#3d6fd8', '#f2a516', '#7b4bc4', '#2fa84f', '#ff7a2b', '#d63e9a', '#24366b', '#9a6a34'];
const now = () => performance.now() / 1000;
const css = s => { const el = document.createElement('style'); el.textContent = s; document.head.appendChild(el); };
const pastel = (hex, k = .45) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * k)); return `rgb(${c.join(',')})`; };
const ok = (x, y, col, w = 3, op = .85) => `<path d="M${x - 9} ${y - 7}L${x} ${y}L${x - 9} ${y + 7}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
// Hareket okları: önümüzdeki 1,4 sn'de yer değiştirecek her oyuncu için kesikli yol
const yol = (renkFn, w) => (tt, st, n, R, ballTau, BEND) => { let h = '';
  for (let i = 0; i < n; i++) { const a = st(i, tt); if (a.m) continue; const pts = [[a.x, a.y]];
    for (let k = 1; k <= 7; k++) { const q = st(i, tt + k * .2); if (q.m) break; pts.push([q.x, q.y]); }
    const L = pts[pts.length - 1]; if (Math.hypot(L[0] - a.x, L[1] - a.y) < 45) continue;
    const P2 = pts[pts.length - 2], ang = Math.atan2(L[1] - P2[1], L[0] - P2[0]) * 180 / Math.PI;
    h += `<polyline points="${pts.map(p => p.map(v => v.toFixed(0)).join(',')).join(' ')}" fill="none" stroke="${renkFn(R[i])}" stroke-width="${w}" stroke-dasharray="2 9" stroke-linecap="round" opacity=".85"/><g transform="translate(${L[0].toFixed(0)} ${L[1].toFixed(0)}) rotate(${ang.toFixed(0)})">${ok(0, 0, renkFn(R[i]), w)}</g>`; }
  if (tt < BEND) { const b0 = ballTau(tt), b1 = ballTau(tt + .45); if (b1.z > 0 && b0.z === 0 && Math.hypot(b1.p[0] - b0.p[0], b1.p[1] - b0.p[1]) > 30) {
    const ang = Math.atan2(b1.p[1] - b0.p[1], b1.p[0] - b0.p[0]) * 180 / Math.PI;
    h += `<line x1="${b0.p[0]}" y1="${b0.p[1]}" x2="${b1.p[0]}" y2="${b1.p[1]}" stroke="#e0a800" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(${b1.p[0]} ${b1.p[1]}) rotate(${ang.toFixed(0)})">${ok(0, 0, '#e0a800', 3)}</g>`; } }
  return h; };

const T = {};
// 1) Taktik tahtası: beyaz tahta, mıknatıslı pullar, kalem okları
T.taktik = {
  css: `.field{--floor:#f6f7f4;--plank:#f6f7f4;--line:#2a3a55;--ball:#ffcf33;--tq:#0a8f8f;--bg:#fff;--ink:#2a3a55;border:10px solid #c8cdd2;border-radius:12px;box-shadow:inset 0 0 0 1px #aab}.field .lbl{font:700 27px Caveat,cursive}.field .sm{font:700 20px Caveat,cursive}`,
  floor: f => { let g = ''; for (let x = -900; x < 1000; x += 40) g += `<line x1="${x}" y1="-120" x2="${x}" y2="720" stroke="#2a3a55" stroke-opacity=".05"/>`; for (let y = -120; y < 720; y += 40) g += `<line x1="-920" y1="${y}" x2="1000" y2="${y}" stroke="#2a3a55" stroke-opacity=".05"/>`; return f + g; },
  kid: (x, y, i, thr, win) => `<g transform="translate(${x} ${y}) scale(1.25)"><circle cy="3" r="17" fill="#000" opacity=".18"/>${win ? '<circle r="25" fill="none" stroke="#e0a800" stroke-width="4"/>' : ''}${thr ? '<circle r="23" fill="none" stroke="var(--or)" stroke-width="3" stroke-dasharray="4 5"/>' : ''}<circle r="17" fill="${RENK[i]}" stroke="#fff" stroke-width="3"/><ellipse cx="-5" cy="-7" rx="8" ry="4" fill="#fff" opacity=".3"/><text y="6" text-anchor="middle" style="font:700 17px 'Barlow Condensed',sans-serif;fill:#fff">${i + 1}</text></g>`,
  shroom: (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${1.25 * s})"><circle cy="3" r="17" fill="#000" opacity=".15"/><circle r="17" fill="#fff" stroke="${RENK[i]}" stroke-width="4"/><path d="M-11 1A11 9 0 0 1 11 1Z" fill="#d2553a"/><rect x="-4" y="1" width="8" height="8" rx="2" fill="#e9dcc3"/><circle cx="-4" cy="-3" r="1.8" fill="#fff"/><circle cx="3" cy="-5" r="1.5" fill="#fff"/></g>`,
  ball: (x, y, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><circle r="9" fill="var(--ball)" stroke="#2a3a55" stroke-width="2"/></g>`,
  burst: (x, y, k) => `<g transform="translate(${x} ${y}) rotate(${k * 20})" opacity="${1 - k}"><path d="M-${20 + 16 * k} 0L${20 + 16 * k} 0M0 -${20 + 16 * k}L0 ${20 + 16 * k}M-${14 + 12 * k} -${14 + 12 * k}L${14 + 12 * k} ${14 + 12 * k}" stroke="#d2553a" stroke-width="3" stroke-linecap="round"/></g>`,
  yol: yol(c => c, 3)
};
// 2) Tebeşir tahtası: yeşil tahta, titrek tebeşir çizgileri
T.tebesir = {
  css: `.field{--floor:#2b4336;--plank:#2b4336;--line:#eef0e6;--ball:#ffe680;--tq:#8fe3da;--or:#ffb07a;--bg:#2b4336;--ink:#f3f1e7;border:12px solid #7a5530;border-radius:10px}.field .lbl{font:700 28px Caveat,cursive}.field .sm{font:700 21px Caveat,cursive}#cam{filter:url(#tb)}`,
  defs: `<filter id="tb" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 0 2.25" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`,
  floor: f => { let g = ''; [[-500, 200, 380, 160], [300, 420, 300, 120], [700, 120, 260, 110], [100, 60, 220, 70]].forEach(([x, y, rx, ry]) => g += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".035"/>`); return f + g; },
  kid: (x, y, i, thr, win) => `<g transform="translate(${x} ${y}) scale(1.25)">${win ? '<circle r="26" fill="none" stroke="#ffe680" stroke-width="3"/><circle r="31" fill="none" stroke="#ffe680" stroke-width="2"/>' : ''}${thr ? '<circle r="23" fill="none" stroke="#ffb07a" stroke-width="3" stroke-dasharray="5 6"/>' : ''}<circle r="16" fill="${pastel(RENK[i])}" fill-opacity=".25" stroke="${pastel(RENK[i])}" stroke-width="3.5"/><text y="7" text-anchor="middle" style="font:700 22px Caveat,cursive;fill:#f3f1e7">${i + 1}</text></g>`,
  shroom: (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${1.25 * s})"><rect x="-6" y="-1" width="12" height="13" rx="3" fill="none" stroke="${pastel(RENK[i])}" stroke-width="3"/><path d="M-19 1A19 16 0 0 1 19 1Z" fill="#ff8f7a" fill-opacity=".3" stroke="#ff8f7a" stroke-width="3"/><circle cx="-7" cy="-6" r="2.5" fill="#f3f1e7"/><circle cx="5" cy="-9" r="2" fill="#f3f1e7"/><circle cx="10" cy="-3" r="1.8" fill="#f3f1e7"/></g>`,
  ball: (x, y, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><circle r="8" fill="#ffe680" fill-opacity=".45" stroke="#ffe680" stroke-width="3"/></g>`,
  burst: (x, y, k) => { let d = ''; for (let a = 0; a < 6; a++) { const r = a * Math.PI / 3 + .3, r1 = 18 + 12 * k, r2 = 28 + 18 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="#f3f1e7" stroke-width="3.5" stroke-linecap="round" opacity="${1 - k}"/>`; },
  yol: yol(c => pastel(c, .35), 3)
};
// 3) Çember karakterleri: nane zemin, yüz ifadeli yuvarlak karakterler
const yuz = (mod, i) => {
  const g = mod === 'thr' ? '<path d="M-9 -9L-3 -7M9 -9L3 -7" stroke="#1f2a33" stroke-width="2" stroke-linecap="round"/>' : '';
  const goz = mod === 'win' ? '<path d="M-9 -3Q-6 -7 -3 -3M3 -3Q6 -7 9 -3" fill="none" stroke="#1f2a33" stroke-width="2.4" stroke-linecap="round"/>'
    : `<ellipse cx="-6" cy="-3" rx="3.6" ry="4.2" fill="#fff"/><ellipse cx="6" cy="-3" rx="3.6" ry="4.2" fill="#fff"/><circle cx="${mod === 'thr' ? -5 : -6}" cy="-2.4" r="2.1" fill="#1f2a33"/><circle cx="${mod === 'thr' ? 7 : 6}" cy="-2.4" r="2.1" fill="#1f2a33"/>`;
  const agiz = mod === 'win' ? '<path d="M-7 4Q0 13 7 4Z" fill="#1f2a33"/>' : mod === 'thr' ? '<path d="M-5 6H5" stroke="#1f2a33" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M-5 5Q0 9 5 5" fill="none" stroke="#1f2a33" stroke-width="2.2" stroke-linecap="round"/>';
  return g + goz + agiz + '<circle cx="-11" cy="4" r="2.6" fill="#ff8fa3" opacity=".55"/><circle cx="11" cy="4" r="2.6" fill="#ff8fa3" opacity=".55"/>'; };
T.karakter = {
  css: `.field{--floor:#dcf1ec;--plank:#d2ebe5;--line:#ffffff;--ball:#ffcf33;--bg:#fff;--ink:#1f2a33}`,
  kid: (x, y, i, thr, win) => { const b = 1 + .05 * Math.sin(now() * 7 + i * 1.7);
    return `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cy="15" rx="15" ry="5" fill="#000" opacity=".15"/><g transform="translate(0 12) scale(${(2 - b).toFixed(3)} ${b.toFixed(3)}) translate(0 -12)">${thr ? '<circle r="24" fill="none" stroke="var(--or)" stroke-width="3" stroke-dasharray="6 5"/>' : ''}<circle r="17" fill="${RENK[i]}" stroke="#fff" stroke-width="3"/><ellipse cx="-6" cy="-10" rx="6" ry="3.5" fill="#fff" opacity=".3"/>${yuz(win ? 'win' : thr ? 'thr' : '', i)}</g>${win ? '<path transform="translate(0 -30)" d="M0 -10L3 -3L10 -3L4.5 1.5L6.5 9L0 4.5L-6.5 9L-4.5 1.5L-10 -3L-3 -3Z" fill="#ffcf33" stroke="#e0a800" stroke-width="1.5"/>' : ''}</g>`; },
  shroom: (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${1.25 * s})"><ellipse cy="13" rx="17" ry="5" fill="#000" opacity=".15"/><circle cy="3" r="12" fill="${RENK[i]}" stroke="#fff" stroke-width="2.5"/><ellipse cx="-4" cy="5" rx="2.4" ry="2.8" fill="#fff"/><ellipse cx="4" cy="5" rx="2.4" ry="2.8" fill="#fff"/><circle cx="-4" cy="5.6" r="1.4" fill="#1f2a33"/><circle cx="4" cy="5.6" r="1.4" fill="#1f2a33"/><ellipse cy="11" rx="1.8" ry="2" fill="#1f2a33"/><path d="M-21 1A21 17 0 0 1 21 1Q0 6 -21 1Z" fill="#e8475f" stroke="#fff" stroke-width="2"/><circle cx="-9" cy="-7" r="3.3" fill="#fff"/><circle cx="4" cy="-11" r="2.7" fill="#fff"/><circle cx="12" cy="-3" r="2.2" fill="#fff"/></g>`,
  ball: (x, y, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><circle r="9" fill="#ffcf33" stroke="#e0a800" stroke-width="2"/><path d="M-9 0A9 4 0 0 0 9 0M0 -9A4 9 0 0 0 0 9" fill="none" stroke="#e0a800" stroke-width="1.5"/></g>`,
  burst: (x, y, k) => { let h = ''; for (let a = 0; a < 5; a++) { const r = a * Math.PI * 2 / 5 - Math.PI / 2, d = 22 + 26 * k; h += `<path transform="translate(${(x + Math.cos(r) * d).toFixed(1)} ${(y + Math.sin(r) * d).toFixed(1)}) scale(${(.8 - .4 * k).toFixed(2)})" d="M0 -8L2.4 -2.4L8 -2.4L3.6 1.2L5.2 7.2L0 3.6L-5.2 7.2L-3.6 1.2L-8 -2.4L-2.4 -2.4Z" fill="${a % 2 ? '#ff6a2b' : '#ffcf33'}" opacity="${1 - k}"/>`; } return h; }
};
// 4) Birleşik (önerim): karakterler + taktik okları
T.birlesik = Object.assign({}, T.karakter, { yol: yol(c => c, 3) });

const s = T[ad];
if (s) { css(s.css); if (s.defs) { const svg = document.getElementById('svg'); svg.insertAdjacentHTML('afterbegin', `<defs>${s.defs}</defs>`); } window.TARZ = s; }
}
