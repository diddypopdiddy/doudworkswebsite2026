(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const card = (title, alt, rows) => ({ svg: D.editCards(title, rows), alt });
  const line = (title, alt, length, clips, marks) => ({ svg: D.editTimeline({ title, length, lanes: [{ name: 'V1', clips }], marks }), alt });
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });
  const exercise = (level, media, timeline, title, brief, steps, options) => ({ type: 'editor-exercise', level, media, timeline, task: { title, brief, steps }, options });
  // more: walkthrough fields (target, say), see shared/guide.js
  const step = (text, hint, check, sticky = false, more) => ({ text, hint, check, sticky, ...more });

  const id = 'p8-sync-clap', clip = T.mediaRecord(id), clap = clip.events.clap;
  const moments = card('Three frames', 'Frame A: hands apart; frame B: palms touch; frame C: hands separate again.', [['A · Before', 'Hands apart'], ['B · Contact', 'Palms touch'], ['C · After', 'Hands separate']]);
  const marker = line('Clap practice', 'A six-second clip with a mark when the hands meet.', clip.duration, [['Clap', 0, clip.duration]], [['Clap', clap]]);
  T.topic({
    slug: 'playback-scrubbing-and-frame-stepping', minutes: 12, bigIdea: 'Find the exact frame you want.',
    hook: hook(moments, 'Which frame would you line up with the sharp sound of a clap?', ['A', 'B', 'C'], 1, 'The palms first touch in B. A [[frame step]] lets you land on that moment one picture at a time.'),
    vocab: ['scrub', 'frame-step', 'j-k-l-keys', 'timecode'], review: ['playhead', 'frame-rate'],
    objectives: ['Scrub to get near an action and step to its exact frame.', 'Read timecode and mark a verified moment.'],
    sections: [
      teach('Get close, then get exact', 'Playback tells you what happened. Stepping shows you exactly when.',
        '<p>[[Scrub]] by dragging the [[playhead]] through a shot. Tap a left or right arrow for a [[frame step]]. Watch the Timeline viewer to confirm the exact picture.</p><p>[[Timecode]] reads hours, minutes, seconds, then frames. This timeline starts at 01:00:00:00. Two seconds in, it reads 01:00:02:00. Use the [[J-K-L keys|j-k-l-keys]] to run backward, stop or run forward.</p>',
        figure(marker, 'The marker points you close. Pause and check the hands.')),
      practice('Practice: find the clap', 'Click the timeline ruler to control the Timeline viewer. Scrub near the clap and use an arrow key to land on the contact frame.',
        exercise(1, [id], { video: 1, audio: 1, clips: [{ media: id, track: 'V1', linkAudio: true, duration: clip.duration }], markers: [clap] },
          'Find the sync frame', '“I need the frame when the palms meet so I can line up the sound.”', [
            step('Park the playhead at the clap.', 'Click near the marker. Then use the arrow keys and look for the palms touching.', api => api.near(api.playhead, clap, 0.5 / api.fps), false,
              { target: [{ at: 'marker:1', say: 'Click the ruler at this marker, then tap the <b>←</b> and <b>→</b> arrow keys until the palms touch.' }, { at: '.nle-ruler', say: 'Click the ruler near the marker.' }] }),
            step('Mark that frame as In.', 'With the Timeline viewer active, press I. Mark In under Source would mark the original take instead.', api => Number.isFinite(api.inPoint) && api.near(api.inPoint, clap, 0.5 / api.fps), false,
              { target: [{ at: 'button:Mark In', say: 'Click <b>Mark In</b> under the Timeline viewer, or press <b>I</b> with Timeline active.' }, { at: '.nle-ruler', say: 'Press Q to return to the Timeline viewer, then press I.' }] })
          ]))
    ],
    check: [
      q('You paused on frame 14. How do you mark the first frame where the ball touches the floor?', 'Step back once and mark 13.',
        [['Step back twice and mark 12.', 'There is still a gap under the ball in frame 12.'], ['Mark 14 without stepping.', 'The ball has already bounced away from the floor.']],
        'The ball touches the floor on frame 13. Going backward one frame from 14 finds the contact.',
        {
          svg: D.svg('<rect width="320" height="180" rx="6" fill="#f3f1ec"/>' + D.txt(12,23,'Bounce · three consecutive frames') +
            [12,13,14].map((n,i) => '<g transform="translate(' + (10+102*i) + ' 34)"><rect width="94" height="134" rx="5" fill="#fff" stroke="' + (n===14?'#3157c8':'#cbd2d8') + '"/>' +
              '<path d="M8 96H86" stroke="#253447" stroke-width="2"/><circle cx="47" cy="' + [62,79,68][i] + '" r="16" fill="#aa4d22"/>' +
              D.txt(47,120,n===14?'14 · Paused':String(n),{anchor:'middle'}) + '</g>').join('')),
          alt: 'The ball is above the floor in frame 12, touches it in 13 and has lifted away in 14. The player is paused on 14.'
        }),
      q('At 24 fps, what does the last field in 00:00:02:12 count?', 'Twelve frames after the two-second mark.', [['Twelve seconds after the mark.', 'The seconds are in the field immediately before it.'], ['Twelve clips in the pool.', 'Timecode describes a position, not a file count.']], 'The four fields are hours, minutes, seconds and frames.'),
      q('In this editor, which key stops playback?', 'K', [['J', 'J runs the clip backwards.'], ['L', 'L runs the clip forwards.']], 'The center key K stops the playhead.')
    ],
    remember: ['[[Scrub]] to reach the rough spot quickly.', 'Use a [[frame step]] to land on a single picture.', 'Read the last [[timecode]] field in frames.'],
    realCameraTitle: 'Try it', realCamera: 'Record a ball toss in one wide shot. Find the first frame where the ball is clear of the hand.',
    notes: { sketch: 'Sketch the frame before contact, at contact and just after it.', frames: 3, frameLabels: ['Before', 'Contact', 'After'], think: 'Why might normal playback make you miss the exact contact frame?' }
  });
})();
