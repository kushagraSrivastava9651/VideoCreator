// Example storyboard: "Drink water before your morning tea or coffee" (9:16 Short).
// Every time comes from a spoken word (T / seg), so it re-times itself to any read of the same script.
const {
  W, H, C, T, seg, scene, node, text, path, circle, rrect, actor, floor, bed, bedroom, nightstand, alarmClock, windowFrame,
  countertop, glass, mug, jar, pill, phone, brain, stomach, kidney, bladder, cell, neurons, flow, fog, breath, sweat, zzz,
  burst, ring, label, cross, gauge, spotlight, edgeGlow, chapter, word, caption, camCut, camTo, frame, shake, sfx, music,
} = E;
const end = E.TL.duration;
const FY = 1300;                                   // floor line for room shots

// ---- shot boundaries (all on spoken words) ---------------------------------
const tStop = T('S1', 'Stop');
const tB = T('S2', 'Before'), tC = T('S3', 'drink'), tD = seg('S4').start - 0.1;
const tE = T('S4', 'leaving'), tF = seg('S5').start - 0.1, tG = T('S5', 'while'), tH = T('S5', 'glass') - 0.3;
const tI = T('S5', 'wakes'), tJ = seg('S6').start - 0.1, tK = T('S6', 'fires'), tL = T('S6', 'and');
const tM = seg('S7').start - 0.1, tN = T('S7', 'or'), tO = seg('S8').start - 0.1, tP = seg('S9').start - 0.1;
const tP2 = T('S9', 'start'), tQ = seg('S10').start - 0.1, tR = seg('S12').start - 0.1;

// ---- A. "Stop!" — caught reaching for the coffee -----------------------------
scene(0, tB, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  floor(FY);
  windowFrame(860, 560, { sky: 'dawn' });
  countertop(700, FY, { w: 520 });
  mug(700, FY - 254, { s: 1.3, drink: 'coffee' });
  const a = actor(330, FY, { s: 1.6, pose: 'offer', expr: 'neutral' });
  a.expr(tStop, 'shock').pose(tStop, 'stand', 0.2);
  word('STOP!', tStop, tB, { y: 330, size: 190, color: C.red, glow: C.red, how: 'pop' });
  edgeGlow(tStop, tB, { color: C.red, o: 0.5 });
  shake(tStop, 16, 0.4);
  sfx('hit', tStop); sfx('stop', tStop, { dur: 0.6 });
  music(0, 'tense');
  camTo(tStop, tB, 520, 900, 1.12, 'out');
});

// ---- B. "your morning tea or coffee" ------------------------------------------
scene(tB, tC, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  chapter('7:00 AM', tB, tC);
  rrect(-200, 1180, 1480, 30, 6, { fill: C.furnL, stroke: C.lineL, w: 3 });
  spotlight(540, 1050, 520, tB, tC + 1, { color: C.amber, o: 0.22 });
  mug(330, 1060, { s: 2.3, drink: 'tea' }).show(tB, 'drop');
  mug(750, 1060, { s: 2.3, drink: 'coffee' }).show(T('S2', 'coffee') - 0.15, 'drop');
  caption('tea', 330, 1300, T('S2', 'tea'), null, { color: C.amber, size: 52 });
  caption('coffee', 750, 1300, T('S2', 'coffee'), null, { color: C.amber, size: 52 });
  sfx('thud', T('S2', 'tea') - 0.05, { gain: 0.5 }); sfx('thud', T('S2', 'coffee') - 0.05, { gain: 0.5 });
  camTo(tB, tC, 540, 1080, 1.1, 'lin');
});

// ---- C. "drink this first." --------------------------------------------------
scene(tC, tD, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 960, 520, tC, tD + 1, { color: C.blue, o: 0.3 });
  const g = glass(540, 960, { s: 3.4, level: 0.9, glow: true }).show(tC, 'drop', 0.35).float(8, 0.5);
  burst(540, 900, T('S3', 'this'), { color: C.blueL, r: 260, n: 12 });
  word('FIRST', T('S3', 'first'), tD, { y: 1480, size: 150, color: C.blueL, glow: C.blue });
  sfx('drip', tC + 0.05);
  music(tC, 'hope');
});

