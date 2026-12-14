(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const frames = ['far', 'lav', 'boom', 'in'].map((position) => ({ id: 'p5-mic-' + position }));
  H.study({
    slug: 'microphone-placement',
    frames,
    captions: ['Distant phone', 'Lavalier on upper chest', 'Boom outside frame', 'Boom in frame'],
    hook: [
      'Which take sounds closer to the person?',
      ['A', 'B'],
      1,
      'B has more direct voice relative to the room. [[Mic distance]] affects that balance before you change gain.',
    ],
    objectives: [
      'Compare direct voice and room reflections at three distances.',
      'Choose and place a lav or boom without showing it.',
    ],
    teachTitle: 'Place the microphone near the source',
    intro: 'Look at the camera border before choosing a position.',
    teach:
      ["The single best way to improve sound is to get the microphone closer to the mouth. As [[mic distance]] grows, the voice gets quieter while the echo and noise of the room stay the same. Turning up the volume later makes both louder, so the voice never sounds close again.","A [[lavalier mic]] (a lav) clips onto clothing about a hand’s width below the chin. It moves with the speaker and stays close all the time. Hide the cable under the shirt, and keep the mic away from jackets, necklaces and hair, which rub and rustle.","A [[shotgun mic]] on a boom pole hangs just above the frame, pointed at the mouth. Its [[pickup pattern]] hears best in the direction it points, so aim it carefully. Check the monitor before every take. If the mic tip dips into the frame, lift it just clear of the picture and check the sound again."],
    practiceTitle: "Place the mic",
    afterTeach: [
      H.row(
        [H.pickup('Omnidirectional lav'), 'One lav pattern accepts sound around the capsule.'],
        [
          H.pickup('Directional shotgun'),
          'A shotgun favors the direction it points. Patterns vary by model.',
        ],
      ),
    ],
    activities: [
      H.section(
        'Compare three distances',
        'Increasing distance changes the balance of direct sound and room reflections.',
        H.text(
          'Play the same line from close, middle and far positions. Keep the same microphone selected. Listen for the tail after “table” as the direct voice gets quieter. These simulations vary a voice and its reflections. The distances are examples, and the sounds do not measure or rank real microphones.',
        ),
        {
          type: 'listen-choice',
          free: true,
          groups: ['Phone', 'Lav', 'Shotgun'].map((label, k) => ({
            label,
            options: ['close', 'middle', 'far'].map((v, i) => ({
              label: ['6 inches', '2 feet', '8 feet'][i],
              media: 'p5-distance-' + (k ? label.toLowerCase() + '-' : '') + v,
            })),
          })),
        },
      ),
      H.section(
        'Watch the border',
        'A few inches can put a boom tip inside the frame.',
        H.text('The blue box shows what the camera records. Look at the mic tip in each setup.'),
        H.row([frames[2], 'Boom clear of the frame'], [frames[3], 'Boom tip visible in the frame']),
        H.row(...frames.slice(2).map((frame, i) => {
          const rec=T.mediaRecord(frame.id), [x,y,w]=rec.cameraFrame;
          return [{id:frame.id, crop:[rec.w*x/100,rec.h*y/100,rec.w*w/100],
            alt:i?'The black mic tip intrudes above the speaker.':'The speaker has space above the hair. The mic is out of view.'},
            i?'Recorded view · mic at top left':'Recorded view · clear'];
        })),
        {
          type: 'quick-check',
          q: 'The boom tip is inside the blue box. What should the boom operator do?',
          options: [
            'Raise the boom until the tip is just outside the box',
            { text: 'Move the boom across the room', clue: 'Far away, the voice gets thin and the room gets loud.' },
            { text: 'Leave it; the editor can crop it out', clue: 'Cropping cuts into the picture. Fix it before recording.' },
          ],
          answer: 0,
          explain: 'Keep the boom as close as you can, with the tip just outside what the camera records.',
        },
      ),
      H.section(
        'Place the microphones yourself',
        'Closer is clearer, but the microphone must stay out of the shot.',
        H.text('Roll a take after every change. Listen for how much room you hear around the voice.'),
        { type: 'studio-room', lesson: 'microphone-placement' },
      ),
    ],
    rounds: [
      [
        'Record a seated interview with a small wearable mic.',
        [0, 1],
        1,
        'Look at the distance to the chest.',
        'The lav stays close to the speaker.',
      ],
      [
        'Follow a walking host while keeping the microphone with them.',
        [1, 0],
        0,
        'Check which position follows the speaker.',
        'A clip-on lav maintains distance.',
      ],
      [
        'Get a sideline answer with a boom, while keeping the mic invisible.',
        [3, 2],
        1,
        'Inspect the blue camera border.',
        'The boom aims toward the speaker just outside the frame.',
      ],
    ],
    questions: [
      [
        3,
        'What is wrong with this boom placement?',
        'The tip crosses the frame edge',
        [["The mic is too far outside the picture","Trace the blue boundary."],["The boom is pointing at the mouth","Pointing at the mouth is correct. Look at the frame edge."],["The mic is too close to the mouth","Close is good. Look at whether the mic is in the shot."]],
        'Trace the blue boundary.',
        'The mic is visible above the actor.',
      ],
      [
        1,
        'What might you hear if a jacket brushes this mic?',
        'Fabric rubbing against the capsule',
        [["A delayed color shift","Think about what touches the capsule."],["A clearer voice","Rubbing adds noise, not clarity."],["Nothing","Lavs are very sensitive to touch."]],
        'Think about what touches the capsule.',
        'The lav picks up nearby clothing movement.',
      ],
      [
        null,
        'What is the clearest first move for a distant, roomy voice?',
        'Move the microphone closer',
        [["Raise gain at the distant position","Consider what else raising gain amplifies."],["Add music to cover it","Music hides the problem and makes words harder to hear."],["Point the mic at the ceiling","Point it at the mouth."]],
        'Consider what else raising gain amplifies.',
        'A closer mic improves direct voice relative to room sound.',
      ],
    ],
    remember: [
      '[[Mic distance]] changes the voice-to-room balance.',
      'A [[lavalier mic]] travels with the speaker.',
      'Aim a [[shotgun mic]] with its [[pickup pattern]] in mind.',
    ],
    realCamera: 'Keep the microphone, gain and room the same. Record one sentence at six inches and at arm’s length. Play both for a partner. Which take has more room sound relative to the words?',
    sketch: 'Mark a lav and a boom position on a camera frame.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p5-distance-far', 'A'], ['p5-distance-close', 'B']),
    teachVisual: {
      type: 'hotspots',
      ...frames[1],
      points: [
        { x: 60, y: 83, label: 'Capsule', text: 'Fasten the capsule where clothing will not rub.' },
        {
          x: 59,
          y: 94,
          label: 'Cable',
          text: 'Secure the cable so a tug does not move the capsule.',
        },
      ],
    },
    minutes: 15,
  });
})();
