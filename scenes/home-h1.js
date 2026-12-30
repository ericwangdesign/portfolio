SCENES.push({
  id: 'home-h1', title: 'Home', version: 'H1 · Cursor near the word, live', size: [1440, 900],
  note: 'The live page. When the mouse comes near Antigravity, the pointer turns into the Antigravity mark; move away and the normal pointer is back. The tip of the mark is what clicks.',
  steps: [{ label: 'Page', dur: 4 }],
  controls: [...EWCURSOR.tuners,
    { key: 'reach', label: 'Distance from word', type: 'range', min: 0, max: 200, step: 4, value: 24, unit: 'px', css: '--reach' }],
  html: EWLIVE.html, css: EWLIVE.css + EWCURSOR.css,
  live: root => EWCURSOR.run(root, false),
});
