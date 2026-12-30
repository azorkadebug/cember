// Yuvayı Yağmala (Rob the Nest) sahnesi: izometrik 2.5D tam saha spor salonu.
// Yalnız çizim yapar; tüm konum, skor, rozet ve zamanlama YuvaKoreo.durum(t) çağrısından gelir.
window.YuvaSahne = (() => {
  'use strict';

  const COURT_X = 9.6;
  const COURT_Y = 4.6;
  const APRON_X = 10.45;
  const APRON_Y_BACK = -6.05;
  const APRON_Y_FRONT = 5.30;

  const DEFAULT_YUVALAR = [
    { x: -7.6, y: -3.2, r: 0.85 },
    { x:  7.6, y: -3.2, r: 0.85 },
    { x: -7.6, y:  3.2, r: 0.85 },
    { x:  7.6, y:  3.2, r: 0.85 }
  ];
  const DEFAULT_MERKEZ = { x: 0, y: 0, r: 1.15 };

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
  // 3. PALETTES & CHARACTER APPEARANCE (4 Teams × 4 Players + 4 Beanbag Colors)
  // ---------------------------------------------------------------------------
  const TEAM_PALS = [
    { color: '#0B9E9E', light: '#33C0C0', dark: '#076F6F', shorts: '#1E3438', nestFill: 'rgba(51, 192, 192, 0.18)', sparkFill: '#CCFBF1' },
    { color: '#9B1D42', light: '#C63861', dark: '#6E112D', shorts: '#2E2330', nestFill: 'rgba(198, 56, 97, 0.16)',  sparkFill: '#FCE7F3' },
    { color: '#E8751A', light: '#F79A4B', dark: '#A94F0C', shorts: '#36271C', nestFill: 'rgba(247, 154, 75, 0.19)', sparkFill: '#FFEDD5' },
    { color: '#5B4BB0', light: '#8376D6', dark: '#3E3285', shorts: '#26223A', nestFill: 'rgba(131, 118, 214, 0.18)', sparkFill: '#EDE9FE' }
  ];

  const GOLD_HOOP = {
    color: '#EAB308',
    light: '#FEF08A',
    dark: '#B45309',
    nestFill: 'rgba(254, 240, 138, 0.20)'
  };

  // Beanbag colors: 0 yellow, 1 green, 2 pink, 3 blue
  const EGG_PALS = [
    { fill: '#FACC15', light: '#FEF9C3', dark: '#CA8A04', stitch: '#92400E' },
    { fill: '#22C55E', light: '#BBF7D0', dark: '#15803D', stitch: '#14532D' },
    { fill: '#EC4899', light: '#FBCFE8', dark: '#BE185D', stitch: '#831843' },
    { fill: '#3B82F6', light: '#BFDBFE', dark: '#1D4ED8', stitch: '#1E3A8A' }
  ];

  // 16 distinct kids (mixed boys & girls, diverse skin tones & hair styles)
  const PLAYER_LOOKS = [
    // Team 0
    { skin: '#F4C5A2', hair: '#2B211C', hairStyle: 'spiky' },
    { skin: '#D49A72', hair: '#1E1A18', hairStyle: 'buns'  },
    { skin: '#F8D4BA', hair: '#6A4024', hairStyle: 'crop'  },
    { skin: '#B57B56', hair: '#241B19', hairStyle: 'bob'   },
    // Team 1
    { skin: '#ECC09B', hair: '#4A3121', hairStyle: 'puffs' },
    { skin: '#C88D68', hair: '#1D1816', hairStyle: 'buzz'  },
    { skin: '#F5CCB0', hair: '#533522', hairStyle: 'wavy'  },
    { skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'side'  },
    // Team 2
    { skin: '#E6B48C', hair: '#2B211C', hairStyle: 'bob'   },
    { skin: '#F4C5A2', hair: '#7D5132', hairStyle: 'spiky' },
    { skin: '#B57B56', hair: '#1E1A18', hairStyle: 'puffs' },
    { skin: '#F8D4BA', hair: '#3B281E', hairStyle: 'crop'  },
    // Team 3
    { skin: '#D49A72', hair: '#241B19', hairStyle: 'buns'  },
    { skin: '#E9BA96', hair: '#4A3121', hairStyle: 'side'  },
    { skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'wavy'  },
    { skin: '#F5CCB0', hair: '#6A4024', hairStyle: 'buzz'  }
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
  // 5. GYM ENVIRONMENT, HOOPS, NESTS, HIGHLIGHTS & FLOOR ARROWS
  // ---------------------------------------------------------------------------
  function drawPlasticHoop(proj, cx, cy, r, pal, pulseAlpha, isWinner, t) {
    const s = proj.scale;
    const steps = 32;

    ctx.save();

    // 1. Winner radial glow or vurgu pulse aura underneath
    if (isWinner) {
      const wave = 0.5 + 0.5 * Math.sin(t * 6.2);
      ctx.save();
      ctx.globalAlpha = 0.28 + wave * 0.22;
      worldCirclePath(proj, cx, cy, r * (1.30 + wave * 0.14), 0, steps);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.globalAlpha = 0.72 + wave * 0.24;
      worldCirclePath(proj, cx, cy, r * (1.16 + wave * 0.10), 0.01, steps);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(2.4, s * 0.085);
      ctx.stroke();
      ctx.restore();
    }

    if (pulseAlpha > 0.01) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 8.2);
      ctx.save();
      ctx.globalAlpha = pulseAlpha * (0.26 + pulse * 0.22);
      worldCirclePath(proj, cx, cy, r * (1.22 + pulse * 0.16), 0, steps);
      ctx.fillStyle = pal.light;
      ctx.fill();
      ctx.globalAlpha = pulseAlpha * (0.65 + pulse * 0.30);
      worldCirclePath(proj, cx, cy, r * (1.10 + pulse * 0.14), 0.01, steps);
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = Math.max(2.5, s * 0.09);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Soft interior tint inside the hoop
    worldCirclePath(proj, cx, cy, r, 0, steps);
    ctx.fillStyle = pal.nestFill;
    ctx.fill();

    // 3. Soft contact shadow on parquet floor
    worldCirclePath(proj, cx + 0.05, cy + 0.05, r, 0, steps);
    ctx.strokeStyle = 'rgba(38, 28, 18, 0.24)';
    ctx.lineWidth = Math.max(4.6, s * 0.165);
    ctx.stroke();

    // 4. Lower rim (3D plastic thickness)
    worldCirclePath(proj, cx, cy, r, 0.012, steps);
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(4.8, s * 0.168);
    ctx.stroke();

    worldCirclePath(proj, cx, cy, r, 0.018, steps);
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = Math.max(3.8, s * 0.135);
    ctx.stroke();

    // 5. Raised upper plastic body
    worldCirclePath(proj, cx, cy, r, 0.055, steps);
    ctx.strokeStyle = pal.color;
    ctx.lineWidth = Math.max(3.2, s * 0.115);
    ctx.stroke();

    // 6. Plastic specular sheen
    worldCirclePath(proj, cx - 0.015, cy - 0.015, r * 0.99, 0.072, steps);
    ctx.strokeStyle = pulseAlpha > 0.01 ? '#FFFFFF' : pal.light;
    ctx.globalAlpha = pulseAlpha > 0.01 ? clamp(0.55 + pulseAlpha * 0.45, 0, 1) : 0.72;
    ctx.lineWidth = Math.max(1.2, s * 0.040);
    ctx.stroke();

    ctx.restore();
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

      const pal = TEAM_PALS[ok.takim] || GOLD_HOOP;
      const a = proj.project(ok.x1, ok.y1, 0.03);
      const b = proj.project(shaftX2, shaftY2, 0.03);

      ctx.save();
      ctx.globalAlpha = clamp(ok.alfa, 0, 1) * 0.92;
      ctx.lineCap = 'round';

      // Crisp backing stroke for readability on parquet
      ctx.beginPath();
      ctx.setLineDash([Math.max(6, s * 0.18), Math.max(4.5, s * 0.13)]);
      ctx.lineDashOffset = -t * s * 0.55;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.65)';
      ctx.lineWidth = lw + 2.2;
      ctx.stroke();

      // Team-colored dashed shaft
      ctx.strokeStyle = pal.color;
      ctx.lineWidth = lw;
      ctx.stroke();

      // Arrowhead polygon in world plane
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

  function drawGymEnvironment(proj, state, yuvalar, merkez) {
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

    // 6. Center Golden Circle & 4 Team Plastic Hoops
    const v = state.vurgu;
    const centerPulse = (v && v.tur === 'merkez' && v.alfa > 0.01) ? v.alfa : 0;
    drawPlasticHoop(proj, merkez.x, merkez.y, merkez.r, GOLD_HOOP, centerPulse, false, state.t);

    for (let i = 0; i < yuvalar.length; i++) {
      const yv = yuvalar[i];
      const pal = TEAM_PALS[i] || TEAM_PALS[0];
      const nestPulse = (v && v.tur === 'yuva' && v.takim === i && v.alfa > 0.01) ? v.alfa : 0;
      const isWinner = state.kazanan === i;
      drawPlasticHoop(proj, yv.x, yv.y, yv.r, pal, nestPulse, isWinner, state.t);
    }

    // 7. Team-Colored Dashed Movement Arrows on Floor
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
  // 6. BEANBAG EGGS (HERO PROPS: ~0.30m plump stitched beanbags)
  // ---------------------------------------------------------------------------
  function drawBeanbagAt(cx, cy, r, renk, rot, drawShadow, shadowX, shadowY) {
    const pal = EGG_PALS[renk & 3] || EGG_PALS[0];
    const outline = Math.max(1.15, r * 0.15);

    ctx.save();

    // Contact shadow on floor when grounded
    if (drawShadow) {
      ctx.beginPath();
      ctx.ellipse(shadowX, shadowY + r * 0.28, r * 1.12, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(38, 28, 18, 0.26)';
      ctx.fill();
    }

    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Plump beanbag pillow body (rounded cushion silhouette)
    const bw = r * 1.98;
    const bh = r * 1.52;
    const cr = r * 0.56;

    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.30, r * 0.12, 0, 0, r * 1.25);
    grad.addColorStop(0, pal.light);
    grad.addColorStop(0.42, pal.fill);
    grad.addColorStop(1, pal.dark);

    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, cr);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Stitched seam around inner edge
    const sw = bw * 0.72;
    const sh = bh * 0.66;
    ctx.beginPath();
    ctx.setLineDash([Math.max(1.6, r * 0.26), Math.max(1.4, r * 0.22)]);
    ctx.roundRect(-sw * 0.5, -sh * 0.5, sw, sh, cr * 0.62);
    ctx.strokeStyle = pal.stitch;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = Math.max(0.85, r * 0.10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft top highlight puff
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, -r * 0.24, r * 0.34, r * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.restore();
  }

  function drawGroundEgg(proj, egg) {
    const s = proj.scale;
    const r = Math.max(3.6, s * 0.155); // ~0.31m diameter, crisp from afar
    const gPt = proj.project(egg.x, egg.y, 0);
    const ePt = proj.project(egg.x, egg.y, egg.z || 0.06);
    const rot = (((egg.id * 37) % 11) - 5) * 0.065;
    drawBeanbagAt(ePt.x, ePt.y, r, egg.renk, rot, true, gPt.x + s * 0.02, gPt.y + s * 0.02);
  }

  // ---------------------------------------------------------------------------
  // 7. WINNER TROPHY
  // ---------------------------------------------------------------------------
  function drawTrophy(proj, nest, t) {
    const s = proj.scale;
    const bob = Math.sin(t * 4.8) * 0.06;
    const pt = proj.project(nest.x + (nest.x < 0 ? 1.55 : -1.55), nest.y, 0.45 + bob); // yuvanın yanında: yumurtalar sayılabilsin
    const u = s * 0.32;
    const outline = Math.max(1.2, u * 0.08);

    ctx.save();
    ctx.translate(pt.x, pt.y);

    // Warm halo behind trophy
    const glow = ctx.createRadialGradient(0, -u * 0.35, u * 0.1, 0, -u * 0.35, u * 1.45);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    glow.addColorStop(0.55, 'rgba(250, 204, 21, 0.30)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -u * 0.35, u * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Base pedestal
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = outline;
    ctx.beginPath();
    ctx.roundRect(-u * 0.44, u * 0.24, u * 0.88, u * 0.24, u * 0.07);
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.roundRect(-u * 0.12, -u * 0.02, u * 0.24, u * 0.28, u * 0.05);
    ctx.fill();
    ctx.stroke();

    // Handles
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = Math.max(1.8, u * 0.14);
    ctx.beginPath();
    ctx.arc(-u * 0.48, -u * 0.56, u * 0.25, Math.PI * 0.45, Math.PI * 1.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(u * 0.48, -u * 0.56, u * 0.25, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();

    // Cup bowl
    const cupGrad = ctx.createLinearGradient(-u * 0.5, -u, u * 0.5, 0);
    cupGrad.addColorStop(0, '#FEF08A');
    cupGrad.addColorStop(0.45, '#FACC15');
    cupGrad.addColorStop(1, '#CA8A04');

    ctx.beginPath();
    ctx.moveTo(-u * 0.52, -u * 0.92);
    ctx.lineTo(u * 0.52, -u * 0.92);
    ctx.quadraticCurveTo(u * 0.48, -u * 0.06, 0, -u * 0.02);
    ctx.quadraticCurveTo(-u * 0.48, -u * 0.06, -u * 0.52, -u * 0.92);
    ctx.closePath();
    ctx.fillStyle = cupGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Rim highlight
    ctx.beginPath();
    ctx.ellipse(0, -u * 0.92, u * 0.52, u * 0.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF9C3';
    ctx.fill();
    ctx.stroke();

    // Small gleam star on cup
    const tw = 0.65 + 0.35 * Math.sin(t * 7.2);
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(-u * 0.18, -u * 0.56, u * 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 8. CHARACTERS: HAIR, CHILDREN (6 POSES + FRONT/BACK + HELD EGG) & TEACHER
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

  function drawChild(proj, p, heldEgg, t) {
    // Figure standing height ~12.1% of canvas height at 1200x690
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);

    const pal = TEAM_PALS[p.takim] || TEAM_PALS[0];
    const look = PLAYER_LOOKS[p.id % PLAYER_LOOKS.length];
    const numStr = String((p.id % 4) + 1);

    const poz = p.poz || 'dur';
    const pozU = clamp(p.pozU || 0, 0, 1);
    const yon = typeof p.yon === 'number' ? p.yon : Math.PI * 0.5;
    const speed = Math.hypot(p.vx || 0, p.vy || 0);

    // Project facing vector into camera right (fDirX) & toward-camera (fTowardCam)
    const fDirX = Math.cos(yon) * COS_Y + Math.sin(yon) * SIN_Y;
    const fTowardCam = -Math.cos(yon) * SIN_Y + Math.sin(yon) * COS_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;
    const backView = fTowardCam < -0.38;

    // Pose-specific kinematics
    const bendAmt = poz === 'egil' ? pozU : 0;
    const isRun = poz === 'kos';
    const isGuard = poz === 'bekci';
    const isCelebrate = poz === 'sevin';
    const isClap = poz === 'alkis';

    const runAmp = isRun ? clamp(speed > 0.05 ? speed / 2.6 : 0.72, 0.35, 1.0) : 0;
    const faz = p.faz || 0;
    const swing = Math.sin(faz) * runAmp;
    const runBob = Math.abs(Math.sin(faz)) * runAmp * s * 0.068;

    const jumpAmp = isCelebrate ? (pozU > 0.05 ? clamp(pozU, 0.45, 1.0) : 1.0) : 0;
    const jumpOff = isCelebrate ? Math.abs(Math.sin(t * 6.8 + p.id * 0.91)) * s * 0.24 * jumpAmp : 0;
    const guardBob = isGuard ? Math.sin(t * 7.2 + p.id * 1.1) * s * 0.022 : 0;
    const breath = (!isRun && !isCelebrate) ? Math.sin(t * 2.8 + p.id * 1.17) * s * 0.017 : 0;

    // 1. Ground shadow
    const base = proj.project(p.x, p.y, 0);
    const jumpShrink = 1 - clamp(jumpOff / (s * 0.8), 0, 0.28);
    const shW = s * (0.35 + bendAmt * 0.06 + (isGuard ? 0.07 : 0)) * jumpShrink;
    const shH = s * (0.17 + bendAmt * 0.03) * jumpShrink;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, shW, shH, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.24)';
    ctx.fill();
    ctx.restore();

    // Body joints
    const hipOff = lerp(isGuard ? 0.41 : 0.46, 0.31, bendAmt);
    const torsoSpan = lerp(0.40, 0.28, bendAmt);
    const runLean = isRun ? clamp(fDirX, -1, 1) * s * 0.050 * runAmp : 0;
    const bodyX = base.x + runLean;
    const hipY = base.y - s * hipOff - runBob - jumpOff + guardBob;

    const bendLeanDir = Math.abs(fDirX) > 0.22 ? Math.sign(fDirX) : faceSign;
    const shoulderX = bodyX + bendLeanDir * s * 0.22 * bendAmt;
    const shoulderY = hipY - s * torsoSpan - breath;
    const headX = shoulderX + bendLeanDir * s * 0.07 * bendAmt;
    const headY = shoulderY - s * lerp(0.235, 0.195, bendAmt);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawArm = (sx, sy, ex, ey, drawHand = true) => {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.102 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = look.skin;
      ctx.lineWidth = s * 0.088;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      if (drawHand) {
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.050, 0, Math.PI * 2);
        ctx.fillStyle = look.skin;
        ctx.fill();
        ctx.lineWidth = outline * 0.85;
        ctx.strokeStyle = '#261E1A';
        ctx.stroke();
      }
    };

    // 2. LEGS & SNEAKERS
    if (bendAmt > 0.05) {
      // Bent-knee squat/reach stance for 'egil'
      for (const side of [-1, 1]) {
        const hx = bodyX + side * s * 0.09;
        const fx = bodyX + side * s * 0.12 - bendLeanDir * s * 0.03 * bendAmt;
        const fy = base.y;
        const kx = hx + bendLeanDir * s * 0.12 * bendAmt + side * s * 0.04 * bendAmt;
        const ky = lerp((hipY + fy) * 0.5, hipY + s * 0.13, bendAmt);

        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = s * 0.13 + outline * 1.4;
        ctx.beginPath(); ctx.moveTo(hx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - s * 0.05); ctx.stroke();
        ctx.strokeStyle = look.skin;
        ctx.lineWidth = s * 0.115;
        ctx.beginPath(); ctx.moveTo(hx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - s * 0.05); ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(fx + faceSign * s * 0.04, fy - s * 0.03, s * 0.105, s * 0.055, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = outline;
        ctx.strokeStyle = '#261E1A';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(fx + faceSign * s * 0.06, fy - s * 0.04, s * 0.032, 0, Math.PI * 2);
        ctx.fillStyle = pal.color;
        ctx.fill();
      }
    } else {
      const stride = swing * s * 0.23;
      const liftL = isRun ? Math.max(0, Math.cos(faz)) * runAmp * s * 0.085 : jumpOff;
      const liftR = isRun ? Math.max(0, -Math.cos(faz)) * runAmp * s * 0.085 : jumpOff;
      const spread = isGuard ? 0.175 : (isCelebrate ? 0.125 : 0.09);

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
    }

    // 3. ARM TARGET POSITIONS
    const armLen = s * 0.29;
    let lArmX = shoulderX - s * 0.20 - swing * s * 0.15;
    let lArmY = shoulderY + armLen * 0.86;
    let rArmX = shoulderX + s * 0.20 + swing * s * 0.15;
    let rArmY = shoulderY + armLen * 0.86;

    // Which side carries or reaches (front-facing hand)
    const carryRight = faceSign >= 0;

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
    } else if (isGuard) {
      const sway = Math.sin(t * 6.5 + p.id) * s * 0.03;
      lArmX = shoulderX - s * 0.41;
      lArmY = shoulderY + s * 0.05 + sway;
      rArmX = shoulderX + s * 0.41;
      rArmY = shoulderY + s * 0.05 - sway;
    } else if (bendAmt > 0.05) {
      // One hand reaches down to the ground, other balances back
      const reachX = shoulderX + bendLeanDir * s * 0.14 * bendAmt;
      const reachY = lerp(shoulderY + s * 0.25, base.y - s * 0.06, bendAmt);
      const balX = shoulderX - bendLeanDir * s * 0.22 * bendAmt;
      const balY = shoulderY + s * 0.16;
      if (carryRight) {
        rArmX = reachX; rArmY = reachY;
        lArmX = balX;   lArmY = balY;
      } else {
        lArmX = reachX; lArmY = reachY;
        rArmX = balX;   rArmY = balY;
      }
    }

    // Override carrying arm when holding an egg so beanbag stays clearly held in front
    let eggHandX = 0;
    let eggHandY = 0;
    if (heldEgg) {
      if (bendAmt > 0.05) {
        eggHandX = carryRight ? rArmX : lArmX;
        eggHandY = carryRight ? rArmY : lArmY;
      } else {
        const carryOffX = backView ? faceSign * s * 0.25 : faceSign * s * 0.14;
        const carryOffY = s * 0.22;
        eggHandX = shoulderX + carryOffX;
        eggHandY = shoulderY + carryOffY;
        if (carryRight) {
          rArmX = eggHandX; rArmY = eggHandY;
        } else {
          lArmX = eggHandX; lArmY = eggHandY;
        }
      }
    }

    const lShoulderX = shoulderX - s * 0.15;
    const rShoulderX = shoulderX + s * 0.15;

    // Draw back arm behind torso
    if (heldEgg && !carryRight) {
      drawArm(rShoulderX, shoulderY + s * 0.06, rArmX, rArmY);
    } else {
      drawArm(lShoulderX, shoulderY + s * 0.06, lArmX, lArmY);
    }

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
    const torsoTilt = bendAmt > 0.01 ? bendLeanDir * 0.42 * bendAmt : 0;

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

    // 5. FRONT / CARRYING ARM (+ HELD EGG IN FRONT OF TORSO)
    if (heldEgg) {
      const csx = carryRight ? rShoulderX : lShoulderX;
      drawArm(csx, shoulderY + s * 0.06, eggHandX, eggHandY, false);
      const eggR = Math.max(3.6, proj.scale * 0.155);
      const eggRot = faceSign * 0.18;
      drawBeanbagAt(eggHandX, eggHandY, eggR, heldEgg.renk, eggRot, false, 0, 0);
      // Small gripping hand on side of beanbag
      ctx.beginPath();
      ctx.arc(eggHandX - faceSign * eggR * 0.45, eggHandY + eggR * 0.18, s * 0.048, 0, Math.PI * 2);
      ctx.fillStyle = look.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();
    } else {
      drawArm(rShoulderX, shoulderY + s * 0.06, rArmX, rArmY);
    }

    // 6. HEAD, FACE & HAIR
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

      if (isCelebrate) {
        ctx.beginPath();
        ctx.arc(headX + eyeOff, headY + hr * 0.22, hr * 0.22, 0.15, Math.PI - 0.15);
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = Math.max(1.1, hr * 0.13);
        ctx.stroke();
      }

      drawHair(headX, headY, hr, look.hair, look.hairStyle, false);
    }

    ctx.restore();
  }

  function drawTeacher(proj, ogretmen, t) {
    if (!ogretmen) return;
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);
    const base = proj.project(ogretmen.x, ogretmen.y, 0);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, s * 0.42, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.22)';
    ctx.fill();

    const hipY = base.y - s * 0.56;
    const shoulderY = hipY - s * 0.48;
    const headY = shoulderY - s * 0.26;
    ctx.lineCap = 'round';

    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.15 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
      ctx.strokeStyle = '#253238';
      ctx.lineWidth = s * 0.135;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
    }

    ctx.beginPath();
    ctx.roundRect(base.x - s * 0.23, shoulderY, s * 0.46, hipY - shoulderY + s * 0.05, s * 0.12);
    ctx.fillStyle = '#2D6167';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(base.x, shoulderY + s * 0.02);
    ctx.lineTo(base.x, hipY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(base.x - s * 0.08, shoulderY + s * 0.03);
    ctx.lineTo(base.x, shoulderY + s * 0.24);
    ctx.lineTo(base.x + s * 0.08, shoulderY + s * 0.03);
    ctx.strokeStyle = '#F6C445';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    let rArmX = base.x + s * 0.25, rArmY = shoulderY + s * 0.34;
    let lArmX = base.x - s * 0.25, lArmY = shoulderY + s * 0.34;
    if (ogretmen.duduk) {
      rArmX = base.x + s * 0.10;
      rArmY = headY + s * 0.10;
      lArmX = base.x - s * 0.26;
      lArmY = shoulderY + s * 0.22;
    } else if (ogretmen.alkis) {
      const cl = Math.abs(Math.sin(t * 10)) * s * 0.08;
      lArmX = base.x - s * 0.08 - cl; lArmY = shoulderY + s * 0.20;
      rArmX = base.x + s * 0.08 + cl; rArmY = shoulderY + s * 0.20;
    }
    for (const [sx, ex, ey] of [[base.x - s * 0.18, lArmX, lArmY], [base.x + s * 0.18, rArmX, rArmY]]) {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.12 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, shoulderY + s * 0.07); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#2D6167';
      ctx.lineWidth = s * 0.105;
      ctx.beginPath(); ctx.moveTo(sx, shoulderY + s * 0.07); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.055, 0, Math.PI * 2);
      ctx.fillStyle = '#EDC29F'; ctx.fill(); ctx.lineWidth = outline * 0.8; ctx.strokeStyle = '#261E1A'; ctx.stroke();
    }

    const hr = s * 0.21;
    ctx.beginPath();
    ctx.arc(base.x, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = '#EDC29F';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Facing forward toward the court
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(base.x - hr * 0.22, headY + hr * 0.04, Math.max(1.1, hr * 0.12), 0, Math.PI * 2);
    ctx.arc(base.x + hr * 0.22, headY + hr * 0.04, Math.max(1.1, hr * 0.12), 0, Math.PI * 2);
    ctx.fill();

    drawHair(base.x, headY, hr, '#C9C9C4', 'crop', false);

    if (ogretmen.duduk && ogretmen.dudukU >= 0) {
      const u = ogretmen.dudukU;
      const wx = base.x + hr * 0.92;
      const wy = headY + hr * 0.18;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = Math.max(1.8, s * 0.060);
      for (let k = 0; k < 3; k++) {
        const phase = (u * 2.2 + k * 0.33) % 1;
        ctx.globalAlpha = (1 - phase) * 0.9;
        ctx.beginPath();
        ctx.arc(wx, wy, s * (0.14 + phase * 0.36), -0.60, 0.65);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 9. NEST SCORE BALLOONS, SPARKS, COMIC BADGE & CONFETTI
  // ---------------------------------------------------------------------------
  function drawScoreBalloons(proj, state, yuvalar, canvasW, canvasH) {
    const skor = state.skor;
    if (!skor) return;

    // Detect active spark pulse per team (pure function of state.kivilcim)
    const teamBoost = [0, 0, 0, 0];
    if (state.kivilcim) {
      for (let i = 0; i < state.kivilcim.length; i++) {
        const sp = state.kivilcim[i];
        // Balon, kıvılcımın çaktığı yuvada büyür (merkezden alma skoru değiştirmez)
        for (let n = 0; n < 4; n++) {
          const yv = yuvalar[n];
          if (!yv || Math.hypot(sp.x - yv.x, sp.y - yv.y) > yv.r + 0.6) continue;
          const b = Math.sin(clamp(sp.u, 0, 1) * Math.PI);
          if (b > teamBoost[n]) teamBoost[n] = b;
        }
      }
    }

    // Readable even at 360px phone width (min font 12px)
    const fontSize = Math.round(clamp(canvasW * 0.023, 12, 24));
    const baseR = Math.max(12.5, fontSize * 0.94);

    for (let i = 0; i < 4; i++) {
      const yv = yuvalar[i];
      if (!yv) continue;
      const pal = TEAM_PALS[i];
      const val = skor[i] != null ? skor[i] : 0;
      const boost = teamBoost[i];
      const sc = 1 + boost * 0.24;
      const isWinner = state.kazanan === i;

      // Back nests (y < 0): elevated cleanly above back wall behind nest (clear of players' heads)
      // Front nests (y > 0): seated on front outer apron below court line (clear of feet & eggs)
      const isBack = yv.y < 0;
      const anchor = isBack
        ? proj.project(yv.x + (yv.x < 0 ? -0.35 : 0.25), -5.05, 2.75)
        : proj.project(yv.x, 5.12, 0.0);

      const rMax = baseR * 1.12;
      const bx = clamp(anchor.x, rMax + 8, canvasW - rMax - 8);
      const by = clamp(anchor.y, rMax + 8, canvasH - rMax - 8);
      const nestPt = proj.project(yv.x, yv.y, 0.05);
      const tailAng = Math.atan2(nestPt.y - by, nestPt.x - bx);

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sc, sc);

      // Pulse ring when score changes
      if (boost > 0.02) {
        ctx.beginPath();
        ctx.arc(0, 0, baseR * (1.16 + boost * 0.22), 0, Math.PI * 2);
        ctx.strokeStyle = pal.light;
        ctx.globalAlpha = boost * 0.78;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Drop shadow
      ctx.beginPath();
      ctx.arc(2.2, 3.0, baseR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(31, 26, 22, 0.26)';
      ctx.fill();

      // Pointer tail aimed at the nest
      ctx.save();
      ctx.rotate(tailAng);
      ctx.beginPath();
      ctx.moveTo(baseR * 0.70, -baseR * 0.34);
      ctx.lineTo(baseR * 1.32, 0);
      ctx.lineTo(baseR * 0.70, baseR * 0.34);
      ctx.closePath();
      ctx.fillStyle = pal.color;
      ctx.fill();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = isWinner ? '#FACC15' : '#261E1A';
      ctx.stroke();
      ctx.restore();

      // Round team-colored balloon body
      const bGrad = ctx.createRadialGradient(-baseR * 0.32, -baseR * 0.35, baseR * 0.12, 0, 0, baseR);
      bGrad.addColorStop(0, pal.light);
      bGrad.addColorStop(0.55, pal.color);
      bGrad.addColorStop(1, pal.dark);

      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.lineWidth = isWinner ? 2.8 : 2.1;
      ctx.strokeStyle = isWinner ? '#FACC15' : '#261E1A';
      ctx.stroke();

      // Crisp inner white rim
      ctx.beginPath();
      ctx.arc(0, 0, baseR - 2.3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Large crisp white numeral
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(24, 18, 15, 0.42)';
      ctx.lineWidth = 2.2;
      const txt = String(val);
      ctx.strokeText(txt, 0, 0.8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(txt, 0, 0.8);

      ctx.restore();
    }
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

    const palettes = {
      gold:   { bg: '#FEF08A', fg: '#713F12', border: '#261E1A', tail: false },
      red:    { bg: '#FEE2E2', fg: '#B91C1C', border: '#261E1A', tail: true, redCross: true },
      green:  { bg: '#DCFCE7', fg: '#166534', border: '#261E1A', tail: true },
      orange: { bg: '#FFEDD5', fg: '#9A3412', border: '#261E1A', tail: false },
      win:    { bg: '#FEF08A', fg: '#9A3412', border: '#261E1A', tail: false }
    };
    const pal = palettes[rz.stil] || palettes.gold;

    let fontSize = Math.round(clamp(canvasW * 0.024, 12, 22));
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
    // Kuyruklu rozet noktanın üstüne oturur: konuşan oyuncunun yüzü açık kalsın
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
  function drawConfetti(proj, state, yuvalar) {
    const u = state.konfetiU;
    if (u == null || u < 0 || u > 1) return;

    const scaleRatio = proj.scale / 54.0;
    const dt = u * 3.0;
    const alpha = clamp(1 - u * 1.04, 0, 1) * clamp(u * 14, 0, 1);
    if (alpha <= 0.02) return;

    const winNest = (state.kazanan >= 0 && yuvalar[state.kazanan]) ? yuvalar[state.kazanan] : null;
    const origA = winNest
      ? proj.project(winNest.x, winNest.y, 1.55)
      : proj.project(0, 0, 1.85);
    const origB = proj.project(0, 0, 1.85);

    const winPal = state.kazanan >= 0 ? TEAM_PALS[state.kazanan] : null;
    const colors = winPal
      ? [winPal.color, winPal.light, '#FACC15', '#FEF08A', '#0B9E9E', '#9B1D42', '#E8751A', '#5B4BB0']
      : ['#0B9E9E', '#33C0C0', '#9B1D42', '#E8751A', '#5B4BB0', '#FACC15', '#EC4899', '#22C55E'];

    ctx.save();
    for (let i = 0; i < 42; i++) {
      const origin = (winNest && i < 26) ? origA : origB;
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
  // 10. MAIN FRAME RENDERER (single YuvaKoreo.durum(t) call per frame)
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

    const state = YuvaKoreo.durum(t);
    const yuvalar = YuvaKoreo.YUVALAR || DEFAULT_YUVALAR;
    const merkez = YuvaKoreo.MERKEZ || DEFAULT_MERKEZ;
    const proj = createProjector(w, h);

    // 1. Gym walls, parquet court, plastic hoops, highlights & floor arrows
    drawGymEnvironment(proj, state, yuvalar, merkez);

    // 2. Partition eggs into grounded vs held-by-player
    const eggsById = Object.create(null);
    const heldByPlayer = Object.create(null);
    const heldEggIds = Object.create(null);
    const groundEggs = [];

    if (state.oyuncular) {
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        if (p.tasidigi != null && p.tasidigi >= 0) {
          heldEggIds[p.tasidigi] = true;
        }
      }
    }

    if (state.yumurtalar) {
      for (let i = 0; i < state.yumurtalar.length; i++) {
        const egg = state.yumurtalar[i];
        eggsById[egg.id] = egg;
        if (egg.nerede === 'elde' && egg.oyuncu >= 0) {
          heldByPlayer[egg.oyuncu] = egg;
        } else if (!heldEggIds[egg.id]) {
          groundEggs.push(egg);
        }
      }
    }

    // 3. Depth-sorted 3D entities (largest depth = furthest away, drawn first)
    const drawables = [];

    drawables.push({ depth: proj.depthOf(-COURT_X - 0.3, 0), draw: () => drawHoop(proj, -1) });
    drawables.push({ depth: proj.depthOf(COURT_X + 0.3, 0),  draw: () => drawHoop(proj,  1) });

    if (state.ogretmen) {
      drawables.push({
        depth: proj.depthOf(state.ogretmen.x, state.ogretmen.y),
        draw: () => drawTeacher(proj, state.ogretmen, state.t)
      });
    }

    for (let i = 0; i < groundEggs.length; i++) {
      const egg = groundEggs[i];
      drawables.push({
        depth: proj.depthOf(egg.x, egg.y) - (egg.z || 0) * 0.5,
        draw: () => drawGroundEgg(proj, egg)
      });
    }

    if (state.oyuncular) {
      for (let i = 0; i < state.oyuncular.length; i++) {
        const p = state.oyuncular[i];
        const heldEgg = (p.tasidigi != null && p.tasidigi >= 0 && eggsById[p.tasidigi])
          ? eggsById[p.tasidigi]
          : (heldByPlayer[p.id] || null);
        drawables.push({
          depth: proj.depthOf(p.x, p.y),
          draw: () => drawChild(proj, p, heldEgg, state.t)
        });
      }
    }

    if (state.kazanan >= 0 && yuvalar[state.kazanan]) {
      const winNest = yuvalar[state.kazanan];
      drawables.push({
        depth: proj.depthOf(winNest.x, winNest.y) - 0.6,
        draw: () => drawTrophy(proj, winNest, state.t)
      });
    }

    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 4. Score balloons, sparks, confetti & single active comic badge
    drawScoreBalloons(proj, state, yuvalar, w, h);
    drawSparks(proj, state.kivilcim);
    drawConfetti(proj, state, yuvalar);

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
      merkezde: state.merkezde,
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
    DURATION: YuvaKoreo.DURATION,
    RULES: YuvaKoreo.RULES,
    render: renderFrame,
    rate: YuvaKoreo.rate
  };
})();
