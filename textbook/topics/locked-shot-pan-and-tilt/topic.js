/* 3.15 Locked shot, pan and tilt. The viewfinder in pan-and-tilt mode (no zoom) over the library photo. */
(function () {
  const T = Textbook, D = T.draw;
  let last = null;
  // Name the move from the last frame change.
  const move = m => {
    const f = m.f, p = last; last = f;
    if (!p) return 'Locked off';
    const dx = f.x - p.x, dy = f.y - p.y;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return 'Locked off';
    return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'Pan right →' : '← Pan left') : (dy > 0 ? 'Tilt down ↓' : 'Tilt up ↑');
  };
  // A tripod head with its pan handle, drawn from the side.
  const head = () => D.svg(T.plate('kit-2') +
    '<g fill="none" stroke="#14212d" stroke-width="6"><path id="pan-arc" d="M49 45 Q128 -19 207 45 M48 29 L49 45 L65 43 M191 43 L207 45 L208 29"/><path id="tilt-arc" d="M259 27 Q298 83 259 148 M257 44 L259 27 L275 33 M257 131 L259 148 L275 142"/></g>' +
    '<g fill="none" stroke="#ffe275" stroke-width="3"><use href="#pan-arc"/><use href="#tilt-arc"/></g>');

  T.topic({
    slug: 'locked-shot-pan-and-tilt',
    minutes: 12,
    bigIdea: 'Move the camera only when it helps the story.',
    hook: {
      svg: head(), alt: 'A tripod head with arrows for turning left and right, and up and down.',
      question: 'The camera stays on the tripod in the same spot. How many ways can it still change the view?',
      options: ['None. It is stuck.', 'It can turn left and right, and point up and down', 'It can only zoom'],
      answer: 1,
      reveal: 'From one spot, a camera can turn left and right, which is a [[pan]], or point up and down, which is a [[tilt]]. If it doesn’t move at all, it is a [[locked-off shot]].'
    },
    notes: {
      sketch: 'Draw a tripod from the side. Add an arrow for a pan and an arrow for a tilt.',
      frames: 1, frameLabels: ['Pan and tilt'],
      think: 'When would you let someone walk out of the frame instead of following them?'
    },
    vocab: ['locked-off-shot', 'pan', 'tilt', 'tripod-head'],
    review: ['tripod'],
    objectives: [
      'Name a locked-off shot, a pan and a tilt.',
      'Pan and tilt smoothly to follow or reveal something.',
      'Choose when to keep the camera still and when to move it.'
    ],
    sections: [
      {
        title: 'Keep it still',
        intro: 'A subject can move while the camera stays still.',
        blocks: [
          { type: 'text', html: '<p>In a [[locked-off shot]] the camera doesn’t move. It sits on a [[tripod]] and lets the action happen in the frame. Locked-off shots feel calm and let viewers look around. They also cut together easily.</p>' },
          { type: 'video-segments', media: 'hall-walk', label: 'Locked off', segments: [ { label: 'Cross the hall', from: 0, to: 6.5 } ], caption: 'Watch the drinking fountain and door as the Reader crosses. How can you tell the camera stayed still?' },
          { type: 'callout', kind: 'onset', html: 'Locked off means locked: tighten every knob on the [[tripod head]] so a bump doesn’t shift the frame halfway through a take.' }
        ]
      },
      {
        title: 'Pan and tilt',
        intro: 'Practice the direction of each move by dragging a frame across a still picture. The frame size stays fixed.',
        blocks: [
          { type: 'text', html: '<p>A [[pan]] turns the camera left or right from one spot, like turning your head. A [[tilt]] points it up or down, like nodding. The [[tripod head]] lets the camera turn smoothly.</p><p>Use a pan to follow a moving person or to reveal a wide place bit by bit. Use a tilt to show something tall.</p>' },
          { type: 'viewfinder', media: 'scene-shelf', lockZoom: true, frame: [300, 200, 620], badge: move,
            tasks: [
              { label: 'Pan right until the red book is in the frame', test: m => m.inside('book') },
              { label: 'Pan back to the windows on the left', test: m => m.f.x < 60 },
              { label: 'Tilt down to the floor', test: m => m.f.y + m.f.w * 9 / 16 > 920 }
            ],
            doneText: '<strong>Pan and tilt, done.</strong> Real pans are slow and smooth. Start still, move, then end still.' }
        ]
      },
      {
        title: 'Move with a reason',
        intro: 'Every camera move should show viewers something new.',
        blocks: [
          { type: 'text', html: '<p>Good moves start still, move smoothly, and end still. Moving for no reason, or swinging back and forth, makes viewers dizzy. Ask: what does this move show that a cut couldn’t?</p>' },
          { type: 'camera-study', study: 'hall', label: 'Hallway movement', prompt: 'The first two views reframe the same filmed walk. What happens to the doorway when you pan right? The tilt moves up a still photo. What enters at the top?', answer: 'Locked off, the door stays put. Follow the walker to the right and the door slides left. The tilt moves from the shoes toward the head as the floor leaves the frame.' },
          { type: 'quiz', label: 'Pick the move', items: [
            { q: 'Follow a runner across a field.', options: ['Pan', { text: 'Tilt', clue: 'The runner moves sideways, not up or down.' }, { text: 'Locked-off shot', clue: 'The runner would leave the frame.' }], answer: 0, explain: 'Turn with the runner.' },
            { q: 'Show a flagpole from the bottom to the flag.', options: [{ text: 'Pan', clue: 'A pan goes sideways.' }, 'Tilt', { text: 'Locked-off shot', clue: 'You need to move to reveal the top.' }], answer: 1, explain: 'Point up from the base to the flag.' },
            { q: 'A sit-down interview.', options: [{ text: 'Pan', clue: 'The person isn’t moving.' }, { text: 'Tilt', clue: 'Nothing tall to reveal.' }, 'Locked-off shot'], answer: 2, explain: 'Keep the camera still and let the person talk.' },
            { q: 'Reveal a long table of food, one dish at a time.', options: ['Pan', { text: 'Tilt', clue: 'The table runs sideways.' }, { text: 'Locked-off shot', clue: 'You want to reveal it bit by bit.' }], answer: 0, explain: 'A slow pan reveals the table.' }
          ] }
        ]
      },
      {
        id: 'studio-practice', title: 'Try it in the studio',
        intro: 'Turn the tripod head, then lock it off.',
        blocks: [
          { type: 'text', html: '<p>Pan and tilt with the thirds grid on, then centre the camera and leave it still.</p>' },
          { type: 'studio-room', lesson: 'locked-shot-pan-and-tilt' }
        ]
      }
    ],
    check: [
      { pair: [
        { media: 'still-hall-empty', caption: 'Before the walk' },
        { media: 'still-hall-mid', caption: 'During the walk' }
      ], q: 'Compare the fountain and the double doors. Which camera setup fits both frames?', options: ['A pan following the student', 'A tilt from shoes to face', 'A locked-off shot'], answer: 2, explain: 'The fountain and doors stay in the same places as the student crosses the frame.' },
      { q: 'What is a locked-off shot?', options: ['A shot where the camera doesn’t move at all', { text: 'A shot that is out of focus', clue: 'Locked off is about movement.' }, { text: 'A shot that pans quickly', clue: 'That is the opposite.' }], answer: 0, explain: 'The camera stays still and the action moves.' },
      { q: 'How should a good pan start and end?', options: ['Still, then move smoothly, then still', { text: 'Fast from the first frame', clue: 'A sudden start is hard to cut.' }, { text: 'Back and forth a few times', clue: 'That makes viewers dizzy.' }], answer: 0, explain: 'Still frames at each end give the editor clean cut points.' },
      { q: 'You want to show how tall a tree is. Which move?', options: ['Tilt up', { text: 'Pan left', clue: 'Sideways won’t show the height.' }, { text: 'No move', clue: 'You need to reveal the top.' }], answer: 0, explain: 'A tilt shows height.' }
    ],
    remember: [
      'A [[locked-off shot]] doesn’t move; most good shots are locked off.',
      'A [[pan]] turns left or right; a [[tilt]] points up or down, using the [[tripod head]].',
      'Move only with a reason: start still, move smoothly, end still.'
    ],
    realCamera: 'Keep one position in a hallway. Film a walker passing through a locked frame, then pan to follow the same walk. Finish with a tilt from their shoes to their face while they stand still. Replay all three. Track a door edge to identify each move.'
  });
})();
