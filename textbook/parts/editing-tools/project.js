/* Part 8 edit brief and downloadable Practice Editor timeline. */
(function () {
  const ids = ['p8-note-hall', 'p8-note-wide', 'p8-note-medium', 'p8-note-detail', 'p8-note-reaction'];
  const halls = [ids[0], 'hall-medium'];
  const details = [ids[3], 'p8-pickup', 'coverage-cutaway', 'backpack-pickup'];
  const media = id => Textbook.mediaRecord(id);
  const visible = (api, track) => api.tracks().some(t => t.name === track && t.enabled)
    ? api.clips(track).filter(c => !c.disabled && c.opacity > 0) : [];
  window.TEXTBOOK_PROJECT = {
    part: 'editing-tools',
    title: 'The Note, assembled',
    time: 'About two class periods',
    brief: '<p>Edit the hallway and classroom footage into a short sequence. Show the Reader enter, reach the table, open the book and react. Pick a useful detail to show while the action continues.</p><p>Double-click a take in the Media Pool to preview it in Source. Mark the first frame to keep with I and the last with O. Right-click the take and choose Append at End to add that range to your sequence. Check each cut in the Timeline viewer.</p><p>At the end of day one, choose Download timeline. Keep the JSON file where you can find it tomorrow. On day two, open the File menu, choose Open timeline and select that file. Finish your edit, download a fresh copy and submit it with your one-paragraph edit log.</p>',
    requirementsTitle: 'Your edit must',
    requirements: [
      'Keep the source files together and use the Media Pool for your selected [[clips]].',
      'Place the hallway, arrival, opening and reaction in an order the viewer can follow.',
      '[[Trim]] the [[head]] and the [[tail]] of the chosen shots.',
      'Close any [[gap]] on V1 so the sequence plays without unintended black.',
      'Use at least one [[B-roll|b-roll]] detail on the second [[video track]].',
      'Add a short [[fade in]] and [[fade out]] to the sequence.',
      'Download the [[timeline]] and write a short edit log that explains one choice about order and one choice about trimming.'
    ],
    taskSheet: { title: 'Plan your edit', columns: ['Step', 'Media Pool clip', 'Keep from / to', 'Track', 'What the viewer learns'], rows: 6 },
    storyboardFrames: 0,
    checklist: [
      'All selected source clips open.', 'The viewer knows how the subject gets to the table.', 'The details and reaction make sense.',
      'Alone on V1, the sequence plays without a gap.', 'The detail on V2 shows something the viewer needs.',
      'The opening and ending fades are visible.', 'I saved the latest copy of The Note - timeline.json.', 'The edit log explains two editing decisions.'
    ],
    rubricLevels: ['4 · Clear', '3 · Works', '2 · In progress', '1 · Revisit'],
    rubric: [
      { criterion: 'Order', levels: ['A complete story with a clear cause and reaction.', 'The major actions are in order.', 'One action or its cause is hard to follow.', 'The sequence is missing several actions.'] },
      { criterion: 'Trims', levels: ['Every shot starts and ends at a deliberate moment.', 'Most cuts keep the useful action.', 'Some shots begin or end too early or late.', 'The original waiting time dominates the edit.'] },
      { criterion: 'Gaps', levels: ['V1 has no gaps and the sequence plays smoothly.', 'No unintended black gaps remain.', 'One gap or rough cut interrupts the story.', 'Several gaps interrupt playback.'] },
      { criterion: 'Layers', levels: ['V2 details and both fades serve the viewer.', 'The V2 detail and two fades work.', 'A layer or fade is missing or unclear.', 'The edit uses only the unmodified main track.'] },
      { criterion: 'Organization', levels: ['Timeline file and log record clear, recoverable decisions.', 'Timeline and a clear edit log are both present.', 'Timeline or log is incomplete.', 'The editor cannot reopen or explain the work.'] }
    ],
    reflection: ['Which frame needed the most adjustment? What did you change?', 'How would the opening feel if the viewer saw the note before the hallway?'],
    editor: {
      level: 3,
      media: ['p8-note-exterior', ...halls, ...ids.slice(1), ...details.slice(1)],
      timeline: { video: 2, audio: 1 },
      options: { timelineName: 'The Note', libraryStart: 'vtrans', layout: { left: 0.27 } },
      project: 'editing-tools/the-note',
      download: 'The Note - timeline.json',
      task: {
        title: 'Assemble The Note',
        brief: '“Tell the story from the hallway to the reaction. Use the closer shot when the viewer needs to see what was in the book.”',
        steps: [
          {
            text: 'Show the hall, the arrival, and the reaction in order on V1.',
            hint: 'Append a hallway shot, then Classroom · master or Table · medium, then Face · reaction. Select each take and press Shift+F12.',
            target: api => {
              const clips = visible(api,'V1');
              const hall = clips.find(c => halls.includes(c.media));
              const table = hall && clips.find(c => [ids[1],ids[2]].includes(c.media) && c.start >= hall.end);
              const shot = !hall ? ids[0] : !table ? ids[1] : ids[4];
              return [
                {at:'menu:Append',say:'Choose Append at End to add the shot to your sequence.'},
                {at:'media:'+shot,say:'Preview this take in Source. Right-click it and choose Append at End, or select it and press Shift+F12.'},
                {at:'button:Media Pool',say:'Open the Media Pool to find your next shot.'}
              ];
            },
            check: api => {
              const v = visible(api,'V1').map(c => c.media);
              const hall = v.findIndex(id => halls.includes(id));
              const arrival = v.findIndex(id => id === ids[1] || id === ids[2]);
              return hall >= 0 && arrival > hall && v.indexOf(ids[4]) > arrival;
            }
          },
          {
            text: 'Trim at least two shots. Close every gap on V1.',
            hint: 'Press A for Selection mode and drag the ends of two shots. Click each gap and press Delete or Shift+Backspace to close it.',
            target: api => api.gaps('V1').length
              ? {at:'lane:V1',say:'Click the gap on V1 and press Delete. Or select the next shot in Timeline clips and choose Close gap before clip.'}
              : {at:'lane:V1',say:'Drag the edges of two shots to keep the action. In Edit with the keyboard, Trim start and Trim end use source time.'},
            check: api => !api.gaps('V1').length && visible(api,'V1').length === api.clips('V1').length && visible(api,'V1').filter(c => c.media && c.duration < media(c.media).duration - 1 / api.fps).length >= 2
          },
          {
            text: 'Put a timed detail on V2.',
            hint: 'Drag Book · detail or Clock · cutaway onto V2 at least one second in. End the detail before the reaction so we see the Reader again.',
            target: [
              {at:'media:'+ids[3],to:'lane:V2',say:'Drag a detail onto V2 at least one second in. Trim the right edge to reveal the reaction on V1.'},
              {at:'button:Media Pool',say:'Open the Media Pool to find a detail. In Edit with the keyboard, set the playhead first, then choose Book, V2 and Overwrite.'}
            ],
            check: api => visible(api,'V2').some(c => details.includes(c.media) && c.start >= 1 && c.end <= (api.clips('V1').at(-1)?.end || 0))
          },
          {
            text: 'Fade in and out at the ends of the sequence.',
            hint: 'Open Effects and choose Video Transitions. Drag Dip to Color Dissolve to the start of the first shot and the end of the last shot on V1.',
            target: api => {
              const clips = visible(api,'V1');
              if (!clips.length || clips[0].start !== 0 || clips.at(-1).end !== api.duration)
                return {at:'lane:V1',say:'Start the first shot at zero. Trim any picture or sound that runs past the last shot on V1.'};
              const first = clips[0].transitionIn !== 'dip';
              return [
                {at:'fx:Dip to Color Dissolve',to:'lane:V1',say:first ? 'Drag Dip to Color Dissolve to the left edge of the first V1 shot.' : 'Drag Dip to Color Dissolve to the right edge of the last V1 shot.'},
                {at:'cat:vtrans',say:'Choose Video Transitions to find Dip to Color Dissolve.'},
                {at:'button:Effects',say:'Open Effects and choose Video Transitions. In Edit with the keyboard, use Fade from black on the first V1 shot and Fade to black on the last.'}
              ];
            },
            check: api => {
              const clips = visible(api,'V1');
              return clips[0]?.start === 0 && clips[0].transitionIn === 'dip' && clips.at(-1).transitionOut === 'dip' && clips.at(-1).end === api.duration;
            }
          }
        ]
      }
    }
  };
})();
