/* A four-second pan. Pause or scrub to compare treatments on the same frame. */
Textbook.blocks['window-contrast-study'] = function () {
  const T = Textbook, el = T.el;
  const view = T.svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280" style="display:block;width:100%;max-width:760px">
    <rect width="640" height="280" fill="#243849"/>
    <g data-wall="">
      <path d="M110 0V280M320 0V280M530 0V280M1140 0V280M1350 0V280M1560 0V280" stroke="#395468" stroke-width="3"/>
      <path d="M0 222H1680V232H0Z" fill="#162837"/>
      <rect x="592" y="22" width="496" height="211" fill="#0d1a27"/>
      <rect x="604" y="34" width="472" height="189" fill="#fffef4"/>
      <path fill="#c9e4ed" d="M604 34H1076V92Q1018 63 989 92Q976 69 945 83Q916 51 855 77Q820 67 764 86Q724 51 682 84Q659 75 604 84Z"/>
      <path d="M604 112H1076M840 34V112" stroke="#63778b" stroke-width="7"/>
      <path d="M580 227H1100V240H580Z" fill="#647c8c"/>
    </g>
    <rect data-box="" x="139" y="132" width="362" height="74" rx="3" fill="#14212d"/>
    <text x="320" y="182" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-weight="700" font-size="38">Gallery opens at 3</text>
  </svg>`, 'illus', 'White title over a dark paneled wall. A bright window passes behind the words.');
  const wall = view.querySelector('[data-wall]'), box = view.querySelector('[data-box]'), title = view.querySelector('text');
  const time = el('span', {style:'font-variant-numeric:tabular-nums'});
  const slider = el('input', {type:'range', min:0, max:4, step:0.05, value:0, 'aria-label':'Preview time in seconds', style:'flex:1 1 140px'});
  const treatment = el('select', {}, ['Plain white', 'Drop shadow', 'Dark box'].map(text => el('option', {text})));
  let seconds = 0, frame = 0;
  function draw(t) {
    seconds = Math.min(4, t);
    slider.value = seconds;
    time.textContent = seconds.toFixed(2) + ' s';
    wall.setAttribute('transform', 'translate(' + (-260 * seconds) + ' 0)');
    box.setAttribute('visibility', treatment.selectedIndex === 2 ? 'visible' : 'hidden');
    title.style.textShadow = treatment.selectedIndex === 1 ? '2px 3px 3px #101820' : 'none';
    view.setAttribute('aria-label', 'Gallery opens at 3. ' + treatment.value + '. Window ' +
      (seconds < 0.4 || seconds > 3.6 ? 'clear of title.' : seconds >= 1.8 && seconds <= 2.2 ? 'behind the entire title.' : 'behind part of the title.'));
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = seconds >= 4 ? 'Replay pan' : seconds ? 'Resume pan' : 'Play pan';
  }
  const player = {stop};
  const play = T.button('Play pan', () => {
    if (frame) return stop();
    T.stopPlayers(player);
    if (seconds >= 4) draw(0);
    const start = performance.now() - 1000 * seconds;
    play.textContent = 'Pause';
    function tick(now) {
      draw(Math.max(0, (now - start) / 1000));
      if (seconds >= 4) stop();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }, 'small primary');
  slider.addEventListener('input', () => { draw(Number(slider.value)); stop(); });
  treatment.addEventListener('change', () => draw(seconds));
  T.players.add(player);
  draw(0);
  return { wide:true, interactive:true, el:el('div', {className:'post-stage'},
    el('h3', {text:'Follow the title past the window'}),
    el('p', {text:'Play the illustrated pan. Pause where the words are hardest to read. Try each treatment on that frame, then replay to check the whole shot.'}),
    view, el('div', {className:'overlay-controls'}, play, slider, time),
    el('label', {}, 'Title treatment ', treatment)),
    printNote:'Compare a white title on a dark wall and a bright window. Sketch one treatment that works on both.' };
};

/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "text-contrast",
  "motionStudy": "window-contrast-study",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><rect x=\"9\" y=\"9\" width=\"302\" height=\"77\" rx=\"4\" fill=\"#d1e2ec\" stroke=\"none\"/><ellipse cx=\"239\" cy=\"46\" rx=\"55\" ry=\"18\" fill=\"#f9fafb\"/><text x=\"160\" y=\"56\" font-family=\"Arial,sans-serif\" font-size=\"26\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"middle\">Art Club</text><rect x=\"9\" y=\"93\" width=\"302\" height=\"77\" rx=\"4\" fill=\"#d1e2ec\" stroke=\"none\"/><ellipse cx=\"239\" cy=\"130\" rx=\"55\" ry=\"18\" fill=\"#f9fafb\"/><rect x=\"92\" y=\"109\" width=\"133\" height=\"47\" rx=\"4\" fill=\"#27333b\" stroke=\"none\"/><text x=\"160\" y=\"140\" font-family=\"Arial,sans-serif\" font-size=\"26\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"middle\">Art Club</text></svg>",
    "alt": "White letters on bright sky in the top picture. The same white letters on a dark strip in the bottom picture."
  },
  "hook": [
    "Which version keeps the white letters visible?",
    "The one with the dark strip",
    "The one with white letters on bright sky",
    "The darker strip separates the letters from the sky. A [[background box|background-box]] can maintain [[contrast|contrast]] as the image changes."
  ],
  "questions": [
    [
      "At which point could a small dark shadow help the letters most?",
      "1 s, over the glint",
      "0 s, on the dark wall",
      "The shadow keeps the letter edge visible as the bright spot passes.",
      [
        [
          "2 s, as the wall returns",
          "The glint has passed."
        ],
        [
          "Only after the title ends",
          "The letters need contrast while visible."
        ]
      ],
      "White letters already stand out here."
    ],
    [
      "The left half of a shot is bright and the right half is dark. Which treatment is most consistent?",
      "White text over a dark box",
      "White text with no backing",
      "A backing controls the surface behind every letter.",
      [
        [
          "Yellow text with no backing",
          "Yellow still disappears on bright areas."
        ],
        [
          "Make the text smaller",
          "Size does not fix contrast."
        ]
      ]
    ],
    [
      "A moving highlight washes out one word midway. When must you judge the title?",
      "Throughout the shot, including that frame",
      "Only on the first paused frame",
      "Contrast can change while the title stays still.",
      [
        [
          "Only on the last frame",
          "Check the whole time it is visible."
        ],
        [
          "Never; contrast stays the same",
          "Moving pictures change contrast."
        ]
      ]
    ]
  ],
  "remember": [
    "A [[drop shadow|drop-shadow]] can preserve the edge of a white letter over a bright spot.",
    "Test a [[background box|background-box]] where the moving shot is brightest.",
    "Keep a [[background box|background-box]] large enough to cover the full line as it changes."
  ],
  "objectives": [
    "Recognize low contrast over a changing image.",
    "Select a backing or shadow that keeps the whole title readable."
  ],
  "realCamera": "Pan past a bright window under white text. Find the hardest frame to read. Compare a shadow and a box there, then replay the shot.",
  "notes": {
    "sketch": "Sketch light text over the sky, then add a treatment that keeps its edges visible.",
    "frames": 2,
    "frameLabels": [
      "Bright background",
      "Contrast treatment"
    ],
    "think": "Which frame in the moving shot would you use as the hardest test?"
  },
  "teachTitle": "Separate the letters from the picture",
  "teachIntro": "Words need contrast with whatever is behind them.",
  "teach": [
    "[[Contrast|contrast]] is the difference between the letters and what sits behind them. White text on a dark wall is easy to read. White text on a bright sky almost disappears.",
    "Video backgrounds change. The camera moves, people walk through and lights flicker, so a title that is readable on the first frame may wash out a second later. A [[drop shadow|drop-shadow]] adds a dark edge around each letter, which helps against small bright patches.",
    "A dark [[background box|background-box]] puts a steady color behind white words. If the box is partly transparent, the window may still show through. Raise its opacity until the letters stay clear throughout the shot."
  ],
  "practiceTitle": "Fix the contrast",
  "checkVisual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 172\" font-family=\"Arial,sans-serif\" fill=\"#182b38\"><rect width=\"360\" height=\"172\" rx=\"8\" fill=\"#eef2f3\"/><text x=\"12\" y=\"24\" font-size=\"16\" font-weight=\"600\">White letters   /   moving shot</text><rect x=\"12\" y=\"34\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c8e1f1\"/><text x=\"19.0\" y=\"58\" font-size=\"15\" font-weight=\"600\">0 s   Dark wall behind all letters</text><rect x=\"12\" y=\"77.3333\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#f9dfb8\"/><text x=\"19.0\" y=\"101\" font-size=\"15\" font-weight=\"600\">1 s   A glint crosses one letter</text><rect x=\"12\" y=\"120.667\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c4e4d9\"/><text x=\"19.0\" y=\"144\" font-size=\"15\" font-weight=\"600\">2 s   Dark wall returns</text></svg>",
    "alt": "White letters   /   moving shot. 0 s   Dark wall behind all letters. 1 s   A glint crosses one letter. 2 s   Dark wall returns."
  }
});
