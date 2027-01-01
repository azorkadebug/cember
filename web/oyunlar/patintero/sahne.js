// Patintero sahnesi: izometrik 2.5D güneşli okul bahçesi.
// Yalnız çizim yapar; tüm hareket, çizgi, skor, vurgu ve zamanlama PatinteroKoreo.durum(t) çağrısından gelir.
window.PatinteroSahne = (() => {
  'use strict';

  const INK = '#261E1A';
  const FONT = '"Barlow Condensed", sans-serif';

  // Yard & wall world bounds (metres)
  const YARD_X_L = -10.55;
  const YARD_X_R = 9.95;
  const YARD_Y_BACK = -5.55;
  const YARD_Y_FRONT = 4.95;
  const WALL_Y = -6.22;
  const WALL_H = 1.68;
  const GATE_Y_BACK = -5.72;
  const GATE_Y_FRONT = -2.88;

  // ---------------------------------------------------------------------------
  // 1. PURE DETERMINISTIC MATH & HASH UTILITIES
  // ---------------------------------------------------------------------------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const easeOutCubic = (u) => {
    const c = clamp(u, 0, 1);
    return 1 - Math.pow(1 - c, 3);
  };
  const easeInOutQuad = (u) => {
    const c = clamp(u, 0, 1);
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };

  function hash01(seed) {
    let x = (seed | 0) ^ 0x9e3779b9;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    x = (x ^ (x >>> 16)) >>> 0;
    return x / 4294967296;
  }

  function hashSigned(seed) {
    return hash01(seed) * 2 - 1;
  }

  function roundRectPath(c, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  // ---------------------------------------------------------------------------
  // 2. ISOMETRIC 2.5D PROJECTION (YAW 9.5 deg, PITCH 41 deg)
  // ---------------------------------------------------------------------------
  const YAW = 9.5 * Math.PI / 180;
  const PITCH = 41 * Math.PI / 180;
  const COS_Y = Math.cos(YAW);
  const SIN_Y = Math.sin(YAW);
  const SIN_P = Math.sin(PITCH);
  const COS_P = Math.cos(PITCH);

  // Kamera: saha çizilince yaklaşır. Sabit nokta (KFX, KFY) ekranda yerinde kalır.
  const ZMAX = 1.25;
  const KFX = 0.536;
  const KFY = 0.34;
  const kameraZ = (t) => 1 + (ZMAX - 1) * easeInOutQuad((t - 18.4) / 2.4);

  function createProjector(w, h, z = 1) {
    const scale = Math.min(w / 22.05, h / 12.68) * z;
    const ox = (w * 0.502 - w * KFX) * z + w * KFX;
    const oy = (h * 0.568 - h * KFY) * z + h * KFY;

    return {
      scale,
      project(x, y, z = 0) {
        const camR = x * COS_Y + y * SIN_Y;
        const depth = x * SIN_Y - y * COS_Y;
        return {
          x: ox + scale * camR,
          y: oy - scale * (SIN_P * depth + COS_P * z),
          depth
        };
      },
      depthOf(x, y) {
        return x * SIN_Y - y * COS_Y;
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 3. PALETTES & 8 DISTINCT PLAYERS (2 Teams x 4 Players)
  // ---------------------------------------------------------------------------
  const TEAM_PALS = [
    {
      color: '#0B9E9E', light: '#33C0C0', dark: '#076F6F',
      shorts: '#1E3438', tint: '#CCFBF1'
    },
    {
      color: '#9B1D42', light: '#C63861', dark: '#6E112D',
      shorts: '#2E2330', tint: '#FCE7F3'
    }
  ];

  // Chalk stick colors: white, yellow, pink, blue
  const CHALK_COLORS = ['#FAF7EE', '#FDE047', '#F9A8D4', '#7DD3FC'];

  const PLAYER_LOOKS = [
    // Team 0 (Turquoise, id 0..3)
    { skin: '#E8B68E', hair: '#1E1A18', hairStyle: 'buns',  chalk: CHALK_COLORS[0] },
    { skin: '#C68B64', hair: '#241B19', hairStyle: 'spiky', chalk: CHALK_COLORS[1] },
    { skin: '#F5CCB0', hair: '#5C3820', hairStyle: 'puffs', chalk: CHALK_COLORS[2] },
    { skin: '#9E6B4B', hair: '#1B1716', hairStyle: 'crop',  chalk: CHALK_COLORS[3] },
    // Team 1 (Maroon, id 4..7)
    { skin: '#F4C5A2', hair: '#33231A', hairStyle: 'side',  chalk: CHALK_COLORS[0] },
    { skin: '#D49A72', hair: '#1E1A18', hairStyle: 'bob',   chalk: CHALK_COLORS[1] },
    { skin: '#F8D4BA', hair: '#7A4628', hairStyle: 'wavy',  chalk: CHALK_COLORS[2] },
    { skin: '#B57B56', hair: '#221B18', hairStyle: 'buzz',  chalk: CHALK_COLORS[3] }
  ];

  // ---------------------------------------------------------------------------
  // 4. PRECOMPUTED CHALK TEXTURE DATA (FIXED PER LINE ID — ZERO FLICKER)
  // ---------------------------------------------------------------------------
  const CHALK_SEG_CACHE = [];

  function getChalkProfile(lineIdx, lengthWorld) {
    let entry = CHALK_SEG_CACHE[lineIdx];
    if (entry && Math.abs(entry.len - lengthWorld) < 0.01) return entry;

    const steps = Math.max(12, Math.round(lengthWorld / 0.16));
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      const s = k / steps;
      const seed = lineIdx * 1009 + k * 37;
      pts.push({
        s,
        off1: hashSigned(seed + 1) * 0.014,
        off2: hashSigned(seed + 2) * 0.020,
        off3: hashSigned(seed + 3) * 0.011,
        skip: hash01(seed + 4) < 0.18
      });
    }

    const grainCount = Math.max(18, Math.round(lengthWorld * 9));
    const grains = [];
    for (let g = 0; g < grainCount; g++) {
      const seed = lineIdx * 4099 + g * 53;
      grains.push({
        s: hash01(seed + 10),
        perp: hashSigned(seed + 11) * 0.068,
        r: 0.75 + hash01(seed + 12) * 1.15,
        a: 0.25 + hash01(seed + 13) * 0.42
      });
    }

    entry = { len: lengthWorld, pts, grains };
    CHALK_SEG_CACHE[lineIdx] = entry;
    return entry;
  }

  // ---------------------------------------------------------------------------
  // 5. CANVAS & STATIC BACKGROUND CACHE STATE
  // ---------------------------------------------------------------------------
  let canvas = null;
  let ctx = null;
  let staticCanvas = null;
  let staticCtx = null;
  let cacheW = 0;
  let cacheH = 0;
  let cacheDpr = 0;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('stage');
      if (canvas) ctx = canvas.getContext('2d');
    }
    return !!(canvas && ctx);
  }

  function getRozetText(anahtar) {
    if (typeof Dil === 'undefined' || !Dil || typeof Dil.t !== 'function') return '';
    const map = Dil.t('rozet');
    if (map && typeof map === 'object' && typeof map[anahtar] === 'string') return map[anahtar];
    return '';
  }

  function getStatusText(ruleIdx) {
    if (typeof Dil === 'undefined' || !Dil || typeof Dil.t !== 'function') return '';
    const list = Dil.t('durum');
    return Array.isArray(list) ? (list[ruleIdx] || '') : '';
  }

  // ---------------------------------------------------------------------------
  // 6. WORLD DRAWING PRIMITIVES (PARAMETERIZED BY TARGET CONTEXT)
  // ---------------------------------------------------------------------------
  function poly(c, proj, pts, fill, stroke, lineWidth = 1) {
    c.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = proj.project(pts[i][0], pts[i][1], pts[i][2] || 0);
      if (i === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lineWidth;
      c.lineJoin = 'round';
      c.stroke();
    }
  }

  function worldLine(c, proj, x1, y1, z1, x2, y2, z2, stroke, width = 1.5, dash = null) {
    const a = proj.project(x1, y1, z1);
    const b = proj.project(x2, y2, z2);
    c.save();
    c.beginPath();
    if (dash) c.setLineDash(dash);
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke();
    c.restore();
  }

  function worldCirclePath(c, proj, cx, cy, r, z, steps) {
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const p = proj.project(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
      if (i === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    }
    c.closePath();
  }

  function drawIsoBox(c, proj, x0, y0, z0, x1, y1, z1, topCol, frontCol, sideCol, strokeCol, lw) {
    // Front face (y = y1)
    poly(c, proj, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], frontCol, strokeCol, lw);
    // Left-facing or right-facing visible side: with YAW > 0, camera looks from -x/+y slightly,
    // wait: camR = x*cosY + y*sinY, depth = x*sinY - y*cosY. Camera looks toward -x/-y?
    // Actually depth increases with +x and -y, so camera is at (-x_small, +y_large) looking toward (+x_small, -y_large),
    // which means the -x face (x = x0) and +y face (y = y1) face the camera!
    poly(c, proj, [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], sideCol, strokeCol, lw);
    // Top face (z = z1)
    poly(c, proj, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], topCol, strokeCol, lw);
  }

  // ---------------------------------------------------------------------------
  // 7. STATIC SCHOOLYARD ENVIRONMENT (BAKED TO OFFSCREEN CANVAS)
  // ---------------------------------------------------------------------------
  function drawCloud(c, cx, cy, r) {
    c.save();
    c.fillStyle = 'rgba(255, 255, 255, 0.9)';
    c.beginPath();
    for (const [dx, dy, k] of [[-0.95, 0.18, 0.62], [0, -0.12, 0.9], [0.9, 0.16, 0.66], [0.1, 0.3, 0.62]]) {
      c.moveTo(cx + r * (dx + k), cy + r * dy);
      c.arc(cx + r * dx, cy + r * dy, r * k, 0, Math.PI * 2);
    }
    c.fill();
    c.restore();
  }

  function drawTree(c, proj, wx, wy, scaleF, seedBase) {
    const s = proj.scale * scaleF;
    const base = proj.project(wx, wy, 0);
    const trunkTop = proj.project(wx, wy, 1.48 * scaleF);
    const outline = Math.max(1.3, s * 0.042);

    c.save();
    // Ground shade under tree
    c.beginPath();
    c.ellipse(base.x + s * 0.18, base.y + s * 0.06, s * 0.82, s * 0.34, -0.06, 0, Math.PI * 2);
    c.fillStyle = 'rgba(32, 46, 26, 0.20)';
    c.fill();

    // Trunk
    const tw0 = s * 0.17;
    const tw1 = s * 0.10;
    c.beginPath();
    c.moveTo(base.x - tw0, base.y);
    c.quadraticCurveTo(base.x - tw1 * 0.9, lerp(base.y, trunkTop.y, 0.55), trunkTop.x - tw1, trunkTop.y);
    c.lineTo(trunkTop.x + tw1, trunkTop.y);
    c.quadraticCurveTo(base.x + tw1 * 0.9, lerp(base.y, trunkTop.y, 0.55), base.x + tw0, base.y);
    c.closePath();
    const tGrad = c.createLinearGradient(base.x - tw0, base.y, base.x + tw0, base.y);
    tGrad.addColorStop(0, '#9B6B43');
    tGrad.addColorStop(0.55, '#7C5130');
    tGrad.addColorStop(1, '#5D3B22');
    c.fillStyle = tGrad;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = outline;
    c.stroke();

    // Layered leafy canopy puffs (cartoon style with thick dark outline)
    const cx = trunkTop.x;
    const cy = trunkTop.y - s * 0.42;
    const puffs = [
      { dx: -0.58, dy: 0.14, r: 0.46, col: '#4A8B45' },
      { dx:  0.58, dy: 0.16, r: 0.48, col: '#3E7A3A' },
      { dx:  0.02, dy: 0.22, r: 0.52, col: '#468641' },
      { dx: -0.34, dy: -0.24, r: 0.50, col: '#5EA64E' },
      { dx:  0.34, dy: -0.20, r: 0.48, col: '#4E9446' },
      { dx: -0.02, dy: -0.44, r: 0.46, col: '#6DB857' }
    ];

    // Outer silhouette stroke pass
    c.fillStyle = INK;
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const jx = hashSigned(seedBase + i * 7) * 0.04;
      const jy = hashSigned(seedBase + i * 7 + 1) * 0.04;
      c.beginPath();
      c.arc(cx + (pf.dx + jx) * s, cy + (pf.dy + jy) * s, pf.r * s + outline * 1.15, 0, Math.PI * 2);
      c.fill();
    }
    // Colored foliage fill pass
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const jx = hashSigned(seedBase + i * 7) * 0.04;
      const jy = hashSigned(seedBase + i * 7 + 1) * 0.04;
      c.beginPath();
      c.arc(cx + (pf.dx + jx) * s, cy + (pf.dy + jy) * s, pf.r * s, 0, Math.PI * 2);
      c.fillStyle = pf.col;
      c.fill();
    }
    // Warm sunlit leaf highlights on upper-left crown
    c.fillStyle = 'rgba(218, 245, 146, 0.36)';
    c.beginPath();
    c.arc(cx - s * 0.24, cy - s * 0.44, s * 0.26, 0, Math.PI * 2);
    c.moveTo(cx - s * 0.48 + s * 0.18, cy - s * 0.14);
    c.arc(cx - s * 0.48, cy - s * 0.14, s * 0.18, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function drawBush(c, proj, wx, wy, scaleF, seedBase, hasFlowers) {
    const s = proj.scale * scaleF;
    const base = proj.project(wx, wy, 0);
    const outline = Math.max(1.2, s * 0.045);

    c.save();
    c.beginPath();
    c.ellipse(base.x + s * 0.06, base.y + s * 0.03, s * 0.62, s * 0.22, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(30, 44, 24, 0.22)';
    c.fill();

    const puffs = [
      { dx: -0.36, dy: -0.14, r: 0.28, col: '#4A8C44' },
      { dx:  0.36, dy: -0.12, r: 0.26, col: '#3E7B3B' },
      { dx:  0.00, dy: -0.26, r: 0.34, col: '#5FA74F' },
      { dx: -0.16, dy: -0.22, r: 0.24, col: '#72BC5C' }
    ];

    c.fillStyle = INK;
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      c.beginPath();
      c.arc(base.x + pf.dx * s, base.y + pf.dy * s, pf.r * s + outline, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      c.beginPath();
      c.arc(base.x + pf.dx * s, base.y + pf.dy * s, pf.r * s, 0, Math.PI * 2);
      c.fillStyle = pf.col;
      c.fill();
    }

    if (hasFlowers) {
      const flCols = ['#FDE047', '#FB923C', '#FFFDF5'];
      for (let i = 0; i < 4; i++) {
        const fx = base.x + hashSigned(seedBase + i * 11) * s * 0.36;
        const fy = base.y - s * (0.15 + hash01(seedBase + i * 11 + 1) * 0.26);
        c.fillStyle = flCols[i % flCols.length];
        c.beginPath();
        c.arc(fx, fy, Math.max(1.8, s * 0.055), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  function drawBench(c, proj) {
    const s = proj.scale;
    const lw = Math.max(1.1, s * 0.030);
    const bx0 = -4.25;
    const bx1 = -1.75;
    const by0 = -5.88;
    const by1 = -5.42;

    c.save();
    // Soft shadow under bench
    poly(c, proj, [
      [bx0 + 0.08, by0 + 0.10, 0], [bx1 + 0.14, by0 + 0.10, 0],
      [bx1 + 0.14, by1 + 0.16, 0], [bx0 + 0.08, by1 + 0.16, 0]
    ], 'rgba(30, 26, 22, 0.24)');

    // Dark iron bench legs
    for (const lx of [bx0 + 0.24, bx1 - 0.24]) {
      worldLine(c, proj, lx, by0 + 0.06, 0, lx, by0 + 0.06, 0.86, '#2D3439', Math.max(2.4, s * 0.072));
      worldLine(c, proj, lx, by1 - 0.04, 0, lx, by1 - 0.04, 0.44, '#2D3439', Math.max(2.4, s * 0.072));
      worldLine(c, proj, lx, by0 + 0.06, 0.42, lx, by1 - 0.04, 0.42, '#2D3439', Math.max(2.0, s * 0.055));
    }

    // Backrest wooden slats
    poly(c, proj, [[bx0, by0 + 0.04, 0.68], [bx1, by0 + 0.04, 0.68], [bx1, by0 + 0.04, 0.88], [bx0, by0 + 0.04, 0.88]], '#D2924C', INK, lw);
    poly(c, proj, [[bx0, by0 + 0.04, 0.48], [bx1, by0 + 0.04, 0.48], [bx1, by0 + 0.04, 0.64], [bx0, by0 + 0.04, 0.64]], '#C1803D', INK, lw);

    // Seat slats
    poly(c, proj, [[bx0, by0 + 0.06, 0.44], [bx1, by0 + 0.06, 0.44], [bx1, by1, 0.44], [bx0, by1, 0.44]], '#DDA05B', INK, lw);
    poly(c, proj, [[bx0, by1, 0.44], [bx1, by1, 0.44], [bx1, by1, 0.36], [bx0, by1, 0.36]], '#A46A2E', INK, lw);
    worldLine(c, proj, bx0, (by0 + by1) * 0.52, 0.445, bx1, (by0 + by1) * 0.52, 0.445, 'rgba(65, 38, 16, 0.35)', 0.9);
    c.restore();
  }

  function drawBackpack(c, proj, wx, wy, colMain, colPocket, tilt) {
    const s = proj.scale;
    const base = proj.project(wx, wy, 0);
    const bw = s * 0.30;
    const bh = s * 0.36;
    const lw = Math.max(1.1, s * 0.032);

    c.save();
    // Shadow
    c.beginPath();
    c.ellipse(base.x + bw * 0.14, base.y + bh * 0.05, bw * 0.68, bh * 0.24, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(28, 24, 20, 0.24)';
    c.fill();

    c.translate(base.x, base.y);
    c.rotate(tilt);

    // Top handle loop
    c.beginPath();
    c.arc(0, -bh * 0.95, bw * 0.20, Math.PI, Math.PI * 2);
    c.strokeStyle = INK;
    c.lineWidth = lw * 1.4;
    c.stroke();

    // Main bag body
    roundRectPath(c, -bw * 0.5, -bh * 0.94, bw, bh * 0.92, bw * 0.28);
    c.fillStyle = colMain;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.stroke();

    // Front pocket
    roundRectPath(c, -bw * 0.36, -bh * 0.48, bw * 0.72, bh * 0.38, bw * 0.14);
    c.fillStyle = colPocket;
    c.fill();
    c.stroke();

    // Little zipper line
    c.beginPath();
    c.moveTo(-bw * 0.24, -bh * 0.38);
    c.lineTo(bw * 0.24, -bh * 0.38);
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.lineWidth = Math.max(1.0, lw * 0.75);
    c.stroke();

    c.restore();
  }

  function drawChalkBox(c, proj, wx, wy) {
    const s = proj.scale;
    const lw = Math.max(1.0, s * 0.026);
    const p = proj.project(wx, wy, 0);

    c.save();
    // Subtle chalk dust smudge around the box
    c.beginPath();
    c.ellipse(p.x + s * 0.04, p.y + s * 0.02, s * 0.32, s * 0.15, -0.15, 0, Math.PI * 2);
    c.fillStyle = 'rgba(250, 247, 238, 0.24)';
    c.fill();

    // Little open cardboard chalk box
    const x0 = wx - 0.18, x1 = wx + 0.18;
    const y0 = wy - 0.12, y1 = wy + 0.12;
    drawIsoBox(c, proj, x0, y0, 0, x1, y1, 0.14, '#D9A76A', '#C48D4F', '#A8743B', INK, lw);

    // Open lid propped back
    poly(c, proj, [[x0, y0, 0.14], [x1, y0, 0.14], [x1, y0 - 0.10, 0.28], [x0, y0 - 0.10, 0.28]], '#E5BA82', INK, lw);

    // Colored chalk sticks peeking out of the box
    const sticks = [
      { dx: -0.10, col: '#FAF7EE' },
      { dx: -0.03, col: '#FDE047' },
      { dx:  0.04, col: '#F9A8D4' },
      { dx:  0.11, col: '#7DD3FC' }
    ];
    for (let i = 0; i < sticks.length; i++) {
      const st = sticks[i];
      const a = proj.project(wx + st.dx, wy, 0.13);
      const b = proj.project(wx + st.dx + 0.03, wy - 0.02, 0.25);
      c.strokeStyle = INK;
      c.lineWidth = Math.max(2.6, s * 0.075);
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      c.strokeStyle = st.col;
      c.lineWidth = Math.max(1.7, s * 0.048);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }

    // One stray chalk stick resting beside the box
    const sa = proj.project(wx + 0.26, wy + 0.08, 0.02);
    const sb = proj.project(wx + 0.40, wy + 0.03, 0.02);
    c.strokeStyle = INK;
    c.lineWidth = Math.max(2.5, s * 0.068);
    c.beginPath(); c.moveTo(sa.x, sa.y); c.lineTo(sb.x, sb.y); c.stroke();
    c.strokeStyle = '#FAF7EE';
    c.lineWidth = Math.max(1.6, s * 0.044);
    c.beginPath(); c.moveTo(sa.x, sa.y); c.lineTo(sb.x, sb.y); c.stroke();
    c.restore();
  }

  function drawGatePillar(c, proj, px, py, leafMode) {
    const s = proj.scale;
    const lw = Math.max(1.2, s * 0.034);
    const pw = 0.24;
    const ph = 1.98;

    c.save();
    // Pillar shadow
    poly(c, proj, [
      [px - pw, py - pw, 0], [px + pw + 0.35, py - pw + 0.12, 0],
      [px + pw + 0.35, py + pw + 0.18, 0], [px - pw, py + pw, 0]
    ], 'rgba(30, 26, 22, 0.18)');

    // Open wrought-iron gate leaf (drawn before pillar if back, or attached neatly)
    if (leafMode === 'back') {
      // Swung open inward alongside back edge
      const gx0 = px + 0.18, gy0 = py + 0.04;
      const gx1 = px + 1.28, gy1 = py + 0.18;
      worldLine(c, proj, gx0, gy0, 0.26, gx1, gy1, 0.26, '#264653', Math.max(2.2, s * 0.062));
      worldLine(c, proj, gx0, gy0, 1.48, gx1, gy1, 1.48, '#264653', Math.max(2.4, s * 0.066));
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const bx = lerp(gx0, gx1, u);
        const by = lerp(gy0, gy1, u);
        worldLine(c, proj, bx, by, 0.20, bx, by, 1.56, '#2A4E5C', Math.max(1.6, s * 0.042));
      }
    } else if (leafMode === 'front') {
      // Swung open outward to the left
      const gx0 = px - 0.16, gy0 = py - 0.06;
      const gx1 = px - 1.22, gy1 = py - 0.28;
      worldLine(c, proj, gx0, gy0, 0.26, gx1, gy1, 0.26, '#264653', Math.max(2.2, s * 0.062));
      worldLine(c, proj, gx0, gy0, 1.48, gx1, gy1, 1.48, '#264653', Math.max(2.4, s * 0.066));
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const bx = lerp(gx0, gx1, u);
        const by = lerp(gy0, gy1, u);
        worldLine(c, proj, bx, by, 0.20, bx, by, 1.56, '#2A4E5C', Math.max(1.6, s * 0.042));
      }
    }

    // Pillar shaft
    drawIsoBox(c, proj, px - pw, py - pw, 0, px + pw, py + pw, ph, '#F6EFE2', '#EFE5D3', '#DDD1BC', INK, lw);
    // Decorative turquoise band near top of pillar
    drawIsoBox(c, proj, px - pw - 0.01, py - pw - 0.01, 1.48, px + pw + 0.01, py + pw + 0.01, 1.62, '#0B9E9E', '#0B9E9E', '#087A7A', INK, lw * 0.8);
    // Overhanging concrete cap
    drawIsoBox(c, proj, px - pw - 0.06, py - pw - 0.06, ph, px + pw + 0.06, py + pw + 0.06, ph + 0.14, '#E7E0D2', '#CFC6B4', '#B9AF9C', INK, lw);

    c.restore();
  }

  function renderStaticBackground(c, proj, w, h) {
    const s = proj.scale;
    const lw = Math.max(1.1, s * 0.028);

    // 1. Sunny cheerful sky gradient
    const skyGrad = c.createLinearGradient(0, 0, 0, h * 0.55);
    skyGrad.addColorStop(0, '#85CBEF');
    skyGrad.addColorStop(0.55, '#BFE6FA');
    skyGrad.addColorStop(1, '#E9F6FC');
    c.fillStyle = skyGrad;
    c.fillRect(0, 0, w, h);

    // Warm sun glow in upper-left sky
    const sunGrad = c.createRadialGradient(w * 0.12, h * 0.06, 6, w * 0.12, h * 0.06, w * 0.24);
    sunGrad.addColorStop(0, 'rgba(255, 250, 214, 0.90)');
    sunGrad.addColorStop(0.45, 'rgba(255, 244, 194, 0.35)');
    sunGrad.addColorStop(1, 'rgba(255, 244, 194, 0)');
    c.fillStyle = sunGrad;
    c.fillRect(0, 0, w, h * 0.5);

    // Fluffy stylized clouds
    drawCloud(c, w * 0.24, h * 0.09, Math.min(w, h) * 0.055);
    drawCloud(c, w * 0.56, h * 0.06, Math.min(w, h) * 0.045);
    drawCloud(c, w * 0.84, h * 0.09, Math.min(w, h) * 0.052);

    // Subtle distant school building roof & treetops peeking behind the back wall
    poly(c, proj, [
      [-5.5, WALL_Y - 2.4, 0], [5.8, WALL_Y - 2.4, 0],
      [5.8, WALL_Y - 2.4, 3.1], [-5.5, WALL_Y - 2.4, 3.1]
    ], '#F7E7CE', '#D6C4A8', 1);
    poly(c, proj, [
      [-6.0, WALL_Y - 2.4, 3.05], [6.3, WALL_Y - 2.4, 3.05],
      [5.2, WALL_Y - 2.4, 4.15], [-4.9, WALL_Y - 2.4, 4.15]
    ], '#D96B43', '#A64C2C', 1.1);
    // Distant school windows
    for (let wx = -4.2; wx <= 4.2; wx += 2.1) {
      poly(c, proj, [
        [wx - 0.55, WALL_Y - 2.38, 1.95], [wx + 0.55, WALL_Y - 2.38, 1.95],
        [wx + 0.55, WALL_Y - 2.38, 2.70], [wx - 0.55, WALL_Y - 2.38, 2.70]
      ], '#CBE8F6', '#B3A28A', 0.9);
    }

    // Distant soft tree crowns behind wall
    const bgTrees = [[-10.2, WALL_Y - 1.5, 1.1], [7.8, WALL_Y - 1.8, 1.15], [11.6, WALL_Y - 1.4, 1.0]];
    for (let i = 0; i < bgTrees.length; i++) {
      const bt = bgTrees[i];
      const pt = proj.project(bt[0], bt[1], 2.2 * bt[2]);
      c.fillStyle = '#79B46B';
      c.beginPath();
      c.arc(pt.x, pt.y, s * 0.92 * bt[2], 0, Math.PI * 2);
      c.moveTo(pt.x - s * 0.65 * bt[2] + s * 0.64 * bt[2], pt.y + s * 0.22 * bt[2]);
      c.arc(pt.x - s * 0.65 * bt[2], pt.y + s * 0.22 * bt[2], s * 0.64 * bt[2], 0, Math.PI * 2);
      c.moveTo(pt.x + s * 0.65 * bt[2] + s * 0.66 * bt[2], pt.y + s * 0.20 * bt[2]);
      c.arc(pt.x + s * 0.65 * bt[2], pt.y + s * 0.20 * bt[2], s * 0.66 * bt[2], 0, Math.PI * 2);
      c.fill();
    }

    // 2. Full surrounding green grass lawn (extends far beyond viewport so no gaps on any aspect ratio)
    const grassPoly = [[-19, WALL_Y, 0], [19, WALL_Y, 0], [19, 13, 0], [-19, 13, 0]];
    const gA = proj.project(-10, WALL_Y, 0);
    const gB = proj.project(10, 8, 0);
    const grassGrad = c.createLinearGradient(gA.x, gA.y, gB.x, gB.y);
    grassGrad.addColorStop(0, '#78B85B');
    grassGrad.addColorStop(0.5, '#68A84E');
    grassGrad.addColorStop(1, '#589742');
    poly(c, proj, grassPoly, grassGrad);

    // Subtle mowed grass stripes on the visible side/front lawn strips
    for (let gx = -16; gx <= 16; gx += 2.2) {
      poly(c, proj, [[gx, WALL_Y, 0], [gx + 1.1, WALL_Y, 0], [gx + 1.1, 12, 0], [gx, 12, 0]], 'rgba(255, 255, 220, 0.065)');
    }

    // Paved entry path outside the open garden gate (x = -16..-10.55, y = -5.5..-3.0)
    poly(c, proj, [
      [-16.5, GATE_Y_BACK + 0.12, 0], [YARD_X_L + 0.05, GATE_Y_BACK + 0.12, 0],
      [YARD_X_L + 0.05, GATE_Y_FRONT - 0.10, 0], [-16.5, GATE_Y_FRONT - 0.10, 0]
    ], '#98A09E', '#757E7D', 1.1);

    // 3. Concrete curb border framing the schoolyard court area
    const curb = 0.22;
    poly(c, proj, [
      [YARD_X_L - curb, YARD_Y_BACK - curb, 0], [YARD_X_R + curb, YARD_Y_BACK - curb, 0],
      [YARD_X_R + curb, YARD_Y_FRONT + curb, 0], [YARD_X_L - curb, YARD_Y_FRONT + curb, 0]
    ], '#C2BDB1', '#6E6B64', lw * 1.1);

    // 4. Main warm-gray asphalt/concrete schoolyard surface (dark enough for crisp white chalk)
    c.save();
    c.beginPath();
    const y0 = proj.project(YARD_X_L, YARD_Y_BACK, 0);
    const y1 = proj.project(YARD_X_R, YARD_Y_BACK, 0);
    const y2 = proj.project(YARD_X_R, YARD_Y_FRONT, 0);
    const y3 = proj.project(YARD_X_L, YARD_Y_FRONT, 0);
    c.moveTo(y0.x, y0.y); c.lineTo(y1.x, y1.y); c.lineTo(y2.x, y2.y); c.lineTo(y3.x, y3.y);
    c.closePath();

    const floorGrad = c.createLinearGradient(y0.x, y0.y, y2.x, y2.y);
    floorGrad.addColorStop(0, '#8A9395');
    floorGrad.addColorStop(0.52, '#828B8E');
    floorGrad.addColorStop(1, '#798386');
    c.fillStyle = floorGrad;
    c.fill();
    c.clip();

    // Subtle warm sunlit patches across the asphalt
    poly(c, proj, [[-8.5, YARD_Y_BACK, 0], [-3.0, YARD_Y_BACK, 0], [1.5, YARD_Y_FRONT, 0], [-4.0, YARD_Y_FRONT, 0]], 'rgba(255, 250, 232, 0.055)');
    poly(c, proj, [[2.5, YARD_Y_BACK, 0], [7.2, YARD_Y_BACK, 0], [10.2, YARD_Y_FRONT, 0], [5.8, YARD_Y_FRONT, 0]], 'rgba(255, 250, 232, 0.045)');

    // Concrete expansion joints (deliberately offset from chalk lines x=-6,-2,2,6 and y=-3,0,3)
    const jointXs = [-8.1, -4.15, 0.35, 4.35, 8.2];
    const jointYs = [-4.25, -1.55, 1.55, 4.15];
    for (let i = 0; i < jointXs.length; i++) {
      worldLine(c, proj, jointXs[i], YARD_Y_BACK, 0, jointXs[i], YARD_Y_FRONT, 0, 'rgba(54, 62, 66, 0.20)', 1.1);
      worldLine(c, proj, jointXs[i] + 0.04, YARD_Y_BACK, 0, jointXs[i] + 0.04, YARD_Y_FRONT, 0, 'rgba(255, 255, 255, 0.07)', 0.8);
    }
    for (let i = 0; i < jointYs.length; i++) {
      worldLine(c, proj, YARD_X_L, jointYs[i], 0, YARD_X_R, jointYs[i], 0, 'rgba(54, 62, 66, 0.18)', 1.0);
      worldLine(c, proj, YARD_X_L, jointYs[i] + 0.04, 0, YARD_X_R, jointYs[i] + 0.04, 0, 'rgba(255, 255, 255, 0.06)', 0.8);
    }

    // Deterministic asphalt weathering blotches & fine mineral aggregate speckles
    for (let i = 0; i < 48; i++) {
      const rx = lerp(YARD_X_L + 0.4, YARD_X_R - 0.4, hash01(100 + i * 5));
      const ry = lerp(YARD_Y_BACK + 0.4, YARD_Y_FRONT - 0.4, hash01(101 + i * 5));
      const rr = (0.28 + hash01(102 + i * 5) * 0.72) * s;
      const pt = proj.project(rx, ry, 0);
      c.beginPath();
      c.ellipse(pt.x, pt.y, rr, rr * 0.46, hashSigned(103 + i * 5) * 0.4, 0, Math.PI * 2);
      c.fillStyle = i % 2 === 0 ? 'rgba(64, 72, 76, 0.055)' : 'rgba(240, 238, 228, 0.042)';
      c.fill();
    }
    for (let i = 0; i < 340; i++) {
      const rx = lerp(YARD_X_L, YARD_X_R, hash01(900 + i * 3));
      const ry = lerp(YARD_Y_BACK, YARD_Y_FRONT, hash01(901 + i * 3));
      const pt = proj.project(rx, ry, 0);
      const rad = 0.7 + hash01(902 + i * 3) * 1.1;
      c.fillStyle = i % 3 === 0 ? 'rgba(245, 245, 240, 0.14)' : 'rgba(48, 54, 58, 0.16)';
      c.fillRect(pt.x, pt.y, rad, rad);
    }
    c.restore();

    // Subtle crisp inner edge of concrete court
    poly(c, proj, [
      [YARD_X_L, YARD_Y_BACK, 0], [YARD_X_R, YARD_Y_BACK, 0],
      [YARD_X_R, YARD_Y_FRONT, 0], [YARD_X_L, YARD_Y_FRONT, 0]
    ], null, 'rgba(54, 62, 66, 0.35)', 1.2);

    // 5. Low painted back school wall (y = WALL_Y) with Çember stripes
    const wallX0 = YARD_X_L;
    const wallX1 = 17.0;
    // Soft ground shadow cast by back wall onto planting strip
    poly(c, proj, [
      [wallX0, WALL_Y, 0], [wallX1, WALL_Y, 0],
      [wallX1, WALL_Y + 0.45, 0], [wallX0, WALL_Y + 0.45, 0]
    ], 'rgba(32, 42, 28, 0.18)');

    // Wall stucco body
    poly(c, proj, [
      [wallX0, WALL_Y, 0], [wallX1, WALL_Y, 0],
      [wallX1, WALL_Y, WALL_H], [wallX0, WALL_Y, WALL_H]
    ], '#F5EFE2', INK, lw);
    // Warm lower dado
    poly(c, proj, [
      [wallX0, WALL_Y, 0], [wallX1, WALL_Y, 0],
      [wallX1, WALL_Y, 0.78], [wallX0, WALL_Y, 0.78]
    ], '#E8DEC8');
    // Çember brand color stripes: turquoise, sunny yellow, warm orange
    poly(c, proj, [[wallX0, WALL_Y, 0.80], [wallX1, WALL_Y, 0.80], [wallX1, WALL_Y, 0.96], [wallX0, WALL_Y, 0.96]], '#0B9E9E');
    poly(c, proj, [[wallX0, WALL_Y, 0.96], [wallX1, WALL_Y, 0.96], [wallX1, WALL_Y, 1.09], [wallX0, WALL_Y, 1.09]], '#F2B705');
    poly(c, proj, [[wallX0, WALL_Y, 1.09], [wallX1, WALL_Y, 1.09], [wallX1, WALL_Y, 1.21], [wallX0, WALL_Y, 1.21]], '#FF6A2B');
    // Subtle dark border lines framing stripes
    worldLine(c, proj, wallX0, WALL_Y, 0.80, wallX1, WALL_Y, 0.80, 'rgba(38, 30, 26, 0.35)', 0.9);
    worldLine(c, proj, wallX0, WALL_Y, 1.21, wallX1, WALL_Y, 1.21, 'rgba(38, 30, 26, 0.35)', 0.9);

    // Wall pilasters
    for (const px of [-5.8, -0.6, 6.2, 11.4]) {
      drawIsoBox(c, proj, px - 0.16, WALL_Y - 0.04, 0, px + 0.16, WALL_Y + 0.12, WALL_H + 0.08, '#EFE7D6', '#EAE0CC', '#D6CAB4', INK, lw * 0.9);
    }

    // Concrete wall coping cap along top
    drawIsoBox(c, proj, wallX0 - 0.05, WALL_Y - 0.18, WALL_H, wallX1, WALL_Y + 0.12, WALL_H + 0.13, '#EAE3D6', '#D4CBBC', '#BFB5A4', INK, lw);

    // 6. Back gate pillar (connects wall to open garden gate)
    drawGatePillar(c, proj, YARD_X_L, GATE_Y_BACK, 'back');

    // 7. Back-row greenery, schoolyard trees, bushes, bench, backpacks & chalk box
    // All positioned behind y = -5.30 so no player or teacher ever passes behind them!
    drawTree(c, proj, -8.35, -5.92, 1.02, 501);
    drawBush(c, proj, -6.55, -5.82, 0.92, 601, true);
    drawBench(c, proj);
    drawBackpack(c, proj, -4.55, -5.60, '#F59E0B', '#D97706', -0.14);
    drawBackpack(c, proj, -4.15, -5.54, '#0B9E9E', '#076F6F', 0.10);
    drawBackpack(c, proj, -1.42, -5.58, '#E0483E', '#B91C1C', 0.12);
    drawChalkBox(c, proj, -2.15, -5.32);

    drawBush(c, proj, 6.75, -5.80, 0.88, 607, true);
    drawTree(c, proj, 8.55, -5.88, 1.08, 521);

    // Small cheerful grass tufts & tiny daisies on the right grass strip (outside court, never covering play)
    const tufts = [[10.55, -3.2], [10.8, -0.8], [10.65, 2.2], [-9.2, 5.45], [-3.2, 5.55], [3.6, 5.45]];
    for (let i = 0; i < tufts.length; i++) {
      const pt = proj.project(tufts[i][0], tufts[i][1], 0);
      c.strokeStyle = '#3F7D35';
      c.lineWidth = Math.max(1.2, s * 0.032);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(pt.x, pt.y); c.lineTo(pt.x - s * 0.09, pt.y - s * 0.14);
      c.moveTo(pt.x, pt.y); c.lineTo(pt.x + s * 0.02, pt.y - s * 0.18);
      c.moveTo(pt.x, pt.y); c.lineTo(pt.x + s * 0.10, pt.y - s * 0.12);
      c.stroke();
    }
  }

  function ensureStaticCache(proj, w, h, targetW, targetH, dpr) {
    if (!staticCanvas) {
      staticCanvas = document.createElement('canvas');
      staticCtx = staticCanvas.getContext('2d');
    }
    if (cacheW === targetW && cacheH === targetH && cacheDpr === dpr) return;
    staticCanvas.width = targetW;
    staticCanvas.height = targetH;
    staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderStaticBackground(staticCtx, proj, w, h);
    cacheW = targetW;
    cacheH = targetH;
    cacheDpr = dpr;
  }

  // Front gate pillar + very low left-front curb/railing (depth-sorted so entering kids walk behind it)
  function drawFrontGateAssembly(proj) {
    const s = proj.scale;
    const lw = Math.max(1.1, s * 0.030);
    // Low left perimeter wall/rail running forward from front gate pillar to front corner
    drawIsoBox(ctx, proj, YARD_X_L - 0.14, GATE_Y_FRONT + 0.22, 0, YARD_X_L + 0.08, YARD_Y_FRONT + 0.22, 0.44, '#E8DFCE', '#D9CEB9', '#C7BBA4', INK, lw);
    // Thin dark metal top rail above the low left curb
    worldLine(ctx, proj, YARD_X_L - 0.03, GATE_Y_FRONT + 0.24, 0.72, YARD_X_L - 0.03, YARD_Y_FRONT + 0.16, 0.72, '#2A4E5C', Math.max(1.8, s * 0.050));
    for (let py = GATE_Y_FRONT + 1.2; py <= YARD_Y_FRONT; py += 1.65) {
      worldLine(ctx, proj, YARD_X_L - 0.03, py, 0.44, YARD_X_L - 0.03, py, 0.72, '#2A4E5C', Math.max(1.5, s * 0.042));
    }
    drawGatePillar(ctx, proj, YARD_X_L, GATE_Y_FRONT, 'front');
  }

  // ---------------------------------------------------------------------------
  // 8. WALL CHALKBOARD SCOREBOARD (NO TEXT — ONLY TWO COLORED DOTS + NUMERALS)
  // ---------------------------------------------------------------------------
  function getScorePop(t, takim) {
    const sayiList = (window.PatinteroKoreo && Array.isArray(window.PatinteroKoreo.SAYI))
      ? window.PatinteroKoreo.SAYI
      : [];
    let best = 0;
    for (let i = 0; i < sayiList.length; i++) {
      const ev = sayiList[i];
      if (!ev || ev.takim !== takim) continue;
      const dt = t - ev.t;
      if (dt >= 0 && dt < 0.72) {
        const u = dt / 0.72;
        const pop = Math.sin(u * Math.PI) * (1 - u * 0.28);
        if (pop > best) best = pop;
      }
    }
    return best;
  }

  function drawChalkboard(proj, skor, t) {
    const s = proj.scale;
    const lw = Math.max(1.3, s * 0.036);
    const x0 = 2.45;
    const x1 = 5.35;
    const y = WALL_Y + 0.07;
    const z0 = 0.46;
    const z1 = 1.62;
    const xm = (x0 + x1) * 0.5;

    ctx.save();
    // Drop shadow on wall
    poly(ctx, proj, [
      [x0 + 0.08, y - 0.02, z0 - 0.06], [x1 + 0.08, y - 0.02, z0 - 0.06],
      [x1 + 0.08, y - 0.02, z1 - 0.04], [x0 + 0.08, y - 0.02, z1 - 0.04]
    ], 'rgba(30, 24, 18, 0.22)');

    // Wooden frame
    poly(ctx, proj, [
      [x0 - 0.11, y, z0 - 0.10], [x1 + 0.11, y, z0 - 0.10],
      [x1 + 0.11, y, z1 + 0.10], [x0 - 0.11, y, z1 + 0.10]
    ], '#A9703C', INK, lw);

    // Dark chalkboard slate interior
    poly(ctx, proj, [
      [x0, y + 0.01, z0], [x1, y + 0.01, z0],
      [x1, y + 0.01, z1], [x0, y + 0.01, z1]
    ], '#22322B', '#18241F', lw * 0.85);

    // Subtle chalk eraser smudge on slate
    const smA = proj.project(x0 + 0.65, y + 0.02, z0 + 0.45);
    const smB = proj.project(x1 - 0.55, y + 0.02, z1 - 0.35);
    ctx.strokeStyle = 'rgba(250, 247, 238, 0.07)';
    ctx.lineWidth = s * 0.28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(smA.x, smA.y);
    ctx.lineTo(smB.x, smB.y);
    ctx.stroke();

    // Chalk ledge at bottom with two tiny chalk pieces
    poly(ctx, proj, [
      [x0 - 0.08, y + 0.01, z0 - 0.10], [x1 + 0.08, y + 0.01, z0 - 0.10],
      [x1 + 0.08, y + 0.16, z0 - 0.06], [x0 - 0.08, y + 0.16, z0 - 0.06]
    ], '#C2864B', INK, lw * 0.85);
    worldLine(ctx, proj, x0 + 0.35, y + 0.09, z0 - 0.04, x0 + 0.62, y + 0.09, z0 - 0.04, '#FAF7EE', Math.max(2.0, s * 0.055));
    worldLine(ctx, proj, x1 - 0.62, y + 0.09, z0 - 0.04, x1 - 0.40, y + 0.09, z0 - 0.04, '#FDE047', Math.max(2.0, s * 0.055));

    // Vertical chalk divider line down the middle
    worldLine(ctx, proj, xm, y + 0.02, z0 + 0.12, xm, y + 0.02, z1 - 0.12, 'rgba(250, 247, 238, 0.62)', Math.max(1.5, s * 0.042));

    // Compute board tilt angle in screen space so dots & numbers align with the wall
    const pL = proj.project(x0, y + 0.02, (z0 + z1) * 0.5);
    const pR = proj.project(x1, y + 0.02, (z0 + z1) * 0.5);
    const wallAngle = Math.atan2(pR.y - pL.y, pR.x - pL.x);

    const s0 = (skor && skor[0] != null) ? skor[0] : 0;
    const s1 = (skor && skor[1] != null) ? skor[1] : 0;
    const vals = [s0, s1];
    const colXs = [lerp(x0, xm, 0.5), lerp(xm, x1, 0.5)];
    const dotR = Math.max(4.5, s * 0.165);
    const numSize = Math.max(13, Math.round(s * 0.56));

    for (let k = 0; k < 2; k++) {
      const pop = getScorePop(t, k);
      const pal = TEAM_PALS[k];

      // Team colored dot (upper half of column)
      const dPt = proj.project(colXs[k], y + 0.03, z1 - 0.28);
      ctx.save();
      ctx.translate(dPt.x, dPt.y);
      ctx.rotate(wallAngle);
      ctx.beginPath();
      ctx.arc(0, 0, dotR * (1 + pop * 0.18), 0, Math.PI * 2);
      ctx.fillStyle = pal.light;
      ctx.fill();
      ctx.lineWidth = Math.max(1.4, s * 0.042);
      ctx.strokeStyle = '#FAF7EE';
      ctx.stroke();
      ctx.restore();

      // Chalk-white numeral (lower half of column, pops on score change)
      const nPt = proj.project(colXs[k], y + 0.03, z0 + 0.36);
      ctx.save();
      ctx.translate(nPt.x, nPt.y - pop * s * 0.12);
      ctx.rotate(wallAngle);
      const sc = 1 + pop * 0.42;
      ctx.scale(sc, sc);

      if (pop > 0.04) {
        ctx.beginPath();
        ctx.arc(0, 0, numSize * 0.68, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 247, 238, ${(pop * 0.55).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.5, s * 0.045);
        ctx.stroke();
      }

      ctx.font = `700 ${numSize}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(250, 247, 238, 0.26)';
      ctx.fillText(String(vals[k]), 0.8, 0.8);
      ctx.fillStyle = '#FAF7EE';
      ctx.fillText(String(vals[k]), 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 9. COURT HIGHLIGHTS (vurgular) — UNDER & BESIDE CHALK SO CHALK STAYS CRISP
  // ---------------------------------------------------------------------------
  function drawFloorArrowHead(proj, wx, wy, dx, dy, len, halfW, fill, stroke, lw, alpha) {
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const bx = wx - ux * len;
    const by = wy - uy * len;
    const px = -uy * halfW;
    const py = ux * halfW;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    poly(ctx, proj, [
      [wx, wy, 0.02],
      [bx + px, by + py, 0.02],
      [wx - ux * len * 0.72, wy - uy * len * 0.72, 0.02],
      [bx - px, by - py, 0.02]
    ], fill, stroke, lw);
    ctx.restore();
  }

  function drawVurgularUnder(proj, vurgular, t) {
    if (!vurgular || vurgular.length === 0) return;
    const s = proj.scale;

    for (let i = 0; i < vurgular.length; i++) {
      const v = vurgular[i];
      if (!v || v.alfa <= 0.01) continue;
      const a = clamp(v.alfa, 0, 1);
      const pulse = 0.78 + 0.22 * Math.sin(t * 6.0);

      if (v.tur === 'enine' && Array.isArray(v.x)) {
        for (let k = 0; k < v.x.length; k++) {
          const lx = v.x[k];
          const p0 = proj.project(lx, -3.05, 0.005);
          const p1 = proj.project(lx,  3.05, 0.005);
          ctx.save();
          ctx.lineCap = 'round';
          // Warm orange outer glow under chalk
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(255, 118, 42, ${(0.28 * a * pulse).toFixed(3)})`;
          ctx.lineWidth = Math.max(9, s * 0.34);
          ctx.stroke();
          // Tighter maroon inner halo
          ctx.strokeStyle = `rgba(155, 29, 66, ${(0.30 * a * pulse).toFixed(3)})`;
          ctx.lineWidth = Math.max(5.5, s * 0.20);
          ctx.stroke();
          ctx.restore();
        }
      } else if (v.tur === 'patotot') {
        const lanes = [
          [-6, -3.05, -6, 3.05],
          [-6.05, 0, 6.05, 0]
        ];
        for (let k = 0; k < lanes.length; k++) {
          const ln = lanes[k];
          const p0 = proj.project(ln[0], ln[1], 0.006);
          const p1 = proj.project(ln[2], ln[3], 0.006);
          ctx.save();
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(147, 51, 234, ${(0.32 * a * pulse).toFixed(3)})`;
          ctx.lineWidth = Math.max(10, s * 0.38);
          ctx.stroke();
          ctx.strokeStyle = `rgba(196, 148, 255, ${(0.36 * a * pulse).toFixed(3)})`;
          ctx.lineWidth = Math.max(5.8, s * 0.21);
          ctx.stroke();
          ctx.restore();
        }
      } else if (v.tur === 'gidisDonus') {
        // Translucent turquoise outbound (upper half y = -1.55) & return (lower half y = +1.55) arrows
        const shaftW = Math.max(4.5, s * 0.16);
        const dashLen = Math.max(7, s * 0.24);
        const gapLen = Math.max(6, s * 0.18);

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outbound path: (-6.75, -1.55) -> (6.55, -1.55)
        const goA = proj.project(-6.75, -1.55, 0.01);
        const goB = proj.project(6.25, -1.55, 0.01);
        ctx.beginPath();
        ctx.moveTo(goA.x, goA.y);
        ctx.lineTo(goB.x, goB.y);
        ctx.strokeStyle = `rgba(11, 158, 158, ${(0.24 * a).toFixed(3)})`;
        ctx.lineWidth = shaftW * 1.9;
        ctx.stroke();

        ctx.setLineDash([dashLen, gapLen]);
        ctx.lineDashOffset = -t * s * 1.15;
        ctx.strokeStyle = `rgba(45, 212, 191, ${(0.72 * a).toFixed(3)})`;
        ctx.lineWidth = shaftW;
        ctx.stroke();
        ctx.setLineDash([]);

        drawFloorArrowHead(proj, 6.85, -1.55, 1, 0, 0.78, 0.42, '#2DD4BF', '#076F6F', Math.max(1.2, s * 0.032), a * 0.78);

        // Gentle U-turn arc outside far end x = +6.8..7.5
        ctx.beginPath();
        for (let st = 0; st <= 16; st++) {
          const ang = lerp(-Math.PI * 0.5, Math.PI * 0.5, st / 16);
          const wx = 6.95 + Math.cos(ang) * 0.78;
          const wy = Math.sin(ang) * 1.55;
          const pt = proj.project(wx, wy, 0.01);
          if (st === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.setLineDash([dashLen * 0.7, gapLen * 0.7]);
        ctx.lineDashOffset = -t * s * 1.15;
        ctx.strokeStyle = `rgba(45, 212, 191, ${(0.52 * a).toFixed(3)})`;
        ctx.lineWidth = shaftW * 0.8;
        ctx.stroke();
        ctx.setLineDash([]);

        // Return path: (6.55, +1.55) -> (-6.25, +1.55)
        const retA = proj.project(6.65, 1.55, 0.01);
        const retB = proj.project(-6.20, 1.55, 0.01);
        ctx.beginPath();
        ctx.moveTo(retA.x, retA.y);
        ctx.lineTo(retB.x, retB.y);
        ctx.strokeStyle = `rgba(11, 158, 158, ${(0.24 * a).toFixed(3)})`;
        ctx.lineWidth = shaftW * 1.9;
        ctx.stroke();

        ctx.setLineDash([dashLen, gapLen]);
        ctx.lineDashOffset = -t * s * 1.15;
        ctx.strokeStyle = `rgba(45, 212, 191, ${(0.72 * a).toFixed(3)})`;
        ctx.lineWidth = shaftW;
        ctx.stroke();
        ctx.setLineDash([]);

        drawFloorArrowHead(proj, -6.88, 1.55, -1, 0, 0.78, 0.42, '#2DD4BF', '#076F6F', Math.max(1.2, s * 0.032), a * 0.78);

        ctx.restore();
      }
    }
  }

  function drawVurgularArrowsOver(proj, vurgular, t) {
    if (!vurgular || vurgular.length === 0) return;
    const s = proj.scale;
    const lw = Math.max(1.1, s * 0.028);

    for (let i = 0; i < vurgular.length; i++) {
      const v = vurgular[i];
      if (!v || v.alfa <= 0.01) continue;
      const a = clamp(v.alfa, 0, 1);
      const bob = Math.sin(t * 5.2) * 0.16;

      if (v.tur === 'enine' && Array.isArray(v.x)) {
        // Two-way (±y) small orange/maroon arrows near top & bottom ends of each crosswise line
        for (let k = 0; k < v.x.length; k++) {
          const lx = v.x[k];
          drawFloorArrowHead(proj, lx, -2.55 - bob, 0, -1, 0.44, 0.24, '#FB923C', '#7F1D1D', lw, a * 0.88);
          drawFloorArrowHead(proj, lx,  2.55 + bob, 0,  1, 0.44, 0.24, '#FB923C', '#7F1D1D', lw, a * 0.88);
        }
      } else if (v.tur === 'patotot') {
        // Small purple directional arrows showing T-shaped patrol: x = -6 (±y) & y = 0 (±x)
        drawFloorArrowHead(proj, -6, -2.55 - bob, 0, -1, 0.46, 0.25, '#A855F7', '#4C1D95', lw, a * 0.90);
        drawFloorArrowHead(proj, -6,  2.55 + bob, 0,  1, 0.46, 0.25, '#A855F7', '#4C1D95', lw, a * 0.90);
        drawFloorArrowHead(proj, -3.4 + bob, 0,  1, 0, 0.46, 0.24, '#A855F7', '#4C1D95', lw, a * 0.88);
        drawFloorArrowHead(proj,  0.5 + bob, 0,  1, 0, 0.46, 0.24, '#A855F7', '#4C1D95', lw, a * 0.88);
        drawFloorArrowHead(proj,  4.4 + bob, 0,  1, 0, 0.46, 0.24, '#A855F7', '#4C1D95', lw, a * 0.88);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 10. REALISTIC CHALK LINES (durum.cizgiler) & CHALK START ARROW
  // ---------------------------------------------------------------------------
  function drawChalkSegment(proj, idx, x1, y1, x2, y2, u, t) {
    if (u <= 0.001) return;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.01) return;

    const nx = -dy / len;
    const ny = dx / len;
    const prof = getChalkProfile(idx, len);
    const s = proj.scale;
    const baseW = Math.max(2.6, s * 0.090);

    // Build screen points up to u for three subtle fixed-jitter passes
    const buildPass = (offKey, shiftPerp) => {
      const out = [];
      const pts = prof.pts;
      for (let k = 0; k < pts.length; k++) {
        const pt = pts[k];
        if (pt.s <= u) {
          const off = pt[offKey] + shiftPerp;
          out.push(proj.project(x1 + dx * pt.s + nx * off, y1 + dy * pt.s + ny * off, 0.012));
        } else {
          if (k > 0) {
            const prev = pts[k - 1];
            const frac = (u - prev.s) / (pt.s - prev.s);
            const off = lerp(prev[offKey], pt[offKey], frac) + shiftPerp;
            out.push(proj.project(x1 + dx * u + nx * off, y1 + dy * u + ny * off, 0.012));
          }
          break;
        }
      }
      return out;
    };

    const pUnder = buildPass('off2', -0.008);
    const pCore = buildPass('off1', 0);
    const pTop = buildPass('off3', 0.014);

    if (pCore.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Pass 1: dusty wide chalk under-halo
    ctx.beginPath();
    for (let i = 0; i < pUnder.length; i++) {
      if (i === 0) ctx.moveTo(pUnder[i].x, pUnder[i].y);
      else ctx.lineTo(pUnder[i].x, pUnder[i].y);
    }
    ctx.strokeStyle = 'rgba(246, 243, 234, 0.36)';
    ctx.lineWidth = baseW * 1.48;
    ctx.stroke();

    // Pass 2: main thick chalk stroke
    ctx.beginPath();
    for (let i = 0; i < pCore.length; i++) {
      if (i === 0) ctx.moveTo(pCore[i].x, pCore[i].y);
      else ctx.lineTo(pCore[i].x, pCore[i].y);
    }
    ctx.strokeStyle = 'rgba(252, 250, 243, 0.88)';
    ctx.lineWidth = baseW * 0.96;
    ctx.stroke();

    // Pass 3: second dry-brush pass with subtle natural chalk gaps
    ctx.strokeStyle = 'rgba(255, 255, 252, 0.68)';
    ctx.lineWidth = baseW * 0.48;
    ctx.beginPath();
    let penDown = false;
    for (let i = 0; i < pTop.length; i++) {
      const skip = i < prof.pts.length && prof.pts[i].skip;
      if (skip) {
        penDown = false;
      } else {
        if (!penDown) {
          ctx.moveTo(pTop[i].x, pTop[i].y);
          penDown = true;
        } else {
          ctx.lineTo(pTop[i].x, pTop[i].y);
        }
      }
    }
    ctx.stroke();

    // Fixed powdery chalk dust grains along the already-drawn portion
    const grains = prof.grains;
    for (let g = 0; g < grains.length; g++) {
      const gr = grains[g];
      if (gr.s > u) continue;
      const gp = proj.project(x1 + dx * gr.s + nx * gr.perp, y1 + dy * gr.s + ny * gr.perp, 0.012);
      ctx.fillStyle = `rgba(252, 250, 242, ${gr.a.toFixed(2)})`;
      ctx.fillRect(gp.x - gr.r * 0.5, gp.y - gr.r * 0.5, gr.r, gr.r);
    }

    // Active chalk dust puff right at the drawing tip while 0 < u < 1
    if (u > 0.01 && u < 0.995) {
      const ex = x1 + dx * u;
      const ey = y1 + dy * u;
      const tip = proj.project(ex, ey, 0.02);
      for (let k = 0; k < 7; k++) {
        const phase = ((t * 3.4 + idx * 0.37 + k * 0.19) % 1);
        const ang = hash01(idx * 97 + k * 13) * Math.PI * 2;
        const dist = (0.04 + phase * 0.24) * s;
        const px = tip.x + Math.cos(ang) * dist;
        const py = tip.y + Math.sin(ang) * dist * 0.58 - phase * s * 0.12;
        const rr = (1.3 + (1 - phase) * 2.4) * (s / 54);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.9, rr), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 253, 246, ${((1 - phase) * 0.65).toFixed(2)})`;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawChalkLines(proj, cizgiler, t) {
    if (cizgiler) {
      for (let i = 0; i < cizgiler.length; i++) {
        const c = cizgiler[i];
        if (!c || c.u <= 0.001) continue;
        drawChalkSegment(proj, i, c.x1, c.y1, c.x2, c.y2, clamp(c.u, 0, 1), t);
      }
    }

    // Small chalk start arrow outside left start line (x ≈ -7) once lines are finished (t > 17)
    if (t > 17) {
      const a = clamp((t - 17) / 0.65, 0, 1);
      const s = proj.scale;
      const lw = Math.max(2.0, s * 0.068);
      ctx.save();
      ctx.globalAlpha = a * 0.86;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const p0 = proj.project(-7.42, 0.02, 0.012);
      const p1 = proj.project(-6.52, 0.00, 0.012);
      const h1 = proj.project(-6.88, -0.34, 0.012);
      const h2 = proj.project(-6.86,  0.34, 0.012);

      // Dusty chalk pass
      ctx.strokeStyle = 'rgba(248, 245, 236, 0.35)';
      ctx.lineWidth = lw * 1.55;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
      ctx.moveTo(h1.x, h1.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(h2.x, h2.y);
      ctx.stroke();

      // Core chalk pass
      ctx.strokeStyle = '#FAF7EE';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
      ctx.moveTo(h1.x, h1.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(h2.x, h2.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // 11. CHARACTER RENDERING: 8-WAY KIDS + PATOTOT BANDANA/RING + CHALK + POSES
  // ---------------------------------------------------------------------------
  function drawHair(hx, hy, hr, color, style, viewMode, faceSign) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.0, hr * 0.14);
    ctx.lineJoin = 'round';

    if (viewMode === 'back') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.02, hr * 1.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (style === 'puffs') {
        ctx.beginPath();
        ctx.arc(hx - hr * 0.78, hy - hr * 0.68, hr * 0.42, 0, Math.PI * 2);
        ctx.moveTo(hx + hr * 0.78 + hr * 0.42, hy - hr * 0.68);
        ctx.arc(hx + hr * 0.78, hy - hr * 0.68, hr * 0.42, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'buns') {
        ctx.beginPath();
        ctx.arc(hx - hr * 0.72, hy - hr * 0.82, hr * 0.33, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx + hr * 0.72, hy - hr * 0.82, hr * 0.33, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'spiky') {
        ctx.beginPath();
        ctx.moveTo(hx - hr * 0.72, hy - hr * 0.68);
        ctx.lineTo(hx - hr * 0.68, hy - hr * 1.15);
        ctx.lineTo(hx - hr * 0.22, hy - hr * 0.90);
        ctx.lineTo(hx + hr * 0.06, hy - hr * 1.24);
        ctx.lineTo(hx + hr * 0.34, hy - hr * 0.90);
        ctx.lineTo(hx + hr * 0.72, hy - hr * 1.12);
        ctx.lineTo(hx + hr * 0.72, hy - hr * 0.68);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (style === 'bob' || style === 'wavy') {
        ctx.beginPath();
        ctx.arc(hx, hy + hr * 0.14, hr * 1.04, 0, Math.PI);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (viewMode === 'profile') {
      // True side-profile hair silhouette covering top & back of cranium cleanly
      const b = -faceSign;
      ctx.beginPath();
      ctx.moveTo(hx + faceSign * hr * 0.88, hy - hr * 0.44);
      ctx.quadraticCurveTo(hx + faceSign * hr * 0.32, hy - hr * 1.12, hx + b * hr * 0.36, hy - hr * 1.02);
      ctx.quadraticCurveTo(hx + b * hr * 1.14, hy - hr * 0.82, hx + b * hr * 1.04, hy + hr * 0.12);
      ctx.quadraticCurveTo(hx + b * hr * 0.92, hy + hr * 0.78, hx + b * hr * 0.24, hy + hr * 0.74);
      ctx.quadraticCurveTo(hx + b * hr * 0.12, hy + hr * 0.16, hx + b * hr * 0.04, hy - hr * 0.24);
      ctx.quadraticCurveTo(hx + faceSign * hr * 0.38, hy - hr * 0.46, hx + faceSign * hr * 0.88, hy - hr * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (style === 'buns') {
        ctx.beginPath();
        ctx.arc(hx + b * hr * 0.86, hy - hr * 0.74, hr * 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'puffs') {
        ctx.beginPath();
        ctx.arc(hx + b * hr * 0.90, hy - hr * 0.56, hr * 0.44, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'spiky') {
        ctx.beginPath();
        ctx.moveTo(hx + b * hr * 0.52, hy - hr * 0.84);
        ctx.lineTo(hx + b * hr * 0.72, hy - hr * 1.24);
        ctx.lineTo(hx + b * hr * 0.14, hy - hr * 0.98);
        ctx.lineTo(hx + faceSign * hr * 0.20, hy - hr * 1.28);
        ctx.lineTo(hx + faceSign * hr * 0.54, hy - hr * 0.86);
        ctx.lineTo(hx + faceSign * hr * 0.98, hy - hr * 0.92);
        ctx.lineTo(hx + faceSign * hr * 0.78, hy - hr * 0.46);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (style === 'bob' || style === 'wavy') {
        ctx.beginPath();
        ctx.ellipse(hx + b * hr * 0.62, hy + hr * 0.32, hr * 0.48, hr * 0.62, b * 0.16, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Front view hair styles
    if (style === 'spiky') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx - hr * 0.75, hy - hr * 1.12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 'puffs') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.18, hr * 1.05, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.78, hy - hr * 0.72, hr * 0.44, 0, Math.PI * 2);
      ctx.moveTo(hx + hr * 0.78 + hr * 0.44, hy - hr * 0.72);
      ctx.arc(hx + hr * 0.78, hy - hr * 0.72, hr * 0.44, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (style === 'buns') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.72, hy - hr * 0.84, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.72, hy - hr * 0.84, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.10, hr * 1.06, Math.PI * 0.75, Math.PI * 2.25);
      ctx.fill(); ctx.stroke();
    } else if (style === 'wavy') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.06, Math.PI * 0.82, Math.PI * 2.18);
      ctx.quadraticCurveTo(hx + hr * 0.50, hy - hr * 0.52, hx, hy - hr * 0.36);
      ctx.quadraticCurveTo(hx - hr * 0.50, hy - hr * 0.52, hx - hr * 0.90, hy + hr * 0.12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 'side') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.04, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.55, hx - hr * 1.02, hy - hr * 0.12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPatototBandana(hx, hy, hr, viewMode, faceSign, t, id) {
    const lw = Math.max(1.0, hr * 0.12);
    const flutter = Math.sin(t * 7.2 + id * 1.3) * hr * 0.12;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Bandana strap wrapped around forehead/head
    const bandY = hy - hr * 0.42;
    ctx.beginPath();
    ctx.moveTo(hx - hr * 1.02, bandY + hr * 0.08);
    ctx.quadraticCurveTo(hx, bandY - hr * 0.24, hx + hr * 1.02, bandY + hr * 0.08);
    ctx.strokeStyle = INK;
    ctx.lineWidth = hr * 0.38 + lw;
    ctx.stroke();
    ctx.strokeStyle = '#7C3AED';
    ctx.lineWidth = hr * 0.30;
    ctx.stroke();

    // Lighter lavender accent stripe
    ctx.strokeStyle = '#C4B5FD';
    ctx.lineWidth = hr * 0.09;
    ctx.stroke();

    // Little trailing bandana knot tails on back/side of head
    const tailSide = viewMode === 'back' ? 0.18 : (viewMode === 'profile' ? -faceSign * 1.02 : -faceSign * 0.96);
    const kx = hx + tailSide * hr;
    const ky = bandY + hr * 0.08;
    const dirX = viewMode === 'back' ? 0.55 : -faceSign;

    // Two little fluttering cloth ribbons
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.quadraticCurveTo(
        kx + dirX * hr * 0.42, ky + hr * (0.14 + k * 0.16) + flutter * 0.5,
        kx + dirX * hr * 0.74, ky + hr * (0.34 + k * 0.22) + flutter
      );
      ctx.strokeStyle = INK;
      ctx.lineWidth = hr * 0.24 + lw;
      ctx.stroke();
      ctx.strokeStyle = k < 0 ? '#7C3AED' : '#9333EA';
      ctx.lineWidth = hr * 0.18;
      ctx.stroke();
    }

    // Small knot bead
    ctx.beginPath();
    ctx.arc(kx, ky, hr * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#6D28D9';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();

    ctx.restore();
  }

  function drawChalkStickInHand(hx, hy, tipX, tipY, col, s, drawBlend) {
    ctx.save();
    ctx.lineCap = 'round';
    if (drawBlend > 0.05) {
      // Stick extends from grip to exact chalk tip on ground (smoothly blended with pozU)
      const tx = lerp(hx + s * 0.08, tipX, drawBlend);
      const ty = lerp(hy + s * 0.07, tipY, drawBlend);
      const dx = tx - hx;
      const dy = ty - hy;
      const d = Math.hypot(dx, dy) || 1;
      const len = Math.min(d, s * 0.21);
      const ax = tx - (dx / d) * len;
      const ay = ty - (dy / d) * len;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(3.0, s * 0.088);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1.9, s * 0.056);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
    } else {
      // Short chunky chalk stick held in fingers
      const ax = hx - s * 0.03;
      const ay = hy - s * 0.04;
      const bx = hx + s * 0.08;
      const by = hy + s * 0.07;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2.8, s * 0.082);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1.8, s * 0.052);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.restore();
  }

  function drawChild(proj, p, tkm, t) {
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);

    const pal = TEAM_PALS[p.takim] || TEAM_PALS[0];
    const look = PLAYER_LOOKS[p.id % PLAYER_LOOKS.length];
    const numStr = String((p.id % 4) + 1);

    const poz = p.poz || 'dur';
    const pozU = clamp(p.pozU || 0, 0, 1);
    const uzanU = clamp(p.uzanU || 0, 0, 1);
    const yon = typeof p.yon === 'number' ? p.yon : Math.PI * 0.5;
    const speed = typeof p.hiz === 'number' ? p.hiz : 0;
    const faz = p.faz || 0;

    // Facing unit vector in world space (ux, uy) & right perpendicular (rx, ry)
    const ux = Math.cos(yon);
    const uy = Math.sin(yon);
    const rx = -uy;
    const ry = ux;

    // Camera-projected facing
    const fDirX = ux * COS_Y + uy * SIN_Y;
    const fTowardCam = -ux * SIN_Y + uy * COS_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;
    const backView = fTowardCam < -0.34;
    const sideAmt = backView ? 0 : clamp((Math.abs(fDirX) - 0.56) / 0.30, 0, 1);
    const viewMode = backView ? 'back' : (sideAmt > 0.52 ? 'profile' : 'front');

    const isRun = poz === 'kos';
    const isWalk = poz === 'yuru';
    const isDraw = poz === 'ciz';
    const isDefend = poz === 'savun';
    const isTag = poz === 'ebele';
    const isTkm = poz === 'tkm';
    const isCelebrate = poz === 'sevin';
    const isClap = poz === 'alkis';

    const moveAmp = isRun
      ? clamp(speed > 0.05 ? speed / 2.6 : 0.80, 0.42, 1.05)
      : (isWalk || isDraw || isDefend ? clamp(speed / 2.4, 0, 0.72) : 0);

    const swing = Math.sin(faz) * moveAmp;
    const runBob = Math.abs(Math.sin(faz)) * moveAmp * s * (isRun ? 0.068 : 0.032);
    const crouchDrop = isDraw ? s * 0.23 * pozU : (isDefend ? s * 0.11 : 0);
    const jumpAmp = isCelebrate ? (pozU > 0.05 ? clamp(pozU, 0.45, 1.0) : 1.0) : 0;
    const jumpOff = isCelebrate ? Math.abs(Math.sin(t * 6.8 + p.id * 0.91)) * s * 0.24 * jumpAmp : 0;
    const breath = (!isRun && !isCelebrate && !isDraw) ? Math.sin(t * 2.8 + p.id * 1.17) * s * 0.016 : 0;

    const base = proj.project(p.x, p.y, 0);

    // 1. Patotot thin purple ground ring under captain's feet
    if (p.patotot) {
      const pulse = 0.82 + 0.18 * Math.sin(t * 6.5);
      ctx.save();
      worldCirclePath(ctx, proj, p.x, p.y, 0.46, 0.014, 26);
      ctx.strokeStyle = `rgba(167, 139, 250, ${(0.42 * pulse).toFixed(2)})`;
      ctx.lineWidth = Math.max(3.6, proj.scale * 0.115);
      ctx.stroke();

      worldCirclePath(ctx, proj, p.x, p.y, 0.46, 0.018, 26);
      ctx.strokeStyle = `rgba(124, 58, 237, ${(0.92 * pulse).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.8, proj.scale * 0.052);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Ground contact shadow
    const jumpShrink = 1 - clamp(jumpOff / (s * 0.8), 0, 0.28);
    const shW = s * (isDefend ? 0.41 : 0.34) * jumpShrink;
    const shH = s * (isDefend ? 0.19 : 0.16) * jumpShrink;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, shW, shH, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(28, 30, 32, 0.26)';
    ctx.fill();
    ctx.restore();

    // 3. Body joints (incorporating crouch, defensive stance, lunge & run lean)
    const tagLean = isTag ? clamp(fDirX, -1, 1) * s * 0.11 * pozU : (isDefend ? clamp(fDirX, -1, 1) * s * 0.065 * uzanU : 0);
    const drawLeanX = isDraw ? clamp(fDirX, -1, 1) * s * 0.13 * pozU : 0;
    const runLean = isRun ? clamp(fDirX, -1, 1) * s * 0.058 * moveAmp : 0;

    const bodyX = base.x + runLean + tagLean * 0.45 + drawLeanX * 0.35;
    const hipY = base.y - s * 0.45 + crouchDrop - runBob - jumpOff;
    const shoulderX = bodyX + tagLean * 0.72 + drawLeanX * 0.75;
    const shoulderY = hipY - s * (isDraw ? lerp(0.39, 0.32, pozU) : 0.39) - breath;
    const headX = shoulderX + tagLean * 0.24 + drawLeanX * 0.28;
    const headY = shoulderY - s * 0.23;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawArm = (sx, sy, ex, ey, withBand, drawHand = true) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = s * 0.102 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = look.skin;
      ctx.lineWidth = s * 0.088;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

      // Patotot purple armband on upper arm
      if (withBand) {
        const bx1 = lerp(sx, ex, 0.22), by1 = lerp(sy, ey, 0.22);
        const bx2 = lerp(sx, ex, 0.44), by2 = lerp(sy, ey, 0.44);
        ctx.strokeStyle = INK;
        ctx.lineWidth = s * 0.112 + outline * 1.3;
        ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
        ctx.strokeStyle = '#7C3AED';
        ctx.lineWidth = s * 0.098;
        ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
        const bmX = (bx1 + bx2) * 0.5, bmY = (by1 + by2) * 0.5;
        ctx.beginPath();
        ctx.arc(bmX, bmY, s * 0.024, 0, Math.PI * 2);
        ctx.fillStyle = '#E9D5FF';
        ctx.fill();
      }

      if (drawHand) {
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.050, 0, Math.PI * 2);
        ctx.fillStyle = look.skin;
        ctx.fill();
        ctx.lineWidth = outline * 0.85;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    };

    // 4. WORLD-PROJECTED LEGS & SNEAKERS (true 8-way stride, no foot sliding, bent knees for draw/defend)
    let footL, footR, kneeBend = 0;
    if (isDefend) {
      // Wide low lateral shuffle stance along defender's line (perpendicular to yon)
      const latSlide = Math.sin(faz) * 0.16 * clamp(speed / 1.8, 0, 1);
      const liftL = Math.max(0, Math.cos(faz)) * 0.06 * clamp(speed / 1.8, 0, 1);
      const liftR = Math.max(0, -Math.cos(faz)) * 0.06 * clamp(speed / 1.8, 0, 1);
      const sp = 0.21;
      footL = proj.project(p.x + rx * (-sp + latSlide), p.y + ry * (-sp + latSlide), liftL);
      footR = proj.project(p.x + rx * ( sp + latSlide), p.y + ry * ( sp + latSlide), liftR);
      kneeBend = 1;
    } else if (isDraw) {
      // Crouched walking/stepping stance while drawing chalk
      const st = Math.sin(faz) * 0.18 * moveAmp;
      const liftL = Math.max(0, Math.cos(faz)) * 0.04 * moveAmp;
      const liftR = Math.max(0, -Math.cos(faz)) * 0.04 * moveAmp;
      footL = proj.project(p.x - rx * 0.14 + ux * st, p.y - ry * 0.14 + uy * st, liftL);
      footR = proj.project(p.x + rx * 0.14 - ux * st, p.y + ry * 0.14 - uy * st, liftR);
      kneeBend = pozU;
    } else {
      const strideW = (isRun ? 0.31 : (isWalk ? 0.22 : 0)) * moveAmp;
      const liftW = (isRun ? 0.13 : (isWalk ? 0.065 : 0)) * moveAmp;
      const st = Math.sin(faz) * strideW;
      const liftL = (isRun || isWalk) ? Math.max(0, Math.cos(faz)) * liftW : (jumpOff / proj.scale);
      const liftR = (isRun || isWalk) ? Math.max(0, -Math.cos(faz)) * liftW : (jumpOff / proj.scale);
      const hipSp = isCelebrate ? 0.15 : 0.11;
      footL = proj.project(p.x - rx * hipSp + ux * st, p.y - ry * hipSp + uy * st, liftL);
      footR = proj.project(p.x + rx * hipSp - ux * st, p.y + ry * hipSp - uy * st, liftR);
    }

    const hipSpan = lerp(0.085, 0.035, sideAmt);
    const legs = [
      { hx: bodyX - s * hipSpan, fx: footL.x, fy: footL.y, depth: footL.depth, side: -1 },
      { hx: bodyX + s * hipSpan, fx: footR.x, fy: footR.y, depth: footR.depth, side:  1 }
    ];
    // Draw further leg first for true profile overlap
    if (legs[0].depth < legs[1].depth) legs.reverse();

    for (let i = 0; i < 2; i++) {
      const lg = legs[i];
      const midX = (lg.hx + lg.fx) * 0.5 + (kneeBend > 0.05 ? (isDefend ? lg.side * s * 0.08 : faceSign * s * 0.11 * kneeBend) : 0);
      const midY = (hipY + lg.fy) * 0.5 - (kneeBend > 0.05 ? s * 0.035 * kneeBend : 0);

      ctx.strokeStyle = INK;
      ctx.lineWidth = s * 0.128 + outline * 1.4;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      if (kneeBend > 0.05) ctx.quadraticCurveTo(midX, midY, lg.fx, lg.fy - s * 0.045);
      else ctx.lineTo(lg.fx, lg.fy - s * 0.045);
      ctx.stroke();

      ctx.strokeStyle = look.skin;
      ctx.lineWidth = s * 0.112;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      if (kneeBend > 0.05) ctx.quadraticCurveTo(midX, midY, lg.fx, lg.fy - s * 0.045);
      else ctx.lineTo(lg.fx, lg.fy - s * 0.045);
      ctx.stroke();

      // Sneaker pointing along facing direction
      const shoeShift = clamp(fDirX, -1, 1) * s * 0.055;
      ctx.beginPath();
      ctx.ellipse(lg.fx + shoeShift, lg.fy - s * 0.028, s * 0.108, s * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Team-colored shoe stripe
      ctx.beginPath();
      ctx.arc(lg.fx + shoeShift * 1.45, lg.fy - s * 0.035, s * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = pal.color;
      ctx.fill();
    }

    // 5. ARM TARGET POSITIONS FOR ALL 9 POSES
    const shHalf = lerp(0.155, 0.045, sideAmt);
    const lShoulderX = shoulderX - s * shHalf;
    const rShoulderX = shoulderX + s * shHalf;
    const armLen = s * 0.285;

    let lArmX = lShoulderX - s * lerp(0.08, 0.02, sideAmt) - swing * s * 0.18;
    let lArmY = shoulderY + armLen * 0.88 - Math.abs(swing) * s * 0.05;
    let rArmX = rShoulderX + s * lerp(0.08, 0.02, sideAmt) + swing * s * 0.18;
    let rArmY = shoulderY + armLen * 0.88 - Math.abs(swing) * s * 0.05;

    const frontIsRight = faceSign >= 0;
    let chalkTarget = null;
    let chalkOnRight = frontIsRight;

    if (isCelebrate) {
      const wave = Math.sin(t * 9.5 + p.id) * s * 0.055;
      lArmX = shoulderX - s * 0.28 - wave;
      lArmY = shoulderY - s * 0.26;
      rArmX = shoulderX + s * 0.28 + wave;
      rArmY = shoulderY - s * 0.26;
    } else if (isClap) {
      const cl = Math.abs(Math.sin(t * 10.0 + p.id * 0.7)) * s * 0.085;
      lArmX = shoulderX - s * 0.065 - cl;
      lArmY = shoulderY + s * 0.15;
      rArmX = shoulderX + s * 0.065 + cl;
      rArmY = shoulderY + s * 0.15;
    } else if (isTkm) {
      // Rock-paper-scissors: one palm held out steady, other fist bounces 3x on top then snaps open
      const fwd = faceSign * s * 0.24;
      const bounce = (tkm && !tkm.acik) ? Math.abs(Math.sin(tkm.u * Math.PI * 3)) * s * 0.14 : 0;
      const openSnap = (tkm && tkm.acik) ? faceSign * s * 0.06 : 0;
      const baseHandX = shoulderX + fwd;
      const baseHandY = shoulderY + s * 0.18;
      const actHandX = shoulderX + fwd + openSnap;
      const actHandY = shoulderY + s * 0.12 - bounce;
      if (frontIsRight) {
        lArmX = baseHandX; lArmY = baseHandY;
        rArmX = actHandX;  rArmY = actHandY;
      } else {
        rArmX = baseHandX; rArmY = baseHandY;
        lArmX = actHandX;  lArmY = actHandY;
      }
    } else if (isDraw) {
      // Chalk tip is EXACTLY 0.45 m in front of player (matching koreo.js line tip)
      const tipPt = proj.project(p.x + 0.45 * ux, p.y + 0.45 * uy, 0.02);
      const gripX = lerp(tipPt.x, shoulderX, 0.14);
      const gripY = lerp(tipPt.y, shoulderY, 0.14);
      chalkTarget = tipPt;
      chalkOnRight = tipPt.x >= shoulderX;
      if (chalkOnRight) {
        rArmX = lerp(rArmX, gripX, pozU);
        rArmY = lerp(rArmY, gripY, pozU);
        lArmX = lerp(lArmX, shoulderX - faceSign * s * 0.16, pozU);
        lArmY = lerp(lArmY, hipY - s * 0.02, pozU);
      } else {
        lArmX = lerp(lArmX, gripX, pozU);
        lArmY = lerp(lArmY, gripY, pozU);
        rArmX = lerp(rArmX, shoulderX - faceSign * s * 0.16, pozU);
        rArmY = lerp(rArmY, hipY - s * 0.02, pozU);
      }
    } else if (isDefend) {
      // Both arms spread wide along defender's line; as uzanU increases, reach toward runner along yon
      const wideL = proj.project(p.x - rx * 0.52, p.y - ry * 0.52, 0.84);
      const wideR = proj.project(p.x + rx * 0.52, p.y + ry * 0.52, 0.84);
      let dLx = wideL.x, dLy = wideL.y;
      let dRx = wideR.x, dRy = wideR.y;
      // Assign left/right consistently to shoulders
      if (dLx > dRx) {
        const tx = dLx, ty = dLy;
        dLx = dRx; dLy = dRy; dRx = tx; dRy = ty;
      }
      if (uzanU > 0.03) {
        const reachPt = proj.project(p.x + ux * (0.64 * uzanU), p.y + uy * (0.64 * uzanU), 0.86);
        const reach2 = proj.project(p.x + ux * (0.44 * uzanU) + rx * 0.24, p.y + uy * (0.44 * uzanU) + ry * 0.24, 0.86);
        if (frontIsRight) {
          dRx = lerp(dRx, reachPt.x, uzanU); dRy = lerp(dRy, reachPt.y, uzanU);
          dLx = lerp(dLx, reach2.x, uzanU * 0.55); dLy = lerp(dLy, reach2.y, uzanU * 0.55);
        } else {
          dLx = lerp(dLx, reachPt.x, uzanU); dLy = lerp(dLy, reachPt.y, uzanU);
          dRx = lerp(dRx, reach2.x, uzanU * 0.55); dRy = lerp(dRy, reach2.y, uzanU * 0.55);
        }
      }
      lArmX = dLx; lArmY = dLy;
      rArmX = dRx; rArmY = dRy;
    } else if (isTag && pozU > 0.02) {
      // Single-arm lunge touch along yon
      const reachPt = proj.project(p.x + ux * (0.76 * pozU), p.y + uy * (0.76 * pozU), 0.88);
      const balX = shoulderX - faceSign * s * 0.28 * pozU;
      const balY = shoulderY + s * 0.16;
      if (frontIsRight) {
        rArmX = lerp(rArmX, reachPt.x, pozU); rArmY = lerp(rArmY, reachPt.y, pozU);
        lArmX = lerp(lArmX, balX, pozU); lArmY = lerp(lArmY, balY, pozU);
      } else {
        lArmX = lerp(lArmX, reachPt.x, pozU); lArmY = lerp(lArmY, reachPt.y, pozU);
        rArmX = lerp(rArmX, balX, pozU); rArmY = lerp(rArmY, balY, pozU);
      }
    }

    // Decide which arm is behind torso vs in front of torso
    const backArmIsLeft = faceSign >= 0;
    const bSx = backArmIsLeft ? lShoulderX : rShoulderX;
    const bAx = backArmIsLeft ? lArmX : rArmX;
    const bAy = backArmIsLeft ? lArmY : rArmY;
    const fSx = backArmIsLeft ? rShoulderX : lShoulderX;
    const fAx = backArmIsLeft ? rArmX : lArmX;
    const fAy = backArmIsLeft ? rArmY : lArmY;

    // Draw back arm behind torso
    drawArm(bSx, shoulderY + s * 0.06, bAx, bAy, false, true);
    if (p.tebesir && ((backArmIsLeft && !chalkOnRight) || (!backArmIsLeft && chalkOnRight))) {
      drawChalkStickInHand(bAx, bAy, chalkTarget ? chalkTarget.x : bAx, chalkTarget ? chalkTarget.y : bAy, look.chalk, s, isDraw ? pozU : 0);
    }

    // 6. SHORTS & TORSO JERSEY
    const shortsW = s * lerp(0.36, 0.24, sideAmt);
    roundRectPath(ctx, bodyX - shortsW * 0.5, hipY - s * 0.06, shortsW, s * 0.145, s * 0.05);
    ctx.fillStyle = pal.shorts;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const torsoW = s * lerp(0.38, 0.25, sideAmt);
    const torsoH = Math.hypot(bodyX - shoulderX, hipY - shoulderY) + s * 0.03;
    const torsoMidX = (bodyX + shoulderX) * 0.5;
    const torsoMidY = (hipY + shoulderY) * 0.5;
    const torsoTilt = isDraw ? faceSign * 0.26 * pozU : (isTag ? faceSign * 0.20 * pozU : (isRun ? faceSign * 0.10 * moveAmp : 0));

    ctx.save();
    ctx.translate(torsoMidX, torsoMidY);
    ctx.rotate(torsoTilt);

    const jGrad = ctx.createLinearGradient(-torsoW * 0.5, 0, torsoW * 0.5, 0);
    if (backView) {
      jGrad.addColorStop(0, pal.color);
      jGrad.addColorStop(0.60, pal.dark);
      jGrad.addColorStop(1, pal.dark);
    } else {
      jGrad.addColorStop(0, pal.light);
      jGrad.addColorStop(0.48, pal.color);
      jGrad.addColorStop(1, pal.dark);
    }

    roundRectPath(ctx, -torsoW * 0.5, -torsoH * 0.5, torsoW, torsoH, s * 0.105);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (!backView && viewMode !== 'profile') {
      ctx.beginPath();
      ctx.arc(0, -torsoH * 0.5 + s * 0.02, s * 0.075, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = Math.max(1.1, s * 0.036);
      ctx.stroke();
    }

    // Crisp jersey number (1-4)
    ctx.font = `700 ${Math.max(9.5, s * 0.23)}px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numOffX = viewMode === 'profile' ? -faceSign * torsoW * 0.06 : 0;
    ctx.strokeText(numStr, numOffX, torsoH * 0.05);
    ctx.fillText(numStr, numOffX, torsoH * 0.05);
    ctx.restore();

    // 7. FRONT ARM (with Patotot purple armband & chalk stick when applicable)
    drawArm(fSx, shoulderY + s * 0.06, fAx, fAy, !!p.patotot, true);
    if (p.tebesir && ((backArmIsLeft && chalkOnRight) || (!backArmIsLeft && !chalkOnRight))) {
      drawChalkStickInHand(fAx, fAy, chalkTarget ? chalkTarget.x : fAx, chalkTarget ? chalkTarget.y : fAy, look.chalk, s, isDraw ? pozU : 0);
    }

    // 8. HEAD, 8-WAY FACE (FRONT / TRUE PROFILE / BACK), HAIR & PATOTOT BANDANA
    const hr = s * 0.195;

    // Profile nose silhouette behind outline
    if (viewMode === 'profile') {
      ctx.beginPath();
      ctx.arc(headX, headY, hr, 0, Math.PI * 2);
      ctx.fillStyle = look.skin;
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Cute side-profile nose bump
      ctx.beginPath();
      ctx.moveTo(headX + faceSign * hr * 0.88, headY - hr * 0.10);
      ctx.quadraticCurveTo(headX + faceSign * hr * 1.18, headY + hr * 0.08, headX + faceSign * hr * 0.88, headY + hr * 0.24);
      ctx.fillStyle = look.skin;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = outline * 0.9;
      ctx.stroke();

      // Single profile eye
      ctx.fillStyle = '#1E1A18';
      ctx.beginPath();
      ctx.arc(headX + faceSign * hr * 0.48, headY + hr * 0.02, Math.max(1.2, hr * 0.135), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(headX + faceSign * hr * 0.50, headY - hr * 0.02, Math.max(0.5, hr * 0.045), 0, Math.PI * 2);
      ctx.fill();

      // Single profile cheek blush
      ctx.fillStyle = 'rgba(230, 95, 85, 0.24)';
      ctx.beginPath();
      ctx.ellipse(headX + faceSign * hr * 0.36, headY + hr * 0.26, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      // Profile mouth (happy grin or friendly smile)
      if (isCelebrate || isClap) {
        ctx.beginPath();
        ctx.arc(headX + faceSign * hr * 0.68, headY + hr * 0.34, hr * 0.18, faceSign > 0 ? 0.3 : Math.PI * 0.7, faceSign > 0 ? Math.PI * 0.75 : Math.PI * 1.25);
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.0, hr * 0.11);
        ctx.stroke();
      }

      drawHair(headX, headY, hr, look.hair, look.hairStyle, 'profile', faceSign);

      // Little side ear
      ctx.fillStyle = look.skin;
      ctx.strokeStyle = INK;
      ctx.lineWidth = outline * 0.78;
      ctx.beginPath();
      ctx.arc(headX - faceSign * hr * 0.10, headY + hr * 0.12, hr * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (viewMode === 'back') {
      ctx.beginPath();
      ctx.arc(headX, headY, hr, 0, Math.PI * 2);
      ctx.fillStyle = look.skin;
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const peek = clamp(fDirX, -1, 1) * hr * 0.28;
      drawHair(headX - peek * 0.30, headY, hr, look.hair, look.hairStyle, 'back', faceSign);
      if (Math.abs(fDirX) > 0.32) {
        ctx.fillStyle = look.skin;
        ctx.beginPath();
        ctx.arc(headX + faceSign * hr * 0.72, headY + hr * 0.08, hr * 0.27, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1A18';
        ctx.beginPath();
        ctx.arc(headX + faceSign * hr * 0.76, headY + hr * 0.04, Math.max(1.0, hr * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Front / 3/4 front view
      ctx.beginPath();
      ctx.arc(headX, headY, hr, 0, Math.PI * 2);
      ctx.fillStyle = look.skin;
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const eyeOff = clamp(fDirX, -1, 1) * hr * 0.28;
      ctx.fillStyle = '#1E1A18';
      ctx.beginPath();
      ctx.arc(headX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
      ctx.moveTo(headX + eyeOff + hr * 0.24 + Math.max(1.1, hr * 0.13), headY + hr * 0.04);
      ctx.arc(headX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(230, 95, 85, 0.22)';
      ctx.beginPath();
      ctx.ellipse(headX + eyeOff - hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
      ctx.ellipse(headX + eyeOff + hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isCelebrate) {
        ctx.beginPath();
        ctx.arc(headX + eyeOff, headY + hr * 0.22, hr * 0.23, 0.12, Math.PI - 0.12);
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.15, hr * 0.13);
        ctx.stroke();
      } else if (isClap || isTkm) {
        ctx.beginPath();
        ctx.arc(headX + eyeOff, headY + hr * 0.22, hr * 0.18, 0.22, Math.PI - 0.22);
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.0, hr * 0.11);
        ctx.stroke();
      }

      drawHair(headX, headY, hr, look.hair, look.hairStyle, 'front', faceSign);
    }

    if (p.patotot) {
      drawPatototBandana(headX, headY, hr, viewMode, faceSign, t, p.id);
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 12. ROCK-PAPER-SCISSORS (tkm) HAND ICON BUBBLES ABOVE CAPTAINS 0 & 4
  // ---------------------------------------------------------------------------
  function drawHandIcon(cx, cy, r, kind, skinCol) {
    const lw = Math.max(1.2, r * 0.11);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.fillStyle = skinCol;
    ctx.lineWidth = lw;

    if (kind === 'kagit') {
      // Open flat hand with 5 clear fingers (Paper)
      // Palm
      roundRectPath(ctx, -r * 0.36, -r * 0.10, r * 0.72, r * 0.64, r * 0.20);
      ctx.fill();
      ctx.stroke();
      // 4 upright fingers
      const fx = [-0.28, -0.10, 0.09, 0.27];
      const fh = [0.54, 0.66, 0.64, 0.50];
      for (let i = 0; i < 4; i++) {
        roundRectPath(ctx, fx[i] * r - r * 0.085, -r * 0.06 - fh[i] * r, r * 0.17, fh[i] * r + r * 0.12, r * 0.08);
        ctx.fill();
        ctx.stroke();
      }
      // Thumb sticking out to side
      ctx.beginPath();
      ctx.ellipse(-r * 0.44, r * 0.16, r * 0.20, r * 0.10, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'makas') {
      // Two fingers in V (Scissors)
      roundRectPath(ctx, -r * 0.32, r * 0.02, r * 0.64, r * 0.48, r * 0.18);
      ctx.fill(); ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.translate(sgn * r * 0.12, r * 0.06);
        ctx.rotate(sgn * 0.26);
        roundRectPath(ctx, -r * 0.10, -r * 0.66, r * 0.20, r * 0.68, r * 0.09);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else {
      // Clenched Rock fist ('tas' or bouncing pre-reveal fist)
      roundRectPath(ctx, -r * 0.44, -r * 0.34, r * 0.88, r * 0.74, r * 0.26);
      ctx.fill();
      ctx.stroke();
      // Knuckle curl lines
      for (const kx of [-0.20, 0, 0.20]) {
        ctx.beginPath();
        ctx.moveTo(kx * r, -r * 0.32);
        ctx.lineTo(kx * r, -r * 0.02);
        ctx.stroke();
      }
      // Thumb tucked across front
      roundRectPath(ctx, -r * 0.36, -r * 0.04, r * 0.56, r * 0.24, r * 0.11);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTkmBubbles(proj, tkm, oyuncular, canvasW, canvasH) {
    if (!tkm || !oyuncular) return;
    const cap0 = oyuncular[0];
    const cap4 = oyuncular[4];
    if (!cap0 || !cap4) return;

    const caps = [
      { p: cap0, side: -1, hand: tkm.acik ? (tkm.eller && tkm.eller[0]) || 'kagit' : 'tas', win: tkm.acik },
      { p: cap4, side:  1, hand: tkm.acik ? (tkm.eller && tkm.eller[1]) || 'tas' : 'tas', win: false }
    ];

    const r = clamp(canvasW * 0.032, 15, 40);
    const bounce = !tkm.acik ? Math.abs(Math.sin(tkm.u * Math.PI * 3)) * r * 0.28 : 0;

    for (let i = 0; i < 2; i++) {
      const item = caps[i];
      const pal = TEAM_PALS[item.p.takim];
      const look = PLAYER_LOOKS[item.p.id % PLAYER_LOOKS.length];
      const pt = proj.project(item.p.x + item.side * 0.16, item.p.y, 3.0);
      const bx = clamp(pt.x, r + 10, canvasW - r - 10);
      const by = clamp(pt.y - bounce, r + 10, canvasH - r - 10);

      ctx.save();
      ctx.translate(bx, by);
      const sc = item.win ? 1.12 : 1.0;
      ctx.scale(sc, sc);

      // Soft shadow
      ctx.beginPath();
      ctx.arc(2, 3, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(28, 24, 20, 0.24)';
      ctx.fill();

      // Winner golden halo when revealed
      if (item.win) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
        ctx.fill();
      }

      // Speech bubble circle
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = item.win ? '#FFFBEB' : '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = Math.max(2.6, r * 0.14);
      ctx.strokeStyle = pal.color;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r + Math.max(1.2, r * 0.06), 0, Math.PI * 2);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();

      drawHandIcon(0, r * 0.04, r * 0.68, item.hand, look.skin);
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // 13. PE TEACHER (BLACK TRACKSUIT HOODIE, WALKING, WHISTLE, REFEREE SIGNALS)
  // ---------------------------------------------------------------------------
  function kapsonluOgretmen(tr) {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 30, 32, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 2, 18.5, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();

    const walkAmp = tr.walking ? 1 : 0;
    const walkSwing = Math.sin(tr.faz) * 7.5 * walkAmp;
    const walkBob = Math.abs(Math.sin(tr.faz)) * 2.4 * walkAmp;
    const breathe = Math.sin(tr.t * 2.1) * 0.9 * (1 - walkAmp);
    const hipY = -30 + breathe * 0.4 - walkBob;
    const shoulderY = -55 + breathe - walkBob;
    const headY = shoulderY - 14.4;

    const suitDark  = '#15161A';
    const suitMid   = '#212329';
    const suitHi    = '#31343D';
    const hoodFold  = '#282B33';
    const stripeCol = 'rgba(244, 245, 247, 0.78)';
    const skinBase  = '#E4BC91';
    const skinShade = '#D4A87C';
    const hairDark  = '#1E1A18';
    const hairSide  = '#2C2724';

    function drawPantLeg(hx, fx, fy) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, fy - 4); ctx.stroke();

      ctx.strokeStyle = suitDark;
      ctx.lineWidth = 6.8;
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, fy - 4); ctx.stroke();

      const sOff = hx < 0 ? -2.4 : 2.4;
      ctx.strokeStyle = stripeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(hx + sOff, hipY + 3); ctx.lineTo(fx + sOff, fy - 5); ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(fx + (tr.walking ? 1.8 : 0), fy - 1.8, 6.8, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0B9E9E';
      ctx.fillRect(fx - 3.2 + (tr.walking ? 1.8 : 0), fy - 2.7, 6.4, 1.7);
    }

    const liftL = walkAmp ? Math.max(0, Math.cos(tr.faz)) * 3.4 : 0;
    const liftR = walkAmp ? Math.max(0, -Math.cos(tr.faz)) * 3.4 : 0;
    drawPantLeg(-5.2, -6.2 - walkSwing, -liftL);
    drawPantLeg( 5.2,  6.2 + walkSwing, -liftR);

    // Hood resting behind shoulders/neck
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10.8, shoulderY - 1.5);
    ctx.quadraticCurveTo(-9.2, shoulderY - 6.6, 0, shoulderY - 6.8);
    ctx.quadraticCurveTo(9.2, shoulderY - 6.6, 10.8, shoulderY - 1.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Black hoodie torso
    const jGrad = ctx.createLinearGradient(-14, shoulderY, 14, hipY);
    jGrad.addColorStop(0, suitHi);
    jGrad.addColorStop(0.5, suitMid);
    jGrad.addColorStop(1, suitDark);
    ctx.fillStyle = jGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, -13.5, shoulderY - 3, 27, 29, 7);
    ctx.fill(); ctx.stroke();

    // Kangaroo pocket
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, -7.5, hipY - 7, 15, 7, 2.2);
    ctx.stroke();

    // Folded hoodie neckline
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8.8, shoulderY - 2.6);
    ctx.quadraticCurveTo(-5.0, shoulderY + 1.4, 0, shoulderY + 1.7);
    ctx.quadraticCurveTo(5.0, shoulderY + 1.4, 8.8, shoulderY - 2.6);
    ctx.quadraticCurveTo(4.2, shoulderY - 4.2, 0, shoulderY - 4.0);
    ctx.quadraticCurveTo(-4.2, shoulderY - 4.2, -8.8, shoulderY - 2.6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.arc(-2.8, shoulderY + 0.1, 0.65, 0, Math.PI * 2);
    ctx.moveTo(2.8 + 0.65, shoulderY + 0.1);
    ctx.arc( 2.8, shoulderY + 0.1, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // White 'Ç' emblem on chest
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 8.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ç', 6.8, shoulderY + 8.6);

    // Arm targets based on walking / referee signals / whistling / clapping
    let lArmX = -17.5 + walkSwing * 0.85, lArmY = -36 + breathe - walkBob + tr.wave * 2.8;
    let rArmX =  17.5 - walkSwing * 0.85, rArmY = -36 + breathe - walkBob - tr.wave * 2.4;
    let armsInFront = false;

    if (tr.isaret === 'gecersiz') {
      // Referee "No count / invalid" X-cross arms in front of chest!
      const crossWave = Math.sin(tr.t * 8.0) * 2.2;
      lArmX =  10.5 + crossWave;
      lArmY = shoulderY + 13.5 - crossWave * 0.4;
      rArmX = -10.5 - crossWave;
      rArmY = shoulderY + 13.5 - crossWave * 0.4;
      armsInFront = true;
    } else if (tr.isaret === 'degis') {
      // Referee "Swap roles" rotating / pointing both arms to sides
      const rot = tr.t * 7.8;
      lArmX = -22 + Math.cos(rot) * 5.2;
      lArmY = shoulderY + 2 + Math.sin(rot) * 5.2;
      rArmX =  22 - Math.cos(rot) * 5.2;
      rArmY = shoulderY + 2 - Math.sin(rot) * 5.2;
    } else if (tr.whistling) {
      rArmX = 5.5;
      rArmY = headY + 4.8;
      lArmX = tr.isFinale ? -22 : -20;
      lArmY = tr.isFinale ? -68 + breathe : -58 + breathe;
    } else if (tr.clapping) {
      const cl = Math.abs(Math.sin(tr.t * 10.0)) * 5.2;
      lArmX = -3.8 - cl;
      lArmY = shoulderY + 11.5 + breathe;
      rArmX =  3.8 + cl;
      rArmY = shoulderY + 11.5 + breathe;
      armsInFront = true;
    }

    function drawTeacherArm(sx, sy, hx, hy) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();

      ctx.strokeStyle = suitMid;
      ctx.lineWidth = 5.8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();

      ctx.fillStyle = skinBase;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(hx, hy, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    if (!armsInFront) {
      drawTeacherArm(-12, shoulderY + 1, lArmX, lArmY);
    }

    // Neck
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, -3.6, shoulderY - 5.6, 7.2, 6.4, 2.2);
    ctx.fill(); ctx.stroke();

    // Ears
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(-9.0, headY + 0.9, 1.9, 2.7, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse( 9.0, headY + 0.9, 1.9, 2.7,  0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    function traceHeadPath() {
      ctx.beginPath();
      ctx.moveTo(0, headY - 10.4);
      ctx.bezierCurveTo(6.2, headY - 10.4, 9.2, headY - 6.8, 9.1, headY - 0.8);
      ctx.bezierCurveTo(9.0, headY + 4.4, 6.8, headY + 8.6, 3.2, headY + 10.2);
      ctx.quadraticCurveTo(0, headY + 11.3, -3.2, headY + 10.2);
      ctx.bezierCurveTo(-6.8, headY + 8.6, -9.0, headY + 4.4, -9.1, headY - 0.8);
      ctx.bezierCurveTo(-9.2, headY - 6.8, -6.2, headY - 10.4, 0, headY - 10.4);
      ctx.closePath();
    }

    traceHeadPath();
    ctx.fillStyle = skinBase;
    ctx.fill();

    // Light stubble & sideburns
    ctx.save();
    traceHeadPath();
    ctx.clip();
    ctx.fillStyle = 'rgba(46, 36, 30, 0.13)';
    ctx.beginPath();
    ctx.moveTo(-9.4, headY + 5.6);
    ctx.quadraticCurveTo(-5.6, headY + 8.1, 0, headY + 8.4);
    ctx.quadraticCurveTo(5.6, headY + 8.1, 9.4, headY + 5.6);
    ctx.lineTo(9.4, headY + 12.2);
    ctx.lineTo(-9.4, headY + 12.2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hairSide;
    ctx.beginPath();
    ctx.moveTo(-9.3, headY - 6.8); ctx.lineTo(-7.9, headY - 5.2);
    ctx.lineTo(-8.5, headY - 0.3); ctx.lineTo(-9.3, headY + 0.1);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(9.3, headY - 6.8); ctx.lineTo(7.9, headY - 5.2);
    ctx.lineTo(8.5, headY - 0.3); ctx.lineTo(9.3, headY + 0.1);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    traceHeadPath();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Short dark hair swept up & back
    ctx.fillStyle = hairDark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.35;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-8.9, headY - 1.2);
    ctx.bezierCurveTo(-9.2, headY - 4.4, -9.2, headY - 8.0, -8.1, headY - 10.8);
    ctx.bezierCurveTo(-6.8, headY - 13.9, -2.6, headY - 15.6, 2.2, headY - 15.2);
    ctx.quadraticCurveTo(4.9, headY - 14.9, 6.5, headY - 13.5);
    ctx.quadraticCurveTo(5.4, headY - 13.2, 4.9, headY - 13.0);
    ctx.quadraticCurveTo(7.5, headY - 12.7, 8.7, headY - 9.7);
    ctx.bezierCurveTo(9.3, headY - 7.0, 9.2, headY - 3.8, 8.9, headY - 1.2);
    ctx.quadraticCurveTo(8.3, headY - 4.4, 7.1, headY - 6.0);
    ctx.bezierCurveTo(4.2, headY - 7.1, -1.6, headY - 8.0, -6.9, headY - 6.1);
    ctx.quadraticCurveTo(-8.3, headY - 4.5, -8.9, headY - 1.2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    const lookX = tr.lookDir * 2.3;

    // Eyebrows
    ctx.strokeStyle = '#1B1614';
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lookX - 4.9, headY - 2.65); ctx.lineTo(lookX - 1.35, headY - 2.8);
    ctx.moveTo(lookX + 1.35, headY - 2.8); ctx.lineTo(lookX + 4.9, headY - 2.65);
    ctx.stroke();

    function drawAlmondEye(ex, ey, smiling) {
      ctx.fillStyle = '#1A1517';
      ctx.beginPath();
      ctx.moveTo(ex - 1.75, ey + 0.15);
      ctx.quadraticCurveTo(ex, ey - 1.68, ex + 1.75, ey + 0.15);
      ctx.quadraticCurveTo(ex, ey + (smiling ? 1.22 : 1.38), ex - 1.75, ey + 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath();
      ctx.arc(ex - 0.5 + tr.lookDir * 0.22, ey - 0.38, 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    drawAlmondEye(lookX - 3.1, headY + 0.15, !tr.whistling && tr.isaret !== 'gecersiz');
    drawAlmondEye(lookX + 3.1, headY + 0.15, !tr.whistling && tr.isaret !== 'gecersiz');

    const mx = lookX * 0.52;
    if (tr.whistling) {
      ctx.fillStyle = '#4A2B2A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(lookX * 0.35, headY + 4.9, 1.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (tr.isaret === 'gecersiz') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mx - 3.4, headY + 5.2);
      ctx.lineTo(mx + 3.4, headY + 5.2);
      ctx.stroke();
    } else {
      function traceSmilePath() {
        ctx.beginPath();
        ctx.moveTo(mx - 4.3, headY + 4.0);
        ctx.quadraticCurveTo(mx, headY + 4.7, mx + 4.3, headY + 4.0);
        ctx.quadraticCurveTo(mx, headY + 8.45, mx - 4.3, headY + 4.0);
        ctx.closePath();
      }
      traceSmilePath();
      ctx.fillStyle = '#9C4246';
      ctx.fill();
      ctx.save();
      traceSmilePath();
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(mx, headY + 4.15, 4.6, 2.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      traceSmilePath();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.15;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Lanyard & silver metallic whistle
    const whX = tr.whistling ? 2.4 : 0;
    const whY = tr.whistling ? headY + 5.2 : shoulderY + 13.5;

    ctx.strokeStyle = '#3B4252';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4.4, shoulderY - 1.5);
    ctx.lineTo(whX, whY - 2);
    ctx.lineTo(4.4, shoulderY - 1.5);
    ctx.stroke();

    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(whX + 1.2, whY, 3.6, 2.4, tr.whistling ? -0.15 : 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (armsInFront) {
      drawTeacherArm(-12, shoulderY + 1, lArmX, lArmY);
    }
    drawTeacherArm(12, shoulderY + 1, rArmX, rArmY);

    // Comic whistle sound waves
    if (tr.whistling) {
      const pulse = tr.whistleU >= 0 ? (tr.whistleU * 2.2) % 1 : (tr.t * 3.4) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(217, 119, 6, ${(0.90 - pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      const ox = whX + 5.2;
      const oy = whY;
      for (let k = 0; k < 3; k++) {
        const rr = 6 + k * 5.0 + pulse * 4.0;
        ctx.beginPath();
        ctx.arc(ox, oy, rr, -0.62, 0.62);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawTeacher(proj, o, isFinale, t) {
    if (!o) return;
    const b = proj.project(o.x, o.y, 0);
    const k = proj.scale * 1.18 * 1.51 / 80;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(k, k);
    kapsonluOgretmen({
      t,
      walking: !!o.yuruyor,
      faz: o.faz || 0,
      wave: Math.sin(t * 1.4) * 0.5,
      whistling: !!o.duduk,
      whistleU: typeof o.dudukU === 'number' ? o.dudukU : -1,
      isaret: o.isaret || null,
      clapping: !!o.alkis,
      isFinale,
      lookDir: o.yuruyor ? 0.65 : 0
    });
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 14. TAG SPARKS (kivilcim), COMIC BADGE (rozet) & CONFETTI
  // ---------------------------------------------------------------------------
  // Ebeleme anında savunmacının ayağı: çizgide (yeşil halka) ya da çizgi dışında (kırmızı halka + çizgiye uzanan ok)
  function drawAyakIsareti(proj, ayak) {
    if (!ayak || ayak.alfa <= 0.01) return;
    const s = proj.scale;
    const renk = ayak.gecerli ? '#4ADE80' : '#F43F5E';
    const c = proj.project(ayak.x, ayak.y, 0);
    ctx.save();
    ctx.globalAlpha = ayak.alfa;
    ctx.lineCap = 'round';
    const a = proj.project(ayak.cizgiX, ayak.y - 0.95, 0);
    const b = proj.project(ayak.cizgiX, ayak.y + 0.95, 0);
    ctx.strokeStyle = renk;
    ctx.lineWidth = Math.max(4, s * 0.15);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, s * 0.46, s * 0.30, 0, 0, Math.PI * 2);
    ctx.fillStyle = ayak.gecerli ? 'rgba(74, 222, 128, 0.28)' : 'rgba(244, 63, 94, 0.28)';
    ctx.fill();
    ctx.lineWidth = Math.max(2.4, s * 0.075);
    ctx.stroke();
    ctx.restore();
  }

  function drawSparks(proj, kivilcim) {
    if (!kivilcim || kivilcim.length === 0) return;
    const s = proj.scale * 1.14;

    for (let i = 0; i < kivilcim.length; i++) {
      const sp = kivilcim[i];
      const pt = proj.project(sp.x, sp.y, sp.z != null ? sp.z : 0.85);
      const u = clamp(sp.u, 0, 1);
      const alpha = 1 - easeInOutQuad(u);
      if (alpha <= 0.01) continue;

      const rad = s * (0.16 + easeOutCubic(u) * 0.32);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      if (sp.gecerli === false) {
        // Invalid tag: gray-red ring + crisp red/gray X cross
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.92, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(229, 231, 235, 0.72)';
        ctx.fill();
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(2.0, (1 - u * 0.4) * 3.4);
        ctx.stroke();

        const cr = rad * 0.48;
        ctx.lineCap = 'round';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(4.4, rad * 0.34);
        ctx.beginPath();
        ctx.moveTo(-cr, -cr); ctx.lineTo(cr, cr);
        ctx.moveTo(cr, -cr); ctx.lineTo(-cr, cr);
        ctx.stroke();

        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = Math.max(2.6, rad * 0.22);
        ctx.beginPath();
        ctx.moveTo(-cr, -cr); ctx.lineTo(cr, cr);
        ctx.moveTo(cr, -cr); ctx.lineTo(-cr, cr);
        ctx.stroke();
      } else {
        // Valid tag: bright golden-orange comic impact burst
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.90, 0, Math.PI * 2);
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = Math.max(1.6, (1 - u) * 3.8);
        ctx.stroke();

        const spikes = 8;
        ctx.beginPath();
        for (let k = 0; k < spikes * 2; k++) {
          const a = (k / (spikes * 2)) * Math.PI * 2 + 0.2;
          const rr = k % 2 === 0 ? rad : rad * 0.42;
          const x = Math.cos(a) * rr;
          const y = Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = '#FEF08A';
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawComicBadge(proj, rz, text, canvasW, canvasH) {
    if (!rz || rz.alfa <= 0.01 || !text) return;

    const attachedToPlayer = typeof rz.oyuncu === 'number' && rz.oyuncu >= 0;
    const rawPt = attachedToPlayer
      ? proj.project(rz.x, rz.y, rz.z != null ? rz.z : 1.85)
      : { x: canvasW * 0.46, y: canvasH * 0.085 };

    const palettes = {
      gold:   { bg: '#FEF08A', fg: '#713F12', border: INK, redCross: false, star: false },
      teal:   { bg: '#CCFBF1', fg: '#0F5156', border: INK, redCross: false, star: false },
      orange: { bg: '#FFEDD5', fg: '#9A3412', border: INK, redCross: false, star: false },
      purple: { bg: '#EDE9FE', fg: '#5B21B6', border: INK, redCross: false, star: false },
      red:    { bg: '#FEE2E2', fg: '#B91C1C', border: INK, redCross: true,  star: false },
      win:    { bg: '#FEF08A', fg: '#9A3412', border: INK, redCross: false, star: true  }
    };
    const pal = palettes[rz.stil] || palettes.gold;

    let fontSize = Math.round(clamp(canvasW * 0.028, 14, 42));
    ctx.save();
    ctx.font = `700 ${fontSize}px ${FONT}`;
    let tw = ctx.measureText(text).width;
    let padX = fontSize * 0.72;
    let iconW = (pal.redCross || pal.star) ? fontSize * 1.10 : 0;
    const maxBW = canvasW - 24;
    if (tw + iconW + padX * 2 > maxBW) {
      const shrink = maxBW / (tw + iconW + padX * 2);
      fontSize = Math.max(12, Math.floor(fontSize * shrink));
      ctx.font = `700 ${fontSize}px ${FONT}`;
      tw = ctx.measureText(text).width;
      padX = fontSize * 0.60;
      iconW = (pal.redCross || pal.star) ? fontSize * 1.05 : 0;
    }
    const padY = fontSize * 0.36;
    const bw = tw + iconW + padX * 2;
    const bh = fontSize + padY * 2;

    const bx = clamp(rawPt.x, bw * 0.5 + 12, canvasW - bw * 0.5 - 12);
    const by = attachedToPlayer
      ? clamp(rawPt.y - bh * 0.5 - 14, bh * 0.5 + 10, canvasH - bh * 0.5 - 16)
      : clamp(rawPt.y, bh * 0.5 + 10, canvasH - bh * 0.5 - 16);
    const sc = rz.olcek != null ? rz.olcek : 1;

    ctx.globalAlpha = clamp(rz.alfa, 0, 1);
    ctx.translate(bx, by);
    ctx.scale(sc, sc);

    // Drop shadow
    ctx.fillStyle = 'rgba(28, 24, 20, 0.26)';
    roundRectPath(ctx, -bw * 0.5 + 3.5, -bh * 0.5 + 4, bw, bh, 11);
    ctx.fill();

    // Main comic pill
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    // Speech pointer tail toward player's head when attached to a player
    if (attachedToPlayer) {
      const tailX = clamp((rawPt.x - bx) / sc, -bw * 0.34, bw * 0.34);
      ctx.beginPath();
      ctx.moveTo(tailX - 6.5, bh * 0.5 - 1);
      ctx.lineTo(tailX, bh * 0.5 + 9);
      ctx.lineTo(tailX + 6.5, bh * 0.5 - 1);
      ctx.closePath();
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tailX - 6.5, bh * 0.5);
      ctx.lineTo(tailX, bh * 0.5 + 9);
      ctx.lineTo(tailX + 6.5, bh * 0.5);
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2.3;
      ctx.stroke();
    }

    if (pal.redCross) {
      const r = fontSize * 0.40;
      const ix = -bw * 0.5 + padX + r;
      ctx.beginPath();
      ctx.arc(ix, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const cr = r * 0.46;
      ctx.beginPath();
      ctx.moveTo(ix - cr, -cr); ctx.lineTo(ix + cr, cr);
      ctx.moveTo(ix + cr, -cr); ctx.lineTo(ix - cr, cr);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.0, fontSize * 0.13);
      ctx.lineCap = 'round';
      ctx.stroke();
    } else if (pal.star) {
      const r = fontSize * 0.42;
      const ix = -bw * 0.5 + padX + r;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const ang = -Math.PI * 0.5 + (k * Math.PI) / 5;
        const rr = k % 2 === 0 ? r : r * 0.46;
        const sx = ix + Math.cos(ang) * rr;
        const sy = Math.sin(ang) * rr;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, iconW * 0.5, 1);
    ctx.restore();
  }

  function drawConfetti(proj, state) {
    const u = state.konfetiU;
    if (u == null || u < 0 || u > 1) return;

    const scaleRatio = proj.scale / 54.0;
    const dt = u * 3.1;
    const alpha = clamp(1 - u * 1.04, 0, 1) * clamp(u * 14, 0, 1);
    if (alpha <= 0.02) return;

    const origA = proj.project(-2.4, 0.4, 1.85);
    const origB = proj.project(0.8, 0.8, 1.85);

    const colors = ['#0B9E9E', '#33C0C0', '#FACC15', '#FEF08A', '#FF6A2B', '#9B1D42', '#A855F7', '#FFFFFF'];

    ctx.save();
    for (let i = 0; i < 48; i++) {
      const origin = i < 26 ? origA : origB;
      const seed = i * 2.39996;
      const angle = -Math.PI * 0.5 + Math.sin(seed * 3.1) * 1.35;
      const speed = (68 + (i % 7) * 24) * scaleRatio;
      const gravity = 82 * scaleRatio;
      const px = origin.x + Math.cos(angle) * speed * dt;
      const py = origin.y + Math.sin(angle) * speed * dt + 0.5 * gravity * dt * dt;
      const cw = 8.6 * scaleRatio;
      const ch = 4.8 * scaleRatio;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(seed + dt * (4 + (i % 5)));
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 15. MAIN FRAME RENDERER (SINGLE PatinteroKoreo.durum(t) CALL PER FRAME)
  // ---------------------------------------------------------------------------
  function renderFrame(t) {
    if (!ensureCanvas()) return null;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const z = kameraZ(t);
    const proj = createProjector(w, h, z);
    // Arka plan en yakın kamera çözünürlüğünde önbelleklenir, yaklaşınca bulanmaz
    ensureStaticCache(createProjector(w, h), w, h, Math.round(targetW * ZMAX), Math.round(targetH * ZMAX), dpr * ZMAX);

    // 1. Blit cached static outdoor schoolyard background
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(staticCanvas, targetW * KFX * (1 - z), targetH * KFY * (1 - z), targetW * z, targetH * z);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Single choreography state query per frame
    const state = PatinteroKoreo.durum(t);

    // 2. Wall-mounted chalkboard scoreboard (with score pop from PatinteroKoreo.SAYI)
    drawChalkboard(proj, state.skor, state.t);

    // 3. Soft court highlights under chalk lines + chalk lines + directional highlight arrows
    drawVurgularUnder(proj, state.vurgular, state.t);
    drawChalkLines(proj, state.cizgiler, state.t);
    drawVurgularArrowsOver(proj, state.vurgular, state.t);
    drawAyakIsareti(proj, state.ayak);

    // 4. Depth-sorted 3D entities (largest depth = furthest away, drawn first)
    const drawables = [];

    // Front gate pillar & low left curb so kids entering through gate walk behind it naturally
    drawables.push({
      depth: proj.depthOf(YARD_X_L, GATE_Y_FRONT),
      draw: () => drawFrontGateAssembly(proj)
    });

    // PE Teacher
    if (state.ogretmen) {
      const isFinale = state.kazanan >= 0 || state.ruleIdx >= 8;
      drawables.push({
        depth: proj.depthOf(state.ogretmen.x, state.ogretmen.y),
        draw: () => drawTeacher(proj, state.ogretmen, isFinale, state.t)
      });
    }

    // 8 Players (feet clearly drawn ON TOP of chalk lines, properly depth-sorted)
    if (state.oyuncular) {
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        drawables.push({
          depth: proj.depthOf(p.x, p.y),
          draw: () => drawChild(proj, p, state.tkm, state.t)
        });
      }
    }

    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 5. Overlays above characters: sparks, RPS bubbles, confetti & single active comic badge
    drawSparks(proj, state.kivilcim);
    drawTkmBubbles(proj, state.tkm, state.oyuncular, w, h);
    drawConfetti(proj, state);

    const rz = state.rozet;
    if (!window.VIDEO_KAPLAMA && rz && rz.alfa > 0.01) {
      const rozetText = getRozetText(rz.anahtar);
      if (rozetText) {
        drawComicBadge(proj, rz, rozetText, w, h);
      }
    }

    return {
      ruleIdx: state.ruleIdx,
      statusText: getStatusText(state.ruleIdx),
      skor: state.skor,
      kosanTakim: state.kosanTakim
    };
  }

  return {
    DURATION: PatinteroKoreo.DURATION,
    RULES: PatinteroKoreo.RULES,
    rate: PatinteroKoreo.rate,
    render: renderFrame
  };
})();
