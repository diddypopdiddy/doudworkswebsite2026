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

  const interview = 'p8-interview', sound = 'p8-interview-audio', detail = 'p8-note-detail', hall = 'p8-note-hall';
  const length = T.mediaRecord(sound).duration;
  const live = (api, track) => api.tracks().some(t => t.name === track && t.enabled && !t.muted);
  const lanes = { svg: D.editTimeline({ title: 'A detail covers the interview', length: 7.2, lanes: [
    { name: 'V2', clips: [['Book', 1, 3, 'detail'], ['Hall', 5.5, 7, 'detail']] },
    { name: 'V1', clips: [['Interview picture', 0, 7.2]] },
    { name: 'A1', clips: [['Interview sound', 0, 7.2]] }
  ], marks: [['2 s', 2]] }), alt: 'V2 has a book shot from 1 to 3 seconds and a hallway from 5.5 to 7. V1 and A1 hold the interview for 7.2 seconds.' };
  function insert(id, name, start, end) {
    const hint = 'In Edit with the keyboard, set the playhead to ' + start + ' s. Choose ' + name + ' in the pool and V2, then Overwrite. Select the new V2 clip and Trim end to source time ' + (end-start) + '.';
    return step('Show the ' + name + ' on V2 from ' + start + ' to ' + end + ' s.', hint, api =>
      live(api,'V2') && api.clips('V2').some(c => c.media === id && !c.disabled && c.opacity === 1 &&
        api.near(c.start,start,.15) && api.near(c.end,end,.12)), false,
      { target: api => {
        const c = api.clips('V2').find(x => x.media === id);
        if (!c) return [
          { at:'media:' + id, to:'lane:V2', say:'Drag the ' + name + ' to V2 at ' + start + ' s. Leave V1 and A1 in place.' },
          { at:'button:Media Pool', say:'Open the Media Pool to find the ' + name + '.' }
        ];
        if (!api.near(c.start,start,.15)) return { at:'clip:' + id + '@V2', say:'Move the clip to ' + start + ' s on V2.' };
        return { at:'clipend:' + id + '@V2', say:'Trim the right edge to ' + end + ' s on the timeline. With the keyboard, use Trim end at source time ' + +(c.in+end-c.start).toFixed(3) + '.' };
      } });
  }
  T.topic({
    slug: 'layers-and-b-roll-tracks', minutes: 15, bigIdea: 'Higher video tracks cover the ones below.',
    hook: hook(lanes, 'At the dashed mark, which picture should viewers see?', ['The interview', 'The book detail', 'The hallway'], 1, 'The book detail is on V2 at that moment. A higher [[video track]] acts as a [[layer]] over the picture below.'),
    vocab: ['video-track', 'layer'], review: ['b-roll', 'track', 'timeline'],
    objectives: ['Predict which picture will be visible where tracks overlap.', 'Put two B-roll clips on V2 while the interview continues underneath.'],
    sections: [
      teach('The top picture wins', 'An opaque clip on a higher video track covers the image under it.',
        '<p>Use V1 for the interview and V2 for a second [[layer]] of pictures. A [[video track]] above the interview can show [[B-roll|b-roll]] without cutting the interview picture on V1.</p><p>Keep the voice on A1. When the V2 clip ends, the interview picture shows through again.</p><p><strong>Practice narration.</strong> “I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.”</p>',
        figure(lanes, 'Follow the vertical mark through both picture tracks and A1.')),
      practice('Practice: show what the speaker describes', 'Keep the full 7.2-second line. Drag two shots from the Media Pool to V2. This exercise adds only the picture. Replay to hear “hallway” under the hall shot and see the speaker return.',
        exercise(2, [interview, sound, detail, hall], { video: 2, audio: 1, clips: [
          { media: interview, track: 'V1', start: 0, duration: length },
          { media: sound, track: 'A1', start: 0, duration: length }
        ] }, 'Cover the interview', '“Keep my voice throughout. Show the book and the hall as I describe them.”', [
          step('Keep the full picture and narration. Leave space between the two inserts.', 'Keep V1 and A1 at 0 for the whole line. Undo extra clips or reset to restore the original tracks.', api =>
            live(api,'V1') && live(api,'A1') && api.clips().length <= 4 &&
            api.clips('V1').some(c => c.media === interview && !c.disabled && c.start === 0 && api.near(c.duration,length,.021)) &&
            api.clips('A1').some(c => c.media === sound && !c.disabled && c.volume > 0 && c.in === 0 && c.start === 0 && api.near(c.duration,length,.021)),
            false, {target:{at:'lane:A1',say:'Keep the entire narration audible at 0–7.2 s. Undo a trim or reset to restore the original line.'}}),
          insert(detail,'book detail',1,3),
          insert(hall,'hall',5.5,7)
        ], {pictureOnly:true}))
    ],
    check: [
      q('At the 5-second mark, what will the audience see and hear?', 'Wheels and the coach’s voice',
        [['The coach speaking on camera', 'The upper video track covers the coach here.'], ['Shoes and the coach’s voice', 'The shoes clip ends at 3 seconds.']],
        'At 5 seconds the wheels fill the top video track. The coach’s voice continues on A1.',
        {
          svg: D.editTimeline({title:'Skate practice · playback',length:8,lanes:[
            {name:'V2',clips:[['Shoes',1,3,'detail'],['Wheels',4,7,'detail']]},
            {name:'V1',clips:[['Coach',0,8]]},{name:'A1',clips:[['Coach speaking',0,8]]}
          ],marks:[['5 s',5]]}),
          alt: 'V2 shows shoes from 1 to 3 seconds and wheels from 4 to 7. V1 shows the coach and A1 carries the coach’s voice for all 8 seconds. The playhead is at 5 seconds.'
        }),
      q('What will play in a gap on V2 with a picture on V1?', 'The picture on V1', [['Black, even though V1 is on', 'A gap on the higher track is see-through.'], ['The last V2 frame indefinitely', 'The V2 clip ended.']], 'A lower track shows through an empty higher track.'),
      q('When should B-roll cover an interview?', 'When it gives viewers a useful detail about what they hear.', [['At every cut, even if unrelated', 'The extra shot needs to make sense with the words.'], ['Only when the camera recorder is paused', 'B-roll is an edit decision.']], 'B-roll shows something the speaker mentions or adds context.')
    ],
    remember: ['A higher [[video track]] can cover a lower one.', 'Use a [[layer]] of [[B-roll|b-roll]] to show a detail while the speaker continues.', 'Listen to the whole [[timeline]] after adding the pictures.'],
    realCameraTitle: 'Try it', realCamera: 'Record a ten-second explanation about one object and a close-up of that object. Cover part of the explanation with the close-up.',
    notes: { sketch: 'Draw V1, V2 and A1. Mark two places where B-roll helps the viewer.', frames: 1, frameLabels: ['Layer plan'], think: 'Why might you cut back to the speaker after the close-up?' }
  });
})();
