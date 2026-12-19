// Yoshi sahnesi: izometrik 2.5D salon, iki takım, iki güvenli alan, ebeleme-oturma-kurtarma ve YOSHI! koşusu.
// Zamanın saf fonksiyonu: YoshiSahne.render(t) kareyi çizer ve durumu döndürür.
window.YoshiSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);

  // 1. CONSTANTS & RULES
  const DURATION = 35.0;

  // Single source of truth for key event timestamps
  const OLAY = {
    startWhis:  0.45,
    tagT2:      5.20,
    tagT5:      8.40,
    saveT2:    11.40,
    cantTag:   12.55,
    freeT2End: 13.55,
    saveT5:    14.15,
    freeT5End: 15.95,
    safeTq:    18.70,
    safeBd:    19.35,
    tagB1:     21.00,
    saveB1:    23.65,
    freeBdEnd: 25.90,
    yoshi:     27.50,
    win:       31.55
  };

  const RULES = [
    { startT:  0.0,  jumpT:  0.0  }, // 0: Two teams, two safe zones
    { startT:  3.8,  jumpT:  4.85 }, // 1: Tagged on the other side -> sit
    { startT:  7.2,  jumpT:  8.10 }, // 2: Failed rescue -> two rescues + free walk ("Can't tag!")
    { startT: 16.6,  jumpT: 18.40 }, // 3: Safe in the zone + leaving safe zone to save teammate
    { startT: 27.5,  jumpT: 27.60 }, // 4: "YOSHI!" straight race (0 sitting players)
    { startT: 31.55, jumpT: 31.65 }  // 5: All 6 in the zone wins
  ];

  // Court & team palette (identical to Castleball / Kaleli)
  const COLORS = {
    tq: '#0B9E9E',
    tqLight: '#33C0C0',
    tqDark: '#076F6F',
    bd: '#9B1D42',
    bdLight: '#C63861',
    bdDark: '#6E112D',
    orange: '#EA580C',
    orangeBright: '#FF6A2B',
    ink: '#24222A'
  };

  // Virtual stage & isometric projection parameters (identical to Castleball)
  const STAGE_W = 1200;
  const STAGE_H = 690;
  const ISO_ANGLE = 15 * Math.PI / 180;
  const COS_A = Math.cos(ISO_ANGLE);
  const SIN_A = Math.sin(ISO_ANGLE);
  const SCALE_X = 33.8;
  const SCALE_Y = 20.6;
  const SCALE_Z = 37.5;
  const ORIGIN_X = 600;
  const ORIGIN_Y = 408;

  // Whole-gym court dimensions (28 x 15 m, matching Castleball)
  const COURT_HX = 14.0;
  const COURT_HY = 7.5;
  const ZONE_X = 10.6;      // Safe zone strips: x in [-14, -10.6] (Maroon target) & [+10.6, +14] (Teal target)

  // Orange PE cones along both safe-zone lines (placed cleanly clear of crossing lanes)
  const CONE_YS = [-7.35, -3.5, 3.5, 7.35];

  // 12 Players (6 Teal + 6 Maroon, mixed styles, Mushroom Ball design + girls' ties/headbands — no crowns)
  const PLAYER_META = [
    // Teal 1..6 (starts in left half, aims for right safe zone x >= +10.6)
    { id: 'T1', team: 'tq', num: 1, skin: '#F2C6A0', hair: '#3B281E', style: 'crop'  },
    { id: 'T2', team: 'tq', num: 2, skin: '#E6B28A', hair: '#1E1B20', style: 'spiky' },
    { id: 'T3', team: 'tq', num: 3, skin: '#F6D1B0', hair: '#6A4024', style: 'buns',  acc: 'ties',     accColor: '#FF5FA2' },
    { id: 'T4', team: 'tq', num: 4, skin: '#F1C59E', hair: '#8B5A2B', style: 'bob',   acc: 'headband', accColor: '#FF6BA9' },
    { id: 'T5', team: 'tq', num: 5, skin: '#D49A6E', hair: '#231C18', style: 'curly' },
    { id: 'T6', team: 'tq', num: 6, skin: '#F5CEAC', hair: '#4A2E1E', style: 'bob',   acc: 'headband', accColor: '#38BDF8' },
    // Maroon 1..6 (starts in right half, aims for left safe zone x <= -10.6)
    { id: 'B1', team: 'bd', num: 1, skin: '#E9B78E', hair: '#221C19', style: 'spiky' },
    { id: 'B2', team: 'bd', num: 2, skin: '#F5CEAC', hair: '#7A4B26', style: 'bob',   acc: 'headband', accColor: '#FFD84D' },
    { id: 'B3', team: 'bd', num: 3, skin: '#CF9368', hair: '#1C191E', style: 'crop'  },
    { id: 'B4', team: 'bd', num: 4, skin: '#F3C7A3', hair: '#4A2E1E', style: 'puffs', acc: 'ties',     accColor: '#C084FC' },
    { id: 'B5', team: 'bd', num: 5, skin: '#E2AC82', hair: '#2B211C', style: 'wavy'  },
    { id: 'B6', team: 'bd', num: 6, skin: '#F4CCA8', hair: '#6A4024', style: 'buns',  acc: 'ties',     accColor: '#FB923C' }
  ];

  // Keyframes: [t, x, y, pose, facing, cont?]
  // Poses: 'idle', 'defend', 'reach', 'sit', 'save', 'freewalk', 'sprint', 'celebrate', 'deflated'
  // Optional 6th element cont=1 keeps smooth C1 velocity across the keyframe (zero mid-run stop!).
  const TRACKS = {
    // T1: guards top-left (reaches RIGHT toward B5 at 18.45 & 23.00 with >=2.0m clear gap), then sprints lane y=-5.2 on YOSHI! to clinch 6/6 right at 31.55!
    T1: [
      [ 0.00, -6.2, -4.6, 'idle',       1],
      [ 3.40, -6.0, -4.5, 'defend',     1],
      [11.50, -6.2, -4.6, 'idle',       1],
      [17.80, -5.8, -3.9, 'defend',     1],
      [18.45, -6.7, -3.8, 'reach',      1], // reaches RIGHT toward B5 (approaching from right), >=2.0m gap
      [18.80, -7.0, -3.9, 'defend',     1], // drops arm cleanly once B5 sweeps past above
      [20.10, -6.9, -2.5, 'defend',     1], // stays clear while B1 attacks mid-lane
      [22.60, -7.1, -2.9, 'defend',     1], // watches B5 leave left safe zone above
      [23.00, -7.2, -3.1, 'reach',      1], // short reach toward B5 sweeping above (>=2.0m gap)
      [23.40, -7.0, -2.8, 'defend',     1],
      [26.10, -6.4, -4.6, 'defend',     1],
      [27.55, -6.2, -5.2, 'idle',       1],
      [31.55, 10.65,-5.2, 'sprint',     1, 1], // continuous sprint -> crosses x=10.6 right at 31.55 -> Teal 6/6 WINS!
      [32.05, 12.2, -5.2, 'celebrate', -1],
      [35.00, 12.2, -5.2, 'celebrate', -1]
    ],
    // T2: HERO 1 — tagged by B3 at 5.20 -> sits through T5's failed rescue (8.40) -> saved by T3 at 11.40 -> free walks HOME (B3 reaches & pulls back: "Can't tag!" at 12.85) -> re-crosses (17.55) -> sprints lane y=-2.8->-1.5 on YOSHI!
    T2: [
      [ 0.00, -3.2, -2.1, 'idle',       1],
      [ 3.30, -2.7, -2.0, 'idle',       1],
      [ 4.25,  1.0, -1.5, 'sprint',     1, 1],
      [ 5.20,  4.2, -1.3, 'idle',       1], // TAGGED by B3 at 5.20 (still standing at touch!)
      [ 5.60,  4.2, -1.3, 'sit',        1], // smoothly sits down AFTER tag on the spot
      [11.40,  4.2, -1.3, 'sit',       -1], // stays seated through T5's failed rescue until T3 arrives at 11.40
      [11.80,  3.95,-1.75,'freewalk',  -1, 1], // stands up smoothly into free walk (upper lane)
      [13.80, -1.7, -2.0, 'freewalk',  -1], // crosses HOME (x=0 at ~13.20) into Teal's half (protected during B3's 12.85 reach!)
      [14.30, -1.9, -2.0, 'idle',       1], // back home
      [16.30, -1.9, -2.0, 'idle',       1], // turns back toward Maroon half (now allowed to re-cross!)
      [17.55,  1.8, -1.8, 'sprint',     1], // visibly re-crosses center line into Maroon's half!
      [18.90, -1.4, -2.1, 'sprint',    -1], // ducks back safely as B3 steps up (stays active & untagged!)
      [19.80, -1.6, -3.9, 'idle',       1], // holds upper-mid well clear of B1/B5 rescue & free walk
      [26.10, -1.6, -3.8, 'idle',       1],
      [27.55, -1.6, -2.8, 'idle',       1],
      [29.30,  4.6, -2.8, 'sprint',     1, 1], // stays in lane y=-2.8 past B1/B3 (>=1.2m clear)
      [30.25, 10.65,-1.5, 'sprint',     1, 1], // veers cleanly clear of cone (-3.5) -> enters safe zone at 30.25 (Teal 2/6)
      [30.95, 13.0, -1.8, 'idle',      -1],
      [31.75, 13.0, -1.8, 'celebrate', -1],
      [35.00, 13.0, -1.8, 'celebrate', -1]
    ],
    // T3: HERO 2 — cleanly dodges B1 (>=2.0m gap) -> saves T2 at 11.40 -> free walks HOME across center line -> sprints lane y=-0.3 on YOSHI!
    T3: [
      [ 0.00, -3.4,  0.9, 'idle',       1],
      [ 4.20, -2.9,  0.4, 'idle',       1],
      [ 9.60, -2.3, -0.3, 'idle',       1], // stays cleanly clear during T5's failed rescue at y=+1.0
      [10.55,  0.9, -0.9, 'sprint',     1, 1], // swings wide above sitting T5 (1.9, +0.9) and B1 (3.3, +1.45)
      [11.40,  3.35,-1.20,'save',       1], // SAVED! reaches sitting T2 cleanly
      [11.80,  3.05,-0.55,'freewalk',  -1, 1], // staggered lower lane so both halos stay clear of sitting T5
      [13.80, -2.2, -0.5, 'freewalk',  -1], // crosses HOME (x=0 at ~13.00) into Teal's half
      [14.60, -3.2, -0.4, 'idle',       1],
      [16.90, -3.1, -0.4, 'idle',       1], // stays cleanly clear while T5 walks back to left-mid
      [19.60, -2.6,  3.5, 'defend',     1], // shifts lower-mid well clear of B1/B5 rescue lane
      [26.10, -2.8,  3.4, 'defend',     1],
      [27.55, -3.3, -0.3, 'idle',       1],
      [30.95, 10.65,-0.3, 'sprint',     1, 1], // continuous sprint lane y=-0.3 -> enters safe zone at 30.95 (Teal 4/6)
      [31.55, 11.7, -0.3, 'idle',      -1],
      [31.80, 11.7, -0.3, 'celebrate', -1],
      [35.00, 11.7, -0.3, 'celebrate', -1]
    ],
    // T4: HERO 3 — dodges cleanly past B4 on bottom lane y=5.9 (>=2.0m gap) into Teal's safe zone at 18.70 ("Safe!"), stays safe & celebrates at win!
    T4: [
      [ 0.00, -3.0,  4.7, 'idle',       1],
      [ 6.00, -2.7,  4.7, 'idle',       1],
      [16.50, -2.2,  5.0, 'idle',       1],
      [17.75,  4.2,  5.9, 'sprint',     1, 1], // smooth ~6.8m/s run wide below B4 (B4 stays y<=3.7 -> >=2.1m gap!)
      [18.70, 10.65, 5.7, 'sprint',     1, 1], // crosses orange line at 18.70 cleanly between cones 3.5 & 7.35 -> Teal 1/6 SAFE!
      [19.45, 12.9,  5.8, 'idle',      -1],
      [31.60, 12.9,  5.8, 'idle',      -1],
      [31.80, 12.9,  5.8, 'celebrate', -1],
      [35.00, 12.9,  5.8, 'celebrate', -1]
    ],
    // T5: HERO OF SCENE A (FAILED RESCUE!) & TEAL TAGGER — tries to save T2 -> TAGGED by B1 at 8.40 -> sits too -> saved by T6 at 14.15 -> free walks home -> tags B1 at 21.00 -> sprints lane y=+2.4 on YOSHI! (Teal 3/6)
    T5: [
      [ 0.00, -5.8,  1.5, 'idle',       1],
      [ 6.50, -3.4,  1.2, 'idle',       1], // lines up to attempt rescuing sitting T2
      [ 7.55, -0.4,  1.0, 'sprint',     1, 1], // sprints into Maroon half toward T2
      [ 8.40,  1.9,  0.9, 'idle',       1], // TAGGED by B1 at 8.40 BEFORE reaching T2 (0.76m real touch)!
      [ 8.80,  1.9,  0.9, 'sit',        1], // sits on the spot; T2 stays seated (no rescue!)
      [14.15,  1.9,  0.9, 'sit',       -1], // stays seated until T6 saves him at 14.15
      [14.55,  1.65, 0.35,'freewalk',  -1, 1], // stands up into upper free-walk lane
      [16.25, -2.6,  0.4, 'freewalk',  -1], // crosses HOME (x=0 at ~15.20) into Teal's half
      [17.90, -5.1,  2.1, 'defend',     1], // back defending own half
      [19.90, -5.2,  2.0, 'defend',     1],
      [20.55, -5.1,  0.6, 'sprint',     1, 1],
      [21.00, -4.95,-0.45,'reach',      1], // TAGS B1 at 21.00 with real outstretched hand contact (0.75m)!
      [21.35, -5.4,  0.6, 'defend',     1], // drops reach promptly and steps back cleanly
      [22.10, -5.5,  2.6, 'defend',     1], // stays clear (>=2.6m) during B5's rescue & free walk
      [26.10, -5.0,  2.6, 'defend',     1],
      [27.55, -2.5,  2.4, 'idle',       1],
      [29.30,  4.4,  2.4, 'sprint',     1, 1], // stays in lane y=+2.4 past B6/B4 (>=1.4m clear)
      [30.60, 10.65, 1.9, 'sprint',     1, 1], // veers cleanly clear of cone (+3.5) -> enters safe zone at 30.60 (Teal 3/6)
      [31.25, 13.0,  1.7, 'idle',      -1],
      [31.75, 13.0,  1.7, 'celebrate', -1],
      [35.00, 13.0,  1.7, 'celebrate', -1]
    ],
    // T6: RESCUE #2 — saves sitting T5 at 14.15 -> free walks home -> sprints lane y=+5.2 on YOSHI! into Teal's safe zone (enters 31.25 -> Teal 5/6)
    T6: [
      [ 0.00, -6.4,  4.4, 'idle',       1],
      [ 6.50, -5.8,  4.2, 'defend',     1],
      [12.10, -3.8,  3.5, 'idle',       1], // prepares to rescue sitting T5
      [13.20, -0.5,  2.4, 'sprint',     1, 1], // runs cleanly above B2 and below free-walking T3
      [14.15,  1.15, 1.15,'save',       1], // SAVED! reaches sitting T5 (1.9, 0.9) cleanly (0.79m)
      [14.55,  0.90, 1.75,'freewalk',  -1, 1], // staggered lower free-walk lane
      [16.35, -4.4,  2.8, 'freewalk',  -1], // crosses HOME (x=0 at ~14.90) into Teal's half
      [18.10, -5.8,  4.8, 'defend',     1],
      [26.10, -5.6,  5.0, 'defend',     1],
      [27.55, -4.8,  5.2, 'idle',       1],
      [31.25, 10.65, 5.0, 'sprint',     1, 1], // continuous sprint lane y=+5.2 -> enters safe zone at 31.25 (Teal 5/6), clear of cone +3.5
      [31.75, 11.7,  4.4, 'celebrate', -1],
      [35.00, 11.7,  4.4, 'celebrate', -1]
    ],
    // B1: TAGS T5 at 8.40 (stops failed rescue!), misses T3 at 10.75, then crosses into Teal half -> TAGGED by T5 at 21.00 -> sits -> SAVED by B5 (leaving safe zone!) at 23.65 -> free walks HOME -> sprints lane y=-1.6 on YOSHI! (Maroon 1/6 at 30.55)
    B1: [
      [ 0.00,  3.4,  0.6, 'idle',      -1],
      [ 5.20,  3.4,  1.2, 'defend',    -1],
      [ 7.50,  3.3,  1.1, 'defend',    -1],
      [ 8.00,  2.9,  1.05,'sprint',    -1, 1],
      [ 8.40,  2.65, 1.00,'reach',     -1], // TAGS T5 (1.9, 0.9) at 8.40 with real hand contact (0.76m) -> FAILED RESCUE!
      [ 8.80,  3.3,  1.4, 'defend',    -1], // drops reach promptly and steps back cleanly
      [10.30,  3.5,  1.6, 'defend',    -1],
      [10.75,  3.3,  1.45,'reach',     -1], // short reach LEFT toward T3 sweeping past above (>=2.2m gap!)
      [11.15,  3.7,  1.6, 'defend',    -1],
      [13.20,  4.2,  1.2, 'defend',    -1], // stays well clear (>=3.0m) as T6 saves T5
      [19.40,  3.4,  0.2, 'defend',    -1],
      [20.25, -0.8, -0.1, 'sprint',    -1, 1], // crosses center line into Teal's half
      [21.00, -4.2, -0.4, 'idle',      -1], // TAGGED by T5 at 21.00 (still standing at touch!)
      [21.40, -4.2, -0.4, 'sit',       -1], // smoothly sits down AFTER tag on the spot
      [23.65, -4.2, -0.4, 'sit',        1], // stays seated until B5 arrives from safe zone at 23.65
      [24.05, -3.75, 0.40,'freewalk',   1, 1], // stands up smoothly into free walk (lower-front lane)
      [26.15,  2.0,  0.6, 'freewalk',   1], // crosses HOME (x=0 at ~25.23) into Maroon's own half
      [26.65,  2.2,  0.2, 'idle',      -1],
      [27.55,  2.5, -1.6, 'idle',      -1],
      [29.30, -4.5, -1.6, 'sprint',    -1, 1], // stays in lane y=-1.6 past T2/T3
      [30.55,-10.65,-0.7, 'sprint',    -1, 1], // veers cleanly clear of cone (-3.5) -> enters left safe zone at 30.55 (Maroon 1/6)
      [31.25,-11.7, -1.1, 'idle',       1],
      [31.80,-11.7, -1.1, 'deflated',   1],
      [35.00,-11.7, -1.1, 'deflated',   1]
    ],
    // B2: active lower-mid Maroon player -> stays well clear of T6's rescue -> sprints lane y=+6.5->+6.35 on YOSHI! (Maroon 2/6 at 30.90)
    B2: [
      [ 0.00,  3.1,  3.8, 'idle',      -1],
      [ 6.50,  3.0,  4.2, 'defend',    -1],
      [13.20,  3.4,  4.8, 'defend',    -1], // stays clear (>=2.5m) of T6 saving T5
      [18.10,  2.8,  2.8, 'defend',    -1],
      [21.55,  3.4,  6.2, 'idle',      -1],
      [27.55,  3.4,  6.5, 'idle',      -1],
      [29.30, -3.4,  6.5, 'sprint',    -1, 1], // stays in lane y=+6.5 past T6 (+5.2 -> 1.3m clear!)
      [30.90,-10.65, 6.35,'sprint',    -1, 1], // enters left safe zone cleanly clear of cones (+3.5 & +7.35) at 30.90 (Maroon 2/6)
      [31.55,-12.5,  5.9, 'idle',       1],
      [31.80,-12.5,  5.9, 'deflated',   1],
      [35.00,-12.5,  5.9, 'deflated',   1]
    ],
    // B3: HERO TAGGER & SCENE B ("Can't tag!") — tags T2 at 5.20 -> approaches free-walking T2/T3 at 12.85, reaches, stops & pulls back (>=1.85m) -> nudges T2 back at 17.90 -> sprints lane y=-4.0 on YOSHI!
    B3: [
      [ 0.00,  5.6, -3.8, 'idle',      -1],
      [ 3.60,  5.4, -3.6, 'defend',    -1],
      [ 4.65,  5.2, -2.2, 'sprint',    -1, 1],
      [ 5.20,  4.95,-1.40,'reach',     -1], // TAGS T2 at 5.20 with real outstretched hand contact (0.76m)!
      [ 5.55,  5.5, -2.0, 'defend',    -1], // drops reach promptly and steps back cleanly
      [ 6.10,  5.8, -3.2, 'defend',    -1],
      [11.75,  5.2, -3.6, 'defend',    -1],
      [12.30,  3.2, -3.7, 'sprint',    -1, 1], // steps toward free-walking T2/T3 pair while both are in Maroon half
      [12.60,  2.4, -3.5, 'reach',     -1], // reaches toward protected pair, stops short (>=1.8m!) -> "Can't tag!"
      [13.15,  3.4, -4.1, 'defend',    -1], // pulls back cleanly without touching!
      [14.40,  5.2, -3.5, 'defend',    -1],
      [17.90,  4.4, -2.2, 'defend',    -1], // steps up as T2 re-crosses after free-walking home
      [21.55,  5.6, -4.0, 'idle',      -1],
      [27.55,  5.6, -4.0, 'idle',      -1],
      [31.55, -8.3, -4.0, 'sprint',    -1, 1], // continuous sprint lane y=-4.0; still outside -10.6 when Teal wins 6/6!
      [32.05, -9.1, -4.0, 'deflated',   1],
      [35.00, -9.1, -4.0, 'deflated',   1]
    ],
    // B4: defends lower Maroon half (reaches LEFT toward approaching T4 with >=2.0m gap), sprints lane y=+3.8 on YOSHI! (caught short at 31.55)
    B4: [
      [ 0.00,  6.2,  3.5, 'idle',      -1],
      [ 6.00,  6.0,  3.5, 'defend',    -1],
      [17.10,  5.8,  3.4, 'defend',    -1],
      [17.90,  6.8,  3.7, 'reach',     -1], // short reach LEFT toward T4 (still left/below at >=2.0m gap!)
      [18.25,  7.0,  3.7, 'defend',    -1], // drops arm cleanly as T4 sweeps past below
      [19.30,  6.3,  3.7, 'defend',    -1],
      [27.55,  6.2,  3.8, 'idle',      -1],
      [31.55, -7.6,  3.8, 'sprint',    -1, 1], // continuous sprint lane y=+3.8; still short when Teal wins at 31.55
      [32.05, -8.4,  3.8, 'deflated',   1],
      [35.00, -8.4,  3.8, 'deflated',   1]
    ],
    // B5: HERO SAFE-ZONE RESCUER — reaches Maroon safe zone at 19.35 (Maroon 1/6) -> LEAVES safe zone (~22.24, score drops 1->0) to dodge T1 & save sitting B1 at 23.65 -> free walks HOME -> starts again from Maroon half on YOSHI! (Maroon 3/6 at 31.10)
    B5: [
      [ 0.00,  3.2, -5.6, 'idle',      -1],
      [ 6.50,  5.0, -5.7, 'idle',      -1], // clear of B3's "Can't tag!" badge at 12.75
      [17.40,  4.0, -5.7, 'idle',      -1],
      [18.45, -4.2, -6.2, 'sprint',    -1, 1], // smooth ~6.8m/s sprint well above T1 (T1 stays y>=-3.8 -> >=1.8m gap!)
      [19.35,-10.65,-4.7, 'sprint',    -1, 1], // crosses left orange line cleanly between cones -7.35 & -3.5 -> Maroon 1/6 SAFE!
      [20.10,-12.6, -5.0, 'idle',       1],
      [21.45,-12.4, -5.1, 'idle',       1], // sees B1 tagged & sitting -> sacrifices safe spot!
      [22.15,-10.55,-5.5, 'sprint',     1, 1], // LEAVES Maroon safe zone cleanly between cones -> Maroon drops 1/6 -> 0/6!
      [22.90, -5.4, -5.5, 'sprint',     1, 1], // sweeps wide above T1 (-7.2, -3.1 -> >=2.0m gap!)
      [23.65, -5.00,-0.55,'save',       1], // SAVED! side-by-side touch on sitting B1 (-4.2, -0.4) cleanly (0.81m)
      [24.05, -4.55,-1.25,'freewalk',   1, 1], // staggered upper-trailing lane so both halos & heads stay 100% clear
      [26.15,  1.1, -1.4, 'freewalk',   1], // crosses HOME (x=0 at ~25.49) into Maroon's own half
      [26.75,  2.0, -3.2, 'idle',      -1],
      [27.55,  2.0, -6.5, 'idle',      -1], // starts again from own half on YOSHI!
      [31.10,-10.65,-5.4, 'sprint',    -1, 1], // sprints back into Maroon safe zone cleanly between cones (Maroon 3/6)
      [31.70,-12.5, -5.4, 'deflated',   1],
      [35.00,-12.5, -5.4, 'deflated',   1]
    ],
    // B6: mid-back defender (clear of B4!) -> sprints lane y=+1.0 on YOSHI! into left safe zone (Maroon 4/6 at 31.35)
    B6: [
      [ 0.00,  6.6,  0.2, 'idle',      -1],
      [ 6.50,  6.6,  0.3, 'defend',    -1],
      [18.00,  6.6,  0.2, 'defend',    -1],
      [26.10,  5.8,  1.0, 'defend',    -1],
      [27.55,  5.4,  1.0, 'idle',      -1],
      [31.35,-10.65, 1.0, 'sprint',    -1, 1], // continuous sprint lane y=+1.0 -> enters left safe zone at 31.35 (Maroon 4/6)
      [31.90,-12.6,  1.0, 'deflated',   1],
      [35.00,-12.6,  1.0, 'deflated',   1]
    ]
  };

  // Precompute velocity-preserving C1 Hermite tangents for continuation keyframes (cont=1)
  // and exact cumulative arc lengths per segment for jitter-free walkPhase.
  const TRACK_TANGENTS = {};
  const CUM_DIST = {};
  for (const id of Object.keys(TRACKS)) {
    const keys = TRACKS[id];
    const tans = keys.map(() => [0, 0]);
    for (let i = 1; i < keys.length - 1; i++) {
      if (!keys[i][5]) continue;
      const dt0 = keys[i][0] - keys[i - 1][0];
      const dt1 = keys[i + 1][0] - keys[i][0];
      if (dt0 <= 0.0001 || dt1 <= 0.0001) continue;
      const vx0 = (keys[i][1] - keys[i - 1][1]) / dt0;
      const vy0 = (keys[i][2] - keys[i - 1][2]) / dt0;
      const vx1 = (keys[i + 1][1] - keys[i][1]) / dt1;
      const vy1 = (keys[i + 1][2] - keys[i][2]) / dt1;
      // Harmonic / clamped monotone blend prevents overshoot while keeping smooth speed
      const blendAxis = (a, b) => (a * b <= 0 ? 0 : (2 * a * b) / (a + b));
      tans[i] = [blendAxis(vx0, vx1), blendAxis(vy0, vy1)];
    }
    TRACK_TANGENTS[id] = tans;

    const arr = [0];
    let acc = 0;
    for (let i = 1; i < keys.length; i++) {
      // 8-substep polyline length matches Hermite curve accurately
      const k0 = keys[i - 1], k1 = keys[i];
      const m0 = tans[i - 1], m1 = tans[i];
      const dt = k1[0] - k0[0];
      let px = k0[1], py = k0[2];
      for (let s = 1; s <= 8; s++) {
        const u = s / 8;
        const u2 = u * u, u3 = u2 * u;
        const h00 = 2 * u3 - 3 * u2 + 1;
        const h10 = u3 - 2 * u2 + u;
        const h01 = -2 * u3 + 3 * u2;
        const h11 = u3 - u2;
        const nx = h00 * k0[1] + h10 * m0[0] * dt + h01 * k1[1] + h11 * m1[0] * dt;
        const ny = h00 * k0[2] + h10 * m0[1] * dt + h01 * k1[2] + h11 * m1[1] * dt;
        acc += Math.hypot(nx - px, ny - py);
        px = nx; py = ny;
      }
      arr.push(acc);
    }
    CUM_DIST[id] = arr;
  }

  // Precomputed smoothed screen-space view yaw (pure function of t; front at idle start,
  // follows velocity while running, holds last view on stop, defenders face nearest runner).
  // Convention: 0 = right, +PI/2 = front (toward camera), +-PI = left, -PI/2 = back (away).
  const VIEW_HZ = 60;
  const VIEW_N = Math.ceil(DURATION * VIEW_HZ) + 1;
  const VIEW_TABLE = {};
  {
    const ids = Object.keys(TRACKS);
    const posVelAt = (id, ti) => {
      const keys = TRACKS[id], tans = TRACK_TANGENTS[id];
      if (ti <= keys[0][0]) return [keys[0][1], keys[0][2], 0, 0, keys[0][3], keys[0][3], 0, keys[0][4]];
      const last = keys[keys.length - 1];
      if (ti >= last[0]) return [last[1], last[2], 0, 0, last[3], last[3], 1, last[4]];
      let seg = 0;
      for (let i = 0; i < keys.length - 1; i++) {
        if (ti >= keys[i][0] && ti <= keys[i + 1][0]) { seg = i; break; }
      }
      const k0 = keys[seg], k1 = keys[seg + 1], sd = k1[0] - k0[0];
      const u = clamp((ti - k0[0]) / sd, 0, 1), u2 = u * u, u3 = u2 * u;
      const m0 = tans[seg], m1 = tans[seg + 1];
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      const dh00 = 6 * u2 - 6 * u, dh10 = 3 * u2 - 4 * u + 1, dh01 = -dh00, dh11 = 3 * u2 - 2 * u;
      const x = h00 * k0[1] + h10 * m0[0] * sd + h01 * k1[1] + h11 * m1[0] * sd;
      const y = h00 * k0[2] + h10 * m0[1] * sd + h01 * k1[2] + h11 * m1[1] * sd;
      const vx = (dh00 * k0[1] + dh01 * k1[1]) / sd + dh10 * m0[0] + dh11 * m1[0];
      const vy = (dh00 * k0[2] + dh01 * k1[2]) / sd + dh10 * m0[1] + dh11 * m1[1];
      let pb;
      if (k1[3] === 'sprint' && k0[3] !== 'sprint') pb = smoothstep((u - 0.01) / 0.14);
      else if (k0[3] === 'sprint' && k1[3] !== 'sprint') pb = smoothstep((u - 0.68) / 0.30);
      else if (k1[3] === 'sit' && k0[3] !== 'sit') pb = smoothstep(u / 0.92);
      else if (k0[3] === 'sit' && k1[3] !== 'sit') pb = smoothstep((u - 0.05) / 0.78);
      else if (k1[3] === 'reach' && k0[3] !== 'reach') pb = smoothstep((u - 0.58) / 0.36);
      else if (k0[3] === 'reach' && k1[3] !== 'reach') pb = smoothstep((u - 0.05) / 0.42);
      else pb = smoothstep((u - 0.42) / 0.44);
      return [x, y, vx, vy, k0[3], k1[3], pb, u > 0.5 ? k1[4] : k0[4]];
    };
    const dt = 1 / VIEW_HZ, maxStep = 5.4 * dt;
    const curYaw = {};
    for (const id of ids) {
      VIEW_TABLE[id] = new Float32Array(VIEW_N * 2);
      curYaw[id] = Math.PI * 0.5; // start pure FRONT so idle standing is pixel-identical to v5
    }
    const snap = {};
    for (let i = 0; i < VIEW_N; i++) {
      const ti = i * dt;
      for (const id of ids) snap[id] = posVelAt(id, ti);
      for (const id of ids) {
        const [x, y, vx, vy, p0, p1, pb, fSign] = snap[id];
        const wPose = (name) => (p0 === name ? 1 - pb : 0) + (p1 === name ? pb : 0);
        const wDef = wPose('defend'), wReach = wPose('reach'), wSave = wPose('save');
        const wSit = wPose('sit'), wCel = wPose('celebrate'), wDefl = wPose('deflated');
        const vxs = (vx * COS_A - vy * SIN_A) * SCALE_X;
        const vys = (vx * SIN_A + vy * COS_A) * SCALE_Y;
        const spd = Math.hypot(vxs, vys);

        let tgt = curYaw[id], weight = 0;
        if (wCel > 0.25 || wDefl > 0.25) {
          tgt = Math.PI * 0.5;
          weight = Math.max(wCel, wDefl);
        } else if (wSit > 0.20) {
          tgt = Math.PI * 0.5;
          weight = wSit;
        } else if (wSave > 0.15) {
          const tgtP = id === 'T3' ? snap.T2 : id === 'T6' ? snap.T5 : snap.B1;
          const dx = (tgtP[0] - x) * COS_A - (tgtP[1] - y) * SIN_A;
          const dy = (tgtP[0] - x) * SIN_A + (tgtP[1] - y) * COS_A;
          tgt = Math.atan2(dy * SCALE_Y, dx * SCALE_X);
          weight = 1;
        } else {
          // Defenders face the nearest opponent runner when one is approaching/close
          let tracked = false;
          if (wReach > 0.10 || wDef > 0.35) {
            const isTq = id[0] === 'T';
            let bestD = wReach > 0.10 ? 12.0 : 5.6, best = null;
            for (const oid of ids) {
              if ((oid[0] === 'T') === isTq) continue;
              const o = snap[oid];
              if (wReach <= 0.10 && (isTq ? o[0] > 0.8 : o[0] < -0.8)) continue;
              const dd = Math.hypot(o[0] - x, o[1] - y);
              if (dd < bestD) { bestD = dd; best = o; }
            }
            if (best) {
              const dx = (best[0] - x) * COS_A - (best[1] - y) * SIN_A;
              const dy = (best[0] - x) * SIN_A + (best[1] - y) * COS_A;
              tgt = Math.atan2(dy * SCALE_Y, dx * SCALE_X);
              weight = Math.max(wReach, wDef * smoothstep((5.8 - bestD) / 1.4));
              tracked = weight > 0.05;
            }
          }
          if (!tracked) {
            const wVel = smoothstep((spd - 14) / 22);
            if (wVel > 0) {
              tgt = Math.atan2(vys, vxs);
              weight = wVel;
            }
          }
        }
        if (weight > 0) {
          let d = Math.atan2(Math.sin(tgt - curYaw[id]), Math.cos(tgt - curYaw[id]));
          if (Math.abs(d) > 2.25 && Math.sin(tgt) > -0.55) {
            d = Math.cos(curYaw[id]) >= 0 ? Math.abs(d) : -Math.abs(d);
          }
          curYaw[id] += clamp(d * weight * (1 - Math.exp(-dt * 12)), -maxStep, maxStep);
        }
        VIEW_TABLE[id][i * 2] = Math.cos(curYaw[id]);
        VIEW_TABLE[id][i * 2 + 1] = Math.sin(curYaw[id]);
      }
    }
  }
  function evalViewDir(id, t) {
    if (typeof window.YOSHI_TEST_YAW === 'number') {
      return { cx: Math.cos(window.YOSHI_TEST_YAW), sy: Math.sin(window.YOSHI_TEST_YAW) };
    }
    const buf = VIEW_TABLE[id], f = clamp(t * VIEW_HZ, 0, VIEW_N - 1);
    const i0 = Math.floor(f), i1 = Math.min(i0 + 1, VIEW_N - 1), a = f - i0;
    const cx = lerp(buf[i0 * 2], buf[i1 * 2], a);
    const sy = lerp(buf[i0 * 2 + 1], buf[i1 * 2 + 1], a);
    const len = Math.hypot(cx, sy) || 1;
    return { cx: cx / len, sy: sy / len };
  }

  // Deterministic confetti seeds (identical to Castleball)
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
      { c: OLAY.tagT2,   w: 0.45, dip: 0.30 }, // T2 tagged -> sits
      { c: OLAY.tagT5,   w: 0.48, dip: 0.30 }, // T5 failed rescue -> tagged & sits too!
      { c: OLAY.saveT2,  w: 0.45, dip: 0.26 }, // T3 saves T2
      { c: OLAY.cantTag, w: 0.45, dip: 0.22 }, // B3 tries to tag free-walk pair -> "Can't tag!"
      { c: OLAY.saveT5,  w: 0.45, dip: 0.24 }, // T6 saves T5
      { c: OLAY.safeTq,  w: 0.42, dip: 0.22 }, // T4 reaches safe zone
      { c: OLAY.tagB1,   w: 0.45, dip: 0.26 }, // B1 tagged in Teal half -> sits
      { c: OLAY.saveB1,  w: 0.45, dip: 0.26 }, // B5 leaves safe zone to save B1
      { c: OLAY.yoshi,   w: 0.52, dip: 0.32 }, // Teacher shouts YOSHI!
      { c: OLAY.win,     w: 0.55, dip: 0.34 }  // Teal gets 6/6 and wins!
    ];
    let rate = 1.0;
    for (let i = 0; i < peaks.length; i++) {
      const d = (t - peaks[i].c) / peaks[i].w;
      rate -= peaks[i].dip * Math.exp(-d * d);
    }
    return clamp(rate, 0.60, 1.0);
  }

  function evalPlayerAt(meta, t) {
    const keys = TRACKS[meta.id];
    const tans = TRACK_TANGENTS[meta.id];
    const cumArr = CUM_DIST[meta.id];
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
      idle: 0, defend: 0, reach: 0, sit: 0, save: 0,
      freewalk: 0, sprint: 0, celebrate: 0, deflated: 0
    };

    if (dt > 0.0001) {
      const u = clamp((t - k0[0]) / dt, 0, 1);
      const m0 = tans[segIdx];
      const m1 = tans[segIdx + 1];
      const u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1;
      const h10 = u3 - 2 * u2 + u;
      const h01 = -2 * u3 + 3 * u2;
      const h11 = u3 - u2;
      const dh00 = 6 * u2 - 6 * u;
      const dh10 = 3 * u2 - 4 * u + 1;
      const dh01 = -6 * u2 + 6 * u;
      const dh11 = 3 * u2 - 2 * u;

      x = h00 * k0[1] + h10 * m0[0] * dt + h01 * k1[1] + h11 * m1[0] * dt;
      y = h00 * k0[2] + h10 * m0[1] * dt + h01 * k1[2] + h11 * m1[1] * dt;
      vx = (dh00 * k0[1] + dh01 * k1[1]) / dt + dh10 * m0[0] + dh11 * m1[0];
      vy = (dh00 * k0[2] + dh01 * k1[2]) / dt + dh10 * m0[1] + dh11 * m1[1];

      // Smooth C1 arc-length progress along this segment
      const segLen = (cumArr[segIdx + 1] || cumDist) - cumDist;
      const prog = (m0[0] || m0[1] || m1[0] || m1[1])
        ? clamp(u - 0.06 * Math.sin(u * Math.PI * 2) * (m0[0] || m0[1] ? 0 : 1), 0, 1)
        : smoothstep(u);
      cumDist += segLen * prog;

      // C1-smooth facing turn and pose crossfade (zero discrete pops at 1/120s)
      const faceBlend = smoothstep((u - 0.25) / 0.40);
      smoothFacing = lerp(k0[4], k1[4], faceBlend);
      facing = u > 0.5 ? k1[4] : k0[4];

      // Tailored pose crossfades:
      // - Starting a sprint: enter 'sprint' right from the first stride!
      // - Stopping a sprint: stay 'sprint' until decelerating
      // - Sitting down (stationary 5.20..5.60): smooth full-segment descent AFTER tag
      // - Reaching: crisp short lunge right around the reach keyframe
      let pBlend;
      if (k1[3] === 'sprint' && k0[3] !== 'sprint') {
        pBlend = smoothstep((u - 0.01) / 0.14);
      } else if (k0[3] === 'sprint' && k1[3] !== 'sprint') {
        pBlend = smoothstep((u - 0.68) / 0.30);
      } else if (k1[3] === 'sit' && k0[3] !== 'sit') {
        pBlend = smoothstep(u / 0.92);
      } else if (k0[3] === 'sit' && k1[3] !== 'sit') {
        pBlend = smoothstep((u - 0.05) / 0.78);
      } else if (k1[3] === 'reach' && k0[3] !== 'reach') {
        pBlend = smoothstep((u - 0.58) / 0.36);
      } else if (k0[3] === 'reach' && k1[3] !== 'reach') {
        pBlend = smoothstep((u - 0.05) / 0.42);
      } else {
        pBlend = smoothstep((u - 0.42) / 0.44);
      }
      pose = pBlend >= 0.5 ? k1[3] : k0[3];
      poseWeights[k0[3]] = (poseWeights[k0[3]] || 0) + (1 - pBlend);
      poseWeights[k1[3]] = (poseWeights[k1[3]] || 0) + pBlend;
    } else {
      poseWeights[k0[3]] = 1;
    }

    const speed = Math.hypot(vx, vy);

    // Cumulative-path walkPhase: C1-smooth, directly tied to distance walked, zero jitter at 1/120s
    const pIdx = (meta.team === 'bd' ? 6 : 0) + (meta.num - 1);
    const walkPhase = cumDist * 3.85 + pIdx * 1.37;

    // Parabolic celebration hops (Mushroom Ball cadence)
    const rawHop = (t - OLAY.win) * 1.9 + meta.num * 0.27;
    const hp = ((rawHop % 1) + 1) % 1;
    const celebHopZ = 4 * hp * (1 - hp) * 0.46;
    const smoothJumpZ = poseWeights.celebrate * celebHopZ + poseWeights.reach * 0.07;

    // Linear screen-speed run amplitude (Mushroom Ball calibrated, damped to 0 when seated)
    const vxScreen = vx * COS_A - vy * SIN_A;
    const vxScreenPx = vxScreen * SCALE_X;
    const vyScreenPx = (vx * SIN_A + vy * COS_A) * SCALE_Y;
    const screenSpeedS = Math.hypot(vxScreenPx, vyScreenPx) / 48.5;
    const sitFactor = poseWeights.sit;
    const rawRunAmp = clamp(screenSpeedS / 2.75, 0, 0.84);
    const runAmp = rawRunAmp * (1 - sitFactor);

    // Smooth white free-walk protective halo: starts on rescue, fades right as each player crosses HOME!
    let freeHalo = 0;
    if ((meta.id === 'T2' || meta.id === 'T3') && t >= OLAY.saveT2 && t <= OLAY.freeT2End + 0.25) {
      const fin = smoothstep((t - OLAY.saveT2) / 0.24);
      const homeFade = smoothstep((x + 0.75) / 0.90);
      const timeFade = 1 - smoothstep((t - OLAY.freeT2End) / 0.24);
      freeHalo = fin * Math.min(homeFade, timeFade);
    }
    if ((meta.id === 'T5' || meta.id === 'T6') && t >= OLAY.saveT5 && t <= OLAY.freeT5End + 0.25) {
      const fin = smoothstep((t - OLAY.saveT5) / 0.24);
      const homeFade = smoothstep((x + 0.75) / 0.90);
      const timeFade = 1 - smoothstep((t - OLAY.freeT5End) / 0.24);
      freeHalo = Math.max(freeHalo, fin * Math.min(homeFade, timeFade));
    }
    if ((meta.id === 'B1' || meta.id === 'B5') && t >= OLAY.saveB1 && t <= OLAY.freeBdEnd + 0.25) {
      const fin = smoothstep((t - OLAY.saveB1) / 0.24);
      const homeFade = smoothstep((0.75 - x) / 0.90);
      const timeFade = 1 - smoothstep((t - OLAY.freeBdEnd) / 0.24);
      freeHalo = Math.max(freeHalo, fin * Math.min(homeFade, timeFade));
    }

    const inSafeZone = meta.team === 'tq' ? x >= ZONE_X : x <= -ZONE_X;
    const vd = evalViewDir(meta.id, t);

    return {
      id: meta.id,
      team: meta.team,
      num: meta.num,
      skin: meta.skin,
      hair: meta.hair,
      style: meta.style,
      acc: meta.acc || null,
      accColor: meta.accColor || null,
      x,
      y,
      vx,
      vy,
      speed,
      facing,
      pose,
      walkPhase,
      inSafeZone,
      freeHalo,
      anim: {
        poseWeights,
        smoothFacing,
        jumpZ: smoothJumpZ,
        runAmp,
        vxScreen,
        viewCx: vd.cx,
        viewSy: vd.sy
      },
      t
    };
  }

  function evalTeacher(t, focusX) {
    // Adult PE teacher standing outside far sideline aligned with center line (x = 0, y = -8.15)
    const startWhis = t >= OLAY.startWhis && t <= 1.65;
    const yoshiCall = t >= OLAY.yoshi && t <= OLAY.yoshi + 1.75;
    const winWhis   = t >= OLAY.win;
    const whistling = startWhis || (t >= OLAY.yoshi && t <= OLAY.yoshi + 0.45) || winWhis;
    const shouting  = t > OLAY.yoshi + 0.45 && t <= OLAY.yoshi + 1.75;
    const lookDir   = clamp(focusX / 9.0, -1, 1);
    const wave      = Math.sin(t * 2.2) * 0.5 + Math.sin(t * 1.1 + 0.8) * 0.5;
    return {
      x: 0.0,
      y: -8.15,
      lookDir,
      whistling,
      shouting,
      yoshiCall,
      isFinale: winWhis,
      wave,
      t
    };
  }

  // 3. BADGES & STATUS (one clear comic callout at a time, offset cleanly clear of all players' heads)
  function evalBadge(t, players) {
    function popAlphaScale(t0, t1) {
      const fadeIn = clamp((t - t0) / 0.16, 0, 1);
      const fadeOut = clamp((t1 - t) / 0.20, 0, 1);
      return {
        alpha: Math.min(fadeIn, fadeOut),
        scale: 0.72 + 0.28 * easeOutBack(clamp((t - t0) / 0.24, 0, 1))
      };
    }

    // 1. Tagged! (T2 tagged by B3 -> sits on the spot)
    if (t >= OLAY.tagT2 && t <= 6.95) {
      const p = popAlphaScale(OLAY.tagT2, 6.95);
      const t2 = players.T2;
      return {
        text: T('ebelendiB'),
        stil: 'tag',
        mode: 'world',
        wx: t2.x + 0.25,
        wy: t2.y,
        wz: 2.00,
        accent: '#D2553A',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2a. Failed rescue -> Tagged! (T5 tagged by B1 before reaching T2 -> sits too!)
    if (t >= OLAY.tagT5 && t <= 9.85) {
      const p = popAlphaScale(OLAY.tagT5, 9.85);
      const t5 = players.T5;
      return {
        text: T('ebelendiB'),
        stil: 'tag',
        mode: 'world',
        wx: t5.x - 0.15,
        wy: t5.y,
        wz: 2.05,
        accent: '#D2553A',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2b. Saved! (T3 reaches sitting T2)
    if (t >= OLAY.saveT2 && t <= 11.98) {
      const p = popAlphaScale(OLAY.saveT2, 11.98);
      const t2 = players.T2;
      return {
        text: T('kurtardi'),
        stil: 'catch',
        mode: 'world',
        wx: (t2.x + players.T3.x) * 0.5 + 0.35,
        wy: (t2.y + players.T3.y) * 0.5 + 0.20,
        wz: 2.15,
        accent: COLORS.tq,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2c. Free walk (T2 & T3 returning home across Maroon half)
    if (t >= 12.00 && t <= 12.52) {
      const p = popAlphaScale(12.00, 12.52);
      const t2 = players.T2, t3 = players.T3;
      return {
        text: T('serbestB'),
        stil: 'free',
        mode: 'world',
        wx: (t2.x + t3.x) * 0.5 - 1.15,
        wy: Math.min(t2.y, t3.y) - 0.10,
        wz: 2.45,
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2d. Can't tag! (B3 approaches & reaches toward protected T2/T3 pair, stops & pulls back)
    if (t >= OLAY.cantTag && t <= OLAY.freeT2End) {
      const p = popAlphaScale(OLAY.cantTag, OLAY.freeT2End);
      const b3 = players.B3;
      return {
        text: T('ebelenemezB'),
        stil: 'free',
        mode: 'world',
        wx: b3.x - 0.20,
        wy: b3.y - 0.10,
        wz: 2.20,
        accent: COLORS.tq,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2e. Saved! (T6 reaches sitting T5)
    if (t >= OLAY.saveT5 && t <= 14.85) {
      const p = popAlphaScale(OLAY.saveT5, 14.85);
      const t5 = players.T5, t6 = players.T6;
      return {
        text: T('kurtardi'),
        stil: 'catch',
        mode: 'world',
        wx: (t5.x + t6.x) * 0.5 + 0.45,
        wy: (t5.y + t6.y) * 0.5 - 0.15,
        wz: 2.15,
        accent: COLORS.tq,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 2f. Free walk (T5 & T6 returning home across Maroon half)
    if (t >= 14.90 && t <= OLAY.freeT5End) {
      const p = popAlphaScale(14.90, OLAY.freeT5End);
      const t5 = players.T5, t6 = players.T6;
      return {
        text: T('serbestB'),
        stil: 'free',
        mode: 'world',
        wx: (t5.x + t6.x) * 0.5 - 0.85,
        wy: Math.min(t5.y, t6.y) - 0.10,
        wz: 2.45,
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 4a. Safe! (T4 dodges through into Teal's safe zone)
    if (t >= OLAY.safeTq && t <= 19.60) {
      const p = popAlphaScale(OLAY.safeTq, 19.60);
      const t4 = players.T4;
      return {
        text: T('guvende'),
        stil: 'freeBig',
        mode: 'world',
        wx: t4.x - 0.35,
        wy: t4.y,
        wz: 2.15,
        accent: COLORS.tq,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 4b. Safe! (B5 dodges through into Maroon's safe zone)
    if (t >= 19.62 && t <= 20.65) {
      const p = popAlphaScale(19.62, 20.65);
      const b5 = players.B5;
      return {
        text: T('guvende'),
        stil: 'freeBig',
        mode: 'world',
        wx: b5.x + 0.45,
        wy: b5.y,
        wz: 2.15,
        accent: COLORS.bd,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 4c. Tagged! (B1 crosses into Teal half, tagged by T5 -> sits on the spot)
    if (t >= OLAY.tagB1 && t <= 22.75) {
      const p = popAlphaScale(OLAY.tagB1, 22.75);
      const b1 = players.B1;
      return {
        text: T('ebelendiB'),
        stil: 'tag',
        mode: 'world',
        wx: b1.x - 0.25,
        wy: b1.y,
        wz: 2.05,
        accent: '#D2553A',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 4d. Saved! (B5 leaves Maroon's safe zone to save sitting B1)
    if (t >= OLAY.saveB1 && t <= 24.45) {
      const p = popAlphaScale(OLAY.saveB1, 24.45);
      const b1 = players.B1, b5 = players.B5;
      return {
        text: T('kurtardi'),
        stil: 'catch',
        mode: 'world',
        wx: (b1.x + b5.x) * 0.5 + 0.55,
        wy: (b1.y + b5.y) * 0.5 + 0.15,
        wz: 2.15,
        accent: COLORS.bd,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 4e. Free walk (B1 & B5 return home across center line into Maroon's own half)
    if (t >= 24.50 && t <= OLAY.freeBdEnd) {
      const p = popAlphaScale(24.50, OLAY.freeBdEnd);
      const b1 = players.B1, b5 = players.B5;
      return {
        text: T('serbestB'),
        stil: 'free',
        mode: 'world',
        wx: (b1.x + b5.x) * 0.5 + 0.25,
        wy: Math.max(b1.y, b5.y) + 0.45,
        wz: 2.75,
        accent: COLORS.bd,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 5. Big orange YOSHI! shout near the teacher (positioned cleanly above teacher's head so face stays 100% clear)
    if (t >= OLAY.yoshi && t <= OLAY.yoshi + 2.25) {
      const p = popAlphaScale(OLAY.yoshi, OLAY.yoshi + 2.25);
      return {
        text: T('yoshi'),
        stil: 'gold',
        mode: 'yoshi',
        wx: 0.0,
        wy: -8.15,
        wz: 3.45,
        accent: COLORS.orangeBright,
        yoshi: true,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    // 6. Winner banner ("Teal team wins!" — synced tightly with 6/6 win at OLAY.win)
    if (t >= OLAY.win && t <= DURATION) {
      const p = popAlphaScale(OLAY.win, DURATION + 0.40);
      return {
        text: T('kazandi'),
        stil: 'win',
        mode: 'center',
        accent: COLORS.tq,
        victory: true,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    return null;
  }

  function evalStatusAndRule(t) {
    const durum = T('durum');
    let ruleIdx = 0;
    for (let i = RULES.length - 1; i >= 0; i--) {
      if (t >= RULES[i].startT) { ruleIdx = i; break; }
    }
    return { ruleIdx, statusText: durum[ruleIdx] || durum[0] };
  }

  // Smooth C1-continuous action focus point in world coordinates (zero jumps across 0..DURATION)
  function evalFocus(t, pm) {
    const t2x = pm.T2.x, t2y = pm.T2.y;
    const t5x = pm.T5.x, t5y = pm.T5.y;
    const mx = (pm.T2.x + pm.T3.x) * 0.5;
    const my = (pm.T2.y + pm.T3.y) * 0.5;
    const m5x = (pm.T5.x + pm.T6.x) * 0.5;
    const m5y = (pm.T5.y + pm.T6.y) * 0.5;
    const safeX = pm.T4.x * 0.72, safeY = pm.T4.y * 0.48;
    const bmx = (pm.B1.x + pm.B5.x) * 0.5;
    const bmy = (pm.B1.y + pm.B5.y) * 0.5;

    if (t < 3.2) return { x: 0.0, y: 0.0 };
    if (t < 7.2) {
      const w = smoothstep((t - 3.2) / 1.0);
      return { x: lerp(0, t2x, w), y: lerp(0, t2y, w) };
    }
    if (t < 10.2) {
      const w = smoothstep((t - 7.2) / 1.0);
      return { x: lerp(t2x, (t2x + t5x) * 0.5, w), y: lerp(t2y, (t2y + t5y) * 0.5, w) };
    }
    if (t < 11.1) {
      const w = smoothstep((t - 10.2) / 0.9);
      return { x: lerp((t2x + t5x) * 0.5, mx, w), y: lerp((t2y + t5y) * 0.5, my, w) };
    }
    if (t < 13.7) {
      return { x: mx, y: my };
    }
    if (t < 14.6) {
      const w = smoothstep((t - 13.7) / 0.9);
      return { x: lerp(mx, m5x, w), y: lerp(my, m5y, w) };
    }
    if (t < 17.1) {
      return { x: m5x, y: m5y };
    }
    if (t < 19.7) {
      const w = smoothstep((t - 17.1) / 1.2);
      return { x: lerp(m5x, safeX, w), y: lerp(m5y, safeY, w) };
    }
    if (t < 20.9) {
      const w = smoothstep((t - 19.7) / 1.2);
      return { x: lerp(safeX, bmx * 0.72, w), y: lerp(safeY, bmy * 0.60, w) };
    }
    if (t < 26.3) {
      return { x: bmx * 0.72, y: bmy * 0.60 };
    }
    if (t < 27.5) {
      const w = smoothstep((t - 26.3) / 1.1);
      return { x: lerp(bmx * 0.72, 0.0, w), y: lerp(bmy * 0.60, -1.6, w) };
    }
    if (t < 28.9) {
      return { x: 0.0, y: -1.6 };
    }
    if (t < 31.6) {
      const w = smoothstep((t - 28.9) / 2.2);
      return { x: lerp(0.0, 9.0, w), y: lerp(-1.6, 0.2, w) };
    }
    const w = smoothstep((t - 31.6) / 1.2);
    return { x: lerp(9.0, 6.2, w), y: lerp(0.2, 0.0, w) };
  }

  // 4. PURE STATE COMPUTATION
  function computeState(tRaw) {
    const t = clamp(tRaw, 0, DURATION);

    const playersList = [];
    const playerMap = {};
    let safeTq = 0;
    let safeBd = 0;
    for (let i = 0; i < PLAYER_META.length; i++) {
      const p = evalPlayerAt(PLAYER_META[i], t);
      playersList.push(p);
      playerMap[p.id] = p;
      if (p.inSafeZone) {
        if (p.team === 'tq') safeTq++;
        else safeBd++;
      }
    }

    const focus = evalFocus(t, playerMap);
    const teacher = evalTeacher(t, focus.x);
    const { ruleIdx, statusText } = evalStatusAndRule(t);
    const badge = evalBadge(t, playerMap);

    // Target-zone hint arrows & zone glow during Rule 0 (and pulse on safe arrival / YOSHI rush)
    let arrowAlpha = 0;
    if (t >= 0.25 && t <= 3.35) {
      arrowAlpha = smoothstep((t - 0.25) / 0.45) * (1 - smoothstep((t - 2.75) / 0.60));
    }

    let tqZoneGlow = arrowAlpha * 0.85;
    let bdZoneGlow = arrowAlpha * 0.85;
    if (t >= OLAY.safeTq && t <= OLAY.safeTq + 1.5) {
      tqZoneGlow = Math.max(tqZoneGlow, Math.sin(clamp((t - OLAY.safeTq) / 1.5, 0, 1) * Math.PI));
    }
    if (t >= OLAY.safeBd && t <= OLAY.safeBd + 1.5) {
      bdZoneGlow = Math.max(bdZoneGlow, Math.sin(clamp((t - OLAY.safeBd) / 1.5, 0, 1) * Math.PI));
    }
    if (t >= 21.9 && t <= 22.9) {
      bdZoneGlow = Math.max(bdZoneGlow, 0.75 * Math.sin(clamp((t - 21.9) / 1.0, 0, 1) * Math.PI));
    }
    if (t >= OLAY.yoshi && t <= OLAY.win + 0.5) {
      const rushPulse = 0.55 + 0.45 * Math.sin((t - OLAY.yoshi) * 6.5);
      tqZoneGlow = Math.max(tqZoneGlow, rushPulse);
      bdZoneGlow = Math.max(bdZoneGlow, rushPulse);
    }
    if (t >= OLAY.win) {
      tqZoneGlow = 1.0;
    }

    // Comic effects (tag bursts, rescue sparkles, safe-zone entry sparkles, YOSHI shout ring)
    const effects = [];
    const backEffects = [];
    if (t >= OLAY.tagT2 && t <= OLAY.tagT2 + 0.72) {
      effects.push({ type: 'tag', x: 4.58, y: -1.35, z: 0.78, prog: (t - OLAY.tagT2) / 0.72, color: '#D2553A' });
    }
    if (t >= OLAY.tagT5 && t <= OLAY.tagT5 + 0.72) {
      effects.push({ type: 'tag', x: 2.28, y: 0.95, z: 0.78, prog: (t - OLAY.tagT5) / 0.72, color: '#D2553A' });
    }
    if (t >= OLAY.saveT2 && t <= OLAY.saveT2 + 0.78) {
      effects.push({ type: 'save', x: 3.78, y: -1.25, z: 0.72, prog: (t - OLAY.saveT2) / 0.78, color: COLORS.tq });
    }
    if (t >= OLAY.saveT5 && t <= OLAY.saveT5 + 0.78) {
      effects.push({ type: 'save', x: 1.52, y: 1.02, z: 0.72, prog: (t - OLAY.saveT5) / 0.78, color: COLORS.tq });
    }
    if (t >= OLAY.safeTq && t <= OLAY.safeTq + 0.85) {
      effects.push({ type: 'save', x: 10.9, y: 5.7, z: 0.65, prog: (t - OLAY.safeTq) / 0.85, color: COLORS.tq });
    }
    if (t >= OLAY.safeBd && t <= OLAY.safeBd + 0.85) {
      effects.push({ type: 'save', x: -10.9, y: -5.8, z: 0.65, prog: (t - OLAY.safeBd) / 0.85, color: COLORS.bd });
    }
    if (t >= OLAY.tagB1 && t <= OLAY.tagB1 + 0.72) {
      effects.push({ type: 'tag', x: -4.58, y: -0.42, z: 0.78, prog: (t - OLAY.tagB1) / 0.72, color: '#D2553A' });
    }
    if (t >= OLAY.saveB1 && t <= OLAY.saveB1 + 0.78) {
      effects.push({ type: 'save', x: -4.60, y: -0.48, z: 0.72, prog: (t - OLAY.saveB1) / 0.78, color: COLORS.bd });
    }
    if (t >= OLAY.yoshi && t <= OLAY.yoshi + 0.95) {
      // Drawn behind teacher so teacher's face & hoodie stay 100% unobstructed
      backEffects.push({ type: 'yoshiBurst', x: 0.0, y: -8.15, z: 1.55, prog: (t - OLAY.yoshi) / 0.95, color: COLORS.orangeBright });
    }

    // Tag/rescue dashed connector pulse (brief, crisp visual readability)
    let linkLine = null;
    if (t >= OLAY.tagT2 - 0.08 && t <= OLAY.tagT2 + 0.40) {
      linkLine = { a: playerMap.B3, b: playerMap.T2, color: '#D2553A' };
    } else if (t >= OLAY.tagT5 - 0.08 && t <= OLAY.tagT5 + 0.40) {
      linkLine = { a: playerMap.B1, b: playerMap.T5, color: '#D2553A' };
    } else if (t >= OLAY.saveT2 - 0.08 && t <= OLAY.saveT2 + 0.42) {
      linkLine = { a: playerMap.T3, b: playerMap.T2, color: COLORS.tq };
    } else if (t >= OLAY.saveT5 - 0.08 && t <= OLAY.saveT5 + 0.42) {
      linkLine = { a: playerMap.T6, b: playerMap.T5, color: COLORS.tq };
    } else if (t >= OLAY.tagB1 - 0.08 && t <= OLAY.tagB1 + 0.40) {
      linkLine = { a: playerMap.T5, b: playerMap.B1, color: '#D2553A' };
    } else if (t >= OLAY.saveB1 - 0.08 && t <= OLAY.saveB1 + 0.42) {
      linkLine = { a: playerMap.B5, b: playerMap.B1, color: COLORS.bd };
    }

    // Gentle camera tracking — keeps BOTH safe zones & teacher legible always (tightened pan in VIDEO_YAKIN so bottom-left maroon corner never clips)
    const hasVideoZoom = !!window.VIDEO_YAKIN;
    let camPanX = 0;
    let camPanY = 0;
    let camZoom = 1.0;
    if (t >= 3.0) {
      const trackWeight = smoothstep((t - 3.0) / 1.2);
      const maxPanX = hasVideoZoom ? 4.5 : 14;
      const panScale = hasVideoZoom ? 0.50 : 1.15;
      const zoomGain = hasVideoZoom ? 0.008 : 0.026;
      camPanX = clamp(-focus.x * panScale, -maxPanX, maxPanX) * trackWeight;
      camPanY = clamp(-focus.y * 0.60, -5, 5) * trackWeight;
      camZoom = 1.0 + zoomGain * trackWeight * (1 - 0.45 * smoothstep((t - OLAY.win) / 1.2));
    }
    if (hasVideoZoom) {
      // Slight rightward frame centering offset so left safe-zone corner (-14, 7.5) & right corner (+14, -7.5) both have safe margin
      camPanX += 3.0;
    }

    // Deterministic victory confetti (synced right at OLAY.win)
    const confetti = [];
    if (t >= OLAY.win) {
      const dt = t - OLAY.win;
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
            alpha: clamp((STAGE_H + 20 - py) / 90, 0, 1) * clamp(dt / 0.30, 0, 1)
          });
        }
      }
    }

    return {
      t,
      ruleIdx,
      statusText,
      safeTq,
      safeBd,
      players: playersList,
      playerMap,
      teacher,
      focus,
      badge,
      effects,
      backEffects,
      linkLine,
      confetti,
      arrowAlpha,
      tqZoneGlow,
      bdZoneGlow,
      // Video yakın kadraj hook'u (sitede kullanılmıyor): window.VIDEO_YAKIN = [büyütme, dikey kaydırma oranı]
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

  function drawGymEnvironment(state, uScaleCss = 1) {
    // Soft warm gym backdrop (extended so uniform aspect scaling never shows gaps)
    const bgGrad = ctx.createLinearGradient(0, -300, 0, STAGE_H + 300);
    bgGrad.addColorStop(0, '#EFE9DC');
    bgGrad.addColorStop(1, '#E5DCCB');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-600, -600, STAGE_W + 1200, STAGE_H + 1200);

    const wallX = -20.5;
    const wallY = -9.6;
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

    // Sporty wall accent stripes (Turkuaz & warm amber, identical to Castleball)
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
    const winXs = [-12.5, -5.5, 1.5, 8.5];
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i], wx1 = wx0 + 4.4, wz0 = 2.95, wz1 = 4.65;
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
    const winYs = [-6.2, 1.2];
    for (let i = 0; i < winYs.length; i++) {
      const wy0 = winYs[i], wy1 = wy0 + 4.4;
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

    // Main hardwood gym court parquet
    const cCorners = [
      proj(-COURT_HX, -COURT_HY, 0),
      proj( COURT_HX, -COURT_HY, 0),
      proj( COURT_HX,  COURT_HY, 0),
      proj(-COURT_HX,  COURT_HY, 0)
    ];
    ctx.save();
    polyPath(cCorners);
    ctx.clip();

    const floorGrad = ctx.createLinearGradient(160, 180, 1040, 620);
    floorGrad.addColorStop(0, '#ECCB95');
    floorGrad.addColorStop(0.5, '#E4BE82');
    floorGrad.addColorStop(1, '#D9AF70');
    ctx.fillStyle = floorGrad;
    ctx.fill();

    // Alternating subtle parquet wood strips along court length
    const stripCount = 15;
    const stripH = (COURT_HY * 2) / stripCount;
    for (let i = 0; i < stripCount; i++) {
      const y0 = -COURT_HY + i * stripH;
      const y1 = y0 + stripH;
      if (i % 2 === 0) {
        polyPath([
          proj(-COURT_HX, y0, 0), proj(COURT_HX, y0, 0),
          proj(COURT_HX, y1, 0),  proj(-COURT_HX, y1, 0)
        ]);
        ctx.fillStyle = 'rgba(255, 245, 224, 0.14)';
        ctx.fill();
      }
      const sA = proj(-COURT_HX, y0, 0);
      const sB = proj( COURT_HX, y0, 0);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.strokeStyle = 'rgba(138, 92, 42, 0.11)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Soft daylight patches from the clerestory windows onto the parquet
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i], wx1 = wx0 + 4.4;
      polyPath([
        proj(wx0, -7.5, 0), proj(wx1, -7.5, 0),
        proj(wx1 - 1.6, -2.0, 0), proj(wx0 - 1.6, -2.0, 0)
      ]);
      ctx.fillStyle = 'rgba(255, 252, 236, 0.14)';
      ctx.fill();
    }

    // Very subtle team half tints so Teal half (left) and Maroon half (right) read at a glance
    polyPath([
      proj(-ZONE_X, -COURT_HY, 0), proj(0, -COURT_HY, 0),
      proj(0, COURT_HY, 0), proj(-ZONE_X, COURT_HY, 0)
    ]);
    ctx.fillStyle = 'rgba(11, 158, 158, 0.055)';
    ctx.fill();

    polyPath([
      proj(0, -COURT_HY, 0), proj(ZONE_X, -COURT_HY, 0),
      proj(ZONE_X, COURT_HY, 0), proj(0, COURT_HY, 0)
    ]);
    ctx.fillStyle = 'rgba(155, 29, 66, 0.055)';
    ctx.fill();

    // SAFE ZONE STRIPS (sideline to sideline at EACH end, tinted in the TARGET team's color!)
    // Left safe zone (far end of Teal's half): MAROON'S TARGET
    polyPath([
      proj(-COURT_HX, -COURT_HY, 0), proj(-ZONE_X, -COURT_HY, 0),
      proj(-ZONE_X,    COURT_HY, 0), proj(-COURT_HX, COURT_HY, 0)
    ]);
    ctx.fillStyle = `rgba(155, 29, 66, ${0.22 + 0.14 * state.bdZoneGlow})`;
    ctx.fill();

    // Subtle diagonal hatch inside left safe zone so it feels distinctly marked
    ctx.save();
    polyPath([
      proj(-COURT_HX, -COURT_HY, 0), proj(-ZONE_X, -COURT_HY, 0),
      proj(-ZONE_X,    COURT_HY, 0), proj(-COURT_HX, COURT_HY, 0)
    ]);
    ctx.clip();
    ctx.strokeStyle = `rgba(155, 29, 66, ${0.14 + 0.08 * state.bdZoneGlow})`;
    ctx.lineWidth = 2.0;
    for (let sy = -COURT_HY - 4; sy <= COURT_HY + 4; sy += 1.65) {
      const a = proj(-COURT_HX, sy, 0);
      const b = proj(-ZONE_X, sy + 2.4, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();

    // Right safe zone (far end of Maroon's half): TEAL'S TARGET
    // Use crisp blue-teal (cerulean-teal) with stronger opacity so it reads clearly blue-teal (not green) on warm parquet
    polyPath([
      proj(ZONE_X,   -COURT_HY, 0), proj(COURT_HX, -COURT_HY, 0),
      proj(COURT_HX,  COURT_HY, 0), proj(ZONE_X,    COURT_HY, 0)
    ]);
    ctx.fillStyle = `rgba(6, 138, 178, ${0.34 + 0.16 * state.tqZoneGlow})`;
    ctx.fill();

    // Crisp blue-teal diagonal hatch inside right safe zone
    ctx.save();
    polyPath([
      proj(ZONE_X,   -COURT_HY, 0), proj(COURT_HX, -COURT_HY, 0),
      proj(COURT_HX,  COURT_HY, 0), proj(ZONE_X,    COURT_HY, 0)
    ]);
    ctx.clip();
    ctx.strokeStyle = `rgba(5, 114, 154, ${0.24 + 0.10 * state.tqZoneGlow})`;
    ctx.lineWidth = 2.0;
    for (let sy = -COURT_HY - 4; sy <= COURT_HY + 4; sy += 1.65) {
      const a = proj(ZONE_X, sy, 0);
      const b = proj(COURT_HX, sy + 2.4, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();

    ctx.restore(); // end court parquet clip

    // Court markings, safe-zone tape lines, and Rule-0 arrows
    drawCourtMarkings(state);

    // Site-only floor zone labels (hidden in VIDEO_KAPLAMA mode so Python draws clean video overlays)
    if (!window.VIDEO_KAPLAMA) {
      drawSiteZoneLabels(state, uScaleCss);
    }

    // Two wooden gym benches flanking the teacher (identical to Castleball)
    drawGymBench();
  }

  function drawCourtMarkings(state) {
    const lineCol = 'rgba(255, 253, 247, 0.88)';

    // Outer boundary
    strokeWorldPolyline([
      [-COURT_HX, -COURT_HY],
      [ COURT_HX, -COURT_HY],
      [ COURT_HX,  COURT_HY],
      [-COURT_HX,  COURT_HY]
    ], lineCol, 2.6, true);

    // Center circle & bold center line
    strokeWorldArc(0, 0, 1.85, 0, Math.PI * 2, lineCol, 2.2, 36);
    strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], '#FFFFFF', 3.4);

    // Bold orange tape lines marking both safe zones (x = -10.6 & +10.6)
    if (state.bdZoneGlow > 0.02) {
      strokeWorldPolyline([[-ZONE_X, -COURT_HY], [-ZONE_X, COURT_HY]], `rgba(255, 106, 43, ${0.32 * state.bdZoneGlow})`, 10);
    }
    if (state.tqZoneGlow > 0.02) {
      strokeWorldPolyline([[ ZONE_X, -COURT_HY], [ ZONE_X, COURT_HY]], `rgba(255, 106, 43, ${0.32 * state.tqZoneGlow})`, 10);
    }
    strokeWorldPolyline([[-ZONE_X, -COURT_HY], [-ZONE_X, COURT_HY]], COLORS.orangeBright, 4.0);
    strokeWorldPolyline([[ ZONE_X, -COURT_HY], [ ZONE_X, COURT_HY]], COLORS.orangeBright, 4.0);

    // Subtle animated directional target arrows during Rule 0 (shows each team's target safe zone!)
    if (state.arrowAlpha > 0.01) {
      drawTargetArrows(state.arrowAlpha, state.t);
    }
  }

  function drawTargetArrows(alpha, t) {
    ctx.save();
    const drift = ((t * 1.6) % 1);
    const drawArrow = (x0, x1, y, color) => {
      const a0 = proj(x0, y, 0.04);
      const a1 = proj(x1, y, 0.04);
      const dx = a1.x - a0.x;
      const dy = a1.y - a0.y;
      const ang = Math.atan2(dy, dx);

      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * 0.72;
      ctx.lineWidth = 4.0;
      ctx.lineCap = 'round';
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -drift * 21;
      ctx.beginPath();
      ctx.moveTo(a0.x, a0.y);
      ctx.lineTo(a1.x, a1.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Clean arrowhead
      const hl = 13;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha * 0.88;
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(a1.x - Math.cos(ang - 0.52) * hl, a1.y - Math.sin(ang - 0.52) * hl);
      ctx.lineTo(a1.x - Math.cos(ang + 0.52) * hl, a1.y - Math.sin(ang + 0.52) * hl);
      ctx.closePath();
      ctx.fill();
    };

    // Teal's target -> right safe zone (along lower-mid lane)
    drawArrow(-1.5, 9.8, 3.0, COLORS.tq);
    // Maroon's target -> left safe zone (along upper-mid lane)
    drawArrow(1.5, -9.8, -3.0, COLORS.bd);
    ctx.restore();
  }

  function drawSiteZoneLabels(state, uScaleCss = 1) {
    // Clean, readable site-only floor pills below the near sideline for each safe zone (never shown in VIDEO_KAPLAMA)
    // Scales smoothly on mobile screens (like badges) and stays strictly inside frame under VIDEO_YAKIN.
    const mobileBoost = uScaleCss < 0.65 ? clamp(0.72 / Math.max(uScaleCss, 0.25), 1.0, 1.95) : 1.0;
    const isVideoZoom = !!window.VIDEO_YAKIN;
    const cam = state.camera;
    const drawZonePill = (wx, wy, label, color) => {
      const p = proj(wx, wy, 0);
      ctx.save();
      const fontSize = 14.5 * mobileBoost;
      ctx.font = `700 ${fontSize.toFixed(1)}px "Barlow Condensed", system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const w = tw + 18 * mobileBoost, h = 24 * mobileBoost;
      // Keep pill safely inside the visible stage bounds (including under VIDEO_YAKIN)
      const halfVisW = (STAGE_W * 0.5) / cam.zoom;
      const minX = STAGE_W * 0.5 - halfVisW - cam.panX + w * 0.5 + 14;
      const maxX = STAGE_W * 0.5 + halfVisW - cam.panX - w * 0.5 - 14;
      const px = clamp(p.x, minX, maxX);
      const halfVisH = (STAGE_H * 0.5) / cam.zoom;
      const maxY = STAGE_H * 0.5 + halfVisH - cam.panY - h * 0.5 - 10;
      const py = Math.min(p.y, maxY);
      ctx.translate(px, py);
      ctx.fillStyle = 'rgba(255, 253, 248, 0.90)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8 * Math.min(mobileBoost, 1.35);
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, h * 0.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    };
    const leftWy  = 8.45 + (mobileBoost - 1) * 1.15;
    const rightWy = 8.45 + (mobileBoost - 1) * 0.45;
    drawZonePill(isVideoZoom ? -11.3 : -12.1, leftWy,  T('hedefB'), COLORS.bd);
    drawZonePill(isVideoZoom ?  11.3 :  11.9, rightWy, T('hedefT'), COLORS.tq);
  }

  function drawGymBench() {
    // Two wooden gym benches flanking center line (identical to Castleball)
    const benches = [
      { bx0: -9.2, bx1: -3.2 },
      { bx0:  3.2, bx1:  9.2 }
    ];
    const by0 = -9.1, by1 = -8.35;
    const bh = 0.55;

    for (let b = 0; b < benches.length; b++) {
      const bx0 = benches[b].bx0, bx1 = benches[b].bx1;

      polyPath([
        proj(bx0 + 0.15, by0 + 0.25, 0), proj(bx1 + 0.15, by0 + 0.25, 0),
        proj(bx1 + 0.15, by1 + 0.35, 0), proj(bx0 + 0.15, by1 + 0.35, 0)
      ]);
      ctx.fillStyle = 'rgba(65, 42, 18, 0.22)';
      ctx.fill();

      const legXs = [bx0 + 0.55, (bx0 + bx1) * 0.5, bx1 - 0.55];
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
        proj(bx1, by1, bh),        proj(bx0, by1, bh)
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

  function drawCone(wx, wy) {
    // Crisp 3D isometric orange PE cone marking the safe-zone lines
    const base = proj(wx, wy, 0);
    const tip = proj(wx, wy, 0.42);
    ctx.save();

    // Soft ground shadow
    ctx.fillStyle = 'rgba(40, 28, 16, 0.24)';
    ctx.beginPath();
    ctx.ellipse(base.x + 2, base.y + 1.5, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Square/rounded orange base plate
    ctx.fillStyle = '#C2410C';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, 8.4, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cone body
    const cg = ctx.createLinearGradient(base.x - 7, tip.y, base.x + 7, base.y);
    cg.addColorStop(0, '#FB923C');
    cg.addColorStop(0.55, '#F97316');
    cg.addColorStop(1, '#C2410C');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(base.x - 6.4, base.y - 0.5);
    ctx.lineTo(tip.x - 1.6, tip.y);
    ctx.quadraticCurveTo(tip.x, tip.y - 1.2, tip.x + 1.6, tip.y);
    ctx.lineTo(base.x + 6.4, base.y - 0.5);
    ctx.quadraticCurveTo(base.x, base.y + 2.6, base.x - 6.4, base.y - 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reflective white collar stripe on cone
    const midY = lerp(base.y, tip.y, 0.48);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(base.x - 3.6, midY);
    ctx.quadraticCurveTo(base.x, midY + 1.4, base.x + 3.6, midY);
    ctx.stroke();

    ctx.restore();
  }

  // Mushroom Ball style kid hair drawing + Castleball girls' accessories (ties, headbands)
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
        const hbY = hy - hr * 0.16;
        const hbR = hr * 0.94;
        const a0 = Math.PI * 1.14;
        const a1 = Math.PI * 1.86;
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

  // Additive SIDE-PROFILE & BACK-VIEW hair helpers (same Mushroom Ball shapes, sizes, palette & accessories)
  function drawKidSideBackHair(hx, hy, hr, color, style, sway, outline, sideDir, acc, accColor) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(sideDir, 1);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.2, outline * 0.88);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const sw = -Math.abs(sway) * 0.9 - sway * sideDir * 0.35;

    if (style === 'bob') {
      ctx.lineWidth = outline;
      ctx.beginPath();
      ctx.moveTo(-hr * 0.12, -hr * 0.78);
      ctx.bezierCurveTo(-hr * 1.12, -hr * 0.62, -hr * 1.32 + sw * 0.7, hr * 0.20, -hr * 1.12 + sw, hr * 0.98);
      ctx.quadraticCurveTo(-hr * 0.66 + sw * 0.5, hr * 1.08, -hr * 0.24, hr * 0.84);
      ctx.quadraticCurveTo(-hr * 0.06, hr * 0.36, -hr * 0.12, -hr * 0.78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 'buns') {
      ctx.beginPath();
      ctx.arc(-hr * 0.44, -hr * 0.90, hr * 0.32, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        ctx.save();
        ctx.translate(-hr * 0.34, -hr * 0.76);
        ctx.rotate(-0.48);
        ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.32, hr * 0.18, 0, 0, Math.PI * 2);
        ctx.fillStyle = accColor; ctx.fill();
        ctx.lineWidth = Math.max(1.0, outline * 0.65); ctx.stroke();
        ctx.restore();
      }
    } else if (style === 'puffs') {
      ctx.beginPath();
      ctx.arc(-hr * 0.48, -hr * 0.86, hr * 0.40, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        ctx.save();
        ctx.translate(-hr * 0.36, -hr * 0.72);
        ctx.rotate(-0.46);
        ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.34, hr * 0.19, 0, 0, Math.PI * 2);
        ctx.fillStyle = accColor; ctx.fill();
        ctx.lineWidth = Math.max(1.0, outline * 0.65); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawKidSideHair(hx, hy, hr, color, style, outline, sideDir, acc, accColor) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(sideDir, 1);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.2, outline * 0.88);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawSideCap = (fringeLift = 0, napeY = 0.74) => {
      ctx.beginPath();
      ctx.moveTo(hr * 0.86, -hr * 0.34);
      ctx.quadraticCurveTo(hr * 0.68, -hr * (0.96 + fringeLift), -hr * 0.05, -hr * 1.04);
      ctx.bezierCurveTo(-hr * 0.82, -hr * 1.04, -hr * 1.12, -hr * 0.35, -hr * 0.96, hr * 0.34);
      ctx.quadraticCurveTo(-hr * 0.82, hr * napeY, -hr * 0.46, hr * napeY);
      ctx.quadraticCurveTo(-hr * 0.24, hr * 0.46, -hr * 0.26, hr * 0.16);
      ctx.quadraticCurveTo(-hr * 0.24, -hr * 0.18, hr * 0.16, -hr * 0.34);
      ctx.quadraticCurveTo(hr * 0.54, -hr * 0.42, hr * 0.86, -hr * 0.34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    };

    if (style === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(hr * 0.84, -hr * 0.34);
      ctx.lineTo(hr * 0.74, -hr * 0.88);
      ctx.lineTo(hr * 0.32, -hr * 0.86);
      ctx.lineTo(hr * 0.10, -hr * 1.28);
      ctx.lineTo(-hr * 0.28, -hr * 0.94);
      ctx.lineTo(-hr * 0.76, -hr * 1.14);
      ctx.bezierCurveTo(-hr * 1.06, -hr * 0.68, -hr * 1.12, -hr * 0.08, -hr * 0.95, hr * 0.40);
      ctx.quadraticCurveTo(-hr * 0.80, hr * 0.76, -hr * 0.46, hr * 0.74);
      ctx.quadraticCurveTo(-hr * 0.24, hr * 0.44, -hr * 0.26, hr * 0.16);
      ctx.quadraticCurveTo(-hr * 0.22, -hr * 0.22, hr * 0.18, -hr * 0.36);
      ctx.quadraticCurveTo(hr * 0.56, -hr * 0.44, hr * 0.84, -hr * 0.34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 'curly') {
      const curls = [
        [ 0.46, -0.80, 0.38], [ 0.00, -0.96, 0.44], [-0.48, -0.86, 0.44],
        [-0.84, -0.44, 0.42], [-0.86,  0.08, 0.39], [-0.64,  0.54, 0.35]
      ];
      ctx.fillStyle = '#261E1A';
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(curls[i][0] * hr, curls[i][1] * hr, curls[i][2] * hr + ctx.lineWidth, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = color;
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(curls[i][0] * hr, curls[i][1] * hr, curls[i][2] * hr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'buns') {
      drawSideCap(0, 0.72);
      ctx.beginPath();
      ctx.arc(-hr * 0.86, -hr * 0.62, hr * 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        ctx.save();
        ctx.translate(-hr * 0.68, -hr * 0.52);
        ctx.rotate(-0.62);
        ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.37, hr * 0.21, 0, 0, Math.PI * 2);
        ctx.fillStyle = accColor; ctx.fill();
        ctx.lineWidth = Math.max(1.0, outline * 0.65); ctx.strokeStyle = '#261E1A'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-hr * 0.07, -hr * 0.05, hr * 0.13, hr * 0.06, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fill();
        ctx.restore();
      }
    } else if (style === 'puffs') {
      drawSideCap(0, 0.72);
      ctx.beginPath();
      ctx.arc(-hr * 0.90, -hr * 0.54, hr * 0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        ctx.save();
        ctx.translate(-hr * 0.70, -hr * 0.46);
        ctx.rotate(-0.56);
        ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.40, hr * 0.22, 0, 0, Math.PI * 2);
        ctx.fillStyle = accColor; ctx.fill();
        ctx.lineWidth = Math.max(1.0, outline * 0.65); ctx.strokeStyle = '#261E1A'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-hr * 0.08, -hr * 0.05, hr * 0.14, hr * 0.065, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fill();
        ctx.restore();
      }
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.moveTo(hr * 0.92, -hr * 0.24);
      ctx.quadraticCurveTo(hr * 0.74, -hr * 1.00, -hr * 0.08, -hr * 1.06);
      ctx.bezierCurveTo(-hr * 0.94, -hr * 1.02, -hr * 1.18, -hr * 0.16, -hr * 0.96, hr * 0.86);
      ctx.quadraticCurveTo(-hr * 0.60, hr * 1.02, -hr * 0.28, hr * 0.72);
      ctx.quadraticCurveTo(-hr * 0.22, hr * 0.20, -hr * 0.14, -hr * 0.18);
      ctx.quadraticCurveTo(hr * 0.34, -hr * 0.38, hr * 0.92, -hr * 0.24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (acc === 'headband' && accColor) {
        const traceBand = () => {
          ctx.beginPath();
          ctx.moveTo(hr * 0.12, -hr * 0.96);
          ctx.quadraticCurveTo(-hr * 0.26, -hr * 0.56, -hr * 0.24, hr * 0.08);
        };
        traceBand();
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = hr * 0.34 + outline * 1.15;
        ctx.stroke();
        traceBand();
        ctx.strokeStyle = accColor;
        ctx.lineWidth = hr * 0.30;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(hr * 0.04, -hr * 0.84);
        ctx.quadraticCurveTo(-hr * 0.16, -hr * 0.62, -hr * 0.21, -hr * 0.34);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = Math.max(1.0, hr * 0.085);
        ctx.stroke();
      }
    } else if (style === 'wavy') {
      ctx.beginPath();
      ctx.moveTo(hr * 0.94, -hr * 0.34);
      ctx.quadraticCurveTo(hr * 1.12, -hr * 0.60, hr * 0.72, -hr * 0.88);
      ctx.quadraticCurveTo(hr * 0.28, -hr * 1.06, -hr * 0.12, -hr * 1.04);
      ctx.bezierCurveTo(-hr * 0.86, -hr * 1.02, -hr * 1.12, -hr * 0.34, -hr * 0.96, hr * 0.34);
      ctx.quadraticCurveTo(-hr * 0.82, hr * 0.74, -hr * 0.46, hr * 0.74);
      ctx.quadraticCurveTo(-hr * 0.24, hr * 0.46, -hr * 0.26, hr * 0.16);
      ctx.quadraticCurveTo(-hr * 0.22, -hr * 0.20, hr * 0.20, -hr * 0.34);
      ctx.quadraticCurveTo(hr * 0.60, -hr * 0.42, hr * 0.94, -hr * 0.34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      drawSideCap(0, 0.74);
    }
    ctx.restore();
  }

  function drawKidBackViewHair(hx, hy, hr, color, style, outline, acc, accColor) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = outline;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawTie = (tx, ty, rot, rx, ry) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = accColor; ctx.fill();
      ctx.lineWidth = Math.max(1.0, outline * 0.65); ctx.strokeStyle = '#261E1A'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-rx * 0.2, -ry * 0.22, rx * 0.35, ry * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fill();
      ctx.restore();
    };

    // Full hair-covered back of head (exact same Mushroom Ball circle + outline, zero front hairline seam)
    if (style === 'spiky') {
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.lineWidth = Math.max(1.2, outline * 0.88);
      ctx.beginPath();
      ctx.moveTo(hx - hr * 0.96, hy - hr * 0.24);
      ctx.quadraticCurveTo(hx - hr * 0.94, hy - hr * 0.72, hx - hr * 0.75, hy - hr * 1.12);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.quadraticCurveTo(hx + hr * 0.94, hy - hr * 0.72, hx + hr * 0.96, hy - hr * 0.24);
      ctx.fill(); ctx.stroke();
    } else if (style === 'buns' || style === 'puffs') {
      const isPuff = style === 'puffs';
      const bx = isPuff ? 0.78 : 0.72, by = isPuff ? 0.68 : 0.84, br = isPuff ? 0.45 : 0.35;
      ctx.lineWidth = Math.max(1.2, outline * 0.88);
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.arc(hx + side * hr * bx, hy - hr * by, hr * br, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.lineWidth = outline;
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (acc === 'ties' && accColor) {
        for (const side of [-1, 1]) {
          drawTie(hx + side * hr * (isPuff ? 0.62 : 0.60), hy - hr * (isPuff ? 0.58 : 0.72), side * (isPuff ? 0.92 : 0.78), hr * (isPuff ? 0.40 : 0.37), hr * (isPuff ? 0.22 : 0.21));
        }
      }
    } else if (style === 'curly') {
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const curls = [
        [-0.78, -0.44, 0.40], [-0.44, -0.84, 0.44], [0.04, -0.96, 0.46],
        [ 0.50, -0.82, 0.43], [ 0.80, -0.42, 0.39], [-0.74, 0.12, 0.36], [0.74, 0.12, 0.36]
      ];
      const lw = Math.max(1.2, outline * 0.88);
      ctx.fillStyle = '#261E1A';
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath(); ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr + lw, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = color;
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath(); ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (style === 'bob' && acc === 'headband' && accColor) {
        const hbY = hy - hr * 0.16, hbR = hr * 0.94, a0 = Math.PI * 1.14, a1 = Math.PI * 1.86;
        ctx.beginPath(); ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = '#261E1A'; ctx.lineWidth = hr * 0.34 + outline * 1.15; ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = accColor; ctx.lineWidth = hr * 0.30; ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hbY, hbR + hr * 0.03, Math.PI * 1.28, Math.PI * 1.54);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)'; ctx.lineWidth = Math.max(1.0, hr * 0.085); ctx.stroke();
      }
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
    const sit = w.sit; // smooth [0..1] seated cross-legged factor

    const S = 48.5;
    const outline = S * 0.048;
    const INK = '#261E1A';
    const jerseyCol = p.team === 'tq' ? COLORS.tq : COLORS.bd;
    const jerseyDk  = p.team === 'tq' ? COLORS.tqDark : COLORS.bdDark;

    const jumpZ = anim.jumpZ;
    const jumpPx = jumpZ * SCALE_Z;

    // 0a. Soft white protective halo on floor + aura when on a FREE WALK back
    if (p.freeHalo > 0.01) {
      const pulse = 0.88 + 0.12 * Math.sin(t * 7.5 + p.num);
      ctx.save();
      ctx.globalAlpha = p.freeHalo;
      // Soft glowing aura around body
      const auraG = ctx.createRadialGradient(foot.x, foot.y - S * 0.62, S * 0.12, foot.x, foot.y - S * 0.62, S * 0.82 * pulse);
      auraG.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
      auraG.addColorStop(0.65, 'rgba(255, 255, 255, 0.26)');
      auraG.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = auraG;
      ctx.beginPath();
      ctx.arc(foot.x, foot.y - S * 0.62, S * 0.82 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Crisp soft white floor protection ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(foot.x, foot.y, S * 0.52 * pulse, S * 0.25 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 0b. Subtle seated indicator ring on floor when tagged & sitting
    if (sit > 0.20) {
      ctx.save();
      ctx.globalAlpha = clamp((sit - 0.20) / 0.60, 0, 1) * 0.72;
      ctx.strokeStyle = p.team === 'tq' ? COLORS.tq : COLORS.bd;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.ellipse(foot.x, foot.y + 1, S * 0.44, S * 0.21, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 1. Grounded soft shadow
    ctx.save();
    const shScale = clamp(1 - jumpZ * 0.35, 0.52, 1) * lerp(1.0, 1.12, sit);
    ctx.fillStyle = `rgba(38, 28, 20, ${0.24 * clamp(1 - jumpZ * 0.35, 0.52, 1)})`;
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

    // Directional view weights from smoothed screen-space heading (0, +1 = pure FRONT at idle start)
    const dirX = anim.viewCx != null ? anim.viewCx : 0;
    const dirY = anim.viewSy != null ? anim.viewSy : 1;
    const sideDir = dirX >= 0 ? 1 : -1;
    const sitBlock = 1 - sit;
    const backW = smoothstep((-dirY - 0.72) / 0.14) * sitBlock;
    const sideW = smoothstep((Math.abs(dirX) - 0.24) / 0.34) * sitBlock * (1 - backW);
    const moveBlend = smoothstep((runAmp - 0.05) / 0.14) * sitBlock;
    const isPureFront = sideW < 0.001 && backW < 0.001 && moveBlend < 0.001;

    const leanW = runAmp * sitBlock * moveBlend * (0.35 + 0.65 * w.sprint) * clamp(1 - 0.65 * w.defend - 0.85 * w.reach - 0.85 * w.save, 0, 1);
    const leanRot = dirX * leanW * (0.20 + 0.10 * sideW);
    const leanShiftX = dirX * leanW * S * (0.065 + 0.025 * sideW);
    const leanShiftY = dirY * leanW * S * 0.035;

    const teamOff = p.team === 'bd' ? 2.1 : 0;
    const idleBreath = Math.sin(t * 3.4 + p.num * 1.3 + teamOff);
    const defendBounce = Math.sin(t * 5.2 + p.num * 1.15 + teamOff);

    const leanX = (w.reach * 0.15 + w.save * 0.10) * sf * S;
    const hipY = lerp(-S * 0.46 - bob, -S * 0.14, sit);
    const shoulderY = hipY - lerp(S * 0.40, S * 0.36, sit);
    const headDrop = (w.deflated * 0.040 - w.celebrate * 0.015) * S;
    const headY = shoulderY - S * 0.24 + headDrop;
    const bodyX = leanX + leanShiftX;

    // 2. LEGS & SNEAKERS (100% continuous C1 transition from standing/running to cross-legged seated pose — zero pop!)
    {
      const standFactor = 1 - sit;
      const stride = swing * S * (0.22 + 0.11 * w.sprint * moveBlend) * standFactor;
      const cosW = Math.cos(p.walkPhase);
      const liftAmp = runAmp * S * (0.08 + 0.035 * moveBlend) * standFactor;
      const liftL = Math.max(0, lerp(cosW, -cosW, moveBlend)) * liftAmp;
      const liftR = Math.max(0, lerp(-cosW, cosW, moveBlend)) * liftAmp;
      const latH = lerp(1.0, 0.18 + 0.82 * Math.abs(dirY), Math.max(sideW, moveBlend));
      const latF = lerp(1.0, 0.14 + 0.86 * Math.abs(dirY), Math.max(sideW, moveBlend));
      const strideDirX = lerp(1.0, dirX, moveBlend);
      const strideDirY = dirY * 0.55 * moveBlend;
      const depthSepY = dirX * S * 0.028 * Math.max(sideW, moveBlend) * standFactor;
      const legs = [
        { side: -1, lift: liftL, hx: bodyX - S * 0.08 * latH, fx: lerp(bodyX - S * 0.09 * latF - stride * strideDirX, bodyX - S * 0.24, sit), fy: lerp(-liftL - S * 0.05 - stride * strideDirY - depthSepY, -S * 0.05, sit) },
        { side:  1, lift: liftR, hx: bodyX + S * 0.08 * latH, fx: lerp(bodyX + S * 0.09 * latF + stride * strideDirX, bodyX + S * 0.24, sit), fy: lerp(-liftR - S * 0.05 + stride * strideDirY + depthSepY, -S * 0.05, sit) }
      ];
      if (!isPureFront && legs[0].fy > legs[1].fy) legs.reverse();

      // Draw skin legs fading smoothly into folded seated shorts/knees
      if (standFactor > 0.02) {
        ctx.save();
        ctx.globalAlpha = smoothstep(standFactor / 0.55);
        for (let i = 0; i < 2; i++) {
          const lg = legs[i];
          const liftN = lg.lift / (S * 0.10 + 1e-4);
          const kneeFwd = S * (0.08 * runAmp + 0.09 * liftN * runAmp) * moveBlend * standFactor;
          const kx = lerp((lg.hx + lg.fx) * 0.5 + dirX * kneeFwd, bodyX + lg.side * S * 0.24, sit);
          const ky = lerp((hipY + lg.fy) * 0.5 + dirY * kneeFwd * 0.35 - lg.lift * 0.55 * moveBlend, -S * 0.11, sit);
          ctx.strokeStyle = INK;
          ctx.lineWidth = S * 0.13 + outline * 1.4;
          ctx.beginPath();
          ctx.moveTo(lg.hx, hipY);
          ctx.quadraticCurveTo(kx, ky, lg.fx, lg.fy);
          ctx.stroke();

          ctx.strokeStyle = p.skin;
          ctx.lineWidth = S * 0.115;
          ctx.beginPath();
          ctx.moveTo(lg.hx, hipY);
          ctx.quadraticCurveTo(kx, ky, lg.fx, lg.fy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Seated folded-leg base (grows smoothly from behind/under shorts as sit 0 -> 1)
      if (sit > 0.02) {
        ctx.save();
        ctx.globalAlpha = smoothstep((sit - 0.10) / 0.65);
        ctx.fillStyle = '#2C3545';
        ctx.strokeStyle = INK;
        ctx.lineWidth = outline;
        const rx = lerp(S * 0.18, S * 0.28, sit);
        const ry = lerp(S * 0.08, S * 0.11, sit);
        ctx.beginPath();
        ctx.ellipse(bodyX, lerp(hipY + S * 0.05, -S * 0.08, sit), rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Sneakers smoothly glide outward and angle into cross-legged rest
      const shoeDirX = isPureFront ? sf : lerp(sf, dirX, Math.max(sideW, moveBlend));
      const shoeDirY = isPureFront ? 0 : dirY * Math.max(backW, moveBlend);
      for (let i = 0; i < 2; i++) {
        const lg = legs[i];
        const sx = lg.fx + shoeDirX * S * (0.04 + 0.02 * sideW) * standFactor;
        const sy = lg.fy + (S * 0.02 + shoeDirY * S * 0.025) * standFactor;
        const rx = lerp(S * 0.105, S * 0.095, sit);
        const ry = lerp(S * 0.055, S * 0.052, sit);
        const rot = lg.side * 0.25 * sit - lg.side * swing * dirX * 0.34 * moveBlend * standFactor;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, rot, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = outline;
        ctx.strokeStyle = INK;
        ctx.stroke();

        const dotX = lerp(lg.fx + shoeDirX * S * (0.06 + 0.02 * sideW), lg.fx + lg.side * S * 0.01, sit);
        const dotY = lerp(lg.fy + S * 0.01 + shoeDirY * S * 0.025, lg.fy - S * 0.01, sit);
        ctx.beginPath();
        ctx.arc(dotX, dotY, S * 0.031, 0, Math.PI * 2);
        ctx.fillStyle = jerseyCol;
        ctx.fill();
      }
    }

    // Forward lean of upper body (shorts, torso, arms, head) toward screen-space heading
    if (leanW > 0.001) {
      ctx.save();
      ctx.translate(bodyX, hipY);
      ctx.rotate(leanRot);
      ctx.translate(-bodyX, -hipY + leanShiftY);
    }

    const torsoW = S * lerp(0.38, 0.25, sideW);
    const torsoH = hipY - shoulderY + S * 0.03;

    // 3. ARMS (C1-smooth blending across all poses + clear front/back runner swing in side profile)
    const dirArms = (fx, fy, bx, by) => ({
      lx: lerp(-fx, bx, tRight),
      ly: lerp(fy, by, tRight),
      rx: lerp(-bx, fx, tRight),
      ry: lerp(by, fy, tRight)
    });

    const armRunSwing = swing * S * 0.11;
    const armRunPump  = swing * S * 0.09;
    const armRunLift  = (1 - Math.cos(p.walkPhase * 2)) * 0.5 * runAmp * S * 0.045;
    const idleArmWave = (1 - runAmp) * idleBreath * S * 0.022;
    const guardWave   = defendBounce * S * 0.036;
    const celebWave   = Math.sin(t * 11.5 + p.num * 1.3) * S * 0.075;

    // Profile/directional running arm targets (opposite phase to legs; far arm behind torso pumps boldly forward, near arm pumps cleanly at waist height clear of bib number)
    const armRunW = (w.idle + w.sprint) * moveBlend;
    const armAmp = swing * S * (0.20 + 0.11 * w.sprint);
    const nearIsL = sideDir > 0;
    const baseSideL = lerp(-0.22 * S, nearIsL ? -0.07 * S : -0.10 * S, sideW);
    const baseSideR = lerp( 0.22 * S, nearIsL ?  0.10 * S :  0.07 * S, sideW);
    const fwdBoostL = Math.max(0,  swing * dirX * sideDir) * S * (nearIsL ? 0.01 : 0.05 + 0.08 * sideW);
    const fwdBoostR = Math.max(0, -swing * dirX * sideDir) * S * (!nearIsL ? 0.01 : 0.05 + 0.08 * sideW);
    const runArmL = {
      x: baseSideL + armAmp * dirX * (nearIsL ? lerp(1, 0.86, sideW) : 1),
      y: (0.24 - 0.02 * w.sprint + (nearIsL ? 0.03 * sideW : 0)) * S + armAmp * dirY * 0.45 - fwdBoostL - armRunLift * 0.5
    };
    const runArmR = {
      x: baseSideR - armAmp * dirX * (!nearIsL ? lerp(1, 0.86, sideW) : 1),
      y: (0.24 - 0.02 * w.sprint + (!nearIsL ? 0.03 * sideW : 0)) * S - armAmp * dirY * 0.45 - fwdBoostR - armRunLift * 0.5
    };

    const pIdle = {
      lx: lerp(-0.22 * S + armRunSwing, runArmL.x, moveBlend),
      ly: lerp( 0.25 * S - armRunPump - armRunLift + idleArmWave, runArmL.y + idleArmWave, moveBlend),
      rx: lerp( 0.22 * S + armRunSwing, runArmR.x, moveBlend),
      ry: lerp( 0.25 * S + armRunPump - armRunLift - idleArmWave, runArmR.y - idleArmWave, moveBlend)
    };
    const pSprint = {
      lx: lerp(-0.25 * S + armRunSwing * 1.25, runArmL.x, moveBlend),
      ly: lerp( 0.19 * S - armRunPump * 1.25 - armRunLift, runArmL.y, moveBlend),
      rx: lerp( 0.25 * S + armRunSwing * 1.25, runArmR.x, moveBlend),
      ry: lerp( 0.19 * S + armRunPump * 1.25 - armRunLift, runArmR.y, moveBlend)
    };
    const pDefend = {
      lx: lerp(-0.28 * S, sideDir > 0 ? -0.18 * S : -0.30 * S, sideW), ly: 0.15 * S + guardWave,
      rx: lerp( 0.28 * S, sideDir > 0 ?  0.30 * S :  0.18 * S, sideW), ry: 0.15 * S - guardWave
    };
    const pReach = dirArms(0.43 * S, -0.06 * S, -0.26 * S, 0.14 * S);
    const pSave  = dirArms(0.40 * S,  0.04 * S, -0.22 * S, 0.16 * S);
    const pSit   = {
      lx: -0.22 * S, ly: 0.34 * S,
      rx:  0.22 * S, ry: 0.34 * S
    };
    // Free walk: hands raised gently near shoulders/cheeks (classic PE "hands up = free walk" signal!)
    const pFree = {
      lx: lerp(-0.26 * S, sideDir > 0 ? -0.14 * S : -0.28 * S, sideW) + armAmp * 0.18 * dirX * moveBlend + armRunSwing * 0.35 * (1 - moveBlend),
      ly: -0.10 * S + idleBreath * S * 0.018 + armAmp * 0.10 * dirY * moveBlend,
      rx: lerp( 0.26 * S, sideDir > 0 ?  0.28 * S :  0.14 * S, sideW) - armAmp * 0.18 * dirX * moveBlend + armRunSwing * 0.35 * (1 - moveBlend),
      ry: -0.10 * S - idleBreath * S * 0.018 - armAmp * 0.10 * dirY * moveBlend
    };
    const pCeleb = {
      lx: -0.29 * S, ly: -0.28 * S + celebWave,
      rx:  0.29 * S, ry: -0.28 * S - celebWave
    };
    const pDefl = {
      lx: -0.18 * S, ly: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012,
      rx:  0.18 * S, ry: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012
    };

    const poseArms = [
      [w.idle, pIdle], [w.sprint, pSprint], [w.defend, pDefend], [w.reach, pReach],
      [w.save, pSave], [w.sit, pSit], [w.freewalk, pFree], [w.celebrate, pCeleb], [w.deflated, pDefl]
    ];
    let lArmX = 0, lArmY = 0, rArmX = 0, rArmY = 0;
    for (let i = 0; i < poseArms.length; i++) {
      const wt = poseArms[i][0];
      if (wt > 0) {
        const pa = poseArms[i][1];
        lArmX += wt * pa.lx;
        lArmY += wt * pa.ly;
        rArmX += wt * pa.rx;
        rArmY += wt * pa.ry;
      }
    }
    lArmX += bodyX; lArmY += shoulderY;
    rArmX += bodyX; rArmY += shoulderY;

    // In side profile, trailing shoulder is nearer to camera (attached at center-back of narrow torso),
    // leading shoulder is farther (behind torso, pumping out in front)
    const rightIsBack = sideW > 0.25 && sideDir > 0;
    const lShX = bodyX + lerp(-S * 0.15, sideDir > 0 ? -torsoW * 0.14 : -torsoW * 0.30, sideW);
    const rShX = bodyX + lerp( S * 0.15, sideDir > 0 ?  torsoW * 0.30 :  torsoW * 0.14, sideW);
    const elbowBx = -dirX * S * (0.07 + 0.04 * sideW) * armRunW;
    const elbowBy = S * (0.06 + 0.04 * sideW) * armRunW;

    function drawArm(sx, sy, ex, ey) {
      // Short white T-shirt sleeve peeking under PE pinnie/bib shoulder
      const bent = armRunW > 0.001;
      const cx = (sx + ex) * 0.5 + elbowBx, cy = (sy + ey) * 0.5 + elbowBy;
      const mx = bent ? 0.4624 * sx + 0.4352 * cx + 0.1024 * ex : lerp(sx, ex, 0.32);
      const my = bent ? 0.4624 * sy + 0.4352 * cy + 0.1024 * ey : lerp(sy, ey, 0.32);
      const scx = lerp(sx, cx, 0.32), scy = lerp(sy, cy, 0.32);
      const trace = (x1, y1, qx, qy) => {
        ctx.beginPath(); ctx.moveTo(sx, sy);
        if (bent) ctx.quadraticCurveTo(qx, qy, x1, y1); else ctx.lineTo(x1, y1);
        ctx.stroke();
      };
      ctx.strokeStyle = INK;
      ctx.lineWidth = S * 0.105 + outline * 1.4;
      trace(ex, ey, cx, cy);

      ctx.strokeStyle = p.skin;
      ctx.lineWidth = S * 0.09;
      trace(ex, ey, cx, cy);

      // White T-shirt sleeve cap at top of arm (pinnie/bib look)
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = S * 0.096;
      trace(mx, my, scx, scy);

      ctx.beginPath();
      ctx.arc(ex, ey, S * 0.052, 0, Math.PI * 2);
      ctx.fillStyle = p.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Back (far) arm
    if (rightIsBack) drawArm(rShX, shoulderY + S * 0.06, rArmX, rArmY);
    else             drawArm(lShX, shoulderY + S * 0.06, lArmX, lArmY);

    // 4. ATHLETIC SHORTS & TEAM PINNIE/BIB JERSEY (narrows cleanly when turned in side profile)
    if (sit < 0.95) {
      const shW = S * lerp(0.35, 0.23, sideW);
      ctx.save();
      ctx.globalAlpha = smoothstep((1 - sit) / 0.55);
      ctx.beginPath();
      ctx.roundRect(bodyX - shW * 0.5, hipY - S * 0.06, shW, S * 0.15, S * 0.05);
      ctx.fillStyle = '#2C3545';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }

    // White PE T-shirt peeking at shoulders/sides under the team bib/pinnie
    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, S * 0.11);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();

    const jGrad = ctx.createLinearGradient(bodyX - torsoW * 0.5, shoulderY, bodyX + torsoW * 0.5, shoulderY);
    jGrad.addColorStop(0, jerseyCol);
    jGrad.addColorStop(0.65, jerseyCol);
    jGrad.addColorStop(1, jerseyDk);

    // Team bib/pinnie body over white undershirt
    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.45, shoulderY + S * 0.01, torsoW * 0.90, torsoH - S * 0.01, S * 0.09);
    ctx.fillStyle = jGrad;
    ctx.fill();

    // Crisp outer torso ink outline
    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, S * 0.11);
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Bib neckline scoop trim (shifts toward leading edge in profile; subtle high collar on back view)
    if (backW < 0.98) {
      ctx.beginPath();
      const neckX = bodyX + sideDir * torsoW * 0.20 * sideW;
      const neckR = S * 0.085 * lerp(1.0, 0.72, sideW);
      ctx.arc(neckX, shoulderY + S * 0.02, neckR, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = backW > 0.01 ? `rgba(255, 255, 255, ${(0.90 * (1 - backW)).toFixed(3)})` : 'rgba(255, 255, 255, 0.90)';
      ctx.lineWidth = Math.max(1.4, S * 0.042);
      ctx.stroke();
    }
    if (backW > 0.05) {
      ctx.beginPath();
      ctx.moveTo(bodyX - S * 0.075, shoulderY + S * 0.022);
      ctx.lineTo(bodyX + S * 0.075, shoulderY + S * 0.022);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.70 * backW).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, S * 0.032);
      ctx.stroke();
    }

    // Crisp Bib Number (1-6) — visible in all views, foreshortened at an angle in side profile
    ctx.font = `900 ${Math.round(S * 0.255)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.45)';
    ctx.lineWidth = 2.0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numY = shoulderY + torsoH * 0.56;
    if (sideW > 0.01) {
      const numX = bodyX + sideDir * torsoW * 0.09 * sideW;
      ctx.save();
      ctx.translate(numX, numY);
      ctx.scale(lerp(1.0, 0.70, sideW), 1);
      ctx.strokeText(String(p.num), 0, 0);
      ctx.fillText(String(p.num), 0, 0);
      ctx.restore();
    } else {
      ctx.strokeText(String(p.num), bodyX, numY);
      ctx.fillText(String(p.num), bodyX, numY);
    }

    // 5. FRONT (near) ARM
    if (rightIsBack) drawArm(lShX, shoulderY + S * 0.06, lArmX, lArmY);
    else             drawArm(rShX, shoulderY + S * 0.06, rArmX, rArmY);

    // 6. HEAD, FACE & MUSHROOM BALL HAIR + GIRLS' ACCESSORIES (FRONT / SIDE-PROFILE / BACK)
    const hr = S * 0.195;
    const bobSway = Math.sin(p.walkPhase - 0.6) * runAmp * hr * 0.14;
    const frontA = clamp(1 - sideW, 0, 1) * clamp(1 - backW, 0, 1);

    if (isPureFront) {
      // Exact untouched v5 FRONT drawing (pixel-identical when standing)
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
    } else {
      // Back-hair layer behind head circle
      const frontBackA = clamp(1 - sideW, 0, 1);
      if (frontBackA > 0.01) {
        ctx.save();
        if (frontBackA < 0.99) ctx.globalAlpha = frontBackA;
        drawKidBackHair(bodyX, headY, hr, p.hair, p.style, bobSway, outline);
        ctx.restore();
      }
      if (sideW > 0.01 && backW < 0.99) {
        const sA = sideW * (1 - backW);
        ctx.save();
        if (sA < 0.99) ctx.globalAlpha = sA;
        drawKidSideBackHair(bodyX, headY, hr, p.hair, p.style, bobSway, outline, sideDir, p.acc, p.accColor);
        ctx.restore();
      }

      // Single crisp Mushroom Ball head circle (+ subtle leading profile nose bump when sideW > 0)
      const profW = sideW * (1 - backW);
      ctx.beginPath();
      ctx.arc(bodyX, headY, hr, 0, Math.PI * 2);
      ctx.fillStyle = p.skin;
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      if (profW > 0.12) {
        ctx.save();
        ctx.translate(bodyX, headY);
        ctx.scale(sideDir, 1);
        // Seamless small rounded cartoon profile nose at leading edge
        const nx = hr * (0.88 + 0.16 * profW), ny = hr * 0.08;
        const nrx = hr * 0.18 * profW, nry = hr * 0.135 * profW;
        ctx.beginPath();
        ctx.ellipse(nx, ny, nrx, nry, 0.08, -Math.PI * 0.45, Math.PI * 0.48);
        ctx.fillStyle = p.skin;
        ctx.fill();
        ctx.lineWidth = outline * 0.92;
        ctx.strokeStyle = INK;
        ctx.stroke();
        // Clean skin blend over inner seam so head + nose read as one outline
        ctx.beginPath();
        ctx.arc(hr * 0.84, ny, hr * 0.14 * profW, 0, Math.PI * 2);
        ctx.fillStyle = p.skin;
        ctx.fill();
        ctx.restore();
      }

      // Face features: 2 dot eyes in front -> smoothly becomes 1 profile eye + mouth + ear in side -> fades out in back
      if (backW < 0.98) {
        const faceA = 1 - backW;
        const eyeR = Math.max(1.2, hr * 0.135);
        const fOff = sf * hr * 0.22;
        const leadFrontX = fOff + sideDir * hr * 0.24;
        const trailFrontX = fOff - sideDir * hr * 0.24;
        const leadX = lerp(leadFrontX, sideDir * hr * 0.56, sideW);
        const leadY = headY + lerp(hr * 0.04, -hr * 0.02, sideW);

        ctx.save();
        ctx.globalAlpha = faceA;
        ctx.fillStyle = '#1E1A18';
        ctx.beginPath();
        ctx.arc(bodyX + leadX, leadY, eyeR, 0, Math.PI * 2);
        ctx.fill();

        const trailA = clamp(1 - sideW * 1.65, 0, 1) * faceA;
        if (trailA > 0.01) {
          ctx.globalAlpha = trailA;
          ctx.beginPath();
          ctx.arc(bodyX + lerp(trailFrontX, sideDir * hr * 0.12, sideW), headY + hr * 0.04, eyeR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Profile mouth & cheek-side ear (fade smoothly in with sideW)
        const featA = smoothstep((sideW - 0.30) / 0.45) * faceA;
        if (featA > 0.01) {
          ctx.globalAlpha = featA;
          ctx.save();
          ctx.translate(bodyX, headY);
          ctx.scale(sideDir, 1);
          // Subtle cute profile mouth at leading lower cheek
          ctx.beginPath();
          ctx.moveTo(hr * 0.82, hr * 0.36);
          ctx.quadraticCurveTo(hr * 0.66, hr * 0.43, hr * 0.54, hr * 0.37);
          ctx.strokeStyle = INK;
          ctx.lineWidth = Math.max(1.0, outline * 0.56);
          ctx.stroke();
          // Small skin ear on trailing cheek side (anchors profile hairline)
          ctx.beginPath();
          ctx.ellipse(-hr * 0.14, hr * 0.12, hr * 0.16, hr * 0.20, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.skin;
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-hr * 0.14, hr * 0.12, hr * 0.16, hr * 0.20, 0, Math.PI * 0.42, Math.PI * 1.62);
          ctx.strokeStyle = INK;
          ctx.lineWidth = Math.max(1.0, outline * 0.78);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      // Hair layer: Front | Side-Profile | Back-View
      if (frontA > 0.01) {
        ctx.save();
        if (frontA < 0.99) ctx.globalAlpha = frontA;
        drawKidHair(bodyX, headY, hr, p.hair, p.style, sf, outline, p.acc, p.accColor);
        ctx.restore();
      }
      if (profW > 0.01) {
        ctx.save();
        if (profW < 0.99) ctx.globalAlpha = profW;
        drawKidSideHair(bodyX, headY, hr, p.hair, p.style, outline, sideDir, p.acc, p.accColor);
        ctx.restore();
      }
      if (backW > 0.01) {
        ctx.save();
        if (backW < 0.99) ctx.globalAlpha = backW;
        drawKidBackViewHair(bodyX, headY, hr, p.hair, p.style, outline, p.acc, p.accColor);
        ctx.restore();
      }
    }

    if (leanW > 0.001) ctx.restore();

    ctx.restore();
  }

  function drawTeacher(tr) {
    // Hoodie PE teacher (exact Castleball drawing code: black hoodie, white 'Ç' on chest, short dark hair, smile, light stubble, whistle)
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
    } else if (tr.shouting) {
      // Both arms energetic for "YOSHI!" shout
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

    // Mouth: pursed when whistling, open enthusiastic shout on YOSHI!, friendly smile otherwise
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

    // Comic whistle / shout sound waves
    if (tr.whistling || tr.shouting) {
      const pulse = (tr.t * 3.4) % 1;
      ctx.save();
      ctx.strokeStyle = tr.yoshiCall
        ? `rgba(255, 106, 43, ${0.95 - pulse * 0.42})`
        : `rgba(217, 119, 6, ${0.88 - pulse * 0.45})`;
      ctx.lineWidth = tr.yoshiCall ? 2.5 : 2.0;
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

  function drawBackEffects(state) {
    if (!state.backEffects || !state.backEffects.length) return;
    for (let i = 0; i < state.backEffects.length; i++) {
      const ef = state.backEffects[i];
      const p = proj(ef.x, ef.y, ef.z);
      const u = clamp(ef.prog, 0, 1);
      if (ef.type === 'yoshiBurst') {
        ctx.save();
        ctx.translate(p.x, p.y);
        const a = 1 - u;
        for (let r = 0; r < 2; r++) {
          const ru = clamp((u - r * 0.16) / 0.84, 0, 1);
          if (ru > 0) {
            ctx.strokeStyle = `rgba(255, 106, 43, ${(1 - ru) * 0.85})`;
            ctx.lineWidth = 4.2 * (1 - ru * 0.55);
            ctx.beginPath();
            ctx.ellipse(0, 0, 26 + ru * 76, 18 + ru * 42, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          const r0 = 26 + u * 26, r1 = 40 + u * 44;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 * 0.65);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 * 0.65);
          ctx.strokeStyle = `rgba(255, 106, 43, ${0.9 * a})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawEffects(state) {
    // Brief dashed tag / rescue link line between players
    if (state.linkLine) {
      const a = proj(state.linkLine.a.x, state.linkLine.a.y, 0.72);
      const b = proj(state.linkLine.b.x, state.linkLine.b.y, 0.62);
      ctx.save();
      ctx.strokeStyle = state.linkLine.color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash([6, 5]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < state.effects.length; i++) {
      const ef = state.effects[i];
      const p = proj(ef.x, ef.y, ef.z);
      const u = clamp(ef.prog, 0, 1);

      ctx.save();
      ctx.translate(p.x, p.y);

      if (ef.type === 'tag') {
        const a = 1 - u;
        ctx.strokeStyle = ef.color;
        ctx.globalAlpha = 0.9 * a;
        ctx.lineWidth = 3.0 * (1 - u * 0.45);
        ctx.beginPath();
        ctx.arc(0, 0, 9 + u * 24, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + 0.25;
          const r0 = 9 + u * 14, r1 = 18 + u * 26;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.strokeStyle = k % 2 === 0 ? ef.color : '#F59E0B';
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      } else if (ef.type === 'save') {
        const a = 1 - u;
        const cc = ef.color || COLORS.tq;
        ctx.strokeStyle = cc;
        ctx.globalAlpha = 0.9 * a;
        ctx.lineWidth = 3.2 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 12 + u * 28, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + u * 0.7;
          const sx = Math.cos(ang) * (16 + u * 24);
          const sy = Math.sin(ang) * (12 + u * 16) - u * 14;
          ctx.fillStyle = k % 2 === 0 ? cc : '#FFD84D';
          ctx.globalAlpha = 0.95 * a;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6 * (1 - u * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (ef.type === 'yoshiBurst') {
        // Energetic orange broadcast rings radiating from the teacher on "YOSHI!"
        const a = 1 - u;
        for (let r = 0; r < 2; r++) {
          const ru = clamp((u - r * 0.16) / 0.84, 0, 1);
          if (ru > 0) {
            ctx.strokeStyle = `rgba(255, 106, 43, ${(1 - ru) * 0.85})`;
            ctx.lineWidth = 4.2 * (1 - ru * 0.55);
            ctx.beginPath();
            ctx.ellipse(0, 0, 18 + ru * 76, 12 + ru * 42, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          const r0 = 16 + u * 26, r1 = 28 + u * 44;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 * 0.65);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 * 0.65);
          ctx.strokeStyle = `rgba(255, 106, 43, ${0.9 * a})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawConfetti(confetti, avoidVictoryBanner = false) {
    if (!confetti || confetti.length === 0) return;
    ctx.save();
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      // Keep victory banner area uncluttered so confetti stays visually behind/around it
      if (avoidVictoryBanner && c.x > STAGE_W * 0.5 - 230 && c.x < STAGE_W * 0.5 + 230 && c.y > 68 && c.y < 148) continue;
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
    const isYoshi = !!badge.yoshi;
    const isCenter = badge.mode === 'center';
    const mobileBoost = uScaleCss < 0.55 ? clamp(0.60 / Math.max(uScaleCss, 0.25), 1.0, 1.55) : 1.0;

    ctx.font = isYoshi
      ? '900 34px "Barlow Condensed", system-ui, sans-serif'
      : isVictory
        ? '900 28px system-ui, -apple-system, sans-serif'
        : isCenter
          ? '800 24px system-ui, -apple-system, sans-serif'
          : '800 18px system-ui, -apple-system, sans-serif';

    const textW = ctx.measureText(badge.text).width;
    const padX = isYoshi ? 28 : isCenter ? 24 : 16;
    const padY = isYoshi ? 12 : isCenter ? 13 : 9;
    const boxW = textW + padX * 2;
    const boxH = (isYoshi ? 38 : isVictory ? 34 : isCenter ? 30 : 22) + padY * 2;
    const effW = boxW * mobileBoost;
    const effH = boxH * mobileBoost;

    let bx = STAGE_W * 0.5;
    let by = isVictory ? 108 : 120;

    if (!isCenter) {
      const wp = proj(badge.wx, badge.wy, badge.wz);
      bx = (wp.x - STAGE_W * 0.5) * camera.zoom + STAGE_W * 0.5 + camera.panX;
      by = (wp.y - STAGE_H * 0.5) * camera.zoom + STAGE_H * 0.5 + camera.panY - (isYoshi ? 6 : 12);
      bx = clamp(bx, effW * 0.5 + 18, STAGE_W - effW * 0.5 - 18);
      by = clamp(by, effH * 0.5 + 16, STAGE_H - effH * 0.5 - 24);
    }

    ctx.translate(bx, by);
    ctx.scale(badge.scale * mobileBoost, badge.scale * mobileBoost);

    // Comic offset shadow
    ctx.fillStyle = 'rgba(28, 30, 38, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5 + 4, -boxH * 0.5 + 5, boxW, boxH, isYoshi ? 20 : 14);
    ctx.fill();

    // Pointer tail for world & YOSHI callouts
    if (!isCenter) {
      ctx.fillStyle = isYoshi ? COLORS.orangeBright : '#FFFDF9';
      ctx.strokeStyle = isYoshi ? '#9A3412' : COLORS.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-8, boxH * 0.5 - 2);
      ctx.lineTo(0, boxH * 0.5 + 11);
      ctx.lineTo(8, boxH * 0.5 - 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Bubble fill
    ctx.fillStyle = isYoshi ? COLORS.orangeBright : isVictory ? COLORS.tq : '#FFFDF9';
    ctx.strokeStyle = isYoshi ? '#9A3412' : isVictory ? '#065A5A' : COLORS.ink;
    ctx.lineWidth = isYoshi ? 3.2 : 2.8;
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, isYoshi ? 20 : 14);
    ctx.fill(); ctx.stroke();

    // Left color accent bar on standard comic callout bubbles
    if (!isVictory && !isYoshi) {
      ctx.fillStyle = badge.accent || COLORS.tq;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5 + 5, -boxH * 0.5 + 6, 5.5, boxH - 12, 3);
      ctx.fill();
    }

    // Cover pointer seam
    if (!isCenter) {
      ctx.fillStyle = isYoshi ? COLORS.orangeBright : '#FFFDF9';
      ctx.fillRect(-7, boxH * 0.5 - 4, 14, 4);
    }

    // Text
    ctx.fillStyle = (isVictory || isYoshi) ? '#FFFFFF' : COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, (isVictory || isYoshi) ? 0 : 3, 1);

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
    // Uniform aspect-ratio scaling (zero distortion across 16:9 video, 16:10 desktop & 4:3 mobile)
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

    // Layer 1: Gym walls, windows, parquet floor, court lines, safe zones, benches
    drawGymEnvironment(state, uScale);

    // Layer 1b: Back effects behind characters (YOSHI shout rings behind teacher so face stays 100% clear)
    drawBackEffects(state);

    // Layer 2: Depth-sorted 3D entities (teacher + 8 orange cones + 12 players)
    const drawables = [];
    drawables.push({
      depth: depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(state.teacher)
    });
    for (let i = 0; i < CONE_YS.length; i++) {
      const cy = CONE_YS[i];
      drawables.push({ depth: depthOf(-ZONE_X, cy) - 0.02, draw: () => drawCone(-ZONE_X, cy) });
      drawables.push({ depth: depthOf( ZONE_X, cy) - 0.02, draw: () => drawCone( ZONE_X, cy) });
    }
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: depthOf(p.x, p.y) + 0.05,
        draw: () => drawPlayer(p)
      });
    }

    drawables.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < drawables.length; i++) drawables[i].draw();

    // Layer 3: Comic tag/rescue/safe-zone effects
    drawEffects(state);

    ctx.restore(); // end camera transform

    // Layer 4: Victory confetti (screen space, strictly behind victory banner)
    drawConfetti(state.confetti, !!(state.badge && state.badge.victory && !window.VIDEO_KAPLAMA));

    // Layer 5: Single comic callout badge on top (video kaplamasında rozeti Python çizer)
    if (!window.VIDEO_KAPLAMA) drawBadge(state.badge, state.camera, uScale);

    // Video kamerası için: rozet, odak noktası ve oyuncuların ekran konumu (sitede kullanılmıyor)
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
      let rb = null;
      if (bd) {
        const q = bd.mode === 'center'
          ? { x: canvas.width / 2, y: canvas.height * 0.22 }
          : ekran(bd.wx, bd.wy, bd.wz || 0);
        rb = {
          x: q.x,
          y: bd.mode === 'center' ? q.y : Math.max(q.y, canvas.height * 0.11),
          metin: bd.text,
          stil: bd.stil || 'action',
          alfa: bd.alpha,
          olcek: bd.scale || 1
        };
      }
      const focusPt = ekran(state.focus.x, state.focus.y, 0.8);
      state.odak = {
        rozet: rb ? rb.x : null,
        rozetBilgi: rb,
        odak: { x: focusPt.x, y: focusPt.y },
        kisiler: state.players.map(p => {
          const q = ekran(p.x, p.y, 0.6);
          return [p.id, q.x, q.y, p.pose];
        }),
        toplar: [[focusPt.x, 'air']]
      };
    }

    ctx.restore();

    return state;
  }

  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
