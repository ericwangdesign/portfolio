{
const { bob } = EWLIVE;
SCENES.push({
  id: 'home-g3', title: 'Home', version: 'G3 · Coming loose', size: [1440, 900],
  note: 'Gravity fades along the word: the A sits on the line, and each letter after it floats a little higher and looser, up to the y. A slow wave runs through them. Tap it and everything floats, as live.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [
    ...EWLIVE.tuners({ lift: 6, drift: 1.5, sway: .25, tilt: 7, pace: 5, wait: 1 }),
    { key: 'hold', label: 'Letters that hold', type: 'range', min: 0, max: 10, step: 1, value: 3, css: '--hold' },
    { key: 'wave', label: 'Wave', type: 'range', min: 0, max: 100, step: 5, value: 35, unit: '%', css: '--wave' },
  ],
  html: EWLIVE.html, css: EWLIVE.css,
  live: root => EWLIVE.run(root, {
    pieces: () => [...'Antigravity.'].map(t => ({ t })),
    pose: (i, n, t, v) => {
      const h = v('hold'), k = Math.max(0, Math.min(1, (i - h + 1) / (n - h))) ** 1.4; // 0 while it holds, 1 at the end
      const ph = -i * v('wave') / 100 * 1.6; // how far behind the letter before it each one runs
      return [v('sway') * k * bob(t, v('pace') * 1.4, ph + 2), (-v('lift') + v('drift') * bob(t, v('pace'), ph)) * k, v('tilt') * k * bob(t, v('pace') * 1.5, ph * 1.5 + i)];
    },
  }),
});
}
