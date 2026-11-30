// Storyboard — replace this with the real one. See references/api.md and assets/example-morning-water/scenes.js.
const { W, H, C, T, Wd, seg, scene, actor, floor, chapter, word, caption, sfx, music } = E;
const end = E.TL.duration;

scene(0, Math.max(0, end - 3.5), { bg: C.bg }, () => {
  floor(H * 0.66);
  const a = actor(W / 2, H * 0.66, { s: 1.5, expr: 'neutral' }).show(0.1, 'fade');
  a.expr(end * 0.5, 'smile');
});
music(0, 'calm');

// ---- SUBSCRIBE (keep on every video — the user's standing request) ------------------------------------------------
// 1) Mid-video nudge: ONE small red "SUBSCRIBE" pill under the rail for ~2–3 s at the curiosity gap ("but why?",
//    ≈ 55–65 % in), never during the hook. Set tN0 / tN1 on real words: T('S11', 'why') + 0.2 … T('S12', 'imported').
{
  const tN0 = end * 0.58, tN1 = tN0 + 2.6;
  E.onHud(() => E.node(860, 250, {}, () => {
    E.rrect(-150, -34, 300, 68, 34, { fill: '#FF0000', glow: '#FF0000', gs: 8 });
    E.path('M -118,8 C -118,-12 -112,-18 -104,-18 C -96,-18 -90,-12 -90,8 L -86,12 L -122,12 Z', { fill: '#fff' });
    E.text('SUBSCRIBE', 26, 11, { size: 34, color: '#fff', weight: 800 });
  }).show(tN0, 'slideL', 0.22).pulse(tN0 + 0.4, tN1 - 0.3, 0.06, 1.5).hide(tN1, 'fade', 0.2));
  sfx('pop', tN0, { gain: 0.5 });
}
// 2) The last shot: the Subscribe end card. The script's last line is "Subscribe for more daily health tips."
//    Set tS = cut(seg('S<last>').start) and tTap on the channel name / "simply" (e.g. T('S20', 'money') - 0.1).
{
  const tS = Math.max(0, end - 3.5), tTap = end - 2.2;
  scene(tS, end, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
    floor(1400);
    const a = actor(200, 1400, { s: 1.25, pose: 'wave', expr: 'happy' });
    a.pose(tTap - 0.6, 'point', 0.25).pose(tTap + 0.4, 'cheer', 0.25).expr(tTap + 0.4, 'excited');
    E.subscribeCard(480, 760, tS + 0.05, tTap, { channel: '<channel name>', line: 'little habits, big changes', avatar: '♥', avatarFrom: '#7BE38A', avatarTo: '#2F8F7A', color: C.teal });
    music(tS, 'end');
  });
}

E.finalize();
