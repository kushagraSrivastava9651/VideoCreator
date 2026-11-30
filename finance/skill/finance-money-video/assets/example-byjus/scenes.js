// EXAMPLE — Byju's collapse in the finance channel's dark-2D money look (9:16 Short, 65 s). Narration: Kushagra's own
// recording, untouched. "Inside the money": the company's cash is a gold tank that fills (coins in) and drains (red out);
// the wallet empties when cash runs short; the loan streams in as notes from a bank; the cash line falls to zero at
// insolvency. Real people (Messi, the cricketers) are named in words only, never drawn.
// Truth: every figure from output/byjus-collapse/fact-check.md; $533M is an allegation + a ruling Byju's disputes.
const {
  W, H, C, T, seg, scene, node, text, path, circle, rrect, rect, actor, floor, windowFrame, phone,
  coin, note, coinStack, moneyTank, wallet, bank, billDoc, calendar, rupee,
  flow, burst, ring, label, cross, check, counter, lineChart, spotlight, edgeGlow,
  chapter, word, caption, camTo, frame, shake, sfx, music,
} = E;
const end = E.TL.duration;
// caps say who a character is (the only branding in the video)
const BYJUS = { label: "BYJU'S", color: '#813588', brim: '#5E2464', ink: '#FFFFFF', size: 24 };
const DELOITTE = { label: 'Deloitte', color: '#111114', brim: '#000000', edge: '#6a6a76', ink: '#FFFFFF', dot: '#86BC25', dotX: 46, size: 23 };
const FY = 1300;

// a simple cricket jersey (generic shirt, no logo)
const jersey = (x, y, s) => node(x, y, { s }, () => {
  path('M -70,-170 L -170,-120 L -230,-10 L -160,30 L -120,-40 L -120,190 L 120,190 L 120,-40 L 160,30 L 230,-10 L 170,-120 L 70,-170 C 40,-130 -40,-130 -70,-170 Z',
    { fill: grad('#2F6FD6', '#173E88'), stroke: '#8FB8FF', w: 5, glow: C.blue, gs: 6 });
  path('M -70,-170 C -40,-120 40,-120 70,-170', { stroke: '#F2A33A', w: 10 });
});
const grad = E.grad;
// a domino tile (the 3 decisions)
const domino = (x, y, s, n) => node(x, y, { s }, () => {
  rrect(-60, -130, 120, 260, 18, { fill: C.cream, stroke: '#9c9686', w: 4 });
  rect(-46, -2, 92, 4, { fill: '#9c9686' });
  text('?', 0, -60, { size: 80, color: '#2b2b33', weight: 800 });
  text(String(n), 0, 70, { size: 70, color: '#2b2b33', weight: 800 });
});

// ---- shot boundaries (every cut on a spoken word) -------------------------------------------------------------
const tB = T('S2', 'This') - 0.1, tC = T('S2', 'Three') - 0.12, tD = seg('S3').start - 0.1, tE = T('S3', 'kids') - 0.12;
const tF = seg('S4').start - 0.1, tG = seg('S5').start - 0.1, tH = seg('S6').start - 0.05, tI = seg('S7').start - 0.1;
const tJ = seg('S8').start - 0.1, tK = seg('S9').start - 0.1, tL = T('S10', 'So') - 0.08, tM = T('S10', 'The') - 0.1;
const tN = seg('S11').start - 0.1, tO = seg('S12').start - 0.1, tP = seg('S13').start - 0.1, tP2 = seg('S14').start - 0.05;
const tQ = seg('S15').start - 0.1, tR = seg('S16').start - 0.1, tS = seg('S17').start - 0.1, tT = seg('S18').start - 0.1;
const tU = seg('S19').start - 0.1, tV = seg('S20').start - 0.1;

