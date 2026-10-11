// Storyboard for a two-voice conversation (voice A = Rahul, the friend who asks; voice B = Alex, the presenter who answers):
// "Bro, this IPO is 50 times oversubscribed. Easy money on listing day, right?" — "Hold on bro, do you even know what
// this company does?" "Uh, no. Wait, what even is an IPO?" — "A private company selling shares to the public for the
// first time. Buy some, you own a tiny piece." "Nice, I'll buy one share for $100 to test it." — "You can't. You have
// to apply for a full lot, around 15,000." "So I pay 15,000 and get the shares?" — "Nope, the money's just blocked.
// Shares come only if you win the lottery, and at this demand, most people get nothing." "But if I get them, profit's
// guaranteed, right?" — "Not at all. Remember Paytm? India's biggest IPO at the time, and it closed 27% below its
// issue price on day 1. Hype shows demand, not value. Study the business first, follow for more."
const { stroke, text, paint, grad, highlight, group, T, seg, sfx, shake, music, C, mk, dyn, actorLayer, TL, lerp, clamp01 } = window.E;
const { rr, rays, starD, loop, arrowD, circ } = window.ART;
const { actor } = window.ACT;
const { storyboard, scene, shot, pop, popText, pulse, fadeOut, token, toss, squash, confetti } = window.FX;
const { ICON, CHART } = window;
const { LOOK, cam, punch, now, ground, subtitles, slide, crowd, BRAND, brandBadge, logoCard, chestLogo, brandLoaded } = window.WB;

// ── speech-to-text slips, corrected before anything reads the transcript ────
(() => {
  // numbers come back in two pieces ("15 ,000", "27 %"); join them. The "$" on Rahul's 15,000 is not spoken.
  const join = (id, re, shown) => {
    const s = TL.segments.find((x) => x.id === id), i = s.words.findIndex((w) => re.test(w.w));
    if (i < 0 || !s.words[i + 1]) return;
    s.words[i].w = shown + (/[.,?!]$/.test(s.words[i + 1].w) ? s.words[i + 1].w.slice(-1) : '');
    s.words[i].e = s.words[i + 1].e;
    s.words.splice(i + 1, 1);
  };
  join('S10', /^15$/, '15,000');
  join('S11', /^\$?15$/, '15,000');
  join('S17', /^27$/, '27%');
})();

// ── the cast ────────────────────────────────────────────────────────────────
// Two people who must never be mixed up, so each keeps his own side, size and colours for the whole video:
//   presenter (voice B, Alex, answers) — LEFT, taller, blue hoodie, dark hair, the channel logo on his chest
//   friend    (voice A, Rahul, asks)   — RIGHT, shorter, orange hoodie, auburn hair, khaki trousers
// The subtitle pill's border takes the speaker's colour as well.
const BRO = { top: ['#FDBA74', '#F97316'], hood: '#C2410C', hair: '#9A3412', skin: '#EFBF95', pants: '#B59B74', shoe: '#F8FAFC' };
const VOICE = { A: '#F97316', B: '#3B82F6' };
const PX = 235, PS = 0.78, BX = 885, BS = 0.68;

// ── the camera's three framings in a two-shot ───────────────────────────────
// WIDE holds both of them and the board; ALEX and RAHUL are medium close-ups for a verdict or a reaction. A line that
// has to be read during a close-up is written just above that character's head, so the punch-in keeps it in frame.
const WIDE = [540, 1.06], ALEX = [330, 1.55], RAHUL = [840, 1.62];
const view = (x, z) => { const [cx, cy, cz] = cam(x, z); return { x: cx, y: cy, z: cz }; };
const pan = (t, to, dur = 0.2) => { punch(t, ...to, dur); sfx('whoosh', t, { gain: 0.7 }); };
const AT_ALEX = [PX, 900], AT_RAHUL = [BX, 960], AT_BOARD = [540, 480];

// answer scenes: presenter on the left, friend listening on the right, the board above them; they look at each other
function duo(t0) {
  ground(t0);
  const pres = actor('person', { x: PX, y: 1370, s: PS, look: LOOK, voice: 'B' });
  chestLogo(pres, PS);
  const bro = actor('person', { x: BX, y: 1370, s: BS, look: BRO });
  pres.look(-9, AT_RAHUL); bro.look(-9, AT_ALEX);
  return [pres, bro];
}
// question scenes: the friend up close on his own side, his question's key word in a speech bubble
const QX = 760, QS = 1.18;
const BUB = 'M 574,350 L 104,350 Q 70,350 70,384 L 70,586 Q 70,620 104,620 L 440,620 L 634,736 L 532,620 L 574,620 Q 610,620 610,586 L 610,384 Q 610,350 574,350 Z';
function bubble(t) {
  paint(BUB, { t: t + 0.26, dur: 0.18, fill: C.yellowL });
  stroke(BUB, { t, dur: 0.3, w: 7, noPencil: true });   // no marker here: on its way out it would cross his face
}
const ask = (word, size, color, t, snd = 'hit') => popText(word, 340, 485 + size * 0.36, { size, anchor: 'middle', color }, t, snd);
function asker(t0) {
  ground(t0);
  return actor('person', { x: QX, y: 1370, s: QS, look: BRO }).look(-9, [340, 700]);
}
const QPUSH = [552, 865, 1.09];
// his opening framing sits a little right of centre so the arm on his outer side stays in frame
const AVIEW = { x: 552, y: 858, z: 1.08 };
// open hand toward the bubble (the arm on the board's side; 'present' would reach off-screen from here)
const offer = (a, t) => a.restArm(t, 'R').pose(t, { aL1: 64, aL2: 38, hL: 'open' });

// ── small marks around a head that sell the feeling ─────────────────────────
const qmarks = (pts, t, color = C.blueD) => pts.forEach(([x, y, size, rot], i) =>
  popText('?', x, y, { size, anchor: 'middle', color, rot }, t + i * 0.1, i ? null : 'pop'));
