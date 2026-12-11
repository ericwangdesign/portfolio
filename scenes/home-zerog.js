// Zero gravity for the home page, shared by the F versions.
// EWZERO(root, bodies, { onMode }) makes each element in `bodies` a weightless object:
//   mode 'g'  gravity: every body springs back to its place in the layout and sits still.
//   mode 'z'  zero gravity: bodies lift off, drift, turn a little and bounce softly off the window's edges.
// Any body can be grabbed and thrown in either mode; grabbing one under gravity turns gravity off.
// Returns { set(mode), mode(), reset() }.
window.EWZERO = (root, bodies, opts = {}) => {
  const H = window.EWHOME, c = (v, m) => Math.max(-m, Math.min(m, v));
  let mode = 'g', held = null, last = null, moved = 0;
  const B = bodies.map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, w: 0, h: 0 }));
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
    if (m === 'z') B.forEach((b, i) => { // lift-off: a soft upward push, each its own way
      b.vy -= 0.5 + Math.random() * 0.7; b.vx += (Math.random() - 0.5) * 0.8; b.va += (Math.random() - 0.5) * 0.12; });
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
      } else {
        b.vx *= 0.995; b.vy *= 0.995; b.va *= 0.99;
        b.vx += Math.sin(performance.now() / 2400 + b.hx) * 0.002; b.vy += Math.cos(performance.now() / 3100 + b.hy) * 0.002; // air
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
