(function () {
  'use strict';
  const T = window.Textbook,
    H = T.studio;
  const wave = (label, id) => H.wave(label, id);
  const frames = [wave('Four faults', 'p9-four-problems'), wave('Clear reference', 'p9-interview-good')];
  H.study({
    slug: 'sound-judgment',
    frames: frames,
    captions: ['Deliberately damaged mix', 'Clean voice reference'],
    hook: [
      'Which changes can you hear in the fault reel?',
      ['Rough words, buried voice, abrupt tone, level jump', 'Four clean repeats at the same level'],
      0,
      'The reel changes problems across time. Use the [[waveform]] to locate each moment, then listen for the cause.',
    ],
    objectives: [
      'Diagnose four distinct mix faults.',
      'Repair sources, balance, level and edges before export.',
    ],
    teachTitle: 'Check the whole mix',
    intro: 'Listen once for meaning and again for the exact faults.',
    teach:
      ["This review puts Part 9 together. Listen to the whole sequence once for meaning, as a viewer would. Then listen again with headphones and stop at every problem. Use the [[waveform]] to find each moment quickly.","Diagnose before you fix, because each fault has its own repair. Rough words can mean clipping. Solo the source and check whether the distortion remains at a lower volume. Lowering the volume will not fix it, so use a clean take. Words lost under music need [[ducking]]. A line that jumps louder or quieter needs its [[clip volume]] matched to the rest.","Then check every join. A click at a cut needs a short [[audio fade]]. Watch the lips on a later word to confirm [[sync]]. Finally, play the whole [[mix]] from start to finish without stopping, the way the audience will."],
    practiceTitle: "Repair the mix",
    activities: [
      H.section(
        'Find the fault by ear',
        'Play each section. Name the symptom before choosing a repair. Compare the voice with the clean recording below.',
        H.audio('p9-four-problems', 'Four faults', [
          { label: '0–2 s', from: 0, to: 2 },
          { label: '2–4 s', from: 2, to: 4 },
          { label: '4–6 s', from: 4, to: 6 },
          { label: '6–10 s', from: 6, to: 10 },
        ]),
        H.audio('p9-interview-good', 'Clean sentence'),
      ),
    ],
    rounds: [],
    questions: [
      [
        0,
        'A distorted word stays rough after you reduce its volume. What next?',
        'Replace the clipped source with a clean take',
        [["Lower the entire mix again","Consider when the distortion was recorded."],["Add a fade to the word","A fade softens edges; it cannot remove distortion."],["Raise the music to cover it","That buries the other words too."]],
        'Consider when the distortion was recorded.',
        'Changing playback gain cannot rebuild the original missing peaks.',
      ],
      [
        null,
        'A word disappears only when the music plays. Which repair fits?',
        'Duck the music',
        [["Crossfade the camera picture","Compare voice with the music muted."],["Raise the master","The master raises the music too."],["Delete the music track","The brief still needs music."]],
        'Compare voice with the music muted.',
        'Only the simultaneous bed masks the word.',
      ],
      [
        null,
        'A pickup is much quieter than the previous line. Which control is most local?',
        'Pickup clip volume',
        [["Master output","The rest of the mix already works."],["Music volume","The pickup is the clip that is too quiet."],["A crossfade","A crossfade blends edges; it does not match levels."]],
        'The rest of the mix already works.',
        'Adjusting only the pickup preserves adjacent levels.',
      ],
    ],
    remember: [
      'Inspect the [[waveform]] and listen for the cause.',
      'Set [[clip volume]] and [[ducking]] for a clear [[mix]].',
      'Check [[audio fade]] edges and [[sync]] before export.',
    ],
    realCamera: 'Trade edits with a partner. Find one fault without a label. Log the time, cause and repair. Play the same few seconds before and after the change to show what improved.',
    sketch: 'Draw a problem and its corrected waveform or mix setting.',
    frameLabels: ['Before', 'After'],
    hookMedia: H.audioHook(['p9-four-problems', 'Four-fault reel']),
    review: ['waveform', 'clip-volume', 'ducking', 'mix', 'audio-fade', 'sync'],
    teachVisual: H.steps(
      'Check whether the source itself is distorted.',
      'Listen to speech with and without the music.',
      'Compare the levels of neighboring lines.',
      'Listen across starts, joins and ends.',
      'Check synchronization at the beginning and end.',
    ),
    practice: [
      H.listening(
        [
          'Which take needs a replacement because its source clipped?',
          ['p5-gain-good', 'p5-gain-clipped'],
          1,
          'Listen for roughness on loud syllables.',
          'The repeated distortion is in the source.',
        ],
        [
          'Which mix buries the line?',
          ['p9-mix-mask', 'p9-mix-clear'],
          0,
          'Try repeating the last few words.',
          'The louder music covers speech.',
        ],
        [
          'Which edge needs a short fade?',
          ['p9-fade', 'p9-pop'],
          1,
          'Listen to the beginning and ending of the tone.',
          'The abrupt edge creates the click.',
        ],
      ),
      H.text('Apply four repairs. Then listen across the join at 5 seconds. The final instruction should follow the first two sentences without a level jump.'),
      {
        type: 'editor-exercise',
        level: 2,
        media: ['p5-gain-clipped', 'p5-gain-good', 'p9-music-bed'],
        timeline: {
          video: 1,
          audio: 3,
          clips: [
            {
              media: 'p5-gain-clipped',
              track: 'A1',
              start: 0,
              duration: 5,
              volume: 1,
              name: 'Damaged original',
            },
            {
              media: 'p5-gain-good',
              track: 'A2',
              start: 0,
              duration: 5,
              volume: 0.68,
              name: 'Clean replacement',
            },
            { media: 'p5-gain-good', track: 'A2', start: 5, in: 5, duration: 3, volume: 0.18, name: 'Quiet pickup' },
            { media: 'p9-music-bed', track: 'A3', start: 0, duration: 8, volume: 1, name: 'Music bed' },
          ],
        },
        task: {
          title: 'Repair the interview mix',
          brief:
            'A1 has a clipped line. A2 has its clean alternate and a quiet pickup. A3 carries loud music with an abrupt opening. Keep the clean dialogue and fix the music.',
          steps: [
            {
              text: 'Use the clean alternate instead of the clipped original.',
              hint: 'Mute A1. Leave the clean replacement enabled on A2.',
              target: (api) => api.tracks().some((t) => t.name === 'A1' && !t.muted) ? { at: 'mute:A1', say: 'Click <b>M</b> on A1.' } : { at: 'mute:A2', say: 'Turn <b>M</b> off on A2.' },
              check: (api) =>
                api.tracks().some((t) => t.name === 'A1' && t.muted) &&
                api.tracks().some((t) => t.name === 'A2' && !t.muted) &&
                api.clips('A2').some((c) => c.name === 'Clean replacement' && H.audibleClip(api, c) && c.volume > 0.5 && c.start === 0 && c.end === 5),
            },
            {
              text: 'Bring the quiet pickup within range of the replacement.',
              hint: 'Select Quiet pickup. Open Inspector and set Volume near 0.68.',
              target: T.editorGuide.volume('Quiet pickup', 0.68),
              check: (api) =>
                api
                  .clips('A2')
                  .some((c) => c.name === 'Quiet pickup' && H.audibleClip(api, c) && c.in === 5 && c.start === 5 && c.end === 8 &&
                    api.clips('A2').some(r => r.name === 'Clean replacement' && Math.abs(r.volume - c.volume) <= 0.06)),
            },
            {
              text: 'Leave an audible bed below the voice.',
              hint: 'Select Music bed and set Volume to about 0.20 in Inspector.',
              target: (api) => api.tracks().some((t) => t.name === 'A3' && t.muted) ? { at: 'mute:A3', say: 'Turn <b>M</b> off on A3.' } : T.editorGuide.volume('Music bed', 0.2)(api),
              check: (api) =>
                api
                  .clips('A3')
                  .some(
                    (c) => c.name === 'Music bed' && H.audibleClip(api, c) && c.start === 0 && c.end === 8 && c.volume >= 0.12 && c.volume <= 0.3,
                  ) && api.tracks().some((t) => t.name === 'A3' && !t.muted),
            },
            {
              text: 'Smooth the abrupt start of the music.',
              hint: 'Open Effects and choose Audio Transitions. Drag Cross Fade 0 dB to the left edge of Music bed.',
              target: T.editorGuide.transition('in', 'Music bed', 'Cross Fade 0 dB', 'atrans'),
              check: (api) =>
                api.clips().some((c) => c.name === 'Music bed' && /^afade/.test(c.transitionIn || '')),
            },
          ],
        },
      },
    ],
    minutes: 15,
    realCameraTitle: 'Try it',
  });
})();
