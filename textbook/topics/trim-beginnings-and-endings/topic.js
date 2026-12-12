(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const line = (title, alt, length, clips, marks) => ({ svg: D.editTimeline({ title, length, lanes: [{ name: 'V1', clips }], marks }), alt });
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });
  const exercise = (level, media, timeline, title, brief, steps, options) => ({ type: 'editor-exercise', level, media, timeline, task: { title, brief, steps }, options });
  // more: walkthrough fields (target, say), see shared/guide.js
  const step = (text, hint, check, sticky = false, more) => ({ text, hint, check, sticky, ...more });

  const ids = ['p8-note-wide', 'p8-note-medium'];
  const meta = ids.map(id => T.mediaRecord(id));
  const cut = meta.map(a => [a.events.trimIn, a.events.trimOut]);
  const starts = [0, Math.ceil(meta[0].duration) + 1];
  const marks = starts.flatMap((start, i) => [['In', start + cut[i][0]], ['Out', start + cut[i][1]]]);
  const guide = line('Trim the waiting time', 'Timeline showing unwanted waiting, useful action, and unused tail.', 10, [['Wait', 0, 2, 'gap'], ['Action', 2, 8], ['Tail', 8, 10, 'gap']], [['In', 2], ['Out', 8]]);
  T.topic({
    slug: 'trim-beginnings-and-endings', minutes: 15, bigIdea: "Cut off what the viewer doesn't need.",
    hook: hook(guide, 'What should the viewer usually skip before the action?', ['The wait before the In marker', 'The main action between In and Out'], 0, 'The waiting time is in the [[head]]. Set a later [[in point]] to [[trim]] past it.'),
    vocab: ['trim', 'in-point', 'out-point', 'head', 'tail'], review: ['clip', 'timeline'],
    objectives: ['Set a later in point to cut the head.', 'Set an earlier out point to remove the tail.'],
    sections: [
      teach('Keep the useful section', 'A trim changes where a clip starts or stops in your edit.',
        '<p>The [[head]] is at the beginning. Drag its left handle later to choose the [[in point]]. The [[tail]] is at the end. Drag the right handle earlier to choose the [[out point]].</p><p>When you [[trim]] a clip, your source file stays whole. Leave room on either end if another cut still needs it.</p>',
        figure(guide, 'The strip between In and Out is the part viewers will see.')),
      practice('Practice: trim to the marks', 'Press A for Selection mode. Drag the clip edges on V1 to their markers. Zoom in for a one-frame adjustment.',
        exercise(1, ids, { video: 1, audio: 1, clips: meta.map((a, i) => ({ media: ids[i], track: 'V1', start: starts[i], duration: a.duration })), markers: marks.map(([, t]) => t) },
          'Tighten the take', '“Start each shot at the movement and end it after the important action.”', [
            step('Trim both heads to their In markers.', 'Drag the left ends to the first and third markers. In the keyboard controls, use source seconds ' + cut[0][0] + ' and ' + cut[1][0] + '.', api => api.clips('V1').length === 2 && api.clips('V1').every((c, i) => api.near(c.in, cut[i][0])), false,
              { target: api => { const i = api.clips('V1').findIndex((c, k) => !api.near(c.in, cut[k][0])); return i < 0 ? null : { at: 'clipstart:' + ids[i], say: 'Drag this left edge to the ' + (i ? 'third' : 'first') + ' marker.' }; } }),
            step('Trim both tails to their Out markers.', 'Drag the right ends to the second and fourth markers. In Edit with the keyboard, use Trim end at source times ' + cut[0][1] + ' and ' + cut[1][1] + ' seconds.', api => api.clips('V1').length === 2 && api.clips('V1').every((c, i) => api.near(c.out, cut[i][1])), false,
              { target: api => { const i = api.clips('V1').findIndex((c, k) => !api.near(c.out, cut[k][1])); return i < 0 ? null : { at: 'clipend:' + ids[i], say: 'Drag this right edge to the ' + (i ? 'fourth' : 'second') + ' marker.' }; } })
          ]))
    ],
    check: [
      q('Which trim keeps the complete jump and removes the setup and reset?', 'In at 3 s, Out at 7 s',
        [['In at 3 s, Out at 10 s', 'That leaves the reset after the landing.'], ['In at 0 s, Out at 7 s', 'That keeps the three seconds of setup.']],
        'Start where the jumper takes off and finish at the end of the landing.',
        line('Jump rehearsal', 'Setup lasts from 0 to 3 seconds, the jump and landing from 3 to 7 and the reset from 7 to 10.', 10,
          [['Setup',0,3],['Jump + landing',3,7,'detail'],['Reset',7,10]], [['3 s',3],['7 s',7]])),
      q('Which handle moves the beginning of the selected clip?', 'The left handle.', [['The right handle.', 'The right edge is where the clip ends.'], ['The center of the clip.', 'Drag the body to move the clip without a trim.']], 'The left edge is the head.'),
      q('You trimmed too much from the tail. How can you bring it back?', 'Drag the out point later, as far as the source allows.', [['Import a second copy of the clip.', 'The original media is still present.'], ['Increase the video track height.', 'Track height only changes the view.']], 'The edit still refers to the original recording.')
    ],
    remember: ['A [[trim]] changes the range you see in the edit.', 'The [[in point]] sets what stays after the [[head]].', 'The [[out point]] sets where the [[tail]] begins.'],
    realCameraTitle: 'Try it', realCamera: 'Trim a practice take. Keep the first frame needed to understand the action. Watch past the last useful movement and trim any extra time.',
    notes: { sketch: 'Draw a take with a head, action and tail. Mark what to keep.', frames: 1, frameLabels: ['Trim plan'], think: 'When might leaving a few extra frames improve the edit?' }
  });
})();
