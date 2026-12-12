(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const line = (title, alt, length, clips, marks) => ({ svg: D.editTimeline({ title, length, lanes: [{ name: 'V1', clips }], marks }), alt });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });
  const exercise = (level, media, timeline, title, brief, steps, options) => ({ type: 'editor-exercise', level, media, timeline, task: { title, brief, steps }, options });
  // more: walkthrough fields (target, say), see shared/guide.js
  const step = (text, hint, check, sticky = false, more) => ({ text, hint, check, sticky, ...more });

  const a = 'p8-note-hall', b = 'p8-note-medium', pick = 'p8-pickup';
  const at = 2;
  const noteLength = T.mediaRecord(pick).duration;
  const noteEnd = at + noteLength;
  const sitLength = noteLength + 3;
  const sitIn = T.mediaRecord(b).events.chairStart - 0.25;
  const originalEnd = at + sitLength;
  const insertEnd = originalEnd + noteLength;
  const base = [
    { media: a, start: 0, in: T.mediaRecord(a).events.enter - 0.25, duration: at },
    { media: b, start: at, in: sitIn, duration: sitLength }
  ];
  const diagram = (label, end) => line(
    label + ' · ' + end + ' seconds',
    'Hall from 0 to ' + at + ', Note from ' + at + ' to ' + noteEnd + ', Sit from ' + noteEnd + ' to ' + end + '.',
    end, [['Hall', 0, at], ['Note', at, noteEnd, 'detail'], ['Sit', noteEnd, end]]
  );
  const inserted = diagram('Edit A', insertEnd);
  const overwritten = diagram('Edit B', originalEnd);
  const hasPickup = api => api.clips('V1').some(c => c.media === pick && api.near(c.start, at));
  // Walkthrough: park at the marker, choose the pickup, then press the edit button.
  const editAt = (button, key) => api => !api.near(api.playhead, at) ? { at: 'marker:1', say: 'Click the ruler at the marker to park the playhead at ' + at + ' seconds.' }
    : api.poolSelection !== pick ? [{ at: 'media:' + pick, say: 'Click <b>Note · insert</b> in the Media Pool.' }, { at: 'button:Media Pool', say: 'Open the <b>Media Pool</b> to find the insert.' }]
    : { at: 'button:' + button, say: 'Click <b>' + button.split(' ')[0] + '</b>, or press ' + key + '.' };
  T.topic({
    slug: 'insert-versus-overwrite', minutes: 12, bigIdea: "Insert pushes clips later. Overwrite replaces what's there.",
    hook: hook({ pair: [inserted, overwritten] }, 'Both added the same Note take. Which edit got longer?', ['A · ' + insertEnd + ' seconds', 'B · ' + originalEnd + ' seconds'], 0, 'Edit A pushed the whole Sit shot later. That is an [[insert edit]]. B replaced the time already there: an [[overwrite edit]].'),
    vocab: ['insert-edit', 'overwrite-edit'], review: ['playhead', 'duration'],
    objectives: ['Identify which edit changes the duration of the sequence.', 'Insert or overwrite the same clip at a marked point.'],
    sections: [
      teach('Same start, different result', 'Both edits start at the playhead. The clips after it tell you which operation happened.',
        '<p>An [[insert edit]] makes room for the new clip and pushes the footage to its right later. An [[overwrite edit]] writes into the time already there.</p><p>If an overwrite fits within the edit, the total [[duration]] stays the same. If it goes past the end, the edit gets longer.</p>',
        { type: 'figure-row', items: [inserted, overwritten] }),
      practice('Try both edits', 'Select Note · insert in the Media Pool. Use the full take for both edits at the 2-second marker. If you marked a range in Source, click Source and press Alt+X to clear it.',
        exercise(2, [a, b, pick], { video: 1, audio: 1, clips: base, markers: [at] },
          'Choose the kind of edit', '“Add the note take as extra time. Then try using it to replace the beginning of Sit.”', [
            step('Insert at the marker. Reach ' + insertEnd + ' seconds.', 'Park at 2 seconds, select Note · insert and use Insert (F9). The Sit clip should stay whole.', api =>
              hasPickup(api) && api.near(api.duration, insertEnd) && api.clips('V1').some(c => c.media === b && api.near(c.duration, sitLength)), true,
              { target: editAt('Insert clip', 'F9') }),
            step('Undo and overwrite at the marker. Keep ' + originalEnd + ' seconds.', 'Undo, park the playhead back at 2 seconds and use Overwrite (F10). The end of Sit should stay at ' + originalEnd + ' seconds.', api =>
              hasPickup(api) && api.near(api.duration, originalEnd) && api.clips('V1').some(c => c.media === b && api.near(c.in, sitIn + noteLength)), false,
              { target: api => hasPickup(api) && api.near(api.duration, insertEnd) ? { at: 'button:Undo', say: 'Click <b>Undo</b> to take the insert back out.' } : editAt('Overwrite clip', 'F10')(api) })
          ]))
    ],
    check: [
      q('What happened to the Sit clip in Edit B?', 'Its first ' + noteLength + ' seconds were replaced.', [['It kept all ' + sitLength + ' seconds.', 'The Sit block now starts at ' + noteEnd + ' seconds.'], ['It moved later and stayed whole.', 'Edit A keeps the whole Sit clip.']], 'The last three seconds of Sit are still in the edit.', overwritten),
      q('Which edit keeps every existing shot but gives the new shot extra time?', 'Insert', [['Overwrite', 'An overwrite puts the new material into existing time.'], ['Normal delete', 'A normal delete leaves an empty space.']], 'Insert makes extra room at the playhead.'),
      q('A PSA must stay exactly 30 seconds. You want to replace two seconds in the middle. Which edit fits?', 'Overwrite with a two-second clip.', [['Insert a two-second clip.', 'Insert adds time to the timeline.'], ['Append at the end.', 'Appending extends the end.']], 'An overwrite stays within the existing 30 seconds.')
    ],
    remember: ['An [[insert edit]] makes room for new footage.', 'An [[overwrite edit]] uses time already there.', 'Check [[duration]] and play across the edit after you choose.'],
    realCameraTitle: 'Try it', realCamera: 'On two copies, insert or overwrite with the same shot at the same frame. Compare the lengths. Which original frames disappeared?',
    notes: { sketch: 'Draw the same Note take inserted and overwritten at the middle cut.', frames: 2, frameLabels: ['Insert', 'Overwrite'], think: 'Which edit would you choose for a fixed-length announcement and why?' }
  });
})();
