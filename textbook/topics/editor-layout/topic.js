(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });
  const exercise = (level, media, timeline, title, brief, steps, options) => ({ type: 'editor-exercise', level, media, timeline, task: { title, brief, steps }, options });
  // more: walkthrough fields (target, say), see shared/guide.js
  const step = (text, hint, check, sticky = false, more) => ({ text, hint, check, sticky, ...more });

  const panel = { svg: D.editorLayout(true), alt: 'A is the bin at upper left. B is the picture screen. C is the horizontal strip with video and audio lanes.' };
  const layout = { svg: D.editorLayout(false), alt: 'Media Pool to the left, viewer to the right, timeline below with two tracks and one playhead.' };
  const wide = 'p8-note-wide';
  T.topic({
    slug: 'editor-layout', minutes: 12, bigIdea: 'Media pool, viewer, timeline: know where everything lives.',
    hook: hook(panel, 'Where would you put a clip to build a video in order?', ['A', 'B', 'C'], 2, 'C has a row of clips from left to right. It is the [[timeline]], where you make the sequence.'),
    vocab: ['media-pool', 'viewer', 'timeline', 'track', 'playhead'],
    objectives: ['Find the Media Pool, viewers and timeline.', 'Choose a clip and move the playhead to inspect a frame.'],
    sections: [
      teach('Where to find, watch and edit clips', 'Follow one shot from the Media Pool to the timeline.',
        '<p>The [[media pool]] holds your footage. Double-click a clip to preview it in the Source [[viewer]]. To build your edit, put clips on the [[timeline]]. Each [[track]] is a row for picture or sound.</p><p>Move the [[playhead]] to see that moment in the Timeline viewer. Press Q to switch between Source and Timeline. On a small screen, you’ll see one viewer at a time.</p><p>The Media Pool and Effects buttons switch the left panel. To change a clip’s settings, select it on the timeline and open Inspector. Choose Keyboard for shortcuts and precise time entry.</p>',
        { type: 'hotspots', ...layout, points: [
          { x: 16, y: 25, label: 'Media Pool', text: 'Choose source clips here.' },
          { x: 68, y: 31, label: 'Viewer', text: 'The Timeline viewer shows your edit at the playhead. Source previews a single take.' },
          { x: 20, y: 64, label: 'Timeline', text: 'Make the edit here.' },
          { x: 36, y: 82, label: 'Track', text: 'Separate your picture and sound across rows.' },
          { x: 47, y: 66, label: 'Playhead', text: 'Move the line to inspect another time.' }
        ] }),
      practice('Practice: tour the editor', 'Preview a clip in Source. Then click the timeline ruler to see your edit in the Timeline viewer.',
        Object.assign(exercise(1, [wide, 'p8-note-detail'], { video: 1, audio: 1, clips: [{ media: wide, track: 'V1', start: 0, duration: 5 }] },
          'Find your tools', '“Show me where our footage lives and where we build the cut.”', [
            step('Select a clip in the Media Pool.', 'Double-click either clip in the Media Pool to preview it in Source.', api => !!api.poolSelection, true,
              { target: [{ at: 'media:p8-note-detail', say: 'Double-click <b>Book · detail</b> to preview it in Source.' }, { at: 'button:Media Pool', say: 'Open the <b>Media Pool</b> to find your clips.' }] }),
            step('Move the playhead past the first second.', 'Click the timeline ruler about two seconds in. The timeline starts at 01:00:00:00, so look for 01:00:02:00.', api => api.playhead >= 1 && api.playhead < 5, true,
              { target: { at: '.nle-ruler', say: 'Click the <b>ruler</b> about two seconds in. Look for the classroom in the Timeline viewer.' } }),
            step('Select the clip on V1.', 'Click the clip on V1 below the ruler, or choose it in Timeline clips.', api => api.clips('V1').some(c => api.selected.includes(c.id)),
              false, { target: { at: 'clip:' + wide + '@V1', say: 'The <b>timeline</b> is where you build the cut. Click the clip on V1.' } })
          ]), { guide: 'guided' }))
    ],
    check: [
      q('Which panel lets you move the door shot after the steps shot?', 'Panel 3',
        [['Panel 1', 'This is where you find the source files.'], ['Panel 2', 'This screen shows the frame at the playhead.']],
        'The numbered tracks and the playhead identify panel 3 as the timeline. Drag the clip there to change the order.',
        {
          svg: D.svg('<rect width="320" height="180" rx="6" fill="#253447"/><rect x="8" y="8" width="122" height="78" rx="4" fill="#ecf1f8"/><rect x="138" y="8" width="174" height="78" rx="4" fill="#d9dfd2"/>' +
            '<path d="M203 86V14h46v72Z" fill="#996c48"/><circle cx="241" cy="52" r="3" fill="#fff"/>' +
            D.txt(16,26,'1') + D.txt(16,48,'Door.mov') + D.txt(16,68,'Steps.mov') + D.txt(146,26,'2') +
            '<rect x="8" y="94" width="304" height="78" fill="#ecf1f8"/><path d="M46 125H294M46 155H294" stroke="#c9d5e2" stroke-width="24"/><path d="M46 125H144M147 125H245" stroke="#3157c8" stroke-width="24"/>' +
            '<path d="M116 100V169" stroke="#ef8d28" stroke-width="3"/>' + D.txt(16,109,'3') + D.txt(16,129,'V1') + D.txt(16,159,'A1') +
            D.txt(56,129,'Door',{fill:'#fff'}) + D.txt(157,129,'Steps',{fill:'#fff'})),
          alt: 'Panel 1 lists Door.mov and Steps.mov. Panel 2 shows a door. Panel 3 has a playhead over Door followed by Steps on V1, with A1 below.'
        }),
      q('What changes when you drag the timeline playhead?', 'The instant shown in the Timeline viewer', [['The length of the selected clip', 'The playhead shows when. Trim handles change length.'], ['The source file name', 'The line only marks time on the timeline.']], 'The Timeline viewer shows the edit at the playhead.'),
      q('What is one row marked A1?', 'An audio track', [['The first file in the pool', 'A1 is a row in the timeline.'], ['A frame of video', 'Look at the letter A and the horizontal row.']], 'A is for audio. A1 is the first sound track.')
    ],
    remember: ['Find the source in the [[media pool]].', 'Build your cut on a [[track]] in the [[timeline]].', 'Move the [[playhead]] to change what the Timeline [[viewer]] shows.'],
    realCameraTitle: 'Try it', realCamera: 'On the Edit page in Resolve, locate the Media Pool, viewer and timeline. Match each to the practice editor by pointing or naming its job.',
    notes: { sketch: 'Draw three panels and label the source clips, picture and time ruler.', frames: 1, frameLabels: ['Editor'], think: 'Which panel would you use to choose the exact moment for a cut?' }
  });
})();