// ---- A. "A ₹158 crore cricket bill dragged Byju's into insolvency court." ------------------------------------------
scene(0, tB, { bg: C.bgRed, cam: [540, 960, 1.0] }, () => {
  floor(FY);
  const a = actor(360, FY, { s: 1.7, pose: 'stand', expr: 'neutral', cap: BYJUS });
  const b = billDoc(780, 900, { s: 1.2, amount: '₹158 cr', r: -6 }).show(T('S1', 'bill') - 0.1, 'drop', 0.35);
  b.sway(2, 0.6);
  word('₹158 CR', T('S1', '158'), tB, { y: 360, size: 180, color: C.red, glow: C.red });
  caption('cricket bill', 780, 1170, T('S1', 'cricket'), null, { color: C.amber, size: 56 });
  a.expr(T('S1', 'dragged'), 'shock').pose(T('S1', 'dragged'), 'hands', 0.2);
  a.to(T('S1', 'dragged'), { x: 300 }, 0.6, 'out');
  caption('insolvency court', 540, 1480, T('S1', 'insolvency'), null, { color: C.red, size: 60, weight: 700 });
  edgeGlow(T('S1', 'dragged'), tB, { color: C.red, o: 0.45 });
  shake(T('S1', 'court'), 16, 0.4);
  sfx('hit', T('S1', '158')); sfx('stop', T('S1', '158'), { dur: 0.6 }); sfx('thud', T('S1', 'bill'));
  music(0, 'tense');
  camTo(0, T('S1', 'dragged'), 560, 940, 1.1, 'lin');
  camTo(T('S1', 'dragged'), tB, 560, 960, 1.16, 'out');
});

// ---- B. "This was a company once worth twenty-two billion" — the rise -------------------------------------------
scene(tB, tC, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  chapter('MARCH 2022', tB, tC);
  spotlight(540, 1000, 560, tB, tC + 1, { color: C.amber, o: 0.18 });
  lineChart(120, 1250, 840, 560, [[0, 0.04], [0.35, 0.18], [0.6, 0.42], [0.85, 0.8], [1, 0.97]], tB + 0.15, T('S2', 'billion') - tB,
    { color: C.amber, xLabels: [[0, '2015'], [1, '2022']] });
  counter(540, 560, 0, 22, T('S2', 'once'), T('S2', 'billion') + 0.3, { fmt: (v) => '$' + Math.round(v) + 'B', size: 160, color: C.amber, glow: C.amber }).show(T('S2', 'once'), 'pop');
  caption('once worth', 540, 400, T('S2', 'once'), null, { color: C.dim, size: 56 });
  sfx('riser', T('S2', 'once'), { dur: 1.2 }); sfx('ding', T('S2', 'billion') + 0.3);
  music(tB, 'hope');
});

// ---- C. "Three decisions got it there." — three dominoes --------------------------------------------------------
scene(tC, tD, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 1000, 520, tC, tD + 1, { color: C.amber, o: 0.15 });
  [[260, 0], [540, 1], [820, 2]].forEach(([x, i]) => domino(x, 1000, 1.25, i + 1).show(T('S2', 'Three') + i * 0.15, 'drop', 0.3));
  word('3 decisions', T('S2', 'decisions'), tD, { y: 520, size: 130, color: C.text });
  sfx('thud', T('S2', 'Three')); sfx('thud', T('S2', 'Three') + 0.15); sfx('thud', T('S2', 'Three') + 0.3);
  camTo(tC, tD, 540, 960, 1.08, 'lin');
});

// ---- D. "In 2020, schools shut" — domino 1: the lockdown bet -----------------------------------------------------
scene(tD, tE, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  chapter('2020', tD, tF);
  floor(FY);
  windowFrame(800, 640, { sky: 'night' });
  node(330, 760, () => {                                   // a school blackboard
    rrect(-220, -150, 440, 300, 12, { fill: '#1d2b24', stroke: C.lineL, w: 6 });
    text('school', 0, 16, { size: 72, color: '#cfd8cf', weight: 400, font: 'Kalam' });
  });
  cross(330, 760, 170, T('S3', 'shut'));
  caption('lockdown', 800, 900, T('S3', '2020'), null, { color: C.blueL, size: 52 });
  sfx('thud', T('S3', 'schools'));
});

// ---- E. "and kids moved to its app." ----------------------------------------------------------------------------
scene(tE, tF, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  floor(FY);
  const a = actor(330, FY, { s: 1.5, pose: 'sitHold', expr: 'content' });
  spotlight(700, 900, 320, tE, tF + 1, { color: C.blue, o: 0.4 });
  phone(720, 900, { s: 1.4, time: 'live class', screen: '#173a6b' }).show(tE + 0.05, 'rise');
  caption('its app', 720, 1200, T('S3', 'its'), null, { color: C.blueL, size: 56, weight: 700 });
  sfx('click', T('S3', 'app'));
});

