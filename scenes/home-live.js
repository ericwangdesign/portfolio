// The home page as it is live since Dec 25, 2026 (src/pages/index.astro and src/scripts/zero-gravity.js, 8809f98),
// plus an idle float for the word Antigravity: what it does before anyone touches the page.
//
//   EWLIVE.html, EWLIVE.css     the page
//   EWLIVE.loose                the idle float that went live on Dec 29, with its settled values in .set
//   EWLIVE.run(root, idle)      the motion. idle is { pieces(root), pose(i, n, t, v), room(v) } or nothing (the page as it is live)
//
// The idle float lives on its own layer, inside the word: the word keeps its text where it is, without the live underline,
// and the letters you see are drawn over it in pieces. So the sentence never moves by a pixel, tapping and throwing
// work exactly as they do live, and the two motions add up instead of fighting.
{
const WORD = 'Antigravity.';
const spans = t => t.split(' ').map(w => w === WORD
  ? `<span class="w key" role="button" tabindex="0" aria-pressed="false">${w}</span>` : `<span class="w">${w}</span>`).join(' ');

window.EWLIVE = {
  html: `<main><p>${spans('Eric Wang is a designer at Google DeepMind building ' + WORD)}</p><p class="before">${spans('Previously at Google Maps.')}</p></main>`,
  css: `
  .scene { container-type: inline-size; background: #000; color: #fff; }
  main { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 4px; padding: 0 16px; overflow: hidden; font: 16px/1.2 "Geist", system-ui, -apple-system, sans-serif;
    letter-spacing: -0.01em; text-align: center; -webkit-font-smoothing: antialiased; }
  p { margin: 0; }
  .before { color: #8c8c8c; }
  .w { display: inline-block; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: none; }
  .w.held { cursor: grabbing; }
  .key { position: relative; cursor: pointer; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px;
    text-decoration-color: #5c5c5c; transition: text-decoration-color .15s; -webkit-tap-highlight-color: transparent; }
  .key:hover, [data-floating] .key { text-decoration-color: #fff; }
  .key:focus-visible { outline: 2px solid #4da6ff; outline-offset: 4px; border-radius: 2px; }
  /* with an idle float: the word's own text holds the place, the pieces are what you see, and there is no underline */
  .key.split { color: transparent; text-decoration: none; }
  .pc { position: absolute; top: 0; white-space: pre; color: #fff; pointer-events: none; }
  .pc.moves { will-change: transform; }
  @container (max-width: 600px) { main { line-height: var(--leading, 1.25); gap: 8px; padding: 0 40px; } p { max-width: 310px; } }`,

  run(scene, idle) {
    const GAP = 10, AX = 2, AY = 6, AA = 3.5, LIFT = -10, EDGE = 8, ROOM = 12, STEP = 1000 / 60;
    const root = scene.querySelector('main'), key = root.querySelector('.key');
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    const zoom = () => root.getBoundingClientRect().width / root.offsetWidth || 1; // the stage draws a design scaled
    const local = e => { const r = root.getBoundingClientRect(), k = zoom(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
    const words = [...root.querySelectorAll('.w')].map(el => ({
      el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, w: 0, h: 0, fs: 16, ox: 0, away: false,
      ph: Math.random() * 6.28, sx: .25 + Math.random() * .25, sy: .2 + Math.random() * .25, sa: .15 + Math.random() * .2 }));
    let floating = false, held = null, last = null, moved = 0, clock = 0, before = performance.now();

    /* ---- idle float ---- */
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let pcs = [], cut = '', age = 0, amount = 0, room = 0, leading = 0;
    // a tuner's value, or the settled one when a version has no tuner for it
    const val = k => { const n = parseFloat(scene.style.getPropertyValue('--' + k)); return isNaN(n) ? idle?.set?.[k] || 0 : n; };
    // Cut the word into pieces and lay each one exactly where its letters already sit, kerning included.
    const split = () => {
      key.querySelectorAll('.pc').forEach(n => n.remove());
      key.style.transform = '';
      const text = key.firstChild, k = zoom(), x0 = key.getBoundingClientRect().left, range = document.createRange();
      const runs = idle.pieces(scene);
      cut = runs.map(r => r.t).join('|'); key.classList.add('split');
      let at = 0;
      pcs = runs.map(r => {
        range.setStart(text, at); range.setEnd(text, at += r.t.length);
        const el = document.createElement('span');
        el.className = 'pc' + (r.still ? '' : ' moves'); el.textContent = r.t; el.setAttribute('aria-hidden', 'true');
        el.style.left = ((range.getBoundingClientRect().left - x0) / k).toFixed(3) + 'px';
        return { el, still: r.still };
      });
      pcs.forEach(p => key.append(p.el));
    };
    const idleStep = dt => {
      if (!idle) return;
      // Letters that spread need width: the word keeps it from the start, so the line is centred with them apart.
      const need = still.matches ? 0 : idle.room?.(val) || 0;
      if (need !== room || val('leading') !== leading) { room = need; leading = val('leading'); key.style.paddingRight = need + 'px'; measure(); }
      if (idle.pieces(scene).map(r => r.t).join('|') !== cut) { split(); draw(); }
      // The page opens at rest; after the wait the word comes loose over a second or two. A held or fully floating
      // word lets go of the idle float, since it already moves by its own rules.
      age += dt;
      const on = !still.matches && !floating && !held && age > val('wait');
      amount += ((on ? 1 : 0) - amount) * (1 - Math.exp(-dt / (on ? 0.7 : 0.2)));
      const mv = pcs.filter(p => !p.still);
      mv.forEach((p, i) => {
        const [x, y, a] = idle.pose(i, mv.length, age, val);
        p.el.style.transform = `translate(${(x * amount).toFixed(3)}px, ${(y * amount).toFixed(3)}px) rotate(${(a * amount).toFixed(3)}deg)`;
      });
    };

    /* ---- zero gravity, as live ---- */
    const draw = () => words.forEach(b => { b.el.style.transform = b.x || b.y || b.a ? `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.a.toFixed(2)}deg)` : ''; });
    const measure = () => {
      words.forEach(b => (b.el.style.transform = ''));
      const r0 = root.getBoundingClientRect(), k = zoom();
      words.forEach(b => { const r = b.el.getBoundingClientRect();
        b.hx = (r.left - r0.left) / k; b.hy = (r.top - r0.top) / k; b.w = r.width / k; b.h = r.height / k; b.fs = parseFloat(getComputedStyle(b.el).fontSize); });
      const W = root.offsetWidth, rows = [];
      [...words].sort((p, q) => p.hy - q.hy || p.hx - q.hx).forEach(b => {
        const r = rows.at(-1); if (r && Math.abs(r[0].hy - b.hy) < b.h / 2) r.push(b); else rows.push([b]); });
      rows.forEach(r => {
        r.sort((p, q) => p.hx - q.hx);
        const n = r.length - 1, L = r[0].hx, R = r[n].hx + r[n].w;
        const g = n ? Math.min(GAP, Math.max(0, (W - 2 * ROOM - R + L) / n)) : 0, t = g * n;
        const at = t ? Math.max(ROOM - L, Math.min(W - ROOM - R - t, -t / 2)) : 0;
        r.forEach((b, i) => (b.ox = at + g * i));
      });
      if (idle) split();
      draw();
    };
    const half = b => { const r = Math.abs(b.a) * Math.PI / 180, w = b.w / 2, h = b.fs * .46; return [w * Math.cos(r) + h * Math.sin(r), h * Math.cos(r) + w * Math.sin(r)]; };
    const apart = () => {
      words.forEach(b => { b.away = held?.b === b || Math.hypot(b.x - b.ox, b.y - LIFT) > (b.away ? 16 : 40); });
      for (let n = 0; n < 6; n++) for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
        const p = words[i], q = words[j]; if (p.away || q.away) continue;
        const [pw, ph] = half(p), [qw, qh] = half(q);
        const hx = q.hx + q.w / 2 - p.hx - p.w / 2, hy = q.hy + q.h / 2 - p.hy - p.h / 2;
        const dx = hx + q.x - p.x, dy = hy + q.y - p.y, sw = pw + qw + .5, sh = ph + qh + .5;
        if (Math.abs(dx) >= sw || Math.abs(dy) >= sh) continue;
        const row = Math.abs(hy) < Math.min(p.h, q.h) / 2, k = row ? 'x' : 'y', v = row ? 'vx' : 'vy', dir = Math.sign(row ? hx : hy) || 1;
        const m = Math.min((row ? sw - dir * dx : sh - dir * dy) / 2, .4) * dir;
        p[k] -= m; q[k] += m;
        if ((q[v] - p[v]) * dir < 0) p[v] = q[v] = (p[v] + q[v]) / 2;
      }
    };
    const step = () => {
      clock += STEP / 1000;
      const W = root.offsetWidth, H = root.offsetHeight;
      words.forEach(b => {
        if (held?.b === b && floating) return;
        if (!floating) { b.vx = (b.vx - b.x * .06) * .8; b.vy = (b.vy - b.y * .06) * .8; b.va = (b.va - b.a * .06) * .8; }
        else {
          const tx = b.ox + Math.sin(clock * b.sx + b.ph) * AX, ty = LIFT + Math.cos(clock * b.sy + b.ph * 1.3) * AY, ta = Math.sin(clock * b.sa + b.ph * .7) * AA;
          b.vx = (b.vx + (tx - b.x) * .004) * .975; b.vy = (b.vy + (ty - b.y) * .004) * .975; b.va = (b.va + (ta - b.a) * .003) * .96;
          const L = b.hx + b.x, T = b.hy + b.y;
          if (L < EDGE) { b.x = EDGE - b.hx; b.vx = Math.abs(b.vx) * .6; } if (L + b.w > W - EDGE) { b.x = W - EDGE - b.w - b.hx; b.vx = -Math.abs(b.vx) * .6; }
          if (T < EDGE) { b.y = EDGE - b.hy; b.vy = Math.abs(b.vy) * .6; } if (T + b.h > H - EDGE) { b.y = H - EDGE - b.h - b.hy; b.vy = -Math.abs(b.vy) * .6; }
        }
        b.x += b.vx; b.y += b.vy; b.a = clamp(b.a + b.va, 12);
      });
      if (floating) apart();
      else if (words.every(b => Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.a) < .05 && Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) < .02))
        words.forEach(b => Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 }));
    };
    const tick = now => {
      if (!scene.isConnected) return;
      const gone = Math.min(.1, Math.max(0, (now - then) / 1000)); then = now;
      let due = Math.min(5, Math.floor((now - before) / STEP)); before = due === 5 ? now : before + due * STEP;
      while (due-- > 0) step();
      idleStep(gone); draw(); requestAnimationFrame(tick);
    };
    let then = performance.now();
    const set = on => {
      if (on === floating) return;
      floating = on; root.toggleAttribute('data-floating', on); key.setAttribute('aria-pressed', String(on));
      if (on) words.forEach(b => { b.vy -= .4 + Math.random() * .4; b.vx += (Math.random() - .5) * .3; b.va += (Math.random() - .5) * .15; });
    };
    words.forEach(b => {
      b.el.addEventListener('pointerdown', e => {
        if (held || e.button) return;
        const [x, y] = local(e); held = { b, id: e.pointerId, dx: x - b.x, dy: y - b.y }; last = [x, y, performance.now()]; moved = 0;
        b.el.setPointerCapture(e.pointerId); b.el.classList.add('held');
      });
      b.el.addEventListener('pointermove', e => {
        if (held?.b !== b || held.id !== e.pointerId) return;
        const [x, y] = local(e), now = performance.now(), dt = Math.max(8, now - last[2]);
        moved += Math.hypot(x - last[0], y - last[1]);
        if (moved > 4) { set(true); b.vx = (x - last[0]) / dt * 16; b.vy = (y - last[1]) / dt * 16; b.x = x - held.dx; b.y = y - held.dy; }
        last = [x, y, now];
      });
      const drop = e => {
        if (held?.b !== b || held.id !== e.pointerId) return;
        held = null; b.el.classList.remove('held');
        b.vx = clamp(b.vx, 30); b.vy = clamp(b.vy, 30); b.va = clamp(b.va + b.vx * .01, .4);
        if (e.type === 'pointerup' && moved <= 4 && b.el === key) set(!floating);
      };
      b.el.addEventListener('pointerup', drop); b.el.addEventListener('pointercancel', drop);
    });
    key.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) set(!floating); });
    key.addEventListener('click', e => { if (e.detail === 0) set(!floating); });
    measure(); document.fonts?.ready.then(measure);
    new ResizeObserver(measure).observe(root);
    requestAnimationFrame(tick);
    // Restart: the page as it opens
    return () => { set(false); held = null; words.forEach(b => Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 })); age = 0; amount = 0; };
  },

  // A slow bob that never quite repeats: a main wave and a smaller one that runs out of step with it. -1 to 1.
  bob: (t, pace, ph = 0) => { const w = 6.2832 / Math.max(.5, pace); return Math.sin(t * w + ph) * .78 + Math.sin(t * w * .618 + ph * 1.7 + 1) * .22; },
  loose: {
    set: { lift: 5, drift: 3.25, sway: .5, tilt: 5, pace: 3, wait: 0, hold: 4, track: 5, wave: 30, leading: 1.3 },
    pieces: () => [...WORD].map(t => ({ t })),
    // the floating letters stand further apart, by a share of the type size; the ones that hold keep their spacing
    room: v => (11 - v('hold')) * v('track') * .16,
    pose: (i, n, t, v) => {
      const { bob } = EWLIVE, h = v('hold'), k = Math.max(0, Math.min(1, (i - h + 1) / (n - h))) ** 1.4; // 0 while it holds, 1 at the end
      const ph = -i * v('wave') / 100 * 1.6; // how far behind the letter before it each one runs
      const gap = Math.max(0, i - h) * v('track') * .16; // 1% of 16px type
      return [gap + v('sway') * k * bob(t, v('pace') * 1.4, ph + 2), (-v('lift') + v('drift') * bob(t, v('pace'), ph)) * k, v('tilt') * k * bob(t, v('pace') * 1.5, ph * 1.5 + i)];
    },
  },
  // The tuners every option shares, with its own defaults.
  tuners: d => [
    { key: 'lift', label: 'Height', type: 'range', min: 0, max: 16, step: .5, value: d.lift, unit: 'px', css: '--lift' },
    { key: 'drift', label: 'Up and down', type: 'range', min: 0, max: 8, step: .25, value: d.drift, unit: 'px', css: '--drift' },
    { key: 'sway', label: 'Side to side', type: 'range', min: 0, max: 6, step: .25, value: d.sway, unit: 'px', css: '--sway' },
    { key: 'tilt', label: 'Tilt', type: 'range', min: 0, max: 30, step: .5, value: d.tilt, unit: '°', css: '--tilt' },
    { key: 'pace', label: 'One bob', type: 'range', min: 1, max: 14, step: .5, value: d.pace, unit: 's', css: '--pace' },
    { key: 'wait', label: 'Starts after', type: 'range', min: 0, max: 6, step: .25, value: d.wait, unit: 's', css: '--wait' },
  ],
};
}
