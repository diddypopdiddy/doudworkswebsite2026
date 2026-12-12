(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const frames = ['key', 'key-fill-back', 'key-fill', 'key-back'].map((state) => ({ id: 'p4-plot-' + state }));
  H.study({
    slug: 'three-point-lighting',
    frames,
    captions: ['Key only', 'Key, fill and back', 'Key and fill', 'Key and back'],
    hook: [
      'What appears around the head in B?',
      ['A bright rim', 'A second face'],
      0,
      'A [[back light]] creates the rim. In [[three-point lighting|three-point-lighting]], it separates hair from the wall.',
    ],
    objectives: ['Identify key, fill and back lights.', 'Place lights to keep a face readable and separate.'],
    teachTitle: 'Give each light a job',
    intro: 'Follow the cheek shadow and the hairline independently.',
    teach:
      ["[[Three-point lighting|three-point-lighting]] is the standard setup for interviews and talking heads. It uses three lights, and each one has a job.","The [[key light]] is the main and brightest light. It usually sits to one side of the camera, angled toward the face, and it sets the direction of the shadows. The [[fill light]] goes on the other side of the camera. It is softer or farther away, and it lifts the shadows the key leaves behind. A reflector can do the fill’s job.","The [[back light]] sits behind the subject, high and pointed at the back of the head and shoulders. It draws a thin bright rim that separates the person from the background. Set the lights one at a time: key first, then fill, then back light, and check the face on the monitor after each one."],
    practiceTitle: "Give each light its job",
    beforePractice: [
      H.quiz(
        H.q(
          frames[2],
          'The face is shaped and the shadow cheek is readable. What is missing?',
          'A back light',
          'The key lamp',
          'Inspect the edge of the hair.',
          'There is no bright rim.',
        ),
        H.q(
          frames[3],
          'There is a rim, but one cheek falls into darkness. Which source would open it?',
          'Fill',
          'Another back light',
          'Compare the shadow and hair separately.',
          'Fill controls cheek shadow.',
        ),
      ),
      H.text('Use the same clues to choose a setup.'),
    ],
    activities: [
      H.section(
        'Read the floor plan',
        'Three lamps, seen from above.',
        {
          type: 'text',
          html: '<p>This is the setup from above. The key and the fill sit on either side of the camera. The back light sits behind the subject, out of the shot. The studio below uses the same three marks.</p><div class="mini-diagram plan-diagram">' + H.threePointMap() + '</div>',
        },
        {
          type: 'quick-check',
          q: 'On the floor plan, which lamp is behind the subject?',
          options: [
            { text: 'The key light', clue: 'The key is in front, to the left of the camera.' },
            'The back light',
            { text: 'The fill light', clue: 'The fill is in front, to the right of the camera.' },
          ],
          answer: 1,
          explain: 'The back light is behind the subject, on the far side from the camera.',
        },
      ),
      H.section(
        'Build the setup in the studio',
        'Three lights from the kit, one job each.',
        H.text('Start in the dark. Add the key, the fill and the back light, and check the monitor after each one. Then switch lights off one at a time to see what each one was doing.'),
        { type: 'studio-room', lesson: 'three-point-lighting' },
      ),
    ],
    rounds: [
      [
        'I need the shadow side readable and a rim around the hair.',
        [0, 1],
        1,
        'Check both cheek and outline.',
        'Fill lifts the cheek and back light traces the hair.',
      ],
      [
        'Which setup is missing the back light?',
        [1, 2],
        1,
        'Check the outer edge of the shoulder.',
        'There is no rim on the shoulder.',
      ],
      [
        'Keep the rim but remove the fill for a darker profile.',
        [3, 2],
        0,
        'Find the bright outline and dark cheek together.',
        'Key and back leave a dark shadow side.',
      ],
    ],
    questions: [
      [
        2,
        'Which lamp would help separate the hair?',
        'Back light',
        [["More fill near the lens","Look at the outline against the wall."],["A brighter key light","The key lights the face, not the edge of the hair."],["Turn off the fill","That darkens the cheek but does not separate the hair."]],
        'Look at the outline against the wall.',
        'A source behind catches the edge.',
      ],
      [
        3,
        'Which lamp would open the dark cheek?',
        'Fill opposite the key',
        [["A second back light","Locate the missing facial detail."],["Move the key behind the person","That would make the face darker."],["Turn up the key light","A stronger key makes the lit cheek brighter. The other cheek still needs light."]],
        'Locate the missing facial detail.',
        'Fill returns light to the shadow.',
      ],
      [
        null,
        'A person looks screen left. Where could the key go for light from the gaze side?',
        'Left of camera, angled toward the face',
        [["Directly behind the person","Follow the subject’s gaze."],["Right of camera, on the side away from the gaze","That lights the back of the cheek. Follow the gaze."],["On the floor below the chin","Underlight looks spooky in an interview."]],
        'Follow the subject’s gaze.',
        'The face turns toward a screen-left key.',
      ],
    ],
    remember: [
      'The [[key light]] establishes direction.',
      '[[Fill light]] reveals shadow detail.',
      'A [[back light]] adds separation in [[three-point lighting|three-point-lighting]].',
    ],
    realCamera:
      'Use a window as key, white card as fill and a lamp behind the subject. Photograph each addition.',
    sketch: 'Sketch a top-down key, fill, back light, camera and chair.',
    frameLabels: ['First setup', 'Revised setup'],
    minutes: 15,
    review: ['fill-light'],
  });
})();
