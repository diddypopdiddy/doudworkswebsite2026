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

  const media = 'p8-cough';
  const rec = T.mediaRecord(media);
  const { removeStart: a, removeEnd: b } = rec.events;
  const wave = line('The unwanted sound', 'A sentence, a cough between two dashed cut marks, and the next sentence.', rec.duration,
    [['Part 1', 0, a], ['Cough', a, b, 'detail'], ['Part 2', b, rec.duration]], [['First cut', a], ['Second cut', b]]);
  const kept = (api, c) => api.clips('V1').filter(c).length;
  T.topic({
    slug: 'split-remove-and-close-gaps', minutes: 12, bigIdea: 'Cut a clip in two, remove a piece, leave no hole.',
    hook: hook(wave, 'Which region could you remove and keep both parts?', ['The part labeled Cough', 'Everything after the first mark', 'The first part'], 0, 'Only the cough is in the middle. Use the [[blade]] to [[split]] on each side of it. Then take out the middle and close the [[gap]].'),
    vocab: ['blade', 'split', 'gap'], review: ['playhead', 'timeline'],
    objectives: ['Split on each side of an unwanted section.', 'Remove the middle and close the gap without losing the rest.'],
    sections: [
      teach('Two cuts free the middle', 'A split creates two timeline pieces at one moment.',
        '<p>Put the [[playhead]] at the start of the mistake. Use the [[blade]] or the split-at-playhead command to [[split]] there. Do the same at the end.</p><p>Press A for Selection mode and click the piece between those cuts. Backspace lifts it and leaves a [[gap]]. Delete removes the piece and closes the gap in one step.</p>',
        figure(wave, 'Cut at both marks, then play across the edit and listen.')),
      practice('Practice: remove the interruption', 'Keep the two useful parts and listen at the cut for any leftover sound.',
        exercise(2, [media], { video: 1, audio: 1, clips: [{ media, duration: rec.duration, linkAudio: true }], markers: [a, b] },
          'Take the cough out', '“Keep both parts of the take. I don’t want the cough or a black hole between them.”', [
            step('Make two splits around the cough.', 'Keep Linked Selection on. Press B and click the clip under each marker. In Edit with the keyboard, select the clip at each marker before using Split at playhead.', api =>
              kept(api, c => api.near(c.out, a)) === 1 && kept(api, c => api.near(c.in, a) && api.near(c.out, b)) === 1 && kept(api, c => api.near(c.in, b)) === 1, true,
              { target: api => {
                const n = kept(api, c => api.near(c.out, a)) ? 2 : 1;
                return api.tool === 'blade' ? { at: 'marker:' + n, say: 'Click the clip exactly under marker ' + n + '. Snapping helps.' }
                  : [{ at: 'tool:blade', say: 'Choose the <b>Blade</b>, then click the clip under each marker. Or park on a marker and press Ctrl+B.' }];
              } }),
            step('Keep the first and last parts only.', 'Press A to leave Blade mode. Click the short middle clip. Check that both picture and sound are selected, then press Backspace.', api =>
              kept(api, c => api.near(c.in, 0) && api.near(c.out, a)) === 1 && kept(api, c => api.near(c.in, b) && api.near(c.out, rec.duration)) === 1 && api.clips('V1').length === 2, false,
              { target: api => {
                if (api.tool !== 'select') return { at: 'tool:select', say: 'Press <b>A</b> for Selection mode before clicking the middle clip.' };
                const mid = api.clips('V1').find(c => api.near(c.in, a) && api.near(c.out, b)); return mid ? { at: 'clipid:' + mid.id, say: api.selected.includes(mid.id) ? 'Press <b>Backspace</b> to leave a gap or <b>Delete</b> to close it too.' : 'Click the short middle clip.' }
                : { at: 'tool:blade', say: 'Make the two splits first.' }; } }),
            step('Close the picture and sound gaps.', 'Click the gap on V1 and press Delete or Shift+Backspace. Check that the matching gap on A1 closes too.', api =>
              ['V1', 'A1'].every(track => api.clips(track).length === 2 && !api.gaps(track).length), false,
              { target: api => { const t = ['V1', 'A1'].find(k => api.gaps(k).length); if (t) return { at: 'lane:' + t, say: 'Click the empty space on ' + t + ', then press <b>Delete</b>.' };
                const mid = api.clips('V1').find(c => api.near(c.in, a) && api.near(c.out, b)); return mid ? { at: 'clipid:' + mid.id, say: 'Select the middle clip and press <b>Delete</b> to remove it and close the gap.' } : { at: 'tool:blade', say: 'Make the two splits first.' }; } })
          ]))
    ],
    check: [
      q('Which two splits isolate just the repeated word?', 'At 4 s and 6 s',
        [['At 0 s and 4 s', 'That isolates the opening phrase.'], ['At 6 s and 10 s', 'That isolates the end of the sentence.']],
        'Split at 4 and 6 seconds. Remove the two-second repeat, close the gap and listen across the join.',
        {
          svg: D.editTimeline({title:'Voice take · extra word',length:10,lanes:[
            {name:'A1',clips:[['We open',0,4],['open',4,6,'detail'],['at noon.',6,10]]}
          ],marks:[['4 s',4],['6 s',6]]}),
          alt: 'The recording says “We open” from 0 to 4 seconds, repeats “open” from 4 to 6 seconds and ends with “at noon” from 6 to 10 seconds.'
        }),
      q('After you lift the mistake with Backspace, what should you look for?', 'An empty gap between the two pieces.', [['A new source file.', 'Splits happen in the timeline.'], ['A different frame rate.', 'Removing a middle piece doesn’t change the camera setting.']], 'The gap can make the screen go black.'),
      q('Why play across the cut once it is closed?', 'To check that both picture and sound flow through it.', [['To change its file extension.', 'Playback cannot rename a file.'], ['To resize the track.', 'A taller track would not change the edit.']], 'You can hear transitions or stray noise only when you play through.')
    ],
    remember: ['Use the [[blade]] or the playhead command to [[split]] on both sides.', 'Remove the middle piece and close the [[gap]].', 'Move the [[playhead]] before the cut and play across it.'],
    realCameraTitle: 'Try it', realCamera: 'Record two sentences with a tap between them. Remove the tap and play through the join. Check for a missing word, a click or a black frame.',
    notes: { sketch: 'Mark two cuts around one unwanted sound. Sketch the new timeline.', frames: 2, frameLabels: ['Before', 'After'], think: 'How can you tell you removed the wrong piece before you export?' }
  });
})();
