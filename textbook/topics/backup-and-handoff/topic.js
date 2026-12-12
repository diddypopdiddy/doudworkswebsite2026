(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const card = (title, alt, rows) => ({ svg: D.editCards(title, rows), alt });
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });

  const complete = (s, drive) => ['Source > S04_master.mp4', 'Source > S06_book.mp4', 'Project > TheNote_edit.drp', 'Exports > TheNote_final.mp4', 'READ ME first.txt']
    .every(path => s.exists(drive + ' > The Note > ' + path));
  const risk = card('If the laptop is lost', 'One project copy on the laptop. The USB case is empty and no school cloud backup exists.', [['Laptop', 'Project and media'], ['USB', 'Empty'], ['School cloud', 'No project copy']]);
  const plan = card('A 3-2-1 plan', 'Three complete copies: working laptop, external drive, and approved school cloud storage.', [['Working', 'Laptop'], ['Local copy', 'External drive'], ['Off-site copy', 'School cloud']]);
  T.topic({
    slug: 'backup-and-handoff', minutes: 10,
    hook: hook(risk, 'What complete copy remains if the laptop is lost?', ['None', 'The empty USB drive', 'The school cloud copy'], 0, 'The only complete copy is on the laptop. A [[backup]] gives you a way to recover the timeline and its sources.'),
    vocab: ['backup', 'three-two-one-rule'], review: ['handoff', 'file-sync', 'source-media'],
    objectives: ['Identify which copies meet the 3-2-1 backup rule.', 'Plan a handoff a teammate can open and verify.'],
    sections: [
      teach('Keep a copy you can recover', 'One failed device should leave a complete version elsewhere.',
        '<p>A [[backup]] is a separate recoverable copy. The [[3-2-1 rule|three-two-one-rule]] calls for three copies, on two kinds of storage, with one off-site.</p><p>For a [[handoff]], include the original media, latest project version, export and a short note about what to open. In Resolve, export the project (.drp) into Project. It needs the media in Source. Keep private permission forms in the teacher’s records.</p>',
        figure(plan, 'An approved school storage service can hold the off-site copy.'),
        { type: 'callout', kind: 'mistake', html: '[[File sync]] can mirror a deletion. Check whether you can actually restore a previous version.' }),
      practice('Practice: make the copies', 'These are simulated drives. Back up the whole folder to two places and check one. In class, use only teacher-approved storage.',
        { type: 'desktop-sim', open: 'Documents',
          documents: [{ name: 'The Note', children: [
            { name: 'Source', children: [{ name: 'S04_master.mp4', media: 'p8-note-wide' }, { name: 'S06_book.mp4', media: 'p8-note-detail' }] },
            { name: 'Project', children: ['TheNote_edit.drp'] },
            { name: 'Exports', children: [{ name: 'TheNote_final.mp4', media: 'the-note' }] },
            { name: 'READ ME first.txt', text: 'Import TheNote_edit.drp into Resolve. Relink to the restored Source folder.' }
          ] }],
          drives: [{ name: 'USB Drive', letter: 'E', children: [] }, { name: 'School Cloud', letter: 'S', kind: 'cloud', children: [] }],
          tasks: [
            { text: 'Copy the whole **The Note** folder to the USB Drive.', check: s => complete(s, 'Documents') && complete(s, 'USB Drive'),
              target: s => s.route('Documents') || { at: 'item:The Note', to: 'nav:USB Drive', say: 'Drag **The Note** onto **USB Drive** in the left pane. Another drive means a copy.' } },
            { text: 'Copy The Note to School Cloud too. That is your off-site copy.', check: s => complete(s, 'Documents') && complete(s, 'School Cloud'),
              target: s => s.route('Documents') || { at: 'item:The Note', to: 'nav:School Cloud', say: 'Drag **The Note** onto **School Cloud** in the left pane.' } },
            { text: 'Check the USB copy: open READ ME first.txt and play S04_master.mp4 from the USB Drive.', check: s => s.previewed('USB Drive > The Note > READ ME first.txt') && s.previewed('USB Drive > The Note > Source > S04_master.mp4'),
              target: s => !s.previewed('USB Drive > The Note > READ ME first.txt')
                ? s.route('USB Drive > The Note') || { at: 'item:READ ME first.txt', say: 'Double-click **READ ME first.txt**.' }
                : s.route('USB Drive > The Note > Source') || { at: 'item:S04_master.mp4', say: 'Double-click **S04_master.mp4**.' } },
            { text: 'Right-click the USB Drive in the left pane and choose **Eject** before you unplug it.', check: s => s.did('eject'), target: [{ at: 'menu:Eject', say: 'Choose **Eject**.' }, { at: 'nav:USB Drive', say: 'Right-click **USB Drive** in the left pane.' }] }
          ] }),
      practice('Practice: check the backup plan', 'Sort each plan by what survives a lost device or a lost room.', { type: 'sorter', groups: ['Fits 3-2-1', 'Needs another copy or location'], items: [
        { text: 'Laptop plus copied USB drive plus separately recoverable school cloud copy.', group: 0, why: 'It has three copies, different places to store them, and one off-site.', clue: 'Count complete copies and find the off-site one.' },
        { text: 'Three folders on one laptop drive.', group: 1, why: 'One failed laptop can remove all three folders.', clue: 'Look at the device that holds every folder.' },
        { text: 'Laptop plus two USB drives stored in the same classroom.', group: 1, why: 'All copies are in the same room.', clue: 'Where would a copy survive a room-wide loss?' },
        { text: 'Working desktop, an external disk and a verified cloud restore.', group: 0, why: 'All three copies were made and the off-site one can be recovered.', clue: 'The last copy has been tested.' },
        { text: 'A final MP4 on the laptop and a link to that same file.', group: 1, why: 'The project and source files are missing from the backup.', clue: 'Ask what the next editor needs to reopen.' }
      ] })
    ],
    check: [
      q('What must change for the off-site copy to count as a complete backup?', 'Back up the project and sources there, then test a restore.',
        [['Upload another copy of the exported video there.', 'A second viewing copy still leaves out the edit and source clips.'], ['Make a new project folder on the same lab computer.', 'That folder shares the same location as the working copy.']],
        'The remote folder has only the finished movie. Restore the project and its media from the off-site backup to verify you can edit again.',
        card('Restore test · three locations',
          'The lab computer and external disk each contain the project, source clips and export. The approved off-site folder contains only Final.mp4.',
          [['Lab PC + external disk', 'Each has the project,', 'sources and export.'], ['Off-site folder', 'Final.mp4 only']])),
      q('What must one of the three copies be?', 'Off-site', [['A shortcut to the working folder.', 'A shortcut is not another copy.'], ['A file you never check.', 'An unreadable file cannot help you recover.']], 'A separate place helps if all copies in the room are damaged.'),
      q('What should a second person try before accepting a handoff?', 'Open the named project and play a linked clip.', [['Count only the thumbnails.', 'A thumbnail may exist even if its source is missing.'], ['Delete the working copy first.', 'Verify the recovery path before any cleanup.']], 'Opening the project and media confirms the copy is usable.')
    ],
    remember: ['Make a [[backup]] that the crew can restore.', 'Use the [[3-2-1 rule|three-two-one-rule]] to plan independent copies.', 'Document what to open for the [[handoff]].'],
    realCameraTitle: 'Try it', realCamera: 'On a second PC, restore a practice backup to a new folder. In Resolve’s Project Manager, import the .drp as a separate project. Relink to the restored Source folder. Play the timeline and check for offline clips and missing sound.',
    notes: { sketch: 'Draw the working copy and two backups. Label the one saved off-site.', frames: 1, frameLabels: ['Copy map'], think: 'Why are three folders on one laptop a weak backup plan?' }
  });
})();
