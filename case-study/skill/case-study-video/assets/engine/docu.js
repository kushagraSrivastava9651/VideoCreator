// docu.js — the documentary layer on top of the card engine (cs.js): the DhanHelp long-form / Shorts format.
// Loaded after cs.js; everything lives in window.DOCU. Works in both formats (src/format.js: 'landscape' 1920×1080 or
// 'portrait' 1080×1920): defaults come from CS.WIDTH / HEIGHT / SAFE / MARGIN. See references/api.md (DOCU section).
//
//   const D = window.DOCU, { K, headline, pic, bleed, chip, num, counter, source, dominoes, tchart, series, … } = D;
//   D.storyboard(async () => { K(0, 'ink'); … });          // waits for every image the helpers add, then reports ready
(() => {
  const CS = window.CS;
  const { card, line, backdrop, sfx, ease, clamp01, lerp, THEME } = CS;
  const W = CS.WIDTH, H = CS.HEIGHT, M = CS.MARGIN, SAFE = CS.SAFE, LAND = CS.LANDSCAPE;
  const RED = '#E5383B', GREEN = '#22C58E', YEL = '#F2C230', WHITE = '#F7F5F0', MUTED = '#8C93A6';
  const ICON = window.ICONSET || {};
  const imgs = [];
  const NEVER = 1e6, PAST = -50;
  const st = { TH: THEME.navy, lastBg: null, uid: 0, CT: 0 };

  // ── cards and type ─────────────────────────────────────────────────────────────────────────────────────────
  // K(t, bg, o): a card that refuses the same background twice in a row, and marks the cut in events.json (so the
  // preview can find every card end). Mirrored split in landscape: K(t, bg, { colX: 1060, colW: 780 }).
  function K(t, bg, o = {}) {
    if (bg === st.lastBg) throw new Error(`card at ${t.toFixed(2)}: same background "${bg}" twice in a row`);
    st.lastBg = bg; st.CT = t;
    sfx('dip', t, { db: 0, dur: 0.01, card: 1 });
    const c = card(t, { ...o, bg });
    st.TH = c.th;
    return c;
  }
  // kinetic type: words snap in on their spoken time (0.2 s, punch word 0.3 s)
  const headline = (m, o = {}) => {
    const h = CS.headline(m, o);
    h.words.forEach((w) => { w.it.dur = w.el.classList.contains('acc') ? 0.3 : 0.2; });
    return h;
  };
  // a free-form block (custom SVG / HTML) timed like any other part; free: true skips the safe-area check
  function box(x, y, w, h, html, o = {}) {
    const a = line('·', { x, y, t: o.t, font: 'sans', size: 10 });
    const el = a.el;
    Object.assign(el.style, { whiteSpace: 'normal', fontSize: '16px', lineHeight: '1.1', letterSpacing: '0', color: o.color || st.TH.fg });
    if (w != null) el.style.width = w + 'px';
    if (h != null) el.style.height = h + 'px';
    el.innerHTML = html;
    a.it.anim = o.anim || 'fade';
    a.it.dur = o.dur ?? 0.35;
    if (o.rot) a.it.base = `rotate(${o.rot}deg)`;
    a.it.key = !o.free;
    el.querySelectorAll('img').forEach((im) => imgs.push(im.decode().catch(() => { throw new Error('image did not load: ' + im.src); })));
    return a;
  }
  // a slow zoom + pan on the still photo(s) inside an item (footage already moves); alternates direction each time.
  // It is the picture's only camera move (the item's own push is switched off), it moves at the same speed on short
  // and long cards (a full move takes `dur` s; a shorter card shows part of it), eases in and is still moving at the cut.
  let panDir = 1;
  const softRun = (dt, a = 0.5) => (dt <= 0 ? 0 : dt < a ? (dt * dt) / (2 * a) : dt - a / 2);
  function pan(a, t0, o = {}) {
    const ims = [...a.el.querySelectorAll('img')].filter((im) => !/assets\/clips\//.test(im.getAttribute('src') || ''));
    if (!ims.length) return a;
    const dir = (panDir = -panDir), D = o.dur ?? 9, amp = o.amp ?? 50, card_ = a.it.c;
    a.it.kb = 0;
    ims.forEach((im) => {
      if (getComputedStyle(im.parentNode).overflow !== 'hidden') {
        const wr = document.createElement('div');
        Object.assign(wr.style, { position: 'relative', width: '100%', height: '100%', overflow: 'hidden' });
        im.parentNode.insertBefore(wr, im); wr.appendChild(im);
      }
      im.style.transformOrigin = '50% 50%';
    });
    const prev = a.it.tick;
    a.it.tick = (t) => {
      if (prev) prev(t);
      const life = Math.max(0.5, CS.cardEnd(card_) - t0), f = Math.min(1, life / D);
      const u = Math.min(f, (f * softRun(t - t0)) / softRun(life)), s = 1.07 + 0.11 * u, x = dir * amp * (u - f / 2), y = -dir * amp * 0.35 * (u - f / 2);
      ims.forEach((im) => { im.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`; });
    };
    return a;
  }
  // a framed picture (photo or 'clip:id' footage); stills get the slow pan
  const pic = (src, o = {}) => { const a = CS.pic(src, o); return /^clip:/.test(src) ? a : pan(a, o.t ?? st.CT, { amp: o.amp }); };
  // full-bleed photo or footage behind the card with a legibility gradient on the text side
  // (bright photos: fade ≥ 0.75, dim ≥ 0.3; dir 'none' + dim 0.75 for centred type over footage)
  const bleed = (src, o = {}) => {
    const a = backdrop(src, { t: o.t ?? st.CT, pos: o.pos, fade: o.fade ?? 0.55, dim: o.dim ?? 0.12, dir: o.dir, tag: o.tag, kb: o.kb, seek: o.seek, rate: o.rate });
    return /^clip:/.test(src) ? a : pan(a, o.t ?? st.CT, { dur: 12, amp: 70 });
  };
  const svgIcon = (name, s, col, sw = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">${ICON[name] || ''}</svg>`;
  // a pill: Lucide icon + text (+ a coloured tail such as ↑ / ↓)
  function chip(x, y, ic, text, o = {}) {
    const s = o.size ?? 34, th = st.TH, col = o.color || th.fg;
    const bgc = o.bg || (th.dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)');
    const bd = o.border || (th.dark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)');
    const html = `<div style="display:inline-flex;align-items:center;gap:${Math.round(s * 0.45)}px;padding:${Math.round(s * 0.36)}px ${Math.round(s * 0.62)}px;border-radius:${Math.round(s * 0.5)}px;background:${bgc};border:3px solid ${bd};font:800 ${s}px Inter;letter-spacing:-.01em;color:${col};white-space:nowrap;backdrop-filter:blur(6px)">${ic ? svgIcon(ic, Math.round(s * 1.25), o.icolor || col) : ''}<span>${text}</span>${o.tail ? `<span style="color:${o.tailColor || col};font-weight:900">${o.tail}</span>` : ''}</div>`;
    const a = box(x, y, null, null, html, { t: o.t, anim: o.anim || 'pop', dur: 0.35 });
    if (!o.quiet) sfx('pop', o.t ?? 0, { gain: 0.6 });
    return a;
  }
  // an arrow that draws itself (wipe left → right when horizontal)
  function arrow(x1, y1, x2, y2, o = {}) {
    const col = o.color || st.TH.fg, sw = o.width ?? 7;
    const xs = Math.min(x1, x2) - 30, ys = Math.min(y1, y2) - 30, w = Math.abs(x2 - x1) + 60, h = Math.abs(y2 - y1) + 60;
    const ax = x2 - xs, ay = y2 - ys, bx = x1 - xs, by = y1 - ys, ang = Math.atan2(ay - by, ax - bx), L = 26;
    const hd = `M ${ax - L * Math.cos(ang - 0.45)} ${ay - L * Math.sin(ang - 0.45)} L ${ax} ${ay} L ${ax - L * Math.cos(ang + 0.45)} ${ay - L * Math.sin(ang + 0.45)}`;
    const a = box(xs, ys, w, h, `<svg width="${w}" height="${h}" style="overflow:visible"><path d="M ${bx} ${by} L ${ax} ${ay}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><path d="${hd}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
      { t: o.t, anim: x2 > x1 && Math.abs(y2 - y1) < 40 ? 'wipe' : 'fade', dur: 0.3, free: true });
    if (!o.quiet) sfx('swish', o.t ?? 0, { gain: 0.5 });
    return a;
  }
  // a big figure in Inter Black (glow: a CSS colour for a soft halo)
  function num(str, o = {}) {
    const a = line(str, { font: 'sans', size: o.size ?? 160, color: o.color, x: o.x, y: o.y, t: o.t, align: o.align, w: o.w });
    Object.assign(a.el.style, { fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 1, textShadow: o.glow ? `0 0 40px ${o.glow}` : 'none' });
    a.it.anim = 'pop'; a.it.dur = 0.35;
    CS.mark('number');
    if (!o.quiet) sfx(o.sound || 'hit', o.t ?? 0, { gain: o.gain ?? 0.45 });
    return a;
  }
  // a number that runs through TRUE values only: steps = [[t, value], …], fmt(v) → text. One smooth run through all
  // the steps (a monotone cubic: no restart at every step, never overshoots a value, holds stay still), quick off the
  // mark and settling on the last value.
  function counter(steps, o = {}) {
    const a = num(o.fmt(steps[0][1]), { ...o, t: steps[0][0], quiet: true });
    const sp = a.el, n = steps.length, xs = steps.map((s) => s[0]), ys = steps.map((s) => s[1]);
    const h = xs.slice(1).map((x, i) => Math.max(1e-3, x - xs[i])), d = h.map((hh, i) => (ys[i + 1] - ys[i]) / hh);
    const m = ys.map((_, i) => {
      if (i === n - 1) return 0;                                        // settle on the final value
      if (i === 0) return 2.5 * d[0];                                   // run from the first frame
      if (d[i - 1] * d[i] <= 0) return 0;                               // a hold or a turn: stop there
      const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
      return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    });
    d.forEach((di, i) => {                                              // Fritsch–Carlson: never overshoot a value
      if (!di) { m[i] = 0; m[i + 1] = 0; return; }
      const al = m[i] / di, be = m[i + 1] / di, r = al * al + be * be;
      if (r > 9) { const k = 3 / Math.sqrt(r); m[i] = k * al * di; m[i + 1] = k * be * di; }
    });
    a.it.tick = (t) => {
      let v = ys[0];
      if (t >= xs[n - 1]) v = ys[n - 1];
      else for (let i = 0; i < n - 1; i++) {
        if (t < xs[i]) break;
        if (t >= xs[i + 1]) continue;
        const u = (t - xs[i]) / h[i], u2 = u * u, u3 = u2 * u;
        v = (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h[i] * m[i + 1];
        break;
      }
      sp.textContent = o.fmt(v);
    };
    return a;
  }
  // the small source line at the foot of every data card
  const source = (str, t, o = {}) => {
    const a = line(str, { x: o.x ?? M, y: o.y ?? SAFE.bottom - 50, font: 'sans', size: o.size ?? (LAND ? 21 : 24), color: o.color || 'muted', t, w: o.w ?? (LAND ? W - 2 * M : SAFE.railX - M) });
    a.el.style.width = 'auto';
    a.el.dataset.minor = '1';                                // small print: not counted as words to read on the card
    return a;
  };

  // ── the chain device: N isometric 3D dominoes with shadows and an engraved icon that lights up as each one tips ──
  // falls[i]: when domino i tips (−1 = already down, null = stays up); reveal[i]: when its label/icon shows (default:
  // when it falls; NEVER keeps '?'); labels[], icons[] (Lucide names); hi / hiFallen: the one in focus (yellow)
  const hull = (pts) => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  function dominoes(o) {
    CS.mark('chain');
    const th = st.TH, labels = o.labels || [], icons = o.icons || [], n = o.n ?? (labels.length || 5), id = ++st.uid;
    const tx = 26, wy = 108, h = 205, gap = o.gap ?? 170, Sc = o.scale ?? (LAND ? 1.05 : 0.95);
    const psi = (o.yaw ?? 52) * Math.PI / 180, phi = 26 * Math.PI / 180;
    const cps = Math.cos(psi), sps = Math.sin(psi), cph = Math.cos(phi), sph = Math.sin(phi);
    const PR = (X, Y, Z) => { const x1 = X * cps - Y * sps, y2 = X * sps + Y * cps; return [x1 * Sc, (y2 * sph - Z * cph) * Sc, y2 * cph + Z * sph]; };
    const NV = [sps * cph, cps * cph, sph];
    const LV = (() => { const v = [-0.35, 0.55, 0.76], m = Math.hypot(...v); return v.map((x) => x / m); })();
    const ext = [];
    for (const X of [-90, (n - 1) * gap + tx + h * 0.95 + 60]) for (const Y of [-wy * 1.3, wy * 1.3]) for (const Z of [0, h + 10]) ext.push(PR(X, Y, Z));
    const mnx = Math.min(...ext.map((p) => p[0])), mxx = Math.max(...ext.map((p) => p[0])), mny = Math.min(...ext.map((p) => p[1])), mxy = Math.max(...ext.map((p) => p[1]));
    const Wb = Math.ceil(mxx - mnx), Hb = Math.ceil(mxy - mny);
    const bx = Math.round((o.cx ?? (LAND ? W / 2 : (M + SAFE.railX) / 2)) - Wb / 2), by = Math.round(o.y ?? (LAND ? 230 : 620));
    const Q = (X, Y, Z) => { const p = PR(X, Y, Z); return [p[0] - mnx, p[1] - mny, p[2]]; };
    const fl = [[-90, -wy * 1.3], [(n - 1) * gap + tx + h + 60, -wy * 1.3], [(n - 1) * gap + tx + h + 60, wy * 1.3], [-90, wy * 1.3]].map(([X, Y]) => Q(X, Y, 0));
    const floor = `<polygon points="${fl.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="url(#df${id})"/>`;
    const a = box(bx, by, Wb, Hb, `<svg width="${Wb}" height="${Hb}" style="overflow:visible"><defs>
      <filter id="ds${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="dg${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <linearGradient id="df${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${th.dark ? '#fff' : '#000'}" stop-opacity="${th.dark ? 0.07 : 0.06}"/><stop offset="1" stop-color="${th.dark ? '#fff' : '#000'}" stop-opacity="0"/></linearGradient></defs>
      ${floor}<g class="sh" filter="url(#ds${id})"></g><g class="bx"></g></svg>`, { t: o.t, anim: 'fade', free: true });
    const shG = a.el.querySelector('.sh'), bxG = a.el.querySelector('.bx');
    let lgs = [];
    if (o.legend !== false && labels.length) {
      const lg = box(M, o.ly ?? Math.min(SAFE.bottom - 70, by + Hb - 6), LAND ? W - 2 * M : SAFE.railX - M, 60, `<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:${LAND ? 34 : 18}px;font:800 ${o.lsize ?? (LAND ? 27 : 30)}px Inter;letter-spacing:.06em">${labels.map((l, i) => `<span class="lg" style="white-space:nowrap"><span style="opacity:.6">${i + 1}</span>&nbsp; <span class="lt">${l}</span></span>`).join('')}</div>`, { t: o.t, anim: 'fade', free: true });
      lgs = [...lg.el.querySelectorAll('.lg')];
    }
    const falls = o.falls || [], reveal = o.reveal || [];
    const FLAT = Math.PI / 2, REST = 72 * Math.PI / 180, THC = Math.asin(Math.min(1, (gap - tx) / h)), ALPHA = 2 * FLAT / (0.52 * 0.52);
    const shade = (rgb, n_) => { const b = 0.7 + 0.32 * Math.max(0, n_[0] * LV[0] + n_[1] * LV[1] + n_[2] * LV[2]); return `rgb(${rgb.map((c) => Math.min(255, Math.round(c * b))).join(',')})`; };
    const IV = th.dark ? [244, 241, 233] : [34, 34, 38], RD = [229, 56, 59];
    const FACES = [[[0, 2, 3, 1], [-1, 0, 0]], [[4, 5, 7, 6], [1, 0, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 4, 6, 2], [0, 0, -1]], [[1, 3, 7, 5], [0, 0, 1]]];
    a.it.tick = (t) => {
      const th_ = new Array(n).fill(0);
      for (let i = n - 1; i >= 0; i--) {
        const f = falls[i];
        if (f == null || (f >= 0 && t < f)) continue;
        const free = f < 0 ? FLAT : 0.5 * ALPHA * (t - f) ** 2;
        const cap = i === n - 1 ? FLAT : THC + (REST - THC) * clamp01(th_[i + 1] / FLAT);
        th_[i] = Math.min(free, cap);
      }
      let shs = '';
      const polys = [];
      for (let i = 0; i < n; i++) {
        const x0 = i * gap, px = x0 + tx, c = Math.cos(th_[i]), s = Math.sin(th_[i]);
        const V = [];
        for (let k = 0; k < 8; k++) {
          const X = k & 4 ? x0 + tx : x0, Y = k & 2 ? wy / 2 : -wy / 2, Z = k & 1 ? h : 0;
          V.push([px + (X - px) * c + Z * s, Y, -(X - px) * s + Z * c]);
        }
        shs += `<polygon points="${hull(V.map(([X, Y, Z]) => Q(X + 0.55 * Z, Y - 0.3 * Z, 0))).map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${th.dark ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.22)'}"/>`;
        const down = th_[i] > 0.35, r = reveal[i] ?? falls[i], shown = r != null && (r < 0 || t >= r), hi = o.hi === i && !down;
        const col = down ? RD : IV;
        for (const [ix, nrm] of FACES) {
          const nn = [nrm[0] * c + nrm[2] * s, nrm[1], -nrm[0] * s + nrm[2] * c];
          if (nn[0] * NV[0] + nn[1] * NV[1] + nn[2] * NV[2] <= 0.001) continue;
          const pts = ix.map((k) => Q(...V[k]));
          const depth = pts.reduce((m, p) => m + p[2], 0) / 4;
          let g = `<polygon points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${shade(col, nn)}" stroke="${hi ? YEL : 'rgba(0,0,0,.25)'}" stroke-width="${hi ? 4 : 1.2}" stroke-linejoin="round"/>`;
          if (Math.abs(nrm[0]) === 1) {
            const A = pts[0], U = [pts[3][0] - A[0], pts[3][1] - A[1]], Wv = [pts[1][0] - A[0], pts[1][1] - A[1]];
            const ku = 0.6 / 24, kv = 0.6 * wy / h / 24;
            const mat = (vc) => {
              let a1 = U[0] * ku, b1 = U[1] * ku; const c1 = -Wv[0] * kv, d1 = -Wv[1] * kv;
              let e1 = A[0] + U[0] * (0.5 - 12 * ku) + Wv[0] * (vc + 12 * kv), f1 = A[1] + U[1] * (0.5 - 12 * ku) + Wv[1] * (vc + 12 * kv);
              if (a1 * d1 - b1 * c1 < 0) { a1 = -a1; b1 = -b1; e1 = A[0] + U[0] * (0.5 + 12 * ku) + Wv[0] * (vc + 12 * kv); f1 = A[1] + U[1] * (0.5 + 12 * ku) + Wv[1] * (vc + 12 * kv); }
              return `matrix(${[a1, b1, c1, d1, e1, f1].map((v) => v.toFixed(3)).join(' ')})`;
            };
            const ink = down ? YEL : th.dark ? '#0D1426' : '#EFEDE7';
            const ic = shown && ICON[icons[i]] ? `<g fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${ICON[icons[i]]}</g>`
              : `<text x="12" y="19" text-anchor="middle" font-family="Inter" font-weight="900" font-size="20" fill="${ink}">?</text>`;
            g += `<g transform="${mat(0.71)}" ${down ? `filter="url(#dg${id})"` : ''}>${ic}</g>`;
            const m0 = [A[0] + U[0] * 0.14 + Wv[0] * 0.47, A[1] + U[1] * 0.14 + Wv[1] * 0.47], m1 = [A[0] + U[0] * 0.86 + Wv[0] * 0.47, A[1] + U[1] * 0.86 + Wv[1] * 0.47];
            g += `<line x1="${m0[0].toFixed(1)}" y1="${m0[1].toFixed(1)}" x2="${m1[0].toFixed(1)}" y2="${m1[1].toFixed(1)}" stroke="${ink}" stroke-opacity=".55" stroke-width="2.5"/>`;
            g += `<g transform="${mat(0.24)}"><text x="12" y="19" text-anchor="middle" font-family="Inter" font-weight="900" font-size="17" fill="${ink}" fill-opacity=".8">${i + 1}</text></g>`;
          }
          polys.push([depth, g]);
        }
      }
      shG.innerHTML = shs;
      bxG.innerHTML = polys.sort((p, q) => p[0] - q[0]).map((p) => p[1]).join('');
      lgs.forEach((l, i) => {
        const r = reveal[i] ?? falls[i], shown = r != null && (r < 0 || t >= r), down = th_[i] > 0.35;
        l.querySelector('.lt').textContent = shown ? labels[i] : '?';
        l.style.color = (o.hi === i || (down && o.hiFallen === i)) && shown ? YEL : down ? RED : th.fg;
        l.style.opacity = shown ? 1 : 0.4;
      });
    };
    falls.forEach((f) => { if (f != null && f >= 0) { sfx('click', f + 0.05, { gain: 0.9 }); sfx('thud', f + 0.45, { gain: 0.55 }); } });
    return a;
  }

  // ── charts (real values only; every data card also gets a source() line) ───────────────────────────────────
  // tchart: dated key points joined point to point, each drawn on its spoken word. pts: [{ x, y, label, sub, at,
  // pos: 'above'|'below', dx, dy, draw }]; at = PAST draws it at once, NEVER keeps it hidden; refs: [{ y, label, color, at }]
  function tchart(o) {
    CS.mark('data');
    const id = ++st.uid, w = o.w, h = o.h, padL = o.padL ?? 120, padR = 50, padT = 40, padB = 64, th = st.TH;
    const X = (v) => padL + ((v - o.xmin) / (o.xmax - o.xmin)) * (w - padL - padR);
    const Y = (v) => padT + (1 - (v - o.ymin) / (o.ymax - o.ymin)) * (h - padT - padB);
    const pts = o.pts, fy = o.fmtY || ((v) => v.toLocaleString('en-IN'));
    let g = `<line x1="${padL}" x2="${w - padR}" y1="${h - padB}" y2="${h - padB}" stroke="${th.fg}" stroke-opacity=".35" stroke-width="3"/>`;
    for (const v of o.yticks || []) g += `<line x1="${padL}" x2="${w - padR}" y1="${Y(v)}" y2="${Y(v)}" stroke="${th.fg}" stroke-opacity=".1" stroke-width="2"/><text x="${padL - 18}" y="${Y(v) + 9}" text-anchor="end" font-family="Inter" font-weight="700" font-size="25" fill="${th.muted}">${fy(v)}</text>`;
    for (const [v, l] of o.xticks || []) g += `<text x="${X(v)}" y="${h - padB + 42}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="25" fill="${th.muted}">${l}</text>`;
    const refs = (o.refs || []).map((r) => `<g class="rf"><line x1="${padL}" x2="${w - padR}" y1="${Y(r.y)}" y2="${Y(r.y)}" stroke="${r.color || th.fg}" stroke-width="3" stroke-dasharray="14 11"/><text x="${w - padR}" y="${Y(r.y) - 14}" text-anchor="end" font-family="Inter" font-weight="800" font-size="25" letter-spacing="1" fill="${r.color || th.fg}">${r.label}</text></g>`).join('');
    const ac = o.areaColor || th.fg;
    const area = `<defs><linearGradient id="g${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${ac}" stop-opacity=".22"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></linearGradient><clipPath id="c${id}"><rect class="cl" x="0" y="0" width="0" height="${h}"/></clipPath></defs>
      <path d="M ${X(pts[0].x)} ${h - padB} ${pts.map((p) => `L ${X(p.x)} ${Y(p.y)}`).join(' ')} L ${X(pts[pts.length - 1].x)} ${h - padB} Z" fill="url(#g${id})" clip-path="url(#c${id})"/>`;
    const segs = pts.slice(1).map((p, i) => {
      const a = pts[i], col = p.color || (p.y >= a.y ? (o.upColor || GREEN) : (o.downColor || RED));
      return `<path class="sg" d="M ${X(a.x)} ${Y(a.y)} L ${X(p.x)} ${Y(p.y)}" stroke="${col}" stroke-width="8" stroke-linecap="round" fill="none" style="filter:drop-shadow(0 0 8px ${col}88)"/>`;
    }).join('');
    const dots = pts.map((p) => `<circle class="dt" cx="${X(p.x)}" cy="${Y(p.y)}" r="12" fill="${p.dot || th.fg}" stroke="${th.bg}" stroke-width="6"/>`).join('');
    const labs = pts.map((p, i) => {
      const above = p.pos ? p.pos === 'above' : (i === 0 || p.y >= pts[i - 1].y);
      const top = above ? Y(p.y) - 112 : Y(p.y) + 26;
      return `<div class="pl" style="position:absolute;left:${X(p.x) - 170 + (p.dx || 0)}px;top:${top + (p.dy || 0)}px;width:340px;text-align:center;color:${p.lcolor || th.fg}"><div style="font:900 ${o.lsize ?? 50}px Inter;letter-spacing:-.03em">${p.label ?? ''}</div><div style="font:italic 500 28px Playfair;opacity:.85">${p.sub ?? ''}</div></div>`;
    }).join('');
    const a = box(o.x, o.y, w, h, `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0;overflow:visible">${g}${area}${refs}${segs}${dots}</svg>${labs}`, { t: o.t, anim: 'fade', dur: 0.25 });
    const sgE = [...a.el.querySelectorAll('.sg')], dtE = [...a.el.querySelectorAll('.dt')], plE = [...a.el.querySelectorAll('.pl')], rfE = [...a.el.querySelectorAll('.rf')], cl = a.el.querySelector('.cl');
    const lens = pts.slice(1).map((p, i) => Math.hypot(X(p.x) - X(pts[i].x), Y(p.y) - Y(pts[i].y)));
    const D = o.draw ?? 0.6;
    // each segment draws on its point's word; where one segment runs straight into the next the line keeps its speed
    // through the point, and it only eases where it really starts or stops (no stop-start at every point)
    const sStart = pts.map((p) => p.at - (p.draw ?? D));
    const flow = pts.map((p, i) => i > 1 && Math.abs(sStart[i] - pts[i - 1].at) < 0.06);   // segment i starts where i-1 ends
    const shape = (u, eIn, eOut) => (eIn && eOut ? (1 - Math.cos(Math.PI * u)) / 2 : eIn ? 1 - Math.cos((Math.PI * u) / 2) : eOut ? Math.sin((Math.PI * u) / 2) : u);
    a.it.tick = (t) => {
      let head = X(pts[0].x);
      sgE.forEach((s, i) => {
        const p = pts[i + 1], dd = p.draw ?? D, u = shape(clamp01((t - (p.at - dd)) / dd), !flow[i + 1], !flow[i + 2]);
        s.style.strokeDasharray = `${lens[i]} ${lens[i] + 10}`;
        s.style.strokeDashoffset = (lens[i] * (1 - u)).toFixed(1); s.style.opacity = u > 0.001 ? 1 : 0;
        if (u > 0) head = lerp(X(pts[i].x), X(p.x), u);
      });
      cl.setAttribute('width', head.toFixed(1));
      dtE.forEach((d, i) => { const u = clamp01((t - pts[i].at) / 0.3); d.setAttribute('r', (12 * ease.spring(u, 0.4)).toFixed(2)); });
      plE.forEach((l, i) => { const u = clamp01((t - pts[i].at - 0.05) / 0.3); l.style.opacity = u.toFixed(3); l.style.transform = `translateY(${(14 * (1 - ease.out(u))).toFixed(1)}px)`; });
      rfE.forEach((r, i) => { r.style.opacity = clamp01((t - (o.refs[i].at ?? 0)) / 0.4).toFixed(3); });
    };
    pts.forEach((p, i) => { if (!(p.at > (o.t ?? 0) && p.at < 1e5)) return; if (i) sfx('whoosh', p.at - (p.draw ?? D), { gain: 0.35 }); sfx('pop', p.at, { gain: 0.5 }); });
    return a;
  }
  // series: a dense real series (daily / weekly values, e.g. from `cs data fred`) revealed left → right between t0 and
  // t1, with a moving head; refs: [{ y, label, color, at }]; end: { x, y, label, at, dx, dy }; base: value the area fills to
  function series(o) {
    CS.mark('data');
    const id = ++st.uid, w = o.w, h = o.h, padL = 110, padR = 30, padT = 54, padB = 46, th = st.TH;
    const X = (v) => padL + ((v - o.xmin) / (o.xmax - o.xmin)) * (w - padL - padR);
    const Y = (v) => padT + (1 - (v - o.ymin) / (o.ymax - o.ymin)) * (h - padT - padB);
    const d = o.pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
    let g = `<text x="0" y="28" font-family="Inter" font-weight="800" font-size="24" letter-spacing="2" fill="${th.muted}">${o.title || ''}</text>`;
    for (const v of o.yticks || []) g += `<line x1="${padL}" x2="${w - padR}" y1="${Y(v)}" y2="${Y(v)}" stroke="${th.fg}" stroke-opacity=".09" stroke-width="2"/><text x="${padL - 14}" y="${Y(v) + 8}" text-anchor="end" font-family="Inter" font-weight="700" font-size="23" fill="${th.muted}">${(o.fmtY || String)(v)}</text>`;
    for (const [v, l] of o.xticks || []) g += `<text x="${X(v)}" y="${h - 8}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="22" fill="${th.muted}">${l}</text>`;
    for (const r of o.refs || []) g += `<g class="rf" opacity="0"><line x1="${padL}" x2="${w - padR}" y1="${Y(r.y)}" y2="${Y(r.y)}" stroke="${r.color}" stroke-width="3" stroke-dasharray="12 10"/><text x="${w - padR}" y="${Y(r.y) - 10}" text-anchor="end" font-family="Inter" font-weight="900" font-size="26" fill="${r.color}">${r.label}</text></g>`;
    const base = o.base != null ? Y(o.base) : h - padB;
    const svg = `<svg width="${w}" height="${h}" style="overflow:visible"><defs><clipPath id="sc${id}"><rect class="cl" x="0" y="-40" width="0" height="${h + 80}"/></clipPath><linearGradient id="sg${id}" x1="0" x2="0" y1="${o.base != null ? 1 : 0}" y2="${o.base != null ? 0 : 1}"><stop offset="0" stop-color="${o.color}" stop-opacity=".28"/><stop offset="1" stop-color="${o.color}" stop-opacity="0"/></linearGradient></defs>${g}
      <g clip-path="url(#sc${id})"><path d="${d} L ${X(o.pts[o.pts.length - 1][0])} ${base} L ${X(o.pts[0][0])} ${base} Z" fill="url(#sg${id})"/><path d="${d}" stroke="${o.color}" stroke-width="6" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 10px ${o.color}aa)"/></g>
      <circle class="hd" r="11" fill="${o.color}" stroke="${th.bg}" stroke-width="5"/><g class="en" opacity="0"><text class="et" font-family="Inter" font-weight="900" font-size="38" fill="${o.color}"></text></g></svg>`;
    const a = box(o.x, o.y, w, h, svg, { t: o.t, anim: 'fade', dur: 0.25 });
    const cl = a.el.querySelector('.cl'), hd = a.el.querySelector('.hd'), en = a.el.querySelector('.en'), et = a.el.querySelector('.et'), rfs = [...a.el.querySelectorAll('.rf')];
    const xs = o.pts.map((p) => p[0]);
    a.it.tick = (t) => {
      const u = ease.io(clamp01((t - o.t0) / (o.t1 - o.t0))), xv = lerp(xs[0], xs[xs.length - 1], u);
      cl.setAttribute('width', X(xv).toFixed(1));
      let k = 0; while (k < xs.length - 2 && xs[k + 1] < xv) k++;
      const f = clamp01((xv - xs[k]) / (xs[k + 1] - xs[k] || 1)), yv = lerp(o.pts[k][1], o.pts[k + 1][1], f);
      hd.setAttribute('cx', X(xv).toFixed(1)); hd.setAttribute('cy', Y(yv).toFixed(1));
      if (o.end) { en.setAttribute('opacity', clamp01((t - o.end.at) / 0.3).toFixed(2)); et.setAttribute('x', (X(o.end.x) + (o.end.dx ?? -20)).toFixed(1)); et.setAttribute('y', (Y(o.end.y) + (o.end.dy ?? -24)).toFixed(1)); et.setAttribute('text-anchor', 'end'); et.textContent = o.end.label; }
      rfs.forEach((r, i) => r.setAttribute('opacity', clamp01((t - o.refs[i].at) / 0.3).toFixed(2)));
    };
    sfx('whoosh', o.t0, { gain: 0.4 });
    return a;
  }
  // scale: a horizontal scale (e.g. 0 → −30 %) with ticks [{ v, label, sub, at }] and marks [{ v, label, color, at }]
  function scale(o) {
    CS.mark('data');
    const w = o.w, x0 = 60, x1 = w - 60, X = (v) => x0 + ((v - o.max) / (o.min - o.max)) * (x1 - x0), th = st.TH;
    let s = `<svg width="${w}" height="300" style="overflow:visible"><rect x="${x0}" y="130" width="${x1 - x0}" height="26" rx="13" fill="${th.fg}" fill-opacity=".14"/><rect class="fill" x="${x0}" y="130" width="0" height="26" rx="13" fill="${RED}"/>`;
    for (const z of o.ticks) s += `<g class="tk" opacity="0"><line x1="${X(z.v)}" x2="${X(z.v)}" y1="105" y2="182" stroke="${z.color || th.fg}" stroke-width="5"/><text x="${X(z.v)}" y="230" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="${z.color || th.fg}">${z.label}</text><text x="${X(z.v)}" y="270" text-anchor="middle" font-family="Playfair" font-style="italic" font-size="30" fill="${z.color || th.fg}" opacity=".85">${z.sub}</text></g>`;
    for (const m of o.marks) s += `<g class="mk" opacity="0"><path d="M ${X(m.v) - 20} 58 L ${X(m.v) + 20} 58 L ${X(m.v)} 92 Z" fill="${m.color}"/><text x="${X(m.v)}" y="40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${m.color}">${m.label}</text></g>`;
    const a = box(o.x, o.y, w, 300, s + '</svg>', { t: o.t, anim: 'fade' });
    const tks = [...a.el.querySelectorAll('.tk')], mks = [...a.el.querySelectorAll('.mk')], fill = a.el.querySelector('.fill');
    a.it.tick = (t) => {
      tks.forEach((g, i) => g.setAttribute('opacity', clamp01((t - o.ticks[i].at) / 0.25).toFixed(2)));
      mks.forEach((g, i) => g.setAttribute('opacity', clamp01((t - o.marks[i].at) / 0.25).toFixed(2)));
      fill.setAttribute('width', ((X(o.marks[0].v) - x0) * ease.out(clamp01((t - o.marks[0].at + 0.5) / 0.7))).toFixed(1));
    };
    o.ticks.forEach((z) => sfx('tick', z.at, { gain: 0.8 }));
    o.marks.forEach((m) => sfx('pop', m.at, { gain: 0.7 }));
    return a;
  }
  // panel: a framed card for split screens — optional photo on top, a title, a big value (vAt), a line under it (sAt)
  function panel(x, y, w, h, o) {
    const th = st.TH;
    if (o.img) CS.mark('photo');
    const ph = o.img ? `<div style="height:${o.imgH ?? 260}px;margin:-24px -24px 22px;overflow:hidden;border-radius:18px 18px 0 0"><img src="${o.img}" style="width:100%;height:100%;object-fit:cover;object-position:${o.pos || '50% 50%'}"></div>` : '';
    const html = `<div style="box-sizing:border-box;width:${w}px;height:${h}px;padding:24px;border-radius:20px;background:${th.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)'};border:3px solid ${o.border || (th.dark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.12)')};overflow:hidden;box-shadow:0 0 40px ${o.glow || 'transparent'}">${ph}
      <div style="font:800 26px Inter;letter-spacing:.08em;text-transform:uppercase;color:${th.muted}">${o.title}</div>
      <div class="pv" style="font:900 ${o.vsize ?? 84}px Inter;letter-spacing:-.04em;color:${o.vcolor || th.fg};margin-top:8px;line-height:1.02">${o.value}</div>
      <div class="ps" style="font:italic 500 34px Playfair;color:${th.fg};opacity:.9;margin-top:10px;line-height:1.15">${o.sub || ''}</div></div>`;
    const a = box(x, y, w, h, html, { t: o.t, anim: 'rise' });
    const pv = a.el.querySelector('.pv'), ps = a.el.querySelector('.ps');
    if (o.vAt != null || o.sAt != null) a.it.tick = (t) => { pv.style.opacity = clamp01((t - (o.vAt ?? o.t)) / 0.25); ps.style.opacity = clamp01((t - (o.sAt ?? o.t)) / 0.25); };
    if (o.img) pan(a, o.t, { dur: 10, amp: 30 });
    sfx('paper', o.t, { gain: 0.6 });
    return a;
  }
  // check: a ✓ / ✕ row for advice lists
  function check(x, y, ok, text, t, o = {}) {
    const col = ok ? GREEN : RED;
    const html = `<div style="display:flex;align-items:center;gap:26px;font:800 ${o.size ?? 52}px Inter;letter-spacing:-.02em;color:${st.TH.fg};white-space:nowrap"><div style="width:74px;height:74px;border-radius:50%;background:${col};display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 30px ${col}88">${svgIcon(ok ? 'check' : 'x', 46, '#fff', 3.2)}</div>${text}</div>`;
    sfx(ok ? 'ding' : 'thud', t, { gain: ok ? 0.6 : 0.5, pitch: 1 });
    return box(x, y, null, null, html, { t, anim: 'left', dur: 0.3 });
  }
  // ticker: the glowing red market strip along the foot of a card — verified, dated items only: [[key, value, up], …]
  function ticker(items, o = {}) {
    const tri = (up) => `<svg width="22" height="18" viewBox="0 0 22 18" style="display:inline-block;vertical-align:middle;margin:0 10px 0 6px"><path d="${up ? 'M11 1 L21 17 L1 17 Z' : 'M1 1 L21 1 L11 17 Z'}" fill="${up ? GREEN : '#fff'}"/></svg>`;
    const strip = items.map(([k, v, up]) => `<span style="margin-right:70px"><b style="color:#fff">${k}</b>${tri(up)}<span style="color:#FFD9D9">${v}</span></span>`).join('');
    const a = box(0, o.y ?? SAFE.bottom - 68, W, 58, `<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(120,8,20,.92),rgba(200,16,46,.92) 50%,rgba(120,8,20,.92));box-shadow:0 0 34px rgba(229,56,59,.75), inset 0 1px 0 rgba(255,255,255,.25);overflow:hidden">
      <div class="tr" style="position:absolute;left:0;top:13px;white-space:nowrap;font:800 26px Inter;letter-spacing:.05em">${strip}${strip}${strip}</div></div>`, { t: o.t ?? st.CT, anim: 'fade', free: true });
    const tr = a.el.querySelector('.tr'), t0 = o.t ?? st.CT;
    a.it.tick = (t) => { tr.style.transform = `translateX(${(-(t - t0) * (o.speed ?? 170)).toFixed(1)}px)`; };
    return a;
  }
  // phoneCapture: a phone playing a `cs capture` screen recording, with a fingertip that glides to every recorded tap
  // and a number pad while digits are typed. { id, t, cx, cy, w } — t is when the recording starts (= the card start)
  function phoneCapture(o) {
    const meta = (window.CLIPS || {})[o.id];
    if (!meta) throw new Error(`no capture "${o.id}" — run: cs capture <name> <url> --as ${o.id} --steps steps.json`);
    CS.mark('capture');
    const w = o.w ?? (LAND ? 450 : 470), h = Math.round(w * 2.02), cx = o.cx ?? (LAND ? 1440 : (M + SAFE.railX) / 2), cy = o.cy ?? (LAND ? 540 : 980), t0 = o.t ?? st.CT;
    CS.phone({ t: t0, cx, cy, w, src: 'clip:' + o.id, label: false, hangup: false, pos: '50% 0%' });
    const sx = cx - w / 2 + 0.045 * w, sy = cy - h / 2 + 0.045 * w, sw = w * 0.91, sh = h - 0.09 * w;
    const vw = meta.vw || meta.w / 2, vh = meta.vh || meta.h / 2, k = Math.max(sw / vw, sh / vh), offX = (sw - vw * k) / 2;
    const SX = (x) => sx + offX + x * k, SY = (y) => sy + y * k;
    const taps = meta.taps || [];
    const KP = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⏎'], kh = sh * 0.38, ktop = sy + sh - kh - sh * 0.02;
    const kw = (sw - 36) / 3, kx = (i) => sx + 18 + (i % 3) * kw, ky = (i) => ktop + 30 + Math.floor(i / 3) * (kh - 40) / 4;
    const typing = taps.filter((p) => p.key != null);
    if (typing.length) {
      const kStart = typing[0].t - 0.25, kEnd = typing[typing.length - 1].t + 0.15;
      const kpad = box(sx, ktop, sw, kh, `<div style="position:absolute;left:0;top:0;width:${sw}px;height:${kh}px;background:rgba(210,213,220,.97);border-radius:22px 22px 30px 30px;box-shadow:0 -6px 20px rgba(0,0,0,.25)"></div>${KP.map((kk, i) => `<div class="ky" data-k="${kk}" style="position:absolute;left:${kx(i) - sx}px;top:${ky(i) - ktop}px;width:${kw - 10}px;height:${(kh - 40) / 4 - 10}px;border-radius:12px;background:${kk ? '#fff' : 'transparent'};box-shadow:${kk ? '0 2px 0 rgba(0,0,0,.25)' : 'none'};display:flex;align-items:center;justify-content:center;font:600 ${Math.round(w * 0.071)}px Inter;color:#111">${kk}</div>`).join('')}`, { t: t0 + kStart, anim: 'fade', free: true, dur: 0.15 });
      kpad.el.style.overflow = 'hidden';
      const kys = [...kpad.el.querySelectorAll('.ky')];
      kpad.it.tick = (t) => {
        const u = ease.out(clamp01((t - t0 - kStart) / 0.25)), d = ease.in(clamp01((t - t0 - kEnd) / 0.22));
        [...kpad.el.children].forEach((e) => { e.style.transform = `translateY(${((kh + 10) * (1 - u) + (kh + 10) * d).toFixed(1)}px)`; });
        kys.forEach((e) => { const kk = e.dataset.k, hit = typing.some((p) => (p.key === kk || (p.key === 'Enter' && kk === '⏎')) && t - t0 >= p.t && t - t0 < p.t + 0.14); e.style.background = hit ? '#9aa3b5' : kk ? '#fff' : 'transparent'; });
      };
    }
    const tgt = taps.map((p) => {
      if (p.key == null) return [p.t, SX(p.x), SY(p.y)];
      const i = KP.indexOf(p.key === 'Enter' ? '⏎' : p.key);
      return i < 0 ? null : [p.t, kx(i) + kw / 2, ky(i) + (kh - 40) / 8];
    }).filter(Boolean);
    const end = o.dur ?? (meta.n / meta.fps);
    const th = box(0, 0, W, H, `<div class="tb" style="position:absolute;left:0;top:0;width:${w * 0.19}px;height:${w * 0.27}px;border-radius:${w * 0.095}px ${w * 0.095}px ${w * 0.09}px ${w * 0.09}px;background:radial-gradient(ellipse at 40% 30%, rgba(236,196,170,.96), rgba(196,140,110,.96));box-shadow:0 18px 30px rgba(0,0,0,.35);transform-origin:50% 25%"></div><div class="rp" style="position:absolute;left:0;top:0;width:60px;height:60px;border-radius:50%;border:4px solid rgba(57,73,199,.9)"></div>`, { t: t0 + 0.3, anim: 'none', free: true });
    const tb = th.el.querySelector('.tb'), rp = th.el.querySelector('.rp');
    const home = [cx + w * 0.15, cy + h * 0.5];
    th.it.tick = (t) => {
      const r = t - t0;
      let i = tgt.findIndex(([kt]) => kt > r); if (i < 0) i = tgt.length;
      const p0 = i > 0 ? tgt[i - 1] : [0, ...home], p1 = i < tgt.length ? tgt[i] : [99, home[0] + 200, home[1] + 40];
      const mv = Math.min(Math.max(0.15, p1[0] - p0[0]), 0.45), u = ease.io(clamp01((r - (p1[0] - mv)) / mv));
      const uu = i < tgt.length ? u : ease.io(clamp01((r - p0[0] - 0.3) / 0.6));
      const x = lerp(p0[1], p1[1], uu), y = lerp(p0[2], p1[2], uu);
      const press = tgt.some(([kt]) => r >= kt && r < kt + 0.12) ? 0.9 : 1;
      tb.style.transform = `translate(${(x - w * 0.067).toFixed(1)}px, ${(y - w * 0.05).toFixed(1)}px) rotate(-18deg) scale(${press})`;
      const last = tgt.filter(([kt]) => kt <= r).pop();
      if (last && r - last[0] < 0.4) { const v = (r - last[0]) / 0.4; rp.style.opacity = (1 - v).toFixed(2); rp.style.transform = `translate(${(last[1] - 30).toFixed(1)}px, ${(last[2] - 30).toFixed(1)}px) scale(${(0.6 + v * 1.2).toFixed(2)})`; }
      else rp.style.opacity = 0;
      th.el.style.opacity = r > end - 0.7 ? Math.max(0, 1 - (r - end + 0.7) / 0.3) : clamp01((r - 0.3) / 0.3);
    };
    taps.forEach((p) => sfx('click', t0 + p.t, { gain: 0.6 }));
    return { SX, SY };
  }

  // rack(a, t, { blur, dim, dur, back }) — pull focus off a picture (pic / bleed / panel) at t: it softens and darkens
  // so the number or line landing over it owns the frame; `back` pulls focus back at that time
  function rack(a, t, o = {}) {
    const b = o.blur ?? 7, dim = o.dim ?? 0.25, d = o.dur ?? 0.45, prev = a.it.tick;
    a.it.tick = (tt) => {
      if (prev) prev(tt);
      let k = ease.io(clamp01((tt - t) / d));
      if (o.back != null) k *= 1 - ease.io(clamp01((tt - o.back) / d));
      a.el.style.filter = k > 0.001 ? `blur(${(b * k).toFixed(2)}px) brightness(${(1 - dim * k).toFixed(3)})` : '';
    };
    return a;
  }

  // progress(chapters, o) — a subtle chapter bar that tells the viewer how far along the story is
  // (REVENUE → COSTS → PROFIT). It sits above the cards, so it stays put through every cut, zoom and whip, and takes
  // the colours of the card under it: the current chapter fills in the card's accent (yellow on dark, crimson on
  // paper) from its start to the next chapter's, finished chapters stay full, the next ones wait as a faint track.
  //   chapters: [['Revenue', t], ['Costs', t], ['Profit', t]] or [{ label, t }] — t is the chapter's first spoken word
  //   o: { end (when it leaves, default the narration's end: pass the outro start), t (when it arrives, default the
  //        first chapter), hide: [[t0, t1], …] (cards it should stay off, e.g. a full-screen chart), pos: 'top' |
  //        'bottom' (bottom in landscape only), x, y, w, size, even: false (widths follow the chapters' lengths),
  //        sound: true (a soft click as each chapter starts) }
  function progress(chapters, o = {}) {
    const list = chapters.map((ch) => (Array.isArray(ch) ? { label: ch[0], t: ch[1] } : { ...ch }));
    if (list.length < 2) throw new Error('progress: give at least two chapters');
    list.forEach((ch, k) => {
      if (typeof ch.t !== 'number' || !isFinite(ch.t)) throw new Error(`progress: chapter "${ch.label}" has no start time`);
      if (k && ch.t <= list[k - 1].t) throw new Error(`progress: chapter "${ch.label}" starts before "${list[k - 1].label}" — keep them in time order`);
    });
    const maxN = LAND ? 7 : 5;
    if (list.length > maxN) CS.warn(`progress: ${list.length} chapters — more than ${maxN} won't read at a glance; group them`);
    const bottom = o.pos === 'bottom';
    if (bottom && !LAND) throw new Error("progress: pos 'bottom' is for long-form only — on a Short YouTube's own bar, title and Subscribe button sit there");
    const end = o.end ?? CS.TL.duration, start = o.t ?? list[0].t, hide = o.hide || [];
    if (end <= list[list.length - 1].t) throw new Error('progress: end comes before the last chapter starts');
    // Short: under the watermark, above the kicker, left of the search / menu icons (x ≤ 900).
    // Long-form: top right, balancing the watermark on the left (or along the foot with pos: 'bottom').
    const w = o.w ?? (LAND ? 980 : SAFE.railX - M), x = o.x ?? (LAND ? W - M - w : M);
    let size = o.size ?? (LAND ? 19 : 24);
    const y = o.y ?? (LAND ? (bottom ? 1030 : 38) : 134), barH = LAND ? 5 : 6, gap = o.gap ?? (LAND ? 10 : 12);
    const lens = list.map((ch, k) => (list[k + 1] ? list[k + 1].t : end) - ch.t), total = lens.reduce((a, b) => a + b, 0);
    const free = w - gap * (list.length - 1);
    const widths = o.even === false ? lens.map((l) => Math.max(free * 0.12, (free * l) / total)) : list.map(() => free / list.length);
    const k2 = free / widths.reduce((a, b) => a + b, 0);
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: size * 1.5 + barH + 'px', pointerEvents: 'none', display: 'none' });
    document.body.insertBefore(el, document.getElementById('grain'));
    let left = 0;
    const segs = list.map((ch, k) => {
      const sw = widths[k] * k2;
      const seg = document.createElement('div');
      Object.assign(seg.style, { position: 'absolute', left: left + 'px', top: 0, width: sw + 'px', height: '100%' });
      left += sw + gap;
      const lb = document.createElement('div');
      Object.assign(lb.style, { position: 'absolute', left: 0, top: 0, font: `800 ${size}px Inter`, letterSpacing: '.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', transformOrigin: '0 50%' });
      lb.textContent = ch.label;
      const tr = document.createElement('div');
      Object.assign(tr.style, { position: 'absolute', left: 0, right: 0, top: Math.round(size * 1.5) + 'px', height: barH + 'px', borderRadius: barH + 'px', overflow: 'hidden' });
      const fill = document.createElement('div');
      Object.assign(fill.style, { position: 'absolute', left: 0, top: 0, bottom: 0, width: '0%', borderRadius: barH + 'px' });
      tr.appendChild(fill); seg.append(lb, tr); el.appendChild(seg);
      return { ch, sw, lb, tr, fill, next: list[k + 1] ? list[k + 1].t : end };
    });
    // labels are one word each; shrink them all alike if one is too wide for its segment
    el.style.display = '';
    const ratio = Math.min(1, ...segs.map((s) => (s.sw - (LAND ? 14 : 18)) / Math.max(1, s.lb.scrollWidth)));
    el.style.display = 'none';
    if (ratio < 1) {
      size = Math.floor(size * ratio);
      segs.forEach((s) => { s.lb.style.fontSize = size + 'px'; });
      if (ratio < 0.8) CS.warn(`progress: labels shrunk to ${size}px to fit — use one short word per chapter ("COSTS", not "WHERE THE MONEY GOES")`);
    }
    if (o.sound) list.slice(1).forEach((ch) => sfx('click', ch.t, { gain: 0.35 }));
    CS.chromeText(el);                                                  // `cs check`: no card reuses a chapter label
    CS.overlay((t, card) => {
      let op = clamp01((t - start) / 0.3) * clamp01((end - t) / 0.3);
      for (const [a, b] of hide) op *= 1 - clamp01((t - a + 0.25) / 0.25) * clamp01((b - t) / 0.25);
      if (op <= 0.001 || !card) { el.style.display = 'none'; return; }
      const th = card.th, dark = th.dark;
      el.style.display = '';
      el.style.opacity = op.toFixed(3);
      segs.forEach((s) => {
        const done = t >= s.next, now = !done && t >= s.ch.t;
        const frac = done ? 1 : now ? clamp01((t - s.ch.t) / (s.next - s.ch.t)) : 0;
        s.fill.style.width = (frac * 100).toFixed(2) + '%';
        s.fill.style.background = now ? th.acc : th.fg;
        s.fill.style.opacity = now ? '1' : '0.7';
        s.fill.style.boxShadow = now && dark ? `0 0 12px ${th.acc}99` : 'none';
        s.tr.style.background = dark ? 'rgba(255,255,255,.22)' : 'rgba(18,18,18,.14)';
        s.lb.style.color = th.fg;
        s.lb.style.opacity = now ? '1' : done ? '0.6' : '0.38';
        s.lb.style.textShadow = dark ? '0 2px 10px rgba(0,0,0,.65)' : 'none';
        const v = (t - s.ch.t) / 0.4;
        s.lb.style.transform = v > 0 && v < 1 ? `scale(${(1 + 0.08 * Math.sin(Math.PI * v)).toFixed(4)})` : '';
      });
    });
    return { el, chapters: list };
  }


  // ── the poster hook: a Short / video opens on its main thumbnail come alive ─────────────────────────────────────
  // K(0, 'paper', { full: true, poster: true }); posterPage(0); posterClaim(…); moneyTag(…); scene(…); prop(…); note(…);
  // then arrow(), ring(), stamp() land on the spoken words. Hierarchy: claim → money → the real place (proof) → notes → stamp.
  const POSTER = { INK: '#141414', RED: '#C8102E', GREEN: '#17B07C' };
  // posterPage(t): the white page with a faint grid, behind everything on the card
  const posterPage = (t = st.CT) => box(0, 0, W, H, `<div style="width:${W}px;height:${H}px;background:#FFFFFF;background-image:linear-gradient(rgba(20,20,40,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(20,20,40,.045) 1px,transparent 1px);background-size:28px 28px"></div>`, { t, anim: 'none', free: true });
  // posterClaim(line1, line2, { t, y, size1, size2 }): the claim, two Anton lines — black over red — centred in the safe width
  function posterClaim(l1, l2, o = {}) {
    const x = o.x ?? 72, w = o.w ?? W - 2 * x, s1 = o.size1 ?? (LAND ? 84 : 116), s2 = o.size2 ?? (LAND ? 104 : 130);
    return box(x, o.y ?? (LAND ? 40 : 210), w, Math.round((s1 + s2) * 1.05), `<div style="width:${w}px;text-align:${o.align || 'center'};font-family:Anton;line-height:1.02;letter-spacing:.005em">
      <div style="font-size:${s1}px;color:${POSTER.INK}">${l1}</div><div style="font-size:${s2}px;color:${POSTER.RED}">${l2}</div></div>`, { t: o.t ?? st.CT, anim: o.anim || 'none' });
  }
  // moneyTag(text, { t, y, size, rot }): the green money tag ("STILL KEEPS ₹1,85,000 / MONTH")
  function moneyTag(text, o = {}) {
    const x = o.x ?? 72, w = o.w ?? W - 2 * x, sz = o.size ?? (LAND ? 46 : 62);
    return box(x, o.y ?? (LAND ? 250 : 548), w, Math.round(sz * 1.5), `<div style="width:${w}px;text-align:${o.align || 'center'}"><span style="display:inline-block;font:400 ${sz}px Anton;color:#fff;background:${o.color || POSTER.GREEN};padding:.08em .4em .04em;border-radius:.2em;box-shadow:0 8px 0 rgba(0,0,0,.18);transform:rotate(${o.rot ?? -2}deg)">${text}</span></div>`, { t: o.t ?? st.CT, anim: o.anim || 'none' });
  }
  // scene(src, { t, x, y, w, h, pos, framed, tag, push }): the real place. On the poster page it fades into the white
  // (radial mask, free of the safe-area check); framed: true gives a rounded photo with a border for dark cards.
  // It pushes in slowly (push: zoom over 9 s). Counts as a photo for the first-5-s check.
  function scene(src, o = {}) {
    const x = o.x ?? (o.framed ? 72 : -40), y = o.y ?? 640, w = o.w ?? (o.framed ? 828 : W + 80), h = o.h ?? 830, t0 = o.t ?? st.CT;
    const mask = o.framed ? '' : '-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 64%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 64%,transparent 100%);';
    const frame = o.framed ? 'border-radius:28px;box-shadow:0 30px 60px rgba(0,0,0,.55);border:4px solid rgba(255,255,255,.2);' : '';
    const tag = o.tag ? `<div style="position:absolute;right:${o.framed ? 14 : 120}px;bottom:${o.framed ? 12 : 40}px;font:700 20px Inter;color:#fff;background:rgba(200,16,46,.9);padding:4px 10px;border-radius:6px;letter-spacing:.04em;text-transform:uppercase">${o.tag}</div>` : '';
    const a = box(x, y, w, h, `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;${mask}${frame}">
      <img class="sc" src="${src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${o.pos || '50% 50%'};filter:${o.framed ? 'none' : 'brightness(1.08) saturate(1.35) contrast(1.05)'};transform-origin:45% 50%">${tag}</div>`, { t: t0, anim: o.anim || (o.framed ? 'fade' : 'none'), free: !o.framed });
    const im = a.el.querySelector('.sc'), push = o.push ?? 0.07;
    a.it.tick = (t) => { im.style.transform = `scale(${(1.02 + push * clamp01((t - t0) / 9)).toFixed(4)})`; };
    CS.mark('photo');
    return a;
  }
  // prop(src, { t, x, y, w, h, enter: 'none' | 'pop' | 'drive', from, rim }): a cut-out on the scene — a bus that drives
  // in (from px to the right, 0.75 s), a plate that pops; rim: true adds a thin white rim. Returns the item plus its box.
  function prop(src, o = {}) {
    const rim = o.rim ? 'drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) ' : '';
    const t0 = o.t ?? st.CT, enter = o.enter || 'none', from = o.from ?? 560;
    const a = box(o.x, o.y, o.w, o.h, `<img class="pp" src="${src}" style="width:${o.w}px;height:${o.h}px;object-fit:contain;filter:${rim}drop-shadow(0 16px 14px rgba(0,0,0,.45));opacity:${enter === 'none' ? 1 : 0}">`, { t: enter === 'none' ? t0 : st.CT, anim: 'none', free: o.free });
    const im = a.el.querySelector('.pp');
    if (enter === 'drive') {
      a.it.tick = (t) => { const u = ease.out(clamp01((t - t0) / 0.75)); im.style.opacity = t >= t0 ? 1 : 0; im.style.transform = `translateX(${((1 - u) * from).toFixed(1)}px) rotate(${((1 - u) * -2).toFixed(2)}deg)`; };
      CS.sfx('whoosh', t0, { gain: 0.6 }); CS.sfx('pop', t0 + 0.7, { gain: 0.35 });
    } else if (enter === 'pop') {
      a.it.tick = (t) => { const u = clamp01((t - t0) / 0.25); im.style.opacity = u.toFixed(2); im.style.transform = `scale(${(0.6 + 0.4 * ease.out(u) + 0.12 * Math.sin(Math.PI * u)).toFixed(3)})`; };
      CS.sfx('pop', t0, { gain: 0.45 });
    }
    CS.mark('photo');
    return { a, x: o.x, y: o.y, w: o.w, h: o.h, cx: o.x + o.w / 2, cy: o.y + o.h / 2 };
  }
  // note(text, { t, x, y, size, color }): a handwritten note — dark ink on the poster page, white with a shadow on dark
  function note(text, o = {}) {
    const dark = st.TH && st.TH.dark && !o.color;
    const l = line(text, { font: 'hand', size: o.size ?? 62, color: o.color || (dark ? WHITE : POSTER.INK), ...o });
    if (dark) l.el.style.textShadow = '0 3px 10px rgba(0,0,0,.9), 0 0 3px rgba(0,0,0,.9)';
    return l;
  }

  // blackout(t) — how a Short ends: a hard cut to pure black on the last spoken word, no logo end card, music cut with
  // it (cs new … --tail 0.4). The checks skip this card, and cs build doesn't count it as a black stretch.
  const blackout = (t) => {
    const c = K(t, 'black', { watermark: false, quiet: true, final: true });
    CS.sfx('stop', t, { gain: 0, dur: 30 });
    return c;
  };

  // storyboard(fn): CS.storyboard that also waits for every image the DOCU helpers added
  const storyboard = (fn) => CS.storyboard(async () => { await fn(); await Promise.all(imgs); });
  // the box() scenes call directly: a hand-built graphic (the helpers above use box itself and don't count)
  const userBox = (...args) => { CS.mark('graphic'); return box(...args); };

  window.DOCU = {
    storyboard, K, headline, box: userBox, pan, pic, bleed, chip, arrow, num, counter, source, svgIcon, rack, carry: CS.carry, hush: CS.hush,
    dominoes, tchart, series, scale, panel, check, ticker, phoneCapture, progress, blackout,
    posterPage, posterClaim, moneyTag, scene, prop, note, POSTER,
    NEVER, PAST, COLORS: { RED, GREEN, YEL, WHITE, MUTED },
    get TH() { return st.TH; }, get CT() { return st.CT; },
  };
})();
