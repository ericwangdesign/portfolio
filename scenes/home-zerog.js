// Zero gravity for the home page, shared by the F versions.
// EWZERO(root, bodies, { onMode }) makes each element in `bodies` a weightless object:
//   mode 'g'  gravity: every body springs back to its place in the layout and sits still.
//   mode 'z'  zero gravity: every body lifts off on its own and floats on a loose tether around its place in the
//             sentence (a few pixels, a few degrees), so each word moves by itself but the lines still read.
// Any body can be grabbed and thrown in either mode; grabbing one under gravity turns gravity off. A thrown word
// sails off, bounces softly off the window's edges, and the tether brings it back to its place over a few seconds.
// Returns { set(mode), mode(), reset() }.
window.EWZERO = (root, bodies, opts = {}) => {
  const H = window.EWHOME, c = (v, m) => Math.max(-m, Math.min(m, v));
  let mode = 'g', held = null, last = null, moved = 0;
  // each body floats on its own slow orbit: its own phase and speeds, so no two words move together
  const B = bodies.map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, w: 0, h: 0,
    ph: Math.random() * 6.28, sx: .25 + Math.random() * .25, sy: .2 + Math.random() * .25, sa: .15 + Math.random() * .2 }));
  // how far a word strays from its place while floating: small enough that the sentence always reads
  const AX = 2, AY = 6, AA = 3.5, LIFT = -10; // sideways stays small so neighbours never touch
  // where each body sits in the layout, in the scene's own pixels (the stage draws it zoomed)
  const measure = () => {
    B.forEach(b => b.el.style.transform = '');
    const r0 = root.getBoundingClientRect(), k = r0.width / root.offsetWidth || 1;
    B.forEach(b => { const r = b.el.getBoundingClientRect(); b.hx = (r.left - r0.left) / k; b.hy = (r.top - r0.top) / k; b.w = r.width / k; b.h = r.height / k; });
    draw();
  };
  const draw = () => B.forEach(b => { b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.a.toFixed(2)}deg)`; });
  const set = m => {
    if (m === mode) return; mode = m;
    if (m === 'z') B.forEach(b => { // lift-off: a soft upward push, each its own way
      b.vy -= 0.4 + Math.random() * 0.4; b.vx += (Math.random() - 0.5) * 0.3; b.va += (Math.random() - 0.5) * 0.15; });
    root.dataset.mode = m; opts.onMode && opts.onMode(m);
  };
  const reset = () => { B.forEach(b => Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 })); mode = 'z'; set('g'); measure(); };
  B.forEach(b => {
    b.el.addEventListener('pointerdown', e => {
      const [px, py] = H.local(root, e); held = { b, dx: px - b.x, dy: py - b.y, t: e.target }; last = [px, py, performance.now()]; moved = 0;
      b.el.setPointerCapture(e.pointerId); b.el.classList.add('held'); e.preventDefault();
    });
    b.el.addEventListener('pointermove', e => {
      if (!held || held.b !== b) return;
      const [px, py] = H.local(root, e), t = performance.now(), dt = Math.max(8, t - last[2]);
      moved += Math.hypot(px - last[0], py - last[1]);
      if (moved > 4 && mode === 'g') set('z');
      if (mode === 'z') { b.vx = (px - last[0]) / dt * 16; b.vy = (py - last[1]) / dt * 16; b.x = px - held.dx; b.y = py - held.dy; }
      last = [px, py, t];
    });
    const drop = e => {
      if (!held || held.b !== b) return; const t = held.t; held = null; b.el.classList.remove('held');
      b.vx = c(b.vx, 30); b.vy = c(b.vy, 30); b.va = c(b.va + b.vx * 0.01, 0.4);
      if (moved <= 4 && opts.onTap) opts.onTap(b, t);
    };
    b.el.addEventListener('pointerup', drop); b.el.addEventListener('pointercancel', drop);
  });
  const tick = () => {
    if (!root.isConnected) return;
    const W = root.offsetWidth, Hh = root.offsetHeight;
    B.forEach(b => {
      if (held && held.b === b && mode === 'z') return;
      if (mode === 'g') { // back to its place: a quick spring with one small bounce
        b.vx = (b.vx - b.x * 0.06) * 0.8; b.vy = (b.vy - b.y * 0.06) * 0.8; b.va = (b.va - b.a * 0.06) * 0.8;
      } else { // a loose tether to the word's own drifting spot near its place
        const t = performance.now() / 1000;
        const tx = Math.sin(t * b.sx + b.ph) * AX, ty = LIFT + Math.cos(t * b.sy + b.ph * 1.3) * AY, ta = Math.sin(t * b.sa + b.ph * 0.7) * AA;
        b.vx = (b.vx + (tx - b.x) * 0.004) * 0.975; b.vy = (b.vy + (ty - b.y) * 0.004) * 0.975; b.va = (b.va + (ta - b.a) * 0.003) * 0.96;
        const L = b.hx + b.x, T = b.hy + b.y;
        if (L < 8) { b.x = 8 - b.hx; b.vx = Math.abs(b.vx) * 0.6; } if (L + b.w > W - 8) { b.x = W - 8 - b.w - b.hx; b.vx = -Math.abs(b.vx) * 0.6; }
        if (T < 8) { b.y = 8 - b.hy; b.vy = Math.abs(b.vy) * 0.6; } if (T + b.h > Hh - 8) { b.y = Hh - 8 - b.h - b.hy; b.vy = -Math.abs(b.vy) * 0.6; }
      }
      b.x += b.vx; b.y += b.vy; b.a = c(b.a + b.va, 12);
    });
    draw(); requestAnimationFrame(tick);
  };
  measure(); if (document.fonts) document.fonts.ready.then(measure);
  new ResizeObserver(() => { if (mode === 'g') measure(); }).observe(root);
  root.dataset.mode = 'g'; requestAnimationFrame(tick);
  return { set, mode: () => mode, reset };
};
