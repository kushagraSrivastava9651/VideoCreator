// The presenter alone on a transparent page — thumb.mjs photographs this for the thumbnail cut-out.
const { actor } = window.ACT;
const { storyboard, scene } = window.FX;
const p = (window.THUMB && window.THUMB.presenter) || {};
storyboard(() => {
  scene(0, 99, { x: 540, y: 898, z: 1 }, () => {
    actor('person', { x: 540, y: 1800, s: 1.25, look: window.WB.LOOK }).do(-2, p.gesture || 'shock').feel(-2, p.mood || 'shock');
  });
});
