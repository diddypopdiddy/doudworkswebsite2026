(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const frames = [{ id: 'p4-puppet-rest' }, { id: 'p4-puppet-reach' }];
  H.study({
    slug: 'lotte-reiniger-and-silhouette-animation',
    frames,
    captions: ['Pose one', 'Pose two'],
    hook: [
      'Which part moved while the paper body stayed still?',
      ['The arm', 'The legs'],
      0,
      'The arm pivots at the shoulder and elbow. [[Cutout animation]] builds movement one photographed pose at a time.',
    ],
    objectives: [
      'Identify how a jointed cutout moves.',
      'Explain how backlight makes a silhouette readable.',
    ],
    teachTitle: 'A filmmaker working in paper',
    intro: 'In this original classroom example, look at the paper pieces and the outline of the gesture.',
    teach:
      ["Lotte Reiniger was a German filmmaker who cut her characters out of black card with scissors. She joined each figure at the shoulders, elbows and knees with fine wire, so every piece could move. Then she laid the figures on a sheet of glass lit from underneath.","This is [[cutout animation]]. The animator moves a piece a tiny amount, takes one photograph, moves it again and takes another. Played back at speed, the poses blend into movement. Reiniger’s feature <i>The Adventures of Prince Achmed</i> (1926) took about three years to make.","Because the light comes from behind, the figures show up only as dark shapes. In [[silhouette animation]] facial details can disappear, so the outline has to tell the story. A hand that breaks away from the body reads as a gesture. A hand held against the body disappears. <a href=\"https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations\">Reiniger describes her process.</a>"],
    afterTeach: [
      {
        type: 'quick-check',
        ...H.q(
          frames[1],
          'How does the figure communicate without facial detail?',
          'The hand clears the torso in outline',
          'The camera records a close-up of the eyes',
          'Trace the outer contour.',
          'The contour shows the reach.',
        ),
      },
    ],
    activities: [
      H.section(
        'Watch the outline change',
        'A small joint movement can carry the action across several frames.',
        H.text('Watch this original movement study and pause when the hand lifts.'),
        H.watch(
          'study-cutout',
          'Original movement study',
          2,
          'Could you read the same gesture if the arm crossed the chest?',
        ),
      ),
      H.section(
        'Direct a silent signal',
        'Your character wants a friend to stop. Can a viewer read the signal without seeing any fingers?',
        H.text('Use Reiniger’s method. Keep the light behind the paper and the camera still. Start with the arm down. Sketch the next pose and the last pose. Ask a partner to name the gesture.'),
        {
          type: 'quick-check',
          ...H.q(null, 'Your partner misses the raised hand because it overlaps the head. Which change would help?',
            'Pivot the elbow until a strip of light separates the hand from the head',
            'Draw small finger lines on the dark paper',
            'Look for a change in the outer edge.',
            'The gap of light lets the viewer follow the hand and head as separate shapes.'),
        },
        {
          type: 'callout',
          kind: 'history',
          html: 'Move, photograph, repeat. The same frame-by-frame principle returns in stop motion.',
          link: { href: '../stop-motion-and-constructed-action/index.html', label: 'Explore stop motion' },
        },
      ),
    ],
    rounds: [],
    questions: [
      [
        1,
        'Which detail communicates the gesture?',
        'The hand breaking the body outline',
        [["The colour of the sleeve","Find the hand against the lit background."],["The expression on the face","A silhouette shows no face detail."],["The texture of the paper","Texture is hidden when the figure is lit from behind."]],
        'Find the hand against the lit background.',
        'The hand separates clearly from the torso.',
      ],
      [
        null,
        'What must happen between exposures?',
        'A small change to a joint or position',
        [["A continuous camera pan","Think about individual poses."],["Nothing; the camera records the motion","The figures cannot move by themselves."],["A new figure cut for every frame","Jointed figures are reused and moved a little each time."]],
        'Think about individual poses.',
        'Small pose changes appear to move in playback.',
      ],
      [
        null,
        'Where would you place the light to make a dark figure?',
        'Behind the cutout',
        [["On the front of the cutout","Think about what faces the camera."],["Directly above the camera","That lights the front of the figure."],["No light is needed","Without light behind it, the figure cannot stand out as a dark shape."]],
        'Think about what faces the camera.',
        'The bright field outlines the unlit shape.',
      ],
    ],
    remember: [
      '[[Cutout animation]] uses separately moved pieces.',
      '[[Silhouette animation]] uses outline to show action.',
      'Backlight separates a dark cutout from a bright background.',
    ],
    realCamera: 'Cut a paper figure. Photograph three poses against a lit window.',
    sketch: 'Draw two poses whose action reads in outline.',
    frameLabels: ['First setup', 'Revised setup'],
    realCameraTitle: 'Try it',
  });
})();