// ---- F. "Byju's bet the boom would never end, and spent like it." ---------------------------------------------
scene(tF, tG, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  floor(FY);
  const a = actor(300, FY, { s: 1.7, pose: 'cheer', expr: 'proud', cap: BYJUS });
  lineChart(470, 1100, 520, 480, [[0, 0.1], [0.5, 0.45], [1, 1]], T('S4', 'boom'), 1.2, { color: C.amber });
  caption('never end', 730, 520, T('S4', 'never'), null, { color: C.amber, size: 56, weight: 700 });
  flow('M 330,700 C 520,560 760,560 1150,520', T('S4', 'spent'), tG + 0.5, { shape: 'coin', glowColor: C.amberD, size: 15, rate: 12, speed: 620 });
  caption('spent', 760, 1240, T('S4', 'spent'), null, { color: C.amber, size: 52 });
  sfx('pour', T('S4', 'spent'), { dur: 1 });
  music(tF, 'lift');
});

// ---- G. "The FIFA World Cup." -------------------------------------------------------------------------------------
scene(tG, tH, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 980, 520, tG, tH + 1, { color: C.amber, o: 0.3 });
  floor(1420);
  actor(230, 1420, { s: 1.45, pose: 'offer', expr: 'proud', cap: BYJUS });
  node(760, 1020, () => {                                  // a football
    circle(0, 0, 150, { fill: '#F2EEE4', stroke: '#9c9686', w: 5 });
    path('M 0,-48 L 46,-15 L 28,40 L -28,40 L -46,-15 Z', { fill: '#2b2b33' });
  }).show(tG + 0.05, 'drop').spin(tG, tH + 1, 40);
  flow('M 330,1080 C 440,960 540,940 620,1000', tG + 0.15, tH + 0.3, { shape: 'coin', size: 15, rate: 10, speed: 520 });
  word('WORLD CUP', T('S5', 'FIFA'), tH, { y: 560, size: 150, color: C.amber, glow: C.amber });
  caption('official sponsor · 2022', 540, 1290, T('S5', 'Cup'), null, { color: C.text, size: 52 });
  burst(760, 1020, T('S5', 'Cup'), { color: C.amber, r: 260 });
  sfx('pour', tG + 0.15, { dur: 1 });
});

// ---- H. "Lionel Messi." --------------------------------------------------------------------------------------------
scene(tH, tI, { bg: C.bgWarm, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 900, 600, tH, tI + 1, { color: C.amber, o: 0.25 });
  word('MESSI', T('S6', 'Lionel'), tI, { y: 760, size: 230, color: C.text, glow: C.amber });
  caption('brand ambassador · nov 2022', 540, 950, T('S6', 'Messi'), null, { color: C.amber, size: 52 });
  floor(1420);
  actor(230, 1420, { s: 1.45, pose: 'offer', expr: 'proud', cap: BYJUS });
  flow('M 330,1080 C 460,1000 620,1020 860,1180', tH + 0.05, tI + 0.3, { shape: 'coin', size: 15, rate: 12, speed: 560 });
  coinStack(880, 1420, { s: 1.0, n: 2, max: 10 }).count(tH + 0.2, 9, tI - tH);
  sfx('sparkle', T('S6', 'Messi'));
});

// ---- I. "Then schools reopened." — the kid puts the phone down ----------------------------------------------------
scene(tI, tJ, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  floor(FY);
  const w = windowFrame(820, 640, { sky: 'dawn' });
  w.sky(T('S7', 'schools'), 'day', 0.8);
  const p = phone(300, 1180, { s: 0.8, screen: '#173a6b' });
  p.to(T('S7', 'reopened'), { o: 0.25 }, 0.4);
  const a = actor(420, FY, { s: 1.5, pose: 'stand', expr: 'happy' });
  a.walk(T('S7', 'schools'), tJ, 900);
  caption('schools reopened', 540, 420, T('S7', 'reopened'), null, { color: C.text, size: 56 });
  music(tI, 'calm');
});

