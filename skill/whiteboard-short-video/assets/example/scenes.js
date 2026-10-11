// Storyboard for: "Can Elon Musk challenge Mukesh Ambani in India? Starlink has been waiting for approval to launch
// in India for years. On October 7th, Musk accused powerful business groups of blocking Starlink to protect their
// business. The next day he asked if Starlink is available in 165 countries, why not India? He even sarcastically
// called him Prime Minister Ambani. But the Indian government says these claims are baseless. It says Starlink and
// its competitors are all waiting for security clearances. Here's the big question. If Starlink enters India,
// internet competition could increase and prices might come down. Would you switch from Jio or Airtel to Starlink?
// Comment below."
const { stroke, text, paint, grad, highlight, group, T, seg, sfx, shake, music, C, ease, lerp, clamp01 } = window.E;
const { circ, rr, arrowD, rays, starD } = window.ART;
const { actor } = window.ACT;
const { storyboard, scene, shot, pop, popText, pulse, fadeOut, dashD, counter } = window.FX;
const { ICON } = window;
const { LOOK, FULL, now, ground, subtitles, portrait, stamp, flagIN: flag, slide } = window.WB;

const RED_BG = '#FEE2E2';

// ── a prop this story needs that the icon set does not have ─────────────────
// satellite: body, two solar panels, dish and signal
function satellite(x, y, s, t, o = {}) {
  const popped = o.mode === 'pop', d = popped ? 0.01 : (o.dur ?? 0.6), t0 = popped ? t - 0.02 : t;
  const col = o.color || [C.blueL, C.blue];
  const build = () => group({ transform: `translate(${x} ${y}) rotate(${o.rot ?? -14}) scale(${s})` }, () => {
    const L = (dd, a, b, e = {}) => stroke(dd, { t: t0 + d * a, dur: Math.max(0.01, d * (b - a)), w: (e.w || 5) / s, color: e.color, noPencil: popped || e.np });
    const F = (dd, fill, a) => paint(dd, { t: t0 + d * a, dur: popped ? 0.01 : 0.25, fill });
    F(rr(-46, -38, 92, 76, 12), grad('#F3F4F6', '#CBD5E1'), 0.2);
    F(rr(-175, -30, 110, 60, 6), grad(col[0], col[1]), 0.45);
    F(rr(65, -30, 110, 60, 6), grad(col[0], col[1]), 0.6);
    F('M -30,38 Q 0,92 30,38 Z', C.yellow, 0.8);
    L(rr(-46, -38, 92, 76, 12), 0, 0.28);
    L('M -65,0 L -46,0 M 46,0 L 65,0', 0.28, 0.34, { np: true });
    L(rr(-175, -30, 110, 60, 6), 0.34, 0.54);
    L(rr(65, -30, 110, 60, 6), 0.54, 0.74);
    L('M -138,-30 L -138,30 M -102,-30 L -102,30 M 102,-30 L 102,30 M 138,-30 L 138,30', 0.74, 0.84, { w: 3, np: true });
    L('M -30,38 Q 0,92 30,38 Z', 0.84, 0.92, { np: true });
    L('M -22,104 Q 0,120 22,104 M -40,124 Q 0,152 40,124', 0.92, 1, { color: col[1], np: true });
  });
  if (!popped) return build();
  const g = group({}, build);
  pop(g, x, y, t, 0.22);
  if (!o.quiet) sfx('pop', t);
  return g;
}

