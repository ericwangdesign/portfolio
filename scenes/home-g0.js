{
SCENES.push({
  id: 'home-g0', title: 'Home', version: 'G · Live', size: [1440, 900],
  note: 'What ericwangdesign.com shows today: still until you tap Antigravity, or grab a word.',
  steps: [{ label: 'Page', dur: 4 }],
  html: EWLIVE.html, css: EWLIVE.css,
  live: root => EWLIVE.run(root),
});
}
