(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });

  // Drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const clipList = nums => nums.map(n => ({ name: 'C00' + String(n).padStart(2, '0') + '.MP4' }));
  const bird = { svg: D.win11({ labels: [{ x: 82, y: 13, text: 'Camera card' }, { x: 238, y: 13, text: 'Copy in Source' }], windows: [
    { title: 'Clips', x: 8, y: 19, w: 148, h: 152, cmd: false, icon: 'sd', pathIcon: 'sd', path: ['Camera Card (F:)', 'Clips'], items: clipList([1, 2, 3, 4, 5, 6, 7, 8]), status: '18 items', statusStrong: true },
    { title: 'Source', x: 164, y: 19, w: 148, h: 152, cmd: false, path: ['The Note', 'Source'], items: clipList([1, 2, 3, 4, 6, 7, 8, 9]), status: '17 items', statusStrong: true }] }),
    alt: 'Camera card shows 18 clips. The copy in Source shows 17 clips.' };
  const names = ['01_Hall.mp4', '02_Table.mp4', '03_Note.mp4'];
  const source = 'Documents > The Note > Source';
  const cardPath = 'Camera Card > Clips';
  const allCopied = s => names.every(name => s.locate(source + ' > Clips > ' + name) || s.locate(source + ' > ' + name));
  const fs = {
    documents: [{ name: 'The Note', children: [{ name: 'Source', children: [] }, { name: 'Project', children: [] }] }],
    drives: [{ name: 'Camera Card', kind: 'sd', letter: 'F', children: [{ name: 'Clips', children:
      ['p8-note-hall', 'p8-note-wide', 'p8-note-detail'].map((media, i) => ({ name: names[i], media }))
    }, { name: 'MISC', children: [] }] }],
    open: ['Camera Card', 'Documents > The Note']
  };
  T.topic({
    slug: 'ingest-and-verify-media', minutes: 12, bigIdea: 'Copy the card to your project folder and check every clip before you erase anything.',
    hook: hook(bird, 'The card has 18 clips and the copy has 17. Is it safe to clear the card?', ['Yes', 'Wait and check the copy'], 1, 'One clip is missing from Source. To [[verify]] the [[ingest]], match the counts and play the copies before you [[format a card]].'),
    vocab: ['ingest', 'verify', 'format-a-card'], review: ['memory-card', 'source-media', 'copy'],
    objectives: ['Copy and count clips as part of ingest.', 'Verify playback before you clear a camera card.'],
    sections: [
      teach('Make a copy you can trust', 'Put camera files in the project’s Source folder while the card still holds all the originals.',
        '<p>[[Ingest]] means bringing the recorded files into your project. [[Copy]] the entire camera folder first. Compare the count on both drives and open each copied clip.</p><p>To [[verify]] a copy, check for a full picture and the expected sound. Wait for a second backup before you [[format a card]].</p>',
        { type: 'steps', items: ['Find the camera card and the project’s Source folder.', 'Copy the card folder into Source.', 'Compare the counts and play every copied clip.', 'Make a backup before using the card again.'] },
        { type: 'callout', kind: 'mistake', html: 'Formatting clears the card. Ask the teacher before formatting a shared card.' }),
      practice('Practice: ingest The Note', 'Use the Camera Card and This PC drives. Copy the Clips folder, open it in Source, then preview each copy.',
        Object.assign({ type: 'desktop-sim', tasks: [
          { text: 'Open Clips on the Camera Card. The status bar at the bottom of the window should say 3 items.', check: s => s.at(cardPath) && s.count === 3,
            target: [{ at: 'item:Clips@Camera Card', say: 'Double-click **Clips** on the Camera Card.' }, { at: 'status:Clips', say: 'Read the count in the status bar.' }] },
          { text: 'Select all three clips (Ctrl+A) and copy them into The Note > Source. Drag them, or use Ctrl+C and Ctrl+V.', check: allCopied, hint: 'Dragging from the camera card to the computer copies, because they are different drives.',
            target: [{ at: 'item:' + names[0] + '@Clips', to: ['item:Source@The Note', 'win:Source'], when: s => s.selection.length === 3 && s.at(cardPath), say: 'Drag the selected clips onto **Source** and let go.' },
              T.desktopCopy(names, cardPath, source)] },
          { text: 'Open Source and play each copy to check it.', check: s => names.every(name => s.previewed(source + ' > Clips > ' + name) || s.previewed(source + ' > ' + name)),
            target: s => {
              const n = names.find(x => !(s.previewed(source + ' > Clips > ' + x) || s.previewed(source + ' > ' + x)));
              return [{ at: 'item:' + n + '@Clips', when: s => s.at(source + ' > Clips') }, { at: 'item:' + n + '@Source', say: 'Double-click **' + n + '**.' },
                { at: 'item:Clips@Source', say: 'Open **Clips** inside Source.' }, { at: 'item:Source@The Note', say: 'Double-click **Source**.' }];
            } },
          { text: 'Compare the counts: Source should also show 3 items.', check: s => (s.at(source) && s.count === 3) || (s.at(source + ' > Clips') && s.count === 3),
            target: [{ at: 'status:Clips', when: s => s.at(source + ' > Clips'), say: 'Read the count here. It should match the card.' }, { at: 'status:Source', say: 'Read the count in the status bar.' }, { at: 'item:Source@The Note', say: 'Open **Source**.' }] }
        ] }, fs))
    ],
    check: [
      q('What would you do next?', 'Find the missing clip, copy it and test playback.', [['Clear the card', 'The folders have different counts.'], ['Trust the longer list', 'The short copy is the problem to fix.']], 'The count difference tells you the ingest is incomplete.', bird),
      q('Both counts match but clip 03 won’t open. What should you do?', 'Copy clip 03 again from the card and check it.', [['Clear the card', 'Matching counts tell you the file exists, but not that it works.'], ['Rename the file', 'The check failed when the editor opened the copy.']], 'Playback is part of verification.'),
      q('Why use Copy instead of Move when you ingest?', 'The original stays on the camera card.', [['It makes the video sharper', 'Copy keeps the same data.'], ['It renames the clips', 'The operation controls where the files stay.']], 'You can recover a failed copy from the original.')
    ],
    remember: ['Keep the originals during [[ingest]].', '[[Verify]] the count and play each copied clip.', 'Make a backup before you [[format a card]].'],
    realCameraTitle: 'Try it', realCamera: 'Use the four-step ingest checklist on your next shoot. Keep the camera card intact until your teacher checks the backup.',
    notes: { sketch: 'Draw two drives and the direction the clips travel.', frames: 2, frameLabels: ['Card', 'Source'], think: 'Why isn’t a matching clip count enough to clear the card?' }
  });
})();