storyboard(() => {
  subtitles({
    keys: {
      blue: ['elon', 'musk', 'starlink', 'jio'],
      red: ['mukesh', 'ambani', 'airtel', 'accused', 'blocking', 'baseless', 'why', 'not'],
      green: ['india', 'approval', 'protect', '165', 'countries', 'competition', 'increase', 'down', 'comment', 'below'],
      yellow: ['years', 'october', '7th', 'powerful', 'sarcastically', 'prime', 'minister', 'government', 'security', 'clearances', 'big', 'question', 'prices', 'switch', 'waiting'],
    },
    split: { S1: [3, 2, 3], S2: [1, 3, 2, 4, 2], S3: [3, 2, 2, 2, 2, 2, 2], S4: [3, 2, 3, 2, 2, 3], S5: [2, 1, 2, 2, 1], S6: [3, 2, 2, 2],
      S7: [2, 3, 1, 3, 2, 1], S8: [2, 2], S9: [2, 2, 1, 1, 2, 2, 3], S10: [3, 2, 2, 2], S11: [2] },
  });
  music(0, 'light'); music(seg('S3').start, 'full'); music(seg('S6').start, 'light');
  music(seg('S9').start, 'full'); music(seg('S10').start, 'drop');

  // ── 1 · HOOK — Musk vs Ambani, in India? ─────────────────────────────────────
  scene(0, seg('S1').end + 0.15, { x: 360, y: 1010, z: 1.42 }, () => {
    const tE = T('S1', 'Elon'), tC = T('S1', 'challenge'), tM = T('S1', 'Mukesh'), tIn = T('S1', 'in'), tI = T('S1', 'India');
    stroke('M 60,1374 L 1020,1374', { t: 0.02, dur: 0.3, w: 5, sk: true, noPencil: true });
    const me = actor('person', { x: 300, y: 1370, s: 0.86, look: LOOK });
    me.feel(-0.5, 'shock').do(-0.5, 'shock').jump(-0.12, 52);
    sfx('riser', 0, { dur: 0.6 });
    fadeOut(group({}, () => stroke(rays(300, 900, 150, 215, 11, 180, 180), { t: -0.2, dur: 0.14, w: 8, color: C.red, noPencil: true })), 0.42, 0.2);

    portrait(270, 480, 1, tE, { name: 'ELON MUSK', color: C.blueD, bg: C.blueXL, size: 48 });
    me.pointAt(tE - 0.08, [270, 640]).feel(tE, 'thrilled');
    const burst = starD(540, 470, 118, 76, 12);
    const vs = group({}, () => {
      paint(burst, { ...now(tC), fill: C.yellow });
      stroke(burst, { ...now(tC), w: 6 });
      text('VS', 540, 508, { ...now(tC), size: 112, anchor: 'middle', color: C.redD });
    });
    pop(vs, 540, 470, tC, 0.18, 2.3);
    sfx('hit', tC); shake(tC, 13, 0.3);
    me.do(tC - 0.05, 'pump').jolt(tC);
    portrait(810, 480, 1, tM, { name: 'MUKESH AMBANI', color: C.redD, bg: RED_BG, size: 44 });
    me.pointAt(tM - 0.05, [810, 640]);

    flag(800, 960, 1.2, tIn, { quiet: true });
    const q = group({}, () => highlight(text('IN INDIA?', 760, 1275, { ...now(tI), size: 104, anchor: 'middle', color: C.greenD }), { t: tI + 0.12, dur: 0.2 }));
    pop(q, 760, 1240, tI, 0.22);
    sfx('ding', tI, { pitch: 4 });
    me.do(tI - 0.08, 'shrug').feel(tI - 0.08, 'think');
    pulse(vs, 540, 470, tI + 0.2, 0.1);

    shot(0.05, 0.6, ...FULL);
    shot(tI - 0.1, tI + 0.5, 560, 890, 1.12);
  });

  // ── 2 · Starlink: waiting for approval, for years ────────────────────────────
  scene(seg('S2').start, seg('S2').end + 0.2, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S2').start, tW = T('S2', 'waiting'), tA = T('S2', 'approval'), tL = T('S2', 'launch'), tI = T('S2', 'India'), tY = T('S2', 'years');
    ground(t0);
    const me = actor('person', { x: -80, y: 1370, s: 0.8, look: LOOK });
    me.walk(t0 - 0.25, t0 + 0.55, 200).feel(t0, 'happy').pointAt(t0 + 0.55, [560, 420]);

    satellite(610, 390, 1.15, t0 - 0.12, { dur: 0.75 });
    const name = group({}, () => text('STARLINK', 610, 670, { t: t0 + 0.3, dur: 0.4, size: 92, anchor: 'middle', color: C.blueD }));
    pulse(name, 610, 640, t0 + 0.75, 0.08);

    const hg = ICON.hourglass(850, 880, 1.05, tW, { mode: 'pop' });
    me.do(tW - 0.1, 'think').feel(tW - 0.1, 'think');
    ICON.doc(520, 895, 0.9, tA - 0.3, { dur: 0.4 });
    text('APPROVAL', 520, 782, { t: tA + 0.02, dur: 0.3, size: 46, anchor: 'middle', color: C.greenD });
    stamp('PENDING', 520, 1040, -7, tA + 0.34, C.redD, 250, 46);
    me.pointAt(tA - 0.1, [440, 900]).feel(tA + 0.3, 'worried');

    ICON.rocket(500, 1225, 0.85, tL, { mode: 'pop' });
    stroke(arrowD(600, 1225, 670, 1195, 740, 1225, 26), { t: tL + 0.12, dur: 0.22, w: 7, color: C.blue, noPencil: true });
    flag(860, 1215, 0.8, tI);
    me.pointAt(tL, [430, 1225]);

    const yrs = popText('FOR YEARS', 850, 1065, { size: 62, anchor: 'middle', color: C.redD }, tY, 'tick');
    pulse(hg, 850, 880, [tY + 0.05, tY + 0.42], 0.12);
    sfx('tick', tY + 0.2, { pitch: 2 }); sfx('tick', tY + 0.4, { pitch: 1 });
    me.do(tY - 0.1, 'shrug').feel(tY - 0.1, 'annoyed');

    shot(tW - 0.3, tW + 0.1, ...FULL);
    shot(tY - 0.1, tY + 0.4, 560, 880, 1.1);
  });

  // ── 3 · Oct 7: Musk accuses powerful business groups ─────────────────────────
  scene(seg('S3').start, T('S3', 'of') - 0.05, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S3').start, tO = T('S3', 'October'), tMu = T('S3', 'Musk'), tAc = T('S3', 'accused'), tP = T('S3', 'powerful'), tB = T('S3', 'business'), tG = T('S3', 'groups');
    ground(t0);
    const me = actor('person', { x: 200, y: 1370, s: 0.8, look: LOOK });

    ICON.calendar(800, 400, 1.15, tO - 0.08, { mode: 'pop', label: '7', color: C.red });
    text('OCTOBER', 800, 615, { t: tO + 0.05, dur: 0.35, size: 62, anchor: 'middle', color: C.redD });
    me.pointAt(tO - 0.1, [700, 420]).feel(tO, 'neutral');

    portrait(260, 450, 0.85, tMu, { name: 'MUSK', color: C.blueD, bg: C.blueXL, size: 50 });
    me.pointAt(tMu, [260, 640]);
    stroke(arrowD(392, 500, 600, 520, 640, 810, 34), { t: tAc - 0.05, dur: 0.4, w: 9, color: C.red });
    popText('ACCUSED', 420, 760, { size: 62, anchor: 'middle', color: C.redD, rot: -5 }, tAc + 0.12, 'swish');
    me.feel(tAc, 'annoyed');

    const grp = group({}, () => {
      ICON.briefcase(550, 950, 0.72, tP, { mode: 'pop' });
      ICON.briefcase(740, 950, 0.86, tP + 0.16, { mode: 'pop' });
      ICON.briefcase(930, 950, 0.72, tP + 0.32, { mode: 'pop' });
    });
    fadeOut(group({}, () => stroke(rays(740, 935, 185, 228, 9, 208, 124), { t: tP + 0.4, dur: 0.2, w: 6, color: C.amber, noPencil: true })), tG + 0.6, 0.4);
    text('POWERFUL', 740, 1150, { t: tP + 0.1, dur: 0.4, size: 74, anchor: 'middle', color: C.redD });
    text('BUSINESS GROUPS', 740, 1235, { t: tB - 0.05, dur: 0.5, size: 56, anchor: 'middle' });
    me.pointAt(tP - 0.05, [520, 980]).feel(tP, 'worried');
    pulse(grp, 740, 950, tG, 0.08);

    shot(tP - 0.25, tP + 0.2, 560, 880, 1.1);
  });

  // ── 4 · …of blocking Starlink to protect their business ──────────────────────
  scene(T('S3', 'of'), seg('S3').end + 0.2, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = T('S3', 'of'), tB = T('S3', 'blocking'), tS = T('S3', 'Starlink'), tP = T('S3', 'protect'), tT = T('S3', 'their');
    const tHit = tB + 0.14;
    ground(t0);
    const me = actor('person', { x: 210, y: 1370, s: 0.8, look: LOOK });
    const shieldD = 'M 830,420 L 975,472 L 975,635 Q 975,780 830,842 Q 685,780 685,635 L 685,472 Z';
    paint(shieldD, { t: tP + 0.1, dur: 0.3, fill: C.greenL, o: 0.7 });
    ICON.briefcase(830, 610, 1.0, t0 - 0.1, { mode: 'pop', quiet: true });

    // the wall slams down, the satellite runs into it
    const wallD = rr(505, 380, 110, 460, 8);
    const wall = group({}, () => {
      paint(wallD, { ...now(tB), fill: grad('#FCA5A5', C.red) });
      stroke(wallD, { ...now(tB), w: 7 });
      stroke('M 505,456 L 615,456 M 505,533 L 615,533 M 505,610 L 615,610 M 505,687 L 615,687 M 505,764 L 615,764 '
        + 'M 560,380 L 560,456 M 532,456 L 532,533 M 588,456 L 588,533 M 560,533 L 560,610 M 532,610 L 532,687 M 588,610 L 588,687 M 560,687 L 560,764 M 532,764 L 532,840 M 588,764 L 588,840',
        { ...now(tB), w: 3.5 });
    });
    pop(wall, 560, 610, tB, 0.14, 1.9);
    sfx('thud', tB); shake(tB, 10, 0.25);
    const mover = group({}, () => satellite(300, 630, 0.75, t0 - 0.3, { mode: 'pop', quiet: true, rot: -6 }));
    slide(mover, (t) => {
      const dt = t - tHit;
      return dt < 0 ? lerp(-520, 62, Math.pow(clamp01((dt + 0.42) / 0.42), 1.6)) : 62 * Math.exp(-dt * 6) * Math.cos(dt * 15);
    });
    sfx('hit', tHit); shake(tHit, 13, 0.3);
    fadeOut(group({}, () => stroke(rays(478, 630, 26, 86, 7, 115, 130), { t: tHit, dur: 0.12, w: 6, color: C.red, noPencil: true })), tHit + 0.45, 0.3);
    popText('BLOCKED', 560, 350, { size: 70, anchor: 'middle', color: C.redD }, tHit + 0.05, null);
    text('STARLINK', 290, 520, { t: tS, dur: 0.35, size: 60, anchor: 'middle', color: C.blueD });
    me.do(tB - 0.12, 'stop').feel(tB - 0.1, 'shock').jolt(tHit);

    stroke(shieldD, { t: tP - 0.18, dur: 0.42, w: 10, color: C.green });
    popText('PROTECT', 830, 945, { size: 78, anchor: 'middle', color: C.greenD }, tP + 0.12, 'ding');
    text('their business', 830, 1022, { t: tT, dur: 0.45, size: 54, weight: 400, anchor: 'middle' });
    me.pointAt(tP - 0.1, [700, 720]).feel(tP, 'annoyed');

    shot(tP - 0.25, tP + 0.15, 560, 880, 1.1);
  });

  // ── 5 · next day: available in 165 countries — why not India? ────────────────
  scene(seg('S4').start, seg('S4').end + 0.2, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S4').start, tN = T('S4', 'next'), tH = T('S4', 'he'), tAs = T('S4', 'asked'), tAv = T('S4', 'available'), t165 = T('S4', '165'),
      tCo = T('S4', 'countries'), tW = T('S4', 'why'), tI = T('S4', 'India');
    ground(t0);
    const me = actor('person', { x: 190, y: 1370, s: 0.8, look: LOOK });

    ICON.calendar(190, 410, 0.95, tN - 0.12, { mode: 'pop', label: '8', color: C.red });
    text('NEXT DAY', 190, 590, { t: tN, dur: 0.3, size: 54, anchor: 'middle', color: C.redD });
    me.pointAt(tN - 0.1, [190, 600]);
    portrait(480, 420, 0.75, tH, { name: 'MUSK', color: C.blueD, bg: C.blueXL, size: 46 });
    ICON.bubble(790, 400, 1.15, tAs, { mode: 'pop', label: '?', size: 84, color: C.redD });
    me.do(tAs, 'explain').feel(tAs, 'think');

    const globe = ICON.globe(840, 800, 1.2, tAv - 0.3, { dur: 0.5 });
    me.pointAt(tAv, [700, 800]);
    counter(510, 870, { from: 0, to: 165, t: t165, dur: 0.75, size: 190, color: C.greenD });
    me.feel(t165, 'thrilled');
    const cn = group({}, () => highlight(text('COUNTRIES', 510, 960, { t: tCo - 0.05, dur: 0.35, size: 64, anchor: 'middle', color: C.greenD }), { t: tCo + 0.32, dur: 0.2 }));
    ICON.check(985, 690, 0.42, tCo + 0.1, { mode: 'pop', quiet: true });
    sfx('ding', tCo + 0.1, { pitch: 5 });

    popText('WHY NOT', 640, 1150, { size: 100, anchor: 'middle', color: C.redD }, tW, 'hit');
    popText('INDIA?', 580, 1290, { size: 124, anchor: 'middle', color: C.redD }, tI, 'pop');
    flag(905, 1225, 0.9, tI + 0.1, { quiet: true });
    shake(tW, 8, 0.25);
    me.do(tW - 0.08, 'shrug').feel(tW - 0.08, 'annoyed').jolt(tI);

    shot(t165 - 0.2, t165 + 0.3, 545, 885, 1.1);
    shot(tW - 0.3, tW + 0.05, ...FULL);
  });

  // ── 6 · sarcastically: "Prime Minister Ambani" ───────────────────────────────
  scene(seg('S5').start, seg('S5').end + 0.2, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S5').start, tS = T('S5', 'sarcastically'), tC = T('S5', 'called'), tHim = T('S5', 'him'), tPM = T('S5', 'Prime'), tAm = T('S5', 'Ambani');
    ground(t0);
    const me = actor('person', { x: 200, y: 1370, s: 0.8, look: LOOK });
    portrait(250, 450, 0.85, t0 - 0.1, { name: 'MUSK', color: C.blueD, bg: C.blueXL, size: 50, quiet: true });
    me.pointAt(t0, [250, 640]);

    // smirking, winking face = sarcasm
    const wink = group({}, () => {
      paint(circ(540, 440, 84), { ...now(tS), fill: grad(C.yellowL, C.yellow) });
      stroke(circ(540, 440, 84), { ...now(tS), w: 6 });
      stroke(circ(512, 420, 6), { ...now(tS), w: 9 });
      stroke('M 554,422 Q 570,408 588,420', { ...now(tS), w: 6 });
      stroke('M 502,462 Q 548,506 590,452', { ...now(tS), w: 6 });
    });
    pop(wink, 540, 440, tS, 0.24);
    sfx('pop', tS); sfx('swish', tS + 0.25);
    pulse(wink, 540, 440, tS + 0.4, 0.1);
    me.do(tS - 0.05, 'shrug').feel(tS - 0.05, 'smug');

    const bub = 'M 420,790 L 450,790 L 370,690 L 550,790 L 980,790 Q 1010,790 1010,820 L 1010,1090 Q 1010,1120 980,1120 L 420,1120 Q 390,1120 390,1090 L 390,820 Q 390,790 420,790 Z';
    stroke(bub, { t: tC - 0.12, dur: 0.45, w: 7 });
    paint(bub, { t: tC + 0.15, dur: 0.3, fill: C.yellowL });
    portrait(830, 450, 0.85, tHim, { name: 'AMBANI', color: C.redD, bg: RED_BG, size: 50 });
    me.pointAt(tHim, [760, 560]);
    text('“PRIME MINISTER', 700, 920, { t: tPM - 0.05, dur: 0.5, size: 66, anchor: 'middle' });
    const am = popText('AMBANI”', 700, 1060, { size: 116, anchor: 'middle', color: C.redD }, tAm, 'ding');
    sfx('dip', tPM - 0.2, { dur: 1.5, db: -5 });
    me.do(tAm - 0.08, 'present').feel(tAm - 0.08, 'shock').jolt(tAm);

    shot(tPM - 0.2, tPM + 0.3, 560, 890, 1.1);
  });

  // ── 7 · Indian government: claims are baseless ───────────────────────────────
  scene(seg('S6').start, seg('S6').end + 0.15, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S6').start, tG = T('S6', 'Indian'), tGv = T('S6', 'government'), tSy = T('S6', 'says'), tTh = T('S6', 'these'), tAr = T('S6', 'are'), tBs = T('S6', 'baseless');
    sfx('stop', t0 - 0.25, { dur: 0.75 });
    ground(t0);
    const me = actor('person', { x: 210, y: 1370, s: 0.8, look: LOOK });
    me.do(t0 - 0.05, 'stop').feel(t0 - 0.05, 'annoyed');

    ICON.bank(660, 470, 1.5, tG - 0.3, { dur: 0.55 });
    flag(920, 440, 0.62, tG + 0.1, { quiet: true });
    text('INDIAN GOVT', 690, 710, { t: tGv - 0.05, dur: 0.4, size: 70, anchor: 'middle', color: C.blueD });
    me.pointAt(tSy - 0.1, [560, 560]).feel(tSy, 'neutral');

    ICON.bubble(690, 920, 1.3, tTh, { mode: 'pop', label: 'CLAIMS', size: 52 });
    me.pointAt(tTh + 0.05, [540, 930]);
    stroke('M 560,850 L 820,990 M 820,850 L 560,990', { t: tAr - 0.05, dur: 0.25, w: 11, color: C.red });
    stamp('BASELESS', 700, 1200, -6, tBs, C.redD, 480, 92);
    shake(tBs, 14, 0.3);
    sfx('dip', tAr - 0.1, { dur: 1.1, db: -5 });
    me.do(tBs - 0.08, 'present').feel(tBs - 0.05, 'shock').jolt(tBs);

    shot(tBs - 0.1, tBs + 0.25, 560, 890, 1.1);
  });

  // ── 8 · Starlink and competitors: all waiting for security clearances ────────
  scene(seg('S7').start, seg('S7').end + 0.1, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S7').start, tSt = T('S7', 'Starlink'), tCo = T('S7', 'competitors'), tAl = T('S7', 'all'), tSe = T('S7', 'security'), tCl = T('S7', 'clearances');
    ground(t0);
    const me = actor('person', { x: 200, y: 1370, s: 0.8, look: LOOK });
    me.do(t0, 'explain');

    satellite(240, 400, 0.62, tSt - 0.25, { dur: 0.45 });
    text('STARLINK', 240, 580, { t: tSt + 0.15, dur: 0.3, size: 50, anchor: 'middle', color: C.blueD });
    me.pointAt(tSt - 0.1, [240, 620]);
    satellite(560, 400, 0.55, tCo, { mode: 'pop', color: [C.orangeL, C.orange] });
    satellite(850, 400, 0.55, tCo + 0.18, { mode: 'pop', color: [C.greenL, C.green] });
    text('COMPETITORS', 705, 580, { t: tCo + 0.1, dur: 0.4, size: 50, anchor: 'middle', color: C.orangeD });
    me.do(tCo, 'present');

    stroke(dashD(280, 615, 470, 760) + dashD(560, 615, 560, 720) + dashD(830, 615, 650, 760), { t: tAl - 0.25, dur: 0.3, w: 5, noPencil: true });
    const hg = ICON.hourglass(560, 840, 1.1, tAl, { mode: 'pop' });
    text('ALL WAITING', 835, 860, { t: tAl + 0.05, dur: 0.35, size: 54, anchor: 'middle', color: C.redD });
    me.do(tAl, 'think').feel(tAl, 'think');

    ICON.lock(520, 1110, 0.95, tSe, { mode: 'pop' });
    ICON.shield(760, 1110, 0.95, tSe + 0.2, { mode: 'pop', quiet: true });
    sfx('click', tSe + 0.2);
    const sc = group({}, () => highlight(text('SECURITY CLEARANCE', 680, 1300, { t: tCl - 0.25, dur: 0.6, size: 58, anchor: 'middle', color: C.blueD }), { t: tCl + 0.4, dur: 0.22 }));
    me.pointAt(tSe, [440, 1110]).feel(tSe, 'neutral');
    pulse(hg, 560, 840, tCl + 0.3, 0.1);

    shot(tSe - 0.25, tSe + 0.2, 560, 880, 1.1);
  });

  // ── 9 · the big question ─────────────────────────────────────────────────────
  scene(seg('S8').start, seg('S9').start - 0.1, { x: 540, y: 850, z: 1.06 }, () => {
    const t0 = seg('S8').start, tBig = T('S8', 'big'), tQ = T('S8', 'question');
    sfx('riser', t0 - 0.5, { dur: 0.5 });
    sfx('dip', t0 - 0.1, { dur: 1.2, db: -5 });
    ground(t0);
    const me = actor('person', { x: 220, y: 1370, s: 0.86, look: LOOK });
    me.do(t0, 'present').feel(t0, 'think');
    text('THE BIG QUESTION', 540, 400, { t: t0 + 0.08, dur: 0.5, size: 84, anchor: 'middle', color: C.blueD });
    const burst = starD(690, 860, 330, 250, 16);
    const q = group({}, () => {
      paint(burst, { ...now(tQ), fill: C.yellowL });
      stroke(burst, { ...now(tQ), w: 6, color: C.amber });
      text('?', 690, 1050, { ...now(tQ), size: 560, anchor: 'middle', color: C.redD });
    });
    pop(q, 690, 860, tQ, 0.2, 0.3);
    sfx('hit', tQ); shake(tQ, 10, 0.3);
    pulse(q, 690, 860, tQ + 0.5, 0.07);
    me.pointAt(tQ - 0.05, [560, 800]).feel(tQ, 'shock').jump(tQ, 34);
    shot(tQ, tQ + 0.6, 570, 880, 1.12);
  });

  // ── 10 · if Starlink enters India: competition up, prices down ───────────────
  scene(seg('S9').start, seg('S9').end + 0.1, { x: 540, y: 850, z: 1.1 }, () => {
    const t0 = seg('S9').start, tS = T('S9', 'Starlink'), tE = T('S9', 'enters'), tI = T('S9', 'India'), tIn = T('S9', 'internet'), tCp = T('S9', 'competition'),
      tUp = T('S9', 'increase'), tPr = T('S9', 'prices'), tDn = T('S9', 'down');
    ground(t0);
    const me = actor('person', { x: 190, y: 1370, s: 0.8, look: LOOK });

    flag(870, 420, 1.0, t0 - 0.1, { quiet: true });
    text('INDIA', 866, 615, { t: t0 + 0.05, dur: 0.3, size: 58, anchor: 'middle', color: C.greenD, noPencil: true });
    const mover = group({}, () => satellite(250, 410, 0.7, tS, { mode: 'pop', rot: -8 }));
    slide(mover, (t) => 330 * ease.io(clamp01((t - tE) / 0.42)));
    stroke(dashD(150, 500, 470, 500), { t: tE + 0.05, dur: 0.35, w: 5, color: C.blue, noPencil: true });
    sfx('swish', tE); sfx('ding', tI, { pitch: 3 });
    me.pointAt(tS - 0.1, [250, 600]).feel(tS, 'happy').pointAt(tE + 0.1, [640, 440]);

    const gl = ICON.globe(520, 800, 0.85, tIn, { mode: 'pop' });
    text('COMPETITION', 520, 1215, { t: tCp - 0.05, dur: 0.4, size: 54, anchor: 'middle', color: C.greenD });
    const up = ICON.up(520, 1020, 1.05, tUp, { mode: 'pop' });
    sfx('ding', tUp, { pitch: 5 });
    me.do(tIn, 'explain').pointAt(tUp - 0.1, [420, 1000]).feel(tUp, 'happy');

    ICON.coin(860, 800, 0.85, tPr, { mode: 'pop' });
    text('PRICES', 860, 1215, { t: tPr + 0.1, dur: 0.3, size: 60, anchor: 'middle', color: C.redD });
    const dn = ICON.down(860, 1020, 1.05, tDn, { mode: 'pop' });
    sfx('ding', tDn, { pitch: 1 });
    pulse(up, 520, 1020, tDn + 0.25, 0.1);
    me.do(tDn - 0.1, 'cheer').feel(tDn - 0.1, 'thrilled').jump(tDn, 44);

    shot(tIn - 0.3, tIn + 0.1, ...FULL);
    shot(tDn - 0.1, tDn + 0.3, 555, 890, 1.1);
  });

  // ── 11 · FINAL QUESTION — would you switch? Comment below ────────────────────
  scene(seg('S10').start, 99, { x: 540, y: 850, z: 1.12 }, () => {
    const t0 = seg('S10').start, tSw = T('S10', 'switch'), tJ = T('S10', 'Jio'), tOr = T('S10', 'or'), tA = T('S10', 'Airtel'), tTo = T('S10', 'to'), tSt = T('S10', 'Starlink'),
      tCm = T('S11', 'Comment'), tBl = T('S11', 'below');
    sfx('riser', t0 - 0.55, { dur: 0.5 });
    sfx('dip', t0, { dur: 3.0, db: -3 });
    ground(t0);
    const me = actor('person', { x: 190, y: 1370, s: 0.82, look: LOOK });
    me.do(t0, 'think').feel(t0, 'think');

    text('WOULD YOU', 540, 380, { t: t0 - 0.02, dur: 0.35, size: 100, anchor: 'middle' });
    const sw = group({}, () => highlight(text('SWITCH?', 540, 560, { ...now(tSw), size: 156, anchor: 'middle', color: C.redD }), { t: tSw + 0.12, dur: 0.22 }));
    pop(sw, 540, 505, tSw, 0.2, 2.0);
    sfx('hit', tSw); shake(tSw, 11, 0.3);
    me.do(tSw - 0.05, 'present').feel(tSw, 'shock').jolt(tSw);

    ICON.button(500, 790, 0.85, tJ, { mode: 'pop', label: 'JIO', color: [C.blueL, C.blue], size: 60 });
    text('or', 500, 895, { t: tOr, dur: 0.2, size: 48, weight: 400, anchor: 'middle', noPencil: true });
    ICON.button(500, 970, 0.85, tA, { mode: 'pop', label: 'AIRTEL', color: ['#F87171', C.redD], size: 56 });
    me.pointAt(tJ - 0.05, [380, 800]).feel(tJ, 'think').pointAt(tA - 0.05, [380, 970]);
    stroke(arrowD(645, 880, 700, 845, 762, 880, 32), { t: tTo - 0.05, dur: 0.25, w: 10, color: C.green });
    const st = satellite(890, 850, 0.62, tSt, { mode: 'pop' });
    text('STARLINK', 890, 1020, { t: tSt + 0.1, dur: 0.3, size: 52, anchor: 'middle', color: C.blueD, noPencil: true });
    sfx('ding', tSt, { pitch: 6 });
    me.do(tSt, 'shrug').feel(tSt, 'happy');

    const bb = ICON.bubble(430, 1215, 0.72, tCm, { mode: 'pop', label: '...', size: 90, quiet: true });
    const cm = popText('COMMENT', 742, 1243, { size: 78, anchor: 'middle', color: C.greenD }, tCm, 'bell');
    stroke(arrowD(970, 1140, 970, 1220, 970, 1310, 34), { t: tBl - 0.05, dur: 0.25, w: 10, color: C.green });
    me.pointAt(tCm, [360, 1230]).feel(tCm, 'thrilled').jump(tBl, 36);
    pulse(cm, 742, 1215, [tBl + 0.3, tBl + 0.75], 0.08);
    pulse(st, 890, 850, tBl + 0.5, 0.08);

    shot(tJ - 0.25, tJ + 0.1, ...FULL);
    shot(tCm + 0.4, tCm + 1.3, 540, 870, 1.1);
  });
});