// ---- J. "In one year, it brought in ₹5,000 crore, and lost over ₹8,000." — inside the money ------------------------
scene(tJ, tK, { bg: C.bgBody, cam: [540, 960, 1.0] }, () => {
  chapter('BYJU’S CASH · FY22', tJ, tM);
  floor(1500);
  const a = actor(250, 1500, { s: 1.7, expr: 'worried', pose: 'stand', cap: BYJUS });
  const g = moneyTank(720, 760, { s: 1.15, level: 0.5, label: 'cash' }).show(tJ, 'pop');
  flow('M 720,230 L 720,560', T('S8', 'brought'), T('S8', 'and'), { shape: 'coin', size: 16, rate: 9, speed: 620 });
  g.level(T('S8', 'brought'), 0.85, 0.9);
  counter(720, 1110, 0, 5015, T('S8', 'five'), T('S8', 'crore') + 0.3, { fmt: (v) => '+₹' + Math.round(v).toLocaleString('en-IN') + ' cr', size: 64, color: C.cash }).show(T('S8', 'five'), 'pop');
  flow('M 840,900 C 940,960 1020,1020 1120,1060', T('S8', 'lost'), tK + 0.5, { shape: 'speck', color: C.red, glowColor: C.redD, size: 11, rate: 14, speed: 420 });
  g.level(T('S8', 'lost'), 0.06, 1.3);
  counter(720, 1220, 0, 8245, T('S8', 'eight'), T('S8', 'thousand', 1) + 0.4, { fmt: (v) => '−₹' + Math.round(v).toLocaleString('en-IN') + ' cr', size: 78, color: C.red, glow: C.red }).show(T('S8', 'eight'), 'pop');
  a.expr(T('S8', 'lost'), 'shock');
  edgeGlow(T('S8', 'eight'), tK + 0.2, { color: C.red, o: 0.4 });
  sfx('ding', T('S8', 'brought')); sfx('boom', T('S8', 'eight'));
  music(T('S8', 'lost'), 'tense');
});

// ---- K. "Losses that big need cash." — the wallet empties (domino 2: borrowed billions) --------------------------
scene(tK, tL, { bg: C.bgRed, cam: [540, 940, 1.0] }, () => {
  const w = wallet(540, 900, { s: 2.4 }).show(tK, 'pop');
  w.empty(T('S9', 'need'), 0.5);
  caption('needs cash', 540, 1380, T('S9', 'cash'), null, { color: C.red, size: 64, weight: 700 });
  sfx('swish', T('S9', 'need'));
  camTo(tK, tL, 540, 900, 1.1, 'lin');
});

// ---- L. "So it borrowed $1.2 billion" — notes stream in from US lenders --------------------------------------------
scene(tL, tM, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  bank(860, 470, { s: 0.55, name: 'US LENDERS' }).show(tL, 'pop');
  const g = moneyTank(420, 1000, { s: 1.4, level: 0.08, label: 'cash' }).show(tL, 'cut');
  flow('M 760,420 C 640,480 520,560 440,760', T('S10', 'borrowed'), tM + 0.5, { shape: 'note', size: 16, rate: 9, speed: 520 });
  g.level(T('S10', 'borrowed') + 0.2, 0.85, 1.2);
  caption('loan · nov 2021', 830, 570, T('S10', 'borrowed'), null, { color: C.blueL, size: 50 });
  word('$1.2 BILLION', T('S10', '1'), tM, { y: 1500, size: 130, color: C.cash, glow: C.cashD });
  sfx('pour', T('S10', 'borrowed'), { dur: 1.2 });
  music(tL, 'calm');
});

// ---- M. "The loan went into default." ----------------------------------------------------------------------------
scene(tM, tN, { bg: C.bgRed, cam: [540, 960, 1.0] }, () => {
  const g = moneyTank(540, 1000, { s: 1.4, level: 0.85, label: 'cash' });
  g.level(T('S10', 'loan'), 0.04, 0.9);
  flow('M 540,1330 L 540,1700', T('S10', 'loan'), tN + 0.4, { shape: 'speck', color: C.red, glowColor: C.redD, size: 12, rate: 16, speed: 520 });
  word('DEFAULT', T('S10', 'default'), tN, { y: 420, size: 190, color: C.red, glow: C.red });
  edgeGlow(T('S10', 'default'), tN + 0.2, { color: C.red, o: 0.5 });
  shake(T('S10', 'default'), 16, 0.4);
  sfx('hit', T('S10', 'default')); sfx('stop', T('S10', 'default'), { dur: 0.5 });
  music(T('S10', 'default'), 'tense');
});

