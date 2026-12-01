/* 6.08 Action coverage. Content data per FOUNDATION T4. */
(function () {
  const T = Textbook;
  const master = T.mediaRecord('room-wide');
  // Same bird's-eye look as the planner below and the lighting floor plans (shared/interactives.js D.plan).
  const P = T.draw.plan, C = P.PLAN;
  const plan = '<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">' + P.floor(400, 240)
    + '<rect x="150" y="56" width="100" height="50" rx="6" fill="' + C.table + '" stroke="' + C.edge + '"/>' + P.text(200, 86, 'TABLE', { anchor: 'middle' })
    + '<circle cx="200" cy="40" r="14" fill="' + C.b + '"/><path d="M200 54 l-5 8 h10z" fill="' + C.b + '"/><text x="200" y="45" text-anchor="middle" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="' + C.dark + '">P</text>'
    + cam(200, 196, 'MASTER (wide)') + cam(112, 150, 'MEDIUM') + cam(288, 136, 'CLOSE-UP')
    + '</svg>';
  function cam(x, y, label) {
    const ang = Math.atan2(70 - y, 200 - x) * 180 / Math.PI;
    return '<g><circle cx="' + x + '" cy="' + y + '" r="17" fill="' + C.idle + '" stroke="' + C.idleEdge + '" stroke-width="1.6"/>'
      + '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><rect x="-9" y="-6" width="13" height="12" rx="2" fill="' + C.cam + '"/><path d="M4 -4 L10 -7.5 V7.5 L4 4z" fill="' + C.cam + '"/></g>'
      + P.text(x, y + 32, label, { anchor: 'middle', fill: C.strong, weight: 800 }) + '</g>';
  }

  T.topic({
    slug: 'action-coverage',
    minutes: 12,
    bigIdea: 'Film the whole action from more than one shot so you have choices.',
    hook: {
      sequence: [T.seg('room-wide', master.events.sitStart - 1.4, master.events.bookEnd + 1.8)],
      question: 'Watch the wide master while the Reader opens the book. What can’t you see well?',
      options: ['The book and the person’s face', 'Where the door is', 'How big the room is'],
      answer: 0,
      reveal: 'The wide shot shows the place, but the details that matter are tiny. With closer shots of the same action, the editor could show them. Those extra shots are called [[coverage]].'
    },
    notes: {
      sketch: 'Plan coverage for someone opening a locker: sketch the master shot, a medium and a close-up.',
      frames: 3, frameLabels: ['Master', 'Medium', 'Close-up'],
      think: 'What is a cutaway, and when would an editor be glad you filmed one?'
    },
    vocab: ['coverage', 'master-shot', 'cutaway'],
    review: ['wide-shot', 'medium-shot', 'close-up', 'take'],
    objectives: [
      'Explain why editors need [[coverage]].',
      'Plan a [[master shot]], closer shots and a [[cutaway]] for one action.',
      'Choose when to switch between shots of the same action.'
    ],
    sections: [
      {
        title: 'Film it more than once',
        intro: 'One action, several shots.',
        blocks: [
          { type: 'text', html: '<p>[[Coverage]] means all the shots you film of one scene. A common set is a [[master shot]] (a [[wide shot]] of the whole action from start to finish), then a [[medium shot]] and a [[close-up]] of the same action. Each is a separate [[take]].</p><p>With coverage, the editor decides in the edit when to be wide and when to be close. Without it, they are stuck with one view.</p>' },
          { type: 'figure-row', items: [
            { media: 'still-room-wide', caption: '<strong>Master shot.</strong> The whole action.' },
            { media: 'still-coverage-medium', caption: '<strong>Medium.</strong> The person and the book.' },
            { media: 'still-coverage-close', caption: '<strong>Close-up.</strong> The hands and the book.' }
          ] }
        ]
      },
      {
        title: 'Be the editor',
        intro: 'Three separate takes are lined up at the key movements. You choose which one viewers see.',
        blocks: [
          { type: 'coverage-switcher', master: 'room-wide',
            angles: [
              { media: 'room-wide', label: 'Master' },
              { media: 'sit-medium', label: 'Medium', match: ['sitStart', 'sitEnd', 'bookStart', 'bookEnd', 'lookStart', 'lookUp'] },
              { media: 'book-close', label: 'Close-up', match: ['bookStart', 'bookEnd'] }
            ],
            prompt: 'Play the scene and switch angles while it plays. Each switch is a cut. Notice when an angle isn’t available: that part was never filmed.' },
          { type: 'callout', kind: 'consider', html: 'The close-up only covers the book. What would you film differently so you could use a close-up when the person sits down?' }
        ]
      },
      {
        title: 'Plan your coverage',
        intro: 'Decide your shots before you start, and film them in a sensible order.',
        blocks: [
          { type: 'figure', svg: plan, alt: 'Top-down plan: a person at a table, with three camera positions for a master, a medium and a close-up, all on the same side.', caption: 'A simple coverage plan. Every camera stays on the same side of the action.' },
          { type: 'coverage-planner', prompt: '<strong>Practice: plan the coverage.</strong> Place a master, a medium and a close-up on the map. Choose a shot, then click a camera spot. Then check your plan.' },
          { type: 'text', html: '<p>A simple order that works:</p><ul><li>Film the <strong>master shot</strong> first, all the way through.</li><li>Move in for the <strong>medium</strong>. Repeat the whole action.</li><li>Move in for the <strong>close-up</strong>. Repeat it again.</li><li>Grab a <strong>[[cutaway]]</strong>: a detail like a clock or a window. It can cover a cut you need to hide.</li></ul>' },
          { type: 'callout', kind: 'onset', html: 'Film the master all the way through, even if you think you’ll only use the start. It’s your safety net.' },
          { type: 'video-segments', media: 'coverage-cutaway', label: 'Cutaway' },
          { type: 'callout', kind: 'mistake', html: 'Coverage only cuts together if the action matches in every take: same hand, same speed, same props.' }
        ]
      }
    ],
    check: [
      { media: 'still-room-wide', q: 'In coverage, this wide shot of the whole action is called the…', options: [
        'Master shot',
        { text: 'Cutaway', clue: 'A cutaway shows something other than the main action.' },
        { text: 'Reverse shot', clue: 'A reverse shot is the other side of a conversation.' }
      ], answer: 0, explain: 'The master records the whole scene from start to finish.' },
      { q: 'Why film the same action from several shots?', options: [
        'It gives the editor choices.',
        { text: 'It makes the film longer.', clue: 'The editor uses only some of it.' },
        { text: 'The camera needs to cool down.', clue: 'It’s about the edit.' }
      ], answer: 0, explain: 'Coverage lets the editor choose when to be wide or close.' },
      { q: 'A cutaway is…', options: [
        'A shot of something other than the main action',
        { text: 'A mistake you cut out', clue: 'It’s a shot you plan to use.' },
        { text: 'The first shot of a scene', clue: 'That’s usually the establishing shot.' }
      ], answer: 0, explain: 'A clock, a window, a hand: a detail that can cover a cut.' },
      { q: 'You try to switch to the close-up, but it was only filmed during the book moment. What does that teach you?', options: [
        'Film the whole action in each shot if you might need it.',
        { text: 'Never use close-ups.', clue: 'Close-ups are useful. They just need coverage.' },
        { text: 'Only film master shots.', clue: 'Then you’d have no choices.' }
      ], answer: 0, explain: 'You can only cut to what you filmed.' }
    ],
    remember: [
      '[[Coverage]] is every shot you film of one scene.',
      'Start with a [[master shot]] of the whole action, then move closer.',
      'A [[cutaway]] can hide a cut you need to make.'
    ],
    realCamera: 'Choose a simple action, like making a sandwich. Film a master shot of the whole thing, then a medium and a close-up, repeating the whole action each time. Add one cutaway. Edit a 20-second version.'
  });
})();
