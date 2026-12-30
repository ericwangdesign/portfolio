{
SCENES.push({
  id: 'home-g3', title: 'Home', version: 'G3 · Coming loose, live', size: [1440, 900],
  note: 'Gravity fades along the word: the A sits on the line, and each letter after it floats a little higher and looser, up to the y, with a little more air between them. A slow wave runs through them. Tap it and everything floats, as live.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [
    ...EWLIVE.tuners({ lift: 5, drift: 3.25, sway: .5, tilt: 5, pace: 3, wait: 0 }),
    { key: 'hold', label: 'Letters that hold', type: 'range', min: 0, max: 10, step: 1, value: 4, css: '--hold' },
    { key: 'track', label: 'Letter spacing', type: 'range', min: 0, max: 30, step: 1, value: 5, unit: '%', css: '--track' },
    { key: 'wave', label: 'Wave', type: 'range', min: 0, max: 100, step: 5, value: 30, unit: '%', css: '--wave' },
    { key: 'leading', label: 'Line height, phone', type: 'range', min: 1, max: 2, step: .05, value: 1.3, css: '--leading' }, // under 600px wide only
  ],
  html: EWLIVE.html, css: EWLIVE.css,
  live: root => EWLIVE.run(root, EWLIVE.loose),
});
}
