(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const diag = (rows) => H.art('diagram', rows, rows.map((pair) => pair.join(': ')).join('. '));
  const wave = (label, id) => H.wave(label, id);
  const frames = [
    wave('Four consecutive cuts', 'p9-four-cuts'),
    diag([
      ['Cut 1', 'Reference'],
      ['Cut 2', 'Compare'],
      ['Cut 3', 'Compare'],
      ['Cut 4', 'Compare'],
    ]),
  ];
  function matches(api, index) {
    const cuts = api.clips('A1');
    const cut = cuts[index];
    const levels = [0.16, 0.16 * 0.85 / 0.31, 0.8, 0.16 * 0.85 / 0.31];
    const sources = ['low', 'good', 'loud', 'good'];
    if (cuts.length !== 4 || !H.audibleClip(api, cut) ||
        cut.media !== 'p9-interview-' + sources[index] ||
        !api.near(cut.start, index * 2, 1 / api.fps) || !api.near(cut.duration, 2, 1 / api.fps)) return false;
    if (!index) return cut.volume >= 0.7;
    // Identical speech at different source gains. Accept any match within 1.5 dB.
    const ratio = (cut.volume * levels[index]) / (cuts[0].volume * levels[0]);
    return Math.abs(20 * Math.log10(ratio)) <= 1.5;
  }
  H.study({
    slug: 'volume-between-clips',
    frames: frames,
    captions: ['Four repeats with a level change', 'Comparison log'],
    hook: [
      'Which cut jumps forward in loudness?',
      ['First', 'Third', 'Fourth'],
      1,
      'The third repeat is louder. Change its [[clip volume]] to keep a [[consistent level]] across the cut.',
    ],
    objectives: [
      'Find a level mismatch across cuts.',
      'Match four clips to a reference by adjusting individual volume.',
    ],
    teachTitle: 'Compare one voice with itself',
    intro: 'Play the repeated sentence without touching your listening volume.',
    teach:
      ["Clips recorded at different times, places or distances rarely come out at the same loudness. When the edit cuts from a quiet clip to a loud one, viewers grab for the volume knob. The goal is a [[consistent level]], so the audience never notices the cut.","Fix it one clip at a time with [[clip volume]], not the master volume. The master changes everything equally, so the loud clip stays loud compared with the others. Pick one clip that sounds right as your reference and match the others to it.","Volume changes are measured in [[decibel]]s (dB). A change of about 3 dB is easy to hear, and 6 dB is a big jump. Use your ears and the waveforms together: similar speech should have bumps of similar height. Then play across each cut with your headphone volume left alone to check that nothing jumps out."],
    practiceTitle: "Match the levels",
    activities: [
      H.section(
        'Find the jump',
        'Keep playback volume fixed. Listen across the cut, then compare the height of the same word in each repeat.',
        H.audio('p9-four-cuts', 'Reference and repeats', [
          { label: 'First two', from: 0, to: 4 },
          { label: 'Across the jump', from: 2, to: 6 },
          { label: 'Last two', from: 4, to: 8 },
        ]),
      ),
    ],
    rounds: [],
    questions: [
      [
        0,
        'Which part needs attention before adjusting the master?',
        'The large third group',
        [["Every group equally","Compare corresponding speech peaks."],["The quietest group","Find the group that stands out as louder."],["The master output","The master changes every clip by the same amount."]],
        'Compare corresponding speech peaks.',
        'The third group stands out.',
      ],
      [
        null,
        'If all four sliders read 0.5, are the speakers necessarily matched?',
        'No, the source recordings may differ',
        [["Yes, the sliders guarantee equal loudness","Compare the original source levels."],["Yes, if the clips are the same length","Length does not affect loudness."],["Only if they were recorded on the same day","The settings and distance still vary."]],
        'Compare the original source levels.',
        'Clip gain scales each source independently.',
      ],
      [
        null,
        'Why play over the cut after adjusting?',
        'To check whether one answer still jumps forward',
        [["To change the original recording level","Consider the audience’s continuous listen."],["To make the file smaller","Playback does not change the file."],["It is not necessary","Each cut is where a jump would show."]],
        'Consider the audience’s continuous listen.',
        'A cut exposes sudden level changes.',
      ],
    ],
    remember: [
      '[[Clip volume]] changes one clip.',
      'A [[decibel]] measures a level difference.',
      'Compare adjacent phrases for a [[consistent level]].',
    ],
    realCamera: 'Match two clips recorded on different days, then listen straight through the cut.',
    sketch: 'Draw four clips and identify which needs the largest reduction.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p9-four-cuts', 'Four cuts in order']),
    practice: [
      {
        type: 'editor-exercise',
        level: 2,
        media: ['p9-interview-low', 'p9-interview-good', 'p9-interview-loud'],
        timeline: {
          video: 1,
          audio: 1,
          clips: [
            { media: 'p9-interview-low', track: 'A1', start: 0, duration: 2, volume: 0.85, name: 'Answer 1' },
            { media: 'p9-interview-good', track: 'A1', start: 2, duration: 2, volume: 0.8, name: 'Answer 2' },
            { media: 'p9-interview-loud', track: 'A1', start: 4, duration: 2, volume: 1, name: 'Answer 3' },
            { media: 'p9-interview-good', track: 'A1', start: 6, duration: 2, volume: 0.6, name: 'Answer 4' },
          ],
        },
        task: {
          title: 'Match four answers',
          brief:
            'Keep all four clips in place. Select each clip and adjust Volume under Audio in Inspector. Use the first clip as your reference. Play across all three joins to check your levels.',
          steps: [
            {
              text: 'Set Answer 1 to a usable reference.',
              hint: 'Leave its volume around 0.85.',
              target: T.editorGuide.volume('Answer 1', 0.85),
              check: (api) =>
                matches(api, 0),
            },
            {
              text: 'Match Answer 2 to the reference.',
              hint: 'With Answer 1 at 0.85, use about 0.31 on the 0–1 slider. Compare the repeated first phrase.',
              target: T.editorGuide.volume('Answer 2', 0.31),
              check: (api) =>
                matches(api, 1),
            },
            {
              text: 'Match Answer 3 to the reference.',
              hint: 'With Answer 1 at 0.85, use about 0.17 on the 0–1 slider. Compare the repeated first phrase.',
              target: T.editorGuide.volume('Answer 3', 0.17),
              check: (api) =>
                matches(api, 2),
            },
            {
              text: 'Match Answer 4 to the reference.',
              hint: 'With Answer 1 at 0.85, use about 0.31 on the 0–1 slider. Compare the repeated first phrase.',
              target: T.editorGuide.volume('Answer 4', 0.31),
              check: (api) =>
                matches(api, 3),
            },
          ],
        },
      },
    ],
    realCameraTitle: 'Try it',
  });
})();
