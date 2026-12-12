(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });
  const exercise = (level, media, timeline, title, brief, steps, options) => ({ type: 'editor-exercise', level, media, timeline, task: { title, brief, steps }, options });
  // more: walkthrough fields (target, say), see shared/guide.js
  const step = (text, hint, check, sticky = false, more) => ({ text, hint, check, sticky, ...more });

  const id = 'p8-sync-clap', rec = T.mediaRecord(id);
  const shifted = { svg: D.editTimeline({ title: 'Picture and sound drift apart', length: rec.duration, lanes: [
    { name: 'V1', clips: [['Hands clap', 0, 6]] },
    { name: 'A1', clips: [['Sound', 0.5, 6]] }
  ], marks: [['Contact', 2], ['Sound', 2.5]] }), alt: 'Video begins at zero. Matching audio begins half a second later. Hands meet at 2 seconds and the sound follows at 2.5.' };
  const tracks = api => [api.clips('V1').find(c => c.media === id), api.clips('A1').find(c => c.media === id)];
  T.topic({
    slug: 'linked-video-and-audio', minutes: 12, bigIdea: 'Picture and sound travel together until you unlink them.',
    hook: hook(shifted, 'When you play the edit, what comes first?', ['The sound of the clap', 'The picture of the clap', 'Both at the same time'], 1, 'The hands meet at 2 seconds. The sound arrives half a second later. The two parts are [[out of sync]].'),
    vocab: ['linked-clip', 'unlink', 'out-of-sync'], review: ['track', 'playhead'],
    objectives: ['Recognize a picture and sound offset.', 'Unlink, move and relink a pair of clips to restore sync.'],
    sections: [
      teach('One take can fill two tracks', 'A camera recording can put picture on V1 and its matching sound on A1.',
        '<p>With Linked Selection on, clicking either half of a [[linked clip]] selects the picture and sound together. The chain button changes how you select clips. The link itself stays in place.</p><p>To [[unlink]] the pair, right-click a clip and choose Unlink Audio/Video. Now you can move one part independently.</p><p>If the picture and sound go [[out of sync]], find a moment you can both see and hear, like a clap. Line it up before you link again.</p>',
        figure(shifted, 'Shifting the audio later makes the clap arrive late.')),
      practice('Practice: break and restore sync', 'Unlink the two clips and move only the audio. Watch and listen around the clap. Then put them back together.',
        exercise(2, [id], { video: 1, audio: 1, clips: [{ media: id, duration: rec.duration, linkAudio: true }], markers: [rec.events.clap] },
          'Line up the clap', '“The sound needs to land when the hands touch. Show me what happens when it’s late, then fix it.”', [
            step('Unlink the video and audio.', 'Leave Linked Selection on. Right-click the clip and choose Unlink Audio/Video, or use Unlink selected in Edit with the keyboard.', api => tracks(api).every(c => c && !c.linked), true,
              { target: [{ at: 'menu:Unlink', say: 'Choose <b>Unlink Audio/Video</b>.' }, { at: 'clip:' + id + '@V1', say: 'Right-click the clip.' }] }),
            step('Make the clap late by moving only A1 half a second.', 'Move Audio on A1 to 0.5 seconds. Leave the V1 clip at zero and play it.', api => {
              const [v, a] = tracks(api);
              return v && a && api.near(v.start, 0) && api.near(a.start, 0.5);
            }, true, { target: { at: 'clip:' + id + '@A1', say: 'Drag only the audio on A1 right to 0.5 seconds.' } }),
            step('Return A1 to zero and link both parts again.', 'Move A1 back to the start. Drag a selection box across both clips from empty space. Right-click either clip and choose Link Selected Clips.', api => {
              const [v, a] = tracks(api);
              return v && a && v.linked && a.linked && api.near(v.start - v.in, a.start - a.in);
            }, false, { target: api => {
              const [v, a] = tracks(api);
              if (v && a && !api.near(v.start - v.in, a.start - a.in)) return { at: 'clip:' + id + '@A1', say: 'Drag the audio on A1 back to the start.' };
              const both = v && a && api.selected.includes(v.id) && api.selected.includes(a.id);
              return both ? [{ at: 'menu:Link', say: 'Choose <b>Link Selected Clips</b>.' }, { at: 'clip:' + id + '@A1', say: 'Right-click one of the selected clips.' }]
                : v && api.selected.includes(v.id) ? { at: 'clip:' + id + '@A1', say: 'Hold <b>Shift</b> and click the audio on A1 too.' }
                : { at: 'clip:' + id + '@V1', say: 'Click the picture on V1.' };
            } })
          ]))
    ],
    check: [
      q('Keep the picture fixed. After unlinking, how should you move A1 to sync the drum hit?', 'One second to the right',
        [['One second to the left', 'That makes the sound even earlier.'], ['Three seconds to the right', 'Three seconds is the contact time. Measure the gap between events.']],
        'We hear the drum at 2 seconds and see contact at 3. Delay A1 by one second, check the hit and relink.',
        {
          svg: D.editTimeline({title:'Drum take · sync check',length:6,lanes:[
            {name:'V1',clips:[['Drumstick',0,6]]},{name:'A1',clips:[['Drum sound',0,5]]}
          ],marks:[['Hit 2 s',2],['Touch 3 s',3]]}),
          alt: 'V1 shows the stick touching the drum at 3 seconds. A1 has the sound of the hit at 2 seconds.'
        }),
      q('What is the point of linking on a timeline?', 'It helps the matching sound and picture move together.', [['It combines the source files on disk.', 'A link affects timeline selection and edits.'], ['It makes the sound louder.', 'Volume has a separate control.']], 'Moving a linked pair preserves its timing.'),
      q('Can you fix sync just by linking two clips in the wrong positions?', 'No. Line them up before linking.', [['Yes, the link aligns any clap.', 'A link does not inspect the clap.'], ['Yes, linking moves the picture to zero.', 'The link does not set a timeline location.']], 'The timeline offsets stay as they were when you link.')
    ],
    remember: ['A [[linked clip]] can keep video and audio together.', '[[Unlink]] when you need to adjust just one part.', 'Fix clips that are [[out of sync]] before you link them again.'],
    realCameraTitle: 'Try it', realCamera: 'On a copy of a two-clap take, offset the audio. Match the first peak to the frame where the hands meet. Check the second clap and link the tracks again.',
    notes: { sketch: 'Draw two tracks and align the picture and sound of a clap.', frames: 2, frameLabels: ['Out of sync', 'Aligned'], think: 'What other action could give you a clear picture-and-sound sync point?' }
  });
})();
