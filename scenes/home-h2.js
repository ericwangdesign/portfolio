SCENES.push({
  id: 'home-h2', title: 'Home', version: 'H2 · Cursor always', size: [1440, 900],
  note: 'The live page, with the Antigravity mark as the pointer everywhere on it. The tip of the mark is what clicks.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [...EWCURSOR.tuners],
  html: EWLIVE.html, css: EWLIVE.css + EWCURSOR.css,
  live: root => EWCURSOR.run(root, true),
});
