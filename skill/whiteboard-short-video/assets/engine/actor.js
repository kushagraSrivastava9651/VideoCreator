// Rigged, moving characters. Two builds:
//   actor('person', …)  full body, walks / points / jumps  (x, y = where the feet stand)
//   actor('desk', …)    head-and-shoulders with arms, sits behind a counter or desk  (x, y = centre of the head)
// An actor is posed by keyframes — walk(), do(), pointAt(), pose(), reach(), jump(), feel() — all pure functions of time.
(() => {
  const { mk, dyn, talk, ease, lerp, clamp01, rnd, grad, sfx, actorLayer, INK, C, TL } = window.E;
  const { DATA, mouthD, circ } = window.ART;
  const RAD = Math.PI / 180;

  const RIG = {
    person: { art: 'customer', full: true, feet: 566, sh: [78, 130], hip: [34, 322], L1: 92, L2: 86, aw: 36, T1: 108, T2: 108, lw: 42, hand: 20, head: [84, -18] },
    desk: { art: 'banker', full: false, feet: 270, sh: [124, 156], L1: 100, L2: 96, aw: 42, hand: 21, head: [92, -14] },
  };
  // look presets — pass look: 'teal' or look: { top: [...], hair: '#…', hairStyle: 'long', … } to vary the cast
  const LOOKS = {
    person: {
      purple: { top: ['#A78BFA', '#7C3AED'], hood: '#6D28D9' },
      blue: { top: ['#93C5FD', '#3B82F6'], hood: '#1D4ED8' },
      teal: { top: ['#5EEAD4', '#0D9488'], hood: '#0F766E' },
      orange: { top: ['#FDBA74', '#F97316'], hood: '#C2410C' },
      green: { top: ['#86EFAC', '#16A34A'], hood: '#15803D' },
      base: { skin: '#F9CDA8', hair: '#6B4A36', hairStyle: 'short', pants: '#334155', shoe: C.orange },
    },
    desk: {
      blue: { suit: ['#60A5FA', '#2563EB'], sleeve: '#2F6FEB', tie: C.orange },
      grey: { suit: ['#94A3B8', '#475569'], sleeve: '#5B6B82', tie: C.blue },
      green: { suit: ['#6EE7B7', '#059669'], sleeve: '#10996E', tie: C.yellow },
      purple: { suit: ['#C4B5FD', '#7C3AED'], sleeve: '#8B5CF6', tie: C.yellow },
      base: { skin: '#F2C29B', hair: '#9AA1AE', glasses: true, mustache: true, pocket: C.yellow },
    },
  };
  const MOODS = {
    neutral: { brow: 0, wide: 0, smile: 0.35, oh: 0, tilt: 0 },
    happy: { brow: 0.6, wide: 0, smile: 1, oh: 0, tilt: 0 },
    thrilled: { brow: 0.9, wide: 0.3, smile: 1.2, oh: 0, tilt: 0 },
    smug: { brow: 0.5, wide: 0, smile: 1, oh: 0, tilt: -5 },
    think: { brow: 1, wide: 0, smile: 0.3, oh: 0, tilt: 6 },
    shock: { brow: 1.6, wide: 1, smile: 0, oh: 1, tilt: 0 },
    worried: { brow: 1.2, wide: 0.5, smile: -0.6, oh: 0, tilt: -4 },
    sad: { brow: 0.9, wide: 0, smile: -0.8, oh: 0, tilt: 5 },
    annoyed: { brow: -0.4, wide: 0, smile: -0.4, oh: 0, tilt: 0 },
    // bigger reactions. Extra dials: jaw (mouth hangs open), squint (narrowed eyes), skew (one brow up, one down), pupil (size)
    wow: { brow: 1.8, wide: 1.3, smile: 1.1, oh: 0, tilt: 0, jaw: 0.6 },
    jawdrop: { brow: 2.0, wide: 1.45, smile: -0.2, oh: 0.7, tilt: 0, jaw: 1, pupil: 0.72 },
    panic: { brow: 1.6, wide: 1.25, smile: -0.9, oh: 0, tilt: -3, jaw: 0.4, pupil: 0.75 },
    confused: { brow: 0.5, wide: 0, smile: -0.35, oh: 0, tilt: 9, squint: 0.5, skew: 1 },
    doubt: { brow: -0.1, wide: 0, smile: -0.25, oh: 0, tilt: -6, squint: 0.65, skew: 0.9 },
  };
  const FACE = ['brow', 'wide', 'smile', 'oh', 'tilt', 'jaw', 'squint', 'skew', 'pupil'];
  const FACE0 = { jaw: 0, squint: 0, skew: 0, pupil: 1 };
  // limbs arrive with a little overshoot and settle (the forearm trails the upper arm) instead of gliding to a dead stop
  const backOut = (c) => (u) => 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  const ARM1 = backOut(1.25), ARM2 = backOut(1.7);
  const REST = { lL1: 0, lL2: 0, lR1: 0, lR2: 0, lean: 0 };

  function actor(kind, o = {}) {
    const R = RIG[kind];
    if (!R) throw new Error(`actor kind must be 'person' or 'desk', got ${kind}`);
    const A = DATA[R.art], spk = o.voice === undefined ? 'A' : o.voice;
    const preset = typeof o.look === 'string' ? LOOKS[kind][o.look] : null;
    if (typeof o.look === 'string' && !preset) throw new Error(`unknown look "${o.look}" for ${kind}`);
    const L = { ...LOOKS[kind].base, ...Object.values(LOOKS[kind])[0], ...(preset || {}), ...(typeof o.look === 'object' ? o.look : {}) };
    const s0 = o.s || 1, ow = 5.6 / s0;          // outline thickness in local units
    const root = mk('g', {}, actorLayer());
    const shadow = R.full ? mk('ellipse', { rx: 78, ry: 11, fill: '#1f1d1a', opacity: 0.13 }, root) : null;
    const body = mk('g', {}, root);
    const line = (extra = {}) => ({ fill: 'none', stroke: INK, 'stroke-width': ow, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });
    const shape = (d, fill) => mk('path', { d, fill, stroke: INK, 'stroke-width': ow, 'stroke-linejoin': 'round' }, body);
    // a limb is one fat rounded stroke with an ink edge
    const limb = (color, w) => {
      const a = mk('path', line({ 'stroke-width': w + 2 * ow }), body), b = mk('path', line({ stroke: color, 'stroke-width': w }), body);
      return (d) => { a.setAttribute('d', d); b.setAttribute('d', d); };
    };

    if (L.hairStyle === 'long') shape('M -62,-44 C -94,-12 -96,84 -82,134 C -62,144 -46,134 -42,116 L -40,40 L 40,40 L 42,116 C 46,134 62,144 82,134 C 96,84 94,-12 62,-44 Z', L.hair);
    let legs = null, shoes = null;
    if (R.full) {
      legs = { L: limb(L.pants, R.lw), R: limb(L.pants, R.lw) };
      shoes = {};
      for (const k of ['L', 'R']) shoes[k] = shape('M -22,-8 C -22,-22 22,-24 40,-4 C 47,6 42,15 31,15 L -19,15 C -26,15 -26,2 -22,-8 Z', L.shoe);
    }
    // torso
    if (R.full) {
      shape('M -50,96 C -80,100 -90,124 -88,156 L -80,322 C -80,338 80,338 80,322 L 88,156 C 90,124 80,100 50,96 C 42,126 14,142 0,142 C -14,142 -42,126 -50,96 Z', grad(L.top[0], L.top[1]));
      shape('M -50,96 C -42,126 -14,142 0,142 C 14,142 42,126 50,96 L 22,96 L -22,96 Z', L.hood);
      mk('path', line({ d: 'M -13,140 L -15,188 M 13,140 L 15,188 M -46,266 C -22,250 22,250 46,266' }), body);
    } else {
      const fills = ['#fff', grad(L.suit[0], L.suit[1]), grad(L.suit[0], L.suit[1]), L.tie, L.pocket];
      A.cloth().forEach((c, i) => mk('path', { d: c.d, fill: fills[i], stroke: 'none' }, body));
      mk('path', line({ d: A.body }), body);
    }
    mk('path', { d: A.neck, fill: L.skin }, body);
    if (R.full) mk('path', line({ d: 'M -20,74 L -22,96 M 20,74 L 22,96' }), body);

    // head
    const headG = mk('g', {}, body);
    mk('path', { d: A.skinD, fill: L.skin }, headG);
    mk('path', { d: A.hairFill, fill: L.hair }, headG);
    let face = R.full ? A.face : 'M 3,8 C 10,17 9,25 -3,25';
    if (!R.full && L.mustache) { mk('path', { d: A.shade[0].d, fill: '#7B8291' }, headG); face += ' M -25,38 C -15,27 -5,30 0,34 C 5,30 15,27 25,38 C 13,36 6,40 0,38 C -6,40 -13,36 -25,38'; }
    if (!R.full && L.glasses) face += ` ${circ(-27, -10, 22)} ${circ(27, -10, 22)} M -5,-13 C -2,-17 2,-17 5,-13 M -49,-13 L -62,-17 M 49,-13 L 62,-17`;
    mk('path', line({ d: `${A.head} ${A.ears} ${A.hair} ${face}` }), headG);
    const eyes = [-1, 1].map((sx) => ({
      sx,
      ring: mk('circle', { cx: sx * A.eyeX, cy: A.eyeY, r: 13.5, fill: '#fff', stroke: INK, 'stroke-width': ow * 0.8 }, headG),
      pupil: mk('ellipse', { cx: sx * A.eyeX, cy: A.eyeY, rx: 5.6, ry: 6.8, fill: INK }, headG),
      brow: mk('path', line({ 'stroke-width': ow * 1.15 }), headG),
    }));
    const mouth = mk('path', { stroke: INK, 'stroke-width': ow, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, headG);
    const mouthY = !R.full && !L.mustache ? 46 : A.mouthY;

    // arms + hands sit on top
    const sleeve = R.full ? L.top[1] : L.sleeve;
    const arms = { L: limb(sleeve, R.aw), R: limb(sleeve, R.aw) };
    const hands = {}, props = {};
    for (const k of ['L', 'R']) {
      const g = mk('g', {}, body);
      const ink = mk('path', line({ 'stroke-width': 17 + 2 * ow }), g);
      mk('circle', { r: R.hand + ow, fill: INK }, g);
      mk('circle', { r: R.hand, fill: L.skin }, g);
      const skin = mk('path', line({ stroke: L.skin, 'stroke-width': 17 }), g);
      props[k] = mk('g', {}, body);
      hands[k] = { g, ink, skin };
    }

    // two-bone IK → [shoulder, elbow] angles in degrees
    function ik(side, [tx, ty], bend = 1) {
      const sg = side === 'R' ? 1 : -1;
      const X = (tx - sg * R.sh[0]) * sg, Y = ty - R.sh[1];
      const d = Math.max(Math.abs(R.L1 - R.L2) + 2, Math.min(R.L1 + R.L2 - 2, Math.hypot(X, Y)));
      const phi = Math.atan2(X, Y), al = Math.acos((R.L1 * R.L1 + d * d - R.L2 * R.L2) / (2 * R.L1 * d));
      const a1 = phi + bend * al;
      let a2 = Math.atan2(d * Math.sin(phi) - R.L1 * Math.sin(a1), d * Math.cos(phi) - R.L1 * Math.cos(a1)) - a1;
      while (a2 > Math.PI) a2 -= 2 * Math.PI;
      while (a2 < -Math.PI) a2 += 2 * Math.PI;
      return [a1 / RAD, a2 / RAD];
    }
    // standing figures let their arms hang; desk figures rest their hands on the desk
    const restArms = { aL1: 9, aL2: 8, aR1: 9, aR2: 8 };
    if (!R.full) {
      [restArms.aL1, restArms.aL2] = ik('L', [-70, 246]);
      [restArms.aR1, restArms.aR2] = ik('R', [70, 246]);
    }

    // ---- animation tracks --------------------------------------------------
    const P0 = { ...REST, ...restArms, x: o.x || 0, y: o.y || 0, s: s0 };
    const tracks = {};
    for (const k in P0) tracks[k] = [{ t: -99, v: P0[k], dur: 0.01 }];
    const shapes = { L: [{ t: -99, v: 'open' }], R: [{ t: -99, v: 'open' }] };
    const walks = [], hops = [], jolts = [], nods = [], noes = [], gazes = [];
    const ph = rnd() * 6;
    const keys = [{ t: -99, ...MOODS.neutral }];
    let showAt = o.show ?? -99, hideAt = 1e9, sorted = false;
    const val = (k, t) => {
      const tr = tracks[k];
      let cur = tr[0].v;
      for (let i = 1; i < tr.length; i++) {
        const q = tr[i];
        if (t <= q.t) break;
        cur = lerp(cur, q.v, (q.e || ease.io)(clamp01((t - q.t) / q.dur)));
      }
      return cur;
    };
    const put = (k, t, v, dur, e) => {
      if (!(k in tracks)) throw new Error(`unknown pose key "${k}"`);
      tracks[k].push({ t, v, dur: Math.max(dur, 1e-3), e }); sorted = false;
    };

    const h = {};
    // pose(t, {aR1, aR2, aL1, aL2, lean, hR, hL …}, dur): glide into a pose starting at t.
    // aX1 = upper arm, degrees from hanging straight down (90 = straight out to the side, 180 = straight up);
    // aX2 = elbow bend added on top. hL / hR = hand shape: 'open' | 'point' | 'thumb' | 'fist'.
    h.pose = (t, p, dur = 0.26) => {
      for (const k in p) {
        if (k === 'hL' || k === 'hR') shapes[k[1]].push({ t, v: p[k] });
        else if (/^a[LR]1$/.test(k) && dur > 0.12) put(k, t, p[k], dur * 1.15, ARM1);
        else if (/^a[LR]2$/.test(k) && dur > 0.12) put(k, t + 0.02, p[k], dur * 1.2, ARM2);
        else put(k, t, p[k], dur);
      }
      return h;
    };
    h.rest = (t, dur = 0.3) => h.pose(t, { ...restArms, hL: 'open', hR: 'open' }, dur);
    h.restArm = (t, side, dur = 0.3) => h.pose(t, { [`a${side}1`]: restArms[`a${side}1`], [`a${side}2`]: restArms[`a${side}2`], [`h${side}`]: 'open' }, dur);
    // reach(t, 'R', [x, y]): the hand lands on a point given in the actor's OWN coordinates (head centre = 0,0; y down)
    h.reach = (t, side, target, dur = 0.26, bend = 1, shape) => {
      const [a1, a2] = ik(side, target, bend);
      const p = { [`a${side}1`]: a1, [`a${side}2`]: a2 };
      if (shape) p[`h${side}`] = shape;
      return h.pose(t, p, dur);
    };
    // do(t, name): ready-made gestures
    h.do = (t, name, dur = 0.24) => {
      const hd = R.head;
      switch (name) {
        case 'rest': return h.rest(t, dur);
        case 'hips': return h.pose(t, { aL1: 42, aL2: -82, aR1: 42, aR2: -82, hL: 'fist', hR: 'fist' }, dur);
        case 'cheer': return h.pose(t, { aL1: 156, aL2: 14, aR1: 156, aR2: 14, hL: 'open', hR: 'open' }, dur);
        case 'present': return h.pose(t, { aR1: 64, aR2: 38, hR: 'open' }, dur);
        case 'explain': return h.pose(t, { aR1: 34, aR2: 62, aL1: 34, aL2: 62, hL: 'open', hR: 'open' }, dur);
        case 'shrug': return h.pose(t, { aL1: 32, aL2: 78, aR1: 32, aR2: 78, hL: 'open', hR: 'open' }, dur);
        case 'thumbs': return h.pose(t, { aR1: 124, aR2: 34, hR: 'thumb' }, dur);
        case 'pump': return h.pose(t, { aR1: 98, aR2: 84, hR: 'fist' }, dur);
        case 'stop': return h.pose(t, { aR1: 96, aR2: 80, hR: 'open' }, dur);
        case 'think': return h.reach(t, 'R', hd, dur, 1, 'open').restArm(t, 'L', dur);
        case 'shock': return h.reach(t, 'R', hd, dur * 0.6, 1, 'open').reach(t, 'L', [-hd[0], hd[1]], dur * 0.6, 1, 'open');
        case 'wave': return h.pose(t, { aR1: 152, aR2: 24, hR: 'open' }, 0.2).pose(t + 0.28, { aR2: -8 }, 0.14).pose(t + 0.44, { aR2: 26 }, 0.14).pose(t + 0.6, { aR2: -8 }, 0.14);
        default: throw new Error(`unknown gesture "${name}"`);
      }
    };
    // pointAt(t, [x, y]): point a finger at a spot given in SHEET coordinates (same coordinates you draw with)
    h.pointAt = (t, target, dur = 0.22, side) => {
      if (!sorted) sortAll();
      const p = { x: val('x', t + dur), y: val('y', t + dur), s: val('s', t + dur), lean: 0, hop: 0 };
      side = side || (target[0] >= p.x ? 'R' : 'L');
      const sg = side === 'R' ? 1 : -1, [sx, sy] = toSheet(sg * R.sh[0], R.sh[1], p);
      const a1 = Math.atan2((target[0] - sx) * sg, target[1] - sy) / RAD;
      return h.pose(t, { [`a${side}1`]: a1, [`a${side}2`]: 0, [`h${side}`]: 'point' }, dur);
    };
    h.at = (t, p, dur = 0.001) => { for (const k in p) put(k, t, p[k], dur); return h; };
    h.walk = (t0, t1, x1) => {
      if (!R.full) throw new Error('desk actors cannot walk');
      if (!sorted) sortAll();
      const x0 = val('x', t0), s = val('s', t0), dir = Math.sign(x1 - x0) || 1;
      const steps = Math.max(2, Math.round(Math.abs(x1 - x0) / (175 * s)));
      put('x', t0, x1, t1 - t0, (u) => u * u * (3 - 2 * u) * 0.5 + u * 0.5);
      walks.push({ t0, t1, dir, steps });
      for (let j = 1; j <= steps; j++) sfx('step', t0 + (t1 - t0) * (j - 0.35) / steps, { gain: 0.8 });
      return h;
    };
    h.jump = (t, height = 50, dur = 0.44) => { hops.push({ t, height, dur }); sfx('jump', t); sfx('step', t + dur, { gain: 1 }); return h; };
    // feel(t, 'happy' | 'thrilled' | 'smug' | 'think' | 'shock' | 'worried' | 'sad' | 'annoyed' | 'neutral')
    h.feel = (t, mood) => { if (!MOODS[mood]) throw new Error(`unknown mood "${mood}"`); keys.push({ ...MOODS[mood], t }); return h; };
    h.key = (t, k) => { keys.push({ ...keys[keys.length - 1], ...k, t }); return h; };
    h.jolt = (t) => { jolts.push(t); return h; };
    // nod(t, times) / shakeHead(t, times): a deliberate yes / no. (Listening nods while another voice talks are automatic.)
    h.nod = (t, n = 2) => { nods.push({ t, n }); return h; };
    h.shakeHead = (t, n = 2) => { noes.push({ t, n }); return h; };
    // look(t, [x, y]): the eyes turn toward a spot on the sheet (another character, the board); look(t, null) = straight ahead
    h.look = (t, target) => { gazes.push({ t, p: target }); return h; };
    h.show = (t) => { showAt = t; return h; };
    h.hide = (t) => { hideAt = t; return h; };
    h.prop = (side) => props[side];
    function sortAll() {
      for (const k in tracks) tracks[k].sort((a, b) => a.t - b.t);
      for (const k in shapes) shapes[k].sort((a, b) => a.t - b.t);
      keys.sort((a, b) => a.t - b.t);
      gazes.sort((a, b) => a.t - b.t);
      sorted = true;
    }

    // full pose at time t → joint positions in local units
    function solve(t) {
      if (!sorted) sortAll();
      const p = {};
      for (const k in tracks) p[k] = val(k, t);
      p.hop = 0; p.face = 0;
      for (const w of walks) {
        if (t <= w.t0 || t >= w.t1) continue;
        const u = (t - w.t0) / (w.t1 - w.t0), prog = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
        const ph = Math.PI * w.steps * prog, k = Math.min(1, Math.sin(Math.PI * u) * 2.6), d = w.dir;
        p.lL1 += k * d * 27 * Math.sin(ph); p.lL2 += -k * d * 44 * Math.max(0, Math.cos(ph));
        p.lR1 += -k * d * 27 * Math.sin(ph); p.lR2 += -k * d * 44 * Math.max(0, -Math.cos(ph));
        p.aR1 += k * d * 24 * Math.sin(ph); p.aL1 += k * d * 24 * Math.sin(ph);
        p.aR2 += k * 14; p.aL2 += k * 14;
        p.hop += -k * 7 * Math.abs(Math.cos(ph)); p.lean += k * d * 4; p.face = d;
      }
      let air = 0;
      for (const j of hops) {
        const u = (t - j.t) / j.dur;
        if (u > -0.25 && u <= 0) { const c = Math.sin(Math.PI * (u + 0.25) / 0.25); p.hop += 9 * c; p.lL2 -= 16 * c; p.lR2 -= 16 * c; p.lL1 += 8 * c; p.lR1 += 8 * c; }
        if (u > 0 && u < 1) { const a = Math.sin(Math.PI * u); p.hop -= j.height * a; air = Math.max(air, a); p.lL1 -= 10 * a; p.lR1 += 10 * a; p.lL2 += 22 * a; p.lR2 -= 22 * a; }
      }
      p.air = air;
      const tk = (talk(spk, t - 0.12) + talk(spk, t) + talk(spk, t + 0.12)) / 3;
      p.tk = tk;
      // idle life, so nobody stands frozen while someone else talks: breathing, a slow shift of weight, loose arms
      p.breath = Math.sin(t * 1.9 + ph);
      p.lean += 0.9 * Math.sin(t * 0.83 + ph) + 0.45 * Math.sin(t * 1.63 + 2 * ph);
      p.aL1 += 2.2 * Math.sin(t * 1.7 + 1 + ph) + 1.2 * p.breath; p.aR1 += 2.2 * Math.sin(t * 1.7 + ph) + 1.2 * p.breath;
      p.aL2 += 2.4 * Math.sin(t * 1.3 + ph); p.aR2 += 2.4 * Math.sin(t * 1.1 + 2 + ph);
      // small talking gestures
      p.aR2 += 7 * tk * Math.sin(t * 7.1); p.aL2 += 6 * tk * Math.sin(t * 6.3 + 1.3);
      const J = {};
      for (const [k, sg] of [['L', -1], ['R', 1]]) {
        const a1 = p[`a${k}1`] * RAD, a2 = a1 + p[`a${k}2`] * RAD;
        const sx = sg * R.sh[0], sy = R.sh[1];
        const ex = sx + sg * R.L1 * Math.sin(a1), ey = sy + R.L1 * Math.cos(a1);
        J[`a${k}`] = { s: [sx, sy], e: [ex, ey], h: [ex + sg * R.L2 * Math.sin(a2), ey + R.L2 * Math.cos(a2)], dir: [sg * Math.sin(a2), Math.cos(a2)] };
        if (!R.full) continue;
        const b1 = p[`l${k}1`] * RAD, b2 = b1 + p[`l${k}2`] * RAD;
        const hx = sg * R.hip[0], hy = R.hip[1];
        const kx = hx + R.T1 * Math.sin(b1), ky = hy + R.T1 * Math.cos(b1);
        J[`l${k}`] = { s: [hx, hy], e: [kx, ky], h: [kx + R.T2 * Math.sin(b2), ky + R.T2 * Math.cos(b2)] };
      }
      return { p, J };
    }
    // local point → sheet coordinates (for props that follow a hand, etc.)
    function toSheet(lx, ly, p) {
      const a = p.lean * RAD, X = lx, Y = R.full ? ly - R.feet : ly;
      return [p.x + p.s * (X * Math.cos(a) - Y * Math.sin(a)), p.y + p.hop * p.s + p.s * (X * Math.sin(a) + Y * Math.cos(a))];
    }
    h.handAt = (side, t) => { const { p, J } = solve(t); return toSheet(J[`a${side}`].h[0], J[`a${side}`].h[1], p); };
    h.headAt = (t) => toSheet(0, -110, solve(t).p);

    const f2 = (v) => v.toFixed(1);
    // is another voice speaking right now? (0..1, eased at both ends) → this actor listens: nods, looks interested
    const hearing = (t) => {
      let k = 0;
      for (const dt of [-0.2, 0, 0.2]) {
        const sg = TL.segments.find((q) => t + dt >= q.start - 0.05 && t + dt <= q.end + 0.05);
        if (sg && (sg.speaker || 'A') !== spk) k += 1 / 3;
      }
      return k;
    };
    const beat = (list, t, each) => {             // 0..1 pulses for nod()/shakeHead(): returns signed phase value
      let v = 0;
      for (const q of list) { const u = (t - q.t) / (each * q.n); if (u > 0 && u < 1) v += Math.sin(2 * Math.PI * q.n * u) * Math.sin(Math.PI * u); }
      return v;
    };
    dyn((t) => {
      const vis = Math.min(clamp01((t - showAt) / 0.16), clamp01((hideAt - t) / 0.16));
      root.style.display = vis <= 0 ? 'none' : '';
      if (vis <= 0) return;
      const { p, J } = solve(t);
      let bump = 0;
      for (const tj of jolts) { const dt = (t - tj) / 0.4; if (dt > 0 && dt < 1) bump = 0.08 * Math.sin(Math.PI * dt) * (1 - dt); }
      const sc = p.s * (1 + bump) * (0.7 + 0.3 * ease.back(vis));
      const oy = R.full ? -R.feet : 0;
      body.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y + p.hop * p.s - bump * 200)}) rotate(${f2(p.lean)}) scale(${sc.toFixed(4)} ${(sc * (1 + 0.007 * p.breath)).toFixed(4)}) translate(0 ${oy})`);
      body.setAttribute('opacity', Math.min(1, vis * 2));
      if (shadow) shadow.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y)}) scale(${(p.s * (1 - 0.35 * p.air)).toFixed(3)})`);
      for (const k of ['L', 'R']) {
        const a = J[`a${k}`];
        arms[k](`M ${f2(a.s[0])},${f2(a.s[1])} L ${f2(a.e[0])},${f2(a.e[1])} L ${f2(a.h[0] - a.dir[0] * 10)},${f2(a.h[1] - a.dir[1] * 10)}`);
        let shape = 'open';
        for (const q of shapes[k]) if (q.t <= t) shape = q.v;
        const hd = hands[k];
        hd.g.setAttribute('transform', `translate(${f2(a.h[0])} ${f2(a.h[1])})`);
        props[k].setAttribute('transform', `translate(${f2(a.h[0])} ${f2(a.h[1])})`);
        // finger / thumb: point = along the forearm, thumb = straight up
        let d = 'M 0,0 L 0,0';
        if (shape === 'point') d = `M 0,0 L ${f2(a.dir[0] * 40)},${f2(a.dir[1] * 40)}`;
        else if (shape === 'thumb') d = 'M 0,-4 L 3,-40';
        else if (shape === 'open') d = `M 0,0 L ${f2(-a.dir[1] * 22 * (k === 'R' ? -1 : 1) + a.dir[0] * 8)},${f2(a.dir[0] * 22 * (k === 'R' ? -1 : 1) + a.dir[1] * 8)}`;
        hd.ink.setAttribute('d', d); hd.skin.setAttribute('d', d);
        if (!R.full) continue;
        const l = J[`l${k}`];
        legs[k](`M ${f2(l.s[0])},${f2(l.s[1])} L ${f2(l.e[0])},${f2(l.e[1])} L ${f2(l.h[0])},${f2(l.h[1])}`);
        const f = p.face || (k === 'R' ? 0.82 : -0.82);
        shoes[k].setAttribute('transform', `translate(${f2(l.h[0])} ${f2(l.h[1] + 8)}) scale(${f} 1)`);
      }
      // face
      let ki = 0;
      while (ki < keys.length - 1 && keys[ki + 1].t <= t) ki++;
      const k1 = keys[ki], k0 = keys[Math.max(0, ki - 1)], u = ease.out(clamp01((t - k1.t) / 0.2));
      const e = {};
      for (const q of FACE) e[q] = lerp(k0[q] ?? FACE0[q], k1[q] ?? FACE0[q], u);
      const open = talk(spk, t);
      // blinks come at uneven intervals (two overlapping rhythms), never while the eyes are popped wide
      const tb = t + ph;
      const blink = e.wide < 0.6 && ((tb % 3.1) < 0.11 || (tb % 4.7) < 0.1 || ((tb + 0.26) % 4.7) < 0.09) ? 0.12 : 1;
      // where the eyes point: toward the last look() target, eased
      let gx = 0, gy = 0;
      if (gazes.length) {
        const aim = (g) => {
          if (!g || !g.p) return [0, 0];
          const [hx, hy] = toSheet(0, 0, p), dx = g.p[0] - hx, dy = g.p[1] - hy, d = Math.hypot(dx, dy) || 1;
          return [4.6 * dx / d, 3.4 * dy / d];
        };
        let gi = -1;
        while (gi < gazes.length - 1 && gazes[gi + 1].t <= t) gi++;
        const a = aim(gazes[gi - 1]), b = aim(gazes[gi]), w = gi < 0 ? 1 : ease.io(clamp01((t - gazes[gi].t) / 0.18));
        gx = lerp(a[0], b[0], w); gy = lerp(a[1], b[1], w);
      }
      const wideX = Math.max(0, e.wide - 1);
      for (const ey of eyes) {
        ey.pupil.setAttribute('cx', f2(ey.sx * A.eyeX + gx));
        ey.pupil.setAttribute('cy', f2(A.eyeY + gy + 1.5 * e.squint));
        ey.pupil.setAttribute('rx', (5.6 * e.pupil).toFixed(2));
        ey.pupil.setAttribute('ry', (6.8 * blink * (1 + 0.1 * e.wide) * (1 - 0.6 * e.squint) * e.pupil).toFixed(2));
        ey.ring.setAttribute('r', (13.5 * (1 + 0.24 * wideX)).toFixed(2));
        ey.ring.setAttribute('opacity', blink < 1 ? 0 : clamp01(e.wide));
        const lift = e.brow + ey.sx * 0.75 * e.skew;       // skew: one brow up, the other down
        const bx = ey.sx * A.eyeX, by = A.browY - 9 * lift - 3 * p.tk + 5 * e.squint - 3 * wideX;
        ey.brow.setAttribute('d', `M ${bx - ey.sx * 13},${f2(by + 3 - 5 * lift)} Q ${bx},${f2(by - 6 - 3 * lift)} ${bx + ey.sx * 13},${f2(by + 2)}`);
      }
      const m = mouthD(mouthY, Math.max(open, e.jaw * 1.45), e.smile, e.oh);
      mouth.setAttribute('d', m.d);
      mouth.setAttribute('fill', m.open ? '#3a1f1f' : 'none');
      // head: talking bob, a slow idle drift, listening nods while another voice speaks, and the explicit nod()/shakeHead()
      const hear = hearing(t) * (1 - clamp01(p.tk * 3));
      const lnod = hear * Math.pow(Math.max(0, Math.sin((t + ph) * 3.3)), 6);
      const nod = lnod + Math.max(0, beat(nods, t, 0.32));
      const no = beat(noes, t, 0.3);
      headG.setAttribute('transform', `rotate(${f2(e.tilt + 2.4 * Math.sin(t * 6.1 + ph) * p.tk + (p.face || 0) * 3 + 1.4 * Math.sin(t * 0.7 + ph) + 2.2 * nod + 7 * no)} 0 84) translate(${f2(5 * no)} ${f2(-2.5 * Math.max(open, e.jaw * 0.6) + 5 * nod)})`);
    });
    return h;
  }

  window.ACT = { actor, LOOKS, MOODS };
})();
