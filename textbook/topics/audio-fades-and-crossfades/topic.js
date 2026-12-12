(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const wave = (label, id) => H.wave(label, id);
  const frames = [wave('Abrupt tone', 'p9-pop'), wave('Smoothed tone', 'p9-fade')];
  H.study({
    slug: 'audio-fades-and-crossfades',
    frames: frames,
    captions: ['Abrupt edges', 'Ramped edges'],
    hook: [
      'Which version starts abruptly?',
      ['A', 'B'],
      0,
      'A jumps immediately to a strong signal. A short [[audio fade]] can prevent a [[pop]] at an edit.',
    ],
    objectives: ['Identify abrupt and gradual edges.', 'Apply outer fades and an overlapping crossfade.'],
    teachTitle: 'Listen to the join',
    intro: 'Compare the first and last instant of the tone.',
    teach:
      ["When sound starts or stops suddenly in the middle of a wave, the speaker jumps and you hear a small click, called a [[pop]]. Pops happen at the beginning and end of clips, and wherever you cut two sounds together.","An [[audio fade]] fixes this by changing the volume gradually. A fade-in starts at silence and rises. A fade-out falls to silence. Even a fade of a few frames is enough to remove a pop without anyone noticing it.","A [[crossfade]] joins two clips that overlap: the first fades out while the second fades in, so neither cuts off abruptly. It is the standard way to blend two pieces of music or two background sounds. Keep fades short on speech. A long fade-in can swallow the first word of a sentence."],
    practiceTitle: "Smooth the joins",
    activities: [
      H.section(
        'Hear the overlap',
        'The same two music clips meet at four seconds.',
        H.text('Listen from second 3 to second 5 in each version. In the second version, trace the outgoing sound with one hand and the incoming sound with the other.'),
        H.audio('p9-join-cut', 'Straight cut', [{ label: 'Replay the join', from: 3, to: 5 }]),
        H.audio('p9-join-blend', 'Half-second crossfade', [{ label: 'Replay the join', from: 3, to: 5 }]),
      ),
    ],
    rounds: [],
    questions: [
      [
        1,
        'Which feature suggests a fade?',
        'The gradual rise and fall',
        [["The file name","Trace the outer envelope."],["A tall spike at the start","A spike is an abrupt start."],["A flat line in the middle","A flat line is silence."]],
        'Trace the outer envelope.',
        'Amplitude changes gradually at both ends.',
      ],
      [
        null,
        'At a crossfade, what happens during the shared interval?',
        'Outgoing sound falls as incoming sound rises',
        [["Both sounds stop for a gap","Picture their levels over time."],["Both sounds get louder","One rises while the other falls."],["The picture dissolves","This is about the sound."]],
        'Picture their levels over time.',
        'The two fades bridge the join.',
      ],
      [
        null,
        'When could an overly long fade cause trouble?',
        'It hides the first syllable',
        [["It adds picture frames","Think about an immediate spoken onset."],["It makes a pop","Fades remove pops."],["It changes the music’s tempo","Fades change volume, not speed."]],
        'Think about an immediate spoken onset.',
        'A slow rise can bury an opening word.',
      ],
    ],
    remember: [
      'An [[audio fade]] softens an edge.',
      'A [[crossfade]] overlaps two changing levels.',
      'Listen for a [[pop]] at the exact join.',
    ],
    realCamera: 'Crossfade two recordings and listen closely at the join.',
    sketch: 'Draw the two level lines across an overlap.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p9-pop', 'A'], ['p9-fade', 'B']),
    realCameraTitle: 'Try it',
    minutes: 10,
    practice: [
      {
        type: 'editor-exercise',
        level: 2,
        media: ['p9-music-bed-a', 'p9-music-bed-b'],
        timeline: {
          video: 1,
          audio: 2,
          clips: [
            { media: 'p9-music-bed-a', track: 'A1', start: 0, duration: 4, volume: 1, name: 'Opening bed' },
            { media: 'p9-music-bed-b', track: 'A2', start: 3.5, duration: 4, volume: 1, name: 'Closing bed' },
          ],
        },
        task: {
          title: 'Smooth the music join',
          brief:
            'The beds already overlap from 3.5 to 4 seconds. Apply audio transitions at the outer edges and on both sides of the overlap. Play through the join. What sound did the fade soften or hide?',
          steps: [
            {
              text: 'Fade in the first bed.',
              hint: 'Open Effects and choose Audio Transitions. Drag Cross Fade 0 dB to the left edge of Opening bed.',
              target: T.editorGuide.transition('in', 'Opening bed', 'Cross Fade 0 dB', 'atrans'),
              check: (api) =>
                api.clips().some((c) => c.name === 'Opening bed' && H.audibleClip(api, c) && api.near(c.end, 4, 1 / api.fps) && /^afade/.test(c.transitionIn || '')),
            },
            {
              text: 'Crossfade the overlapping beds.',
              hint: 'Drag Cross Fade 0 dB to the right edge of Opening bed and the left edge of Closing bed.',
              target: (api) => api.clips().some((c) => c.name === 'Opening bed' && H.audibleClip(api, c) && api.near(c.end, 4, 1 / api.fps) && /^afade/.test(c.transitionOut || '')) ? T.editorGuide.transition('in', 'Closing bed', 'Cross Fade 0 dB', 'atrans') : T.editorGuide.transition('out', 'Opening bed', 'Cross Fade 0 dB', 'atrans'),
              check: (api) =>
                api.clips().some((c) => c.name === 'Opening bed' && H.audibleClip(api, c) && api.near(c.end, 4, 1 / api.fps) && /^afade/.test(c.transitionOut || '')) &&
                api.clips().some((c) => c.name === 'Closing bed' && H.audibleClip(api, c) && api.near(c.start, 3.5, 1 / api.fps) && /^afade/.test(c.transitionIn || '')),
            },
            {
              text: 'Fade out the closing bed.',
              hint: 'Drag Cross Fade 0 dB to the right edge of Closing bed.',
              target: T.editorGuide.transition('out', 'Closing bed', 'Cross Fade 0 dB', 'atrans'),
              check: (api) =>
                api.clips().some((c) => c.name === 'Closing bed' && H.audibleClip(api, c) && api.near(c.start, 3.5, 1 / api.fps) && /^afade/.test(c.transitionOut || '')),
            },
          ],
        },
      },
    ],
  });
})();