// ---- D. "While you sleep, your body loses water just by breathing and sweating" --
scene(tD, tE, { bg: C.bgCold, cam: [480, 1000, 1.05] }, () => {
  chapter('2:14 AM', tD, tE);
  const room = bedroom({ x: 120, floorY: 1250, sky: 'night', time: '2:14' });
  zzz(250, 1010, tD, T('S4', 'breathing'));
  // the sleeper's mouth is at about (232, 1110)
  breath(250, 1105, T('S4', 'breathing'), tE + 0.5, { dir: 1, every: 0.9 });
  caption('breath', 420, 980, T('S4', 'breathing') + 0.2, null, { color: C.blueL, size: 44 });
  sweat(205, 1050, T('S4', 'sweating'), tE + 0.3, { spread: 0.8 });
  caption('sweat', 150, 940, T('S4', 'sweating') + 0.1, null, { color: C.blueL, size: 44 });
  frame(T('S4', 'loses') - 0.2, T('S4', 'breathing'), [20, 640, 800, 1340]);
  music(tD, 'calm');
});

// ---- E. "leaving your brain and body running on empty." — x-ray + tank draining --
scene(tE, tF, { bg: C.bgBody, cam: [560, 900, 1.0] }, () => {
  floor(1420);
  const a = actor(360, 1420, { s: 2.2, expr: 'dizzy', pose: 'slump' });
  const org = a.xray(tE - 0.3, tF + 1);
  org.brain.dry(T('S4', 'brain'), tF + 1, 0.8).issue(T('S4', 'brain'), tF + 1);
  const gg = gauge(840, 820, { s: 1.15, level: 0.85, pct: false, label: 'water' }).show(tE, 'pop');
  gg.level(tE + 0.2, 0.12, T('S4', 'empty') - tE);
  edgeGlow(T('S4', 'empty'), tF + 0.2, { color: C.red, o: 0.4 });
  sfx('boom', T('S4', 'empty'));
  music(T('S4', 'running'), 'tense');
});

// ---- F. "Instead of reaching straight for caffeine" — groggy, going for the coffee
scene(tF, tG, { bg: C.bgWarm, cam: [560, 960, 1.0] }, () => {
  chapter('MORNING', tF, tH);
  floor(FY);
  windowFrame(200, 560, { sky: 'dawn' });
  countertop(760, FY, { w: 520 });
  const m = mug(800, FY - 254, { s: 1.3, drink: 'coffee' });
  spotlight(800, FY - 260, 200, T('S5', 'caffeine') - 0.2, tG + 1, { color: C.amber, o: 0.5 });
  const a = actor(180, FY, { s: 1.6, pose: 'slump', expr: 'tired' });
  a.walk(tF + 0.1, T('S5', 'straight'), 420);
  a.pose(T('S5', 'straight'), 'offer', 0.3);
  caption('caffeine', 800, FY - 420, T('S5', 'caffeine'), null, { color: C.amber, size: 52 });
});

// ---- G. "while you're dehydrated," — a cell shrivels ---------------------------
scene(tG, tH, { bg: C.bgRed, cam: [540, 960, 1.0] }, () => {
  const c = cell(540, 900, 250).show(tG, 'cut');
  c.shrink(tG + 0.15, 0.58, tH - tG - 0.1);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) {
    flow(`M ${540 + dx * 150},${900 + dy * 150} L ${540 + dx * 430},${900 + dy * 430}`, tG + 0.1, tH, { shape: 'drop', size: 10, rate: 4, speed: 320, spread: 4 });
  }
  caption('dehydrated', 540, 1400, T('S5', 'dehydrated'), null, { color: C.red, size: 64, weight: 700 });
  edgeGlow(tG, tH, { color: C.red, o: 0.35 });
  camTo(tG, tH, 540, 920, 1.12, 'lin');
});

// ---- H. "a glass of water" — drinking it --------------------------------------
scene(tH, tI, { bg: C.bgCold, cam: [520, 900, 1.25] }, () => {
  floor(FY);
  windowFrame(860, 560, { sky: 'day' });
  const a = actor(480, FY, { s: 1.6, pose: 'holdUp', expr: 'smile' });
  let gl;
  a.hold(tH, tI + 1, () => { gl = glass(18, 0, { s: 0.85, level: 0.9 }); });
  a.pose(T('S5', 'water'), 'drink', 0.3).expr(T('S5', 'water'), 'sip');
  gl.fill(T('S5', 'water') + 0.3, 0.15, tI - T('S5', 'water'));
  sfx('gulp', T('S5', 'water') + 0.35); sfx('gulp', T('S5', 'water') + 0.8);
  music(tH, 'hope');
});

