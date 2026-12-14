(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const diag = (rows) => H.art('diagram', rows, rows.map((pair) => pair.join(': ')).join('. '));
  const frames = [
    H.cinema(),
    diag([
      ['Picture', 'Actor sings'],
      ['Sound disc', 'Recorded voice'],
      ['Projector', 'Keeps time'],
    ]),
  ];
  H.study({
    slug: 'sound-and-synchronization-history',
    frames: frames,
    captions: ['Silent screening · reconstruction', 'Sound-on-disc screening diagram'],
    hook: [
      'In this theater, where do the audience’s musical cues come from?',
      ['The musician in the theater', 'A recorded voice inside the picture'],
      0,
      'The pianist performs live. A [[silent film]] could have music at the screening.',
    ],
    objectives: [
      'Distinguish live accompaniment from recorded sync.',
      'Explain how separate playback can drift.',
    ],
    teachTitle: 'Who made the sound in the room?',
    intro: 'Compare a live player with a linked recording.',
    teach: [
      'A [[silent film]] could sound different every night. A pianist or orchestra might play live as the picture ran. Cards called intertitles showed dialogue or story details.',
      'In the 1890s W. K. L. Dickson played violin into a recording horn. A camera captured the picture and a cylinder recorded the sound. How could someone playing them back make a bow stroke match the note?',
      'For <i>The Jazz Singer</i> (1927), a disc player linked to the projector supplied [[synchronized sound]], including songs and some speech. Start the disc late and the voice stays late. Run it a little too slowly and the delay grows. That growing gap is called drift.',
      'With [[sound on film|sound-on-film]], a strip beside the pictures carries the soundtrack. Picture and sound travel through the projector at the same rate.',
    ],
    activities: [
      H.section(
        'Match a clap to the picture',
        'Use the instant the hands touch as your reference.',
        {
          type: 'video-segments', media: 'p8-sync-clap', label: 'Illustrated clap',
          segments: [{ label: 'Clap', from: 0, to: 4 }], pauses: [],
          caption: 'Turn on sound and replay. The hands meet and the click sounds at 2 seconds.',
        },
        H.text('Now imagine starting a separate recording half a second late. Read the two rows below.'),
        {
          type: 'quick-check',
          ...H.q({
            svg: T.draw.editTimeline({ title: 'Same clap, separate playback', length: 4, lanes: [
              { name: 'Eye', clips: [['Hands meet', 2, 3.5]] },
              { name: 'Ear', clips: [['Click', 2.5, 4]] },
            ], marks: [['2 s', 2], ['2.5 s', 2.5]] }),
            alt: 'The hands meet at 2 seconds. The click starts at 2.5 seconds.',
          }, 'Keep the picture fixed. What change puts the clap back in sync?',
          'Start the recording half a second earlier', 'Start the recording half a second later',
          'The click already comes after the hands touch.',
          'Move the click from 2.5 seconds to 2 seconds so both events start together.'),
        },
        {
          type: 'quick-check',
          ...H.q(null, 'The first clap matches. The next click is a little late and the third is even later. What should you check?',
            'Whether the sound player runs too slowly', 'Whether the recording started late',
            'Did the gap stay the same or grow?',
            'A late start alone would shift all three clicks by the same amount. A growing gap points to playback speed.'),
        },
      ),
    ],
    rounds: [],
    questions: [
      [null, 'Which example shows drift?', 'The voice falls farther behind the lips with each line',
        'Every line starts exactly one second late', 'Does the delay change?', 'Drift grows as the two players run at different rates.'],
      [
        1,
        'If the disc starts late, what will the audience notice?',
        'The mouth moves before its sound',
        [["The projected picture turns blue","Compare the starts of the two devices."],["The sound comes before the mouth moves","The disc is late, so the sound is late."],["Nothing; they still match","Two separate machines started at different times."]],
        'Compare the starts of the two devices.',
        'The late disc leaves the voice behind the mouth.',
      ],
      [
        null,
        'How could a silent-era audience learn what someone said?',
        'An intertitle showing written words',
        [["Only a microphone hidden by the screen","Think about information visible in the picture."],["Subtitles added by the theatre","Think about cards filmed as part of the movie."],["The pianist sang the lines","Pianists played music, not dialogue."]],
        'Think about information visible in the picture.',
        'Written intertitles supplied dialogue or story details.',
      ],
      [
        null,
        'Which system carries the recording on the same strip as the picture?',
        'Sound-on-film',
        [["A live pianist","Think about the physical carrier."],["A separate sound disc","A disc is a second object that can drift."],["Intertitles","Intertitles are written words, not recorded sound."]],
        'Think about the physical carrier.',
        'The soundtrack lies on the film.',
      ],
    ],
    remember: [
      'A [[silent film]] could have live accompaniment.',
      '[[Synchronized sound]] matches a recorded event to its picture.',
      '[[Sound-on-film|sound-on-film]] carries audio on the film strip.',
    ],
    realCamera: 'Film two claps several seconds apart. Replay the start and end. Do the clicks match both times?',
    sketch: 'Sketch a live screening and a synchronized screening.',
    frameLabels: ['Before', 'After'],
    realCameraTitle: 'Try it',
    afterTeach: [
      {
        type: 'quick-check',
        ...H.q(
          frames[0],
          'Which sound could change between two screenings of this same print?',
          'The pianist’s accompaniment',
          'Recorded dialogue carried on this print',
          'Look below the screen.',
          'A live musician can vary the performance.',
        ),
      },
      {
        type: 'callout',
        kind: 'history',
        html: '<a href="https://www.loc.gov/item/00694117">Library of Congress film record</a> · <a href="https://www.loc.gov/static/programs/national-film-preservation-board/documents/jazz_singer.pdf">The Jazz Singer program essay</a>',
      },
    ],
    hookMedia: frames[0],
  });
})();
