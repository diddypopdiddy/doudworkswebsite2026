(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const captions = ['Front', 'Side', 'Top', 'Under', 'Back'];
  const directions = ['front', 'side', 'top', 'under', 'back'];
  const frames = directions.map((direction) => ({ id: 'p4-dir-' + direction }));
  H.study({
    slug: 'light-direction',
    frames,
    captions,
    hook: [
      'Which face has a deeper shadow on one cheek?',
      ['A', 'B'],
      1,
      'One cheek drops into shadow in B. [[Side light]] makes a face look more sculpted.',
    ],
    objectives: ['Identify a light direction from a shadow.', 'Place a light for a requested mood.'],
    teachTitle: 'Read the shadow',
    intro: 'The shadow falls away from the source.',
    teach:
      ["Every light makes a shadow, and the shadow always falls away from the light. Look at where the shadows land on a face and you can tell where the lamp is, even when the lamp is out of the shot.","[[Front light]] comes from near the camera. It lights both cheeks evenly, so the face is easy to read. It is a good choice for a friendly introduction or the school news. [[Side light]] comes from one side. One cheek stays bright and the other drops into shadow, so the face looks more shaped and serious.","Light from above darkens the eye sockets. Light from below, like a flashlight under the chin, looks spooky because faces are rarely lit that way. [[Backlight]] comes from behind the subject. It outlines the head, and if no light reaches the front, the person becomes a [[silhouette]]."],
    practiceIntro: "Each director’s brief asks for a feeling. Choose the light direction that delivers it.",
    practiceTitle: "Light it for the brief",
    activities: [
      H.section(
        'Five places for one lamp',
        'The same face changes shape when the lamp moves.',
        H.text('Compare where the shadows fall in the five portraits. The diagram beside each portrait shows where the lamp sits.'),
        H.slider(
          'Light direction',
          frames.map((ref, i) => [
            ref,
            captions[i],
            [
              'The light faces the subject.',
              'One cheek faces away.',
              'The eye sockets darken.',
              'The brow is dark above a lit chin.',
              'The outline survives even when facial detail disappears.',
            ][i] + '<div class="mini-diagram">' + H.directionMap(directions[i]) + '</div>',
          ]),
        ),
      ),
      H.section(
        'Move the light yourself',
        'One light and five places to put it.',
        H.text('Pick each of the five places in the studio, or drag the light there. After every move, find the shadow on the monitor.'),
        { type: 'studio-room', lesson: 'light-direction' },
      ),
    ],
    rounds: [
      [
        'Make both eyes easy to read for a friendly introduction.',
        [0, 4],
        0,
        'Look for visible features.',
        'Front light shows both cheeks.',
      ],
      [
        'Give the mystery interview a strong shadow across one side.',
        [0, 1],
        1,
        'Look for a single dark cheek.',
        'Side light divides the face.',
      ],
      [
        'The campfire storyteller holds a flashlight below the chin.',
        [2, 3],
        1,
        'Which half of the face catches the light?',
        'Underlight brightens the chin.',
      ],
      [
        'Hide the runner’s identity but show their outline.',
        [4, 0],
        0,
        'Can you read the eyes?',
        'The lamp behind the subject lights the outline and leaves the face dark.',
      ],
    ],
    questions: [
      [
        4,
        'Why is the outline clearer than the eyes?',
        'The source is behind the subject',
        [["The source is below the chin","Inspect the rim."],["The source is next to the camera","Front light would show the eyes clearly."],["The camera is out of focus","The outline is sharp. Look at where the light lands."]],
        'Inspect the rim.',
        'Backlight catches the outline.',
      ],
      [
        2,
        'Which source would produce dark eye sockets?',
        'A lamp overhead',
        [["A lamp near the lens","Trace the shadow under the brow."],["A lamp below the chin","Light from below brightens the chin and darkens the brow."],["A lamp behind the subject","Backlight lights the outline, not the top of the face."]],
        'Trace the shadow under the brow.',
        'Top light casts shadows downward.',
      ],
      [
        null,
        'How could a side-lit host look friendlier while keeping the same lamp?',
        'Move the lamp toward the camera axis',
        [["Move it behind the chair","Think about which cheeks receive light."],["Lower the lamp below the chin","Underlight looks spooky, not friendly."],["Turn the lamp off and use the window behind them","That makes a silhouette."]],
        'Think about which cheeks receive light.',
        'Moving the lamp forward shows both cheeks.',
      ],
    ],
    remember: [
      '[[Front light]] makes faces easy to read.',
      '[[Side light]] gives a cheek shadow.',
      '[[Backlight]] can form a [[silhouette]].',
    ],
    realCamera: 'Use a phone flashlight from five directions. Keep the camera and subject still.',
    sketch: 'Draw a light and its matching shadow on a face.',
    frameLabels: ['First setup', 'Revised setup'],
  });
})();