// ---- I. "wakes up your brain first." — neurons fire ----------------------------
scene(tI, tJ, { bg: C.bgBody, cam: [540, 900, 1.0] }, () => {
  chapter('INSIDE YOUR BODY', tI, tM);
  const net = neurons(540, 860, 980, 1100, { n: 18 }).fire(tI + 0.1, tJ + 1, 1.2);
  flow('M 540,1700 C 520,1500 600,1350 600,1190', tI, tJ + 1, { shape: 'drop', size: 9, rate: 9, speed: 380 });
  const b = brain(540, 860, 3.3).show(tI, 'pop');
  b.heal(tI + 0.2, tJ + 1);
  label('brain', 540, 1380, T('S5', 'brain'), { color: C.blueL, size: 60 });
  sfx('zap', tI + 0.1); sfx('zap', tI + 0.5); sfx('sparkle', T('S5', 'brain'));
  music(tI, 'lift');
});

// ---- J. "It clears out that heavy morning brain fog," --------------------------
scene(tJ, tK, { bg: C.bgBody, cam: [540, 900, 1.08] }, () => {
  const b = brain(540, 880, 3.1);
  b.dry(tJ - 1, T('S6', 'clears') + 0.6, 0.86).heal(T('S6', 'clears') + 0.4, tK + 1);
  fog(540, 880, 760, 520, tJ - 1, tK - 0.1, { n: 18, o: 0.55, fadeOut: tK - T('S6', 'clears') - 0.1 });
  caption('brain fog', 540, 1330, T('S6', 'brain'), null, { color: C.fog, size: 56, weight: 700 });
  sfx('swell', T('S6', 'clears'), { dur: 1.2 });
  camTo(tJ, tK, 540, 880, 1.0, 'out');
});

// ---- K. "fires up your digestion," -------------------------------------------
scene(tK, tL, { bg: C.bgBody, cam: [540, 960, 1.0] }, () => {
  flow('M 552,120 L 552,560', tK, tL + 1, { shape: 'drop', size: 11, rate: 8, speed: 520 });
  const s = stomach(540, 920, 3.5, { healColor: C.amber }).show(tK, 'pop');
  s.heal(tK + 0.15, tL + 1).pulse(tK + 0.2, tL + 1, 0.03, 1.4);
  burst(470, 1020, tK + 0.35, { color: C.amber, r: 220 });
  label('digestion', 540, 1430, T('S6', 'digestion'), { color: C.amber, size: 60 });
});

// ---- L. "and helps your kidneys flush out overnight waste." --------------------
scene(tL, tM, { bg: C.bgBody, cam: [540, 980, 1.0] }, () => {
  const kL = kidney(370, 820, 2.2, { side: 'L' }).show(tL, 'pop');
  const kR = kidney(710, 820, 2.2, { side: 'R' }).show(tL + 0.08, 'pop');
  const bl = bladder(540, 1450, 1.7).show(tL + 0.15, 'pop');
  // clean water in from above, waste out through the ureters to the bladder
  flow('M 300,420 C 330,560 340,640 360,700', T('S6', 'kidneys'), tM + 1, { shape: 'drop', size: 9, rate: 7, speed: 360 });
  flow('M 780,420 C 750,560 740,640 720,700', T('S6', 'kidneys'), tM + 1, { shape: 'drop', size: 9, rate: 7, speed: 360 });
  flow('M 449,829 C 510,850 525,930 520,1066 L 528,1380', T('S6', 'flush'), tM + 1, { shape: 'speck', color: C.wasteL, glowColor: C.amberD, size: 9, rate: 7, speed: 330 });
  flow('M 631,829 C 570,850 555,930 560,1066 L 552,1380', T('S6', 'flush'), tM + 1, { shape: 'speck', color: C.wasteL, glowColor: C.amberD, size: 9, rate: 7, speed: 330 });
  kL.heal(T('S6', 'kidneys'), tM + 1); kR.heal(T('S6', 'kidneys'), tM + 1);
  label('kidneys', 540, 520, T('S6', 'kidneys'), { color: C.blueL, size: 60 });
  caption('waste', 780, 1450, T('S6', 'waste'), null, { color: C.wasteL, size: 52, weight: 700 });
  sfx('bubbles', T('S6', 'flush'));
});

// ---- M. "You don't need expensive supplements" --------------------------------
scene(tM, tN, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  music(tM, 'calm');
  spotlight(540, 1000, 480, tM, tN + 1, { color: C.amber, o: 0.18 });
  jar(540, 1080, { s: 2.4, price: '₹₹₹', label: 'MEGA', sub: 'VITA+' }).show(tM, 'drop');
  [[250, 1250, -30], [820, 1230, 20], [330, 1330, 60], [760, 1340, -50]].forEach(([x, y, r], i) =>
    pill(x, y, { s: 1.4, r }).show(T('S7', 'expensive') + i * 0.08, 'drop'));
  cross(540, 900, 230, T('S7', 'supplements') + 0.2);
});

