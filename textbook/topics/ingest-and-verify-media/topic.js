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
    alt: 'The teacher’s camera card shows 18 clips. The copy in Source shows 17 clips.' };
  const names = ['01_Hall.mp4', '02_Table.mp4', '03_Note.mp4'];
  const source = 'Documents > The Note > Source';
  const sharePath = 'Class share > Clips';
  const allCopied = s => names.every(name => s.exists(sharePath + ' > ' + name) && (s.exists(source + ' > Clips > ' + name) || s.exists(source + ' > ' + name)));
  const fs = {
    documents: [{ name: 'The Note', children: [{ name: 'Source', children: [] }, { name: 'Project', children: [] }] }],
    drives: [{ name: 'Class share', kind: 'network', letter: 'S', children: [{ name: 'Clips', children:
      ['p8-note-hall', 'p8-note-medium', 'p8-note-detail'].map((media, i) => ({ name: names[i], media }))
    }, { name: 'MISC', children: [] }] }],
    open: ['Class share', 'Documents > The Note']
  };
  T.topic({
    slug: 'ingest-and-verify-media', minutes: 12, bigIdea: 'Copy from the class share, then count and play your copies.',
    hook: hook(bird, 'Your teacher counts 18 clips on the card and 17 in the copy. Is the copy complete?', ['Yes', 'Wait and check the copy'], 1, 'One clip is missing from Source. To [[verify]] the [[ingest]], match the counts and play the copies before anyone can safely [[format a card]].'),
    vocab: ['ingest', 'verify', 'format-a-card'], review: ['memory-card', 'source-media', 'copy'],
    objectives: ['Copy and count clips as part of ingest.', 'Verify playback from your own folder.'],
    sections: [
      teach('Make a copy you can trust', 'Your teacher handles camera cards and puts footage on the class share. Work from your own copies.',
        '<p>[[Ingest]] means bringing the recorded files into your project. [[Copy]] the assigned clips into Source. Compare the count on both drives and open each copied clip.</p><p>To [[verify]] a copy, check for a full picture and the expected sound. Tell your teacher about missing or damaged clips. Only the person managing the originals should [[format a card]] after checking the backup.</p>',
        { type: 'steps', items: ['Find your assigned folder on the class share.', 'Select the clips and copy them to your project’s Source folder.', 'Compare the counts and play every copied clip.', 'Back up your working folder on the school drive.'] },
        { type: 'callout', kind: 'mistake', html: 'Leave the originals on the share. Use Copy, even if you can drag the files.' }),
      practice('Practice: ingest The Note', 'Copy the three files from Class share > Clips to Documents > The Note > Source. Preview each copy.',
        Object.assign({ type: 'desktop-sim', tasks: [
          { text: 'Open Clips on the Class share. The status bar at the bottom of the window should say 3 items.', check: s => s.at(sharePath) && s.count === 3,
            target: [{ at: 'item:Clips@Class share', say: 'Double-click **Clips** on the Class share.' }, { at: 'status:Clips', say: 'Read the count in the status bar.' }] },
          { text: 'Select all three clips (Ctrl+A) and copy them into The Note > Source. Drag them, or use Ctrl+C and Ctrl+V.', check: allCopied, sticky: false, hint: 'Dragging from this share to Documents copies, because they are different drives.',
            target: [{ at: 'item:' + names[0] + '@Clips', to: ['item:Source@The Note', 'win:Source'], when: s => s.selection.length === 3 && s.at(sharePath), say: 'Drag the selected clips onto **Source** and let go.' },
              T.desktopCopy(names, sharePath, source)] },
          { text: 'Open Source and play each copy to check it.', check: s => names.every(name => s.previewed(source + ' > Clips > ' + name) || s.previewed(source + ' > ' + name)),
            target: s => {
              const n = names.find(x => !(s.previewed(source + ' > Clips > ' + x) || s.previewed(source + ' > ' + x)));
              return [{ at: 'item:' + n + '@Clips', when: s => s.at(source + ' > Clips') }, { at: 'item:' + n + '@Source', say: 'Double-click **' + n + '**.' },
                { at: 'item:Clips@Source', say: 'Open **Clips** inside Source.' }, { at: 'item:Source@The Note', say: 'Double-click **Source**.' }];
            } },
          { text: 'Compare the counts: Source should also show 3 items.', check: s => (s.at(source) && s.count === 3) || (s.at(source + ' > Clips') && s.count === 3),
            target: [{ at: 'status:Clips', when: s => s.at(source + ' > Clips'), say: 'Read the count here. It should match the share.' }, { at: 'status:Source', say: 'Read the count in the status bar.' }, { at: 'item:Source@The Note', say: 'Open **Source**.' }] }
        ] }, fs))
    ],
    check: [
      q('Both folders show four clips. Which class file still needs to be copied and tested?', 'C0007.MP4',
        [['C0009.MP4', 'That file is already in both folders.'], ['C0010.MP4', 'That extra file appears only in your folder.']],
        'Compare filenames as well as counts. The extra C0010 masks the missing C0007. Copy C0007 and play it from your own folder.',
        {
          svg: D.win11({ labels: [{x: 82, y: 13, text: 'Class share'}, {x: 238, y: 13, text: 'My copy'}], windows: [
            {title: 'Clips', x: 8, y: 19, w: 148, h: 136, cmd: false, path: ['Class share', 'Clips'], items: clipList([6,7,8,9]), status: '4 items'},
            {title: 'Source', x: 164, y: 19, w: 148, h: 136, cmd: false, path: ['Project', 'Source'], items: clipList([6,8,9,10]), status: '4 items'}
          ] }),
          alt: 'Class share has C0006, C0007, C0008 and C0009. Your folder has C0006, C0008, C0009 and C0010. All are MP4 files.'
        }),
      q('Both counts match but clip 03 won’t open. What should you do?', 'Copy clip 03 again from the share and check it.', [['Delete the originals', 'Matching counts tell you the file exists, but not that it works.'], ['Rename the file', 'The check failed when the editor opened the copy.']], 'Playback is part of verification.'),
      q('Why use Copy instead of Move when you ingest?', 'The original stays in the shared folder.', [['It makes the video sharper', 'Copy keeps the same data.'], ['It renames the clips', 'The operation controls where the files stay.']], 'You can recover a failed copy from the original.')
    ],
    remember: ['Keep the originals during [[ingest]].', '[[Verify]] the count and play each copied clip.', 'Report a mismatch to your teacher. Leave cards and originals alone.'],
    realCameraTitle: 'Try it', realCamera: 'Copy three assigned takes from the class share. Show the matching counts and play all three from Source for your teacher.',
    notes: { sketch: 'Draw two drives and the direction the clips travel.', frames: 2, frameLabels: ['Card', 'Source'], think: 'Why isn’t a matching clip count enough to clear the card?' }
  });
})();
