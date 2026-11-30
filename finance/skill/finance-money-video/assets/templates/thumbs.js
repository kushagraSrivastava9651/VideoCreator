// THUMBNAILS TEMPLATE — rendered by `fv thumbs <name>` (copied to processing/<name>/src/thumbs.js on first run).
// Three 9:16 covers, one per second: a = 0–1 s, b = 1–2 s, c = 2–3 s (stills at 0.6 / 1.6 / 2.6 s); a becomes thumb.png.
// Rules: 3–6 huge words (100–210 px), one money device + the character, one glow; only numbers the video says; the
// only branding is a cap. Example below = the Byju's covers; rewrite the words, caps and props for each video.
const { C, scene, node, text, rrect, rect, path, circle, actor, floor, billDoc, moneyTank, flow, edgeGlow, spotlight } = E;
const BYJUS = { label: "BYJU'S", color: '#813588', brim: '#5E2464', ink: '#FFFFFF', size: 24 };
const big = (str, x, y, size, color, glow) => text(str, x, y, { size, color, glow: glow || null, gs: 12, weight: 700 });
const domino = (x, y, s, r, fallen) => node(x, y, { s, r }, () => {
  rrect(-60, -130, 120, 260, 18, { fill: fallen ? '#E5383B' : C.cream, stroke: fallen ? '#9E1F22' : '#9c9686', w: 4 });
  rect(-46, -2, 92, 4, { fill: fallen ? '#9E1F22' : '#9c9686' });
});

// ---- a · "$22 BILLION / IN COURT OVER / ₹158 CR" — the paradox, with the bill -------------------------------------
scene(0, 1, { bg: C.bgRed, cam: [540, 960, 1.0] }, () => {
  edgeGlow(0, 1, { color: C.red, o: 0.5 });
  big('$22 BILLION', 540, 300, 168, C.gold, C.gold);
  big('IN COURT OVER', 540, 470, 104, C.text);
  big('₹158 CR', 540, 650, 210, C.red, C.red);
  floor(1560);
  actor(330, 1560, { s: 2.0, pose: 'hands', expr: 'shock', cap: BYJUS });
  billDoc(790, 1200, { s: 1.45, stamp: 'UNPAID', r: 8 });
});

// ---- b · "LOST ₹8,245 CR / IN ONE YEAR" — the cash tank, nearly empty ---------------------------------------------
scene(1, 2, { bg: C.bgBody, cam: [540, 960, 1.0] }, () => {
  edgeGlow(1, 2, { color: C.red, o: 0.4 });
  big('LOST', 540, 280, 130, C.text);
  big('₹8,245 CR', 540, 450, 190, C.red, C.red);
  big('IN ONE YEAR', 540, 610, 96, C.text);
  floor(1620);
  actor(250, 1620, { s: 1.75, pose: 'facepalm', expr: 'worried', cap: BYJUS });
  moneyTank(730, 1160, { s: 1.75, level: 0.07, label: '' });
  flow('M 730,1430 L 730,1900', 0, 2, { shape: 'speck', color: C.red, glowColor: C.redD, size: 14, rate: 14, speed: 600 });
});

// ---- c · "3 DECISIONS / BROKE BYJU'S" — the dominoes falling -------------------------------------------------------
scene(2, 3, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 1150, 620, 2, 3, { color: C.red, o: 0.18 });
  big('3 DECISIONS', 540, 300, 150, C.text);
  big("BROKE BYJU'S", 540, 470, 130, C.amber, C.amber);
  floor(1500);
  domino(560, 1440, 1.25, 78, true);
  domino(720, 1390, 1.25, 52, true);
  domino(880, 1340, 1.25, 18, false);
  actor(230, 1500, { s: 1.7, pose: 'facepalm', expr: 'sad', cap: BYJUS });
});

scene(3, E.TL.duration, { bg: C.bg }, () => {});
E.finalize();
