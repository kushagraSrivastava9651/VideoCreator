// Shorts (1080 × 1920) layout reference: every DOCU helper placed inside the Shorts safe area. Coordinates, not a story:
// the times are placeholders. Zones: watermark y 92 · progress() bar y 134–170 (optional) · kicker y 236 · headline from ~296 (2 lines, ≤ y 600) ·
// media y 620–1300 · everything below y 880 stays left of x 900 (like / comment column) · nothing below y 1480.
const CS = window.CS, D = window.DOCU;
const { kicker, T, seg, music } = CS;
const { K, headline, bleed, chip, counter, source, dominoes, tchart, series, panel, check, ticker, phoneCapture, NEVER, PAST } = D;
const { RED, GREEN, YEL } = D.COLORS;
D.storyboard(async () => {
  const S = (id) => seg(id).start;
  music(0, 'intro');
  K(0, 'ink');
  bleed('clip:seoul_view', { tag: 'Seoul (file footage)' });
  kicker('28 February 2026', { t: 0 });
  headline('the first missiles\nhit *iran.*', { t: 0, stagger: 0, size: 120 });
  counter([[0.5, 0], [4, -7.57]], { fmt: (v) => 'KOSPI ' + (v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%', x: 72, y: 760, size: 120, color: RED, glow: 'rgba(229,56,59,.5)' });
  ticker([['NIFTY 50', '22,331 · 30 MAR', false], ['BRENT', '~$110', false]], { t: 0 });
  let c = S('S2') - 0.1;
  K(c, 'navy');
  kicker('Five dominoes', { t: c });
  headline('each one knocks\nover the *next.*', { t: c, stagger: 0.1, size: 104 });
  dominoes({ t: c, labels: ['OIL', 'RUPEE', 'FPIs', 'FED', 'AI'], icons: ['droplet', 'indian-rupee', 'globe', 'landmark', 'cpu'], falls: [c + 0.5, c + 0.8, c + 1.1, null, null], hi: 3 });
  c = S('S4') - 0.1;
  K(c, 'paper');
  kicker('Nifty 50 · 2026', { t: c });
  headline('down *15%*\nby 30 march.', { t: c, size: 104 });
  tchart({ t: c, x: 72, y: 620, w: 828, h: 700, xmin: 0, xmax: 10, ymin: 20000, ymax: 28000, yticks: [22000, 24000, 26000], padL: 130,
    xticks: [[0.5, 'Jan'], [3, 'Mar'], [6.5, 'Jul'], [9.6, 'Oct']], pts: [{ x: 0.3, y: 26373, label: '26,373', sub: 'Jan', at: c + 0.3, dx: 60 }, { x: 2.97, y: 22331, label: '22,331', sub: '30 Mar', at: c + 1.5, pos: 'below' }] });
  source('Nifty 50 closing levels, NSE', c + 0.5);
  c = S('S5') - 0.1;
  K(c, 'navy');
  kicker('US 10-year yield', { t: c });
  headline('a *magnet*\nfor money.', { t: c, size: 104 });
  series({ t: c, x: 72, y: 640, w: 828, h: 560, xmin: 0, xmax: 9.8, ymin: 3.8, ymax: 5.5, yticks: [4, 4.5, 5], fmtY: (v) => v.toFixed(1) + '%', color: YEL, title: 'DAILY · FRED',
    pts: [[0, 4.19], [2, 4.06], [4, 4.45], [6, 4.48], [8, 4.78], [9.1, 5.31], [9.6, 5.12]], t0: c + 0.2, t1: c + 3, refs: [{ y: 5.2, label: '5.2%', color: RED, at: c + 1 }], end: { x: 9.1, y: 5.31, label: '5.31%', at: c + 3 } });
  c = S('S8') - 0.1;
  K(c, 'ink');
  headline('they sold.\nwe *bought.*', { t: c, size: 120 });
  panel(72, 620, 400, 600, { t: c + 0.2, title: 'Foreign funds', value: 'SOLD', vcolor: RED, sub: '₹3.12 lakh cr', border: RED });
  panel(500, 620, 400, 600, { t: c + 0.4, title: 'Families', value: 'BOUGHT', vcolor: GREEN, vsize: 76, sub: '₹32,490 cr SIPs', border: GREEN });
  c = S('S10') - 0.1;
  K(c, 'cobalt');
  kicker('dhanhelp.in', { t: c });
  headline('try the\n*SIP calculator*', { t: c, size: 100 });
  phoneCapture({ id: 'sipcap', t: c });
  c = S('S12') - 0.1;
  K(c, 'navy');
  headline('discipline\n*pays.*', { t: c, size: 120 });
  check(72, 700, true, 'Keep SIPs going', c + 0.3, { size: 48 });
  check(72, 860, false, 'Avoid leverage', c + 0.6, { size: 48 });
  chip(72, 1020, 'trending-up', 'record SIPs', { t: c + 0.9, color: GREEN, icolor: GREEN });
  // the end of every Short: a hard cut to black on the last spoken word — no logo end card (cs new … --tail 0.4)
  D.blackout(seg('S13').end + 0.15);
});
