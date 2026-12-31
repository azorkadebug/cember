// Tavuk-Tilki-Engerek sahnesi: izometrik 2.5D tam saha spor salonu.
// Yalnız çizim yapar; tüm konum, esir, skor, rozet ve zamanlama TavukKoreo.durum(t) çağrısından gelir.
window.TavukSahne = (() => {
  'use strict';

  const COURT_X = 9.6;
  const COURT_Y = 4.6;
  const APRON_X = 10.45;
  const APRON_Y_BACK = -6.05;
  const APRON_Y_FRONT = 5.30;

  const DEFAULT_KAMPLAR = [
    { x: -7.7, y: -2.6, r: 1.45 }, // 0 TİLKİ
    { x:  7.7, y: -2.6, r: 1.45 }, // 1 TAVUK
    { x:  0.0, y:  3.0, r: 1.45 }  // 2 ENGEREK
  ];

  // ---------------------------------------------------------------------------
  // 1. PURE MATH UTILITIES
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

  // ---------------------------------------------------------------------------
  // 2. ISOMETRIC 2.5D PROJECTION (same angle as sibling scene; court ~93% width)
  // ---------------------------------------------------------------------------
  const YAW = 9.5 * Math.PI / 180;
  const PITCH = 41 * Math.PI / 180;
  const COS_Y = Math.cos(YAW);
  const SIN_Y = Math.sin(YAW);
  const SIN_P = Math.sin(PITCH);
  const COS_P = Math.cos(PITCH);

  function createProjector(w, h) {
    const scale = Math.min(w / 22.05, h / 12.68);
    const ox = w * 0.502;
    const oy = h * 0.568;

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
  // 3. PALETTES & CHARACTER APPEARANCE (3 Teams x 5 Players = 15)
  // ---------------------------------------------------------------------------
  // 0 TİLKİ turuncu · 1 TAVUK bordo · 2 ENGEREK turkuaz
  const TEAM_PALS = [
    {
      color: '#E8751A', light: '#F79A4B', dark: '#A94F0C',
      shorts: '#36271C', campFill: 'rgba(247, 154, 75, 0.24)',
      sparkFill: '#FFEDD5', signBg: '#FFF5E8'
    },
    {
      color: '#9B1D42', light: '#C63861', dark: '#6E112D',
      shorts: '#2E2330', campFill: 'rgba(198, 56, 97, 0.20)',
      sparkFill: '#FCE7F3', signBg: '#FDF2F6'
    },
    {
      color: '#0B9E9E', light: '#33C0C0', dark: '#076F6F',
      shorts: '#1E3438', campFill: 'rgba(51, 192, 192, 0.22)',
      sparkFill: '#CCFBF1', signBg: '#ECFEFF'
    }
  ];

  // 15 distinct kids (mixed boys & girls, diverse skin tones & hair styles)
  const PLAYER_LOOKS = [
    // Team 0 (Tilki)
    { skin: '#F4C5A2', hair: '#2B211C', hairStyle: 'spiky' },
    { skin: '#D49A72', hair: '#1E1A18', hairStyle: 'buns'  },
    { skin: '#F8D4BA', hair: '#6A4024', hairStyle: 'crop'  },
    { skin: '#B57B56', hair: '#241B19', hairStyle: 'bob'   },
    { skin: '#ECC09B', hair: '#4A3121', hairStyle: 'side'  },
    // Team 1 (Tavuk)
    { skin: '#F5CCB0', hair: '#533522', hairStyle: 'puffs' },
    { skin: '#C88D68', hair: '#1D1816', hairStyle: 'buzz'  },
    { skin: '#E6B48C', hair: '#2B211C', hairStyle: 'wavy'  },
    { skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'side'  },
    { skin: '#F8D4BA', hair: '#7D5132', hairStyle: 'bob'   },
    // Team 2 (Engerek)
    { skin: '#D49A72', hair: '#241B19', hairStyle: 'buns'  },
    { skin: '#F4C5A2', hair: '#3B281E', hairStyle: 'spiky' },
    { skin: '#B57B56', hair: '#1E1A18', hairStyle: 'puffs' },
    { skin: '#E9BA96', hair: '#4A3121', hairStyle: 'crop'  },
    { skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'wavy'  }
  ];

  // ---------------------------------------------------------------------------
  // 4. CANVAS PRIMITIVES
  // ---------------------------------------------------------------------------
  let canvas = null;
  let ctx = null;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('stage');
      if (canvas) ctx = canvas.getContext('2d');
    }
    return canvas && ctx;
  }

  function poly(proj, pts, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = proj.project(pts[i][0], pts[i][1], pts[i][2] || 0);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function worldLine(proj, x1, y1, z1, x2, y2, z2, stroke, width = 1.5, dash = null) {
    const a = proj.project(x1, y1, z1);
    const b = proj.project(x2, y2, z2);
    ctx.save();
    ctx.beginPath();
    if (dash) ctx.setLineDash(dash);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function worldCirclePath(proj, cx, cy, r, z, steps) {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const p = proj.project(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }

  function worldArc(proj, cx, cy, r, a0, a1, steps, stroke, width, fill = null, dash = null) {
    ctx.save();
    ctx.beginPath();
    if (dash) ctx.setLineDash(dash);
    for (let i = 0; i <= steps; i++) {
      const a = lerp(a0, a1, i / steps);
      const p = proj.project(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 5. CAMPS, CONES, CYCLE ARROWS (dongu) & FLOOR CHASE ARROWS (oklar)
  // ---------------------------------------------------------------------------
  function drawCampFloor(proj, kamp, pal, pulseAlpha, isWinner, t) {
    const s = proj.scale;
    const steps = 36;
    const cx = kamp.x;
    const cy = kamp.y;
    const r = kamp.r;

    ctx.save();

    // 1. Winner radial glow
    if (isWinner) {
      const wave = 0.5 + 0.5 * Math.sin(t * 6.0);
      ctx.save();
      ctx.globalAlpha = 0.28 + wave * 0.22;
      worldCirclePath(proj, cx, cy, r * (1.24 + wave * 0.10), 0, steps);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.globalAlpha = 0.78 + wave * 0.20;
      worldCirclePath(proj, cx, cy, r * (1.13 + wave * 0.08), 0.01, steps);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(2.6, s * 0.088);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Vurgu pulse glow
    if (pulseAlpha > 0.01) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 8.0);
      ctx.save();
      ctx.globalAlpha = pulseAlpha * (0.28 + pulse * 0.22);
      worldCirclePath(proj, cx, cy, r * (1.18 + pulse * 0.12), 0, steps);
      ctx.fillStyle = pal.light;
      ctx.fill();
      ctx.globalAlpha = pulseAlpha * (0.68 + pulse * 0.28);
      worldCirclePath(proj, cx, cy, r * (1.09 + pulse * 0.10), 0.01, steps);
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = Math.max(2.6, s * 0.088);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Soft light-tinted filled interior
    worldCirclePath(proj, cx, cy, r, 0, steps);
    ctx.fillStyle = pal.campFill;
    ctx.fill();

    // Soft bright inner highlight wash
    worldCirclePath(proj, cx, cy, r * 0.88, 0, steps);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fill();

    // 4. Crisp shadow rim & thick team-colored border
    worldCirclePath(proj, cx + 0.03, cy + 0.03, r, 0, steps);
    ctx.strokeStyle = 'rgba(38, 28, 18, 0.20)';
    ctx.lineWidth = Math.max(4.4, s * 0.135);
    ctx.stroke();

    worldCirclePath(proj, cx, cy, r, 0.01, steps);
    ctx.strokeStyle = pal.color;
    ctx.lineWidth = Math.max(3.6, s * 0.112);
    ctx.stroke();

    // Subtle inner light accent line
    worldCirclePath(proj, cx, cy, r * 0.96, 0.012, steps);
    ctx.strokeStyle = pulseAlpha > 0.01 ? '#FFFFFF' : pal.light;
    ctx.globalAlpha = pulseAlpha > 0.01 ? clamp(0.55 + pulseAlpha * 0.45, 0, 1) : 0.65;
    ctx.lineWidth = Math.max(1.1, s * 0.034);
    ctx.stroke();

    ctx.restore();
  }

  function drawCone(proj, x, y, pal) {
    const s = proj.scale;
    const base = proj.project(x, y, 0);
    const tip = proj.project(x, y, 0.25);
    const bw = Math.max(4.0, s * 0.125);
    const bh = Math.max(2.2, s * 0.068);
    const outline = Math.max(0.95, s * 0.025);

    ctx.save();
    // Contact shadow
    ctx.beginPath();
    ctx.ellipse(base.x + bw * 0.14, base.y + bh * 0.20, bw * 1.12, bh * 1.05, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 18, 0.22)';
    ctx.fill();

    // Cone base plate
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, bw, bh, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.dark;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Tapered cone body
    const topW = bw * 0.22;
    ctx.beginPath();
    ctx.moveTo(base.x - bw * 0.72, base.y - bh * 0.15);
    ctx.lineTo(tip.x - topW, tip.y);
    ctx.lineTo(tip.x + topW, tip.y);
    ctx.lineTo(base.x + bw * 0.72, base.y - bh * 0.15);
    ctx.closePath();

    const grad = ctx.createLinearGradient(base.x - bw, base.y, base.x + bw, base.y);
    grad.addColorStop(0, pal.light);
    grad.addColorStop(0.55, pal.color);
    grad.addColorStop(1, pal.dark);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // White reflective stripe across cone middle
    const m1 = 0.42;
    const m2 = 0.62;
    const lx1 = lerp(base.x - bw * 0.72, tip.x - topW, m1);
    const rx1 = lerp(base.x + bw * 0.72, tip.x + topW, m1);
    const y1 = lerp(base.y - bh * 0.15, tip.y, m1);
    const lx2 = lerp(base.x - bw * 0.72, tip.x - topW, m2);
    const rx2 = lerp(base.x + bw * 0.72, tip.x + topW, m2);
    const y2 = lerp(base.y - bh * 0.15, tip.y, m2);

    ctx.beginPath();
    ctx.moveTo(lx1, y1);
    ctx.lineTo(rx1, y1);
    ctx.lineTo(rx2, y2);
    ctx.lineTo(lx2, y2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();

    ctx.restore();
  }

  // Three large curved floor arrows: Tilki -> Tavuk -> Engerek -> Tilki
  function drawCycleArrows(proj, kamplar, dongu, t) {
    if (!dongu || dongu <= 0.01 || !kamplar || kamplar.length < 3) return;
    const s = proj.scale;
    const alpha = clamp(dongu, 0, 1);

    // Centroid of the three camps to orient outward curve bow cleanly
    const centX = (kamplar[0].x + kamplar[1].x + kamplar[2].x) / 3;
    const centY = (kamplar[0].y + kamplar[1].y + kamplar[2].y) / 3;

    const shaftW = Math.max(5.5, s * 0.175);
    const borderW = shaftW + Math.max(2.6, s * 0.075);

    for (let k = 0; k < 3; k++) {
      const a = kamplar[k];
      const b = kamplar[(k + 1) % 3];
      const pal = TEAM_PALS[k];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.0) continue;

      const midX = (a.x + b.x) * 0.5;
      const midY = (a.y + b.y) * 0.5;

      // Unit normal pointing outward from triangle centroid
      let nx = -dy / dist;
      let ny = dx / dist;
      if (nx * (midX - centX) + ny * (midY - centY) < 0) {
        nx = -nx;
        ny = -ny;
      }

      // Gentle outward bow keeping arrows strictly inside court boundaries
      const bow = k === 0 ? 1.12 : 1.25;
      const ctrlX = midX + nx * bow;
      const ctrlY = midY + ny * bow;

      const evalQ = (u) => {
        const omt = 1 - u;
        return {
          x: omt * omt * a.x + 2 * omt * u * ctrlX + u * u * b.x,
          y: omt * omt * a.y + 2 * omt * u * ctrlY + u * u * b.y
        };
      };
      const evalT = (u) => {
        const tx = 2 * (1 - u) * (ctrlX - a.x) + 2 * u * (b.x - ctrlX);
        const ty = 2 * (1 - u) * (ctrlY - a.y) + 2 * u * (b.y - ctrlY);
        const tl = Math.hypot(tx, ty) || 1;
        return { x: tx / tl, y: ty / tl };
      };

      const u0 = clamp((a.r + 0.42) / dist, 0.10, 0.30);
      const uTip = clamp(1 - (b.r + 0.36) / dist, 0.70, 0.90);
      const uShaftEnd = clamp(uTip - 0.56 / dist, u0 + 0.08, uTip - 0.03);

      const steps = 26;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = lerp(u0, uShaftEnd, i / steps);
        const wp = evalQ(u);
        pts.push(proj.project(wp.x, wp.y, 0.025));
      }

      const tipW = evalQ(uTip);
      const tipTan = evalT(uTip);
      const headLen = 0.88;
      const headHalfW = 0.50;
      const hbX = tipW.x - tipTan.x * headLen;
      const hbY = tipW.y - tipTan.y * headLen;
      const px = -tipTan.y * headHalfW;
      const py = tipTan.x * headHalfW;

      ctx.save();
      ctx.globalAlpha = alpha * 0.90;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft floor contact shadow
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x + 1.5, pts[i].y + 2.5);
        else ctx.lineTo(pts[i].x + 1.5, pts[i].y + 2.5);
      }
      ctx.strokeStyle = 'rgba(38, 28, 18, 0.18)';
      ctx.lineWidth = borderW;
      ctx.stroke();

      // Crisp light backing stroke so arrow pops on warm parquet
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.84)';
      ctx.lineWidth = borderW;
      ctx.stroke();

      // Hunter-colored thick curved shaft
      ctx.strokeStyle = pal.color;
      ctx.lineWidth = shaftW;
      ctx.stroke();

      // Subtle flowing light highlight dashes along shaft
      ctx.save();
      ctx.setLineDash([Math.max(7, s * 0.22), Math.max(11, s * 0.34)]);
      ctx.lineDashOffset = -t * s * 0.95;
      ctx.strokeStyle = pal.light;
      ctx.globalAlpha = alpha * 0.65;
      ctx.lineWidth = Math.max(2.0, shaftW * 0.34);
      ctx.stroke();
      ctx.restore();

      // Bold flat world-space arrowhead
      poly(proj, [
        [tipW.x, tipW.y, 0.028],
        [hbX + px, hbY + py, 0.028],
        [tipW.x - tipTan.x * (headLen * 0.72), tipW.y - tipTan.y * (headLen * 0.72), 0.028],
        [hbX - px, hbY - py, 0.028]
      ], pal.color, 'rgba(255, 252, 245, 0.88)', Math.max(1.8, s * 0.045));

      ctx.restore();
    }
  }

  function drawFloorArrows(proj, oklar, t) {
    if (!oklar || oklar.length === 0) return;
    const s = proj.scale;
    const lw = Math.max(2.4, s * 0.072);

    for (let i = 0; i < oklar.length; i++) {
      const ok = oklar[i];
      if (!ok || ok.alfa <= 0.01) continue;
      const dx = ok.x2 - ok.x1;
      const dy = ok.y2 - ok.y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.15) continue;

      const ux = dx / dist;
      const uy = dy / dist;
      const headLen = Math.min(0.52, dist * 0.32);
      const headW = 0.28;
      const shaftX2 = ok.x2 - ux * (headLen * 0.75);
      const shaftY2 = ok.y2 - uy * (headLen * 0.75);

      const pal = TEAM_PALS[ok.takim] || TEAM_PALS[0];
      const a = proj.project(ok.x1, ok.y1, 0.03);
      const b = proj.project(shaftX2, shaftY2, 0.03);

      ctx.save();
      ctx.globalAlpha = clamp(ok.alfa, 0, 1) * 0.92;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.setLineDash([Math.max(6, s * 0.18), Math.max(4.5, s * 0.13)]);
      ctx.lineDashOffset = -t * s * 0.55;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.65)';
      ctx.lineWidth = lw + 2.2;
      ctx.stroke();

      ctx.strokeStyle = pal.color;
      ctx.lineWidth = lw;
      ctx.stroke();

      ctx.setLineDash([]);
      const bx = ok.x2 - ux * headLen;
      const by = ok.y2 - uy * headLen;
      const px = -uy * headW;
      const py = ux * headW;
      poly(proj, [
        [ok.x2, ok.y2, 0.03],
        [bx + px, by + py, 0.03],
        [bx - px, by - py, 0.03]
      ], pal.color, pal.dark, Math.max(1.1, s * 0.025));

      ctx.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // 6. GYM ENVIRONMENT & BASKETBALL HOOPS
  // ---------------------------------------------------------------------------
  function drawGymEnvironment(proj, state, kamplar) {
    const s = proj.scale;

    // 1. Cutaway 3D Floor Slab Bevel
    const slabThick = 0.45;
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [-APRON_X, APRON_Y_FRONT, 0],
      [-APRON_X, APRON_Y_FRONT, -slabThick], [-APRON_X, APRON_Y_BACK, -slabThick]
    ], '#B5A58E');
    poly(proj, [
      [-APRON_X, APRON_Y_FRONT, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, -slabThick], [-APRON_X, APRON_Y_FRONT, -slabThick]
    ], '#9C8C75');

    // 2. Outer Gym Apron Floor
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_FRONT, 0], [-APRON_X, APRON_Y_FRONT, 0]
    ], '#D6C8B2', '#BEAE94', 1.2);

    // 3. Back Gym Wall (Y = APRON_Y_BACK)
    const wallH = 3.05;
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_BACK, wallH], [-APRON_X, APRON_Y_BACK, wallH]
    ], '#F5EFE3', '#D6CCBA', 1);
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_BACK, 1.05], [-APRON_X, APRON_Y_BACK, 1.05]
    ], '#E8DEC9');
    // Turquoise-gold-orange wall stripes
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_BACK, 1.22], [-APRON_X, APRON_Y_BACK, 1.22]], '#2C7A7B');
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_BACK, 1.35], [-APRON_X, APRON_Y_BACK, 1.35]], '#E6A12E');
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_BACK, 1.46], [-APRON_X, APRON_Y_BACK, 1.46]], '#D9532F');

    // Clerestory windows on back wall
    for (let wx = -9.1; wx <= 7.4; wx += 4.5) {
      poly(proj, [
        [wx, APRON_Y_BACK + 0.02, 1.88], [wx + 3.0, APRON_Y_BACK + 0.02, 1.88],
        [wx + 3.0, APRON_Y_BACK + 0.02, 2.72], [wx, APRON_Y_BACK + 0.02, 2.72]
      ], '#D6ECFA', '#B8B0A0', 1.1);
      worldLine(proj, wx + 1.5, APRON_Y_BACK + 0.02, 1.88, wx + 1.5, APRON_Y_BACK + 0.02, 2.72, '#C8C0B0', 1);
    }

    // Back-right wall along X = +APRON_X
    poly(proj, [
      [APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, wallH], [APRON_X, APRON_Y_BACK, wallH]
    ], '#EBE3D3', '#CFC4B0', 1);
    poly(proj, [
      [APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, 1.05], [APRON_X, APRON_Y_BACK, 1.05]
    ], '#DFD4BF');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_FRONT, 1.05], [APRON_X, APRON_Y_FRONT, 1.22], [APRON_X, APRON_Y_BACK, 1.22]], '#246667');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_FRONT, 1.22], [APRON_X, APRON_Y_FRONT, 1.35], [APRON_X, APRON_Y_BACK, 1.35]], '#CE8E22');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_FRONT, 1.35], [APRON_X, APRON_Y_FRONT, 1.46], [APRON_X, APRON_Y_BACK, 1.46]], '#C14424');

    // Padded safety mat on right wall behind basket
    poly(proj, [
      [APRON_X - 0.04, -1.9, 0], [APRON_X - 0.04, 1.9, 0],
      [APRON_X - 0.04, 1.9, 1.85], [APRON_X - 0.04, -1.9, 1.85]
    ], '#2B4C7E', '#1F3961', 1.1);
    for (let my = -1.0; my <= 1.0; my += 0.66) {
      worldLine(proj, APRON_X - 0.05, my, 0, APRON_X - 0.05, my, 1.85, 'rgba(255,255,255,0.18)', 1);
    }

    // Wooden gym bench tucked against back-left wall
    poly(proj, [[-10.20, -5.98, 0.36], [-7.40, -5.98, 0.36], [-7.40, -5.62, 0.36], [-10.20, -5.62, 0.36]], '#C68B4B', '#8E5F2D', 1);
    poly(proj, [[-10.20, -5.62, 0.36], [-7.40, -5.62, 0.36], [-7.40, -5.62, 0.25], [-10.20, -5.62, 0.25]], '#9F6A33');
    for (const bx of [-9.80, -8.80, -7.80]) {
      worldLine(proj, bx, -5.68, 0, bx, -5.68, 0.26, '#5C4328', 2.0);
    }

    // Wall corner seam
    worldLine(proj, APRON_X, APRON_Y_BACK, 0, APRON_X, APRON_Y_BACK, wallH, '#C6BAA4', 1.3);

    // 4. Main Hardwood Parquet Court [-COURT_X, COURT_X] x [-COURT_Y, COURT_Y]
    ctx.save();
    ctx.beginPath();
    const c0 = proj.project(-COURT_X, -COURT_Y, 0);
    const c1 = proj.project(COURT_X, -COURT_Y, 0);
    const c2 = proj.project(COURT_X, COURT_Y, 0);
    const c3 = proj.project(-COURT_X, COURT_Y, 0);
    ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y);
    ctx.closePath();

    const floorGrad = ctx.createLinearGradient(c0.x, c0.y, c2.x, c2.y);
    floorGrad.addColorStop(0, '#ECC78B');
    floorGrad.addColorStop(0.5, '#E4B974');
    floorGrad.addColorStop(1, '#D9A95F');
    ctx.fillStyle = floorGrad;
    ctx.fill();
    ctx.clip();

    // Subtle alternating wood parquet strips along X
    const stripH = (COURT_Y * 2) / 12;
    for (let i = 0; i < 12; i++) {
      const yA = -COURT_Y + i * stripH;
      const yB = yA + stripH;
      const shade = i % 3 === 0 ? 'rgba(255, 242, 212, 0.14)' : i % 3 === 1 ? 'rgba(148, 92, 32, 0.06)' : 'rgba(180, 118, 45, 0.03)';
      poly(proj, [[-COURT_X, yA, 0], [COURT_X, yA, 0], [COURT_X, yB, 0], [-COURT_X, yB, 0]], shade);
      worldLine(proj, -COURT_X, yA, 0, COURT_X, yA, 0, 'rgba(130, 82, 30, 0.11)', 0.75);
    }

    // Diagonal daylight sheen from clerestory windows
    poly(proj, [[-7.0, -COURT_Y, 0], [-2.6, -COURT_Y, 0], [1.6, COURT_Y, 0], [-2.8, COURT_Y, 0]], 'rgba(255, 250, 232, 0.10)');
    poly(proj, [[2.4, -COURT_Y, 0], [6.6, -COURT_Y, 0], [9.6, COURT_Y, 0], [5.8, COURT_Y, 0]], 'rgba(255, 250, 232, 0.09)');
    ctx.restore();

    // 5. Crisp White Outer Court Boundary Rectangle (x ±9.6, y ±4.6)
    const lw = Math.max(1.8, s * 0.058);
    poly(proj, [
      [-COURT_X, -COURT_Y, 0], [COURT_X, -COURT_Y, 0],
      [COURT_X, COURT_Y, 0], [-COURT_X, COURT_Y, 0]
    ], null, '#FFFFFF', lw * 1.35);

    // 6. Three Team Camps on the Floor
    const v = state.vurgu;
    for (let i = 0; i < kamplar.length; i++) {
      const kp = kamplar[i];
      const pal = TEAM_PALS[i] || TEAM_PALS[0];
      const pulse = (v && v.takim === i && v.alfa > 0.01) ? v.alfa : 0;
      const isWinner = state.kazanan === i;
      drawCampFloor(proj, kp, pal, pulse, isWinner, state.t);
    }

    // 7. Big Curved Cycle Arrows (dongu > 0) & Short Dashed Chase Arrows (oklar)
    drawCycleArrows(proj, kamplar, state.dongu, state.t);
    drawFloorArrows(proj, state.oklar, state.t);
  }

  function drawHoop(proj, side) {
    const s = proj.scale;
    const basePostX = side * (COURT_X + 0.62);
    const boardX = side * (COURT_X + 0.12);
    const rimX = side * (COURT_X - 0.24);

    ctx.save();
    worldArc(proj, rimX, 0, 0.38, 0, Math.PI * 2, 16, null, 0, 'rgba(35, 28, 22, 0.10)');

    poly(proj, [
      [basePostX - 0.22, -0.32, 0], [basePostX + 0.22, -0.32, 0],
      [basePostX + 0.22,  0.32, 0], [basePostX - 0.22,  0.32, 0]
    ], '#2A4365', '#1A2D47', 1.0);
    worldLine(proj, basePostX, 0, 0.1, basePostX, 0, 2.75, '#334155', Math.max(2.6, s * 0.10));
    worldLine(proj, basePostX, 0, 2.75, boardX, 0, 2.68, '#475569', Math.max(2.1, s * 0.085));
    worldLine(proj, basePostX, 0, 2.20, boardX, 0, 2.45, '#64748B', Math.max(1.3, s * 0.055));

    poly(proj, [
      [boardX, -0.74, 2.28], [boardX, 0.74, 2.28],
      [boardX,  0.74, 3.12], [boardX, -0.74, 3.12]
    ], side < 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.82)', '#334155', 1.6);

    poly(proj, [
      [boardX - side * 0.02, -0.24, 2.40], [boardX - side * 0.02, 0.24, 2.40],
      [boardX - side * 0.02,  0.24, 2.76], [boardX - side * 0.02, -0.24, 2.76]
    ], null, '#E0483E', 1.3);

    const rimR = 0.21;
    const netBottomR = 0.13;
    for (let i = 0; i < 7; i++) {
      const a0 = (i / 7) * Math.PI * 2;
      const a1 = ((i + 0.5) / 7) * Math.PI * 2;
      worldLine(
        proj,
        rimX + Math.cos(a0) * rimR, Math.sin(a0) * rimR, 2.40,
        rimX + Math.cos(a1) * netBottomR, Math.sin(a1) * netBottomR, 2.02,
        'rgba(255,255,255,0.78)', 0.95
      );
    }

    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const p = proj.project(rimX + Math.cos(a) * rimR, Math.sin(a) * rimR, 2.40);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = Math.max(1.8, s * 0.070);
    ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 7. CAMP SIGNPOSTS (ANIMAL FACES + SCORE PILL) & SMALL WINNER TROPHY
  // ---------------------------------------------------------------------------
  function getSignpostPos(kamp) {
    if (kamp.y < 0) {
      return {
        x: kamp.x + (kamp.x < 0 ? -1.15 : 1.15),
        y: Math.min(kamp.y - kamp.r - 0.65, -COURT_Y - 0.15)
      };
    }
    return {
      x: kamp.x + kamp.r + 0.55,
      y: COURT_Y + 0.75,
      z: 0.62 // ön kampın tabelası alçak: sahadaki oyuncuları örtmesin
    };
  }

  function drawAnimalFace(cx, cy, r, takim) {
    const ink = '#261E1A';
    const lw = Math.max(1.1, r * 0.075);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (takim === 0) {
      // 0 TİLKİ: cute orange fox face with pointy ears & cream cheeks
      // Ears
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * r * 0.58, -r * 0.14);
        ctx.lineTo(sgn * r * 0.56, -r * 0.78);
        ctx.lineTo(sgn * r * 0.12, -r * 0.44);
        ctx.closePath();
        ctx.fillStyle = '#E8751A';
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(sgn * r * 0.50, -r * 0.25);
        ctx.lineTo(sgn * r * 0.48, -r * 0.62);
        ctx.lineTo(sgn * r * 0.22, -r * 0.42);
        ctx.closePath();
        ctx.fillStyle = '#FFF3DB';
        ctx.fill();
      }

      // Main fox head diamond-heart
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.46, r * 0.66, r * 0.10);
      ctx.quadraticCurveTo(r * 0.48, r * 0.56, 0, r * 0.64);
      ctx.quadraticCurveTo(-r * 0.48, r * 0.56, -r * 0.66, r * 0.10);
      ctx.quadraticCurveTo(-r * 0.72, -r * 0.46, 0, -r * 0.52);
      ctx.closePath();
      ctx.fillStyle = '#E8751A';
      ctx.fill();

      // Cream lower cheeks
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FFF4DF';
      ctx.beginPath();
      ctx.ellipse(-r * 0.44, r * 0.40, r * 0.46, r * 0.36, 0.25, 0, Math.PI * 2);
      ctx.ellipse(r * 0.44, r * 0.40, r * 0.46, r * 0.36, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Re-stroke head outline
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.46, r * 0.66, r * 0.10);
      ctx.quadraticCurveTo(r * 0.48, r * 0.56, 0, r * 0.64);
      ctx.quadraticCurveTo(-r * 0.48, r * 0.56, -r * 0.66, r * 0.10);
      ctx.quadraticCurveTo(-r * 0.72, -r * 0.46, 0, -r * 0.52);
      ctx.closePath();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();

      // Friendly dark eyes with shine
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(sgn * r * 0.24, r * 0.04, r * 0.105, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sgn * r * 0.24 - r * 0.03, r * 0.01, r * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cute dark button nose
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.44, r * 0.14, r * 0.10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (takim === 1) {
      // 1 TAVUK: cute plump white chicken face with red comb & golden beak
      // Scalloped red comb on top
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.54, r * 0.20, Math.PI * 0.75, Math.PI * 2.05);
      ctx.arc(0, -r * 0.64, r * 0.22, Math.PI * 0.95, Math.PI * 2.05);
      ctx.arc(r * 0.24, -r * 0.52, r * 0.18, Math.PI * 0.90, Math.PI * 2.20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plump cream-white chicken head
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.58, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();

      // Cute rosy cheeks
      ctx.fillStyle = 'rgba(235, 110, 125, 0.30)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, r * 0.22, r * 0.13, r * 0.08, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.36, r * 0.22, r * 0.13, r * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();

      // Red wattle under beak
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(-r * 0.08, r * 0.45, r * 0.085, r * 0.11, 0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.08, r * 0.45, r * 0.085, r * 0.11, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw * 0.8;
      ctx.stroke();

      // Friendly dark eyes
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(sgn * r * 0.24, -r * 0.02, r * 0.105, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sgn * r * 0.24 - r * 0.03, -r * 0.05, r * 0.036, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden triangle beak
      ctx.beginPath();
      ctx.moveTo(-r * 0.20, r * 0.14);
      ctx.lineTo(r * 0.20, r * 0.14);
      ctx.lineTo(0, r * 0.44);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();
    } else {
      // 2 ENGEREK: cute friendly turquoise viper face with big slit eyes & tiny forked tongue
      // Tiny red forked tongue peeking at bottom
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = Math.max(1.4, r * 0.10);
      ctx.beginPath();
      ctx.moveTo(0, r * 0.44);
      ctx.lineTo(0, r * 0.68);
      ctx.moveTo(0, r * 0.64);
      ctx.lineTo(-r * 0.12, r * 0.78);
      ctx.moveTo(0, r * 0.64);
      ctx.lineTo(r * 0.12, r * 0.78);
      ctx.stroke();

      // Tapered rounded viper head
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.bezierCurveTo(r * 0.62, -r * 0.54, r * 0.70, r * 0.02, r * 0.44, r * 0.36);
      ctx.quadraticCurveTo(r * 0.22, r * 0.56, 0, r * 0.56);
      ctx.quadraticCurveTo(-r * 0.22, r * 0.56, -r * 0.44, r * 0.36);
      ctx.bezierCurveTo(-r * 0.70, r * 0.02, -r * 0.62, -r * 0.54, 0, -r * 0.56);
      ctx.closePath();
      const sGrad = ctx.createLinearGradient(0, -r * 0.56, 0, r * 0.56);
      sGrad.addColorStop(0, '#33C0C0');
      sGrad.addColorStop(0.55, '#0B9E9E');
      sGrad.addColorStop(1, '#076F6F');
      ctx.fillStyle = sGrad;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();

      // Subtle forehead diamond mark
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.42);
      ctx.lineTo(r * 0.11, -r * 0.26);
      ctx.lineTo(0, -r * 0.10);
      ctx.lineTo(-r * 0.11, -r * 0.26);
      ctx.closePath();
      ctx.fill();

      // Big expressive pale-yellow eyes with dark slit pupils
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = '#FEF9C3';
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.ellipse(sgn * r * 0.27, -r * 0.02, r * 0.17, r * 0.20, sgn * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(sgn * r * 0.27, -r * 0.02, r * 0.052, r * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sgn * r * 0.27 - r * 0.04, -r * 0.08, r * 0.036, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cute tiny nostrils
      ctx.fillStyle = '#054E4E';
      ctx.beginPath();
      ctx.arc(-r * 0.11, r * 0.30, r * 0.04, 0, Math.PI * 2);
      ctx.arc(r * 0.11, r * 0.30, r * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSmallTrophy(cx, cy, u, t) {
    const bob = Math.sin(t * 4.8) * u * 0.14;
    const outline = Math.max(1.1, u * 0.09);

    ctx.save();
    ctx.translate(cx, cy + bob);

    // Warm golden halo
    const glow = ctx.createRadialGradient(0, -u * 0.30, u * 0.08, 0, -u * 0.30, u * 1.35);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.88)');
    glow.addColorStop(0.55, 'rgba(250, 204, 21, 0.28)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -u * 0.30, u * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Base pedestal
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = outline;
    ctx.beginPath();
    ctx.roundRect(-u * 0.44, u * 0.22, u * 0.88, u * 0.23, u * 0.07);
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.roundRect(-u * 0.12, -u * 0.02, u * 0.24, u * 0.26, u * 0.05);
    ctx.fill();
    ctx.stroke();

    // Handles
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = Math.max(1.5, u * 0.14);
    ctx.beginPath();
    ctx.arc(-u * 0.46, -u * 0.54, u * 0.24, Math.PI * 0.45, Math.PI * 1.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(u * 0.46, -u * 0.54, u * 0.24, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();

    // Cup bowl
    const cupGrad = ctx.createLinearGradient(-u * 0.5, -u, u * 0.5, 0);
    cupGrad.addColorStop(0, '#FEF08A');
    cupGrad.addColorStop(0.45, '#FACC15');
    cupGrad.addColorStop(1, '#CA8A04');

    ctx.beginPath();
    ctx.moveTo(-u * 0.50, -u * 0.88);
    ctx.lineTo(u * 0.50, -u * 0.88);
    ctx.quadraticCurveTo(u * 0.46, -u * 0.06, 0, -u * 0.02);
    ctx.quadraticCurveTo(-u * 0.46, -u * 0.06, -u * 0.50, -u * 0.88);
    ctx.closePath();
    ctx.fillStyle = cupGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Rim highlight
    ctx.beginPath();
    ctx.ellipse(0, -u * 0.88, u * 0.50, u * 0.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF9C3';
    ctx.fill();
    ctx.stroke();

    // Gleam star
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 7.2);
    ctx.beginPath();
    ctx.arc(-u * 0.17, -u * 0.54, u * 0.10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCampSignpost(proj, kamp, takim, scoreVal, boost, isWinner, t, canvasW, canvasH) {
    const pal = TEAM_PALS[takim] || TEAM_PALS[0];
    const s = proj.scale;
    const pos = getSignpostPos(kamp);
    const base = proj.project(pos.x, pos.y, 0);
    const headRaw = proj.project(pos.x, pos.y, pos.z || 1.48);

    const signR = clamp(canvasW * 0.024, 15, 34);
    const fontSize = Math.round(clamp(canvasW * 0.021, 12, 32));
    const pillH = Math.max(17, fontSize * 1.24);
    const pillW = Math.max(signR * 1.32, fontSize * 2.15);

    const sx = clamp(headRaw.x, signR + 8, canvasW - signR - 8);
    const sy = clamp(headRaw.y, signR + 8, canvasH - signR - pillH - 8);

    ctx.save();

    // 1. Short pole base stand & post
    const standRx = Math.max(6, s * 0.22);
    const standRy = Math.max(3.2, s * 0.105);
    ctx.beginPath();
    ctx.ellipse(base.x + 1.5, base.y + 1.5, standRx * 1.15, standRy * 1.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 18, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(base.x, base.y, standRx, standRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.dark;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Pole shaft
    const poleW = Math.max(3.0, s * 0.085);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y - standRy * 0.3);
    ctx.lineTo(sx, sy + signR * 0.55);
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = poleW + 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = poleW;
    ctx.stroke();

    // 2. Round animal signboard
    ctx.beginPath();
    ctx.arc(sx + 2.2, sy + 2.8, signR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(31, 26, 22, 0.24)';
    ctx.fill();

    // Outer team-colored frame
    ctx.beginPath();
    ctx.arc(sx, sy, signR, 0, Math.PI * 2);
    ctx.fillStyle = pal.signBg;
    ctx.fill();
    ctx.lineWidth = Math.max(3.2, signR * 0.15);
    ctx.strokeStyle = isWinner ? '#FACC15' : pal.color;
    ctx.stroke();

    // Crisp dark ink outer contour
    ctx.beginPath();
    ctx.arc(sx, sy, signR + Math.max(1.5, signR * 0.075), 0, Math.PI * 2);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Large cute animal face inside sign
    drawAnimalFace(sx, sy, signR * 0.84, takim);

    // 3. Score pill right below the round sign (pops slightly on spark)
    const pillY = sy + signR + pillH * 0.38;
    const sc = 1 + boost * 0.26;

    ctx.save();
    ctx.translate(sx, pillY);
    ctx.scale(sc, sc);

    if (boost > 0.02) {
      ctx.beginPath();
      ctx.roundRect(-pillW * 0.5 - 3, -pillH * 0.5 - 3, pillW + 6, pillH + 6, (pillH + 6) * 0.5);
      ctx.strokeStyle = pal.light;
      ctx.globalAlpha = boost * 0.82;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Pill shadow
    ctx.beginPath();
    ctx.roundRect(-pillW * 0.5 + 1.5, -pillH * 0.5 + 2.2, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = 'rgba(31, 26, 22, 0.26)';
    ctx.fill();

    // Pill fill
    const pGrad = ctx.createLinearGradient(0, -pillH * 0.5, 0, pillH * 0.5);
    pGrad.addColorStop(0, pal.light);
    pGrad.addColorStop(0.5, pal.color);
    pGrad.addColorStop(1, pal.dark);

    ctx.beginPath();
    ctx.roundRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.lineWidth = isWinner ? 2.4 : 1.9;
    ctx.strokeStyle = isWinner ? '#FACC15' : '#261E1A';
    ctx.stroke();

    // Crisp white numeral
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(24, 18, 15, 0.45)';
    ctx.lineWidth = 2.0;
    const txt = String(scoreVal);
    ctx.strokeText(txt, 0, 0.6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, 0, 0.6);
    ctx.restore();

    // 4. Small winner trophy right beside the winning signpost
    if (isWinner) {
      const sideSign = sx > canvasW * 0.72 ? -1 : 1;
      const trophyU = Math.max(12, signR * 0.66);
      const tx = clamp(sx + sideSign * (signR + trophyU * 0.92), trophyU + 8, canvasW - trophyU - 8);
      const ty = clamp(sy + signR * 0.16, trophyU + 10, canvasH - trophyU - 10);
      drawSmallTrophy(tx, ty, trophyU, t);
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 8. HERO PROP: TAIL RIBBON (kuyruk & cekilen)
  // ---------------------------------------------------------------------------
  function drawRibbonShape(ax, ay, cx, cy, tx, ty, w0, wM, w1, pal, alpha = 1) {
    const dx1 = cx - ax;
    const dy1 = cy - ay;
    const l1 = Math.hypot(dx1, dy1) || 1;
    const nx1 = -dy1 / l1;
    const ny1 = dx1 / l1;

    const dx2 = tx - cx;
    const dy2 = ty - cy;
    const l2 = Math.hypot(dx2, dy2) || 1;
    const nx2 = -dy2 / l2;
    const ny2 = dx2 / l2;

    const nmx = (nx1 + nx2) * 0.5;
    const nmy = (ny1 + ny2) * 0.5;
    const nml = Math.hypot(nmx, nmy) || 1;
    const nxm = nmx / nml;
    const nym = nmy / nml;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    const grad = ctx.createLinearGradient(ax, ay, tx, ty);
    grad.addColorStop(0, pal.color);
    grad.addColorStop(0.32, pal.light);
    grad.addColorStop(1, pal.light);

    ctx.beginPath();
    ctx.moveTo(ax + nx1 * w0, ay + ny1 * w0);
    ctx.quadraticCurveTo(cx + nxm * wM, cy + nym * wM, tx + nx2 * w1, ty + ny2 * w1);
    ctx.lineTo(tx - nx2 * w1, ty - ny2 * w1);
    ctx.quadraticCurveTo(cx - nxm * wM, cy - nym * wM, ax - nx1 * w0, ay - ny1 * w0);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = Math.max(1.15, w1 * 0.24);
    ctx.strokeStyle = '#261E1A';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Subtle fabric center sheen line
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(0.9, w0 * 0.42);
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  function drawPlayerTail(bodyX, hipY, s, p, pal, fDirX, fTowardCam, backView, speed, t) {
    const kuyruk = p.kuyruk;
    if (kuyruk == null || kuyruk <= 0.02) return;

    const kAmt = clamp(kuyruk, 0, 1);
    const poz = p.poz || 'dur';
    const isMovingFast = poz === 'kos' || poz === 'uzan' || poz === 'elhavada';
    const runFactor = isMovingFast
      ? clamp(speed > 0.12 ? speed / 2.2 : 0.86, 0.45, 1.12)
      : (poz === 'yuru' ? 0.36 : 0);

    // ~0.55 m hero cloth ribbon
    const tailLen = s * 0.48 * kAmt;
    const faz = p.faz || 0;

    // Back direction of waist on screen; when front-facing straight on, curve out past hip so tip shows
    let backX = -fDirX;
    const sideBias = (p.id % 2 === 0 ? 1 : -1);
    if (!backView && Math.abs(backX) < 0.46) {
      const need = 1 - Math.abs(backX) / 0.46;
      const dir = Math.abs(backX) > 0.08 ? Math.sign(backX) : sideBias;
      backX = lerp(backX, dir * 0.82, need);
    } else if (backView && Math.abs(backX) < 0.25) {
      backX = lerp(backX, sideBias * 0.32, 0.55);
    }

    const ax = bodyX + (backView ? 0 : backX * s * 0.11);
    const ay = hipY + s * 0.01;

    const idleSway = Math.sin(t * 3.1 + p.id * 1.37) * s * 0.042;
    const runFlutter = Math.sin(faz * 1.5 + t * 6.0 + p.id) * s * 0.075 * runFactor;

    // Rest: hangs downward (curving slightly out to side when front-facing); Run: streams backward
    const restDx = backX * tailLen * (backView ? 0.24 : 0.66) + idleSway;
    const restDy = tailLen * (backView ? 0.94 : 0.72);

    const runDirX = Math.abs(backX) > 0.20 ? Math.sign(backX) : sideBias;
    const runDx = runDirX * tailLen * 0.96;
    const runDy = tailLen * 0.12 + runFlutter;

    const dx = lerp(restDx, runDx, clamp(runFactor, 0, 1));
    const dy = lerp(restDy, runDy, clamp(runFactor, 0, 1));

    const tx = ax + dx;
    const ty = ay + dy;
    const cx = ax + dx * 0.52 + (runFactor > 0.3 ? 0 : backX * s * 0.04);
    const cy = ay + dy * 0.46 - runFlutter * 0.65 + (runFactor > 0.3 ? -s * 0.045 : s * 0.03);

    const w0 = s * 0.034;
    const wM = s * 0.056;
    const w1 = s * 0.092;

    drawRibbonShape(ax, ay, cx, cy, tx, ty, w0, wM, w1, pal, clamp(kAmt * 1.2, 0, 1));

    // Small waist knot/tuck when viewed from behind
    if (backView) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, ay, s * 0.042, 0, Math.PI * 2);
      ctx.fillStyle = pal.color;
      ctx.fill();
      ctx.lineWidth = Math.max(1.0, s * 0.028);
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPulledTail(proj, c, t) {
    if (!c || c.alfa <= 0.01) return;
    const s = proj.scale * 1.18;
    const pal = TEAM_PALS[c.takim] || TEAM_PALS[0];
    const pt = proj.project(c.x, c.y, c.z != null ? c.z : 1.18);
    const alpha = clamp(c.alfa, 0, 1);

    const len = s * 0.48;
    const phase = t * 14.5 + (c.oyuncu || 0) * 1.9;
    const wave1 = Math.sin(phase) * s * 0.12;
    const wave2 = Math.cos(phase * 1.3) * s * 0.14;

    const ax = pt.x;
    const ay = pt.y;
    const cx = ax + wave1 * 0.75 + s * 0.08;
    const cy = ay + len * 0.48;
    const tx = ax + wave2 + s * 0.14;
    const ty = ay + len * 0.94;

    drawRibbonShape(ax, ay, cx, cy, tx, ty, s * 0.036, s * 0.060, s * 0.096, pal, alpha);

    // Bright highlight gleam at grip point
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.arc(ax, ay, s * 0.052, 0, Math.PI * 2);
    ctx.fillStyle = pal.light;
    ctx.fill();
    ctx.lineWidth = Math.max(1.1, s * 0.03);
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 9. CHARACTERS: HAIR, ANIMAL HEADBANDS, CHILDREN & TEACHER
  // ---------------------------------------------------------------------------
  function drawHair(hx, hy, hr, color, style, backView = false) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.0, hr * 0.15);

    if (backView) {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.02, hr * 1.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (style === 'puffs') {
        ctx.beginPath();
        ctx.arc(hx - hr * 0.78, hy - hr * 0.68, hr * 0.43, 0, Math.PI * 2);
        ctx.arc(hx + hr * 0.78, hy - hr * 0.68, hr * 0.43, 0, Math.PI * 2);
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

    if (style === 'spiky') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx - hr * 0.75, hy - hr * 1.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'puffs') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.18, hr * 1.05, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.78, hy - hr * 0.72, hr * 0.45, 0, Math.PI * 2);
      ctx.arc(hx + hr * 0.78, hy - hr * 0.72, hr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'buns') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.72, hy - hr * 0.85, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.72, hy - hr * 0.85, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.10, hr * 1.06, Math.PI * 0.75, Math.PI * 2.25);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'wavy') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.06, Math.PI * 0.82, Math.PI * 2.18);
      ctx.quadraticCurveTo(hx + hr * 0.50, hy - hr * 0.52, hx, hy - hr * 0.36);
      ctx.quadraticCurveTo(hx - hr * 0.50, hy - hr * 0.52, hx - hr * 0.90, hy + hr * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'side') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.04, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.55, hx - hr * 1.02, hy - hr * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cute team headband ornaments perched on top of head (faces stay completely open)
  function drawHeadband(hx, hy, hr, takim, backView, fDirX) {
    const ink = '#261E1A';
    const lw = Math.max(0.95, hr * 0.12);
    const pal = TEAM_PALS[takim] || TEAM_PALS[0];

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (takim === 0) {
      // 0 TİLKİ: slim orange headband + two pointy orange fox ears (cream inner)
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.08, hr * 1.02, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = ink;
      ctx.lineWidth = hr * 0.28 + lw;
      ctx.stroke();
      ctx.strokeStyle = pal.color;
      ctx.lineWidth = hr * 0.22;
      ctx.stroke();

      for (const sgn of [-1, 1]) {
        const bx1 = hx + sgn * hr * 0.28;
        const bx2 = hx + sgn * hr * 0.88;
        const by1 = hy - hr * 0.94;
        const by2 = hy - hr * 0.60;
        const tipX = hx + sgn * hr * 0.82;
        const tipY = hy - hr * 1.56;

        ctx.beginPath();
        ctx.moveTo(bx1, by1);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(bx2, by2);
        ctx.closePath();
        ctx.fillStyle = backView ? pal.dark : pal.color;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.stroke();

        if (!backView) {
          ctx.beginPath();
          ctx.moveTo(lerp(bx1, tipX, 0.24), lerp(by1, tipY, 0.24));
          ctx.lineTo(lerp(bx1, tipX, 0.80) * 0.5 + lerp(bx2, tipX, 0.80) * 0.5, lerp(by1, tipY, 0.78));
          ctx.lineTo(lerp(bx2, tipX, 0.26), lerp(by2, tipY, 0.26));
          ctx.closePath();
          ctx.fillStyle = '#FFF3DB';
          ctx.fill();
        }
      }
    } else if (takim === 1) {
      // 1 TAVUK: burgundy headband + cute bright red scalloped comb on top
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.08, hr * 1.02, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = ink;
      ctx.lineWidth = hr * 0.26 + lw;
      ctx.stroke();
      ctx.strokeStyle = pal.color;
      ctx.lineWidth = hr * 0.20;
      ctx.stroke();

      const shift = clamp(fDirX, -1, 1) * hr * 0.14;
      const cx = hx + shift;
      const cy = hy - hr * 0.96;

      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(cx - hr * 0.52, cy + hr * 0.06);
      ctx.quadraticCurveTo(cx - hr * 0.56, cy - hr * 0.44, cx - hr * 0.22, cy - hr * 0.34);
      ctx.quadraticCurveTo(cx - hr * 0.12, cy - hr * 0.74, cx + hr * 0.10, cy - hr * 0.42);
      ctx.quadraticCurveTo(cx + hr * 0.44, cy - hr * 0.62, cx + hr * 0.48, cy - hr * 0.14);
      ctx.quadraticCurveTo(cx + hr * 0.56, cy + hr * 0.04, cx + hr * 0.38, cy + hr * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny highlight on middle lobe
      ctx.fillStyle = 'rgba(254, 202, 202, 0.55)';
      ctx.beginPath();
      ctx.arc(cx - hr * 0.02, cy - hr * 0.40, hr * 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 2 ENGEREK: turquoise headband + two cute little snake eyes on the front of the band
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.10, hr * 1.03, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = ink;
      ctx.lineWidth = hr * 0.36 + lw;
      ctx.stroke();
      ctx.strokeStyle = pal.color;
      ctx.lineWidth = hr * 0.30;
      ctx.stroke();

      // Lighter turquoise band highlight
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.04, Math.PI * 1.22, Math.PI * 1.78);
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = hr * 0.10;
      ctx.stroke();

      if (!backView) {
        const shift = clamp(fDirX, -1, 1) * hr * 0.22;
        const ey = hy - hr * 0.98;
        for (const sgn of [-1, 1]) {
          const ex = hx + shift + sgn * hr * 0.30;
          // Little perched turquoise eye bump
          ctx.fillStyle = pal.color;
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw * 0.9;
          ctx.beginPath();
          ctx.arc(ex, ey, hr * 0.27, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Pale yellow sclera
          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath();
          ctx.arc(ex, ey, hr * 0.19, 0, Math.PI * 2);
          ctx.fill();

          // Tiny vertical snake slit pupil
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.ellipse(ex, ey, Math.max(0.7, hr * 0.055), hr * 0.145, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Back view: subtle turquoise scale diamond + side eye peek when angled
        ctx.fillStyle = pal.light;
        ctx.beginPath();
        ctx.arc(hx, hy - hr * 1.02, hr * 0.11, 0, Math.PI * 2);
        ctx.fill();
        if (Math.abs(fDirX) > 0.32) {
          const sgn = fDirX >= 0 ? 1 : -1;
          const ex = hx + sgn * hr * 0.62;
          const ey = hy - hr * 0.92;
          ctx.fillStyle = '#FEF9C3';
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw * 0.85;
          ctx.beginPath();
          ctx.arc(ex, ey, hr * 0.17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function drawChild(proj, p, chainInfo, pulledTail, t) {
    // Figure standing height ~12.2% of canvas height at 1200x690
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);

    const pal = TEAM_PALS[p.takim] || TEAM_PALS[0];
    const look = PLAYER_LOOKS[p.id % PLAYER_LOOKS.length];
    const numStr = String((p.id % 5) + 1);

    const poz = p.poz || 'dur';
    const pozU = clamp(p.pozU || 0, 0, 1);
    const hal = p.hal || 'serbest';
    const yon = typeof p.yon === 'number' ? p.yon : Math.PI * 0.5;
    const speed = Math.hypot(p.vx || 0, p.vy || 0);

    // Facing projection into camera right (fDirX) & toward-camera (fTowardCam)
    const fDirX = Math.cos(yon) * COS_Y + Math.sin(yon) * SIN_Y;
    const fTowardCam = -Math.cos(yon) * SIN_Y + Math.sin(yon) * COS_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;
    const backView = fTowardCam < -0.36;

    const isRun = poz === 'kos' || poz === 'uzan' || poz === 'elhavada';
    const isWalk = poz === 'yuru';
    const isReach = poz === 'uzan';
    const isChain = poz === 'zincir';
    const isHandUp = poz === 'elhavada';
    const isCelebrate = poz === 'sevin';
    const isClap = poz === 'alkis';

    const moveAmp = isRun
      ? clamp(speed > 0.05 ? speed / 2.5 : 0.78, 0.38, 1.0)
      : (isWalk ? clamp(speed > 0.05 ? speed / 2.8 : 0.45, 0.28, 0.55) : 0);

    const faz = p.faz || 0;
    const swing = Math.sin(faz) * moveAmp;
    const runBob = Math.abs(Math.sin(faz)) * moveAmp * s * (isWalk ? 0.036 : 0.068);

    const jumpAmp = isCelebrate ? (pozU > 0.05 ? clamp(pozU, 0.45, 1.0) : 1.0) : 0;
    const jumpOff = isCelebrate ? Math.abs(Math.sin(t * 6.8 + p.id * 0.91)) * s * 0.24 * jumpAmp : 0;
    const breath = (!isRun && !isCelebrate) ? Math.sin(t * 2.8 + p.id * 1.17) * s * 0.017 : 0;

    // 1. Untouchable thin white ring for 'donuyor' + ground shadow
    const base = proj.project(p.x, p.y, 0);
    if (hal === 'donuyor') {
      const pulse = 0.84 + 0.16 * Math.sin(t * 7.5 + p.id);
      ctx.save();
      worldCirclePath(proj, p.x, p.y, 0.48, 0.015, 24);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = Math.max(3.4, proj.scale * 0.105);
      ctx.stroke();

      worldCirclePath(proj, p.x, p.y, 0.48, 0.02, 24);
      ctx.strokeStyle = `rgba(255, 255, 255, ${pulse.toFixed(2)})`;
      ctx.lineWidth = Math.max(1.7, proj.scale * 0.048);
      ctx.stroke();
      ctx.restore();
    }

    const jumpShrink = 1 - clamp(jumpOff / (s * 0.8), 0, 0.28);
    const shW = s * 0.35 * jumpShrink;
    const shH = s * 0.17 * jumpShrink;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, shW, shH, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.24)';
    ctx.fill();
    ctx.restore();

    // Body joints
    const reachLean = isReach ? clamp(fDirX, -1, 1) * s * 0.085 * pozU : 0;
    const runLean = isRun ? clamp(fDirX, -1, 1) * s * 0.050 * moveAmp : 0;
    const bodyX = base.x + runLean + reachLean * 0.45;
    const hipY = base.y - s * 0.46 - runBob - jumpOff;
    const shoulderX = bodyX + reachLean * 0.75;
    const shoulderY = hipY - s * 0.40 - breath;
    const headX = shoulderX + reachLean * 0.25;
    const headY = shoulderY - s * 0.235;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawArm = (sx, sy, ex, ey, drawHand = true, claspGlow = false) => {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.102 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = look.skin;
      ctx.lineWidth = s * 0.088;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      if (drawHand) {
        ctx.beginPath();
        ctx.arc(ex, ey, s * (claspGlow ? 0.056 : 0.050), 0, Math.PI * 2);
        ctx.fillStyle = look.skin;
        ctx.fill();
        ctx.lineWidth = outline * 0.85;
        ctx.strokeStyle = '#261E1A';
        ctx.stroke();
      }
    };

    // Tail BEHIND body when facing forward/side
    if (!backView) {
      drawPlayerTail(bodyX, hipY, s, p, pal, fDirX, fTowardCam, false, speed, t);
    }

    // 2. LEGS & SNEAKERS
    const stride = swing * s * (isWalk ? 0.18 : 0.23);
    const liftL = (isRun || isWalk) ? Math.max(0, Math.cos(faz)) * moveAmp * s * (isWalk ? 0.045 : 0.085) : jumpOff;
    const liftR = (isRun || isWalk) ? Math.max(0, -Math.cos(faz)) * moveAmp * s * (isWalk ? 0.045 : 0.085) : jumpOff;
    const spread = isCelebrate ? 0.125 : (isChain ? 0.115 : 0.09);

    const legs = [
      { hx: bodyX - s * 0.08, fx: bodyX - s * spread - stride, fy: base.y - liftL },
      { hx: bodyX + s * 0.08, fx: bodyX + s * spread + stride, fy: base.y - liftR }
    ];
    for (let i = 0; i < 2; i++) {
      const lg = legs[i];
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.13 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(lg.hx, hipY); ctx.lineTo(lg.fx, lg.fy - s * 0.05); ctx.stroke();

      ctx.strokeStyle = look.skin;
      ctx.lineWidth = s * 0.115;
      ctx.beginPath(); ctx.moveTo(lg.hx, hipY); ctx.lineTo(lg.fx, lg.fy - s * 0.05); ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(lg.fx + faceSign * s * 0.04, lg.fy - s * 0.03, s * 0.105, s * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lg.fx + faceSign * s * 0.06, lg.fy - s * 0.04, s * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = pal.color;
      ctx.fill();
    }

    // 3. ARM TARGET POSITIONS
    const armLen = s * 0.29;
    let lArmX = shoulderX - s * 0.20 - swing * s * 0.15;
    let lArmY = shoulderY + armLen * 0.86;
    let rArmX = shoulderX + s * 0.20 + swing * s * 0.15;
    let rArmY = shoulderY + armLen * 0.86;
    let lClasp = false;
    let rClasp = false;

    const lShoulderX = shoulderX - s * 0.15;
    const rShoulderX = shoulderX + s * 0.15;
    const frontIsRight = faceSign >= 0;

    if (isCelebrate) {
      const wave = Math.sin(t * 9.5 + p.id) * s * 0.05;
      lArmX = shoulderX - s * 0.27 - wave;
      lArmY = shoulderY - s * 0.25;
      rArmX = shoulderX + s * 0.27 + wave;
      rArmY = shoulderY - s * 0.25;
    } else if (isClap) {
      const cl = Math.abs(Math.sin(t * 10.0 + p.id * 0.7)) * s * 0.085;
      lArmX = shoulderX - s * 0.065 - cl;
      lArmY = shoulderY + s * 0.16;
      rArmX = shoulderX + s * 0.065 + cl;
      rArmY = shoulderY + s * 0.16;
    } else if (isHandUp) {
      // One arm raised straight up while running
      const raiseBob = Math.sin(t * 8.0 + p.id) * s * 0.025;
      if (frontIsRight) {
        rArmX = rShoulderX + s * 0.05;
        rArmY = shoulderY - s * 0.44 + raiseBob;
      } else {
        lArmX = lShoulderX - s * 0.05;
        lArmY = shoulderY - s * 0.44 + raiseBob;
      }
    } else if (isReach && pozU > 0.04) {
      // Extend front arm forward along facing vector (3D projected for accurate front/back)
      const reachDist = 0.62 * pozU;
      const rPt = proj.project(p.x + Math.cos(yon) * reachDist, p.y + Math.sin(yon) * reachDist, 0.86);
      const balX = shoulderX - faceSign * s * 0.26 * pozU;
      const balY = shoulderY + s * 0.18;
      if (frontIsRight) {
        rArmX = lerp(rArmX, rPt.x, pozU);
        rArmY = lerp(rArmY, rPt.y, pozU);
        lArmX = lerp(lArmX, balX, pozU);
        lArmY = lerp(lArmY, balY, pozU);
      } else {
        lArmX = lerp(lArmX, rPt.x, pozU);
        lArmY = lerp(lArmY, rPt.y, pozU);
        rArmX = lerp(rArmX, balX, pozU);
        rArmY = lerp(rArmY, balY, pozU);
      }
    } else if (isChain) {
      // Connect arms directly to world-space elSol / elSag points so neighbors truly hold hands
      const handTargets = [];
      if (p.elSol) {
        const pt = proj.project(p.elSol.x, p.elSol.y, p.elSol.z != null ? p.elSol.z : 0.85);
        const shared = chainInfo ? !!chainInfo.solShared : false;
        handTargets.push({ x: pt.x, y: pt.y, shared });
      }
      if (p.elSag) {
        const pt = proj.project(p.elSag.x, p.elSag.y, p.elSag.z != null ? p.elSag.z : 0.85);
        const shared = chainInfo ? !!chainInfo.sagShared : false;
        handTargets.push({ x: pt.x, y: pt.y, shared });
      }

      // Free chain end hand waves gently to beckon rescuers
      for (let i = 0; i < handTargets.length; i++) {
        if (!handTargets[i].shared) {
          handTargets[i].y += Math.sin(t * 5.4 + p.id * 1.1) * s * 0.045;
          handTargets[i].x += Math.cos(t * 5.4 + p.id * 1.1) * s * 0.018;
        }
      }

      if (handTargets.length === 2) {
        const a = handTargets[0];
        const b = handTargets[1];
        const dKeep = Math.hypot(lShoulderX - a.x, shoulderY - a.y) + Math.hypot(rShoulderX - b.x, shoulderY - b.y);
        const dSwap = Math.hypot(lShoulderX - b.x, shoulderY - b.y) + Math.hypot(rShoulderX - a.x, shoulderY - a.y);
        if (dKeep <= dSwap) {
          lArmX = a.x; lArmY = a.y; lClasp = a.shared;
          rArmX = b.x; rArmY = b.y; rClasp = b.shared;
        } else {
          lArmX = b.x; lArmY = b.y; lClasp = b.shared;
          rArmX = a.x; rArmY = a.y; rClasp = a.shared;
        }
      } else if (handTargets.length === 1) {
        const h0 = handTargets[0];
        if (h0.x < shoulderX) {
          lArmX = h0.x; lArmY = h0.y; lClasp = h0.shared;
        } else {
          rArmX = h0.x; rArmY = h0.y; rClasp = h0.shared;
        }
      }
    }

    // If this hunter is holding a pulled tail (cekilen), raise their hand to grip it
    if (pulledTail && pulledTail.alfa > 0.04) {
      const gPt = proj.project(pulledTail.x, pulledTail.y, pulledTail.z != null ? pulledTail.z : 1.18);
      const useRight = gPt.x >= shoulderX;
      const sx0 = useRight ? rShoulderX : lShoulderX;
      const sy0 = shoulderY + s * 0.04;
      const dx = gPt.x - sx0;
      const dy = gPt.y - sy0;
      const d = Math.hypot(dx, dy) || 1;
      const maxReach = s * 0.48;
      const clampedX = d > maxReach ? sx0 + (dx / d) * maxReach : gPt.x;
      const clampedY = d > maxReach ? sy0 + (dy / d) * maxReach : gPt.y;
      if (useRight) {
        rArmX = clampedX; rArmY = clampedY;
      } else {
        lArmX = clampedX; lArmY = clampedY;
      }
    }

    // Draw back arm behind torso
    drawArm(lShoulderX, shoulderY + s * 0.06, lArmX, lArmY, true, lClasp);

    // 4. SHORTS & TORSO JERSEY
    ctx.beginPath();
    ctx.roundRect(bodyX - s * 0.18, hipY - s * 0.06, s * 0.36, s * 0.145, s * 0.05);
    ctx.fillStyle = pal.shorts;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    const torsoW = s * 0.38;
    const torsoH = Math.hypot(bodyX - shoulderX, hipY - shoulderY) + s * 0.03;
    const torsoMidX = (bodyX + shoulderX) * 0.5;
    const torsoMidY = (hipY + shoulderY) * 0.5;
    const torsoTilt = isReach ? clamp(fDirX, -1, 1) * 0.18 * pozU : 0;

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
      jGrad.addColorStop(0.45, pal.color);
      jGrad.addColorStop(1, pal.dark);
    }

    ctx.beginPath();
    ctx.roundRect(-torsoW * 0.5, -torsoH * 0.5, torsoW, torsoH, s * 0.11);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    if (!backView) {
      ctx.beginPath();
      ctx.arc(0, -torsoH * 0.5 + s * 0.02, s * 0.08, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = Math.max(1.1, s * 0.038);
      ctx.stroke();
    }

    ctx.font = `900 ${Math.max(8.5, s * 0.21)}px system-ui, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.48)';
    ctx.lineWidth = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(numStr, 0, torsoH * 0.06);
    ctx.fillText(numStr, 0, torsoH * 0.06);
    ctx.restore();

    // Tail IN FRONT OF waist when viewed from behind
    if (backView) {
      drawPlayerTail(bodyX, hipY, s, p, pal, fDirX, fTowardCam, true, speed, t);
    }

    // 5. FRONT ARM
    drawArm(rShoulderX, shoulderY + s * 0.06, rArmX, rArmY, true, rClasp);

    // 6. HEAD, FACE, HAIR & ANIMAL HEADBAND
    const hr = s * 0.195;
    ctx.beginPath();
    ctx.arc(headX, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = look.skin;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    if (backView) {
      const peek = clamp(fDirX, -1, 1) * hr * 0.28;
      drawHair(headX - peek * 0.32, headY, hr, look.hair, look.hairStyle, true);
      if (Math.abs(fDirX) > 0.30) {
        ctx.fillStyle = look.skin;
        ctx.beginPath();
        ctx.arc(headX + faceSign * hr * 0.72, headY + hr * 0.08, hr * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1A18';
        ctx.beginPath();
        ctx.arc(headX + faceSign * hr * 0.76, headY + hr * 0.04, Math.max(1.0, hr * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
      drawHeadband(headX, headY, hr, p.takim, true, fDirX);
    } else {
      const eyeOff = clamp(fDirX, -1, 1) * hr * 0.26;
      ctx.fillStyle = '#1E1A18';
      ctx.beginPath();
      ctx.arc(headX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
      ctx.arc(headX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(230, 95, 85, 0.22)';
      ctx.beginPath();
      ctx.ellipse(headX + eyeOff - hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
      ctx.ellipse(headX + eyeOff + hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      // Expression: big joyful grin when celebrating, patient friendly smile for esir/esirYolda/alkis/donuyor
      if (isCelebrate) {
        ctx.beginPath();
        ctx.arc(headX + eyeOff, headY + hr * 0.22, hr * 0.23, 0.12, Math.PI - 0.12);
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = Math.max(1.15, hr * 0.13);
        ctx.stroke();
      } else if (hal === 'esir' || hal === 'esirYolda' || hal === 'donuyor' || isClap) {
        ctx.beginPath();
        ctx.arc(headX + eyeOff, headY + hr * 0.22, hr * 0.18, 0.24, Math.PI - 0.24);
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = Math.max(1.0, hr * 0.11);
        ctx.stroke();
      }

      drawHair(headX, headY, hr, look.hair, look.hairStyle, false);
      drawHeadband(headX, headY, hr, p.takim, false, fDirX);
    }

    ctx.restore();
  }

  function kapsonluOgretmen(tr) {
    const COLORS = { ink: '#261E1A', tq: '#0B9E9E' }, proj = () => ({ x: 0, y: 0 });
    const foot = proj(tr.x, tr.y, 0);

    ctx.save();
    ctx.fillStyle = 'rgba(42, 32, 20, 0.28)';
    ctx.beginPath();
    ctx.ellipse(foot.x + 2, foot.y + 2, 18.5, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(foot.x, foot.y);

    const breathe = Math.sin(tr.t * 2.1) * 0.9;
    const hipY = -30 + breathe * 0.4;
    const shoulderY = -55 + breathe;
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

    function drawPantLeg(hx, fx) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 9.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, -4); ctx.stroke();

      ctx.strokeStyle = suitDark;
      ctx.lineWidth = 6.8;
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, -4); ctx.stroke();

      const sOff = hx < 0 ? -2.4 : 2.4;
      ctx.strokeStyle = stripeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(hx + sOff, hipY + 3); ctx.lineTo(fx + sOff, -5); ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(fx, -1.8, 6.8, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = COLORS.tq;
      ctx.fillRect(fx - 3.2, -2.7, 6.4, 1.7);
    }

    drawPantLeg(-5.2, -6.2);
    drawPantLeg( 5.2,  6.2);

    // Hood resting behind shoulders/neck
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = COLORS.ink;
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
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-13.5, shoulderY - 3, 27, 29, 7);
    ctx.fill(); ctx.stroke();

    // Kangaroo pocket
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(-7.5, hipY - 7, 15, 7, 2.2); ctx.stroke();

    // Folded hoodie neckline
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = COLORS.ink;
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
    ctx.arc( 2.8, shoulderY + 0.1, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // White 'Ç' emblem on left chest (viewer's right)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 8.2px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ç', 6.8, shoulderY + 8.6);

    // Arms
    let lArmX = -17.5, lArmY = -36 + breathe + tr.wave * 3.8;
    let rArmX =  17.5, rArmY = -36 + breathe - tr.wave * 3.2;

    if (tr.whistling) {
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
    } else if (tr.shouting) {
      lArmX = -21; lArmY = -66 + breathe;
      rArmX =  21; rArmY = -62 + breathe;
    }

    function drawTeacherArm(sx, sy, hx, hy) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 8.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();

      ctx.strokeStyle = suitMid;
      ctx.lineWidth = 5.8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();

      ctx.fillStyle = skinBase;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(hx, hy, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    drawTeacherArm(-12, shoulderY + 1, lArmX, lArmY);

    // Neck
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(-3.6, shoulderY - 5.6, 7.2, 6.4, 2.2); ctx.fill(); ctx.stroke();

    // Ears
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = COLORS.ink;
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

    // Very light stubble along lower chin & jaw edge + tapered sides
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
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Short dark hair swept up & back
    ctx.fillStyle = hairDark;
    ctx.strokeStyle = COLORS.ink;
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

    ctx.strokeStyle = 'rgba(104, 88, 76, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.8, headY - 10.6); ctx.quadraticCurveTo(-0.6, headY - 13.5, 4.4, headY - 12.3);
    ctx.moveTo(-1.8, headY - 9.6);  ctx.quadraticCurveTo(1.6, headY - 11.2, 5.4, headY - 10.3);
    ctx.stroke();

    const lookX = tr.lookDir * 2.1;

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

    drawAlmondEye(lookX - 3.1, headY + 0.15, !tr.whistling);
    drawAlmondEye(lookX + 3.1, headY + 0.15, !tr.whistling);

    ctx.strokeStyle = 'rgba(148, 102, 66, 0.40)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(lookX * 0.72 - 0.75, headY + 2.45);
    ctx.quadraticCurveTo(lookX * 0.72, headY + 2.9, lookX * 0.72 + 0.75, headY + 2.45);
    ctx.stroke();

    const mx = lookX * 0.52;
    if (tr.whistling) {
      ctx.fillStyle = '#4A2B2A';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(lookX * 0.35, headY + 4.9, 1.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (tr.shouting) {
      ctx.fillStyle = '#8F363B';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(mx, headY + 5.5, 3.6, 2.7, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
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
      ctx.strokeStyle = COLORS.ink;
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

    drawTeacherArm(12, shoulderY + 1, rArmX, rArmY);

    // Comic whistle sound waves
    if (tr.whistling || tr.shouting) {
      const pulse = tr.whistleU >= 0 ? (tr.whistleU * 2.2) % 1 : (tr.t * 3.4) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(217, 119, 6, ${0.88 - pulse * 0.45})`;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      const ox = tr.shouting ? 5.5 : whX + 5;
      const oy = tr.shouting ? headY + 4 : whY;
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
      x: 0,
      y: 0,
      t,
      wave: Math.sin(t * 1.4) * 0.5,
      whistling: !!o.duduk,
      whistleU: typeof o.dudukU === 'number' ? o.dudukU : -1,
      clapping: !!o.alkis,
      isFinale,
      shouting: false,
      lookDir: 0
    });
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 10. COUNTDOWN RING (sayac), SPARKS, COMIC BADGE & CONFETTI
  // ---------------------------------------------------------------------------
  function drawCountdown(proj, sayac, canvasW, canvasH) {
    if (!sayac || sayac.sayi == null) return;
    const pt = proj.project(sayac.x, sayac.y, sayac.z != null ? sayac.z : 1.75);
    const fontSize = Math.round(clamp(canvasW * 0.022, 12, 32));
    const r = Math.max(13, fontSize * 0.88);
    const ringW = Math.max(2.6, r * 0.20);

    const cx = clamp(pt.x, r + 8, canvasW - r - 8);
    const cy = clamp(pt.y, r + 8, canvasH - r - 8);
    const u = typeof sayac.u === 'number' ? clamp(sayac.u, 0, 1) : 0;
    const rem = 1 - u;
    const pop = u < 0.16 ? 1 + (1 - u / 0.16) * 0.14 : 1;
    const ringCol = sayac.sayi <= 1 ? '#DC2626' : (sayac.sayi <= 2 ? '#EA580C' : '#0B9E9E');

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pop, pop);

    // Drop shadow
    ctx.beginPath();
    ctx.arc(1.8, 2.5, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(31, 26, 22, 0.26)';
    ctx.fill();

    // Background disc
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Track ring
    const trackR = r - ringW * 0.82;
    ctx.beginPath();
    ctx.arc(0, 0, trackR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(38, 30, 26, 0.14)';
    ctx.lineWidth = ringW;
    ctx.stroke();

    // Circular progress arc
    if (rem > 0.01) {
      const startA = -Math.PI * 0.5;
      const endA = startA + Math.PI * 2 * rem;
      ctx.beginPath();
      ctx.arc(0, 0, trackR, startA, endA);
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = ringW;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Crisp numeral inside
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#261E1A';
    ctx.fillText(String(sayac.sayi), 0, 0.8);

    ctx.restore();
  }

  function drawSparks(proj, kivilcim) {
    if (!kivilcim || kivilcim.length === 0) return;
    const s = proj.scale * 1.14;

    for (let i = 0; i < kivilcim.length; i++) {
      const sp = kivilcim[i];
      const pt = proj.project(sp.x, sp.y, sp.z || 0.45);
      const u = clamp(sp.u, 0, 1);
      const alpha = 1 - easeInOutQuad(u);
      if (alpha <= 0.01) continue;

      const rad = s * (0.14 + easeOutCubic(u) * 0.30);
      const pal = TEAM_PALS[sp.takim];
      const ringCol = pal ? pal.color : '#EAB308';
      const fillCol = pal ? pal.sparkFill : '#FEF08A';
      const strokeCol = pal ? pal.dark : '#B45309';

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = Math.max(1.5, (1 - u) * 3.6);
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
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawComicBadge(proj, rz, text, canvasW, canvasH) {
    if (!rz || rz.alfa <= 0.01 || !text) return;
    const rzZ = rz.z != null ? rz.z : 2.1;
    const pt = proj.project(rz.x, rz.y, rzZ);

    // Boş alana sabitlenen rozetler: oyuncuların ve öğretmenin üstüne binmesin
    if (rz.anahtar === 'dinlen') { pt.x = canvasW * 0.25; pt.y = canvasH * 0.93; }
    if (rz.anahtar === 'kazanan') { pt.x = canvasW * 0.66; pt.y = canvasH * 0.14; }

    const palettes = {
      gold:   { bg: '#FEF08A', fg: '#713F12', border: '#261E1A', tail: false },
      red:    { bg: '#FEE2E2', fg: '#B91C1C', border: '#261E1A', tail: true, redCross: true },
      green:  { bg: '#DCFCE7', fg: '#166534', border: '#261E1A', tail: true },
      orange: { bg: '#FFEDD5', fg: '#9A3412', border: '#261E1A', tail: false },
      win:    { bg: '#FEF08A', fg: '#9A3412', border: '#261E1A', tail: false }
    };
    const pal = palettes[rz.stil] || palettes.gold;

    let fontSize = Math.round(clamp(canvasW * 0.024, 12, 40));
    ctx.save();
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    let tw = ctx.measureText(text).width;
    let padX = fontSize * 0.78;
    let iconW = pal.redCross ? fontSize * 1.25 : 0;
    const maxBW = canvasW - 22;
    if (tw + iconW + padX * 2 > maxBW) {
      const shrink = maxBW / (tw + iconW + padX * 2);
      fontSize = Math.max(11, Math.floor(fontSize * shrink));
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      tw = ctx.measureText(text).width;
      padX = fontSize * 0.66;
      iconW = pal.redCross ? fontSize * 1.22 : 0;
    }
    const padY = fontSize * 0.44;
    const bw = tw + iconW + padX * 2;
    const bh = fontSize + padY * 2;

    const bx = clamp(pt.x, bw * 0.5 + 10, canvasW - bw * 0.5 - 10);
    const by = clamp(pal.tail ? pt.y - bh * 0.5 - 8 : pt.y, bh * 0.5 + 10, canvasH - bh * 0.5 - 14);
    const sc = rz.olcek != null ? rz.olcek : 1;

    ctx.globalAlpha = clamp(rz.alfa, 0, 1);
    ctx.translate(bx, by);
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(31, 26, 22, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 3.5, -bh * 0.5 + 4, bw, bh, 11);
    ctx.fill();

    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    if (pal.tail) {
      ctx.beginPath();
      ctx.moveTo(-6, bh * 0.5 - 1);
      ctx.lineTo(0, bh * 0.5 + 8);
      ctx.lineTo(7, bh * 0.5 - 1);
      ctx.closePath();
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6, bh * 0.5);
      ctx.lineTo(0, bh * 0.5 + 8);
      ctx.lineTo(7, bh * 0.5);
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    if (pal.redCross) {
      const r = fontSize * 0.46;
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
      ctx.lineWidth = Math.max(2.0, fontSize * 0.14);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, iconW * 0.5, 1);
    ctx.restore();
  }

  // Pure deterministic celebratory confetti driven solely by konfetiU
  function drawConfetti(proj, state, kamplar) {
    const u = state.konfetiU;
    if (u == null || u < 0 || u > 1) return;

    const scaleRatio = proj.scale / 54.0;
    const dt = u * 3.0;
    const alpha = clamp(1 - u * 1.04, 0, 1) * clamp(u * 14, 0, 1);
    if (alpha <= 0.02) return;

    const winCamp = (state.kazanan >= 0 && kamplar[state.kazanan]) ? kamplar[state.kazanan] : null;
    const origA = winCamp
      ? proj.project(winCamp.x, winCamp.y, 1.55)
      : proj.project(0, 0, 1.85);
    const origB = proj.project(0, 0, 1.85);

    const winPal = state.kazanan >= 0 ? TEAM_PALS[state.kazanan] : null;
    const colors = winPal
      ? [winPal.color, winPal.light, '#FACC15', '#FEF08A', '#E8751A', '#9B1D42', '#0B9E9E', '#FFFFFF']
      : ['#E8751A', '#F79A4B', '#9B1D42', '#0B9E9E', '#33C0C0', '#FACC15', '#FEF08A', '#FFFFFF'];

    ctx.save();
    for (let i = 0; i < 42; i++) {
      const origin = (winCamp && i < 26) ? origA : origB;
      const seed = i * 2.39996;
      const angle = -Math.PI * 0.5 + Math.sin(seed * 3.1) * 1.32;
      const speed = (68 + (i % 7) * 23) * scaleRatio;
      const gravity = 84 * scaleRatio;
      const px = origin.x + Math.cos(angle) * speed * dt;
      const py = origin.y + Math.sin(angle) * speed * dt + 0.5 * gravity * dt * dt;
      const cw = 8.5 * scaleRatio;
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
  // 11. MAIN FRAME RENDERER (single TavukKoreo.durum(t) call per frame)
  // ---------------------------------------------------------------------------
  function renderFrame(t) {
    if (!ensureCanvas()) return null;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#F5F0E6');
    bgGrad.addColorStop(1, '#E8E0D1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const state = TavukKoreo.durum(t);
    const kamplar = TavukKoreo.KAMPLAR || DEFAULT_KAMPLAR;
    const proj = createProjector(w, h);

    // 1. Gym walls, parquet court, 3 camps, cycle arrows (dongu) & chase arrows (oklar)
    drawGymEnvironment(proj, state, kamplar);

    // 2. Analyze shared hand points in chains & map pulled tails to hunters
    const chainHandMap = Object.create(null);
    const chainPoints = [];
    const pulledByPlayer = Object.create(null);

    if (state.oyuncular) {
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        if (p.poz === 'zincir') {
          if (p.elSol) chainPoints.push({ id: p.id, x: p.elSol.x, y: p.elSol.y });
          if (p.elSag) chainPoints.push({ id: p.id, x: p.elSag.x, y: p.elSag.y });
        }
      }
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        if (p.poz !== 'zincir') continue;
        let solShared = false;
        let sagShared = false;
        for (let j = 0; j < chainPoints.length; j++) {
          const cp = chainPoints[j];
          if (cp.id === p.id) continue;
          if (!solShared && p.elSol && Math.hypot(p.elSol.x - cp.x, p.elSol.y - cp.y) < 0.22) {
            solShared = true;
          }
          if (!sagShared && p.elSag && Math.hypot(p.elSag.x - cp.x, p.elSag.y - cp.y) < 0.22) {
            sagShared = true;
          }
        }
        chainHandMap[p.id] = { solShared, sagShared };
      }
    }

    if (state.cekilen) {
      for (let i = 0; i < state.cekilen.length; i++) {
        const c = state.cekilen[i];
        if (c && c.alfa > 0.01 && c.oyuncu >= 0) {
          pulledByPlayer[c.oyuncu] = c;
        }
      }
    }

    // Spark pulse per team for camp score pill scale bump
    const teamBoost = [0, 0, 0];
    if (state.kivilcim) {
      for (let i = 0; i < state.kivilcim.length; i++) {
        const sp = state.kivilcim[i];
        if (sp && sp.takim >= 0 && sp.takim < 3) {
          const b = Math.sin(clamp(sp.u, 0, 1) * Math.PI);
          if (b > teamBoost[sp.takim]) teamBoost[sp.takim] = b;
        }
      }
    }

    // 3. Depth-sorted 3D entities (largest depth = furthest away, drawn first)
    const drawables = [];

    drawables.push({ depth: proj.depthOf(-COURT_X - 0.3, 0), draw: () => drawHoop(proj, -1) });
    drawables.push({ depth: proj.depthOf(COURT_X + 0.3, 0),  draw: () => drawHoop(proj,  1) });

    // 6 small cones around each camp rim
    for (let k = 0; k < kamplar.length; k++) {
      const kp = kamplar[k];
      const pal = TEAM_PALS[k] || TEAM_PALS[0];
      const cr = kp.r + 0.03;
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + Math.PI / 6;
        const cx = kp.x + Math.cos(a) * cr;
        const cy = kp.y + Math.sin(a) * cr;
        drawables.push({
          depth: proj.depthOf(cx, cy),
          draw: () => drawCone(proj, cx, cy, pal)
        });
      }
    }

    // Camp signposts (animal face + score pill + winner trophy)
    const skorArr = state.skor || [0, 0, 0];
    for (let k = 0; k < kamplar.length; k++) {
      const kp = kamplar[k];
      const spPos = getSignpostPos(kp);
      const val = skorArr[k] != null ? skorArr[k] : 0;
      const boost = teamBoost[k] || 0;
      const isWinner = state.kazanan === k;
      drawables.push({
        depth: proj.depthOf(spPos.x, spPos.y),
        draw: () => drawCampSignpost(proj, kp, k, val, boost, isWinner, state.t, w, h)
      });
    }

    // PE Teacher
    if (state.ogretmen) {
      const isFinale = state.kazanan >= 0 || state.ruleIdx >= 7;
      drawables.push({
        depth: proj.depthOf(state.ogretmen.x, state.ogretmen.y),
        draw: () => drawTeacher(proj, state.ogretmen, isFinale, state.t)
      });
    }

    // 15 Players (including prisoner chains, depth-sorted)
    if (state.oyuncular) {
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        const info = chainHandMap[p.id] || null;
        const heldTail = pulledByPlayer[p.id] || null;
        drawables.push({
          depth: proj.depthOf(p.x, p.y),
          draw: () => drawChild(proj, p, info, heldTail, state.t)
        });
      }
    }

    // Pulled tails fluttering in hunters' hands (just in front of the hunter)
    if (state.cekilen) {
      for (let i = 0; i < state.cekilen.length; i++) {
        const c = state.cekilen[i];
        if (!c || c.alfa <= 0.01) continue;
        drawables.push({
          depth: proj.depthOf(c.x, c.y) - 0.16,
          draw: () => drawPulledTail(proj, c, state.t)
        });
      }
    }

    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 4. Countdown ring (sayac), sparks, confetti & single active comic badge
    drawCountdown(proj, state.sayac, w, h);
    drawSparks(proj, state.kivilcim);
    drawConfetti(proj, state, kamplar);

    const rz = state.rozet;
    const rozetAktif = !!(rz && rz.alfa > 0.01);
    const rozetMetin = rozetAktif ? Dil.t(rz.anahtar) : '';
    if (!window.VIDEO_KAPLAMA && rozetAktif) {
      drawComicBadge(proj, rz, rozetMetin, w, h);
    }

    const durumList = Dil.t('durum');
    const statusText = Array.isArray(durumList) ? (durumList[state.ruleIdx] || '') : '';

    return {
      ruleIdx: state.ruleIdx,
      statusText,
      skor: state.skor,
      odak: {
        rozet: rozetAktif ? proj.project(rz.x, rz.y, 0).x * dpr : null,
        rozetBilgi: rozetAktif ? (() => {
          const rzZ = rz.z != null ? rz.z : 2.1;
          const q = proj.project(rz.x, rz.y, rzZ);
          return {
            x: q.x * dpr,
            y: q.y * dpr,
            metin: rozetMetin,
            stil: rz.stil,
            alfa: rz.alfa,
            olcek: rz.olcek
          };
        })() : null
      }
    };
  }

  return {
    DURATION: TavukKoreo.DURATION,
    RULES: TavukKoreo.RULES,
    render: renderFrame,
    rate: TavukKoreo.rate
  };
})();
