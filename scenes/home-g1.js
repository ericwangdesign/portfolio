{
const { bob } = EWLIVE;
SCENES.push({
  id: 'home-g1', title: 'Home', version: 'G1 · Last letter', size: [1440, 900],
  note: 'The word holds, and only the y has come loose: it hangs a little above the line and turns slowly. Tap the word and everything floats, as live.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [
    { key: 'loose', label: 'Loose', type: 'seg', options: [['y', 'y'], ['stop', 'y and full stop'], ['ty', 'ty']], value: 'y', attr: 'loose' },
    ...EWLIVE.tuners({ lift: 4, drift: 1.5, sway: .75, tilt: 9, pace: 5, wait: 1 }),
  ],
  html: EWLIVE.html, css: EWLIVE.css,
  live: root => EWLIVE.run(root, {
    pieces: r => ({ y: [{ t: 'Antigravit', still: 1 }, { t: 'y' }, { t: '.', still: 1 }],
      stop: [{ t: 'Antigravit', still: 1 }, { t: 'y' }, { t: '.' }],
      ty: [{ t: 'Antigravi', still: 1 }, { t: 't' }, { t: 'y' }, { t: '.', still: 1 }] })[r.dataset.loose || 'y'],
    // leans one way, so it reads as let go rather than wobbling in place
    pose: (i, n, t, v) => [v('sway') * (.6 + bob(t, v('pace') * 1.3, i * 1.9 + 2)), -v('lift') * (i && n > 1 ? .7 : 1) + v('drift') * bob(t, v('pace'), i * 1.4),
      v('tilt') * (.55 + .45 * bob(t, v('pace') * 1.6, i * 2.3 + 4))],
  }),
});
}
