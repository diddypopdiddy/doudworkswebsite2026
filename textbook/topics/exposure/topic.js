(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const photo = (filter) => H.photo('interview-a', filter);
  const captions = ['−3', '−2', '−1', '0', '+1', '+2', '+3'];
  const frames = [0.32, 0.52, 0.75, 1, 1.29, 1.68, 2.3].map((v) => photo('brightness(' + v + ')'));
  H.study({
    cameraSection: {
      id: 'camera-practice', title: 'Expose for a face by a window',
      intro: 'Set up the interview so a pale shirt passing the camera does not change the brightness of the face.',
      blocks: [{
        type: 'camera-sim', title: 'Hold the interview exposure', body: ['g97', 'hcx1600', 'phone'], level: 2, scene: 'interview-window',
        start: { power: true, mode: 'P', settings: { comp: 2 } }, callAction: true,
        tasks: [
          { text: 'Check highlights with zebras. Expose for the face, then lock and record through the person crossing in white.',
            hint: 'Turn on Zebra Pattern, tap the face to meter it, adjust exposure toward zero and lock. Record, call action and wait until the person in white passes.',
            check: s => s.takes.some(t => t.covers('crossing', 'crossing', .8) && t.exposed() && t.settings.zebras && t.settings.exposureLocked) }
        ],
        forBody: {
          hcx1600: { level: 3, faults: ['nd-wrong'], start: { power: true, mode: 'MANU', settings: { iso: 'AUTO' } },
            tasks: [{ text: 'Clear the heavy ND filter for this indoor interview and record a correctly exposed face.',
              hint: 'Close the LCD to reach the ND FILTER switch. Choose CLR, then reopen the monitor to check the face. IRIS and GAIN also affect exposure.',
              check: s => s.fixed('nd-wrong') && s.takes.some(t => t.length >= 2 && t.settings.nd === 0 && t.exposed()) }] },
          phone: { start: { power: true, settings: { comp: 2, sideways: true } }, tasks: [{ text: 'Set exposure for the face, engage AE/AF LOCK and record through the person crossing in white.',
            hint: 'Hold the face to lock. Adjust the sun control. Record, call action and keep rolling through the crossing.',
            check: s => s.takes.some(t => t.covers('crossing', 'crossing', .8) && t.settings.exposureLocked && t.exposed()) }] }
        }, doneText: 'Your take holds exposure on the interview subject.'
      }]
    },
    slug: 'exposure',
    frames: frames,
    captions: ['−3', '−2', '−1', '0', '+1', '+2', '+3'],
    hook: [
      'Which frame loses more detail in its brightest areas?',
      ['A', 'B'],
      1,
      'The brightest surfaces in B merge into white. A region that records as pure white is [[overexposed]].',
    ],
    objectives: [
      'Recognize lost highlight and shadow detail.',
      'Adjust exposure for the face without washing out the room.',
    ],
    teachTitle: 'Read the face and the room',
    intro: 'Compare the same interview at three simulated settings.',
    teach:
      ["[[Exposure]] is how bright or dark the camera records the picture. Your eyes can see into a dark corner and out a bright window at the same time. A camera cannot. It has to choose one brightness for the whole frame.","If the picture is [[underexposed]], the shadows turn black and you lose the detail in a face. If it is [[overexposed]], bright areas such as a white wall or a sky turn pure white. That lost detail is gone. You cannot bring it back in the edit.","So set exposure for the most important thing, which is usually the face. Turn on [[zebras]] to see stripes over areas that are about to turn white. If the picture is too dark, add light to the scene first. Check that you can see detail on both cheeks."],
    practiceIntro: "Read each brief, then pick the frame with the right brightness.",
    practiceTitle: "Set the exposure",
    activities: [
      H.section(
        'Move through seven stops',
        'A setting that protects the window may leave the face too dark.',
        H.text(
          'Follow the face and window separately. Switch the warning stripes on to inspect bright pixels.',
        ),
        {
          ...H.slider(
            'Exposure',
            frames.map((ref, i) => [
              ref,
              captions[i],
              [
                'Face and dark clothing merge.',
                'Little detail in the shadows.',
                'Check the shaded cheek.',
                'Compare the two cheeks and the wall.',
                'The wall starts losing texture.',
                'Bright areas merge.',
                'The pale surfaces flatten into white.',
              ][i],
            ]),
          ),
          zebras: frames.map((_, i) => 'p4-zebra-' + i),
        },
      ),
      H.section(
        'Lock the phone exposure',
        'A phone can change brightness when a subject moves through the frame.',
        H.text('Set brightness before recording the answer.'),
        H.steps(
          'Tap the face to meter it.',
          'Hold to lock focus and [[exposure]] if your phone supports it.',
          'Move the exposure control while watching bright surfaces.',
          'If the face is still dark, turn the person toward a window.',
        ),
        {
          type: 'callout',
          kind: 'mistake',
          html: 'A bright window can fool the camera into making the face too dark. Check the face again after you lock exposure.',
        },
      ),
    ],
    rounds: [
      [
        'Keep detail in the face for the morning announcement.',
        [0, 3],
        1,
        'Compare the two cheeks.',
        'The middle setting preserves facial detail.',
      ],
      [
        'Keep the pale wall from becoming a white patch.',
        [3, 6],
        0,
        'Look for texture in the bright areas.',
        'The lower setting holds more wall detail.',
      ],
      [
        'We locked for the window. Which frame suggests the face needs its own light?',
        [0, 3],
        0,
        'Watch the eyes on the dark side.',
        'The face has fallen into shadow.',
      ],
    ],
    questions: [
      [
        6,
        'What is the clearest exposure warning here?',
        'Bright surfaces have merged',
        [["The hairstyle changed","Inspect the pale surfaces."],["The face is too small","Size is framing, not exposure. Look at the brightest areas."],["The colours look warmer","That is colour, not brightness. Look for areas with no detail."]],
        'Inspect the pale surfaces.',
        'Bright surfaces have lost visible differences.',
      ],
      [
        0,
        'Which adjustment helps this face while protecting a bright window?',
        'Add light to the face',
        [["Raise the whole frame several stops","Consider what happens to the window."],["Point the camera at the window and let it adjust","The camera would darken everything, including the face."],["Fix it later in the edit","Detail lost to white cannot be recovered."]],
        'Consider what happens to the window.',
        'Local light changes the face independently.',
      ],
      [
        null,
        'Why lock exposure before someone in white walks past?',
        'Prevent the camera changing brightness mid-answer',
        [["Increase the resolution","Think about what auto metering measures."],["Make the white clothing look grey","Locking does not change colours. Think about brightness jumping."],["Turn on the zebras","Zebras warn you. They do not stop the camera from changing."]],
        'Think about what auto metering measures.',
        'A locked setting keeps the face steady.',
      ],
    ],
    remember: [
      '[[Exposure]] sets the brightness you record.',
      '[[Underexposed]] shadows and [[overexposed]] highlights lose detail.',
      'Use [[zebras]] to check bright areas. Look for detail in the face.',
    ],
    realCamera: 'On a phone, hold on a face to lock exposure, then adjust brightness while checking a bright window. On a G97 with factory settings, hold AF/AE LOCK while watching for AEL. The practice camera has AF/AE Lock Hold on, so one press keeps the lock.',
    sketch: 'Sketch which detail you would save on a face near a window.',
    frameLabels: ['First setup', 'Revised setup'],
    hookMedia: H.pair(frames[0], frames[6]),
    teachVisual: H.row([frames[0], 'Under'], [frames[3], 'Middle'], [frames[6], 'Over']),
    minutes: 15,
  });
})();
