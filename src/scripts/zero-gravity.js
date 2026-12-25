// Zero gravity for the home page. Tap "Antigravity" and every word lifts off and floats near its place in the
// sentence; tap it again and they settle back. Any word can be grabbed and thrown: it bounces off the window's
// edges and drifts home. Grabbing a word also turns gravity off.
const GAP = 10; // how much further apart the words of a line sit while floating
const AX = 2, AY = 6, AA = 3.5, LIFT = -10; // drift: sideways px, up-and-down px, degrees, and the lift-off height
const EDGE = 8, ROOM = 12; // px kept clear of the window's edge: by a thrown word, by a floating line
const STEP = 1000 / 60; // the physics runs at 60 steps a second whatever the screen's refresh rate

const root = document.querySelector("main");
const key = root.querySelector(".key");
const clamp = (v, m) => Math.max(-m, Math.min(m, v));

const words = [...root.querySelectorAll(".w")].map((el) => ({
  el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, w: 0, h: 0, fs: 16, ox: 0, away: false,
  // each word drifts on its own phase and speeds, so no two move together
  ph: Math.random() * 6.28, sx: 0.25 + Math.random() * 0.25, sy: 0.2 + Math.random() * 0.25, sa: 0.15 + Math.random() * 0.2,
}));

let floating = false, held = null, last = null, moved = 0, clock = 0, before = 0, raf = 0;