// ---- N. "Then its auditor, Deloitte, walked out." -------------------------------------------------------------------
scene(tN, tO, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  chapter('JUNE 2023', tN, tO);
  floor(FY);
  node(880, FY, () => rrect(-110, -460, 220, 460, 10, { fill: '#121216', stroke: C.lineL, w: 4 }));   // the door
  spotlight(880, FY - 230, 240, tN, tO + 1, { color: C.amber, o: 0.25 });
  const b = actor(250, FY, { s: 1.5, pose: 'slump', expr: 'worried', cap: BYJUS });
  const a = actor(560, FY, { s: 1.5, pose: 'stand', expr: 'neutral', face: 'right', cap: DELOITTE });
  a.walk(T('S11', 'walked'), tO, 1150);
  caption('the auditor', 560, FY - 620, T('S11', 'auditor'), T('S11', 'walked') + 0.3, { color: C.amber, size: 50 });
  sfx('step', T('S11', 'walked')); sfx('thud', T('S11', 'out') + 0.3);
});

// ---- O. "Lenders say $533 million was moved to a Miami fund." — money flowing out ------------------------------------
scene(tO, tP, { bg: C.bgBody, cam: [540, 960, 1.0] }, () => {
  caption('lenders allege', 540, 360, T('S12', 'Lenders'), null, { color: C.red, size: 56, weight: 700 });
  node(230, 1100, () => { rrect(-120, -120, 240, 240, 24, { fill: '#18181f', stroke: C.lineL, w: 4 }); text("byju's", 0, 14, { size: 46, color: C.text }); });
  const m = node(850, 820, () => { rrect(-130, -110, 260, 220, 24, { fill: '#1b1a12', stroke: C.amber, w: 5, glow: C.amber, gs: 8 }); text('miami', 0, -8, { size: 50, color: C.amber }); text('fund', 0, 50, { size: 44, color: C.amber, weight: 400 }); });
  m.show(T('S12', 'Miami') - 0.1, 'pop');
  flow('M 330,1060 C 500,900 640,860 740,840', T('S12', '533'), tP + 0.5, { shape: 'coin', glowColor: C.amberD, size: 15, rate: 10, speed: 380 });
  word('$533 MILLION', T('S12', '533'), tP, { y: 560, size: 120, color: C.red, glow: C.red });
  sfx('whoosh', T('S12', 'moved'));
});

// ---- P. "A US court ruled the transfer fraudulent." + "Byju's disputes that." ---------------------------------------
scene(tP, tQ, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  chapter('FEB 2025', tP, tQ);
  node(540, 960, { r: -3 }, () => {                         // a court order (drawn)
    rrect(-250, -330, 500, 660, 14, { fill: '#EDE6D6', stroke: '#BFB49C', w: 4 });
    text('US COURT · ORDER', 0, -250, { size: 40, color: '#2b2b33', weight: 800 });
    for (let i = 0; i < 9; i++) rrect(-190, -170 + i * 52, 380 - (i % 3) * 70, 12, 6, { fill: '#B9AF98' });
  }).show(tP + 0.05, 'drop');
  word('FRAUDULENT TRANSFER', T('S13', 'fraudulent'), tQ, { y: 960, size: 74, color: C.red, glow: C.red, how: 'pop' });
  caption("byju's disputes this", 540, 1420, T('S14', 'disputes'), null, { color: C.amber, size: 56, weight: 700 });
  caption('(illustration)', 540, 1520, tP + 0.3, null, { color: C.dim, size: 32 });
  sfx('stamp', T('S13', 'fraudulent'));
});

