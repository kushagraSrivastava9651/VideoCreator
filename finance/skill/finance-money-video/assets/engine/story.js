// Story kit — the "Discipline" pattern (Day One Films short the user picked as the reference, 26 Nov 2026):
// one character on a journey against a money trap personified as a SHADOW (black silhouette, red rim glow, red slit
// eyes) whose words are red; a running DAY / MONTH tag top-left; quiet sentence-case narrator lines; a glowing red
// digital readout as the recurring home-set object (the reference's 5:00 alarm clock → our money readout); an
// overhead spotlight cone for the low point; red words that shatter when hit back; a dawn hill for the win; and an
// end title card (white title, red wavy underline, one white line, one red line).
// Grammar only — never the reference's characters, scenes or story. Every helper returns a node.
(() => {
  const { mk, node, path, circle, ellipse, rect, rrect, text, C, lerp, clamp01, ease, dyn, grad, sfx, drawOn } = E;
  const RED = '#FF3B3B', REDG = '#FF2A2A', WHITE = '#F2F2F2';
  let sid = 0;
  // approximate advance widths (em) for Inter / Kalam, enough to lay out letters one by one and auto-fit lines
  const emW = (ch) => (' '.includes(ch) ? 0.28 : 'iljI.,:;\'!|'.includes(ch) ? 0.27 : 'ftr'.includes(ch) ? 0.36 : 'mwMW'.includes(ch) ? 0.86
    : /[A-Z₹0-9]/.test(ch) ? 0.66 : 0.56);
  const fit = (str, size, max = 930) => Math.min(size, Math.floor(max / Math.max(1, 1.12 * [...str].reduce((a, c) => a + emW(c), 0))));

  // shadow(x, y, {s, pose:'stand'|'reach'|'wide', eyes:'slit'|'grin'|'closed', glow, chest}) (floor): the money trap as a
  // figure — EMI, commission, impulse spending, inflation. ≈ 400 tall at s = 1 (same scale as actor()). .eyes(t, kind)
  function shadow(x, y, o = {}) {
    const glow = o.glow || REDG;
    const states = [];
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      const body = { fill: '#040405', glow, gs: 14 };
      const pose = o.pose || 'stand';
      // arms first, behind the body
      if (pose === 'reach') path('M 30,-250 C 90,-250 140,-262 190,-268', { stroke: '#040405', w: 42, cap: 'round', glow, gs: 14 });
      else if (pose === 'wide') { path('M 40,-250 C 110,-262 170,-270 220,-262', { stroke: '#040405', w: 44, cap: 'round', glow, gs: 14 }); path('M -40,-250 C -110,-262 -170,-270 -220,-262', { stroke: '#040405', w: 44, cap: 'round', glow, gs: 14 }); }
      else { path('M 52,-250 C 70,-200 74,-160 70,-120', { stroke: '#040405', w: 40, cap: 'round', glow, gs: 14 }); path('M -52,-250 C -70,-200 -74,-160 -70,-120', { stroke: '#040405', w: 40, cap: 'round', glow, gs: 14 }); }
      path('M -34,-150 L -36,-4 M 34,-150 L 36,-4', { stroke: '#040405', w: 40, cap: 'round', glow, gs: 14 });
      path('M -62,-120 C -66,-200 -60,-262 0,-268 C 60,-262 66,-200 62,-120 C 40,-100 -40,-100 -62,-120 Z', body);
      circle(0, -330, 78, body);
      if (o.chest) node(0, -190, {}, () => o.chest());              // what the trap is: a drawn badge on its chest (battery, %, ₹)
      const eye = (kind) => {
        const g = mk('g', {}, E.here());
        E.into(g, () => {
          const st = { stroke: RED, w: 7, cap: 'round', glow: RED, gs: 8 };
          if (kind === 'closed') { path('M -40,-338 Q -26,-330 -12,-338', st); path('M 12,-338 Q 26,-330 40,-338', st); }
          else { path('M -42,-344 Q -27,-336 -12,-340', st); path('M 12,-340 Q 27,-336 42,-344', st); }
          if (kind === 'grin') path('M -30,-300 Q 0,-280 30,-300', st);
        });
        g.style.display = 'none';
        return g;
      };
      for (const k of ['slit', 'grin', 'closed']) states.push({ k, g: eye(k) });
    });
    const keys = [{ t: -1, k: o.eyes || 'slit' }];
    dyn((t) => { let k = keys[0].k; for (const e of keys) if (t >= e.t) k = e.k; for (const s of states) { const d = s.k === k ? '' : 'none'; if (s.g.style.display !== d) s.g.style.display = d; } });
    n.eyes = (t, kind) => { keys.push({ t, k: kind }); keys.sort((a, b) => a.t - b.t); return n; };
    return n;
  }

  // led(x, y, str, {s, color, w}) (centre): the glowing digital readout (alarm-clock look) — money on a display.
  // Digits 0-9, '-', '+', ':', ',', '.', ' ' are 7-segment; anything else ('₹', 'L', '%') is drawn as text.
  // .set(t, str) switches the readout on a spoken word (exact figures only, never in-between values).
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
  const CW = 56, CH = 100, TH = 11, GAP = 14;
  const adv = (ch) => (SEG[ch] != null ? CW + GAP : ch === ' ' ? CW * 0.6 : ch === '+' ? CW + GAP : (ch === ':' || ch === ',' || ch === '.') ? 26 : CW + GAP);
  const widthOf = (s) => [...s].reduce((a, ch) => a + adv(ch), 0) - GAP;
  function drawStr(str, col) {
    let x = -widthOf(str) / 2;
    const st = { fill: col, glow: col, gs: 6 };
    for (const ch of str) {
      const y0 = -CH / 2;
      if (SEG[ch] != null) {
        const s = SEG[ch];
        if (s.includes('a')) rrect(x + 6, y0, CW - 12, TH, 4, st);
        if (s.includes('b')) rrect(x + CW - TH, y0 + 6, TH, CH / 2 - 9, 4, st);
        if (s.includes('c')) rrect(x + CW - TH, y0 + CH / 2 + 3, TH, CH / 2 - 9, 4, st);
        if (s.includes('d')) rrect(x + 6, y0 + CH - TH, CW - 12, TH, 4, st);
        if (s.includes('e')) rrect(x, y0 + CH / 2 + 3, TH, CH / 2 - 9, 4, st);
        if (s.includes('f')) rrect(x, y0 + 6, TH, CH / 2 - 9, 4, st);
        if (s.includes('g')) rrect(x + 6, y0 + CH / 2 - TH / 2, CW - 12, TH, 4, st);
      } else if (ch === '+') { rrect(x + 6, -TH / 2, CW - 12, TH, 4, st); rrect(x + CW / 2 - TH / 2, -CH / 2 + 22, TH, CH - 44, 4, st); }
      else if (ch === ':') { rrect(x + 7, -26, 12, 12, 3, st); rrect(x + 7, 14, 12, 12, 3, st); }
      else if (ch === '.') rrect(x + 7, CH / 2 - 12, 12, 12, 3, st);
      else if (ch === ',') path(`M ${x + 14},${CH / 2 - 12} L ${x + 8},${CH / 2 + 6}`, { stroke: col, w: 10, cap: 'round', glow: col, gs: 6 });
      else if (ch !== ' ') text(ch, x + CW / 2, 4, { size: CH * 0.95, color: col, weight: 800, glow: col, gs: 6 });
      x += adv(ch);
    }
  }
  function led(x, y, str, o = {}) {
    const col = o.color || RED;
    const states = [{ t: -1, s: str, col }];
    let holder;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      const w = o.w || widthOf(str) + 70;
      rrect(-w / 2, -CH / 2 - 26, w, CH + 52, 26, { fill: '#121216', stroke: '#8a8a94', w: 5 });
      holder = mk('g', {}, E.here());
    });
    const groups = new Map();
    const groupFor = (s, c) => {
      const key = s + '|' + c;
      if (!groups.has(key)) { const g = mk('g', {}, holder); E.into(g, () => drawStr(s, c)); g.style.display = 'none'; groups.set(key, g); }
      return groups.get(key);
    };
    groupFor(str, col);
    dyn((t) => {
      let cur = states[0]; for (const e of states) if (t >= e.t) cur = e;
      const on = groupFor(cur.s, cur.col);
      for (const g of groups.values()) { const d = g === on ? '' : 'none'; if (g.style.display !== d) g.style.display = d; }
    });
    n.set = (t, s, c) => { states.push({ t, s, col: c || col }); states.sort((a, b) => a.t - b.t); groupFor(s, c || col); return n; };
    return n;
  }

  // line(str, t0, t1, {voice:'narrator'|'shadow', y, size}) (HUD): the quiet sentence-case line at the top —
  // white for the narrator, red for the shadow's voice. Fades in and out; never typed on.
  function line(str, t0, t1, o = {}) {
    const red = o.voice === 'shadow';
    return E.onHud(() => {
      const n = text(str, o.x ?? E.W / 2, o.y ?? 470, { size: fit(str, o.size || (red ? 64 : 52), o.y > 870 ? 820 : 930), color: o.color || (red ? RED : WHITE), weight: o.weight ?? (red ? 700 : 600), glow: red ? RED : null, gs: 4 });
      n.show(t0, 'fade', 0.35);
      if (t1 != null) n.hide(t1, 'fade', 0.35);
      return n;
    });
  }

  // tag(str, t0, t1) (HUD, top-left): the running time tag — "DAY 1", "MONTH 6", "YEAR 3", "SALARY DAY".
  function tag(str, t0, t1, o = {}) {
    return E.onHud(() => {
      const n = text(str, o.x ?? 70, o.y ?? 330, { size: o.size || 42, color: o.color || '#E8E8EE', weight: 800, anchor: 'start', ls: 1 });
      n.show(t0, o.how || 'cut', 0.2);
      if (t1 != null) n.hide(t1, 'cut');
      return n;
    });
  }

  // cone(x, yFloor, t0, t1, {top, w0, w1, color}) : an overhead spotlight cone with drifting dust — the low point.
  function cone(x, yFloor, t0, t1, o = {}) {
    const top = o.top ?? 180, w0 = o.w0 ?? 140, w1 = o.w1 ?? 560, col = o.color || '#FFFFFF';
    const n = node(0, 0, {}, () => {
      const id = 'cone' + sid++;
      const g = mk('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, E.defs);
      mk('stop', { offset: 0, 'stop-color': col, 'stop-opacity': 0.03 }, g); mk('stop', { offset: 1, 'stop-color': col, 'stop-opacity': 0.17 }, g);
      path(`M ${x - w0 / 2},${top} L ${x + w0 / 2},${top} L ${x + w1 / 2},${yFloor} L ${x - w1 / 2},${yFloor} Z`, { fill: `url(#${id})` });
      ellipse(x, yFloor, w1 / 2, 34, { fill: col, o: 0.12 });
      for (let i = 0; i < 34; i++) {
        const u = (i * 0.618) % 1, v = (i * 0.377 + 0.1) % 1, py = top + v * (yFloor - top), half = (w0 + (w1 - w0) * v) / 2;
        const sp = node(x + (u * 2 - 1) * half * 0.9, py, {}, () => circle(0, 0, 2 + (i % 3), { fill: col, o: 0.55 }));
        sp.mod((t) => ({ dy: 14 * Math.sin(t * 0.7 + i), dx: 8 * Math.cos(t * 0.5 + i * 2) }));
      }
    });
    n.show(t0, 'fade', 0.6); if (t1 != null) n.hide(t1, 'fade', 0.4);
    return n;
  }

  // shatter(str, x, y, t0, tHit, {color, size}) : red words that sit there, then burst apart letter by letter when the
  // character hits back (a punch, a smart move). Adds a hit.
  function shatter(str, x, y, t0, tHit, o = {}) {
    const size = o.size || 64, col = o.color || RED;
    const chars = [...str], ws = chars.map((ch) => emW(ch) * size), total = ws.reduce((a, b) => a + b, 0);
    let cx = x - total / 2;
    return E.onHud(() => chars.map((ch, i) => {
      const px = cx + ws[i] / 2; cx += ws[i];
      if (ch === ' ') return null;
      const n = node(px, y, {}, () => text(ch, 0, 0, { size, color: col, weight: 700, glow: col, gs: 4 })).show(t0, 'fade', 0.3);
      const a = ((i * 137.5) % 360) * Math.PI / 180, d = 160 + (i % 4) * 70;
      n.to(tHit, { x: px + Math.cos(a) * d, y: y + Math.sin(a) * d - 80, r: (i % 2 ? 1 : -1) * (90 + i * 20), o: 0 }, 0.8, 'out');
      return n;
    }));
  }

  // cracks(x, y, r, t) : glass cracking from a point (a mirror, a phone screen, a piggy bank) — drawn on at t
  function cracks(x, y, r, t, o = {}) {
    const n = node(x, y, {}, () => {
      for (let k = 0; k < 7; k++) {
        const a0 = (k / 7) * Math.PI * 2 + 0.3; let px = 0, py = 0, d = `M 0,0`;
        for (let j = 1; j <= 4; j++) { const rr = (r * j) / 4, a = a0 + (j % 2 ? 0.18 : -0.14); px = rr * Math.cos(a); py = rr * Math.sin(a); d += ` L ${px.toFixed(1)},${py.toFixed(1)}`; }
        drawOn(path(d, { stroke: o.color || '#E8E8EE', w: 3, cap: 'round' }), t + k * 0.02, 0.25);
      }
    });
    sfx('zap', t, { gain: 0.4 });
    return n;
  }

  // dawn(t0, t1, {hillX}) : the win — an orange dawn sky, low hills, a black hill the character stands on (top at y 1160)
  function dawn(t0, t1, o = {}) {
    const hx = o.hillX ?? 380;
    const n = node(0, 0, {}, () => {
      rect(0, 0, E.W, E.H, { fill: grad('#120c10', '#8a4a22', 90) });
      circle(E.W * 0.62, 1240, 260, { fill: '#FFB870', o: 0.18, glow: '#FFB870', gs: 30 });
      path(`M 0,1240 C 200,1180 360,1220 540,1190 C 720,1160 880,1210 ${E.W},1180 L ${E.W},${E.H} L 0,${E.H} Z`, { fill: '#3a2420' });
      path(`M 0,1330 C 240,1290 420,1310 640,1290 C 820,1276 960,1300 ${E.W},1290 L ${E.W},${E.H} L 0,${E.H} Z`, { fill: '#24161a' });
      path(`M ${hx - 520},${E.H} C ${hx - 300},1250 ${hx - 120},1160 ${hx},1160 C ${hx + 120},1160 ${hx + 300},1250 ${hx + 560},${E.H} Z`, { fill: '#08080a', stroke: '#C8763A', w: 3 });
    });
    n.show(t0, 'fade', 0.6); if (t1 != null) n.hide(t1, 'fade', 0.4);
    return n;
  }

  // endTitle(title, l1, l2, t0, t1) (HUD): the closing card on black — white title, red wavy underline drawn on,
  // one white line, one red line ("Day one, or one day. / You decide." shape). The subscribe card follows it.
  function endTitle(title, l1, l2, t0, t1, o = {}) {
    return E.onHud(() => {
      const y = o.y ?? 790;
      const n = node(0, 0, {}, () => {
        rect(0, 0, E.W, E.H, { fill: '#0a0a0c' });
        text(title, E.W / 2, y, { size: fit(title, o.size || 150, 800), color: WHITE, weight: 900 });
        const half = Math.min(440, title.length * 40);
        let d = `M ${E.W / 2 - half},${y + 92}`;
        for (let i = 1; i <= 16; i++) d += ` Q ${E.W / 2 - half + (i - 0.5) * (2 * half / 16)},${y + 92 + (i % 2 ? -10 : 10)} ${E.W / 2 - half + i * (2 * half / 16)},${y + 92}`;
        drawOn(path(d, { stroke: RED, w: 9, cap: 'round' }), t0 + 0.3, 0.5);
        if (l1) text(l1, E.W / 2, y + 190, { size: fit(l1, 50, 800), color: WHITE, weight: 600 });
        if (l2) text(l2, E.W / 2, y + 268, { size: fit(l2, 60, 800), color: RED, weight: 800 });
      });
      n.show(t0, 'fade', 0.4); if (t1 != null) n.hide(t1, 'fade', 0.4);
      return n;
    });
  }

  Object.assign(E, { shadow, led, line, tag, cone, shatter, cracks, dawn, endTitle });
})();