const draw = () => words.forEach((b) => {
  b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.a.toFixed(2)}deg)`;
});

// Where each word sits in the layout, and how far each line can open up while floating.
const measure = () => {
  words.forEach((b) => (b.el.style.transform = ""));
  words.forEach((b) => {
    const r = b.el.getBoundingClientRect();
    b.hx = r.left; b.hy = r.top; b.w = r.width; b.h = r.height;
    b.fs = parseFloat(getComputedStyle(b.el).fontSize);
  });
  const W = root.offsetWidth, rows = [];
  [...words].sort((p, q) => p.hy - q.hy || p.hx - q.hx).forEach((b) => {
    const r = rows.at(-1);
    if (r && Math.abs(r[0].hy - b.hy) < b.h / 2) r.push(b); else rows.push([b]);
  });
  rows.forEach((r) => {
    r.sort((p, q) => p.hx - q.hx);
    const n = r.length - 1, L = r[0].hx, R = r[n].hx + r[n].w;
    const g = n ? Math.min(GAP, Math.max(0, (W - 2 * ROOM - R + L) / n)) : 0, t = g * n;
    const at = t ? Math.max(ROOM - L, Math.min(W - ROOM - R - t, -t / 2)) : 0;
    r.forEach((b, i) => (b.ox = at + g * i));
  });
  draw();
};

// The box a word's letters fill, grown a little for its tilt.
const half = (b) => {
  const r = (Math.abs(b.a) * Math.PI) / 180, w = b.w / 2, h = b.fs * 0.46;
  return [w * Math.cos(r) + h * Math.sin(r), h * Math.cos(r) + w * Math.sin(r)];
};

// Floating words never sit on each other: two that touch ease apart, sideways if they share a line, up and down if
// they don't, always towards their own side, so the sentence keeps its order. A word that's held or still flying
// home passes through until it's close.
const apart = () => {
  words.forEach((b) => {
    b.away = held?.b === b || Math.hypot(b.x - b.ox, b.y - LIFT) > (b.away ? 16 : 40);
  });
  for (let n = 0; n < 6; n++) for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
    const p = words[i], q = words[j];
    if (p.away || q.away) continue;
    const [pw, ph] = half(p), [qw, qh] = half(q);
    const hx = q.hx + q.w / 2 - p.hx - p.w / 2, hy = q.hy + q.h / 2 - p.hy - p.h / 2;
    const dx = hx + q.x - p.x, dy = hy + q.y - p.y, sw = pw + qw + 0.5, sh = ph + qh + 0.5;
    if (Math.abs(dx) >= sw || Math.abs(dy) >= sh) continue;
    const row = Math.abs(hy) < Math.min(p.h, q.h) / 2, k = row ? "x" : "y", v = row ? "vx" : "vy";
    const dir = Math.sign(row ? hx : hy) || 1;
    const m = Math.min((row ? sw - dir * dx : sh - dir * dy) / 2, 0.4) * dir;
    p[k] -= m; q[k] += m;
    if ((q[v] - p[v]) * dir < 0) p[v] = q[v] = (p[v] + q[v]) / 2;
  }
};

const step = () => {
  clock += STEP / 1000;
  const W = root.offsetWidth, H = root.offsetHeight;
  words.forEach((b) => {
    if (held?.b === b && floating) return;
    if (!floating) { // back to its place: a quick spring with one small bounce
      b.vx = (b.vx - b.x * 0.06) * 0.8; b.vy = (b.vy - b.y * 0.06) * 0.8; b.va = (b.va - b.a * 0.06) * 0.8;
    } else { // a loose tether to the word's own drifting spot
      const tx = b.ox + Math.sin(clock * b.sx + b.ph) * AX;
      const ty = LIFT + Math.cos(clock * b.sy + b.ph * 1.3) * AY;
      const ta = Math.sin(clock * b.sa + b.ph * 0.7) * AA;
      b.vx = (b.vx + (tx - b.x) * 0.004) * 0.975;
      b.vy = (b.vy + (ty - b.y) * 0.004) * 0.975;
      b.va = (b.va + (ta - b.a) * 0.003) * 0.96;
      const L = b.hx + b.x, T = b.hy + b.y;
      if (L < EDGE) { b.x = EDGE - b.hx; b.vx = Math.abs(b.vx) * 0.6; }
      if (L + b.w > W - EDGE) { b.x = W - EDGE - b.w - b.hx; b.vx = -Math.abs(b.vx) * 0.6; }
      if (T < EDGE) { b.y = EDGE - b.hy; b.vy = Math.abs(b.vy) * 0.6; }
      if (T + b.h > H - EDGE) { b.y = H - EDGE - b.h - b.hy; b.vy = -Math.abs(b.vy) * 0.6; }
    }
    b.x += b.vx; b.y += b.vy; b.a = clamp(b.a + b.va, 12);
  });
  if (floating) apart();
};

const settled = () => words.every((b) =>
  Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.a) < 0.05 && Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) < 0.02);

const tick = (now) => {
  let due = Math.min(5, Math.floor((now - before) / STEP)); // a tab coming back doesn't replay what it missed
  before = due === 5 ? now : before + due * STEP;
  while (due-- > 0) step();
  if (!floating && settled()) { // at rest: nothing runs until the next tap
    words.forEach((b) => Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 }));
    words.forEach((b) => (b.el.style.transform = ""));
    raf = 0;
    return;
  }
  draw();
  raf = requestAnimationFrame(tick);
};
const run = () => { if (!raf) { before = performance.now(); raf = requestAnimationFrame(tick); } };

const set = (on) => {
  if (on === floating) return;
  floating = on;
  root.toggleAttribute("data-floating", on);
  key.setAttribute("aria-pressed", String(on));
  if (on) words.forEach((b) => { // lift-off: a soft upward push, each its own way
    b.vy -= 0.4 + Math.random() * 0.4; b.vx += (Math.random() - 0.5) * 0.3; b.va += (Math.random() - 0.5) * 0.15;
  });
  run();
};

words.forEach((b) => {
  b.el.addEventListener("pointerdown", (e) => {
    if (held || e.button) return;
    held = { b, id: e.pointerId, dx: e.clientX - b.x, dy: e.clientY - b.y };
    last = [e.clientX, e.clientY, performance.now()]; moved = 0;
    b.el.setPointerCapture(e.pointerId); b.el.classList.add("held");
  });
  b.el.addEventListener("pointermove", (e) => {
    if (held?.b !== b || held.id !== e.pointerId) return;
    const now = performance.now(), dt = Math.max(8, now - last[2]);
    moved += Math.hypot(e.clientX - last[0], e.clientY - last[1]);
    if (moved > 4) set(true);
    if (floating && moved > 4) {
      b.vx = ((e.clientX - last[0]) / dt) * 16; b.vy = ((e.clientY - last[1]) / dt) * 16;
      b.x = e.clientX - held.dx; b.y = e.clientY - held.dy;
    }
    last = [e.clientX, e.clientY, now];
  });
  const drop = (e) => {
    if (held?.b !== b || held.id !== e.pointerId) return;
    held = null; b.el.classList.remove("held");
    b.vx = clamp(b.vx, 30); b.vy = clamp(b.vy, 30); b.va = clamp(b.va + b.vx * 0.01, 0.4);
    if (e.type === "pointerup" && moved <= 4 && b.el === key) set(!floating);
  };
  b.el.addEventListener("pointerup", drop);
  b.el.addEventListener("pointercancel", drop);
});

// The keyboard, and screen readers (whose clicks come without a pointer).
key.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  if (!e.repeat) set(!floating);
});
key.addEventListener("click", (e) => { if (e.detail === 0) set(!floating); });

measure();
document.fonts?.ready.then(measure);
addEventListener("resize", measure);
