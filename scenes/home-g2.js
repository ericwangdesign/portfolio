{
const { bob } = EWLIVE;
SCENES.push({
  id: 'home-g2', title: 'Home', version: 'G2 · Whole word', size: [1440, 900],
  note: 'Antigravity hovers as one piece while the rest of the line stays put. Its underline stays on the line, so you see the height. Tap it and everything floats, as live.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [
    { key: 'line', label: 'Underline', type: 'seg', options: [['stays', 'Stays'], ['follows', 'Follows']], value: 'stays', attr: 'line' },
    ...EWLIVE.tuners({ lift: 4, drift: 2, sway: .5, tilt: 1.5, pace: 6, wait: 1 }),
  ],
  html: EWLIVE.html, css: EWLIVE.css,
  live: root => EWLIVE.run(root, {
    pieces: () => [{ t: 'Antigravity.' }],
    pose: (i, n, t, v) => [v('sway') * bob(t, v('pace') * 1.4, 2), -v('lift') + v('drift') * bob(t, v('pace')), v('tilt') * bob(t, v('pace') * 1.7, 4)],
  }),
});
}
