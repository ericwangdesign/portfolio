{
const H = window.EWHOME;
SCENES.push({
  id: 'home-f', title: 'Home', version: 'F · Zero-g',
  note: 'The sentence has no weight. Grab it and throw it: it drifts, tilts a little, bounces softly off the edges and slowly floats home to the middle.',
  steps: [{ label: 'Float', dur: 6 }],
  html: `<p class="z">${H.LINE}</p>`,
  css: H.css + `
  .z { position: absolute; left: 0; top: 0; white-space: nowrap; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: none; will-change: transform; }
  .z.held { cursor: grabbing; }`,
  live(root) {
    const el = root.querySelector('.z'), c = (v, m) => Math.max(-m, Math.min(m, v));
    let x, y, vx = 0, vy = 0, a = 0, va = 0, held = null, last;
    const home = () => [(root.offsetWidth - el.offsetWidth) / 2, (root.offsetHeight - el.offsetHeight) / 2];
    const reset = () => { [x, y] = home(); vx = vy = a = va = 0; };
    reset(); if (document.fonts) document.fonts.ready.then(reset);
    el.addEventListener('pointerdown', e => { const [px, py] = H.local(root, e); held = { dx: px - x, dy: py - y }; last = [px, py, performance.now()]; el.setPointerCapture(e.pointerId); el.classList.add('held'); });
    el.addEventListener('pointermove', e => {
      if (!held) return; const [px, py] = H.local(root, e), t = performance.now(), dt = Math.max(8, t - last[2]);
      vx = (px - last[0]) / dt * 16; vy = (py - last[1]) / dt * 16; x = px - held.dx; y = py - held.dy; last = [px, py, t];
    });
    const drop = () => { if (!held) return; held = null; el.classList.remove('held'); vx = c(vx, 30); vy = c(vy, 30); va = c(vx * .01, .3); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    const tick = () => {
      if (!root.isConnected) return;
      if (!held) {
        const W = root.offsetWidth, Hh = root.offsetHeight, w = el.offsetWidth, h = el.offsetHeight, [hx, hy] = home();
        vx += (hx - x) * .0006; vy += (hy - y) * .0006; vx *= .992; vy *= .992; va += -a * .004; va *= .97;
        x += vx; y += vy; a = c(a + va, 8);
        if (x < 8) { x = 8; vx = Math.abs(vx) * .6; } if (x + w > W - 8) { x = W - 8 - w; vx = -Math.abs(vx) * .6; }
        if (y < 8) { y = 8; vy = Math.abs(vy) * .6; } if (y + h > Hh - 8) { y = Hh - 8 - h; vy = -Math.abs(vy) * .6; }
      }
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return reset;
  },
});
}
