// Kaleli Yakan Top (Völkerball kuralları) sahnesi: izometrik 2.5D salon, 9×18 m saha + iki kale, 1 yumuşak top.
// Zamanın saf fonksiyonu: KaleliSahne.render(t) kareyi çizer ve durumu döndürür.
window.KaleliSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);

  // 1. CONSTANTS & RULES
  const DURATION = 39.4;
  const CUT_T = 29.9;

  // Single source of truth for key event timestamps
  const OLAY = {
    startWhis:    0.75,
    jumpToss:     1.40,
    jumpTap:      2.25,
    b3Hit:        8.25,
    t4Hit:       12.50,
    t4Catch:     13.40,
    bounce:      15.6275, // 15.05 + 0.55 * (16.10 - 15.05)
    b5BounceHit: 16.10,
    lineFault:   18.00,
    b2Hit:       20.75,
    b4Ricochet:  21.30,
    passAcross:  24.15,
    t6Hit:       26.35,
    b4Hit:       31.50,
    kingEnter:   32.45,
    kingDodge:   35.05,
    kingHit:     36.60
  };

  const RULES = [
    { startT:  0.0, jumpT:  0.0 }, // 0: Jump ball & setup (field + keeper in keeper zone)
    { startT:  3.7, jumpT:  3.9 }, // 1: Free passing with keeper & side out-zones
    { startT:  7.1, jumpT:  7.3 }, // 2: Direct hit -> opponent's sidelines (alternating) & keep playing
    { startT: 11.1, jumpT: 11.3 }, // 3: Only the hit player can catch it before the floor
    { startT: 14.8, jumpT: 15.0 }, // 4: Bounced ball (no hit) & centre line turnover
    { startT: 19.7, jumpT: 19.9 }, // 5: Ricochet: only the first hit player is out
    { startT: 23.5, jumpT: 23.7 }, // 6: Out players pass across & keep playing from both sides (no coming back in)
    { startT: 30.7, jumpT: 30.9 }, // 7: Keeper enters from keeper zone when court empties
    { startT: 35.7, jumpT: 35.9 }  // 8: Keeper hit once -> game over
  ];

  // Court & team palette (identical to Castleball)
  const COLORS = {
    tq: '#0B9E9E',
    tqLight: '#33C0C0',
    tqDark: '#076F6F',
    bd: '#9B1D42',
    bdLight: '#C63861',
    bdDark: '#6E112D',
    ink: '#24222A',
    ballHi: '#FFFDF6',
    ballMid: '#F5E9CE',
    ballDark: '#C9B58C'
  };

  // Virtual stage & isometric projection parameters (tuned for 9×18 m court + 2.8 m kales)
  const STAGE_W = 1200;
  const STAGE_H = 690;
  const ISO_ANGLE = 15 * Math.PI / 180;
  const COS_A = Math.cos(ISO_ANGLE);
  const SIN_A = Math.sin(ISO_ANGLE);
  const SCALE_X = 39.0;
  const SCALE_Y = 26.0;
  const SCALE_Z = 40.0;
  const ORIGIN_X = 600;
  const ORIGIN_Y = 418;

  // Volleyball-size 9×18 m court + baseline kale strips (king's place) + side out-zones (hit players)
  const COURT_HX = 9.0;   // 18 m total length (-9 .. +9)
  const COURT_HY = 4.5;   //  9 m total width  (-4.5 .. +4.5)
  const KALE_OUT = 11.8;  // 2.8 m kale strip behind each baseline (king's place)
  const SIDE_OUT = 5.85;  // 1.35 m side out-zone strip outside both sidelines of opponent's half
  const SIDE_GAP = 1.15;  // Neutral gap around center line (keeps top strips well clear of teacher)

  // 16 Players (8 Teal + 8 Maroon, mixed boys & girls, Mushroom Ball design + hair ties/headbands)
  // T8 & B8 are goalkeepers (start behind opposing baselines; crisp white/gold wristbands)
  const PLAYER_META = [
    // Turkuaz 1..8
    { id: 'T1', team: 'tq', num: 1, skin: '#F2C6A0', hair: '#3B281E', style: 'crop'  },
    { id: 'T2', team: 'tq', num: 2, skin: '#E6B28A', hair: '#1E1B20', style: 'spiky' },
    { id: 'T3', team: 'tq', num: 3, skin: '#F6D1B0', hair: '#6A4024', style: 'buns',  acc: 'ties',     accColor: '#FF5FA2' },
    { id: 'T4', team: 'tq', num: 4, skin: '#D49A6E', hair: '#231C18', style: 'curly' },
    { id: 'T5', team: 'tq', num: 5, skin: '#F1C59E', hair: '#8B5A2B', style: 'bob',   acc: 'headband', accColor: '#FF6BA9' },
    { id: 'T6', team: 'tq', num: 6, skin: '#E2AC82', hair: '#2B211C', style: 'wavy'  },
    { id: 'T7', team: 'tq', num: 7, skin: '#ECC099', hair: '#4A2E1E', style: 'puffs', acc: 'ties',     accColor: '#38BDF8' },
    { id: 'T8', team: 'tq', num: 8, skin: '#F5CEAC', hair: '#5A3622', style: 'bob',   acc: 'headband', accColor: '#FFD84D', isKeeper: true },
    // Bordo 1..8
    { id: 'B1', team: 'bd', num: 1, skin: '#E9B78E', hair: '#221C19', style: 'spiky' },
    { id: 'B2', team: 'bd', num: 2, skin: '#F5CEAC', hair: '#7A4B26', style: 'bob',   acc: 'headband', accColor: '#FFD84D' },
    { id: 'B3', team: 'bd', num: 3, skin: '#CF9368', hair: '#1C191E', style: 'crop'  },
    { id: 'B4', team: 'bd', num: 4, skin: '#F3C7A3', hair: '#4A2E1E', style: 'puffs', acc: 'ties',     accColor: '#C084FC' },
    { id: 'B5', team: 'bd', num: 5, skin: '#E2AC82', hair: '#2B211C', style: 'wavy'  },
    { id: 'B6', team: 'bd', num: 6, skin: '#F4CCA8', hair: '#6A4024', style: 'buns',  acc: 'ties',     accColor: '#FB923C' },
    { id: 'B7', team: 'bd', num: 7, skin: '#DCAA82', hair: '#231C18', style: 'curly' },
    { id: 'B8', team: 'bd', num: 8, skin: '#E8B892', hair: '#3B251B', style: 'buns',  acc: 'ties',     accColor: '#FF5FA2', isKeeper: true }
  ];

  // Keyframes before time-skip (t < CUT_T = 29.9): [t, x, y, pose, facing]
  const TRACKS_PRE = {
    // T1: Teal captain — Jump ball at center line, taps to T3, then participates in free passing with keeper T8
    T1: [
      [0.00, -0.92,  0.00, 'idle',     1],
      [0.75, -0.92,  0.00, 'defend',   1],
      [1.60, -0.84,  0.00, 'defend',   1],
      [2.25, -0.52,  0.00, 'jumpball', 1],
      [2.72, -0.82,  0.00, 'idle',     1],
      [3.70, -2.55, -0.45, 'idle',     1],
      [5.40, -2.45, -0.55, 'defend',   1],
      [5.85, -2.45, -0.55, 'catch',    1],
      [6.05, -2.25, -0.50, 'throw',    1],
      [6.55, -2.55, -0.50, 'follow',   1],
      [8.40, -3.10, -1.65, 'idle',     1],
      [11.30,-2.15, -2.75, 'defend',  -1],
      [14.80,-2.45, -2.85, 'idle',     1],
      [17.50,-3.80, -2.60, 'idle',     1],
      [20.50,-2.40, -1.45, 'idle',     1],
      [22.25,-1.90, -0.75, 'idle',    -1],
      [24.20,-1.75, -0.55, 'defend',  -1],
      [26.35,-1.65, -0.35, 'defend',  -1],
      [29.90,-2.05, -0.45, 'idle',     1]
    ],
    // T2: active Teal upper-left player (stays cleanly clear of T6 and B3->T6 throw lane)
    T2: [
      [0.00, -4.55, -2.05, 'idle',    1],
      [3.70, -4.55, -2.05, 'idle',    1],
      [7.40, -4.55, -2.05, 'idle',    1],
      [11.30,-5.35, -2.65, 'defend', -1],
      [15.00,-5.85, -2.75, 'idle',    1],
      [18.00,-6.45, -2.75, 'idle',    1],
      [21.50,-6.35, -2.60, 'idle',    1],
      [24.50,-5.95, -2.40, 'defend', -1],
      [26.35,-5.95, -2.40, 'defend', -1],
      [29.90,-5.75, -2.25, 'idle',    1]
    ],
    // T3: catches T1's jump-ball tap at 3.05, starts free passing to Keeper T8 at 3.70
    T3: [
      [0.00, -3.55,  2.05, 'idle',    1],
      [1.80, -3.25,  1.80, 'defend',  1],
      [3.05, -2.90,  1.50, 'catch',   1],
      [3.70, -2.65,  1.45, 'throw',   1],
      [4.20, -2.95,  1.55, 'follow',  1],
      [7.50, -3.15,  2.15, 'idle',    1],
      [11.30,-3.40,  2.40, 'defend', -1],
      [14.80,-3.15,  2.25, 'idle',    1],
      [19.50,-2.65,  2.15, 'idle',    1],
      [24.20,-1.85,  2.35, 'defend', -1],
      [26.35,-1.85,  2.35, 'defend', -1],
      [29.90,-2.25,  2.20, 'idle',    1]
    ],
    // T4: struck by B3's throw from Maroon's bottom side strip at 12.50 -> ball pops up -> T4 catches it HERSELF before floor at 13.40 ("Caught it!") -> throws bounced ball at B5 at 15.00!
    T4: [
      [0.00, -6.50,  1.35, 'idle',    1],
      [4.20, -6.20,  1.35, 'idle',    1],
      [8.40, -5.75,  1.35, 'idle',    1],
      [11.30,-5.20,  1.40, 'defend', -1],
      [12.35,-5.10,  1.40, 'defend', -1],
      [12.50,-5.10,  1.40, 'hit',    -1],
      [12.92,-4.80,  1.15, 'reach',   1],
      [13.40,-4.45,  0.90, 'catch',   1],
      [14.15,-4.05,  0.60, 'catch',   1],
      [15.00,-3.05,  0.15, 'throw',   1],
      [15.50,-3.30,  0.20, 'follow',  1],
      [19.20,-5.25,  1.45, 'idle',    1],
      [24.20,-6.35,  1.45, 'defend', -1],
      [26.35,-6.35,  1.45, 'defend', -1],
      [29.90,-6.10,  1.40, 'idle',    1]
    ],
    // T5: stays cleanly back during T4's self-catch; receives B5's line-fault turnover at 19.50 -> throws ricochet shot at B2->B4 at 19.90! Later picks up rebound after T6 hit.
    T5: [
      [0.00, -6.00, -0.85, 'idle',    1],
      [4.20, -5.95, -0.85, 'idle',    1],
      [8.40, -6.45, -0.85, 'idle',    1],
      [11.40,-6.70, -0.85, 'defend', -1],
      [14.80,-6.45, -0.85, 'idle',    1],
      [18.00,-3.45, -0.60, 'defend',  1],
      [19.50,-2.75, -0.45, 'catch',   1],
      [19.90,-2.25, -0.30, 'throw',   1],
      [20.45,-2.55, -0.35, 'follow',  1],
      [23.80,-5.85, -0.55, 'defend', -1],
      [26.35,-5.95, -0.45, 'defend', -1],
      [27.55,-4.60, -1.55, 'pickup',  1],
      [27.85,-4.50, -1.45, 'catch',   1],
      [29.90,-4.40, -1.30, 'catch',   1]
    ],
    // T6: Teal's 1st hit — hit directly by B3 from Maroon's bottom side strip at 26.35 (right after B2->B3 pass across!), walks cleanly outside far sideline (east of B2) to Teal's TOP side strip (3.40, -5.05)
    T6: [
      [0.00, -7.35, -2.10, 'idle',    1],
      [4.50, -7.25, -2.10, 'idle',    1],
      [8.80, -7.25, -2.10, 'idle',    1],
      [11.50,-7.55, -2.05, 'defend', -1],
      [15.20,-7.25, -2.10, 'idle',    1],
      [18.00,-5.50, -1.45, 'idle',    1],
      [20.00,-4.20, -1.85, 'idle',    1],
      [23.50,-3.10, -2.05, 'defend', -1],
      [25.50,-2.90, -2.05, 'defend', -1],
      [26.35,-2.90, -2.05, 'hit',    -1],
      [26.85,-2.25, -3.20, 'deflated', 1],
      [27.45,-1.55, -4.85, 'idle',    1],
      [28.85, 3.40, -5.05, 'idle',   -1],
      [29.90, 3.40, -5.05, 'idle',   -1]
    ],
    // T7: active Teal back-near player (positioned cleanly clear of B3's sideline throw lanes)
    T7: [
      [0.00, -7.60,  3.05, 'idle',    1],
      [4.50, -7.50,  2.85, 'idle',    1],
      [8.80, -7.65,  2.90, 'idle',    1],
      [11.50,-7.85,  2.90, 'defend', -1],
      [15.20,-7.80,  2.80, 'idle',    1],
      [19.80,-7.95,  2.65, 'idle',    1],
      [24.50,-7.95,  2.65, 'defend', -1],
      [26.35,-7.95,  2.65, 'defend', -1],
      [29.90,-7.95,  2.55, 'idle',    1]
    ],
    // T8: Teal keeper (goalkeeper) in RIGHT keeper zone (behind Maroon baseline, x = +10.35)
    T8: [
      [0.00, 10.35,  0.00, 'idle',   -1],
      [3.70, 10.35, -0.65, 'defend', -1],
      [4.70, 10.35, -0.80, 'catch',  -1],
      [4.90, 10.35, -0.80, 'throw',  -1],
      [5.35, 10.35, -0.45, 'follow', -1],
      [6.30, 10.35,  1.65, 'defend', -1],
      [7.00, 10.35,  1.80, 'catch',  -1],
      [7.40, 10.25,  1.80, 'throw',  -1],
      [7.90, 10.40,  1.80, 'follow', -1],
      [12.30,10.40,  0.60, 'idle',   -1],
      [18.00,10.35,  0.20, 'idle',   -1],
      [24.50,10.35,  0.80, 'idle',   -1],
      [29.90,10.35,  0.80, 'idle',   -1]
    ],
    // B1: Maroon captain — Jump ball at center line, picks up ball after B3 is hit & passes to B3 on bottom sideline
    B1: [
      [0.00,  0.92,  0.00, 'idle',    -1],
      [0.75,  0.92,  0.00, 'defend',  -1],
      [1.60,  0.84,  0.00, 'defend',  -1],
      [2.25,  0.58,  0.00, 'jumpball',-1],
      [2.72,  0.88,  0.00, 'idle',    -1],
      [3.70,  2.55,  0.35, 'defend',  -1],
      [5.20,  2.60, -0.15, 'defend',   1],
      [6.50,  2.30, -0.20, 'defend',  -1],
      [8.25,  2.20,  0.10, 'defend',   1],
      [8.90,  2.50,  0.65, 'idle',     1],
      [9.40,  3.40,  1.55, 'pickup',   1],
      [9.70,  3.45,  1.60, 'catch',   -1],
      [9.90,  3.25,  1.55, 'throw',   -1],
      [10.45, 3.45,  1.55, 'follow',  -1],
      [15.20, 2.80,  1.35, 'defend',  -1],
      [18.50, 2.55,  1.85, 'defend',  -1],
      [20.75, 2.45,  2.35, 'defend',  -1],
      [24.50, 2.65,  1.95, 'idle',    -1],
      [29.90, 2.85,  1.65, 'idle',    -1]
    ],
    // B2: Maroon's 2nd hit — FIRST hit in ricochet at 20.75 -> goes to Maroon's OTHER, still-empty TOP side strip (-4.60, -5.05) -> receives from B4 & PASSES ACROSS Teal's half to B3!
    B2: [
      [0.00,  5.65,  3.10, 'idle',    -1],
      [4.50,  5.95,  3.25, 'defend',   1],
      [7.90,  6.50,  3.60, 'defend',   1],
      [12.30, 5.85,  2.95, 'idle',    -1],
      [16.50, 4.95,  1.55, 'defend',  -1],
      [19.70, 4.25,  0.60, 'defend',  -1],
      [20.75, 4.15,  0.55, 'hit',     -1],
      [21.20, 3.45, -0.70, 'deflated',-1],
      [22.15, 2.10, -4.85, 'idle',    -1],
      [23.60,-4.60, -5.05, 'idle',     1],
      [23.80,-4.60, -5.05, 'catch',    1],
      [24.10,-4.60, -5.00, 'throw',    1],
      [24.65,-4.60, -5.05, 'follow',   1],
      [26.50,-4.65, -5.05, 'celebrate',1],
      [27.60,-4.65, -5.05, 'idle',     1],
      [29.90,-4.65, -5.05, 'idle',     1]
    ],
    // B3: Maroon's 1st hit — hit DIRECTLY by T8 at 8.25 -> walks outside near sideline to Maroon's BOTTOM side strip -> throws at T4 (self-caught!) -> receives PASS ACROSS from B2 at 25.20 -> hits T6 at 26.35 & STAYS outside!
    B3: [
      [0.00,  3.95,  1.35, 'idle',   -1],
      [4.20,  4.10,  1.35, 'defend',  1],
      [6.30,  4.45,  1.95, 'defend', -1],
      [7.50,  4.75,  2.50, 'defend',  1],
      [8.25,  4.75,  2.55, 'hit',     1],
      [8.75,  4.35,  3.25, 'deflated',-1],
      [9.40,  2.80,  5.15, 'idle',   -1],
      [10.80,-5.60,  5.15, 'idle',   -1],
      [11.20,-5.60,  5.15, 'catch',   1],
      [11.60,-5.50,  5.10, 'throw',   1],
      [12.10,-5.65,  5.15, 'follow',  1],
      [18.00,-5.50,  5.15, 'idle',    1],
      [24.20,-5.20,  5.15, 'defend',  1],
      [25.20,-5.20,  5.15, 'catch',   1],
      [25.50,-5.15,  5.10, 'throw',   1],
      [26.05,-5.25,  5.15, 'follow',  1],
      [26.40,-5.25,  5.15, 'celebrate', 1],
      [27.45,-5.20,  5.15, 'celebrate', 1],
      [28.20,-5.20,  5.15, 'idle',    1],
      [29.90,-5.20,  5.15, 'idle',    1]
    ],
    // B4: active Maroon mid player -> SECOND touched on ricochet off B2 at 21.30 -> STAYS on court, picks up ball & passes to B2 on Maroon's top side strip!
    B4: [
      [0.00,  5.90, -0.35, 'idle',   -1],
      [5.00,  6.25, -1.20, 'defend',  1],
      [7.30,  6.50, -1.75, 'defend', -1],
      [8.70,  6.40, -1.70, 'defend',  1],
      [13.30, 5.90,  0.20, 'idle',   -1],
      [18.20, 6.20,  1.25, 'defend', -1],
      [20.75, 6.35,  1.45, 'defend', -1],
      [21.30, 6.35,  1.45, 'hit',    -1],
      [21.75, 6.50,  1.20, 'defend', -1],
      [22.20, 7.10,  0.20, 'pickup', -1],
      [22.50, 7.00,  0.20, 'catch',  -1],
      [22.75, 6.75,  0.15, 'throw',  -1],
      [23.30, 7.00,  0.20, 'follow', -1],
      [26.50, 6.50,  0.30, 'idle',   -1],
      [29.90, 6.40,  0.30, 'idle',   -1]
    ],
    // B5: hit by T4's BOUNCED ball at 16.10 ("Bounced — no hit!"), picks up, charges & steps over centre line at 18.00 ("Line! Ball over"), stays in & tosses ball to T5
    B5: [
      [0.00,  4.40, -2.05, 'idle',   -1],
      [4.80,  4.50, -2.00, 'defend',  1],
      [8.10,  4.25, -2.05, 'defend',  1],
      [13.30, 4.45, -2.05, 'idle',   -1],
      [15.40, 4.45, -1.95, 'defend', -1],
      [16.10, 4.45, -1.95, 'idle',   -1],
      [16.75, 3.45, -1.75, 'pickup', -1],
      [17.05, 3.35, -1.70, 'catch',  -1],
      [18.00,-0.42, -1.35, 'throw',  -1],
      [18.55, 1.15, -1.35, 'catch',  -1],
      [18.95, 1.45, -1.40, 'follow', -1],
      [20.60, 4.85, -2.55, 'defend', -1],
      [24.50, 4.80, -2.45, 'idle',   -1],
      [29.90, 4.65, -2.35, 'idle',   -1]
    ],
    // B6: active Maroon back-far player (cleanly inside far sideline)
    B6: [
      [0.00,  7.25, -2.25, 'idle',   -1],
      [5.00,  7.45, -2.40, 'defend',  1],
      [8.30,  7.75, -2.55, 'defend',  1],
      [13.80, 7.35, -2.35, 'idle',   -1],
      [19.80, 7.35, -2.40, 'defend', -1],
      [25.50, 7.50, -2.50, 'idle',   -1],
      [29.90, 7.45, -2.40, 'idle',   -1]
    ],
    // B7: active Maroon back-near player (clear of T8->B3 & T5->B2->B4 lanes)
    B7: [
      [0.00,  7.65,  2.70, 'idle',   -1],
      [5.00,  7.70,  2.90, 'defend',  1],
      [8.00,  8.05,  3.55, 'defend',  1],
      [13.80, 7.50,  2.75, 'idle',   -1],
      [19.80, 7.85,  3.35, 'defend', -1],
      [25.50, 7.85,  3.20, 'idle',   -1],
      [29.90, 7.75,  2.85, 'idle',   -1]
    ],
    // B8: Maroon keeper (goalkeeper) — sole occupant of LEFT keeper zone (behind Teal baseline, x = -10.35)
    B8: [
      [0.00,-10.35,  0.00, 'idle',    1],
      [4.50,-10.35, -0.45, 'defend',  1],
      [9.40,-10.35, -0.65, 'defend',  1],
      [13.00,-10.35,-0.30, 'defend',  1],
      [18.00,-10.35, 0.20, 'defend',  1],
      [24.50,-10.35, 0.05, 'idle',    1],
      [29.90,-10.35, 0.00, 'idle',    1]
    ]
  };

  // Keyframes after time-skip (t >= CUT_T = 29.9): endgame climax!
  // Teal has 4 field players (T1, T3, T5, T7) + Keeper T8 alone in right keeper zone; T6 & T2 (top) and T4 (bottom) are out in Teal's side strips (alternating!).
  // Maroon has 1 field player left (B4) + Keeper B8 alone in left keeper zone; B5, B2, B7 (top) and B1, B6, B3 (bottom) are in Maroon's side strips, plus 7th hit B4 joining bottom.
  const TRACKS_POST = {
    // T1: hits last Maroon field player B4 (31.50), receives pass from T8 (33.95), throws at Keeper B8 (34.50 -> B8 dodges, T8 catches!), celebrates win
    T1: [
      [29.90, -2.50, -0.55, 'catch',     1],
      [30.70, -2.10, -0.45, 'throw',     1],
      [31.25, -2.35, -0.45, 'follow',    1],
      [33.00, -2.15, -0.35, 'idle',      1],
      [33.95, -1.90, -0.30, 'catch',     1],
      [34.45, -1.65, -0.25, 'throw',     1],
      [35.00, -1.90, -0.25, 'follow',    1],
      [36.45, -1.95, -0.25, 'defend',    1],
      [36.80, -1.85, -0.20, 'celebrate', 1],
      [39.40, -1.75, -0.15, 'celebrate', 1]
    ],
    // T2 (3rd Teal hit -> out in Teal's top side strip along Maroon's half)
    T2: [
      [29.90,  6.60, -5.05, 'idle',     -1],
      [36.75,  6.60, -5.05, 'idle',     -1],
      [36.90,  6.55, -5.05, 'celebrate',-1],
      [39.40,  6.55, -5.05, 'celebrate',-1]
    ],
    // T3 (in Teal half)
    T3: [
      [29.90, -3.80,  2.15, 'defend',    1],
      [36.35, -3.40,  1.95, 'idle',      1],
      [36.85, -3.10,  1.75, 'celebrate', 1],
      [39.40, -2.90,  1.65, 'celebrate', 1]
    ],
    // T4 (2nd Teal hit -> out in Teal's bottom side strip along Maroon's half — well clear of B4 & B8 paths)
    T4: [
      [29.90,  6.20,  5.15, 'idle',     -1],
      [36.75,  6.20,  5.15, 'idle',     -1],
      [36.90,  6.15,  5.15, 'celebrate',-1],
      [39.40,  6.15,  5.15, 'celebrate',-1]
    ],
    // T5 (in Teal half)
    T5: [
      [29.90, -5.20, -2.05, 'defend',    1],
      [36.35, -4.80, -1.80, 'idle',      1],
      [36.85, -4.40, -1.60, 'celebrate', 1],
      [39.40, -4.10, -1.50, 'celebrate', 1]
    ],
    // T6 (1st Teal hit -> out in Teal's top side strip along Maroon's half — walked here before cut)
    T6: [
      [29.90,  3.40, -5.05, 'idle',      1],
      [36.75,  3.40, -5.05, 'idle',      1],
      [36.90,  3.45, -5.05, 'celebrate', 1],
      [39.40,  3.45, -5.05, 'celebrate', 1]
    ],
    // T7 (in Teal half)
    T7: [
      [29.90, -6.20,  1.20, 'defend',    1],
      [36.35, -5.80,  1.00, 'idle',      1],
      [36.85, -5.40,  0.90, 'celebrate', 1],
      [39.40, -5.10,  0.80, 'celebrate', 1]
    ],
    // T8: Teal keeper — sole occupant of right keeper zone (passes to T1, catches T1's missed shot at 35.55, lands decisive hit on B8 at 36.60!)
    T8: [
      [29.90, 10.30,  1.25, 'defend',   -1],
      [32.45,  9.55,  1.30, 'pickup',   -1],
      [32.75, 10.10,  1.25, 'catch',    -1],
      [33.00, 10.05,  1.20, 'throw',    -1],
      [33.55, 10.25,  1.15, 'follow',   -1],
      [34.80, 10.25,  0.45, 'defend',   -1],
      [35.55, 10.25,  0.35, 'catch',    -1],
      [35.85, 10.05,  0.35, 'throw',    -1],
      [36.40, 10.25,  0.40, 'follow',   -1],
      [36.75, 10.30,  0.35, 'idle',     -1],
      [36.90, 10.30,  0.35, 'celebrate',-1],
      [39.40, 10.30,  0.35, 'celebrate',-1]
    ],
    // Maroon players already out in Maroon's side strips (alternating top & bottom along Teal's half)
    // Top strip (3): B5 (-7.75), B2 (-5.15, walked here pre-cut), B7 (-2.55)
    // Bottom strip (3 -> 4): B1 (-7.90), B6 (-5.85), B3 (-3.80, walked here pre-cut), plus 7th hit B4 joining at (-1.80)
    B1: [
      [29.90, -7.90,  5.15, 'idle',      1],
      [36.75, -7.90,  5.15, 'idle',      1],
      [37.05, -7.90,  5.15, 'deflated',  1],
      [39.40, -7.90,  5.15, 'deflated',  1]
    ],
    B2: [
      [29.90, -5.15, -5.05, 'idle',      1],
      [36.75, -5.15, -5.05, 'idle',      1],
      [37.05, -5.15, -5.05, 'deflated',  1],
      [39.40, -5.15, -5.05, 'deflated',  1]
    ],
    B3: [
      [29.90, -3.80,  5.15, 'idle',      1],
      [36.75, -3.80,  5.15, 'idle',      1],
      [37.05, -3.80,  5.15, 'deflated',  1],
      [39.40, -3.80,  5.15, 'deflated',  1]
    ],
    // B4: 7th Maroon hit (last field player) -> hit at 31.50 -> walks cleanly outside near sideline into Maroon's bottom side strip (-1.80, 5.15)
    B4: [
      [29.90,  3.80,  0.50, 'defend',   -1],
      [31.05,  3.60,  0.40, 'defend',   -1],
      [31.50,  3.60,  0.40, 'hit',      -1],
      [31.95,  3.10,  1.45, 'deflated', -1],
      [32.65,  1.35,  5.10, 'idle',     -1],
      [33.45, -1.80,  5.15, 'idle',      1],
      [36.75, -1.80,  5.15, 'idle',      1],
      [37.05, -1.80,  5.15, 'deflated',  1],
      [39.40, -1.80,  5.15, 'deflated',  1]
    ],
    B5: [
      [29.90, -7.75, -5.05, 'idle',      1],
      [36.75, -7.75, -5.05, 'idle',      1],
      [37.05, -7.75, -5.05, 'deflated',  1],
      [39.40, -7.75, -5.05, 'deflated',  1]
    ],
    B6: [
      [29.90, -5.85,  5.15, 'idle',      1],
      [36.75, -5.85,  5.15, 'idle',      1],
      [37.05, -5.85,  5.15, 'deflated',  1],
      [39.40, -5.85,  5.15, 'deflated',  1]
    ],
    B7: [
      [29.90, -2.55, -5.05, 'idle',      1],
      [36.75, -2.55, -5.05, 'idle',      1],
      [37.05, -2.55, -5.05, 'deflated',  1],
      [39.40, -2.55, -5.05, 'deflated',  1]
    ],
    // B8: Maroon keeper (goalkeeper) — starts alone in left keeper zone, jogs cleanly around bottom apron into Maroon's half as last player (1 life), dodges T1's throw, then gets hit once by T8!
    B8: [
      [29.90,-10.35,  0.40, 'defend',    1],
      [31.60,-10.35,  0.60, 'reach',     1],
      [32.15, -9.15,  6.55, 'idle',      1],
      [33.50,  2.20,  6.45, 'idle',      1],
      [34.45,  4.20,  0.15, 'defend',   -1],
      [35.15,  4.25,  2.25, 'reach',    -1],
      [35.70,  4.20,  1.85, 'defend',    1],
      [36.25,  4.10,  0.95, 'defend',    1],
      [36.60,  4.10,  0.95, 'hit',       1],
      [37.10,  3.70,  1.10, 'deflated',  1],
      [39.40,  3.65,  1.15, 'deflated',  1]
    ]
  };

  // Precompute cumulative world path lengths per player track for smooth zero-jitter walkPhase
  function buildCumDistMap(tracks) {
    const map = {};
    const ids = Object.keys(tracks);
    for (let k = 0; k < ids.length; k++) {
      const id = ids[k];
      const keys = tracks[id];
      const cum = [0];
      for (let i = 1; i < keys.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(keys[i][1] - keys[i - 1][1], keys[i][2] - keys[i - 1][2]));
      }
      map[id] = cum;
    }
    return map;
  }
  const CUM_PRE = buildCumDistMap(TRACKS_PRE);
  const CUM_POST = buildCumDistMap(TRACKS_POST);

  // Single soft ball: physically continuous tracks (pre-cut & post-cut)
  // All direct hits land cleanly on the torso (z = 0.60 m), never near the head/face.
  const TEACHER_X = 0.0;
  const TEACHER_HOME_Y = -7.10;
  const TEACHER_JB_Y = -1.35;

  function teacherPosAt(t) {
    // Walks up to the center line for the jump ball, then steps straight back to her sideline spot out of everyone's path
    if (t < 0.55) {
      const u = clamp(t / 0.55, 0, 1);
      const s = smoothstep(u);
      const y = lerp(-2.15, TEACHER_JB_Y, s);
      const vy = (TEACHER_JB_Y - (-2.15)) * (6 * u * (1 - u)) / 0.55;
      return { x: TEACHER_X, y, speed: Math.abs(vy), dist: Math.abs(y - (-2.15)) };
    }
    if (t <= 1.44) {
      return { x: TEACHER_X, y: TEACHER_JB_Y, speed: 0, dist: 0.80 };
    }
    if (t < 3.15) {
      const u = clamp((t - 1.44) / 1.71, 0, 1);
      const s = smoothstep(u);
      const y = lerp(TEACHER_JB_Y, TEACHER_HOME_Y, s);
      const vy = (TEACHER_HOME_Y - TEACHER_JB_Y) * (6 * u * (1 - u)) / 1.71;
      return { x: TEACHER_X, y, speed: Math.abs(vy), dist: 0.80 + Math.abs(y - TEACHER_JB_Y) };
    }
    return { x: TEACHER_X, y: TEACHER_HOME_Y, speed: 0, dist: 0.80 + Math.abs(TEACHER_HOME_Y - TEACHER_JB_Y) };
  }

  function teacherHandAt(t) {
    const pos = teacherPosAt(t);
    const whBlend = smoothstep((t - 0.68) / 0.14) * (1 - smoothstep((t - 1.22) / 0.14));
    const liftBlend = smoothstep((t - 1.28) / 0.12);
    const breatheZ = Math.sin(t * 2.1) * 0.02;
    return {
      x: pos.x - 0.24 * whBlend,
      y: pos.y + 0.22 + 0.18 * liftBlend,
      z: 0.90 + 0.28 * liftBlend + breatheZ
    };
  }

  const BALL_TRACK_PRE = [
    // Jump ball: teacher walks to center line, whistles, tosses ball straight up between T1 & B1 -> T1 taps to T3!
    { type: 'teacherHeld', t0:  0.00, t1:  1.40 },
    { type: 'air',         t0:  1.40, t1:  2.25, from: { x: 0.00, y: -0.95, z: 1.18 }, to: { x: -0.16, y: 0.00, z: 2.45 }, peakZ: 2.65, isThrow: false },
    { type: 'air',         t0:  2.25, t1:  3.05, from: { x: -0.16, y: 0.00, z: 2.45 }, to: { holder: 'T3' }, peakZ: 2.70, isThrow: false },
    { type: 'held',        t0:  3.05, t1:  3.75, holder: 'T3' },
    // Free passing: T3 -> T8 -> T1 -> T8
    { type: 'air',         t0:  3.75, t1:  4.70, from: { holder: 'T3' }, to: { holder: 'T8' }, peakZ: 3.05, isThrow: false },
    { type: 'held',        t0:  4.70, t1:  4.95, holder: 'T8' },
    { type: 'air',         t0:  4.95, t1:  5.85, from: { holder: 'T8' }, to: { holder: 'T1' }, peakZ: 3.05, isThrow: false },
    { type: 'held',        t0:  5.85, t1:  6.10, holder: 'T1' },
    { type: 'air',         t0:  6.10, t1:  7.00, from: { holder: 'T1' }, to: { holder: 'T8' }, peakZ: 3.05, isThrow: false },
    { type: 'held',        t0:  7.00, t1:  7.45, holder: 'T8' },
    // DIRECT hit (no bounce!): T8 throws straight at B3's torso (z=0.60) -> hits at 8.25 -> drops to floor -> B3 goes to Maroon's bottom side strip!
    { type: 'air',         t0:  7.45, t1:  8.25, from: { holder: 'T8' }, to: { x: 4.75, y: 2.55, z: 0.60 }, peakZ: 1.45, isThrow: true },
    { type: 'rebound',     t0:  8.25, t1:  9.20, from: { x: 4.75, y: 2.55, z: 0.60 }, to: { x: 3.40, y: 1.55, z: 0.24 }, b1: 0.52, b2: 0.18 },
    { type: 'ground',      t0:  9.20, t1:  9.40, x0: 3.40, y0: 1.55, x1: 3.40, y1: 1.55 },
    { type: 'pickup',      t0:  9.40, t1:  9.70, x0: 3.40, y0: 1.55, holder: 'B1' },
    { type: 'held',        t0:  9.70, t1:  9.95, holder: 'B1' },
    // B1 passes to newly-out B3 in Maroon's bottom side strip (out player keeps playing from the sideline!)
    { type: 'air',         t0:  9.95, t1: 11.20, from: { holder: 'B1' }, to: { holder: 'B3' }, peakZ: 2.95, isThrow: false },
    { type: 'held',        t0: 11.20, t1: 11.65, holder: 'B3' },
    // Self-catch rule: B3 throws from Maroon's bottom side strip -> hits T4's torso (z=0.60) at 12.50 -> pops up -> T4 catches it HERSELF before floor at 13.40!
    { type: 'air',         t0: 11.65, t1: 12.50, from: { holder: 'B3' }, to: { x: -5.10, y: 1.40, z: 0.60 }, peakZ: 1.45, isThrow: true },
    { type: 'air',         t0: 12.50, t1: 13.40, from: { x: -5.10, y: 1.40, z: 0.60 }, to: { holder: 'T4' }, peakZ: 2.35, isThrow: false },
    { type: 'held',        t0: 13.40, t1: 15.05, holder: 'T4' },
    // Bounced ball does NOT count: T4 throws -> bounces on floor at (1.45, -1.55) -> touches B5's lower torso/hip (z=0.52) at 16.10 -> bounces away briskly
    { type: 'bounceThrow', t0: 15.05, t1: 16.10, from: { holder: 'T4' }, bounce: { x: 1.45, y: -1.55 }, to: { x: 4.45, y: -1.95, z: 0.52 }, uBounce: 0.55, peak1: 1.40, peak2: 0.85 },
    { type: 'rebound',     t0: 16.10, t1: 16.75, from: { x: 4.45, y: -1.95, z: 0.52 }, to: { x: 3.45, y: -1.75, z: 0.24 }, b1: 0.40, b2: 0.14 },
    { type: 'pickup',      t0: 16.75, t1: 17.05, x0: 3.45, y0: -1.75, holder: 'B5' },
    // B5 charges forward & steps over centre line at 18.00 ("Line! Ball over") -> holds & tosses ball to T5!
    { type: 'held',        t0: 17.05, t1: 18.65, holder: 'B5' },
    { type: 'air',         t0: 18.65, t1: 19.50, from: { holder: 'B5' }, to: { holder: 'T5' }, peakZ: 2.15, isThrow: false },
    { type: 'held',        t0: 19.50, t1: 19.95, holder: 'T5' },
    // Ricochet rule: T5 hits B2 first (20.75) -> ball ricochets in the air and touches B4 (21.30) -> ONLY B2 goes out (to Maroon's TOP side strip!), B4 stays on court!
    { type: 'air',         t0: 19.95, t1: 20.75, from: { holder: 'T5' }, to: { x: 4.15, y: 0.55, z: 0.60 }, peakZ: 1.45, isThrow: true },
    { type: 'air',         t0: 20.75, t1: 21.30, from: { x: 4.15, y: 0.55, z: 0.60 }, to: { x: 6.35, y: 1.45, z: 0.68 }, peakZ: 1.25, isThrow: true },
    { type: 'rebound',     t0: 21.30, t1: 22.15, from: { x: 6.35, y: 1.45, z: 0.68 }, to: { x: 7.10, y: 0.20, z: 0.24 }, b1: 0.44, b2: 0.16 },
    { type: 'ground',      t0: 22.15, t1: 22.20, x0: 7.10, y0: 0.20, x1: 7.10, y1: 0.20 },
    { type: 'pickup',      t0: 22.20, t1: 22.50, x0: 7.10, y0: 0.20, holder: 'B4' },
    { type: 'held',        t0: 22.50, t1: 22.80, holder: 'B4' },
    // B4 passes to B2 arriving on Maroon's TOP side strip -> B2 PASSES ACROSS Teal's half (over opponents' heads!) to B3 on Maroon's BOTTOM side strip -> B3 hits T6!
    { type: 'air',         t0: 22.80, t1: 23.80, from: { holder: 'B4' }, to: { holder: 'B2' }, peakZ: 3.10, isThrow: false },
    { type: 'held',        t0: 23.80, t1: 24.15, holder: 'B2' },
    { type: 'air',         t0: 24.15, t1: 25.20, from: { holder: 'B2' }, to: { holder: 'B3' }, peakZ: 3.35, isThrow: false },
    { type: 'held',        t0: 25.20, t1: 25.55, holder: 'B3' },
    // Hit from the side! B3 hits T6's torso (z=0.60) directly at 26.35 -> T6 goes to Teal's TOP side strip, B3 STAYS outside!
    { type: 'air',         t0: 25.55, t1: 26.35, from: { holder: 'B3' }, to: { x: -2.90, y: -2.05, z: 0.60 }, peakZ: 1.65, isThrow: true },
    { type: 'rebound',     t0: 26.35, t1: 27.35, from: { x: -2.90, y: -2.05, z: 0.60 }, to: { x: -4.60, y: -1.55, z: 0.24 }, b1: 0.52, b2: 0.18 },
    { type: 'ground',      t0: 27.35, t1: 27.55, x0: -4.60, y0: -1.55, x1: -4.60, y1: -1.55 },
    { type: 'pickup',      t0: 27.55, t1: 27.85, x0: -4.60, y0: -1.55, holder: 'T5' },
    { type: 'held',        t0: 27.85, t1: 29.90, holder: 'T5' }
  ];

  const BALL_TRACK_POST = [
    // T1 hits last Maroon field player B4 directly on torso (z=0.60) at 31.50
    { type: 'held',        t0: 29.90, t1: 30.75, holder: 'T1' },
    { type: 'air',         t0: 30.75, t1: 31.50, from: { holder: 'T1' }, to: { x: 3.60, y: 0.40, z: 0.60 }, peakZ: 1.75, isThrow: true },
    { type: 'rebound',     t0: 31.50, t1: 32.45, from: { x: 3.60, y: 0.40, z: 0.60 }, to: { x: 9.55, y: 1.30, z: 0.24 }, b1: 0.58, b2: 0.20 },
    { type: 'pickup',      t0: 32.45, t1: 32.75, x0: 9.55, y0: 1.30, holder: 'T8' },
    { type: 'held',        t0: 32.75, t1: 33.05, holder: 'T8' },
    // T8 passes back to T1 while Maroon Keeper B8 enters court as the last player
    { type: 'air',         t0: 33.05, t1: 33.95, from: { holder: 'T8' }, to: { holder: 'T1' }, peakZ: 2.95, isThrow: false },
    { type: 'held',        t0: 33.95, t1: 34.50, holder: 'T1' },
    // Tension beat: T1 fires straight at Keeper B8's spot; B8 swiftly dodges sideways and T8 catches cleanly in the right keeper zone!
    { type: 'air',         t0: 34.50, t1: 35.55, from: { holder: 'T1' }, to: { holder: 'T8' }, peakZ: 1.70, isThrow: true },
    { type: 'held',        t0: 35.55, t1: 35.90, holder: 'T8' },
    // Single decisive hit (Game over!): T8 fires from behind in the keeper zone -> hits Keeper B8 directly on torso (z=0.60) at 36.60!
    { type: 'air',         t0: 35.90, t1: 36.60, from: { holder: 'T8' }, to: { x: 4.10, y: 0.95, z: 0.60 }, peakZ: 1.65, isThrow: true },
    { type: 'rebound',     t0: 36.60, t1: 37.55, from: { x: 4.10, y: 0.95, z: 0.60 }, to: { x: 5.85, y: 1.65, z: 0.24 }, b1: 0.56, b2: 0.20 },
    { type: 'ground',      t0: 37.55, t1: 39.40, x0: 5.85, y0: 1.65, x1: 5.85, y1: 1.65 }
  ];

  // Precomputed deterministic confetti seeds (identical to Castleball)
  const CONFETTI_SEEDS = [];
  for (let i = 0; i < 68; i++) {
    const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 1.913) * 24634.6345;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 9.217) * 19384.2193;
    const r3 = s3 - Math.floor(s3);
    const palette = ['#0B9E9E', '#38BDF8', '#F59E0B', '#FB7185', '#FFFFFF', '#34D399'];
    CONFETTI_SEEDS.push({
      x0: 140 + r1 * 920,
      y0: -30 - r2 * 210,
      vy: 120 + r3 * 135,
      swayAmp: 16 + r2 * 28,
      swayFreq: 2.2 + r1 * 3.0,
      phase: r3 * Math.PI * 2,
      rotSpeed: (r1 - 0.5) * 9,
      w: 7 + (i % 4) * 2.2,
      h: 4.5 + ((i + 1) % 3) * 1.8,
      color: palette[i % palette.length]
    });
  }

  // Math helpers
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }
  function easeOutBack(u) {
    const c = clamp(u, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  }

  // 2. DRAMATIC TIME RATE (pure function of t)
  function getDramaticRate(t) {
    const peaks = [
      { c: OLAY.jumpTap,     w: 0.38, dip: 0.22 }, // Jump ball tap by T1
      { c: OLAY.b3Hit,       w: 0.45, dip: 0.28 }, // Direct hit on B3
      { c: OLAY.t4Catch,     w: 0.45, dip: 0.26 }, // T4 self-catch before floor
      { c: OLAY.b5BounceHit, w: 0.40, dip: 0.20 }, // Bounced ball hits B5 (no hit)
      { c: OLAY.lineFault,   w: 0.42, dip: 0.22 }, // B5 centre-line step
      { c: OLAY.b4Ricochet,  w: 0.45, dip: 0.24 }, // Ricochet hits B2 then touches B4
      { c: OLAY.passAcross + 0.50, w: 0.42, dip: 0.16 }, // Pass across Teal's half (top -> bottom strip)
      { c: OLAY.t6Hit,       w: 0.45, dip: 0.26 }, // B3 hits T6 from the side
      { c: OLAY.kingDodge,   w: 0.38, dip: 0.18 }, // Keeper B8 dodges T1's throw
      { c: OLAY.kingHit,     w: 0.55, dip: 0.34 }  // Keeper B8 hit once -> game over!
    ];
    let rate = 1.0;
    for (let i = 0; i < peaks.length; i++) {
      const d = (t - peaks[i].c) / peaks[i].w;
      rate -= peaks[i].dip * Math.exp(-d * d);
    }
    return clamp(rate, 0.62, 1.0);
  }

  function evalPlayerAt(meta, t) {
    const isPre = t < CUT_T;
    const keys = isPre ? TRACKS_PRE[meta.id] : TRACKS_POST[meta.id];
    const cumArr = isPre ? CUM_PRE[meta.id] : CUM_POST[meta.id];

    let segIdx = 0;
    let k0 = keys[0];
    let k1 = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i][0] && t <= keys[i + 1][0]) {
        segIdx = i;
        k0 = keys[i];
        k1 = keys[i + 1];
        break;
      }
    }
    if (t <= keys[0][0]) { segIdx = 0; k0 = keys[0]; k1 = keys[0]; }
    if (t >= keys[keys.length - 1][0]) { segIdx = keys.length - 1; k0 = keys[keys.length - 1]; k1 = k0; }

    const dt = k1[0] - k0[0];
    let x = k0[1], y = k0[2], vx = 0, vy = 0;
    let pose = k0[3];
    let facing = k0[4];
    let smoothFacing = k0[4];
    let cumDist = cumArr[segIdx] || 0;
    const poseWeights = {
      idle: 0, pickup: 0, catch: 0, throw: 0, follow: 0,
      defend: 0, reach: 0, jumpball: 0, hit: 0, celebrate: 0, deflated: 0
    };

    if (dt > 0.0001) {
      const u = clamp((t - k0[0]) / dt, 0, 1);
      const s = smoothstep(u);
      const dsdt = (6 * u * (1 - u)) / dt;
      const dx = k1[1] - k0[1];
      const dy = k1[2] - k0[2];
      x = lerp(k0[1], k1[1], s);
      y = lerp(k0[2], k1[2], s);
      vx = dx * dsdt;
      vy = dy * dsdt;
      cumDist += Math.hypot(dx, dy) * s;

      pose = u > 0.72 ? k1[3] : k0[3];
      facing = u > 0.5 ? k1[4] : k0[4];

      // C1-smooth facing turn and pose crossfade (zero discrete pops at 1/120s)
      const faceBlend = smoothstep((u - 0.30) / 0.40);
      smoothFacing = lerp(k0[4], k1[4], faceBlend);
      const pBlend = (k0[3] === 'throw' && k1[3] === 'follow')
        ? smoothstep((u - 0.06) / 0.48)
        : smoothstep((u - 0.48) / 0.44);
      poseWeights[k0[3]] = (poseWeights[k0[3]] || 0) + (1 - pBlend);
      poseWeights[k1[3]] = (poseWeights[k1[3]] || 0) + pBlend;
    } else {
      poseWeights[k0[3]] = 1;
    }

    const speed = Math.hypot(vx, vy);

    // Cumulative-path walkPhase: C1-smooth, tied directly to distance walked, zero jitter at 1/120s
    const pIdx = (meta.team === 'bd' ? 8 : 0) + (meta.num - 1);
    const walkPhase = cumDist * 3.85 + pIdx * 1.37;

    let jumpZ = 0;
    if (pose === 'celebrate') {
      const hop = Math.abs(Math.sin(t * 5.6 + meta.num * 0.85));
      jumpZ = hop * 0.40;
    }

    const rawHop = t * 1.9 + meta.num * 0.27;
    const hp = ((rawHop % 1) + 1) % 1;
    const celebHopZ = 4 * hp * (1 - hp) * 0.44;
    let jumpBallZ = 0;
    if ((meta.id === 'T1' || meta.id === 'B1') && t >= 1.78 && t <= 2.72) {
      const ju = clamp((t - 1.78) / 0.94, 0, 1);
      const peakH = meta.id === 'T1' ? 0.90 : 0.70;
      jumpBallZ = Math.sin(ju * Math.PI) * peakH;
    }
    const smoothJumpZ = poseWeights.celebrate * celebHopZ
      + poseWeights.hit * 0.14
      + poseWeights.reach * 0.08
      + jumpBallZ;

    const vxScreen = vx * COS_A - vy * SIN_A;
    const vxScreenPx = vxScreen * SCALE_X;
    const vyScreenPx = (vx * SIN_A + vy * COS_A) * SCALE_Y;
    const screenSpeedS = Math.hypot(vxScreenPx, vyScreenPx) / 45.5;
    const runAmp = clamp(screenSpeedS / 2.9, 0, 0.78);

    return {
      id: meta.id,
      team: meta.team,
      num: meta.num,
      skin: meta.skin,
      hair: meta.hair,
      style: meta.style,
      acc: meta.acc || null,
      accColor: meta.accColor || null,
      isKeeper: !!meta.isKeeper,
      x,
      y,
      vx,
      vy,
      speed,
      facing,
      pose,
      walkPhase,
      jumpZ,
      anim: {
        poseWeights,
        smoothFacing,
        jumpZ: smoothJumpZ,
        runAmp,
        vxScreen
      },
      t
    };
  }

  function getHandWorld(p) {
    // Matches exact drawn hand coordinates in drawPlayer so the ball stays in the correct hand and never covers the face.
    // catch: chest-height front hands (z=0.84, x=+0.31*dir); throw: cocked throwing hand behind shoulder (z=1.16, x=-0.38*dir);
    // follow: extended release hand (z=1.00, x=+0.42*dir); pickup: low front hands (z=0.56, x=+0.33*dir).
    const dir = p.anim ? p.anim.smoothFacing : (p.facing >= 0 ? 1 : -1);
    const w = p.anim ? p.anim.poseWeights : null;
    const jz = p.anim ? p.anim.jumpZ : p.jumpZ;
    let xOff = dir * 0.31;
    let zOff = 0.84 + jz;
    if (w) {
      const wRest = Math.max(0, 1 - w.throw - w.catch - w.pickup - w.follow);
      xOff = dir * (0.31 * wRest + 0.31 * w.catch - 0.38 * w.throw + 0.42 * w.follow + 0.33 * w.pickup);
      zOff = 0.84 * wRest + 0.84 * w.catch + 1.16 * w.throw + 1.00 * w.follow + 0.56 * w.pickup + jz;
    } else if (p.pose === 'throw') {
      xOff = -dir * 0.38;
      zOff = 1.16 + jz;
    } else if (p.pose === 'follow') {
      xOff = dir * 0.42;
      zOff = 1.00 + jz;
    } else if (p.pose === 'catch') {
      xOff = dir * 0.31;
      zOff = 0.84 + jz;
    } else if (p.pose === 'pickup') {
      xOff = dir * 0.33;
      zOff = 0.56 + jz;
    }
    return { x: p.x + xOff, y: p.y + 0.08, z: zOff };
  }

  function evalArc(p0, p1, peakZ, u) {
    const c = clamp(u, 0, 1);
    const x = lerp(p0.x, p1.x, c);
    const y = lerp(p0.y, p1.y, c);
    const baseZ = lerp(p0.z, p1.z, c);
    const lift = 4 * c * (1 - c) * Math.max(0, peakZ - Math.max(p0.z, p1.z) * 0.5);
    return { x, y, z: Math.max(0.24, baseZ + lift) };
  }

  function evalBall(t, playerMap) {
    const segments = t < CUT_T ? BALL_TRACK_PRE : BALL_TRACK_POST;

    function handOf(id, atT) {
      const meta = PLAYER_META.find(m => m.id === id);
      const p = Math.abs(atT - t) < 0.0001 ? playerMap[id] : evalPlayerAt(meta, atT);
      return getHandWorld(p);
    }
    function resolveEndpoint(ep, atT) {
      if (ep.holder) return handOf(ep.holder, atT);
      return { x: ep.x, y: ep.y, z: ep.z };
    }

    let seg = segments[segments.length - 1];
    for (let i = 0; i < segments.length; i++) {
      if (t >= segments[i].t0 && t <= segments[i].t1) {
        seg = segments[i];
        break;
      }
    }
    if (t < segments[0].t0) seg = segments[0];

    const dt = Math.max(0.0001, seg.t1 - seg.t0);
    const u = clamp((t - seg.t0) / dt, 0, 1);

    let x = 0, y = 0, z = 0.24, state = 'ground', isThrow = false, holder = null;
    const trail = [];

    if (seg.type === 'teacherHeld') {
      const th = teacherHandAt(t);
      x = th.x;
      y = th.y;
      z = th.z;
      state = 'held';
      holder = 'TEACHER';
    } else if (seg.type === 'ground') {
      const s = smoothstep(u);
      x = lerp(seg.x0, seg.x1, s);
      y = lerp(seg.y0, seg.y1, s);
      z = 0.24;
      state = 'ground';
    } else if (seg.type === 'roll') {
      // Smooth floor roll (rolling ball does not count as a hit)
      const s = 1 - Math.pow(1 - u, 1.35);
      x = lerp(seg.x0, seg.x1, s);
      y = lerp(seg.y0, seg.y1, s);
      z = 0.24;
      state = 'roll';
      for (let k = 1; k <= 4; k++) {
        const uk = u - k * 0.07;
        if (uk > 0) {
          const sk = 1 - Math.pow(1 - uk, 1.35);
          trail.push({ x: lerp(seg.x0, seg.x1, sk), y: lerp(seg.y0, seg.y1, sk), z: 0.24 });
        }
      }
    } else if (seg.type === 'pickup') {
      const h1 = handOf(seg.holder, seg.t1);
      const s = smoothstep(u);
      x = lerp(seg.x0, h1.x, s);
      y = lerp(seg.y0, h1.y, s);
      z = lerp(0.24, h1.z, s);
      state = 'held';
      holder = seg.holder;
    } else if (seg.type === 'held') {
      const h = handOf(seg.holder, t);
      x = h.x; y = h.y; z = h.z;
      state = 'held';
      holder = seg.holder;
    } else if (seg.type === 'air') {
      const p0 = resolveEndpoint(seg.from, seg.t0);
      const p1 = resolveEndpoint(seg.to, seg.t1);
      const pos = evalArc(p0, p1, seg.peakZ, u);
      x = pos.x; y = pos.y; z = pos.z;
      state = 'air';
      isThrow = !!seg.isThrow;
      const steps = isThrow ? 5 : 4;
      const stepU = isThrow ? 0.055 : 0.06;
      for (let k = 1; k <= steps; k++) {
        const uk = u - k * stepU;
        if (uk > 0) trail.push(evalArc(p0, p1, seg.peakZ, uk));
      }
    } else if (seg.type === 'bounceThrow') {
      const p0 = resolveEndpoint(seg.from, seg.t0);
      const pb = { x: seg.bounce.x, y: seg.bounce.y, z: 0.24 };
      const p1 = resolveEndpoint(seg.to, seg.t1);
      const ub = seg.uBounce || 0.54;
      const evalBouncePos = uu => {
        if (uu <= ub) {
          return evalArc(p0, pb, seg.peak1 || 1.5, uu / ub);
        }
        return evalArc(pb, p1, seg.peak2 || 1.2, (uu - ub) / (1 - ub));
      };
      const pos = evalBouncePos(u);
      x = pos.x; y = pos.y; z = pos.z;
      state = 'air';
      isThrow = true;
      for (let k = 1; k <= 5; k++) {
        const uk = u - k * 0.05;
        if (uk > 0) trail.push(evalBouncePos(uk));
      }
    } else if (seg.type === 'rebound') {
      const p0 = resolveEndpoint(seg.from, seg.t0);
      const p1 = resolveEndpoint(seg.to, seg.t1);
      const s = 1 - Math.pow(1 - u, 1.85);
      x = lerp(p0.x, p1.x, s);
      y = lerp(p0.y, p1.y, s);
      if (u < 0.48) {
        const b = u / 0.48;
        z = 0.24 + 4 * b * (1 - b) * (seg.b1 || 0.65) + (1 - b) * Math.max(0, p0.z - 0.24);
      } else if (u < 0.80) {
        const b = (u - 0.48) / 0.32;
        z = 0.24 + 4 * b * (1 - b) * (seg.b2 || 0.20);
      } else {
        z = 0.24;
      }
      state = u < 0.80 ? 'bounce' : 'ground';
    }

    return {
      x,
      y,
      z,
      state,
      isThrow,
      holder,
      trail,
      spin: t * (state === 'air' ? 11.0 : state === 'roll' ? 9.5 : state === 'bounce' ? 7.0 : 0.0)
    };
  }

  function evalTeacher(t, focusX) {
    // Adult PE teacher: walks to center line for jump ball, whistles & tosses straight up, then steps back to sideline spot
    const pos = teacherPosAt(t);
    const holdingBall = t < OLAY.jumpToss;
    const tossingBall = t >= OLAY.jumpToss && t <= 1.75;
    const whistling =
      (t >= OLAY.startWhis && t <= 1.25) ||   // Jump-ball start whistle at center line
      (t >= OLAY.lineFault && t <= 18.70) ||  // Short whistle for centre-line turnover
      t >= 36.75;                              // Long final whistle
    const lookDir = clamp(focusX / 8.0, -1, 1);
    const wave = Math.sin(t * 2.2) * 0.5 + Math.sin(t * 1.1 + 0.8) * 0.5;
    const walkAmp = clamp(pos.speed / 2.8, 0, 1);
    const walkPhase = pos.dist * 3.6;
    return {
      x: pos.x,
      y: pos.y,
      lookDir,
      holdingBall,
      tossingBall,
      whistling,
      walkAmp,
      walkPhase,
      isFinale: t >= 36.75,
      wave,
      t
    };
  }

  // 3. BADGES & STATUS (single callout badge at a time)
  function evalBadge(t, players) {
    function popAlphaScale(t0, t1) {
      const fadeIn = clamp((t - t0) / 0.18, 0, 1);
      const fadeOut = clamp((t1 - t) / 0.20, 0, 1);
      return {
        alpha: Math.min(fadeIn, fadeOut),
        scale: 0.72 + 0.28 * easeOutBack(clamp((t - t0) / 0.24, 0, 1))
      };
    }

    // 1. Jump ball at center line (top-center so teacher, ball & jumping captains stay completely unobstructed)
    if (t >= 0.60 && t <= 2.68) {
      const p = popAlphaScale(0.60, 2.68);
      return { text: T('havaB'), mode: 'center', accent: '#D97706', alpha: p.alpha, scale: p.scale };
    }
    // 2. Play starts after tap to teammate
    if (t >= 2.75 && t <= 3.65) {
      const p = popAlphaScale(2.75, 3.65);
      return { text: T('basla'), mode: 'center', accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 3. Free passing
    if (t >= 3.95 && t <= 6.80) {
      const p = popAlphaScale(3.95, 6.80);
      return { text: T('serbestPas'), mode: 'world', wx: 3.6, wy: 0.4, wz: 2.85, accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 4. B3 Direct Hit! (anchored cleanly to B3's hit spot, clear of B1's head)
    if (t >= OLAY.b3Hit && t <= 9.85) {
      const p = popAlphaScale(OLAY.b3Hit, 9.85);
      return { text: T('vuruldu'), mode: 'world', wx: 4.85, wy: 2.55, wz: 2.15, accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 5. Self-catch by T4! (only the hit player can catch it before the floor)
    if (t >= 13.35 && t <= 14.85) {
      const p = popAlphaScale(13.35, 14.85);
      const t4 = players.T4;
      return { text: T('tuttuB'), mode: 'world', wx: t4.x, wy: t4.y, wz: 2.25, accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 6. Bounced ball doesn't count! (offset cleanly right of B5, clear of teacher)
    if (t >= OLAY.b5BounceHit && t <= 17.65) {
      const p = popAlphaScale(OLAY.b5BounceHit, 17.65);
      const b5 = players.B5;
      return { text: T('sekenB'), mode: 'world', wx: b5.x + 0.55, wy: b5.y + 0.25, wz: 2.05, accent: '#4B5563', alpha: p.alpha, scale: p.scale };
    }
    // 7. Centre line turnover (B5 steps over centre line)
    if (t >= OLAY.lineFault && t <= 19.55) {
      const p = popAlphaScale(OLAY.lineFault, 19.55);
      return { text: T('cizgiB'), mode: 'world', wx: -0.35, wy: -1.15, wz: 2.15, accent: '#EA580C', alpha: p.alpha, scale: p.scale };
    }
    // 8. Ricochet rule! Ball hits B2 then touches B4 -> only the first one is out!
    if (t >= 21.25 && t <= 23.45) {
      const p = popAlphaScale(21.25, 23.45);
      return { text: T('ilkVurulanB'), mode: 'center', accent: '#D97706', alpha: p.alpha, scale: p.scale };
    }
    // 9. Pass across! B2 (Maroon's top side strip) passes across Teal's half to B3 (bottom side strip)
    if (t >= 24.10 && t <= 25.60) {
      const p = popAlphaScale(24.10, 25.60);
      return { text: T('pasKarsiB'), mode: 'world', wx: 1.45, wy: -0.95, wz: 2.25, accent: '#9B1D42', alpha: p.alpha, scale: p.scale };
    }
    // 10. Hit from the side! B3 hits T6 from Maroon's bottom side strip and stays outside
    if (t >= 26.40 && t <= 28.45) {
      const p = popAlphaScale(26.40, 28.45);
      const b3 = players.B3;
      return { text: T('yandanVurdu'), mode: 'world', wx: b3.x + 1.05, wy: b3.y + 0.10, wz: 2.00, accent: '#9B1D42', alpha: p.alpha, scale: p.scale };
    }
    // 11. Time skip
    if (t >= 29.10 && t <= 30.65) {
      const p = popAlphaScale(29.10, 30.65);
      return { text: T('sonra'), mode: 'center', accent: '#4B5563', alpha: p.alpha, scale: p.scale };
    }
    // 12. B4 Hit! (last Maroon field player)
    if (t >= OLAY.b4Hit && t <= 32.30) {
      const p = popAlphaScale(OLAY.b4Hit, 32.30);
      return { text: T('vuruldu'), mode: 'world', wx: 3.6, wy: 0.4, wz: 2.15, accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 13. Keeper enters as Maroon's last player!
    if (t >= OLAY.kingEnter && t <= 34.55) {
      const p = popAlphaScale(OLAY.kingEnter, 34.55);
      const b8 = players.B8;
      return { text: T('kaleciB'), mode: 'world', wx: b8.x, wy: b8.y, wz: 2.25, accent: '#D97706', alpha: p.alpha, scale: p.scale };
    }
    // 14. Keeper hit once -> game over!
    if (t >= OLAY.kingHit && t <= 37.45) {
      const p = popAlphaScale(OLAY.kingHit, 37.45);
      const b8 = players.B8;
      return { text: T('vuruldu'), mode: 'world', wx: b8.x, wy: b8.y, wz: 2.25, accent: '#0B9E9E', alpha: p.alpha, scale: p.scale };
    }
    // 15. Teal team wins!
    if (t >= 37.50 && t <= DURATION) {
      const p = popAlphaScale(37.50, DURATION + 0.40);
      return { text: T('kazandi'), mode: 'center', accent: '#0B9E9E', victory: true, alpha: p.alpha, scale: p.scale };
    }
    return null;
  }

  function evalStatusAndRule(t) {
    const dn = T('dn');
    let ruleIdx = 0;
    for (let i = RULES.length - 1; i >= 0; i--) {
      if (t >= RULES[i].startT) { ruleIdx = i; break; }
    }
    let statusText;
    if (t < 2.65)       statusText = dn[0];
    else if (t < 3.70)  statusText = dn[1];
    else if (t < 7.10)  statusText = dn[2];
    else if (t < 11.10) statusText = dn[3];
    else if (t < 14.80) statusText = dn[4];
    else if (t < 17.75) statusText = dn[5];
    else if (t < 19.70) statusText = dn[6];
    else if (t < 23.50) statusText = dn[7];
    else if (t < 25.60) statusText = dn[8];
    else if (t < 28.95) statusText = dn[9];
    else if (t < 30.70) statusText = dn[10];
    else if (t < 35.70) statusText = dn[11];
    else                statusText = dn[12];
    return { ruleIdx, statusText };
  }

  // 4. PURE STATE COMPUTATION
  function computeState(tRaw) {
    const t = clamp(tRaw, 0, DURATION);

    const playersList = [];
    const playerMap = {};
    for (let i = 0; i < PLAYER_META.length; i++) {
      const p = evalPlayerAt(PLAYER_META[i], t);
      playersList.push(p);
      playerMap[p.id] = p;
    }

    // Active players on court per team (no coming back in; king enters as last player with 1 life)
    let kalanTq = 7;
    let kalanBd = 7;
    let kingInBd = false;
    if (t < CUT_T) {
      if (t >= OLAY.b3Hit) kalanBd--;   // B3 hit -> side out-zone
      if (t >= OLAY.t6Hit) kalanTq--;   // T6 hit -> side out-zone (B3 stays outside)
      if (t >= OLAY.b2Hit) kalanBd--;   // B2 hit first in ricochet -> side out-zone (B4 stays!)
    } else {
      kalanTq = 4;                      // T1, T3, T5, T7 on court (+ T8 in kale)
      kalanBd = 1;                      // B4 left on court (+ B8 king in kale)
      if (t >= OLAY.b4Hit) kalanBd = 0; // B4 hit -> Maroon field empty
      if (t >= OLAY.kingEnter) {
        kingInBd = true;
        kalanBd = t >= OLAY.kingHit ? 0 : 1; // King B8 enters as the last player; hit once -> 0
      }
    }

    const ball = evalBall(t, playerMap);
    const focusX = t < 2.6 ? 0 : ball.x;
    const focusY = t < 2.6 ? 0 : ball.y;

    const teacher = evalTeacher(t, focusX);
    const { ruleIdx, statusText } = evalStatusAndRule(t);
    const badge = evalBadge(t, playerMap);

    // Subtle visual highlights (baseline keeper zones; side out-zones for hit players)
    let kaleGlow = 0;
    if (t >= 3.5 && t <= 5.7) {
      kaleGlow = Math.sin(clamp((t - 3.5) / 2.2, 0, 1) * Math.PI);
    } else if (t >= 31.7 && t <= 34.1) {
      kaleGlow = Math.sin(clamp((t - 31.7) / 2.4, 0, 1) * Math.PI) * 0.75;
    }

    let sideGlow = 0;
    if (t >= 8.5 && t <= 11.4) {
      sideGlow = Math.sin(clamp((t - 8.5) / 2.9, 0, 1) * Math.PI) * 0.85;
    } else if (t >= 21.0 && t <= 23.6) {
      sideGlow = Math.sin(clamp((t - 21.0) / 2.6, 0, 1) * Math.PI) * 0.80;
    } else if (t >= 23.8 && t <= 27.6) {
      sideGlow = Math.sin(clamp((t - 23.8) / 3.8, 0, 1) * Math.PI) * 0.90;
    }

    let jumpBallGlow = 0;
    if (t >= 0.45 && t <= 2.65) {
      jumpBallGlow = Math.sin(clamp((t - 0.45) / 2.20, 0, 1) * Math.PI);
    }

    let lineFaultGlow = 0;
    if (t >= 17.85 && t <= 19.55) {
      lineFaultGlow = Math.sin(clamp((t - 17.85) / 1.70, 0, 1) * Math.PI);
    }

    // Comic effects (bounce ring, torso-height hit bursts, self-catch halo, jump-ball tap spark)
    const effects = [];
    if (t >= OLAY.jumpTap && t <= OLAY.jumpTap + 0.55) {
      effects.push({ type: 'spark', x: -0.16, y: 0.0, z: 2.45, prog: (t - OLAY.jumpTap) / 0.55, color: COLORS.tq });
    }
    if (t >= OLAY.b3Hit && t <= OLAY.b3Hit + 0.75) {
      effects.push({ type: 'impact', x: 4.75, y: 2.55, z: 0.60, prog: (t - OLAY.b3Hit) / 0.75, big: false });
    }
    if (t >= OLAY.t4Hit && t <= OLAY.t4Hit + 0.60) {
      effects.push({ type: 'impact', x: -5.10, y: 1.40, z: 0.60, prog: (t - OLAY.t4Hit) / 0.60, big: false });
    }
    if (t >= OLAY.t4Catch && t <= OLAY.t4Catch + 0.85) {
      effects.push({ type: 'catch', x: -4.45, y: 0.90, z: 0.90, prog: (t - OLAY.t4Catch) / 0.85, color: COLORS.tq });
    }
    if (t >= OLAY.bounce && t <= OLAY.bounce + 0.85) {
      effects.push({ type: 'bounce', x: 1.45, y: -1.55, z: 0.05, prog: (t - OLAY.bounce) / 0.85, color: '#D97706' });
    }
    if (t >= OLAY.b2Hit && t <= OLAY.b2Hit + 0.70) {
      effects.push({ type: 'impact', x: 4.15, y: 0.55, z: 0.60, prog: (t - OLAY.b2Hit) / 0.70, big: false });
    }
    if (t >= OLAY.b4Ricochet && t <= OLAY.b4Ricochet + 0.65) {
      effects.push({ type: 'impact', x: 6.35, y: 1.45, z: 0.68, prog: (t - OLAY.b4Ricochet) / 0.65, big: false });
    }
    if (t >= OLAY.t6Hit && t <= OLAY.t6Hit + 0.75) {
      effects.push({ type: 'impact', x: -2.90, y: -2.05, z: 0.60, prog: (t - OLAY.t6Hit) / 0.75, big: false });
    }
    if (t >= OLAY.b4Hit && t <= OLAY.b4Hit + 0.70) {
      effects.push({ type: 'impact', x: 3.60, y: 0.40, z: 0.60, prog: (t - OLAY.b4Hit) / 0.70, big: false });
    }
    if (t >= OLAY.kingHit && t <= OLAY.kingHit + 0.90) {
      effects.push({ type: 'impact', x: 4.10, y: 0.95, z: 0.60, prog: (t - OLAY.kingHit) / 0.90, big: true });
    }

    // Time-skip veil alpha around CUT_T (29.9)
    let transitionAlpha = 0;
    if (t >= 29.00 && t <= 30.80) {
      if (t < 29.55) {
        transitionAlpha = smoothstep((t - 29.00) / 0.55) * 0.84;
      } else if (t <= 30.25) {
        transitionAlpha = 0.84;
      } else {
        transitionAlpha = (1 - smoothstep((t - 30.25) / 0.55)) * 0.84;
      }
    }

    // Gentle camera tracking — keeps full 9×18 court, both keeper zones & teacher legible always
    let camPanX = 0;
    let camPanY = 0;
    let camZoom = 1.0;
    if (t >= 3.0 && t < 29.0) {
      const trackWeight = smoothstep((t - 3.0) / 1.4) * (1 - smoothstep((t - 28.2) / 0.8));
      camPanX = clamp(-focusX * 1.2, -14, 14) * trackWeight;
      camPanY = clamp(-focusY * 0.7, -5, 5) * trackWeight;
      camZoom = 1.0 + 0.025 * trackWeight;
    } else if (t >= 30.8) {
      const w = smoothstep((t - 30.8) / 1.1);
      camPanX = clamp(-focusX * 1.0, -12, 12) * w * (1 - smoothstep((t - 36.7) / 1.2));
      camZoom = 1.0 + 0.030 * w * (1 - 0.5 * smoothstep((t - 36.9) / 1.2));
    }

    // Deterministic victory confetti
    const confetti = [];
    if (t >= 36.75) {
      const dt = t - 36.75;
      for (let i = 0; i < CONFETTI_SEEDS.length; i++) {
        const s = CONFETTI_SEEDS[i];
        const py = s.y0 + dt * s.vy + 0.5 * 22 * dt * dt;
        const px = s.x0 + Math.sin(dt * s.swayFreq + s.phase) * s.swayAmp;
        if (py > -20 && py < STAGE_H + 30) {
          confetti.push({
            x: px,
            y: py,
            rot: s.phase + dt * s.rotSpeed,
            w: s.w,
            h: s.h,
            color: s.color,
            alpha: clamp((STAGE_H + 20 - py) / 90, 0, 1) * clamp(dt / 0.35, 0, 1)
          });
        }
      }
    }

    return {
      t,
      ruleIdx,
      statusText,
      kalanTq,
      kalanBd,
      kingInBd,
      players: playersList,
      playerMap,
      teacher,
      ball,
      badge,
      effects,
      confetti,
      kaleGlow,
      sideGlow,
      jumpBallGlow,
      lineFaultGlow,
      transitionAlpha,
      // Video yakın kadraj hook'u (sitede kullanılmıyor)
      camera: {
        zoom: camZoom * (window.VIDEO_YAKIN ? window.VIDEO_YAKIN[0] : 1),
        panX: camPanX,
        panY: camPanY + (window.VIDEO_YAKIN ? window.VIDEO_YAKIN[1] * STAGE_H : 0)
      }
    };
  }

  // 5. CANVAS & DRAWING FUNCTIONS
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');

  function proj(x, y, z = 0) {
    const sx = ORIGIN_X + (x * COS_A - y * SIN_A) * SCALE_X;
    const sy = ORIGIN_Y + (x * SIN_A + y * COS_A) * SCALE_Y - z * SCALE_Z;
    return { x: sx, y: sy };
  }

  function depthOf(x, y) {
    return x * SIN_A + y * COS_A;
  }

  function polyPath(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  function strokeWorldPolyline(pts, color, width, closed = false, dash = null) {
    ctx.save();
    ctx.beginPath();
    const p0 = proj(pts[0][0], pts[0][1], 0);
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < pts.length; i++) {
      const p = proj(pts[i][0], pts[i][1], 0);
      ctx.lineTo(p.x, p.y);
    }
    if (closed) ctx.closePath();
    if (dash) ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function strokeWorldArc(cx, cy, r, a0, a1, color, width, segs = 32) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = lerp(a0, a1, i / segs);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    strokeWorldPolyline(pts, color, width, false);
  }

  function drawGymEnvironment(state) {
    // Soft warm gym backdrop (extended so uniform aspect scaling never shows gaps)
    const bgGrad = ctx.createLinearGradient(0, -300, 0, STAGE_H + 300);
    bgGrad.addColorStop(0, '#EFE9DC');
    bgGrad.addColorStop(1, '#E5DCCB');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-600, -600, STAGE_W + 1200, STAGE_H + 1200);

    const wallX = -20.0;
    const wallY = -8.45;
    const floorMaxX = 24.0;
    const floorMaxY = 18.0;
    const wallH = 14.0;

    // Back-left wall
    const lw0 = proj(wallX, wallY, 0);
    const lw1 = proj(wallX, floorMaxY, 0);
    const lw2 = proj(wallX, floorMaxY, wallH);
    const lw3 = proj(wallX, wallY, wallH);
    const lwGrad = ctx.createLinearGradient(lw0.x, lw3.y, lw1.x, lw1.y);
    lwGrad.addColorStop(0, '#EAE2D3');
    lwGrad.addColorStop(1, '#DDD3C0');
    polyPath([lw0, lw1, lw2, lw3]);
    ctx.fillStyle = lwGrad;
    ctx.fill();

    // Back-right wall
    const rw0 = proj(wallX, wallY, 0);
    const rw1 = proj(floorMaxX, wallY, 0);
    const rw2 = proj(floorMaxX, wallY, wallH);
    const rw3 = proj(wallX, wallY, wallH);
    const rwGrad = ctx.createLinearGradient(rw0.x, rw3.y, rw1.x, rw1.y);
    rwGrad.addColorStop(0, '#F7F2E7');
    rwGrad.addColorStop(1, '#EDE5D5');
    polyPath([rw0, rw1, rw2, rw3]);
    ctx.fillStyle = rwGrad;
    ctx.fill();

    // Wooden lower wainscoting along both walls
    const wainH = 1.45;
    polyPath([
      proj(wallX, wallY, 0), proj(wallX, floorMaxY, 0),
      proj(wallX, floorMaxY, wainH), proj(wallX, wallY, wainH)
    ]);
    ctx.fillStyle = '#C9A477';
    ctx.fill();

    polyPath([
      proj(wallX, wallY, 0), proj(floorMaxX, wallY, 0),
      proj(floorMaxX, wallY, wainH), proj(wallX, wallY, wainH)
    ]);
    ctx.fillStyle = '#D7B589';
    ctx.fill();

    // Sporty wall accent stripes
    function drawWallStripe(z0, z1, colorL, colorR) {
      polyPath([
        proj(wallX, wallY, z0), proj(wallX, floorMaxY, z0),
        proj(wallX, floorMaxY, z1), proj(wallX, wallY, z1)
      ]);
      ctx.fillStyle = colorL;
      ctx.fill();
      polyPath([
        proj(wallX, wallY, z0), proj(floorMaxX, wallY, z0),
        proj(floorMaxX, wallY, z1), proj(wallX, wallY, z1)
      ]);
      ctx.fillStyle = colorR;
      ctx.fill();
    }
    drawWallStripe(1.45, 1.56, '#9B754B', '#AE885C');
    drawWallStripe(1.75, 2.02, 'rgba(11, 158, 158, 0.72)', 'rgba(11, 158, 158, 0.85)');
    drawWallStripe(2.08, 2.22, 'rgba(217, 119, 6, 0.65)', 'rgba(217, 119, 6, 0.78)');

    // High clerestory windows on back-right wall
    const winXs = [-12.0, -5.2, 1.6, 8.4];
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i], wx1 = wx0 + 4.2, wz0 = 2.95, wz1 = 4.65;
      const p0 = proj(wx0, wallY, wz0), p1 = proj(wx1, wallY, wz0);
      const p2 = proj(wx1, wallY, wz1), p3 = proj(wx0, wallY, wz1);
      const wg = ctx.createLinearGradient(p3.x, p3.y, p1.x, p1.y);
      wg.addColorStop(0, '#D6EEFA');
      wg.addColorStop(1, '#F7FCFF');
      polyPath([p0, p1, p2, p3]);
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = '#B8AD9B';
      ctx.lineWidth = 2;
      ctx.stroke();

      const xm = (wx0 + wx1) * 0.5, zm = (wz0 + wz1) * 0.5;
      ctx.beginPath();
      let a = proj(xm, wallY, wz0), b = proj(xm, wallY, wz1);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      a = proj(wx0, wallY, zm); b = proj(wx1, wallY, zm);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = '#C9BFAE';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Two clerestory windows on back-left wall
    const winYs = [-5.0, 1.2];
    for (let i = 0; i < winYs.length; i++) {
      const wy0 = winYs[i], wy1 = wy0 + 4.0;
      polyPath([
        proj(wallX, wy0, 2.95), proj(wallX, wy1, 2.95),
        proj(wallX, wy1, 4.65), proj(wallX, wy0, 4.65)
      ]);
      ctx.fillStyle = '#CFE7F5';
      ctx.fill();
      ctx.strokeStyle = '#AEA290';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Corner wall seam
    ctx.beginPath();
    ctx.moveTo(rw0.x, rw0.y);
    ctx.lineTo(rw3.x, rw3.y);
    ctx.strokeStyle = 'rgba(80, 66, 48, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Outer gym apron floor
    polyPath([
      proj(wallX, wallY, 0), proj(floorMaxX, wallY, 0),
      proj(floorMaxX, floorMaxY, 0), proj(wallX, floorMaxY, 0)
    ]);
    const apronGrad = ctx.createLinearGradient(120, 200, 1080, 620);
    apronGrad.addColorStop(0, '#D4AA74');
    apronGrad.addColorStop(1, '#C5965E');
    ctx.fillStyle = apronGrad;
    ctx.fill();

    // Main hardwood parquet across full playing zone (9×18 court + both kale strips)
    const playCorners = [
      proj(-KALE_OUT, -COURT_HY, 0),
      proj( KALE_OUT, -COURT_HY, 0),
      proj( KALE_OUT,  COURT_HY, 0),
      proj(-KALE_OUT,  COURT_HY, 0)
    ];
    ctx.save();
    polyPath(playCorners);
    ctx.clip();

    const floorGrad = ctx.createLinearGradient(140, 190, 1060, 620);
    floorGrad.addColorStop(0, '#ECCB95');
    floorGrad.addColorStop(0.5, '#E4BE82');
    floorGrad.addColorStop(1, '#D9AF70');
    ctx.fillStyle = floorGrad;
    ctx.fill();

    // Alternating subtle parquet wood strips along court length
    const stripCount = 12;
    const stripH = (COURT_HY * 2) / stripCount;
    for (let i = 0; i < stripCount; i++) {
      const y0 = -COURT_HY + i * stripH;
      const y1 = y0 + stripH;
      if (i % 2 === 0) {
        polyPath([
          proj(-KALE_OUT, y0, 0), proj(KALE_OUT, y0, 0),
          proj(KALE_OUT, y1, 0), proj(-KALE_OUT, y1, 0)
        ]);
        ctx.fillStyle = 'rgba(255, 245, 224, 0.14)';
        ctx.fill();
      }
      const sA = proj(-KALE_OUT, y0, 0);
      const sB = proj( KALE_OUT, y0, 0);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.strokeStyle = 'rgba(138, 92, 42, 0.11)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Soft daylight patches from clerestory windows
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i], wx1 = wx0 + 4.2;
      polyPath([
        proj(wx0, -4.5, 0), proj(wx1, -4.5, 0),
        proj(wx1 - 1.4, -0.6, 0), proj(wx0 - 1.4, -0.6, 0)
      ]);
      ctx.fillStyle = 'rgba(255, 252, 236, 0.14)';
      ctx.fill();
    }

    // Very subtle team half tints inside 9×18 court
    polyPath([
      proj(-COURT_HX, -COURT_HY, 0), proj(0, -COURT_HY, 0),
      proj(0, COURT_HY, 0), proj(-COURT_HX, COURT_HY, 0)
    ]);
    ctx.fillStyle = 'rgba(11, 158, 158, 0.06)';
    ctx.fill();

    polyPath([
      proj(0, -COURT_HY, 0), proj(COURT_HX, -COURT_HY, 0),
      proj(COURT_HX, COURT_HY, 0), proj(0, COURT_HY, 0)
    ]);
    ctx.fillStyle = 'rgba(155, 29, 66, 0.06)';
    ctx.fill();

    // KALE ZONES (behind EACH baseline — opposing team's goalkeeper & out players!)
    const kg = state.kaleGlow;
    // Left kale (behind Teal baseline): MAROON'S KALE
    polyPath([
      proj(-KALE_OUT, -COURT_HY, 0), proj(-COURT_HX, -COURT_HY, 0),
      proj(-COURT_HX,  COURT_HY, 0), proj(-KALE_OUT,  COURT_HY, 0)
    ]);
    ctx.fillStyle = `rgba(155, 29, 66, ${0.24 + 0.14 * kg})`;
    ctx.fill();

    // Right kale (behind Maroon baseline): TEAL'S KALE
    polyPath([
      proj(COURT_HX, -COURT_HY, 0), proj(KALE_OUT, -COURT_HY, 0),
      proj(KALE_OUT,  COURT_HY, 0), proj(COURT_HX,  COURT_HY, 0)
    ]);
    ctx.fillStyle = `rgba(11, 158, 158, ${0.24 + 0.14 * kg})`;
    ctx.fill();

    // Subtle perspective-projected "KALE" floor labels inside each kale strip
    function drawFloorKaleLabel(cx, cy, color) {
      const o = proj(cx, cy, 0);
      const vx = proj(cx, cy + 1, 0);   // along baseline (+y) -> text reading direction
      const vy = proj(cx - 1, cy, 0);   // perpendicular (-x) -> text up-to-down
      ctx.save();
      ctx.transform(vx.x - o.x, vx.y - o.y, vy.x - o.x, vy.y - o.y, o.x, o.y);
      ctx.font = '900 1.05px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KALE', 0, 0);
      ctx.restore();
    }
    drawFloorKaleLabel(-(COURT_HX + KALE_OUT) * 0.5, 0, `rgba(155, 29, 66, ${0.34 + 0.18 * kg})`);
    drawFloorKaleLabel( (COURT_HX + KALE_OUT) * 0.5, 0, `rgba(11, 158, 158, ${0.36 + 0.18 * kg})`);

    ctx.restore();

    // Subtle side out-zones just outside both sidelines of the OPPONENT's half (no text label; KALE stays on baseline only)
    const sg = state.sideGlow || 0;
    // Maroon's side out-zones (along Teal's half, x in [-COURT_HX, -SIDE_GAP])
    ctx.fillStyle = `rgba(155, 29, 66, ${0.14 + 0.10 * sg})`;
    polyPath([
      proj(-COURT_HX, -SIDE_OUT, 0), proj(-SIDE_GAP, -SIDE_OUT, 0),
      proj(-SIDE_GAP, -COURT_HY, 0), proj(-COURT_HX, -COURT_HY, 0)
    ]);
    ctx.fill();
    polyPath([
      proj(-COURT_HX, COURT_HY, 0), proj(-SIDE_GAP, COURT_HY, 0),
      proj(-SIDE_GAP, SIDE_OUT, 0), proj(-COURT_HX, SIDE_OUT, 0)
    ]);
    ctx.fill();

    // Teal's side out-zones (along Maroon's half, x in [SIDE_GAP, COURT_HX])
    ctx.fillStyle = `rgba(11, 158, 158, ${0.14 + 0.10 * sg})`;
    polyPath([
      proj(SIDE_GAP, -SIDE_OUT, 0), proj(COURT_HX, -SIDE_OUT, 0),
      proj(COURT_HX, -COURT_HY, 0), proj(SIDE_GAP, -COURT_HY, 0)
    ]);
    ctx.fill();
    polyPath([
      proj(SIDE_GAP, COURT_HY, 0), proj(COURT_HX, COURT_HY, 0),
      proj(COURT_HX, SIDE_OUT, 0), proj(SIDE_GAP, SIDE_OUT, 0)
    ]);
    ctx.fill();

    // Court & kale markings
    drawCourtMarkings(state);

    // Wooden gym benches flanking the teacher along far sideline
    drawGymBench();
  }

  function drawCourtMarkings(state) {
    const lineCol = 'rgba(255, 253, 247, 0.92)';

    // Dashed outer boundaries for the four side out-zones (hit players stand outside opponent's sidelines)
    const sg = state.sideGlow || 0;
    const bdSideCol = `rgba(155, 29, 66, ${0.56 + 0.24 * sg})`;
    const tqSideCol = `rgba(11, 158, 158, ${0.56 + 0.24 * sg})`;
    const sideW = 2.4 + sg * 0.9;
    strokeWorldPolyline([
      [-COURT_HX, -COURT_HY], [-COURT_HX, -SIDE_OUT], [-SIDE_GAP, -SIDE_OUT], [-SIDE_GAP, -COURT_HY]
    ], bdSideCol, sideW, false, [8, 6]);
    strokeWorldPolyline([
      [-COURT_HX, COURT_HY], [-COURT_HX, SIDE_OUT], [-SIDE_GAP, SIDE_OUT], [-SIDE_GAP, COURT_HY]
    ], bdSideCol, sideW, false, [8, 6]);
    strokeWorldPolyline([
      [SIDE_GAP, -COURT_HY], [SIDE_GAP, -SIDE_OUT], [COURT_HX, -SIDE_OUT], [COURT_HX, -COURT_HY]
    ], tqSideCol, sideW, false, [8, 6]);
    strokeWorldPolyline([
      [SIDE_GAP, COURT_HY], [SIDE_GAP, SIDE_OUT], [COURT_HX, SIDE_OUT], [COURT_HX, COURT_HY]
    ], tqSideCol, sideW, false, [8, 6]);

    // Stronger dashed outer boundaries for the two baseline kale strips (king's place)
    const kg = state.kaleGlow;
    strokeWorldPolyline([
      [-COURT_HX, -COURT_HY], [-KALE_OUT, -COURT_HY], [-KALE_OUT, COURT_HY], [-COURT_HX, COURT_HY]
    ], `rgba(155, 29, 66, ${0.74 + 0.24 * kg})`, 3.2 + kg * 1.2, false, [10, 6]);

    strokeWorldPolyline([
      [COURT_HX, -COURT_HY], [KALE_OUT, -COURT_HY], [KALE_OUT, COURT_HY], [COURT_HX, COURT_HY]
    ], `rgba(11, 158, 158, ${0.74 + 0.24 * kg})`, 3.2 + kg * 1.2, false, [10, 6]);

    // Subtle volleyball 3 m attack lines (faint, marks the 9×18 volleyball court heritage cleanly)
    strokeWorldPolyline([[-3.0, -COURT_HY], [-3.0, COURT_HY]], 'rgba(255, 253, 247, 0.36)', 1.5, false, [7, 7]);
    strokeWorldPolyline([[ 3.0, -COURT_HY], [ 3.0, COURT_HY]], 'rgba(255, 253, 247, 0.36)', 1.5, false, [7, 7]);

    // Volleyball-size 9×18 m court outer boundary (crisp white)
    strokeWorldPolyline([
      [-COURT_HX, -COURT_HY], [COURT_HX, -COURT_HY],
      [COURT_HX,  COURT_HY], [-COURT_HX,  COURT_HY]
    ], lineCol, 3.0, true);

    // Center line (bold white)
    strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], '#FFFFFF', 3.4);

    // Small center circle for jump ball
    strokeWorldArc(0, 0, 0.95, 0, Math.PI * 2, 'rgba(255, 253, 247, 0.65)', 1.8, 28);

    // Subtle golden highlight around center circle during jump ball
    if (state.jumpBallGlow > 0.01) {
      const g = state.jumpBallGlow;
      strokeWorldArc(0, 0, 1.25, 0, Math.PI * 2, `rgba(217, 119, 6, ${0.65 * g})`, 2.8, 32);
    }

    // Highlight centre line & step-over X during B5's centre-line turnover ("Line! Ball over")
    if (state.lineFaultGlow > 0.01) {
      const g = state.lineFaultGlow;
      strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], `rgba(234, 88, 12, ${0.42 * g})`, 11);
      strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], `rgba(234, 88, 12, ${0.95 * g})`, 4.0, false, [10, 6]);
      // Crisp orange-red X right where B5 stepped over the centre line
      const xp = proj(-0.42, -1.35, 0);
      ctx.save();
      ctx.strokeStyle = `rgba(234, 88, 12, ${0.95 * g})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(xp.x - 8, xp.y - 5); ctx.lineTo(xp.x + 8, xp.y + 5);
      ctx.moveTo(xp.x + 8, xp.y - 5); ctx.lineTo(xp.x - 8, xp.y + 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawGymBench() {
    // Two benches flanking the teacher along far sideline (well behind the running corridor)
    const benches = [
      { bx0: -8.6, bx1: -3.2 },
      { bx0:  3.2, bx1:  8.6 }
    ];
    const by0 = -8.00, by1 = -7.35;
    const bh = 0.55;

    for (let b = 0; b < benches.length; b++) {
      const bx0 = benches[b].bx0, bx1 = benches[b].bx1;
      polyPath([
        proj(bx0 + 0.15, by0 + 0.22, 0), proj(bx1 + 0.15, by0 + 0.22, 0),
        proj(bx1 + 0.15, by1 + 0.30, 0), proj(bx0 + 0.15, by1 + 0.30, 0)
      ]);
      ctx.fillStyle = 'rgba(65, 42, 18, 0.22)';
      ctx.fill();

      const legXs = [bx0 + 0.50, (bx0 + bx1) * 0.5, bx1 - 0.50];
      ctx.strokeStyle = '#5D4532';
      ctx.lineWidth = 4;
      for (let i = 0; i < legXs.length; i++) {
        const lx = legXs[i];
        const f0 = proj(lx, by1, 0), f1 = proj(lx, by1, bh);
        const b0 = proj(lx, by0, 0), b1 = proj(lx, by0, bh);
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y);
        ctx.moveTo(f0.x, f0.y); ctx.lineTo(f1.x, f1.y);
        ctx.stroke();
      }

      polyPath([
        proj(bx0, by1, bh - 0.12), proj(bx1, by1, bh - 0.12),
        proj(bx1, by1, bh), proj(bx0, by1, bh)
      ]);
      ctx.fillStyle = '#9F6D3F';
      ctx.fill();

      polyPath([
        proj(bx0, by0, bh), proj(bx1, by0, bh),
        proj(bx1, by1, bh), proj(bx0, by1, bh)
      ]);
      ctx.fillStyle = '#C9955B';
      ctx.fill();
      ctx.strokeStyle = '#7C5430';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  // Mushroom Ball style kid hair drawing (copied verbatim from Castleball with hair ties & headbands)
  function drawKidBackHair(hx, hy, hr, color, style, sway, outline) {
    if (style !== 'bob') return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = outline;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - hr * 0.96, hy - hr * 0.35);
    ctx.bezierCurveTo(
      hx - hr * 1.24 + sway * 0.6, hy + hr * 0.12,
      hx - hr * 1.26 + sway, hy + hr * 0.72,
      hx - hr * 0.96 + sway, hy + hr * 0.96
    );
    ctx.quadraticCurveTo(hx - hr * 0.62 + sway * 0.5, hy + hr * 1.06, hx - hr * 0.45, hy + hr * 0.82);
    ctx.quadraticCurveTo(hx, hy + hr * 0.58, hx + hr * 0.45, hy + hr * 0.82);
    ctx.quadraticCurveTo(hx + hr * 0.62 + sway * 0.5, hy + hr * 1.06, hx + hr * 0.96 + sway, hy + hr * 0.96);
    ctx.bezierCurveTo(
      hx + hr * 1.26 + sway, hy + hr * 0.72,
      hx + hr * 1.24 + sway * 0.6, hy + hr * 0.12,
      hx + hr * 0.96, hy - hr * 0.35
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawKidHair(hx, hy, hr, color, style, sf, outline, acc, accColor) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.2, outline * 0.88);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (style === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(hx - hr * 0.99, hy - hr * 0.22);
      ctx.quadraticCurveTo(hx - hr * 0.96, hy - hr * 0.72, hx - hr * 0.75, hy - hr * 1.12);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.quadraticCurveTo(hx + hr * 0.96, hy - hr * 0.72, hx + hr * 0.99, hy - hr * 0.22);
      ctx.quadraticCurveTo(hx, hy - hr * 0.46, hx - hr * 0.99, hy - hr * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'puffs') {
      ctx.beginPath();
      ctx.arc(hx - hr * 0.78, hy - hr * 0.68, hr * 0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.78, hy - hr * 0.68, hr * 0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.18, hr * 1.04, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(hx, hy - hr * 0.45, hx - hr * 1.03, hy - hr * 0.18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(hx + side * hr * 0.62, hy - hr * 0.58);
          ctx.rotate(side * 0.92);
          ctx.beginPath();
          ctx.ellipse(0, 0, hr * 0.40, hr * 0.22, 0, 0, Math.PI * 2);
          ctx.fillStyle = accColor;
          ctx.fill();
          ctx.lineWidth = Math.max(1.0, outline * 0.65);
          ctx.strokeStyle = '#261E1A';
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-hr * 0.08, -hr * 0.05, hr * 0.14, hr * 0.065, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (style === 'buns') {
      ctx.beginPath();
      ctx.arc(hx - hr * 0.72, hy - hr * 0.84, hr * 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.72, hy - hr * 0.84, hr * 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.02, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(hx + side * hr * 0.60, hy - hr * 0.72);
          ctx.rotate(side * 0.78);
          ctx.beginPath();
          ctx.ellipse(0, 0, hr * 0.37, hr * 0.21, 0, 0, Math.PI * 2);
          ctx.fillStyle = accColor;
          ctx.fill();
          ctx.lineWidth = Math.max(1.0, outline * 0.65);
          ctx.strokeStyle = '#261E1A';
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-hr * 0.07, -hr * 0.05, hr * 0.13, hr * 0.06, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (style === 'curly') {
      const curls = [
        [-0.78, -0.44, 0.40], [-0.44, -0.84, 0.44], [0.04, -0.96, 0.46],
        [ 0.50, -0.82, 0.43], [ 0.80, -0.42, 0.39]
      ];
      ctx.fillStyle = '#261E1A';
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr + ctx.lineWidth, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = color;
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.05, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(hx + sf * hr * 0.18, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.06);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (acc === 'headband' && accColor) {
        const hbY = hy - hr * 0.16, hbR = hr * 0.94;
        const a0 = Math.PI * 1.14, a1 = Math.PI * 1.86;
        ctx.beginPath();
        ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = hr * 0.34 + outline * 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = accColor;
        ctx.lineWidth = hr * 0.30;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hbY, hbR + hr * 0.03, Math.PI * 1.28, Math.PI * 1.54);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = Math.max(1.0, hr * 0.085);
        ctx.stroke();
      }
    } else {
      const sweep = style === 'wavy' ? sf * hr * 0.24 : 0;
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx + sweep, hy - hr * 0.44, hx - hr * 1.02, hy - hr * 0.16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlayer(p) {
    const foot = proj(p.x, p.y, 0);
    const anim = p.anim;
    const w = anim.poseWeights;
    const sf = anim.smoothFacing;
    const tRight = (sf + 1) * 0.5;
    const t = p.t || 0;

    // Mushroom Ball scale factor tuned cleanly for 16 players on a 9×18 m court (~59 px tall)
    const S = 45.5;
    const outline = S * 0.048;
    const INK = '#261E1A';

    const jumpZ = anim.jumpZ;
    const jumpPx = jumpZ * SCALE_Z;

    // 1. Grounded soft shadow
    ctx.save();
    const shScale = clamp(1 - jumpZ * 0.35, 0.52, 1);
    ctx.fillStyle = `rgba(38, 28, 20, ${0.24 * shScale})`;
    ctx.beginPath();
    ctx.ellipse(foot.x, foot.y, S * 0.36 * shScale, S * 0.18 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(foot.x, foot.y - jumpPx);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const runAmp = anim.runAmp;
    const swing = Math.sin(p.walkPhase) * runAmp;
    const bob = Math.abs(Math.sin(p.walkPhase)) * runAmp * S * 0.065;

    const teamOff = p.team === 'bd' ? 2.1 : 0;
    const idleBreath = Math.sin(t * 3.4 + p.num * 1.3 + teamOff);
    const defendBounce = Math.sin(t * 5.2 + p.num * 1.15 + teamOff);

    // Subtle body lean on reach or hit recoil
    const leanX = (w.reach * 0.12 - w.hit * 0.11) * sf * S;
    const hipY = -S * 0.46 - bob + w.pickup * S * 0.045;
    const shoulderY = hipY - S * 0.40;
    const headDrop = (w.deflated * 0.040 + w.pickup * 0.025 - w.jumpball * 0.020 - w.celebrate * 0.015) * S;
    const headY = shoulderY - S * 0.24 + headDrop;
    const bodyX = leanX;

    const jerseyCol = p.team === 'tq' ? COLORS.tq : COLORS.bd;
    const jerseyDk  = p.team === 'tq' ? COLORS.tqDark : COLORS.bdDark;

    // 2. LEGS & SNEAKERS
    const walkStride = swing * S * 0.22;
    const liftL = Math.max(0,  Math.cos(p.walkPhase)) * runAmp * S * 0.08 + w.jumpball * S * 0.04;
    const liftR = Math.max(0, -Math.cos(p.walkPhase)) * runAmp * S * 0.08 + w.jumpball * S * 0.04;

    const lFx = bodyX - S * 0.09 - walkStride;
    const rFx = bodyX + S * 0.09 + walkStride;
    const legs = [
      { hx: bodyX - S * 0.08, fx: lFx, fy: -liftL },
      { hx: bodyX + S * 0.08, fx: rFx, fy: -liftR }
    ];
    for (let i = 0; i < 2; i++) {
      const lg = legs[i];
      ctx.strokeStyle = INK;
      ctx.lineWidth = S * 0.13 + outline * 1.4;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      ctx.lineTo(lg.fx, lg.fy - S * 0.05);
      ctx.stroke();

      ctx.strokeStyle = p.skin;
      ctx.lineWidth = S * 0.115;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      ctx.lineTo(lg.fx, lg.fy - S * 0.05);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(lg.fx + sf * S * 0.04, lg.fy - S * 0.03, S * 0.105, S * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lg.fx + sf * S * 0.06, lg.fy - S * 0.04, S * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = jerseyCol;
      ctx.fill();
    }

    // 3. ARMS (smoothly blended across all poses)
    const dirArms = (fx, fy, bx, by) => ({
      lx: lerp(-fx, bx, tRight),
      ly: lerp(fy, by, tRight),
      rx: lerp(-bx, fx, tRight),
      ry: lerp(by, fy, tRight)
    });

    const armRunSwing = swing * S * 0.105;
    const armRunPump  = swing * S * 0.085;
    const armRunLift  = (1 - Math.cos(p.walkPhase * 2)) * 0.5 * runAmp * S * 0.045;
    const idleArmWave = (1 - runAmp) * idleBreath * S * 0.022;
    const guardWave   = defendBounce * S * 0.036;
    const celebWave   = Math.sin(t * 11.5 + p.num * 1.3) * S * 0.075;

    const pIdle = {
      lx: -0.22 * S + armRunSwing, ly: 0.25 * S - armRunPump - armRunLift + idleArmWave,
      rx:  0.22 * S + armRunSwing, ry: 0.25 * S + armRunPump - armRunLift - idleArmWave
    };
    const pPickup  = dirArms(0.28 * S, 0.37 * S, 0.04 * S, 0.34 * S);
    const pCatch   = dirArms(0.26 * S, 0.11 * S - armRunLift * 0.4, 0.06 * S, 0.16 * S - armRunLift * 0.4);
    const pThrow   = dirArms(0.27 * S, 0.04 * S, -0.32 * S, -0.18 * S);
    const pFollow  = dirArms(0.37 * S, -0.04 * S, -0.24 * S, 0.19 * S);
    const pDefend   = { lx: -0.28 * S, ly: 0.15 * S + guardWave, rx: 0.28 * S, ry: 0.15 * S - guardWave };
    const pReach    = dirArms(0.36 * S, -0.24 * S, -0.22 * S, 0.14 * S);
    const pJumpball = dirArms(0.18 * S, -0.50 * S, -0.24 * S, 0.12 * S);
    const pHit      = { lx: -0.31 * S, ly: -0.18 * S, rx: 0.31 * S, ry: -0.18 * S };
    const pCeleb    = { lx: -0.29 * S, ly: -0.28 * S + celebWave, rx: 0.29 * S, ry: -0.28 * S - celebWave };
    const pDefl     = {
      lx: -0.18 * S, ly: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012,
      rx:  0.18 * S, ry: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012
    };

    const poseArms = [
      [w.idle, pIdle], [w.pickup, pPickup], [w.catch, pCatch], [w.throw, pThrow],
      [w.follow, pFollow], [w.defend, pDefend], [w.reach, pReach], [w.jumpball, pJumpball],
      [w.hit, pHit], [w.celebrate, pCeleb], [w.deflated, pDefl]
    ];
    let lArmX = 0, lArmY = 0, rArmX = 0, rArmY = 0;
    for (let i = 0; i < poseArms.length; i++) {
      const wt = poseArms[i][0];
      if (wt > 0) {
        const pa = poseArms[i][1];
        lArmX += wt * pa.lx; lArmY += wt * pa.ly;
        rArmX += wt * pa.rx; rArmY += wt * pa.ry;
      }
    }
    lArmX += bodyX; lArmY += shoulderY;
    rArmX += bodyX; rArmY += shoulderY;

    function drawArm(sx, sy, ex, ey) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = S * 0.105 + outline * 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = p.skin;
      ctx.lineWidth = S * 0.09;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
      ctx.stroke();

      // Hand dot (goalkeepers wear crisp white-gold keeper gloves so they read at a glance)
      ctx.beginPath();
      ctx.arc(ex, ey, S * (p.isKeeper ? 0.064 : 0.052), 0, Math.PI * 2);
      ctx.fillStyle = p.isKeeper ? '#FEF3C7' : p.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    drawArm(bodyX - S * 0.15, shoulderY + S * 0.06, lArmX, lArmY);

    // 4. ATHLETIC SHORTS & TEAM JERSEY
    ctx.beginPath();
    ctx.roundRect(bodyX - S * 0.175, hipY - S * 0.06, S * 0.35, S * 0.15, S * 0.05);
    ctx.fillStyle = '#2C3545';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const torsoW = S * 0.38;
    const torsoH = hipY - shoulderY + S * 0.03;
    const jGrad = ctx.createLinearGradient(bodyX - torsoW * 0.5, shoulderY, bodyX + torsoW * 0.5, shoulderY);
    jGrad.addColorStop(0, jerseyCol);
    jGrad.addColorStop(0.65, jerseyCol);
    jGrad.addColorStop(1, jerseyDk);

    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, S * 0.11);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Crisp collar trim (warm gold trim on goalkeeper, crisp white on field players)
    ctx.beginPath();
    ctx.arc(bodyX, shoulderY + S * 0.02, S * 0.08, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = p.isKeeper ? '#FDE047' : 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = Math.max(1.4, S * 0.044);
    ctx.stroke();

    // Jersey Number (1-8) — larger bold numeral with crisp dark outline for 1080p legibility
    ctx.font = `900 ${Math.round(S * 0.335)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = p.isKeeper ? '#FEF08A' : '#FFFFFF';
    ctx.strokeStyle = 'rgba(22, 18, 16, 0.90)';
    ctx.lineWidth = 3.0;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numY = shoulderY + torsoH * 0.56;
    ctx.strokeText(String(p.num), bodyX, numY);
    ctx.fillText(String(p.num), bodyX, numY);

    // 5. FRONT ARM
    drawArm(bodyX + S * 0.15, shoulderY + S * 0.06, rArmX, rArmY);

    // 6. HEAD, FACE & MUSHROOM BALL HAIR
    const hr = S * 0.195;
    const bobSway = Math.sin(p.walkPhase - 0.6) * runAmp * hr * 0.14;
    drawKidBackHair(bodyX, headY, hr, p.hair, p.style, bobSway, outline);

    ctx.beginPath();
    ctx.arc(bodyX, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const eyeOff = sf * hr * 0.22;
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(bodyX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.135), 0, Math.PI * 2);
    ctx.arc(bodyX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.135), 0, Math.PI * 2);
    ctx.fill();

    drawKidHair(bodyX, headY, hr, p.hair, p.style, sf, outline, p.acc, p.accColor);

    ctx.restore();
  }

  // Adult female PE teacher (black 'Ç' hoodie reused from Castleball, long wavy highlighted hair, whistle on cord)
  function drawTeacher(tr) {
    const foot = proj(tr.x, tr.y, 0);

    ctx.save();
    ctx.fillStyle = 'rgba(42, 32, 20, 0.28)';
    ctx.beginPath();
    ctx.ellipse(foot.x + 2, foot.y + 2, 18.5, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(foot.x, foot.y);

    const walkAmp = tr.walkAmp || 0;
    const walkPhase = tr.walkPhase || 0;
    const walkBob = Math.abs(Math.sin(walkPhase)) * walkAmp * 2.0;
    const breathe = Math.sin(tr.t * 2.1) * 0.9 - walkBob;
    const hairSway = Math.sin(tr.t * 2.1 - 0.55) * 0.65 + Math.sin(walkPhase) * walkAmp * 1.4;
    const hipY = -30 + breathe * 0.4;
    const shoulderY = -55 + breathe;
    const headY = shoulderY - 14.4;

    const suitDark  = '#15161A';
    const suitMid   = '#212329';
    const suitHi    = '#31343D';
    const hoodFold  = '#282B33';
    const stripeCol = 'rgba(244, 245, 247, 0.78)';
    const skinBase  = '#F3CFAF';
    const skinShade = '#E2B68E';
    // Richer warm chestnut-brown hair with honey highlights for strong contrast against the tan gym floor
    const hairBase  = '#8A5A34';
    const hairDeep  = '#633D1F';
    const hairHi    = '#CDA064';
    const browCol   = '#58371E';

    // 1. Long wavy back hair layer (drawn strictly BEHIND hoodie, arms & logo — clean single silhouette)
    function traceBackHair() {
      ctx.beginPath();
      ctx.moveTo(-10.8, headY - 5.2);
      ctx.bezierCurveTo(-14.6, headY + 0.8, -15.6, headY + 7.4, -14.8 + hairSway * 0.3, shoulderY + 2.0);
      ctx.bezierCurveTo(-18.6 + hairSway * 0.65, shoulderY + 7.0, -19.2 + hairSway * 0.9, shoulderY + 14.0, -16.2 + hairSway, shoulderY + 21.0);
      ctx.quadraticCurveTo(-12.4 + hairSway * 0.8, shoulderY + 24.0, -8.2 + hairSway * 0.55, shoulderY + 21.8);
      ctx.quadraticCurveTo(-4.0 + hairSway * 0.3, shoulderY + 24.2, 0 + hairSway * 0.2, shoulderY + 22.2);
      ctx.quadraticCurveTo(4.0 + hairSway * 0.3, shoulderY + 24.2, 8.2 + hairSway * 0.55, shoulderY + 21.8);
      ctx.quadraticCurveTo(12.4 + hairSway * 0.8, shoulderY + 24.0, 16.2 + hairSway, shoulderY + 21.0);
      ctx.bezierCurveTo(19.2 + hairSway * 0.9, shoulderY + 14.0, 18.6 + hairSway * 0.65, shoulderY + 7.0, 14.8 + hairSway * 0.3, shoulderY + 2.0);
      ctx.bezierCurveTo(15.6, headY + 7.4, 14.6, headY + 0.8, 10.8, headY - 5.2);
      ctx.closePath();
    }

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    traceBackHair();
    ctx.fillStyle = hairBase;
    ctx.fill();

    // Subtle deeper warm-brown under-depth + gentle honey wave highlights
    ctx.save();
    traceBackHair();
    ctx.clip();
    ctx.fillStyle = hairDeep;
    ctx.beginPath();
    ctx.rect(-19, shoulderY + 10.5, 38, 16);
    ctx.fill();

    ctx.strokeStyle = hairHi;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-12.8 + hairSway * 0.25, headY + 9.5);
    ctx.bezierCurveTo(-15.4 + hairSway * 0.55, shoulderY + 6.5, -16.0 + hairSway * 0.8, shoulderY + 13.2, -13.8 + hairSway * 0.95, shoulderY + 19.2);
    ctx.moveTo(12.8 + hairSway * 0.25, headY + 9.5);
    ctx.bezierCurveTo(15.4 + hairSway * 0.55, shoulderY + 6.5, 16.0 + hairSway * 0.8, shoulderY + 13.2, 13.8 + hairSway * 0.95, shoulderY + 19.2);
    ctx.stroke();
    ctx.restore();

    traceBackHair();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.85;
    ctx.stroke();
    ctx.restore();

    // 2. Dark track pants & white sneakers (gentle walking stride when stepping to/from center line)
    const tStride = Math.sin(walkPhase) * walkAmp * 3.8;
    const tLiftL = Math.max(0,  Math.cos(walkPhase)) * walkAmp * 2.4;
    const tLiftR = Math.max(0, -Math.cos(walkPhase)) * walkAmp * 2.4;

    function drawPantLeg(hx, fx, liftY) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 9.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, -4 - liftY); ctx.stroke();

      ctx.strokeStyle = suitDark;
      ctx.lineWidth = 6.8;
      ctx.beginPath(); ctx.moveTo(hx, hipY + 2); ctx.lineTo(fx, -4 - liftY); ctx.stroke();

      const sOff = hx < 0 ? -2.4 : 2.4;
      ctx.strokeStyle = stripeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(hx + sOff, hipY + 3); ctx.lineTo(fx + sOff, -5 - liftY); ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fx, -1.8 - liftY, 6.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = COLORS.tq;
      ctx.fillRect(fx - 3.2, -2.7 - liftY, 6.4, 1.7);
    }

    drawPantLeg(-5.2, -6.2 - tStride * 0.5, tLiftL);
    drawPantLeg( 5.2,  6.2 + tStride * 0.5, tLiftR);

    // 3. Black hoodie (reused from Castleball hoodie & white 'Ç' logo code)
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10.8, shoulderY - 1.5);
    ctx.quadraticCurveTo(-9.2, shoulderY - 6.6, 0, shoulderY - 6.8);
    ctx.quadraticCurveTo(9.2, shoulderY - 6.6, 10.8, shoulderY - 1.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-7.5, hipY - 7, 15, 7, 2.2);
    ctx.stroke();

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

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 8.2px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ç', 6.8, shoulderY + 8.6);

    // 4. Arms (holding ball -> whistling while holding ball -> tossing straight up -> whistling -> relaxed idle)
    const armWalkSwing = Math.sin(walkPhase) * walkAmp * 4.2;
    let lArmX = -17.5, lArmY = -36 + breathe + tr.wave * 3.8 - armWalkSwing;
    let rArmX =  17.5, rArmY = -36 + breathe - tr.wave * 3.2 + armWalkSwing;

    if (tr.holdingBall && tr.whistling) {
      // Holding ball cleanly on left waist while right arm raises whistle
      lArmX = -11.5; lArmY = -36.5 + breathe;
      rArmX =   9.4; rArmY = headY + 5.6;
    } else if (tr.holdingBall) {
      // Cupping the soft ball neatly in front of waist/chest
      lArmX = -8.6; lArmY = -36.5 + breathe;
      rArmX =  8.6; rArmY = -36.5 + breathe;
    } else if (tr.tossingBall) {
      // Crisp two-hand toss straight up between the two captains
      lArmX = -15.0; lArmY = -66.0 + breathe;
      rArmX =  15.0; rArmY = -66.0 + breathe;
    } else if (tr.whistling) {
      // Right arm reaches whistle cleanly from the side (never crossing face or 'Ç' logo)
      rArmX = 9.4;
      rArmY = headY + 5.6;
      lArmX = tr.isFinale ? -22 : -20;
      lArmY = tr.isFinale ? -68 + breathe : -56 + breathe;
    }

    function drawTeacherArm(sx, sy, hx, hy, bendOut = 0) {
      const dx = hx - sx, dy = hy - sy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const cuffX = hx - ux * 0.5;
      const cuffY = hy - uy * 0.5;
      const handX = hx + ux * 0.9;
      const handY = hy + uy * 0.9;
      const midX = (sx + cuffX) * 0.5 + bendOut;
      const midY = (sy + cuffY) * 0.5 + Math.abs(bendOut) * 0.25;

      function traceSleeve() {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        if (bendOut !== 0) ctx.quadraticCurveTo(midX, midY, cuffX, cuffY);
        else ctx.lineTo(cuffX, cuffY);
      }

      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 8.4;
      ctx.lineCap = 'round';
      traceSleeve(); ctx.stroke();

      ctx.strokeStyle = suitMid;
      ctx.lineWidth = 5.8;
      traceSleeve(); ctx.stroke();

      ctx.fillStyle = skinBase;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(handX, handY, bendOut ? 2.55 : 2.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    drawTeacherArm(-12, shoulderY + 1, lArmX, lArmY, tr.holdingBall ? -4.5 : 0);

    // 5. Neck & warm friendly head/face (no heavy makeup, no stubble)
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-2.9, shoulderY - 5.6, 5.8, 6.2, 2.1);
    ctx.fill(); ctx.stroke();

    function traceHeadPath() {
      ctx.beginPath();
      ctx.moveTo(0, headY - 10.2);
      ctx.bezierCurveTo(6.1, headY - 10.2, 8.9, headY - 6.6, 8.8, headY - 0.8);
      ctx.bezierCurveTo(8.7, headY + 4.3, 6.3, headY + 8.5, 2.8, headY + 10.1);
      ctx.quadraticCurveTo(0, headY + 11.0, -2.8, headY + 10.1);
      ctx.bezierCurveTo(-6.3, headY + 8.5, -8.7, headY + 4.3, -8.8, headY - 0.8);
      ctx.bezierCurveTo(-8.9, headY - 6.6, -6.1, headY - 10.2, 0, headY - 10.2);
      ctx.closePath();
    }

    traceHeadPath();
    ctx.fillStyle = skinBase;
    ctx.fill();

    // Very subtle natural warm cheek glow (cartoon friendliness, no makeup lines)
    ctx.save();
    traceHeadPath();
    ctx.clip();
    ctx.fillStyle = 'rgba(232, 126, 118, 0.18)';
    ctx.beginPath();
    ctx.ellipse(-5.2, headY + 2.8, 2.3, 1.35, 0, 0, Math.PI * 2);
    ctx.ellipse( 5.2, headY + 2.8, 2.3, 1.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    traceHeadPath();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.45;
    ctx.stroke();

    const lookX = tr.lookDir * 2.0;

    // Soft light-brown natural eyebrows
    ctx.strokeStyle = browCol;
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lookX - 4.7, headY - 2.3);
    ctx.quadraticCurveTo(lookX - 3.0, headY - 3.1, lookX - 1.4, headY - 2.45);
    ctx.moveTo(lookX + 1.4, headY - 2.45);
    ctx.quadraticCurveTo(lookX + 3.0, headY - 3.1, lookX + 4.7, headY - 2.3);
    ctx.stroke();

    // Friendly dark brown eyes with crisp white catchlight (no heavy eyeliner/lashes)
    function drawBrownEye(ex, ey) {
      ctx.fillStyle = '#331F16';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 1.65, 1.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#523426';
      ctx.beginPath();
      ctx.arc(ex + tr.lookDir * 0.18, ey + 0.35, 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(ex - 0.5 + tr.lookDir * 0.2, ey - 0.55, 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBrownEye(lookX - 3.05, headY + 0.15);
    drawBrownEye(lookX + 3.05, headY + 0.15);

    // Subtle cartoon nose hint
    ctx.strokeStyle = 'rgba(156, 108, 72, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lookX * 0.72 - 0.65, headY + 2.35);
    ctx.quadraticCurveTo(lookX * 0.72, headY + 2.8, lookX * 0.72 + 0.65, headY + 2.35);
    ctx.stroke();

    // Big friendly smile (or round 'o' mouth when whistling)
    const mx = lookX * 0.52;
    if (tr.whistling) {
      ctx.fillStyle = '#5B3230';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(lookX * 0.35, headY + 4.9, 1.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else {
      function traceSmilePath() {
        ctx.beginPath();
        ctx.moveTo(mx - 4.4, headY + 3.85);
        ctx.quadraticCurveTo(mx, headY + 4.55, mx + 4.4, headY + 3.85);
        ctx.quadraticCurveTo(mx, headY + 8.75, mx - 4.4, headY + 3.85);
        ctx.closePath();
      }
      traceSmilePath(); ctx.fillStyle = '#C25358'; ctx.fill();
      ctx.save(); traceSmilePath(); ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(mx, headY + 4.1, 4.6, 2.25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      traceSmilePath(); ctx.strokeStyle = '#4A2B2A'; ctx.lineWidth = 0.88; ctx.lineJoin = 'round'; ctx.stroke();
    }

    // Draw right arm cleanly in front of back hair (never cut by front hair locks)
    if (!tr.whistling) drawTeacherArm(12, shoulderY + 1, rArmX, rArmY, tr.holdingBall ? 4.5 : 0);

    // 6. Front hair: soft crown & short curtain bangs ending cleanly at cheek level (above shoulders & arms)
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const partX = -0.5;
    function traceCrownBangs() {
      ctx.beginPath();
      ctx.moveTo(partX, headY - 12.6);
      // Left crown + sweeping soft curtain bang ending cleanly above shoulder height
      ctx.bezierCurveTo(-5.8, headY - 13.6, -11.2, headY - 10.0, -11.6, headY - 2.6);
      ctx.bezierCurveTo(-11.8, headY + 1.4, -10.8, headY + 4.4, -8.8, headY + 5.2);
      ctx.bezierCurveTo(-7.8, headY + 3.4, -8.4, headY + 0.8, -7.5, headY - 2.2);
      ctx.bezierCurveTo(-6.6, headY - 5.6, -3.6, headY - 7.1, partX, headY - 8.4);
      // Right curtain bang ending cleanly above shoulder height
      ctx.bezierCurveTo(2.8, headY - 7.1, 6.5, headY - 5.6, 7.5, headY - 2.2);
      ctx.bezierCurveTo(8.4, headY + 0.8, 7.8, headY + 3.4, 8.8, headY + 5.2);
      ctx.bezierCurveTo(10.8, headY + 4.4, 11.8, headY + 1.4, 11.6, headY - 2.6);
      ctx.bezierCurveTo(11.2, headY - 10.0, 5.4, headY - 13.6, partX, headY - 12.6);
      ctx.closePath();
    }

    traceCrownBangs();
    ctx.fillStyle = hairBase;
    ctx.fill();

    // Subtle honey highlights along the crown & curtain bangs
    ctx.save();
    traceCrownBangs();
    ctx.clip();
    ctx.strokeStyle = hairHi;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(partX - 1.1, headY - 10.8);
    ctx.bezierCurveTo(-5.4, headY - 11.0, -9.6, headY - 7.5, -9.8, headY - 1.5);
    ctx.quadraticCurveTo(-9.8, headY + 1.8, -8.8, headY + 4.2);
    ctx.moveTo(partX + 1.3, headY - 10.8);
    ctx.bezierCurveTo(5.6, headY - 10.8, 9.6, headY - 7.3, 9.8, headY - 1.3);
    ctx.quadraticCurveTo(9.8, headY + 1.8, 8.8, headY + 4.2);
    ctx.stroke();
    ctx.restore();

    traceCrownBangs();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.65;
    ctx.stroke();

    // Tiny natural center-part crease line
    ctx.strokeStyle = hairDeep;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(partX, headY - 12.2);
    ctx.lineTo(partX, headY - 8.7);
    ctx.stroke();
    ctx.restore();

    // 7. High-contrast slate whistle on slim cord (shifts cleanly outward toward sound arcs when whistling)
    const whX = tr.whistling ? lookX * 0.35 + 3.8 : 0;
    const whY = tr.whistling ? headY + 4.8 : shoulderY + 13.5;

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.0, shoulderY - 1.5); ctx.lineTo(whX, whY - 2); ctx.lineTo(4.0, shoulderY - 1.5);
    ctx.stroke();

    if (tr.whistling) drawTeacherArm(12, shoulderY + 1, rArmX, rArmY, 7.5);

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(whX + 1.2, whY, 4.0, 2.6, tr.whistling ? -0.15 : 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Crisp metallic white glint on whistle body
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(whX + 0.2, whY - 0.8, 0.95, 0, Math.PI * 2);
    ctx.fill();

    if (tr.whistling) {
      const pulse = (tr.t * 3.2) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(217, 119, 6, ${0.90 - pulse * 0.45})`;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const rr = 6.5 + k * 4.5 + pulse * 3.5;
        ctx.beginPath();
        ctx.arc(whX + 6.2, whY, rr, -0.58, 0.58);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBallShadow(ball) {
    const g = proj(ball.x, ball.y, 0);
    const hFactor = clamp(1 - ball.z * 0.14, 0.42, 1.0);
    const alpha = clamp(0.32 - ball.z * 0.055, 0.10, 0.32);
    ctx.save();
    ctx.fillStyle = `rgba(35, 24, 12, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(g.x, g.y + 1, 11.5 * hFactor, 5.6 * hFactor, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBall(ball) {
    // Motion trail (soft white/amber for throws, light dust trail for floor rolls)
    if (ball.trail && ball.trail.length > 0) {
      ctx.save();
      for (let i = 0; i < ball.trail.length; i++) {
        const tp = proj(ball.trail[i].x, ball.trail[i].y, ball.trail[i].z);
        const frac = 1 - (i + 1) / (ball.trail.length + 1);
        ctx.fillStyle = ball.state === 'roll'
          ? `rgba(120, 96, 68, ${0.26 * frac})`
          : ball.isThrow
            ? `rgba(255, 250, 235, ${0.48 * frac})`
            : `rgba(255, 252, 244, ${0.34 * frac})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 7.6 * frac + 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const p = proj(ball.x, ball.y, ball.z);
    const r = 10.2; // Volleyball-sized soft white ball

    ctx.save();
    ctx.translate(p.x, p.y);

    const grad = ctx.createRadialGradient(-3.2, -3.5, 1.6, 0, 0, r);
    grad.addColorStop(0, COLORS.ballHi);
    grad.addColorStop(0.55, COLORS.ballMid);
    grad.addColorStop(1, COLORS.ballDark);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft volleyball-style panel curves + subtle warm stripe so spin & visibility pop cleanly
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.6, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(ball.spin);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.26)';
    ctx.fillRect(-r, -3.2, r * 2, 6.4);
    ctx.strokeStyle = 'rgba(60, 72, 92, 0.52)';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(0, -6.5, r * 0.98, 0.38, Math.PI - 0.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 6.5, r * 0.98, Math.PI + 0.38, Math.PI * 2 - 0.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(0, -2.5, r, 0);
    ctx.stroke();
    ctx.restore();

    // Crisp dark ink outline
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawEffects(state) {
    for (let i = 0; i < state.effects.length; i++) {
      const ef = state.effects[i];
      const p = proj(ef.x, ef.y, ef.z);
      const u = clamp(ef.prog, 0, 1);

      ctx.save();
      ctx.translate(p.x, p.y);

      if (ef.type === 'bounce') {
        const a = 1 - u;
        ctx.strokeStyle = `rgba(217, 119, 6, ${0.88 * a})`;
        ctx.lineWidth = 3.0 * (1 - u * 0.45);
        ctx.beginPath();
        ctx.ellipse(0, 0, 10 + u * 24, 5 + u * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.type === 'spark') {
        const a = 1 - u;
        const sc = ef.color || COLORS.tq;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const r0 = 6 + u * 12, r1 = 14 + u * 22;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 * 0.6);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 * 0.6);
          ctx.strokeStyle = sc;
          ctx.globalAlpha = 0.9 * a;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      } else if (ef.type === 'catch') {
        const a = 1 - u;
        const cc = ef.color || COLORS.tq;
        ctx.strokeStyle = cc;
        ctx.globalAlpha = 0.9 * a;
        ctx.lineWidth = 3.2 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 12 + u * 28, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + u * 0.6;
          const sx = Math.cos(ang) * (16 + u * 24);
          const sy = Math.sin(ang) * (14 + u * 18) - u * 10;
          ctx.fillStyle = k % 2 === 0 ? cc : '#FFD84D';
          ctx.globalAlpha = 0.95 * a;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6 * (1 - u * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (ef.type === 'impact') {
        const a = 1 - u;
        const scale = ef.big ? 1.32 : 1.0;
        const puffs = [[-14, 3, 9], [13, 5, 8.5], [0, -9, 8], [-7, 10, 7.5], [9, -6, 7]];
        for (let k = 0; k < puffs.length; k++) {
          const px = puffs[k][0] * (0.5 + u * 1.4) * scale;
          const py = puffs[k][1] * (0.5 + u * 1.05) * scale - u * 7;
          const pr = puffs[k][2] * (0.65 + u * 0.7) * scale;
          ctx.fillStyle = `rgba(246, 239, 224, ${0.72 * a})`;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        if (u < 0.65) {
          const ra = 1 - u / 0.65;
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2;
            const r0 = (8 + u * 16) * scale, r1 = (19 + u * 28) * scale;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
            ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.strokeStyle = k % 2 === 0 ? `rgba(245, 158, 11, ${0.95 * ra})` : `rgba(255, 255, 255, ${0.95 * ra})`;
            ctx.lineWidth = 2.6;
            ctx.stroke();
          }
        }
      }

      ctx.restore();
    }
  }

  function drawConfetti(confetti) {
    if (!confetti || confetti.length === 0) return;
    ctx.save();
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBadge(badge, camera, uScaleCss = 1) {
    if (!badge || badge.alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = badge.alpha;

    const isVictory = !!badge.victory;
    const isCenter = badge.mode === 'center';
    // Boost badge legibility on narrow mobile screens (stays 1.0× at desktop & 1080p)
    const mobileBoost = uScaleCss < 0.55 ? clamp(0.60 / Math.max(uScaleCss, 0.25), 1.0, 1.55) : 1.0;
    ctx.font = isVictory
      ? '900 28px system-ui, -apple-system, sans-serif'
      : isCenter
        ? '800 24px system-ui, -apple-system, sans-serif'
        : '800 18px system-ui, -apple-system, sans-serif';

    const textW = ctx.measureText(badge.text).width;
    const padX = isCenter ? 24 : 16;
    const padY = isCenter ? 13 : 9;
    const boxW = textW + padX * 2;
    const boxH = (isVictory ? 34 : isCenter ? 30 : 22) + padY * 2;
    const effW = boxW * mobileBoost;
    const effH = boxH * mobileBoost;

    let bx = STAGE_W * 0.5;
    let by = isVictory ? 112 : 124;

    if (!isCenter) {
      const wp = proj(badge.wx, badge.wy, badge.wz);
      bx = (wp.x - STAGE_W * 0.5) * camera.zoom + STAGE_W * 0.5 + camera.panX;
      by = (wp.y - STAGE_H * 0.5) * camera.zoom + STAGE_H * 0.5 + camera.panY - 12;
      bx = clamp(bx, effW * 0.5 + 18, STAGE_W - effW * 0.5 - 18);
      by = clamp(by, effH * 0.5 + 16, STAGE_H - effH * 0.5 - 24);
    }

    ctx.translate(bx, by);
    ctx.scale(badge.scale * mobileBoost, badge.scale * mobileBoost);

    ctx.fillStyle = 'rgba(28, 30, 38, 0.22)';
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5 + 4, -boxH * 0.5 + 5, boxW, boxH, 14);
    ctx.fill();

    if (!isCenter) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-7, boxH * 0.5 - 2);
      ctx.lineTo(0, boxH * 0.5 + 10);
      ctx.lineTo(8, boxH * 0.5 - 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ctx.fillStyle = isVictory ? '#0B9E9E' : '#FFFDF9';
    ctx.strokeStyle = isVictory ? '#065A5A' : COLORS.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 14);
    ctx.fill(); ctx.stroke();

    if (!isVictory) {
      ctx.fillStyle = badge.accent || COLORS.tq;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5 + 5, -boxH * 0.5 + 6, 5.5, boxH - 12, 3);
      ctx.fill();
    }

    if (!isCenter) {
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(-6, boxH * 0.5 - 4, 13, 4);
    }

    ctx.fillStyle = isVictory ? '#FFFFFF' : COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, isVictory ? 0 : 3, 1);

    ctx.restore();
  }

  // 6. MAIN FRAME RENDERER
  let currentDpr = 1;

  function renderFrame(t) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      currentDpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const tw = Math.round(rect.width * currentDpr), th = Math.round(rect.height * currentDpr);
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    }
    const state = computeState(t);

    ctx.save();
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    // Uniform aspect-ratio scaling (eliminates vertical stretching on 16:10 desktop & 4:3 mobile; extended gym walls/floor fill any margin)
    const cssW = canvas.width / currentDpr;
    const cssH = canvas.height / currentDpr;
    const uScale = Math.min(cssW / STAGE_W, cssH / STAGE_H);
    const offX = (cssW - STAGE_W * uScale) * 0.5;
    const offY = (cssH - STAGE_H * uScale) * 0.5;
    ctx.translate(offX, offY);
    ctx.scale(uScale, uScale);

    // Apply subtle camera transform
    ctx.save();
    ctx.translate(STAGE_W * 0.5 + state.camera.panX, STAGE_H * 0.5 + state.camera.panY);
    ctx.scale(state.camera.zoom, state.camera.zoom);
    ctx.translate(-STAGE_W * 0.5, -STAGE_H * 0.5);

    // Layer 1: Gym walls, windows, parquet floor, 9×18 court lines, kale zones, benches
    drawGymEnvironment(state);

    // Layer 2: Ball ground shadow
    drawBallShadow(state.ball);

    // Layer 3: Depth-sorted 3D entities (teacher + 16 players + 1 soft ball)
    const drawables = [];
    drawables.push({
      depth: depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(state.teacher)
    });
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: depthOf(p.x, p.y) + 0.05,
        draw: () => drawPlayer(p)
      });
    }
    const b = state.ball;
    let ballDepth = depthOf(b.x, b.y) + (b.z > 1.35 ? 1.8 : 0.14);
    if (b.holder === 'TEACHER') {
      ballDepth = depthOf(state.teacher.x, state.teacher.y) + 0.12;
    } else if (b.holder && state.playerMap[b.holder]) {
      const hp = state.playerMap[b.holder];
      ballDepth = depthOf(hp.x, hp.y) + 0.18;
    }
    drawables.push({
      depth: ballDepth,
      draw: () => drawBall(b)
    });

    drawables.sort((a, b2) => a.depth - b2.depth);
    for (let i = 0; i < drawables.length; i++) drawables[i].draw();

    // Layer 4: Impact dust, bounce rings & catch sparks
    drawEffects(state);

    ctx.restore(); // end camera transform

    // Layer 5: Victory confetti (screen space)
    drawConfetti(state.confetti);

    // Layer 6: Time-skip warm veil ("Bir süre sonra…") — covers full canvas at any aspect ratio
    if (state.transitionAlpha > 0.005) {
      ctx.fillStyle = `rgba(246, 241, 231, ${state.transitionAlpha})`;
      ctx.fillRect(-600, -600, STAGE_W + 1200, STAGE_H + 1200);
    }

    // Layer 7: Single comic callout badge on top (video kaplamasında rozeti Python çizer)
    if (!window.VIDEO_KAPLAMA) drawBadge(state.badge, state.camera, uScale);

    // Video kamerası için: rozet ve topun ekran konumu (sitede kullanılmıyor)
    {
      const sPx = uScale * currentDpr, oxPx = offX * currentDpr, oyPx = offY * currentDpr, cam = state.camera;
      const ekran = (wx, wy, wz) => {
        const q = proj(wx, wy, wz);
        return {
          x: ((q.x - STAGE_W * 0.5) * cam.zoom + STAGE_W * 0.5 + cam.panX) * sPx + oxPx,
          y: ((q.y - STAGE_H * 0.5) * cam.zoom + STAGE_H * 0.5 + cam.panY) * sPx + oyPx
        };
      };
      const bd = state.badge && state.badge.alpha > 0.01 ? state.badge : null;
      const STIL = {
        [T('havaB')]: 'gold',
        [T('basla')]: 'gold',
        [T('serbestPas')]: 'swap',
        [T('vuruldu')]: 'hit',
        [T('tuttuB')]: 'catch',
        [T('sekenB')]: 'action',
        [T('cizgiB')]: 'action',
        [T('pasKarsiB')]: 'swap',
        [T('yandanVurdu')]: 'hit',
        [T('ilkVurulanB')]: 'action',
        [T('sonra')]: 'action',
        [T('kaleciB')]: 'gold',
        [T('kazandi')]: 'win'
      };
      let rb = null;
      if (bd) {
        const q = bd.mode === 'world'
          ? ekran(bd.wx, bd.wy, bd.wz || 0)
          : { x: canvas.width / 2, y: canvas.height * 0.22 };
        rb = { x: q.x, y: q.y, metin: bd.text, stil: STIL[bd.text] || 'action', alfa: bd.alpha, olcek: bd.scale || 1 };
      }
      const fb = state.ball;
      state.odak = {
        rozet: rb ? rb.x : null,
        rozetBilgi: rb,
        toplar: fb ? [[ekran(fb.x, fb.y, 0).x, fb.state]] : []
      };
    }

    ctx.restore();

    return state;
  }

  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
