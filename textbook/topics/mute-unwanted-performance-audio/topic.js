(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const diag = (rows) => H.art('diagram', rows, rows.map((pair) => pair.join(': ')).join('. '));
  const frames = [
    diag([
      ['A1 camera', 'Traffic and music'],
      ['A2 performance', 'Clean score'],
    ]),
    diag([
      ['A1 mute', 'Reference retained'],
      ['A2 enabled', 'Audience hears music'],
    ]),
  ];
  H.study({
    slug: 'mute-unwanted-performance-audio',
    frames: frames,
    captions: ['Two recordings', 'Delivery mix'],
    hook: [
      'Which recording has street noise competing with the performance?',
      ['A', 'B'],
      0,
      'The same keyboard line plays twice. An engine swells around the fourth second in A. [[Solo]] identifies a track and [[mute]] removes it from playback without deleting it.',
    ],
    objectives: [
      'Use solo to identify the scratch track.',
      'Mute unwanted audio while preserving a clean performance.',
    ],
    teachTitle: 'Identify the unwanted track',
    intro: 'A camera recording can help with sync before you silence it.',
    teach:
      ["A music video often has two audio tracks. The camera records a rough scratch track with room noise, which helps you line up the shots. The clean song comes from a separate file. In the finished video, viewers should hear only the clean song.","Three controls help. [[Solo]] plays one track by itself so you can hear exactly what is on it. [[Mute]] silences a whole track without deleting it, so you can still see its waveform for syncing.","Sometimes only one clip on a track is a problem, like a noisy take in the middle. [[Disable a clip|disable-a-clip]] to switch off just that clip and keep the rest playing. Before you export, release Solo and play the whole sequence, so you hear exactly what the audience will hear."],
    practiceTitle: "Silence the scratch track",
    activities: [],
    rounds: [],
    questions: [
      [
        0,
        'Which track should remain audible for this clean music delivery?',
        'A2 performance',
        [["A1 camera","Check which source carries the intended song."],["Both tracks together","The camera track adds street noise."],["Neither track","The song must stay audible."]],
        'Check which source carries the intended song.',
        'A2 holds the clean music.',
      ],
      [
        null,
        'Only one noisy clip on A1 should disappear. What is the precise control?',
        'Disable that one clip',
        [["Mute the whole A1 track","Other useful clips are on A1."],["Delete the A1 track","Deleting removes the useful clips too."],["Lower the master volume","That lowers everything."]],
        'Other useful clips are on A1.',
        'Disabling one clip preserves the rest.',
      ],
      [
        null,
        'Why release Solo before the final check?',
        'To hear the intended combination of tracks',
        [["To permanently erase the reference","Consider what Solo hides."],["To make the export faster","Solo affects what you hear, not speed."],["It does not matter","Solo can hide a track that would be in the final mix."]],
        'Consider what Solo hides.',
        'Solo can conceal another enabled track.',
      ],
    ],
    remember: [
      '[[Solo]] helps identify one track.',
      '[[Mute]] silences a track without deleting it.',
      '[[Disable a clip]] to silence only one timeline item.',
    ],
    realCamera: 'Mute camera audio under a performance. Solo each track briefly to verify the sources.',
    sketch: 'Label which track is a reference and which is delivered.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p9-street', 'A'], ['p9-music-bed', 'B']),
    practice: [
      {
        type: 'editor-exercise',
        level: 2,
        media: ['p8-sync-clap', 'p9-street', 'p9-music-bed'],
        timeline: {
          video: 1,
          audio: 2,
          clips: [
            { media: 'p8-sync-clap', track: 'V1', start: 0, duration: 5, volume: 1 },
            {
              media: 'p9-street',
              track: 'A1',
              start: 0,
              duration: 5,
              volume: 1,
              name: 'Camera traffic',
            },
            {
              media: 'p9-music-bed',
              track: 'A2',
              start: 0,
              duration: 5,
              volume: 1,
              name: 'Clean performance',
            },
          ],
        },
        task: {
          title: 'Deliver only the clean performance',
          brief:
            'Solo the camera track to identify the scratch audio. Release Solo, then mute the camera and retain the clean performance.',
          steps: [
            {
              text: 'Solo A1 to identify its unwanted sound.',
              hint: 'Use S in the A1 track header.',
              target: { at: 'solo:A1', say: 'Click <b>S</b> on A1, then play.' },
              check: (api) => api.tracks().some((t) => t.name === 'A1' && t.solo) && !api.tracks().some(t => t.name === 'A2' && t.solo),
              sticky: true,
            },
            {
              text: 'Release A1 Solo. Solo A2 and listen for the same music without the passing engine.',
              hint: 'Only the Solo button on A2 should be on.',
              target: (api) => api.tracks().some(t => t.name === 'A1' && t.solo)
                ? { at: 'solo:A1', say: 'Release Solo on A1.' }
                : { at: 'solo:A2', say: 'Click S on A2 and play the music.' },
              check: (api) => api.tracks().some(t => t.name === 'A2' && t.solo) &&
                !api.tracks().some(t => t.name === 'A1' && t.solo),
              sticky: true,
            },
            {
              text: 'Return only the unmuted, enabled performance to the final mix.',
              hint: 'Release S on all tracks. Turn on M for A1 only.',
              target: (api) => { const solo = api.tracks().find((t) => t.solo); if (solo) return { at: 'solo:' + solo.name, say: 'Click <b>S</b> again to release Solo.' }; const a1 = api.tracks().find((t) => t.name === 'A1'); if (a1 && !a1.muted) return { at: 'mute:A1', say: 'Click <b>M</b> on A1.' }; return { at: 'mute:A2', say: 'Click <b>M</b> on A2 to turn its mute off.' }; },
              check: (api) =>
                api.tracks().some((t) => t.name === 'A1' && t.muted) &&
                api.tracks().some((t) => t.name === 'A2' && !t.muted) &&
                api.tracks().every((t) => !t.solo) &&
                api.clips('A2').some((c) => c.media === 'p9-music-bed' && H.audibleClip(api, c) && c.start === 0 && c.duration >= 5),
            },
          ],
        },
      },
    ],
    minutes: 10,
    realCameraTitle: 'Try it',
  });
})();
