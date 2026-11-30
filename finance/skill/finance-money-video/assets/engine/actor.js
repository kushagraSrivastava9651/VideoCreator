// The channel's character: a soft cream figure with a round head, bean body and noodle limbs.
// Feet at (0,0), about 370 units tall at s = 1. Faces right by default.
//   const a = E.actor(x, y, {s, face:'left', pose:'stand', expr:'neutral'})
//   a.pose(t, 'drink', 0.35)  a.expr(t, 'tired')  a.walk(t0, t1, x1)  a.turn(t, 'left')
//   a.hold(t0, t1, g => E.glass(0, 0, {...}), {hand:'R', dx, dy, rot})
//   a.xray(t0, t1, {organs:['brain','stomach','kidneys']}) → organ handles (see organs.js)
// a is a node: a.show / a.hide / a.to / a.float all work.
(() => {
  const { mk, node, path, circle, ellipse, C, lerp, clamp01, ease, dyn, glow, halo, grad, into, hash } = E;

  // limb angles in degrees: 0 = straight down, 90 = toward +x, 180 = up. [upper, lower relative]
  const POSES = {
    stand:   { aL: [-9, 0], aR: [9, 0], lL: [-3, 0], lR: [3, 0] },
    relaxed: { aL: [-14, 8], aR: [14, -8], lL: [-5, 0], lR: [5, 0] },
    slump:   { aL: [-4, 0], aR: [4, 0], lL: [-2, 0], lR: [2, 0], dy: 8, head: 10, lean: 2 },
    point:   { aL: [-9, 0], aR: [92, -6], lL: [-3, 0], lR: [3, 0], head: -3 },
    pointUp: { aL: [-9, 0], aR: [158, 10], lL: [-3, 0], lR: [3, 0], head: -6 },
    wave:    { aL: [-9, 0], aR: [150, 30], lL: [-3, 0], lR: [3, 0] },
    cheer:   { aL: [-152, -10], aR: [152, 10], lL: [-8, 0], lR: [8, 0], head: -6 },
    stretch: { aL: [-172, 0], aR: [172, 0], lL: [-3, 0], lR: [3, 0], dy: -4, head: -10 },
    think:   { aL: [-12, 8], aR: [148, 122], lL: [-3, 0], lR: [3, 0], head: 6 },
    holdUp:  { aL: [-9, 0], aR: [15, -135], lL: [-3, 0], lR: [3, 0] },          // holds a glass at the chest
    offer:   { aL: [-9, 0], aR: [62, 30], lL: [-3, 0], lR: [3, 0] },            // holds a thing out in front
    drink:   { aL: [-9, 0], aR: [140, 130], lL: [-3, 0], lR: [3, 0], head: -12, tilt: -38 },
    facepalm:{ aL: [-9, 0], aR: [135, 150], lL: [-3, 0], lR: [3, 0], head: 14, dy: 3 },
    hands:   { aL: [-40, -100], aR: [40, 100], lL: [-3, 0], lR: [3, 0] },        // hands on hips
    sit:     { aL: [18, 32], aR: [24, 36], lL: [80, -80], lR: [74, -74], dy: 44 },
    sitHold: { aL: [18, 32], aR: [15, -135], lL: [80, -80], lR: [74, -74], dy: 44 },
    sitDrink:{ aL: [18, 32], aR: [140, 130], lL: [80, -80], lR: [74, -74], dy: 44, head: -12, tilt: -38 },
    sitSlump:{ aL: [10, 20], aR: [14, 24], lL: [80, -80], lR: [74, -74], dy: 50, head: 12, lean: 4 },
  };
  const SH = { L: [-44, -228], R: [44, -228] }, HIP = { L: [-21, -122], R: [21, -122] };
  const UA = 50, FA = 50, TH = 52, SN = 56;
  const rad = (a) => a * Math.PI / 180;
  const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
  const TORSO = 'M -50,-226 C -56,-266 56,-266 50,-226 L 47,-136 C 46,-104 -46,-104 -47,-136 Z';

  // ---------------------------------------------------------------- face
  // face(parent, R, o) — eyes / brows / mouth that switch by expression; also used by the sleeper in bed()
  function face(parent, R = 62, o = {}) {
    const fx = o.fx ?? 9, ey = -4;
    const g = mk('g', {}, parent);
    const part = () => mk('g', { style: 'display:none' }, g);
    const ex = [fx - 18, fx + 19];
    const P = {};
    // eyes: bigger dots with a white catch-light (the glint makes the face read as alive at phone size)
    P.dots = part(); const dotEls = ex.map((x) => ellipse(x, ey, 7.4, 8.6, { fill: C.ink, parent: P.dots }));
    const glints = ex.map((x) => circle(x + 2.6, ey - 3.2, 2.5, { fill: '#ffffff', parent: P.dots }));
    P.lids = part(); ex.forEach((x) => { path(`M ${x - 10},${ey - 1} L ${x + 10},${ey - 1}`, { stroke: C.ink, w: 4, parent: P.lids }); path(`M ${x - 6.5},${ey} A 6.5 6.5 0 0 0 ${x + 6.5},${ey} Z`, { fill: C.ink, parent: P.lids }); });
    P.closed = part(); ex.forEach((x) => path(`M ${x - 9},${ey} Q ${x},${ey + 6} ${x + 9},${ey}`, { stroke: C.ink, w: 4, parent: P.closed }));
    P.arcs = part(); ex.forEach((x) => path(`M ${x - 9},${ey + 3} Q ${x},${ey - 8} ${x + 9},${ey + 3}`, { stroke: C.ink, w: 4, parent: P.arcs }));
    P.wide = part(); ex.forEach((x) => { circle(x, ey - 2, 12.5, { fill: '#fff', stroke: C.ink, w: 3, parent: P.wide }); circle(x + 2, ey - 1, 5.5, { fill: C.ink, parent: P.wide }); circle(x + 3.8, ey - 3, 1.8, { fill: '#fff', parent: P.wide }); });
    // wide eyes with tiny pupils: real shock (thumbnails)
    P.wideSmall = part(); ex.forEach((x) => { circle(x, ey - 2, 13.5, { fill: '#fff', stroke: C.ink, w: 3.4, parent: P.wideSmall }); circle(x + 1, ey - 1, 3.4, { fill: C.ink, parent: P.wideSmall }); });
    P.bWorry = part(); path(`M ${ex[0] - 12},${ey - 17} L ${ex[0] + 6},${ey - 25} M ${ex[1] - 6},${ey - 25} L ${ex[1] + 12},${ey - 17}`, { stroke: C.ink, w: 4, parent: P.bWorry });
    P.bAngry = part(); path(`M ${ex[0] - 12},${ey - 26} L ${ex[0] + 7},${ey - 17} M ${ex[1] - 7},${ey - 17} L ${ex[1] + 12},${ey - 26}`, { stroke: C.ink, w: 4.5, parent: P.bAngry });
    P.bSoft = part(); path(`M ${ex[0] - 9},${ey - 20} Q ${ex[0]},${ey - 24} ${ex[0] + 9},${ey - 21} M ${ex[1] - 9},${ey - 21} Q ${ex[1]},${ey - 24} ${ex[1] + 9},${ey - 20}`, { stroke: C.ink, w: 3.2, o: 0.75, parent: P.bSoft });
    P.blush = part(); ex.forEach((x, i) => ellipse(x + (i ? 7 : -7), ey + 15, 10, 5.5, { fill: '#FF8FA3', o: 0.42, parent: P.blush }));
    P.bUp = part(); path(`M ${ex[0] - 9},${ey - 25} Q ${ex[0]},${ey - 31} ${ex[0] + 9},${ey - 25} M ${ex[1] - 9},${ey - 25} Q ${ex[1]},${ey - 31} ${ex[1] + 9},${ey - 25}`, { stroke: C.ink, w: 3.5, parent: P.bUp });
    const my = 24;
    P.mFlat = part(); path(`M ${fx - 8},${my} L ${fx + 8},${my}`, { stroke: C.ink, w: 4, parent: P.mFlat });
    P.mSmile = part(); path(`M ${fx - 14},${my - 4} Q ${fx},${my + 10} ${fx + 14},${my - 4}`, { stroke: C.ink, w: 4, parent: P.mSmile });
    P.mGrin = part(); path(`M ${fx - 16},${my - 5} Q ${fx},${my + 18} ${fx + 16},${my - 5} Z`, { fill: C.ink, parent: P.mGrin }); ellipse(fx, my + 4.5, 7.5, 3.6, { fill: '#F07A8C', parent: P.mGrin });
    P.mSmirk = part(); path(`M ${fx - 12},${my + 1} Q ${fx + 3},${my + 6} ${fx + 15},${my - 6}`, { stroke: C.ink, w: 4, parent: P.mSmirk });
    P.mFrown = part(); path(`M ${fx - 11},${my + 4} Q ${fx},${my - 5} ${fx + 11},${my + 4}`, { stroke: C.ink, w: 4, parent: P.mFrown });
    P.mO = part(); ellipse(fx, my + 2, 7, 9, { fill: C.ink, parent: P.mO });
    P.mWavy = part(); path(`M ${fx - 14},${my} q 4.7,-5 9.3,0 t 9.3,0 t 9.3,0`, { stroke: C.ink, w: 3.5, parent: P.mWavy });
    P.mYawn = part(); ellipse(fx, my + 6, 11, 15, { fill: C.ink, parent: P.mYawn });
    P.sweat = part(); path(`M ${R * 0.78},${-R * 0.62} q -9,14 0,19 q 9,-5 0,-19 Z`, { fill: C.blueL, parent: P.sweat });
    const EX = {
      neutral: ['dots', 'mFlat', 'bSoft'], smile: ['dots', 'mSmile', 'bSoft', 'blush'], happy: ['arcs', 'mGrin', 'bSoft', 'blush'],
      content: ['arcs', 'mSmile', 'bSoft', 'blush'], tired: ['lids', 'mFrown'], sleep: ['closed', 'mFlat'], yawn: ['closed', 'mYawn', 'bWorry'],
      shock: ['wide', 'mO', 'bUp'], worried: ['dots', 'mWavy', 'bWorry', 'sweat'], sad: ['dots', 'mFrown', 'bWorry'],
      determined: ['dots', 'mFlat', 'bAngry'], sip: ['closed'], surprised: ['dots', 'mO', 'bUp'], dizzy: ['lids', 'mWavy', 'bWorry'],
      proud: ['arcs', 'mSmile', 'bUp', 'blush'],
      aghast: ['wideSmall', 'mYawn', 'bWorry'], smug: ['lids', 'mSmirk', 'bSoft'], excited: ['wide', 'mGrin', 'bUp', 'blush'], angry: ['dots', 'mFrown', 'bAngry'],
    };
    const keys = [{ t: -1, e: o.expr || 'neutral' }];
    let shown = null;
    const blinkSeed = o.seed ?? 3;
    dyn((t) => {
      let ki = 0;
      for (let i = 0; i < keys.length; i++) if (t >= keys[i].t - 0.08) ki = i;
      const e = keys[ki].e, pe = ki > 0 ? keys[ki - 1].e : e;
      const xu = ki > 0 ? clamp01((t - (keys[ki].t - 0.08)) / 0.22) : 1;   // 0.22 s cross-fade between expressions
      // squash the face shut 0.06 s either side of a change, so the new expression "blinks in"
      let sq = 1;
      for (let i = 1; i < keys.length; i++) {
        const d = Math.abs(t - keys[i].t);
        if (d < 0.12 && keys[i].e !== keys[i - 1].e) sq = Math.min(sq, 0.8 + 0.2 * (d / 0.12));
      }
      g.setAttribute('transform', sq < 1 ? `translate(0 ${(ey * (1 - sq)).toFixed(2)}) scale(1 ${sq.toFixed(3)})` : '');
      if (!EX[e]) throw new Error(`unknown expression "${e}" — use one of ${Object.keys(EX).join(', ')}`);
      if (!EX[pe]) throw new Error(`unknown expression "${pe}"`);
      // old parts fade out while the new ones fade in; parts both share stay put
      for (const k in P) {
        const inN = EX[e].includes(k), inO = EX[pe].includes(k);
        const op = inN && inO ? 1 : inN ? xu : inO ? 1 - xu : 0;
        P[k].style.display = op > 0.002 ? '' : 'none';
        P[k].setAttribute('opacity', op >= 0.998 ? '1' : op.toFixed(3));
      }
      // blink every ~3 s while the eyes are open dots
      const cyc = 3.1 + hash(blinkSeed) * 1.2, ph = (t + hash(blinkSeed + 1) * 3) % cyc;
      const k = ph < 0.13 ? Math.abs(ph - 0.065) / 0.065 : 1;
      dotEls.forEach((d) => d.setAttribute('ry', (8.6 * Math.max(0.12, k)).toFixed(2)));
      glints.forEach((gl) => gl.setAttribute('opacity', k > 0.6 ? '1' : '0'));
    });
    return { g, set(t, e) { keys.push({ t, e }); keys.sort((a, b) => a.t - b.t); }, list: Object.keys(EX) };
  }

  // ---------------------------------------------------------------- actor
  function actor(x, y, o = {}) {
    const body = { skin: o.color || C.cream, shade: o.shade || C.creamD };
    const poseKeys = [{ t: -1, name: o.pose || 'stand', dur: 0 }];
    const walks = [], turns = [{ t: -1, d: o.face === 'left' ? -1 : 1 }], holds = [], xrays = [];
    let parts;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, (g) => {
      const flipG = mk('g', {}, g);
      const fill = grad(body.skin, body.shade, 0);
      const limb = (w) => ({ cream: mk('path', { fill: 'none', stroke: body.skin, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, flipG) });
      const legL = limb(25), legR = limb(25);
      const torsoG = mk('g', {}, flipG);
      const torso = path(TORSO, { fill, parent: torsoG });
      const organsG = mk('g', { style: 'display:none' }, flipG);
      const armL = limb(21), armR = limb(21);
      const headG = mk('g', {}, flipG);
      const head = circle(0, -300, 62, { fill: grad(body.skin, body.shade, 20), parent: headG });
      const faceG = mk('g', { transform: 'translate(0 -300)' }, headG);
      const f = face(faceG, 62, { expr: o.expr, seed: o.seed ?? Math.round(x) });
      // a cap on the head (who the character is: a company or a firm). o.cap = { label, color, ink, dot, brim }
      let capLabel = null;
      if (o.cap) {
        const cp = o.cap, capG = mk('g', cp.lift ? { transform: `translate(0 ${-cp.lift})` } : {}, headG);   // lift: raise the cap so eyes + brows show (close-ups)
        path('M -67,-306 C -66,-384 66,-384 67,-306 Q 0,-318 -67,-306 Z', { fill: cp.color || '#2b2b33', stroke: cp.edge || null, w: cp.edge ? 3 : 0, parent: capG });
        path('M 40,-309 C 82,-318 118,-312 126,-300 C 100,-292 66,-296 40,-300 Z', { fill: cp.brim || cp.color || '#2b2b33', stroke: cp.edge || null, w: cp.edge ? 3 : 0, parent: capG });
        path('M -67,-306 Q 0,-318 67,-306', { stroke: 'rgba(0,0,0,0.25)', w: 3, parent: capG });
        circle(0, -373, 6, { fill: cp.brim || cp.color || '#2b2b33', parent: capG });
        capLabel = mk('g', {}, capG);
        if (cp.label) mk('text', { x: cp.dot ? -6 : 0, y: -334, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': cp.font || 'Inter, Arial, sans-serif', 'font-weight': 800, 'font-size': cp.size || 25, fill: cp.ink || '#ffffff', 'letter-spacing': cp.ls ?? 0.5 }, capLabel).textContent = cp.label;
        if (cp.dot) circle(cp.dotX ?? 50, -342, 5.5, { fill: cp.dot, parent: capLabel });
      }
      const holdG = mk('g', {}, flipG);                 // held props sit in front of the face (drinking)
      const hands = { L: circle(0, 0, 13, { fill: body.skin, parent: flipG }), R: circle(0, 0, 13, { fill: body.skin, parent: flipG }) };
      // x-ray outline (same silhouette, glowing) drawn over everything, shown only in x-ray mode
      const xr = mk('g', { style: 'display:none', filter: halo('#5fc8ff', 6, 1) }, flipG);
      const xs = { stroke: '#9fdcff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const xTorso = mk('path', { d: TORSO, ...xs, fill: 'rgba(40,110,160,0.10)' }, xr);
      const xHead = mk('circle', { cx: 0, cy: -300, r: 62, ...xs, fill: 'rgba(40,110,160,0.10)' }, xr);
      const xLimbs = ['legL', 'legR', 'armL', 'armR'].reduce((m, k) => (m[k] = mk('path', { ...xs, 'stroke-width': 2.5 }, xr), m), {});
      parts = { flipG, legL, legR, armL, armR, torso, torsoG, head, headG, hands, holdG, f, organsG, xr, xTorso, xHead, xLimbs, capLabel };
    });

    // pose blending: each new pose starts from the body's state at that moment (so a pose that interrupts an
    // unfinished blend never snaps), lasts at least 0.3 s, and settles with a soft ease-out.
    const asState = (P) => ({ aL: P.aL || [0, 0], aR: P.aR || [0, 0], lL: P.lL || [0, 0], lR: P.lR || [0, 0], dy: P.dy || 0, head: P.head || 0, lean: P.lean || 0, tilt: P.tilt || 0 });
    const blend = (a, b, u) => {
      const r = {};
      for (const k in b) r[k] = Array.isArray(b[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)] : lerp(a[k], b[k], u);
      return r;
    };
    const stateAt = (i, t) => {
      const cur = asState(POSES[poseKeys[i].name]);
      if (i === 0 || !poseKeys[i].dur) return cur;
      const dur = Math.max(0.4, poseKeys[i].dur);
      const u = clamp01((t - poseKeys[i].t) / dur);
      if (u >= 1) return cur;
      const from = stateAt(i - 1, poseKeys[i].t);
      return blend(from, cur, ease.io(u) * 0.85 + ease.out(u) * 0.15);
    };
    const poseAt = (t) => {
      let i = 0;
      for (let k = 0; k < poseKeys.length; k++) if (t >= poseKeys[k].t) i = k;
      return stateAt(i, t);
    };
    const fk = (base, a, l1, l2, dy) => {
      const [sx, sy] = [base[0], base[1] + dy];
      const d1 = dir(a[0]), mid = [sx + d1[0] * l1, sy + d1[1] * l1];
      const d2 = dir(a[0] + a[1]), end = [mid[0] + d2[0] * l2, mid[1] + d2[1] * l2];
      return { d: `M ${sx.toFixed(1)},${sy.toFixed(1)} L ${mid[0].toFixed(1)},${mid[1].toFixed(1)} L ${end[0].toFixed(1)},${end[1].toFixed(1)}`, end, ang: a[0] + a[1] };
    };

    dyn((t) => {
      if (!parts) return;
      const p = poseAt(t);
      // walking overrides the legs and arms with a gait cycle
      const w = walks.find((k) => t >= k.t0 && t <= k.t1);
      let bob = 0;
      if (w) {
        const ph = ((t - w.t0) / (w.t1 - w.t0)) * w.steps * Math.PI;
        const s = Math.sin(ph);
        p.lL = [26 * s, s > 0 ? -18 * s : 0]; p.lR = [-26 * s, s < 0 ? 18 * s : 0];
        if (!holds.some((h) => t >= h.t0 && t < h.t1)) { p.aL = [-9 - 18 * s, 6]; p.aR = [9 + 18 * s, -6]; } else p.aL = [-9 - 18 * s, 6];
        bob = -5 * Math.abs(Math.cos(ph));
        // the legs fold a little in a stride, so lift the body to keep the feet on the floor
        p.dy += bob + 4 * (1 - Math.cos(rad(26 * s)));
      }
      let d = turns[0].d;
      for (const k of turns) if (t >= k.t) d = k.d;
      const breathe = 1 + 0.012 * Math.sin(t * 2.2 + x);
      parts.flipG.setAttribute('transform', `rotate(${(p.lean * d).toFixed(2)}) scale(${d} 1)`);
      if (parts.capLabel) parts.capLabel.setAttribute('transform', `scale(${d} 1)`);   // the cap's label always reads left to right
      parts.torsoG.setAttribute('transform', `translate(0 ${p.dy.toFixed(2)}) translate(0 -110) scale(1 ${breathe.toFixed(4)}) translate(0 110)`);
      parts.organsG.setAttribute('transform', `translate(0 ${p.dy.toFixed(2)})`);
      parts.xTorso.setAttribute('transform', `translate(0 ${p.dy.toFixed(2)})`);
      const hy = p.dy + (breathe - 1) * -110;
      const idleHead = 1.6 * Math.sin(t * 1.25 + x * 0.013) + 0.7 * Math.sin(t * 2.9 + x * 0.007);
      const ht = `translate(0 ${hy.toFixed(2)}) rotate(${(p.head + idleHead).toFixed(2)} 0 -250)`;
      parts.headG.setAttribute('transform', ht);
      parts.xHead.setAttribute('transform', ht);
      const L = { legL: fk(HIP.L, p.lL, TH, SN, p.dy), legR: fk(HIP.R, p.lR, TH, SN, p.dy), armL: fk(SH.L, p.aL, UA, FA, p.dy), armR: fk(SH.R, p.aR, UA, FA, p.dy) };
      for (const k in L) { parts[k].cream.setAttribute('d', L[k].d); parts.xLimbs[k].setAttribute('d', L[k].d); }
      for (const s of ['L', 'R']) { const e = L['arm' + s].end; parts.hands[s].setAttribute('cx', e[0].toFixed(1)); parts.hands[s].setAttribute('cy', e[1].toFixed(1)); }
      // held props follow the hand
      for (const h of holds) {
        const on = t >= h.t0 && t < h.t1;
        h.g.style.display = on ? '' : 'none';
        if (on) { const e = L['arm' + h.hand].end; h.g.setAttribute('transform', `translate(${(e[0] + h.dx).toFixed(1)} ${(e[1] + h.dy).toFixed(1)}) rotate(${(h.rot + (h.hand === 'R' ? p.tilt : 0)).toFixed(1)})`); }
      }
      // x-ray: cream body fades to a glowing outline with the organs inside
      let xa = 0;
      for (const k of xrays) if (t >= k.t0 - 0.35 && t <= k.t1 + 0.35) xa = Math.max(xa, Math.min(clamp01((t - k.t0 + 0.35) / 0.35), clamp01((k.t1 + 0.35 - t) / 0.35)));
      const ca = (1 - 0.92 * xa).toFixed(3);
      for (const el of [parts.torso, parts.head, parts.hands.L, parts.hands.R, parts.legL.cream, parts.legR.cream, parts.armL.cream, parts.armR.cream]) el.setAttribute('opacity', ca);
      parts.f.g.setAttribute('opacity', (1 - xa * 0.85).toFixed(3));
      parts.xr.style.display = xa > 0 ? '' : 'none'; parts.xr.setAttribute('opacity', xa.toFixed(3));
      parts.organsG.style.display = xa > 0 ? '' : 'none'; parts.organsG.setAttribute('opacity', xa.toFixed(3));
    });

    n.pose = (t, name, dur = 0.3) => { if (!POSES[name]) throw new Error(`unknown pose "${name}" — use one of ${Object.keys(POSES).join(', ')}`); poseKeys.push({ t, name, dur }); poseKeys.sort((a, b) => a.t - b.t); return n; };
    n.expr = (t, e) => { parts.f.set(t, e); return n; };
    n.turn = (t, side) => { turns.push({ t, d: side === 'left' ? -1 : 1 }); turns.sort((a, b) => a.t - b.t); return n; };
    // walk to x1 between t0 and t1 (adds footstep sounds)
    n.walk = (t0, t1, x1, o2 = {}) => {
      const x0 = n.value(t0).x, dist = Math.abs(x1 - x0) / (n.base.s || 1);
      const steps = Math.max(2, Math.round(dist / 70));
      walks.push({ t0, t1, steps });
      n.to(t0, { x: x1 }, t1 - t0, 'lin');
      if (o2.sound !== false) for (let i = 0; i < steps; i++) E.sfx('step', t0 + (i + 0.5) * (t1 - t0) / steps, { gain: 0.8 });
      return n;
    };
    n.hold = (t0, t1, draw, o2 = {}) => {
      const g = mk('g', { style: 'display:none' }, parts.holdG);
      into(g, () => draw(g));
      holds.push({ t0, t1: t1 ?? 1e9, g, hand: o2.hand || 'R', dx: o2.dx ?? 0, dy: o2.dy ?? 0, rot: o2.rot ?? 0 });
      return n;
    };
    // x-ray view: the organs inside the body, in this actor's own coordinates.
    // Returns handles {brain, heart, lungs, stomach, kidneys:[L,R], intestines, bladder, gut: esophagus path d}
    n.xray = (t0, t1, o2 = {}) => {
      xrays.push({ t0, t1 });
      if (!n._organs) into(parts.organsG, () => { n._organs = E.bodyOrgans(o2.organs); });
      return n._organs;
    };
    n.parts = () => parts;
    // world position of a point given in this actor's local coordinates, at time t
    n.local = (t, lx, ly) => { const v = n.value(t); return [v.x + lx * v.s, v.y + ly * v.s]; };
    n.headAt = (t) => n.local(t, 0, -300 + poseAt(t).dy);
    n.mouthAt = (t) => { let d = turns[0].d; for (const k of turns) if (t >= k.t) d = k.d; return n.local(t, 12 * d, -276 + poseAt(t).dy); };
    return n;
  }

  E.actor = actor;
  E.face = face;
  E.POSES = POSES;
})();
