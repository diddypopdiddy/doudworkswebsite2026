(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const wave = (label, id) => H.wave(label, id);
  const frames = [
    wave('Camera source', 'p9-performance-camera'),
    wave('Recorder source', 'p9-performance-recorder'),
  ];
  H.study({
    slug: 'performance-synchronization',
    frames: frames,
    captions: ['Camera clap', 'Recorder clap later'],
    hook: [
      'Which source has its tall clap farther to the right?',
      ['A', 'B'],
      1,
      'The separate recorder’s peak is later. The time difference is the [[offset]] between their [[slate clap]] marks.',
    ],
    objectives: ['Calculate an offset from a shared clap.', 'Align two tracks within one video frame.'],
    teachTitle: 'Match a shared moment',
    intro: 'Find the clap in each simulated source. Listen for a double hit before moving the recorder clip, then play the aligned tracks together.',
    teach:
      ["For music videos and interviews, picture and sound are often recorded on separate devices: a camera and an audio recorder. The two files start at different moments, so in the edit you have to line them up. When they match, they are in [[sync]].","A [[slate clap]] makes this easy. At the start of the take, someone claps once in view of the camera. The video shows the moment the hands meet, and the audio shows a tall, narrow spike. The time difference between the two is the [[offset]]. Slide the audio clip until the spike sits exactly under the frame where the hands touch.","Then check [[lip sync]] later in the take. Watch a word that starts with “p” or “b”, where the lips close. If the sound arrives before or after the lips, nudge it one frame at a time. Long takes can drift, so check near the end too."],
    practiceTitle: "Line it up",
    activities: [],
    rounds: [],
    questions: [
      [
        1,
        'The recorder starts the clap at 1.20 s, camera at 1.00 s. What is the difference?',
        '0.20 s',
        [["2.20 s","Subtract the times for the same event."],["1.00 s","That is the camera time, not the difference."],["0.02 s","Check the decimal places."]],
        'Subtract the times for the same event.',
        'The recorder mark is two tenths later.',
      ],
      [
        null,
        'A recorder peak is late on the timeline. Which way should its clip move?',
        'Earlier',
        [["Later","Imagine sliding its peak over the camera peak."],["It should not move","The peaks do not line up yet."],["Move the video instead and leave both late","Line up the two peaks."]],
        'Imagine sliding its peak over the camera peak.',
        'Moving left subtracts the delay.',
      ],
      [
        null,
        'After the clap matches, what should you inspect near the end?',
        'Mouth closure and the matching sound',
        [["The file icon color","Think about drift later in a take."],["The title of the clip","Watch the mouth."],["Nothing else; the clap matched","Long takes can drift."]],
        'Think about drift later in a take.',
        'Checking a later consonant detects drift.',
      ],
    ],
    remember: [
      'A [[slate clap]] gives both tracks a common event.',
      'Remove the [[offset]] to achieve [[sync]].',
      'Check [[lip sync]] beyond the first clap.',
    ],
    realCamera: 'Record a clap on two devices. Align the peaks, then check a later spoken word.',
    sketch: 'Mark both clap peaks and draw the required move.',
    frameLabels: ['Before', 'After'],
    practice: [
      {
        type: 'editor-exercise',
        level: 2,
        media: ['p8-sync-clap', 'p9-performance-camera', 'p9-performance-recorder'],
        timeline: {
          video: 1,
          audio: 2,
          clips: [
            { media: 'p8-sync-clap', track: 'V1', start: 0, duration: 5, volume: 1 },
            {
              media: 'p9-performance-camera',
              track: 'A1',
              start: 1,
              duration: 8,
              volume: 1,
              name: 'Camera reference',
            },
            {
              media: 'p9-performance-recorder',
              track: 'A2',
              start: 1.9,
              duration: 8,
              volume: 1,
              name: 'Separate recorder',
            },
          ],
        },
        task: {
          title: 'Align the same clap',
          brief:
            'The picture clap lands at 2.00 s. Keep the camera reference in place. Move the separate recorder clip until both peaks match. The audio continues beyond the picture. Listen for a single “b” in the second “book.” If the clap matches but later words separate, check for drift.',
          steps: [
            {
              text: 'Align the recorder within one frame of the camera clap.',
              hint: 'Its source clap is at 1.20 s. Move the recorder start to about 0.80 s on A2.',
              target: { at: 'clip:Separate recorder', say: 'Drag the recorder clip left until its clap spike lines up with the camera clap at 2 seconds.' },
              check: (api) =>
                api
                  .clips('A2')
                  .some(
                    (c) =>
                      c.media === 'p9-performance-recorder' && H.audibleClip(api, c) && c.in < 1.2 && c.out >= 7.85 &&
                      api.near(c.start + 1.2 - c.in, 2, 1 / api.fps + 0.00001),
                  ),
            },
            {
              text: 'Keep the camera reference at its original time.',
              hint: 'The camera clip starts at 1.00 s and its clap is a second into that source.',
              target: { at: 'clip:Camera reference', say: 'Drag the camera clip back so it starts at 1 second.' },
              check: (api) =>
                api
                  .clips('A1')
                  .some((c) => c.media === 'p9-performance-camera' && H.audibleClip(api, c) && c.in < 1 && c.out >= 7.65 && api.near(c.start + 1 - c.in, 2, 1 / api.fps)),
            },
          ],
        },
      },
    ],
    minutes: 15,
    realCameraTitle: 'Try it',
  });
})();
