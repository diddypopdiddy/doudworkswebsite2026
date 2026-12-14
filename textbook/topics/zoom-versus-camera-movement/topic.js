/* 3.17 Zoom versus camera movement. Use matched projections for direct comparisons. */
(function () {
  const T = Textbook, D = T.draw;
  const zd = (move, label, clue) => ({media:'p3-perspective-'+move,
    alt:move==='zoom'?'A large building and trees behind the person.':'The building appears smaller behind the same size face.',label,clue});
  // Sideways move: the camera slides along a track (truck).
  const truck = () => T.contact([['moves-1','Start'],['moves-2','Finish']]);

  T.topic({
    slug: 'zoom-versus-camera-movement',
    minutes: 15,
    bigIdea: 'Zooming makes things bigger. Moving the camera changes the view.',
    hook: {
      pair: [ { ...zd('zoom'), caption: 'Shot 1' }, { ...zd('dolly'), caption: 'Shot 2' } ],
      question: 'Both views started in the same spot. The person finishes the same size. Why does the building look bigger in Shot 1?',
      options: ['Shot 1 is a different place', 'One camera zoomed and the other moved closer', 'The trees were moved'],
      answer: 1,
      reveal: 'Shot 1 illustrates a [[zoom]]: the camera stayed back and magnified everything, so the background crowds in. Shot 2 illustrates a [[dolly]]: the camera moved closer, so the building stayed small. The [[perspective]] changed.'
    },
    notes: {
      sketch: 'Sketch the end frame of a zoom in and a dolly in on the same person. Show how big the background is in each.',
      frames: 2, frameLabels: ['Zoom in', 'Dolly in'],
      think: 'Why do professionals say “zoom with your feet”?'
    },
    vocab: ['zoom', 'dolly', 'truck', 'perspective', 'digital-zoom'],
    review: ['pan', 'background'],
    objectives: [
      'Explain the difference between a zoom and a dolly.',
      'Predict how the background changes with each move.',
      'Choose between zooming and moving the camera for a shot.'
    ],
    sections: [
      {
        title: 'Zoom in or dolly in',
        intro: 'Slide to 2× subject size. Switch between Zoom in and Dolly in without moving the slider. Compare the treetops with the person’s shoulders.',
        blocks: [
          { type: 'text', html: '<p>A [[zoom]] changes the lens, not the camera’s position: everything in the frame grows by the same amount. A [[dolly]] moves the whole camera closer, often on wheels or a track. Near things grow fast and far things barely change. That difference in size between near and far is called [[perspective]].</p>' },
          { type: 'zoom-dolly' }
        ]
      },
      {
        title: 'Why it looks different',
        intro: 'Only moving the camera changes perspective.',
        blocks: [
          { type: 'text', html: '<p>When you zoom, the camera sees from the same spot, so the [[background]] keeps the same size compared with the person. Zoom in a lot and the background seems to crowd in behind them.</p><p>When you dolly, you are actually walking into the scene, so viewers feel they are moving with you. A [[truck]] is the same idea sideways: the camera slides left or right, past things.</p>' },
          { type: 'figure-row', items: [
            { media: 'p3-perspective-wide', alt: 'A small person standing between two trees.', caption: '<strong>Start.</strong> Compare the house with the person.' },
            { ...zd('zoom'), caption: '<strong>Zoom.</strong> Stay in place. The house grows along with the face.' },
            { ...zd('dolly'), caption: '<strong>Dolly.</strong> Move closer. The face grows much more than the distant house.' }
          ] },
          { type: 'figure', svg: truck(), alt: 'A camera sliding sideways along a track.', caption: '<strong>Truck.</strong> The camera slides sideways.' },
          { type: 'quick-check', q: 'At the end, the person is twice as tall in the picture. The door far behind them is also twice as tall. Which move fits?', options: ['Dolly in', 'Zoom in', 'Truck right'], answer: 1, explain: 'Both sizes doubled together. Moving closer would make the nearer person grow faster than the distant door.' }
        ]
      },
      {
        title: 'Zoom with your feet',
        intro: 'On a phone, zooming often makes the picture worse.',
        blocks: [
          { type: 'text', html: '<p>Many phones use [[digital zoom]]: they enlarge part of the picture instead of using a real zoom lens. At high magnification the picture can lose detail. If you can change the perspective, try moving closer and refocusing instead.</p><p>For a clean cut, stop recording, reframe and record again.</p>' },
          { type: 'callout', kind: 'mistake', html: 'Before using digital zoom, check fine detail such as hair or print at full screen.' },
          { type: 'picture-choice', closing: 'Zoom changes size. Moving changes the view.', rounds: [
            { stem: { media: 'p3-perspective-wide', alt: 'A person with trees on either side.', caption: 'Start' }, prompt: 'Compare the house to the starting frame. Which end frame came from a zoom?', options: [ zd('zoom', 'A'), zd('dolly', 'B', 'The trees stayed small. The camera moved closer.') ], answer: 0, explain: 'The background grew as much as the person.' },
            { prompt: 'Make viewers feel they are walking toward the person.', options: [ zd('zoom', 'Zoom in', 'A zoom magnifies; it doesn’t feel like moving.'), zd('dolly', 'Dolly in') ], answer: 1, explain: 'A dolly moves the camera into the scene.' },
            { prompt: 'Your phone shows “5x” and the picture is blurry. Which picture would be sharper?', options: [ { media: 'p3-perspective-zoom', filter: 'blur(2px)', alt: 'Zoomed with digital zoom.', label: 'Keep the 5x digital zoom', clue: 'Digital zoom enlarges pixels, so it blurs.' }, { media: 'p3-perspective-dolly', alt: 'Walked closer.', label: 'Walk closer at 1x' } ], answer: 1, explain: 'Moving closer at 1× and refocusing can preserve more detail.' }
          ] }
        ]
      },
      {
        id: 'studio-practice', title: 'Try it in the studio',
        intro: 'Make the same close-up two ways.',
        blocks: [
          { type: 'text', html: '<p>Zoom in from the middle mark. Then zoom out and move the camera in instead.</p>' },
          { type: 'studio-room', lesson: 'zoom-versus-camera-movement' }
        ]
      }
    ],
    check: [
      { q: 'You compare two frames. The face doubles in size while a clock far behind it grows only a little. What happened?', options: ['The camera moved closer', 'The lens zoomed in from the same spot', 'The camera tilted up'], answer: 0, explain: 'The face grew faster than the clock. That change in perspective tells us the camera moved.' },
      { q: 'What does a zoom change?', options: ['How big everything looks, from the same spot', { text: 'Where the camera stands', clue: 'That is a dolly or truck.' }, { text: 'The perspective', clue: 'Only moving the camera changes perspective.' }], answer: 0, explain: 'Everything grows by the same amount.' },
      { svg: truck(), alt: 'The camera slides to the right along a track while still facing the person.', q: 'Which camera move connects these two positions?', options: ['A truck', { text: 'A tilt', clue: 'A tilt points up or down.' }, { text: 'A zoom', clue: 'A zoom doesn’t move the camera.' }], answer: 0, explain: 'A truck slides the camera left or right.' },
      { q: 'Why is walking closer often better than digital zoom on a phone?', options: ['Digital zoom can lose detail', { text: 'Walking is faster', clue: 'It is about picture quality.' }, { text: 'Digital zoom changes the colours', clue: 'It enlarges pixels.' }], answer: 0, explain: 'Moving closer can put more of the sensor to work on the subject.' }
    ],
    remember: [
      'A [[zoom]] magnifies everything from the same spot; a [[dolly]] moves the camera closer.',
      'Only moving the camera changes [[perspective]]; a [[truck]] moves it sideways.',
      'Avoid [[digital zoom]]: move closer instead.'
    ],
    realCamera: 'Stand far from a friend in a hallway and zoom in until their face fills the screen. Take a photo. Then zoom out, walk closer until the face is the same size, and take another. Compare the backgrounds.'
  });
})();
