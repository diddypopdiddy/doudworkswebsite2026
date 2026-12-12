(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const wave = (label, id) => H.wave(label, id);
  const frames = [wave('Spoken line', 'p5-layer-voice'), wave('Full scene', 'p5-scene-none')];
  H.study({
    slug: 'sound-layers',
    frames: frames,
    captions: ['Dialogue alone', 'Five scene layers'],
    hook: [
      'What continues behind the voice in B?',
      ['A musical pulse and scene sounds', 'A second person answering'],
      0,
      'The words stay the same. [[Natural sound]], added [[sound effects]] and [[music]] create a fuller scene.',
    ],
    objectives: ['Identify which layer is missing.', 'Choose room tone and natural sound for an edit.'],
    teachTitle: 'Build a scene around one line',
    intro: 'Listen to the words, paper, chime and pulse as separate jobs.',
    teach:
      ["Close your eyes during a film scene and you will hear more than people talking. Most soundtracks are built from separate layers, and each one has a job.","[[Dialogue]] is the words people speak. [[Natural sound]] is what the location really sounds like during the action: footsteps, a page turning, a chair scraping. [[Sound effects|sound-effects]] are sounds added in the edit to mark an action, like a chime when someone finds a note. [[Music]] shapes the mood and the pace.","One more layer is easy to forget. [[Room tone]] is the background sound of a location when everyone is quiet. A room may have a low hum or the faint sound of air moving. When you cut out a pause or a cough, the background suddenly drops to dead silence, and listeners notice. A short piece of room tone fills the gap so the cut is invisible. Record it at every location."],
    activities: [
      H.section(
        'Mix The Note',
        'All five layers share the same scene timeline.',
        H.text('Listen for the paper around 3 seconds and the chime just before 6 seconds. Uncheck one layer, replay and name the detail you lost. To hear the simulated room tone alone, uncheck the other four layers.'),
        H.mixer([
          ['voice', 'p5-layer-voice', 'Spoken line', 75],
          ['paper', 'p5-layer-paper', 'Paper rustle', 65],
          ['effect', 'p5-layer-effect', 'Added chime', 60],
          ['music', 'p5-layer-music', 'Music bed', 35],
          ['room', 'p5-layer-room', 'Room tone', 50],
        ]),
      ),
    ],
    rounds: [],
    questions: [
      [
        0,
        'What can fill an otherwise silent cut between words?',
        'The room’s steady sound',
        [["A second copy of the words","Listen for the location between phrases."],["Complete silence","Dead silence makes the cut easy to hear."],["A loud sound effect","That would draw attention to the gap."]],
        'Listen for the location between phrases.',
        'Room tone joins the background on either side.',
      ],
      [
        null,
        'A chair scrape recorded during the take belongs to which layer?',
        'Natural sound',
        [["A composed score","Think about where the sound originated."],["Dialogue","Dialogue is spoken words."],["Room tone","Room tone is the quiet background, not an action."]],
        'Think about where the sound originated.',
        'The set produced the scrape during the action.',
      ],
      [
        null,
        'A chime is added later to draw attention to the note. What is its job?',
        'An added sound effect',
        [["Room tone","Ask whether it represents the steady room."],["Dialogue","Nobody is speaking."],["Natural sound","It was added later, not recorded during the action."]],
        'Ask whether it represents the steady room.',
        'The chime marks an individual action.',
      ],
    ],
    remember: [
      '[[Dialogue]] carries spoken words.',
      '[[Natural sound]] records the place and [[sound effects]] can mark an action.',
      '[[Room tone]] bridges gaps while [[music]] shapes mood.',
    ],
    realCamera: 'Record 30 seconds of room tone. Then record a real page turn. Show a partner which sound you would use to cover a gap and which you would line up with a hand.',
    sketch: 'Label the layers you would record for the note scene.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p5-layer-voice', 'A · spoken line'], ['p5-scene-none', 'B · full mix']),
    afterTeach: [
      {
        type: 'callout',
        kind: 'onset',
        html: 'Record about 30 seconds of the room with everyone quiet and the mic in its interview position.',
      },
    ],
    practice: [
      H.listening(
        [
          'Which take is missing the words?',
          ['p5-scene-none', 'p5-scene-voice'],
          1,
          'Track the spoken rhythm, not just the music.',
          'The pulse remains, but the sentence is gone.',
        ],
        [
          'Which take lost the music bed?',
          ['p5-scene-music', 'p5-scene-none'],
          0,
          'Listen between syllables for a pitched pulse.',
          'The repeating pitched bed disappears.',
        ],
        [
          'Which cut is missing the chime that marks the discovery?',
          ['p5-scene-none', 'p5-scene-effect'],
          1,
          'Listen for the short high note over the spoken line.',
          'The isolated high-pitched cue is absent.',
        ],
      ),
    ],
  });
})();