function sparkle(x, y, r, t) {
  const d = starD(x, y, r, r * 0.38, 4);
  const g = group({}, () => { paint(d, { ...now(t), fill: C.yellow }); stroke(d, { ...now(t), w: 4, color: C.amber }); });
  return pop(g, x, y, t, 0.2);
}
function sweat(x, y, t, n = 2) {
  for (let i = 0; i < n; i++) {
    const cx = x + i * 36, cy = y + i * 30, ti = t + i * 0.12;
    const d = `M ${cx},${cy - 22} C ${cx + 16},${cy} ${cx + 14},${cy + 17} ${cx},${cy + 17} C ${cx - 14},${cy + 17} ${cx - 16},${cy} ${cx},${cy - 22} Z`;
    const g = group({}, () => { paint(d, { ...now(ti), fill: C.blueL }); stroke(d, { ...now(ti), w: 4, color: C.blueD }); });
    slide(g, (tt) => [0, 40 * clamp01((tt - ti) / 0.9)]);
  }
}
// a solid prop flying along an arc (shares going out to the public)
function fly(g, from, to, t0, t1, arc = 140, s = 0.7) {
  dyn((t) => {
    g.style.display = t >= t0 && t < t1 ? '' : 'none';
    const u = clamp01((t - t0) / (t1 - t0)), e = u * u * (3 - 2 * u);
    g.setAttribute('transform', `translate(${lerp(from[0], to[0], e).toFixed(1)} ${(lerp(from[1], to[1], e) - arc * Math.sin(Math.PI * u)).toFixed(1)}) scale(${s})`);
  });
}
// the one big line of a scene: lands on its word, highlighter swipe after. Returns the group (fadeOut-able).
function keyLine(str, x, y, size, color, t, tHi, o = {}) {
  return group({}, () => pop(group({}, () => highlight(text(str, x, y, { ...now(t), size, anchor: o.anchor || 'middle', color }), { t: tHi ?? t + 0.15, dur: 0.2 })),
    o.cx ?? x, y - size * 0.35, t, 0.2, o.from ?? 0.3));
}
// rubber stamp sized for a short phrase
function stamp2(str, x, y, t, size = 104, w = 280) {
  const h = size * 1.5;
  const g = group({}, () => group({ transform: `translate(${x} ${y}) rotate(-6)` }, () => {
    stroke(rr(-w / 2, -h / 2, w, h, 12), { ...now(t), w: 7, color: C.redD });
    text(str, 0, size * 0.36, { ...now(t), size, anchor: 'middle', color: C.redD });
  }));
  pop(g, x, y, t, 0.16, 2.1);
  sfx('stamp', t); shake(t, 12, 0.3);
  return g;
}
// pie slice from angle a0 to a1 (degrees, clockwise from 3 o'clock)
const wedge = (cx, cy, r, a0, a1) => {
  const p = (a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(cy + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  return `M ${cx},${cy} L ${p(a0)} A ${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0},1 ${p(a1)} Z`;
};

storyboard(async () => {
  subtitles({
    keys: {
      blue: ['ipo', 'company', 'share', 'shares', 'lot', 'paytm', 'business', 'public'],
      green: ['easy', 'money', 'own', 'piece', 'profits', 'guaranteed', 'win', 'follow', 'buy'],
      red: ['cant', 'nope', 'blocked', 'nothing', 'not', '27%', 'below', 'no'],
      yellow: ['50', 'times', 'oversubscribed', '100', '15000', 'lottery', 'demand', 'hype', 'value', 'first', 'tiny', 'day', '1', 'study', 'listing'],
    },
    split: { S1: [1, 3, 2, 1], S2: [2, 3, 1], S3: [3, 2, 2, 2, 2], S4: [2], S5: [1, 3, 2], S6: [3, 2, 3, 2, 2], S7: [2, 2, 3], S8: [1, 2, 2, 2, 3],
      S9: [2], S10: [3, 2, 3, 2], S11: [3, 1, 2, 2], S12: [1, 2, 2], S13: [2, 2, 2, 2, 2, 2, 2, 2], S14: [3, 2, 2, 1], S15: [3], S16: [2],
      S17: [3, 3, 3, 2, 3, 3], S18: [2, 1, 2], S19: [2, 2, 1, 2] },
  });
  // the subtitle pill wears the colour of whoever is speaking
  const pill = document.querySelector('#subs .pill');
  pill.style.borderWidth = '8px';
  dyn((t) => {
    const sg = TL.segments.find((s) => t <= s.end + 0.3) || TL.segments[TL.segments.length - 1];
    pill.style.borderColor = VOICE[sg.speaker || 'A'];
  });
  music(0, 'light'); music(seg('S6').start, 'full'); music(seg('S9').start - 0.2, 'light'); music(seg('S13').start, 'full');
  music(seg('S15').start, 'light'); music(seg('S17').start, 'full'); music(seg('S18').start, 'drop');
  brandBadge();

  // ── 1 · HOOK — "Bro, this IPO is 50 times oversubscribed." ──────────────────
  // Frame one is already the whole pitch: a green 50X badge slamming down, confetti, Rahul mid-jump.
  scene(0, seg('S1').end + 0.1, { x: 556, y: 880, z: 1.2 }, () => {
    const tBro = T('S1', 'Bro'), tIPO = T('S1', 'IPO'), t50 = T('S1', '50'), tOver = T('S1', 'oversubscribed');
    ground(0.3);
    const bro = actor('person', { x: QX, y: 1370, s: QS, look: BRO });
    bro.feel(-0.5, 'wow').do(-0.5, 'cheer').jump(-0.12, 52).look(-9, [318, 560]);
    fadeOut(group({}, () => stroke(rays(QX, 760, 215, 295, 11, 180, 180), { t: -0.2, dur: 0.14, w: 8, color: C.amber, noPencil: true })), 0.5, 0.2);

    const KX = 318, KY = 560, star = starD(KX, KY, 212, 170, 18);
    const badge = group({}, () => pop(group({}, () => {
      paint(star, { ...now(-0.3), fill: grad('#4ADE80', '#15803D') });
      stroke(star, { ...now(-0.3), w: 7 });
      text('50X', KX, KY + 64, { ...now(-0.28), size: 184, anchor: 'middle', color: '#FFFFFF' });
    }), KX, KY, -0.08, 0.22, 2.3));
    // the badge flashes bright three times, and again when he says the number
    const glow = group({}, () => paint(star, { ...now(-0.3), fill: '#FEF9C3' }));
    const flashes = [0.16, 0.44, 0.72, t50];
    dyn((t) => { let o = 0; for (const tf of flashes) { const u = (t - tf) / 0.2; if (u > 0 && u < 1) o = Math.max(o, 1 - u); } glow.style.opacity = (0.8 * o).toFixed(3); });
    shake(0.1, 18, 0.35); sfx('hit', 0.1);
    confetti(KX, KY - 60, 0.14, 34);
    pulse(badge, KX, KY, [0.44, 0.72, t50], 0.08, 0.3);

    offer(bro, tBro - 0.1).feel(tBro - 0.05, 'thrilled');
    ICON.doc(310, 1118, 1.12, tIPO - 0.15, { dur: 0.4, title: 'IPO', noPencil: true });
    bro.restArm(tIPO, 'L').do(tIPO, 'thumbs').look(tIPO - 0.1, [310, 1118]);
    sfx('hit', t50); shake(t50, 10, 0.25);
    bro.do(t50 - 0.05, 'pump').feel(t50, 'wow').jump(t50, 40).look(t50 - 0.1, [318, 560]);
    sparkle(952, 612, 36, t50 + 0.08); sparkle(880, 508, 26, t50 + 0.18);

    text('OVERSUBSCRIBED', KX, 884, { t: tOver, dur: 0.55, size: 58, anchor: 'middle', color: C.greenD, noPencil: true });
    bro.do(tOver, 'cheer').jump(tOver + 0.3, 30);

    shot(0.14, 0.6, AVIEW.x, AVIEW.y, AVIEW.z);
    shot(t50 - 0.05, t50 + 0.3, ...QPUSH);
  });

  // ── 2 · "Easy money on listing day, right?" — "Hold on bro, do you even know what this company does?" ──
  // Close on Rahul for the boast, whip across to Alex for the stop, then pull back to the board.
  scene(seg('S2').start - 0.05, seg('S3').end + 0.15, view(...RAHUL), () => {
    const t0 = seg('S2').start, tEasy = T('S2', 'Easy'), tMoney = T('S2', 'money'), tOn = T('S2', 'on'), tList = T('S2', 'listing'),
      tRight = T('S2', 'right'), tHold = T('S3', 'Hold'), tDo = T('S3', 'do'), tEven = T('S3', 'even'), tKnow = T('S3', 'know'),
      tThis = T('S3', 'this'), tCom = T('S3', 'company');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.3, 'hips').feel(t0 - 0.3, 'doubt');
    bro.do(t0 - 0.3, 'cheer').feel(t0 - 0.3, 'wow');

    const brag = group({}, () => {
      ICON.bag(630, 930, 0.8, tEasy, { mode: 'pop' });
      keyLine('EASY MONEY?', 800, 730, 80, C.greenD, tMoney, tOn);
    });
    sfx('ding', tMoney, { pitch: 4 });
    bro.jump(tMoney, 34).do(tList, 'pump').do(tRight - 0.1, 'thumbs').feel(tRight, 'thrilled');
    fadeOut(brag, tHold - 0.2, 0.15);

    // the record scratches, the music cuts, the camera whips to Alex
    sfx('stop', tHold - 0.2, { dur: 0.75, gain: 0 });
    sfx('record', tHold - 0.2);
    pan(tHold - 0.22, ALEX, 0.2);
    pres.do(tHold - 0.14, 'stop').feel(tHold - 0.2, 'doubt').shakeHead(tHold + 0.05, 2);
    fadeOut(group({}, () => popText('HOLD ON!', 372, 700, { size: 112, anchor: 'middle', color: C.redD }, tHold, 'hit')), tDo - 0.12, 0.18);
    shake(tHold, 10, 0.25);
    bro.do(tHold, 'rest').feel(tHold, 'shock').jolt(tHold + 0.02);

    // …and back out to the board for the question
    punch(tDo - 0.12, ...WIDE, 0.3);
    ICON.briefcase(540, 440, 1.2, tDo + 0.16, { mode: 'pop' });
    pres.pointAt(tDo + 0.05, [470, 660]).feel(tDo, 'worried').look(tDo, AT_BOARD);
    bro.look(tDo + 0.1, AT_BOARD);
    text('THIS COMPANY', 540, 628, { t: tEven, dur: tKnow + 0.25 - tEven, size: 56, anchor: 'middle', color: C.purpleD, noPencil: true });
    bro.feel(tKnow, 'confused');
    keyLine('DOES WHAT?', 540, 800, 104, C.blueD, tThis, tCom + 0.1);
    sfx('hit', tThis);
    pres.do(tThis, 'shrug').look(tThis, AT_RAHUL);
    bro.do(tThis, 'think').look(tCom, AT_ALEX);
    punch(tThis - 0.05, 545, 1.1, 0.35);
  });

  // ── 3 · "Uh, no. Wait, what even is an IPO?" ─────────────────────────────────
  scene(seg('S4').start, seg('S5').end + 0.15, AVIEW, () => {
    const t0 = seg('S4').start, tNo = T('S4', 'no'), tWait = T('S5', 'Wait'), tWhat = T('S5', 'what'), tEven = T('S5', 'even'), tIPO = T('S5', 'IPO');
    const bro = asker(t0);
    bro.feel(t0 - 0.4, 'confused').do(t0 - 0.4, 'think').look(-8, [310, 1010]);
    const blank = group({}, () => {
      ICON.briefcase(310, 1010, 1.3, t0 - 0.12, { mode: 'pop', quiet: true });
      qmarks([[452, 880, 96, 12], [120, 960, 70, -10]], tNo, C.purpleD);
    });
    bro.do(tNo - 0.08, 'shrug').feel(tNo, 'sad').shakeHead(tNo, 1);
    sweat(905, 640, tNo);
    fadeOut(blank, tWait - 0.1, 0.2);

    bro.do(tWait - 0.08, 'stop').feel(tWait - 0.05, 'think').look(tWait, [340, 480]);
    bubble(tWait);
    ICON.doc(310, 1010, 1.4, tWhat, { dur: 0.45, title: 'IPO', noPencil: true });
    bro.do(tEven, 'think').feel(tEven, 'confused');
    ask('IPO?', 170, C.blueD, tIPO);
    shake(tIPO, 9, 0.25);
    qmarks([[945, 610, 92, 14], [872, 500, 66, -8]], tIPO + 0.1);
    bro.do(tIPO - 0.05, 'shrug').feel(tIPO, 'worried').jolt(tIPO);
    shot(tIPO - 0.05, tIPO + 0.3, ...QPUSH);
  });

  // ── 4 · a private company selling shares to the public for the first time ────
  scene(seg('S6').start, seg('S6').end + 0.1, view(540, 1.1), () => {
    const t0 = seg('S6').start, tPriv = T('S6', 'private'), tCom = T('S6', 'company'), tSell = T('S6', 'selling'), tShares = T('S6', 'shares'),
      tPub = T('S6', 'public'), tFor = T('S6', 'for'), tFirst = T('S6', 'first');
    const [pres, bro] = duo(t0);
    pres.do(t0, 'present').feel(t0, 'happy').look(t0, AT_BOARD);
    bro.do(t0, 'think').feel(t0, 'think').look(t0, [250, 430]);

    const co = group({}, () => ICON.briefcase(250, 430, 1.05, tPriv - 0.05, { mode: 'pop' }));
    text('PRIVATE COMPANY', 250, 612, { t: tPriv, dur: tCom + 0.3 - tPriv, size: 46, anchor: 'middle', color: C.purpleD, noPencil: true });
    pres.pointAt(tPriv - 0.1, [300, 650]);

    stroke(arrowD(400, 440, 525, 380, 650, 440), { t: tSell, dur: tShares - tSell, w: 6, color: C.blueD });
    [0, 1, 2].forEach((i) => {
      const a = tShares + i * 0.14;
      fly(token('doc'), [300, 480], [810, 480], a, a + 0.46, 150 - i * 40, 0.6);
      sfx('swish', a, { gain: 0.6 });
    });
    squash(co, 250, 520, tShares);
    group({}, () => [[700, C.blue], [810, C.orange], [920, C.green]].forEach(([x, color], i) =>
      ICON.user(x, 430, 0.5, tPub + i * 0.07, { mode: 'pop', quiet: i > 0, color })));
    text('PUBLIC', 810, 612, { t: tPub + 0.1, dur: 0.25, size: 56, anchor: 'middle', color: C.blueD, noPencil: true });
    pres.pointAt(tPub - 0.08, [640, 650]);
    bro.do(tPub, 'rest').feel(tPub, 'happy').look(tShares, [810, 430]);

    keyLine('FIRST TIME', 540, 800, 116, C.blueD, tFor + 0.08, tFirst + 0.05);
    sfx('ding', tFor + 0.08, { pitch: 3 });
    pres.do(tFor + 0.08, 'thumbs').look(tFor, AT_RAHUL);
    bro.do(tFirst, 'pump').nod(tFirst, 2).look(tFirst, AT_ALEX);

    punch(tSell - 0.1, 540, 1.06, 0.4);
    punch(tFor - 0.05, 545, 1.11, 0.35);
  });

  // ── 5 · buy some, you own a tiny piece ───────────────────────────────────────
  scene(T('S7', 'some'), seg('S7').end + 0.15, view(540, 1.1), () => {
    const t0 = T('S7', 'some'), tYou = T('S7', 'you'), tOwn = T('S7', 'own'), tTiny = T('S7', 'tiny'), tPiece = T('S7', 'piece');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.3, 'present').feel(t0 - 0.3, 'happy');
    bro.feel(t0 - 0.3, 'happy');

    // the company as a pie with one thin slice missing; the slice arrives when he owns it
    const big = wedge(300, 470, 140, -30, 302), tiny = wedge(300, 470, 140, -58, -30);
    paint(big, { ...now(t0 - 0.1), fill: C.blueL });
    stroke(big, { ...now(t0 - 0.1), w: 5 });
    text('THE COMPANY', 300, 672, { ...now(t0 - 0.1), size: 48, anchor: 'middle', color: C.purpleD });
    const slice = group({}, () => group({ transform: 'translate(13 -13)' }, () => {
      paint(tiny, { ...now(tOwn), fill: C.green });
      stroke(tiny, { ...now(tOwn), w: 5 });
    }));
    pop(slice, 390, 385, tOwn, 0.22, 2.2);
    sfx('ding', tOwn, { pitch: 5 });

    // a share is handed over
    bro.pose(t0 - 0.2, { aL1: 70, aL2: 30, hL: 'open' });
    toss(token('doc'), pres, [806, 1118], t0 - 0.1, t0 + 0.08, t0 + 0.46, { arc: 210, scale: [0.75, 0.8], vanish: true });
    bro.do(t0 + 0.5, 'rest').feel(t0 + 0.46, 'wow').look(t0 + 0.5, [390, 400]);

    popText('YOU OWN', 745, 372, { size: 64, anchor: 'middle' }, tYou + 0.05);
    pres.pointAt(tOwn - 0.1, [420, 650]).look(tOwn - 0.1, AT_BOARD);
    keyLine('A TINY', 745, 500, 116, C.greenD, tTiny, tPiece + 0.2);
    keyLine('PIECE', 745, 630, 116, C.greenD, tPiece, tPiece + 0.25);
    sfx('hit', tPiece);
    bro.do(tPiece - 0.05, 'cheer').jump(tPiece, 34);
    pres.do(tPiece + 0.1, 'thumbs').look(tPiece, AT_RAHUL);

    punch(tTiny - 0.05, 545, 1.12, 0.35);
  });

  // ── 6 · "Nice, I'll buy one share for $100 to test it." ─────────────────────
  scene(seg('S8').start + 0.2, seg('S8').end + 0.15, AVIEW, () => {
    const t0 = seg('S8').start + 0.2, tBuy = T('S8', 'buy'), tOne = T('S8', 'one'), tFor = T('S8', 'for'), t100 = T('S8', '100'), tTest = T('S8', 'test');
    const bro = asker(t0);
    bro.feel(t0 - 0.4, 'wow').do(t0 - 0.4, 'pump').jump(t0 + 0.02, 34);
    sparkle(952, 612, 36, t0 + 0.1); sparkle(880, 508, 26, t0 + 0.2);
    bubble(t0 - 0.4);
    offer(bro, tBuy - 0.25).feel(tBuy - 0.2, 'happy').look(tBuy - 0.2, [310, 1010]);
    const share = group({}, () => ICON.doc(310, 1010, 1.4, tBuy - 0.2, { dur: 0.36, title: 'SHARE', noPencil: true }));
    ask('ONE SHARE', 96, C.blueD, tOne + 0.05, 'ding');

    // he pays for it
    bro.pose(tFor - 0.1, { aL1: 70, aL2: 30, hL: 'open' });
    toss(token('cash'), bro, [310, 1130], tFor, t100 + 0.1, t100 + 0.48, { side: 'L', arc: 170, scale: [0.7, 0.75], spin: -20, vanish: true });
    squash(share, 310, 1140, t100 + 0.48);
    bro.restArm(tTest - 0.1, 'L').do(tTest - 0.1, 'thumbs').feel(tTest - 0.1, 'smug').nod(tTest, 2);
    shot(tOne, tOne + 0.35, ...QPUSH);
  });

  // ── 7 · you can't: you have to apply for a full lot, around 15,000 ───────────
  // Close on Alex for the verdict, wide for the lot, close on Rahul when the number lands above his head.
  scene(seg('S9').start - 0.05, seg('S10').end + 0.1, view(...ALEX), () => {
    const t0 = seg('S9').start, tCant = T('S9', "can't"), tHave = T('S10', 'have'), tApply = T('S10', 'apply'), tFull = T('S10', 'full'),
      tLot = T('S10', 'lot'), tAround = T('S10', 'around'), t15 = T('S10', '15');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.15, 'stop').feel(t0 - 0.15, 'annoyed').shakeHead(tCant - 0.05, 2);
    bro.feel(t0 - 0.15, 'happy');
    fadeOut(stamp2("CAN'T", 425, 700, tCant + 0.04, 100, 310), tHave - 0.1, 0.18);
    bro.do(tCant + 0.05, 'shock').feel(tCant + 0.05, 'shock').jolt(tCant + 0.06);

    punch(tHave - 0.12, ...WIDE, 0.32);
    // a lot = a fixed bundle of shares, taken whole
    [150, 232, 314, 396, 478].forEach((x, i) => {
      const t = tApply + i * 0.14;
      ICON.doc(x, 470, 0.4, t, { mode: 'pop', quiet: true });
      sfx('tick', t, { pitch: i + 1 });
    });
    pres.pointAt(tApply - 0.1, [330, 700]).feel(tApply, 'neutral').look(tApply, [314, 470]);
    bro.do(tApply, 'rest').feel(tApply, 'worried').look(tApply, [314, 470]);
    stroke(rr(98, 402, 432, 136, 22), { t: tFull, dur: tLot + 0.1 - tFull, w: 6, color: C.blueD });
    popText('FULL LOT', 314, 646, { size: 70, anchor: 'middle', color: C.blueD }, tLot + 0.1);

    text('around', 890, 628, { t: tAround, dur: 0.22, size: 54, weight: 400, anchor: 'middle', noPencil: true });
    pres.do(tAround - 0.05, 'present').look(tAround, AT_RAHUL);
    keyLine('15,000', 800, 742, 120, C.redD, t15, t15 + 0.5);
    sfx('hit', t15); shake(t15, 11, 0.3);
    sfx('dip', t15 - 0.1, { dur: 1.0, db: -4 });
    bro.do(t15, 'rest').feel(t15, 'jawdrop').jolt(t15 + 0.02).look(t15 - 0.1, [800, 700]);
    sweat(800, 950, t15 + 0.1);
    pan(t15 + 0.22, RAHUL, 0.24);
  });

  // ── 8 · "So I pay 15,000 and get the shares?" ────────────────────────────────
  scene(seg('S11').start - 0.05, seg('S11').end + 0.15, AVIEW, () => {
    const t0 = seg('S11').start, tPay = T('S11', 'pay'), t15 = T('S11', '15'), tGet = T('S11', 'get'), tShares = T('S11', 'shares');
    const bro = asker(t0);
    bro.feel(t0 - 0.4, 'think').do(t0 - 0.4, 'think');
    bubble(t0 - 0.4);
    ICON.note(310, 1000, 1.35, tPay, { mode: 'pop' });
    offer(bro, tPay - 0.05).look(tPay - 0.05, [310, 1000]);
    popText('15,000', 310, 1222, { size: 84, anchor: 'middle', color: C.redD }, t15, 'ding');
    ask('SHARES?', 118, C.greenD, tGet + 0.05, 'ding');
    sparkle(952, 612, 36, tGet + 0.1); sparkle(880, 508, 26, tGet + 0.2);
    bro.restArm(tGet, 'L').do(tGet, 'pump').feel(tGet, 'wow').jump(tShares, 30).look(tGet, [340, 480]);
    shot(tGet, tGet + 0.35, ...QPUSH);
  });

  // ── 9 · nope, the money's just blocked ───────────────────────────────────────
  scene(seg('S12').start - 0.05, seg('S12').end + 0.12, view(...ALEX), () => {
    const t0 = seg('S12').start, tNope = T('S12', 'Nope'), tThe = T('S12', 'the'), tMoney = T('S12', 'money'), tBlocked = T('S12', 'blocked');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.15, 'stop').feel(t0 - 0.15, 'annoyed').shakeHead(tNope, 2);
    bro.feel(t0 - 0.15, 'happy');
    fadeOut(group({}, () => popText('NOPE!', 420, 720, { size: 128, anchor: 'middle', color: C.redD }, tNope + 0.03, 'hit')), tThe - 0.1, 0.18);
    bro.do(tNope + 0.05, 'rest').feel(tNope + 0.05, 'shock').jolt(tNope + 0.06);

    punch(tThe - 0.12, ...WIDE, 0.3);
    ICON.bag(360, 440, 1.1, tMoney, { mode: 'pop' });
    text('15,000', 360, 618, { ...now(tMoney), size: 60, anchor: 'middle', color: C.redD });
    pres.pointAt(tMoney - 0.1, [420, 650]).feel(tMoney, 'worried').look(tMoney, AT_BOARD);
    bro.look(tMoney, [360, 440]);
    ICON.lock(720, 440, 1.15, tBlocked, { mode: 'pop', quiet: true });
    keyLine('BLOCKED', 540, 800, 134, C.redD, tBlocked);
    sfx('stamp', tBlocked); shake(tBlocked, 12, 0.3);
    pres.pointAt(tBlocked - 0.08, [640, 650]);
    bro.do(tBlocked, 'shock').feel(tBlocked + 0.02, 'panic').jolt(tBlocked + 0.03).look(tBlocked, [720, 440]);
    sweat(800, 950, tBlocked + 0.1);
    punch(tBlocked - 0.05, 545, 1.11, 0.35);
  });

  // ── 10 · shares come only if you win the lottery; at this demand most people get nothing ──
  // "50 times oversubscribed" drawn literally: fifty applicants, a lottery spotlight that stops on one of them.
  scene(T('S13', 'come'), seg('S13').end + 0.15, view(...WIDE), () => {
    const t0 = T('S13', 'come'), tOnly = T('S13', 'only'), tWin = T('S13', 'win'), tLot = T('S13', 'lottery'), tAnd = T('S13', 'and'),
      tDemand = T('S13', 'demand'), tMost = T('S13', 'most'), tGet = T('S13', 'get'), tNothing = T('S13', 'nothing');
    const [pres, bro] = duo(t0);
    pres.do(t0, 'present').feel(t0, 'neutral').look(t0, AT_BOARD);
    bro.do(t0, 'think').feel(t0, 'confused').look(t0, AT_BOARD);

    const all = crowd(540, 440, 10, 5, t0 - 0.5, { gap: 78, rowGap: 68, step: 0.005 });
    sfx('pop', t0 - 0.05);
    const WIN = 26, win = all[WIN];
    pres.pointAt(tOnly, [420, 650]);

    // the spotlight hops from head to head while the reels ring, then stops
    const tSpin = tWin - 0.55, hops = [3, 41, 17, 34, 8, 29, 45, 12, 22, 37, 6, 19];
    const ring = group({}, () => stroke(circ(0, 0, 36), { ...now(tSpin), w: 7, color: C.amber }));
    dyn((t) => {
      const k = Math.floor((t - tSpin) / ((tLot - tSpin) / hops.length));
      const at = t >= tLot ? win : all[hops[Math.max(0, Math.min(hops.length - 1, k))]];
      ring.setAttribute('transform', `translate(${at.x} ${at.y})`);
    });
    sfx('slot', tSpin, { dur: tLot - tSpin });
    const lucky = group({}, () => group({ transform: `translate(${win.x} ${win.y}) scale(1.25)` }, () => {
      const sh = 'M -25,29 C -25,9 -12,3 0,3 C 12,3 25,9 25,29 Z', hd = circ(0, -13, 13.5);
      paint(sh, { ...now(tLot), fill: C.green }); paint(hd, { ...now(tLot), fill: '#F9CDA8' });
      stroke(sh + ' ' + hd, { ...now(tLot), w: 3 });
    }));
    pop(lucky, win.x, win.y, tLot, 0.22);
    dyn((t) => { win.g.style.visibility = t >= tLot ? 'hidden' : ''; });
    fadeOut(group({}, () => popText('LOTTERY', 540, 720, { size: 104, anchor: 'middle', color: C.purpleD }, tLot + 0.05, null)), tDemand - 0.22, 0.18);
    bro.do(tLot, 'pump').feel(tLot, 'happy');

    // at this demand: one in fifty
    pres.do(tAnd, 'explain').feel(tAnd, 'worried').look(tAnd, AT_RAHUL);
    keyLine('ONE IN 50', 540, 720, 108, C.redD, tDemand - 0.02, tDemand + 0.25);
    sfx('hit', tDemand - 0.02);
    bro.do(tDemand, 'rest').feel(tDemand, 'worried').look(tDemand, AT_BOARD);

    // …and the other forty-nine go grey
    const rest = all.filter((_, i) => i !== WIN);
    rest.forEach(({ g }, n) => {
      const t = tMost + (tGet + 0.1 - tMost) * n / rest.length;
      dyn((tt) => { g.style.opacity = (1 - 0.84 * clamp01((tt - t) / 0.14)).toFixed(3); });
      if (n % 7 === 0) sfx('tick', t, { pitch: 7 - n / 7, gain: 0.7 });
    });
    pres.pointAt(tMost - 0.1, [420, 650]).look(tMost, AT_BOARD);
    keyLine('MOST GET NOTHING', 540, 814, 68, C.redD, tGet + 0.04, tNothing + 0.1);
    shake(tGet + 0.04, 11, 0.3);
    pres.do(tNothing, 'shrug').look(tNothing, AT_RAHUL);
    bro.do(tGet, 'rest').feel(tGet, 'jawdrop').jolt(tGet + 0.06);
    sweat(800, 950, tNothing);

    punch(tWin - 0.3, 540, 1.1, 0.4);
    punch(tAnd - 0.1, ...WIDE, 0.3);
    punch(tGet, 545, 1.1, 0.35);
  });

  // ── 11 · "But if I get them, profit's guaranteed, right?" ───────────────────
  scene(seg('S14').start, seg('S14').end + 0.2, AVIEW, () => {
    const t0 = seg('S14').start, tGet = T('S14', 'get'), tProfit = T('S14', 'profit'), tGuar = T('S14', 'guaranteed'), tRight = T('S14', 'right');
    sfx('stop', t0 - 0.25, { dur: 0.7 });
    const bro = asker(t0);
    offer(bro, t0 - 0.4).feel(t0 - 0.4, 'worried');
    bubble(t0 - 0.4);
    ICON.graph(310, 1000, 1.4, tGet, { dur: 0.5, noPencil: true });
    bro.feel(tGet + 0.1, 'happy').look(tGet, [310, 1000]);
    ask('PROFIT?', 122, C.greenD, tProfit, 'ding');
    bro.restArm(tProfit - 0.08, 'L').do(tProfit - 0.08, 'pump').feel(tProfit - 0.05, 'wow').jump(tProfit, 30).look(tProfit, [340, 480]);
    text('GUARANTEED?', 310, 1226, { t: tGuar, dur: 0.5, size: 58, anchor: 'middle', color: C.greenD, noPencil: true });
    sparkle(952, 612, 36, tGuar + 0.1); sparkle(880, 508, 26, tGuar + 0.2);
    bro.do(tRight - 0.1, 'shrug').feel(tRight, 'happy').nod(tRight, 2);
    shot(tProfit - 0.05, tProfit + 0.3, ...QPUSH);
  });

  // ── 12 · not at all — remember Paytm? ────────────────────────────────────────
  scene(seg('S15').start - 0.05, seg('S16').end + 0.1, view(...ALEX), () => {
    const t0 = seg('S15').start, tNot = T('S15', 'Not'), tRem = T('S16', 'Remember'), tPay = T('S16', 'Paytm');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.15, 'stop').feel(t0 - 0.15, 'annoyed').shakeHead(tNot, 3);
    bro.feel(t0 - 0.15, 'happy');
    fadeOut(stamp2('NOT AT ALL', 392, 706, tNot + 0.06, 64, 400), tRem - 0.1, 0.18);
    bro.do(tNot + 0.08, 'shock').feel(tNot + 0.08, 'shock').jolt(tNot + 0.1);

    punch(tRem - 0.12, ...WIDE, 0.3);
    pres.do(tRem - 0.05, 'think').feel(tRem, 'think');
    bro.do(tRem, 'rest').feel(tRem, 'worried');
    ICON.doc(300, 440, 1.05, tPay - 0.05, { mode: 'pop', quiet: true, title: 'IPO' });
    popText('PAYTM', 670, 500, { size: 170, anchor: 'middle', color: C.blueD }, tPay, 'hit');
    shake(tPay, 9, 0.25);
    pres.pointAt(tPay + 0.1, [560, 650]).look(tPay, AT_BOARD);
    bro.do(tPay + 0.1, 'think').feel(tPay + 0.1, 'confused').look(tPay, [670, 450]);
    punch(tPay - 0.05, 545, 1.1, 0.35);
  });

  // ── 13 · India's biggest IPO at the time — closed 27% below its issue price on day 1 ──
  // The price falls off the issue line with a crash; the camera cuts to Rahul's jaw dropping under the number.
  scene(T('S17', 'biggest') - 0.05, seg('S17').end + 0.1, view(540, 1.1), () => {
    const t0 = T('S17', 'biggest') - 0.05, tTime = T('S17', 'time'), tAnd = T('S17', 'and'), tClosed = T('S17', 'closed'), t27 = T('S17', '27'),
      tBelow = T('S17', 'below'), tIssue = T('S17', 'issue'), tDay = T('S17', 'day');
    const [pres, bro] = duo(t0);
    pres.feel(t0 - 0.3, 'neutral').look(t0 - 0.3, AT_BOARD);
    bro.do(t0 - 0.3, 'think').feel(t0 - 0.3, 'think').look(t0 - 0.3, AT_BOARD);

    const head = group({}, () => {
      text('PAYTM IPO', 300, 388, { ...now(t0 - 0.3), size: 68, color: C.blueD });
      ICON.trophy(188, 392, 0.72, t0 + 0.05, { mode: 'pop' });
      text("India's biggest at the time", 302, 446, { t: t0, dur: tTime + 0.3 - t0, size: 40, weight: 400, noPencil: true });
    });
    pres.pointAt(t0 - 0.2, [330, 650]);

    sfx('dip', tClosed - 0.1, { dur: 2.6, db: -4 });
    pres.do(tAnd, 'rest').feel(tAnd, 'worried');
    const fall = CHART.plunge(130, 548, 500, 212, { t: tClosed - 0.04, dur: t27 + 0.3 - tClosed, ref: 'ISSUE PRICE' });
    sfx('crash', t27 - 0.3);
    popText('27%', 836, 738, { size: 150, anchor: 'middle', color: C.redD }, t27 + 0.05, null);
    shake(t27 + 0.05, 17, 0.42);
    pres.pointAt(t27, [470, 700]).look(t27, AT_RAHUL);
    bro.do(t27 + 0.05, 'rest').feel(t27 + 0.05, 'jawdrop').jolt(t27 + 0.08).look(t27, [870, 680]);
    sweat(800, 950, t27 + 0.25);
    pres.do(t27 + 0.3, 'rest');
    // cut to Rahul under the number; the heading would peek in at the top of that framing, so it steps out for the close-up
    const tIn = t27 + 0.42, tOut = tIssue - 0.16;
    dyn((t) => { head.style.opacity = (t < tOut ? 1 - clamp01((t - tIn) / 0.12) : clamp01((t - tOut - 0.1) / 0.2)).toFixed(3); });
    pan(tIn, [850, 1.5], 0.22);

    popText('BELOW', 836, 816, { size: 76, anchor: 'middle', color: C.redD }, tBelow, null);
    sfx('groan', tBelow - 0.12);

    punch(tIssue - 0.16, ...WIDE, 0.3);
    stroke(loop(248, 518, 142, 34), { t: tIssue, dur: 0.3, w: 5, color: C.amber, noPencil: true });
    popText('DAY ONE', fall.end[0] - 26, 814, { size: 46, anchor: 'end', color: C.redD }, tDay, 'click');
    pres.do(tDay, 'explain').look(tIssue, AT_BOARD);
    bro.do(tIssue, 'rest').feel(tDay, 'sad').look(tIssue, AT_BOARD);
  });

  // ── 14 · hype shows demand, not value ────────────────────────────────────────
  scene(seg('S18').start + 0.1, seg('S18').end + 0.12, view(540, 1.1), () => {
    const t0 = seg('S18').start + 0.1, tDem = T('S18', 'demand'), tNot = T('S18', 'not'), tVal = T('S18', 'value');
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.1, 'present').feel(t0 - 0.1, 'neutral').look(t0 - 0.1, AT_BOARD);
    bro.feel(t0 - 0.1, 'worried').look(t0 - 0.1, AT_BOARD);
    ICON.rocket(300, 430, 0.95, t0, { mode: 'pop' });
    popText('HYPE', 640, 486, { size: 170, anchor: 'middle', color: C.orangeD }, t0 + 0.06, 'hit');
    pres.pointAt(t0 - 0.1, [470, 650]);

    ICON.check(300, 628, 0.5, tDem, { mode: 'pop', quiet: true });
    popText('DEMAND', 390, 664, { size: 108, color: C.greenD }, tDem, 'ding');
    pres.do(tDem, 'thumbs').look(tDem, AT_RAHUL);
    bro.feel(tDem, 'think').do(tDem, 'think').nod(tDem + 0.1, 1);

    sfx('dip', tNot - 0.1, { dur: 0.9, db: -4 });
    pres.do(tNot - 0.08, 'stop').feel(tNot - 0.05, 'worried').shakeHead(tNot, 2);
    ICON.cross(300, 772, 0.5, tNot, { mode: 'pop' });
    keyLine('VALUE', 390, 808, 108, C.redD, tVal - 0.1, tVal + 0.1, { anchor: 'start', cx: 540 });
    sfx('hit', tVal - 0.1); shake(tVal - 0.1, 11, 0.3);
    bro.feel(tVal - 0.1, 'shock').jolt(tVal - 0.08);

    punch(t0 + 0.05, 545, 1.12, 0.3);
    punch(tDem - 0.2, ...WIDE, 0.3);
    punch(tVal - 0.15, 545, 1.12, 0.35);
  });

  // ── 15 · study the business first — follow, to spot the red flags before your money gets locked ──
  scene(T('S19', 'the') - 0.03, 99, view(540, 1.1), () => {
    const t0 = T('S19', 'the') - 0.03, tBus = T('S19', 'business'), tFirst = T('S19', 'first'), tFol = T('S19', 'follow'), tFor = T('S19', 'for'),
      tMore = T('S19', 'more'), tEnd = seg('S19').end;
    sfx('riser', t0 - 0.6, { dur: 0.5 });
    const [pres, bro] = duo(t0);
    pres.do(t0 - 0.1, 'present').feel(t0 - 0.1, 'happy').look(t0 - 0.1, AT_BOARD);
    bro.do(t0 - 0.1, 'think').feel(t0 - 0.1, 'think').look(t0 - 0.1, AT_BOARD);

    text('STUDY THE', 540, 356, { ...now(t0 - 0.3), size: 70, anchor: 'middle' });
    keyLine('BUSINESS FIRST', 540, 468, 100, C.blueD, tBus + 0.02, tFirst + 0.15);
    sfx('hit', tBus + 0.02);
    pres.pointAt(tBus - 0.1, [470, 650]);
    bro.do(tFirst, 'thumbs').feel(tFirst, 'happy').nod(tFirst, 2);

    // end card: the logo slams in beside the follow button, and the reason to follow is written under them
    // (until the channel has a logo, the button takes the middle on its own)
    const BTN = BRAND.logo ? 660 : 540;
    logoCard(292, 612, 150, tFol);
    sfx('hit', tFol); shake(tFol, 10, 0.3);
    const btn = group({}, () => ICON.button(BTN, 612, 1.12, tFol + 0.12, { mode: 'pop', label: 'FOLLOW', color: ['#34D399', '#059669'], size: 50 }));
    confetti(540, 600, tFol + 0.12, 30);
    pres.do(tFol - 0.05, 'thumbs').feel(tFol, 'thrilled').look(tFol, AT_RAHUL);
    bro.do(tFol, 'cheer').feel(tFol, 'wow').jump(tFol + 0.05, 40);
    text('TO SPOT THE RED FLAGS', 540, 754, { t: tFor, dur: tMore + 0.15 - tFor, size: 58, anchor: 'middle', color: C.redD, noPencil: true });
    text('before your money gets locked', 540, 812, { t: tMore + 0.2, dur: 0.4, size: 44, anchor: 'middle', noPencil: true });
    ICON.lock(916, 722, 0.36, tEnd + 0.25, { mode: 'pop' });
    pulse(btn, BTN, 612, [tEnd + 0.5, tEnd + 1.1, tEnd + 1.7], 0.07);
    pres.do(tMore + 0.3, 'wave').look(tMore + 0.3, null);
    bro.do(tMore + 0.4, 'thumbs').look(tMore + 0.4, null).nod(tEnd + 0.6, 2);

    punch(tBus - 0.05, 545, 1.12, 0.35);
    punch(tFol - 0.2, ...WIDE, 0.3);
    punch(tEnd + 0.3, 545, 1.1, 1.6);
  });

  await brandLoaded();
});
