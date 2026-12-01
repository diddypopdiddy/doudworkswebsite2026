(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const captions = ['Sharp cheek shadow', 'Gradual cheek shadow'];
  const frames = [{ id: 'p4-hard-edge' }, { id: 'p4-soft-edge' }];
  H.study({
    slug: 'hard-and-soft-light',
    frames,
    captions,
    hook: [
      'Which shadow changes more gradually from light to dark?',
      ['A', 'B'],
      1,
      'The shadow in B has a wider transition. [[Soft light]] produces a less distinct [[shadow edge]].',
    ],
    objectives: ['Distinguish hard and soft edges.', 'Choose a source size for a shot.'],
    teachTitle: 'Inspect the edge',
    intro: 'Compare the boundary on the shaded cheek.',
    teach:
      ["Look at the edge of a shadow, where dark changes to light. That boundary is the [[shadow edge]]. A crisp, sharp edge comes from [[hard light]]. A gradual, blurry edge comes from [[soft light]].","What decides it is how big the light looks from where the subject sits. A bare bulb or the midday sun is small compared with the person, so it makes hard light. A big window or a cloudy sky surrounds the person with light, so the shadows soften.","You can change a hard light into a soft one. Put [[diffusion]], such as a white sheet or a shower curtain, in front of the lamp, or bounce the lamp off a white wall. The sheet or wall becomes the new, bigger source. Soft light is kind to faces in interviews. Hard light suits drama, mystery and bright summer scenes."],
    practiceTitle: "Choose the source",
    teachVisual: H.row(
      [{ id: 'p4-source-bulb' }, 'Small bare bulb'],
      [{ id: 'p4-source-diffuser' }, 'Broad diffusion screen'],
      [{ id: 'p4-source-window' }, 'Large nearby window'],
    ),
    activities: [
      H.section(
        'Switch between the shadows',
        'These generated portraits match the subject, camera angle and light direction.',
        H.text('Predict which setup would give a sharp nose shadow, then switch.'),
        { ...H.compare(frames[0], frames[1], ['Hard', 'Soft'], captions), mode: 'divider' },
      ),
      H.section(
        'Change the size of the light',
        'The same light, with and without a softbox.',
        H.text('Put the softbox on and take it off. Watch the edge of the nose shadow each time.'),
        { type: 'studio-room', lesson: 'hard-and-soft-light' },
      ),
    ],
    rounds: [
      [
        'Keep skin shadows gentle in our interview.',
        [0, 1],
        1,
        'Trace the cheek edge.',
        'The blurred edge transitions gradually.',
      ],
      [
        'Give our detective a crisp shadow.',
        [0, 1],
        0,
        'Find the narrowest transition.',
        'A small source gives a defined edge.',
      ],
      [
        'The product label must remain readable across its curved side.',
        [1, 0],
        0,
        'Think about harsh changes across the surface.',
        'A broad source reduces abrupt shadow changes.',
      ],
      [
        'Our cartoon villain needs a sharply drawn shadow.',
        [1, 0],
        1,
        'Look for an abrupt boundary.',
        'The hard edge reads like a drawn shape.',
      ],
    ],
    questions: [
      [
        1,
        'Which source could create this shadow edge?',
        'A large nearby window',
        [["A small distant bulb","Look at the width of the edge."],["A bare phone flashlight","A tiny source makes a crisp edge."],["The midday sun","The sun is far away and looks small, so it makes hard shadows."]],
        'Look at the width of the edge.',
        'A large apparent source wraps light around the form.',
      ],
      [
        null,
        'Moving a softbox farther away makes it appear what size?',
        'Smaller to the subject',
        [["Larger to the subject","Imagine looking toward the box."],["The same size","Picture the box from far away. Does it look the same?"],["It disappears","It still lights the subject, just as a smaller source."]],
        'Imagine looking toward the box.',
        'Its apparent size shrinks with distance.',
      ],
      [
        null,
        'What makes a sheet useful as diffusion?',
        'It becomes a broad glowing source',
        [["It turns the light blue","Consider the visible area emitting light."],["It makes the lamp brighter","Diffusion spreads light out; it usually makes it a little dimmer."],["It blocks all the light","A sheet lets light through and spreads it."]],
        'Consider the visible area emitting light.',
        'A larger glowing area softens shadows.',
      ],
    ],
    remember: [
      '[[Hard light]] gives a sharp [[shadow edge]].',
      '[[Soft light]] gives a gradual [[shadow edge]].',
      '[[Diffusion]] can enlarge the apparent source.',
    ],
    realCamera: 'Compare a small LED with light bounced from a large white wall. Keep the face in place.',
    sketch: 'Draw the difference between a sharp and gradual shadow edge.',
    frameLabels: ['First setup', 'Revised setup'],
  });
})();