// ---- Q. "Now even small bills went unpaid." — domino 3: the unpaid bill --------------------------------------------
scene(tQ, tR, { bg: C.bgRed, cam: [540, 960, 1.0] }, () => {
  [[260, 760, -10], [560, 700, 6], [830, 800, -4], [380, 1120, 8], [700, 1150, -8]].forEach(([x, y, r], i) =>
    billDoc(x, y, { s: 0.62, r }).show(tQ + 0.1 + i * 0.18, 'drop', 0.25));
  word('UNPAID', T('S15', 'unpaid'), tR, { y: 1500, size: 170, color: C.red, glow: C.red });
  caption('small bills', 540, 420, T('S15', 'small'), null, { color: C.text, size: 56 });
  for (let i = 0; i < 5; i++) sfx('thud', tQ + 0.1 + i * 0.18, { gain: 0.5 });
});

// ---- R. "Byju's owed the cricket board for Team India's jersey." ---------------------------------------------------
scene(tR, tS, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  spotlight(540, 960, 520, tR, tS + 1, { color: C.blue, o: 0.25 });
  jersey(540, 960, 1.6).show(tR + 0.05, 'drop');
  caption('cricket board · ₹158 cr', 540, 520, T('S16', 'cricket'), null, { color: C.amber, size: 56, weight: 700 });
  caption("team india's jersey", 540, 1380, T('S16', 'Team'), null, { color: C.blueL, size: 56 });
  camTo(tR, tS, 540, 960, 1.08, 'lin');
});

// ---- S. "In July 2024, the court admitted the board's insolvency case." — the cash runs out -------------------------
scene(tS, tT, { bg: C.bgRed, cam: [540, 940, 1.0] }, () => {
  chapter('JULY 2024', tS, tT);
  const g = moneyTank(540, 820, { s: 1.4, level: 0.25 });
  g.level(T('S17', 'insolvency'), 0, 0.6);
  lineChart(140, 1460, 800, 260, [[0, 0.9], [0.3, 0.7], [0.6, 0.35], [0.85, 0.1], [1, 0]], tS + 0.1, T('S17', 'insolvency') - tS, { color: C.red, xLabels: [[0, '2022'], [1, '2024']] });
  word('INSOLVENCY', T('S17', 'insolvency'), tT, { y: 330, size: 140, color: C.red, glow: C.red });
  edgeGlow(T('S17', 'insolvency'), tT + 0.2, { color: C.red, o: 0.5 });
  sfx('boom', T('S17', 'insolvency')); sfx('stop', T('S17', 'insolvency'), { dur: 0.8 });
});

// ---- T. "It's still there today." — the case file, still open ------------------------------------------------------
scene(tT, tU, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
  billDoc(540, 960, { s: 1.4, title: 'NCLT CASE', stamp: 'PENDING', r: 3 }).show(tT + 0.05, 'drop');
  caption('still pending · aug 2026', 540, 1380, T('S18', 'still'), null, { color: C.blueL, size: 52, weight: 700 });
  music(tT, 'calm');
});

// ---- U. "Byju's didn't fall because of one cricket bill." ---------------------------------------------------------
scene(tU, tV, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  billDoc(540, 940, { s: 1.5, amount: '₹158 cr', r: -4 }).show(tU + 0.05, 'pop');
  cross(540, 940, 260, T('S19', 'bill'));
  caption('not the real reason', 540, 1460, T('S19', 'didnt'), null, { color: C.dim, size: 52 });
});

// ---- V. "It fell because it bet a lockdown would last forever, with borrowed money." — the payoff -------------------
scene(tV, end, { bg: C.bg, cam: [540, 960, 1.0] }, () => {
  lineChart(120, 1250, 840, 420, [[0, 0.1], [0.3, 0.95], [0.55, 0.9], [0.8, 0.25], [1, 0.03]], tV + 0.1, T('S20', 'forever') - tV + 0.3,
    { color: C.amber, xLabels: [[0.3, 'lockdown'], [1, 'now']] });
  caption('a lockdown that would last forever', 540, 600, T('S20', 'lockdown'), null, { color: C.amber, size: 52 });
  word('BORROWED MONEY', T('S20', 'borrowed'), end, { y: 1480, size: 100, color: C.red, glow: C.red });
  caption('kingfisher or yes bank next?', 540, 400, T('S20', 'forever'), null, { color: C.text, size: 52 });
  sfx('boom', T('S20', 'money'));
  music(tV, 'end');
});

E.finalize();
