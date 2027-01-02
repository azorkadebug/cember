// Patintero hareket ve sayım motoru. Çizim yapmaz; sahne.js yalnız PatinteroKoreo.durum(t) okur.
// Saha: x -6..6 (boy), y -3..3 (en); enine çizgiler x = -6, -2, 2, 6; orta çizgi y = 0. Birim metre.
(function (root) {
  'use strict';
  const DURATION = 92, HZ = 20, N = DURATION * HZ + 1;
  const RULES = [[0, 8.5], [19, 21], [29, 30], [36, 36.2], [42, 42], [54, 55.5], [61, 62], [71, 71], [84, 84.5]].map(([startT, jumpT]) => ({ startT, jumpT }));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const lin = (a, b, t) => clamp((t - a) / (b - a));
  const TAKAS = 65.4; // ebelemeden sonra rollerin değiştiği an

  // ---- Tebeşir çizgileri: [x1,y1,x2,y2,başlangıç,bitiş,çizen,biçim] ; 'g' geri geri, 'i' ileri çizer
  const CIZGI = [
    [0, -3, -6, -3, 8, 13.4, 0, 'g'], [0, -3, 6, -3, 8, 13.4, 4, 'g'],
    [0, 3, -6, 3, 8, 13.4, 1, 'g'], [0, 3, 6, 3, 8, 13.4, 5, 'g'],
    [0, 0, -6, 0, 8, 13.1, 2, 'g'], [0, 0, 6, 0, 8, 13.1, 6, 'g'],
    [-2, -3, -2, 3, 10.8, 15.9, 3, 'g'], [2, -3, 2, 3, 10.8, 15.9, 7, 'g'],
    [-6, -3, -6, 0, 14.4, 16.9, 0, 'i'], [-6, 3, -6, 0, 14.4, 16.9, 1, 'i'],
    [6, -3, 6, 0, 14.4, 16.9, 4, 'i'], [6, 3, 6, 0, 14.4, 16.9, 5, 'i']
  ];
  const cizU = (c, t) => { const u = lin(c[4], c[5], t); return u - Math.sin(2 * Math.PI * u) / (4 * Math.PI); };
  function cizen(c, t) { // çizen çocuğun yeri: tebeşirin .45 m arkasında
    const u = cizU(c, t), dx = c[2] - c[0], dy = c[3] - c[1], d = Math.hypot(dx, dy), k = c[7] === 'g' ? .45 : -.45;
    return [c[0] + dx * u + dx / d * k, c[1] + dy * u + dy / d * k];
  }

  // ---- Yol noktaları [t, x, y]
  const yol = Array.from({ length: 8 }, () => []);
  const ekle = (i, ...p) => { for (const q of p) yol[i].push(q); };
  // Geliş: ikişer ikişer kapıdan girip çizim yerlerine koşarlar
  const gel = [2, 1, 3.9, 1.9, 0, 0, 2.6, 0], hedef = {}, GY = [-4.1, -3.6, -3.6, -4.8, -4.0, -3.1, -4.3, -4.9];
  CIZGI.forEach(c => { if (!(c[6] in hedef)) hedef[c[6]] = cizen(c, c[4]); });
  for (let i = 0; i < 8; i++) {
    const g = gel[i] * .55, ust = i < 4 ? 0 : 1, [hx, hy] = hedef[i];
    ekle(i, [0, -11.2 - gel[i] * 1.15, GY[i]], [.9 + g, -9.6, GY[i]]);
    if (i === 3 || i === 7) ekle(i, [5.6, hx, -4.1], [9.8, hx, -4.1], [10.6, hx, hy], [10.8, hx, hy]);
    else {
      if (hy > -2) ekle(i, [4.1 + g * .4, -5.2 + ust * 1.1, hy > 1 ? .6 + ust * .9 : -1.9 + ust * .9]);
      else ekle(i, [3.9, -4.4 + ust * 1.5, -3.6]);
      ekle(i, [6.6, hx, hy], [8, hx, hy]);
    }
  }
  for (const c of CIZGI) for (let t = c[4]; t <= c[5] + .001; t += .25) ekle(c[6], [t, ...cizen(c, Math.min(t, c[5]))]);
  // Çizim sonrası toplanma, taş-kağıt-makas (kaptanlar 0 ve 4)
  const TOPLAN = [[-.62, 0], [-1.9, .95], [-2.5, -.35], [-1.2, 2.1], [.62, 0], [1.9, .95], [2.5, -.35], [1.2, 2.1]];
  const ara = { 2: [14.4, -7.6, 0], 6: [14.4, 7.6, 0], 3: [16.6, -2.3, 4.1], 7: [16.6, 2.3, 4.1], 0: [17.5, -6.7, -1.2], 1: [17.5, -6.2, 1.1], 4: [17.5, 6.7, -1.2], 5: [17.5, 6.2, 1.1] };
  for (let i = 0; i < 8; i++) {
    if (ara[i]) ekle(i, ara[i]);
    const a = ara[i] || [17, ...yol[i].at(-1).slice(1)];
    ekle(i, [18.5, a[1], a[2]], [21.2, ...TOPLAN[i]], [25.2, ...TOPLAN[i]]);
  }
  // 1. tur: turkuaz (0-3) koşar, bordo (4-7) çizgileri tutar; 4 = patotot
  ekle(0, [26.4, -3.6, -1.2], [28.3, -7.6, -2.1], [30.4, -7.6, -2.1], [31.3, -6.95, -1.2], [32, -7.0, -1.5], [32.9, -6, -2.3], [34, -4.2, -2.1], [36.4, -4.1, -2.15], [37.4, -3.5, -2.0], [38.5, -3, -1.7], [39.2, -2, -2.1], [40.1, -.1, -1.8], [41, 1, -1.0], [41.9, 2, -2.35], [42.8, 4, -1.7], [43.3, 5, -1.1], [44.1, 6, -2.3], [44.8, 7.3, -1.3], [45.6, 7.4, .7], [46.4, 6, 2.2], [47.2, 4, 1.9], [48, 2, 2.1], [48.9, 0, 1.5], [49.8, -2, 1.9], [50.7, -4, 2.0], [51.5, -6, 2.1], [52.4, -7.8, 1.7], [64.6, -7.8, 1.7]);
  ekle(1, [28.6, -7.9, .7], [30, -7.9, .7], [31.4, -7.3, 1.1], [32.5, -6.95, 1.6], [34, -7.5, 1.5], [36.6, -7.2, 1.7], [37.5, -6, 2.1], [38.5, -3.3, 1.9], [39.4, -3.0, 1.9], [41, -3.3, 2.1], [43.4, -3.6, 2.2], [44.5, -3.0, 2.1], [45.3, -2, 2.1], [46.4, -.9, 2.5], [49.4, -.7, 2.5], [50.6, .9, 2.1], [51.2, 2, 2.1], [52.3, 4.4, 1.7], [52.9, 5, 1.2], [53.7, 6, 2.4], [54.5, 7.5, 1.2], [55.1, 7.5, -.7], [55.9, 6, -2.3], [56.8, 4, -1.6], [57.7, 2, -1.9], [58.6, 0, -1.6], [59.4, -2, -2.1], [60.2, -4, -2.1], [60.9, -6, -2.2], [61.8, -7.8, -1.6], [64.6, -7.8, -1.6]);
  ekle(2, [28, -7.6, -.7], [30, -7.6, -.7], [32, -8.0, -.4], [35.9, -7.3, -1.6], [36.9, -6.9, -2.0], [37.6, -6, -2.2], [38.4, -4.8, -2.3], [39.6, -3.3, -2.1], [40.6, -2, -2.2], [41.7, -.2, -1.7], [46, 0, -1.7], [47.4, 1, -1.9], [51.3, 1, -2.0], [52.6, .1, -1.6], [54.2, 0, 1.3], [55.4, .5, 1.8], [56.8, .75, 1.8], [57.9, -.2, 2.1], [60, 0, 1.9], [64.6, 0, 1.9]);
  ekle(3, [28.6, -7.6, 2.1], [33, -8.0, 2.4], [38, -8.1, 1.3], [41, -7.8, -.8], [43, -7.2, -1.9], [43.9, -6, -2.2], [44.9, -3.4, -1.8], [45.8, -3.1, -1.9], [47.6, -3.8, -2.2], [49, -3.0, -2.0], [50.6, -3.1, -2.0], [52.6, -4, -1.5], [54.3, -4, 1.3], [56, -3.9, 1.9], [58.6, -3.1, 2.1], [60.4, -3.2, 2.1], [61.6, -3.6, 1.9], [62.6, -3.1, .9], [63.6, -2.78, 1.72], [64.6, -2.95, 1.75]);
  ekle(4, [26.5, -2.8, .6], [28.2, -6, .2], [29.6, -6, 0], [30.5, -6, -.7], [31.3, -6, -.2], [32.3, -6, .9], [33.1, -6, .3], [34.2, -6, -.6], [35.9, -6, 0], [37.4, -3.6, 0], [38.6, -3.2, 0], [40.4, -4.2, 0], [41.6, -5.2, 0], [43.4, -3.8, 0], [45.4, -3.2, 0], [47, -3.6, 0], [48.6, -2.9, 0], [50.4, -3.8, 0], [51.6, -5.8, 0], [52.2, -6, .7], [54, -6, -.5], [56, -6, .5], [58, -6, 0], [59.2, -4.6, 0], [60.2, -4, 0], [61.4, -5.3, 0], [64.6, -5, 0]);
  ekle(5, [28, -2, .4], [30, -2, 1.5], [31.5, -2, -1.5], [33, -2, 1.2], [35, -2, -1.3], [37.4, -2, -1.0], [38.6, -2, .9], [40.4, -2, 1.1], [41.6, -2, -.1], [43.4, -2, 1.0], [45, -2, -.5], [46.6, -2, .5], [48, -2, -.7], [50.6, -2, -.9], [52, -2, -.3], [54, -2, .7], [56, -2, .9], [59.6, -2, .9], [61.4, -2, .7], [62.6, -2, .5], [63.6, -2, 1.45], [64.6, -2, 1.45]);
  ekle(6, [26, 2.3, .1], [28, 2, .1], [30, 2, -1.5], [31.5, 2, 1.5], [33.3, 2, -1.3], [35, 2, 1.2], [37, 2, 0], [39.6, 2, -.6], [41.1, 2, -.3], [42.2, 2, -.95], [44, 2, .2], [46.6, 2, -.3], [47.8, 2, -.8], [51.4, 2, -.9], [53, 2, -.4], [54.6, 2, .8], [56.3, 2, 1.4], [57, 1.3, 1.75], [57.9, 1.35, 1.7], [58.8, 2, 1.3], [60, 2, 1.0], [64.6, 2, 1.0]);
  ekle(7, [26.4, 4, 1], [28.3, 6, 0], [30, 6, 1.5], [31.5, 6, -1.5], [33.1, 6, 1.3], [35, 6, -1.2], [37, 6, 0], [42.4, 6, -.3], [43.4, 6, -.3], [44.5, 6, -1.2], [45.2, 6, -1.2], [46.5, 6, .8], [47.6, 6, 1], [51, 6, .4], [52.8, 6, .4], [53.9, 6, 1.1], [54.8, 6, .6], [56.1, 6, -.9], [57.5, 6, -.7], [64.6, 6, 0]);
  // Ebeleme (63.6) → roller değişir
  ekle(0, [66, -7.6, 1.9], [68.8, -6, .1], [70, -6, 0]); ekle(1, [65.4, -7.8, -1.6], [67, -5, -1.6], [69, -2, -.3], [70, -2, 0]);
  ekle(2, [65.4, 0, 1.9], [66.5, 1.2, 2.2], [68, 2, .3], [70, 2, 0]); ekle(3, [65.4, -2.95, 1.75], [67.6, 1.1, 1.2], [70, 6, .1], [70.6, 6, 0]);
  ekle(4, [65.4, -5, 0], [66.8, -6.6, -.7], [68.6, -7.9, .5], [70, -7.9, .6]); ekle(5, [65.4, -2, 1.45], [67.5, -4.2, -2.4], [69.6, -7.6, -2.1], [70, -7.6, -2.1]);
  ekle(6, [65.4, 2, 1.0], [66.5, .2, .2], [67.9, -3.4, .9], [69.6, -7.6, 2.0], [70, -7.6, 2.0]); ekle(7, [65.2, 5.6, -.5], [68.2, .2, -3.7], [71.9, -8.0, -.7]);
  // 2. tur: bordo koşar; 5 ile 6 aynı anda iki kenardan girer, 5 gidip döner
  ekle(5, [71.6, -7.4, -2.1], [72.8, -6, -2.3], [73.6, -4, -2.1], [74.4, -2, -2.2], [75.3, 0, -1.9], [76.1, 2, -2.2], [77.1, 4.6, -1.3], [77.8, 6, -2.3], [78.5, 7.5, -1.0], [79, 7.5, .6], [79.7, 6, 2.2], [80.5, 4, 1.9], [81.2, 2, 2.0], [81.9, 0, 1.9], [82.6, -2, 2.1], [83.3, -4, 2.0], [84, -6, 2.1], [84.9, -7.7, 1.7]);
  ekle(6, [71.6, -7.4, 2.1], [72.8, -6, 2.3], [73.6, -3.9, 2.1], [74.4, -2, 2.3], [75.3, .2, 2.0], [76.2, 1, 1.9], [77.4, .1, 1.5], [78.6, 0, -1.4], [79.8, 1, -2], [84.3, .9, -1.9]);
  ekle(7, [75.6, -7.7, -.9], [77.3, -7.0, -1.8], [78.1, -6, -2.2], [79.4, -3.9, -2], [81.2, -3.0, -1.9], [84.3, -3.1, -1.9]);
  ekle(4, [71.8, -7.3, .5], [74, -7.8, .9], [77.6, -7.5, .8], [80, -7.4, .2], [84.3, -7.5, -.9]);
  ekle(0, [71.4, -6, 0], [72.1, -6, .5], [72.9, -6, -.6], [73.8, -6, -.3], [75, -5.2, 0], [77.4, -3.4, 0], [79.5, -3.2, 0], [81.6, -4.2, 0], [83, -4.6, 0], [84.3, -5.6, 0]);
  ekle(1, [72.6, -2, .2], [73.4, -2, .6], [74.5, -2, .9], [76, -2, .3], [79.4, -2, -.5], [81, -2, -.9], [83, -2, -.6], [84.3, -2, .3]);
  ekle(2, [74.4, 2, .2], [75.4, 2, .6], [76.3, 2, .8], [77.6, 2, .5], [79.4, 2, -.7], [81.4, 2, -.9], [84.3, 2, -.6]);
  ekle(3, [75, 6, 0], [76.8, 6, -.2], [78, 6, -1.0], [78.7, 6, -.9], [79.9, 6, .8], [81, 6, 1], [84.3, 6, .5]);
  // Bitiş: kazananlar ortada toplanır, öbür takım olduğu yerde alkışlar
  for (let i = 0; i < 8; i++) { const b = yol[i].at(-1); ekle(i, [85.2, b[1], b[2]]); if (i < 4) ekle(i, [87.6, ...[[-3.9, 1.6], [-1.9, -.5], [-1.1, 1.3], [.9, 1.4]][i]], [92, ...[[-3.9, 1.6], [-1.9, -.5], [-1.1, 1.3], [.9, 1.4]][i]]); else ekle(i, [92, b[1], b[2]]); }

  // ---- Monoton kübik (taşma yapmaz) ile 20 Hz örnekleme
  const X = [], Y = [];
  for (let i = 0; i < 8; i++) {
    const p = []; for (const q of yol[i].sort((a, b) => a[0] - b[0])) if (!p.length || q[0] - p.at(-1)[0] > .02) p.push(q);
    const coz = k => {
      const n = p.length, h = [], d = [], m = Array(n).fill(0), A = new Float64Array(N);
      for (let j = 0; j < n - 1; j++) { h[j] = p[j + 1][0] - p[j][0]; d[j] = (p[j + 1][k] - p[j][k]) / h[j]; }
      for (let j = 1; j < n - 1; j++) if (d[j - 1] * d[j] > 0) { const a = 2 * h[j] + h[j - 1], b = h[j] + 2 * h[j - 1]; m[j] = (a + b) / (a / d[j - 1] + b / d[j]); }
      for (let s = 0, j = 0; s < N; s++) {
        const t = s / HZ; while (j < n - 2 && t > p[j + 1][0]) j++;
        const u = clamp((t - p[j][0]) / h[j]), u2 = u * u, u3 = u2 * u;
        A[s] = (2 * u3 - 3 * u2 + 1) * p[j][k] + (u3 - 2 * u2 + u) * h[j] * m[j] + (3 * u2 - 2 * u3) * p[j + 1][k] + (u3 - u2) * h[j] * m[j + 1];
      }
      return A;
    };
    X.push(coz(1)); Y.push(coz(2));
  }
  const kosan = t => t < TAKAS ? 0 : 1;
  const rolde = t => (t >= 28 && t < 64.7) || (t >= 70 && t < 84.6);
  const savunur = (i, t) => rolde(t) && (i >> 2) !== kosan(t);
  const cizim = (i, t) => CIZGI.find(c => c[6] === i && t >= c[4] - .5 && t <= c[5] + .25);

  // ---- Bakış yönü ve adım evresi
  const YON = [], FAZ = [], HIZ = [];
  const fark = a => Math.atan2(Math.sin(a), Math.cos(a));
  for (let i = 0; i < 8; i++) {
    const a = new Float64Array(N), f = new Float64Array(N), v = new Float64Array(N); let y = 0, faz = 0;
    for (let s = 0; s < N; s++) {
      const t = s / HZ, s0 = Math.max(0, s - 1), s1 = Math.min(N - 1, s + 1), dx = X[i][s1] - X[i][s0], dy = Y[i][s1] - Y[i][s0];
      v[s] = Math.hypot(dx, dy) * HZ / (s1 - s0); faz += v[s] / HZ * Math.PI / 1.05;
      const c = cizim(i, t); let h = y;
      if (c) { const k = c[7] === 'g' ? -1 : 1; h = Math.atan2((c[3] - c[1]) * k, (c[2] - c[0]) * k); }
      else if (t > 20.8 && t < 25.3) { const r = i < 4 ? 4 : 0; h = Math.atan2(Y[r][s] - Y[i][s], X[r][s] - X[i][s]); if (i === 0) h = 0; if (i === 4) h = Math.PI; }
      else if (savunur(i, t)) { let en = 1e9; for (let j = 0; j < 8; j++) if ((j >> 2) !== (i >> 2)) { const q = Math.hypot(X[j][s] - X[i][s], Y[j][s] - Y[i][s]); if (q < en) { en = q; h = Math.atan2(Y[j][s] - Y[i][s], X[j][s] - X[i][s]); } } }
      else if (t > 87.4 || (t > 17 && t < 18.5)) h = Math.PI / 2;
      else if (v[s] > .25) h = Math.atan2(dy, dx);
      y = s ? y + fark(h - y) * .28 : h; a[s] = y; f[s] = faz;
    }
    YON.push(a); FAZ.push(f); HIZ.push(v);
  }
  const al = (A, t) => { const s = clamp(t, 0, DURATION) * HZ, k = Math.min(N - 2, Math.floor(s)); return A[k] + (A[k + 1] - A[k]) * (s - k); };

  const SAYI = [[51.6, 0], [61.0, 0], [84.05, 1]].map(([t, takim]) => ({ t, takim })); // düdük sayıdan hemen sonra çalar
  const DUDUK = [29.5, 57.15, 63.9, 71, 84.3];
  const ROZET = [
    [17.1, 18.7, 'hazir', 'gold'], [23.9, 25.3, 'kosuyoruz', 'teal'], [29.5, 31, 'basla', 'gold'], [32.9, 35.2, 'cizgide', 'orange', 5],
    [36.3, 39, 'patotot', 'purple'], [51.6, 53.8, 'tubig', 'teal', 0], [57.15, 59.3, 'sayilmaz', 'red', 6], [61.0, 62.4, 'tubig', 'teal', 1],
    [63.65, 65.3, 'ebelendi', 'orange', 3], [65.6, 68.6, 'degis', 'gold'], [72.3, 74.8, 'ayniAnda', 'orange'], [84.3, 86.4, 'bitti', 'gold'], [87.4, 91.9, 'kazanan', 'win', 1]
  ];
  const TEMAS = [[57.0, 6, 2, false], [63.62, 5, 3, true]]; // [an, savunmacı, koşucu, geçerli mi]

  function oyuncu(i, t) {
    const x = al(X[i], t), y = al(Y[i], t), hiz = al(HIZ[i], t), takim = i >> 2, sav = savunur(i, t), c = cizim(i, t);
    let poz = hiz > 1.7 ? 'kos' : hiz > .2 ? 'yuru' : 'dur', pozU = clamp(hiz / 3), uzanU = 0;
    if (sav) {
      poz = 'savun'; pozU = 1;
      let en = 9; for (let j = 0; j < 8; j++) if ((j >> 2) !== takim) en = Math.min(en, Math.hypot(al(X[j], t) - x, al(Y[j], t) - y));
      uzanU = ease((2.3 - en) / 1.1);
    }
    for (const [a, s] of TEMAS) if (s === i && Math.abs(t - a) < .6) { poz = 'ebele'; uzanU = pozU = ease(1 - Math.abs(t - a) / .6); }
    if (c) { poz = 'ciz'; pozU = ease((t - c[4] + .5) / .5) * ease((c[5] + .25 - t) / .25); }
    if (t > 17.15 && t < 18.5) { poz = 'sevin'; pozU = ease((t - 17.15) / .3) * ease((18.5 - t) / .3); }
    if ((i === 0 || i === 4) && t > 21.2 && t < 25) { poz = 'tkm'; pozU = ease((t - 21.2) / .3) * ease((25 - t) / .3); }
    if (i === 0 && t > 24 && t < 25.3) { poz = 'sevin'; pozU = ease((t - 24) / .3); }
    for (const s of SAYI) { const k = s.t < 55 ? 0 : s.t < 70 ? 1 : 5; if (i === k && t > s.t + .5 && t < s.t + 2.4) { poz = 'sevin'; pozU = ease((t - s.t - .5) / .3) * ease((s.t + 2.4 - t) / .3); } }
    if (t > 87.6) { poz = takim === 0 ? 'sevin' : 'alkis'; pozU = ease((t - 87.6) / .5); }
    return { id: i, takim, x, y, hiz, yon: al(YON[i], t), faz: al(FAZ[i], t), poz, pozU, uzanU, rol: rolde(t) ? (sav ? 'savunmaci' : 'kosucu') : null, patotot: rolde(t) && i === (t < TAKAS ? 4 : 0), tebesir: t < 17.1 };
  }

  function ayakIsareti(t, o) { // ebeleme anında ayağın çizgiyle ilişkisi
    for (const [a, s, , gecerli] of TEMAS) { const alfa = ease(Math.min(t - a + .5, a + (gecerli ? 1 : 1.3) - t) / .3); if (alfa > 0) return { x: o[s].x, y: o[s].y, cizgiX: [-6, -2, 2, 6][s % 4], gecerli, alfa }; }
    return null;
  }

  function durum(time) {
    const t = clamp(time, 0, DURATION), oyuncular = Array.from({ length: 8 }, (_, i) => oyuncu(i, t));
    const skor = [0, 0]; for (const s of SAYI) if (t >= s.t) skor[s.takim]++;
    let rozet = null;
    for (const [a, b, anahtar, stil, i] of ROZET) if (t >= a && t < b) {
      const alfa = ease(Math.min(t - a, b - t) / .28), p = oyuncular[i] || { x: 0, y: 0 };
      rozet = { anahtar, stil, x: p.x, y: p.y, z: i === undefined ? 0 : anahtar === 'tubig' ? 3.7 : anahtar === 'kazanan' ? 2.7 : 2, oyuncu: i === undefined ? -1 : i, alfa, olcek: .8 + .2 * alfa };
    }
    const d = DUDUK.find(a => t >= a && t < a + .9), og = ease(lin(0, 6.5, t));
    const pencere = (a, b) => ease(Math.min(t - a, b - t) / .5);
    return {
      t, ruleIdx: RULES.filter(r => t >= r.startT).length - 1, oyuncular, skor, rozet, kosanTakim: t < 25.3 ? -1 : kosan(t),
      cizgiler: CIZGI.map(c => ({ x1: c[0], y1: c[1], x2: c[2], y2: c[3], u: cizU(c, t) })),
      ogretmen: { x: -12.4 + 12.4 * og, y: -4.95, yuruyor: t > .1 && t < 6.3, faz: 12.4 * og * Math.PI / 1.05, duduk: d !== undefined, dudukU: d === undefined ? -1 : (t - d) / .9, isaret: t > 57.1 && t < 59.3 ? 'gecersiz' : t > 65.4 && t < 68.4 ? 'degis' : null, alkis: t > 87.6 },
      tkm: t > 21.2 && t < 25 ? { u: lin(21.5, 23.3, t), acik: t >= 23.3, eller: ['kagit', 'tas'] } : null,
      vurgular: [{ tur: 'enine', x: [-6, -2, 2, 6], alfa: pencere(29.2, 35.8) }, { tur: 'patotot', alfa: pencere(36, 41.5) }, { tur: 'gidisDonus', alfa: pencere(42, 51.5) }].filter(v => v.alfa > .01),
      kivilcim: TEMAS.filter(k => t >= k[0] && t < k[0] + .5).map(k => { const p = oyuncular[k[1]], q = oyuncular[k[2]]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, z: .85, u: (t - k[0]) * 2, gecerli: k[3] }; }),
      ayak: ayakIsareti(t, oyuncular),
      kazanan: t >= 87.4 ? 0 : -1, konfetiU: t >= 87.4 ? (t - 87.4) / (DURATION - 87.4) : -1
    };
  }
  function rate(t) { let r = 1; for (const a of [24, 33, 37.5, 51.6, 57.1, 63.7, 72.8, 84.1]) r = Math.min(r, .6 + .4 * ease(Math.abs(t - a) / 1.1)); return r; }
  root.PatinteroKoreo = { DURATION, RULES, durum, rate, ENINE: [-6, -2, 2, 6], EN: 3, BOY: 6, TEMAS, SAYI };
})(typeof window === 'undefined' ? globalThis : window);