// ---- N. "or a complicated morning routine." ----------------------------------
scene(tN, tO, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  phone(540, 950, { s: 2.6 }).show(tN, 'rise');
  ['5:00 ice bath', '12-step skincare', '8 supplements', 'green juice', '40 min journal'].forEach((s, i) =>
    text(s, 540, 640 + i * 120, { size: 52, weight: 400, color: C.dim }).show(tN + 0.12 + i * 0.12, 'rise', 0.2));
  cross(540, 900, 250, T('S7', 'routine') + 0.1);
});

// ---- O. "Real health starts with the simplest habits." -------------------------
scene(tO, tP, { bg: C.bgWarm, cam: [540, 900, 1.15] }, () => {
  floor(FY);
  const win = windowFrame(820, 600, { sky: 'dawn', s: 1.2 });
  win.sky(T('S8', 'starts'), 'day', 1.4);
  spotlight(540, 1000, 600, tO, tP + 1, { color: C.amber, o: 0.25 });
  const a = actor(480, FY, { s: 1.8, pose: 'holdUp', expr: 'content' });
  a.hold(tO, tP + 1, () => glass(18, 0, { s: 0.85, level: 0.9, glow: true }));
  burst(510, FY - 370, T('S8', 'simplest'), { color: C.blueL, r: 200 });
  camTo(tO, tP, 520, 960, 1.0, 'lin');
  music(tO, 'hope');
});

// ---- P1. "So tomorrow morning," — the alarm ----------------------------------
scene(tP, tP2, { bg: C.bgCold, cam: [430, 1060, 1.15] }, () => {
  const room = bedroom({ x: 120, floorY: 1250, sky: 'dawn', time: '6:59', expr: 'sleep' });
  room.clock.time(T('S9', 'tomorrow'), '7:00').ring(T('S9', 'tomorrow'), T('S9', 'tomorrow') + 0.9);
  room.bed.face.set(T('S9', 'tomorrow') + 0.2, 'surprised');
  room.bed.face.set(T('S9', 'morning') + 0.1, 'smile');
  ring(710, 1150, T('S9', 'tomorrow'), { color: C.red, r: 140 });
  music(tP, 'lift');
});

// ---- P2. "start with one glass of water." --------------------------------------
scene(tP2, tQ, { bg: C.bgCold, cam: [560, 920, 1.05] }, () => {
  floor(FY);
  windowFrame(860, 560, { sky: 'day' });
  const a = actor(480, FY, { s: 1.7, pose: 'holdUp', expr: 'smile' });
  let gl;
  a.hold(tP2, tQ + 1, () => { gl = glass(18, 0, { s: 0.85, level: 0.95, glow: true }); });
  a.pose(T('S9', 'glass'), 'drink', 0.3).expr(T('S9', 'glass'), 'sip');
  gl.fill(T('S9', 'glass') + 0.3, 0.1, 1.2);
  word('one glass', T('S9', 'one'), tQ, { y: 1560, size: 120, color: C.blueL, glow: C.blue });
  sfx('gulp', T('S9', 'glass') + 0.4); sfx('gulp', T('S9', 'glass') + 0.85);
});

// ---- Q. "Remember… Little Habits, Big Changes!" -------------------------------
scene(tQ, tR, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  caption('remember…', 540, 560, tQ + 0.05, null, { color: C.dim, size: 48 });
  word('Little habits,', T('S11', 'Little'), tR, { y: 760, size: 112, color: C.text, how: 'rise' });
  word('BIG CHANGES', T('S11', 'Big'), tR, { y: 920, size: 140, color: C.amber, glow: C.amber, how: 'pop' });
  for (let i = 0; i < 7; i++) {
    const gx = 160 + i * 127;
    glass(gx, 1300, { s: 0.9, level: 0.9, glow: true }).show(T('S11', 'Little') + i * ((T('S11', 'Big') - T('S11', 'Little')) / 7), 'drop', 0.25);
    sfx('drip', T('S11', 'Little') + i * ((T('S11', 'Big') - T('S11', 'Little')) / 7), { gain: 0.6 });
  }
  burst(540, 1300, T('S11', 'Changes'), { color: C.amber, r: 420, n: 16 });
});

// ---- R. "Follow for more daily health tips." -----------------------------------
scene(tR, end, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  floor(1360);
  const a = actor(540, 1360, { s: 1.8, pose: 'wave', expr: 'happy' });
  node(540, 520, () => {
    rrect(-190, -60, 380, 120, 60, { fill: C.teal, glow: C.teal, gs: 10 });
    text('+ Follow', 0, 4, { size: 64, color: '#05221c' });
  }).show(T('S12', 'Follow'), 'pop');
  sfx('click', T('S12', 'Follow') + 0.15);
  music(tR, 'end');
});

E.finalize();
