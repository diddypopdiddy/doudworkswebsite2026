(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });

  // Drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const icons = { svg: D.win11({ crop: [4, 4, 220, 116], windows: [{ x: 8, y: 8, w: 212, h: 104, title: 'Downloads', icon: 'downloads', pathIcon: 'downloads', path: ['Downloads'], view: 'icons',
    items: [{ name: 'Note.mp4' }, { name: 'Room.wav' }, { name: 'Poster.jpg' }] }] }), alt: 'Downloads in Large icons view: Note.mp4, Room.wav and Poster.jpg.' };
  const sorter = {
    type: 'sorter', groups: ['Video', 'Audio', 'Image', 'Project'], prompt: 'Sort these files before you edit.',
    items: [
      { text: 'Hall.mov', group: 0, why: 'MOV is a video container here.', clue: 'Look at the three characters after the dot.' },
      { text: 'Slate.wav', group: 1, why: 'WAV stores recorded sound.', clue: 'Which extension belongs to the recorder?' },
      { text: 'Title.png', group: 2, why: 'PNG is a still image.', clue: 'A PNG has pixels, but no running time.' },
      { text: 'Note.drp', group: 3, why: 'A Resolve project export stores editing instructions.', clue: 'This is the editor’s own project extension.' },
      { text: 'Final.mp4', group: 0, why: 'An export can be a video file too.', clue: 'Look at the extension rather than the name.' }
    ]
  };
  T.topic({
    slug: 'file-types-and-relationships', minutes: 10,
    bigIdea: 'Video, audio, images and projects are different kinds of files.',
    hook: hook({ ...icons }, 'Which file normally plays sound only?', ['Note.mp4', 'Room.wav', 'Poster.jpg'], 1, 'Room.wav has the .wav [[file extension]]. A recorder can make this kind of [[audio file]] without a picture.'),
    vocab: ['file-extension', 'video-file', 'audio-file', 'image-file'], review: ['project-file'],
    objectives: ['Sort media by the extension at the end of its name.', 'Distinguish media from the editor’s project file.'],
    sections: [
      teach('Read the ending', 'The part after the dot is a clue to what a file contains.',
        '<p>A [[file extension]] follows the last dot in the name. Here, .mp4 is a [[video file]], .wav is an [[audio file]], and .jpg is an [[image file]].</p><p>A [[project file]] keeps the editor’s decisions and links to the source clips. Resolve saves the edit in a project library. Export a .drp to transfer the edit and bring the source clips too. A finished MP4 plays on its own.</p>',
        figure(icons, 'The extension, rather than the icon color, tells these files apart.')),
      practice('Practice: sort the project folder', 'Find the file type before you choose where it belongs.', sorter),
      practice('Practice: show the extensions', 'This practice folder hides the part after the dot. Show the extensions, then sort the files.',
        { type: 'desktop-sim', extensions: false, open: 'Downloads', view: 'large',
          downloads: [{ name: 'Note.mp4', media: 'p8-note-wide' }, 'Room.wav', { name: 'Poster.jpg', media: 'p4-hard-edge' }, { name: 'Hall.mov', media: 'p8-note-hall' }, 'Title.png', 'Note.drp', { name: 'Final.mp4', media: 'the-note' }],
          tasks: [
            { text: 'Two files look like they are both called Note. Turn on extensions: **View > Show > File name extensions**.', check: s => s.extensions,
              target: [{ at: 'menu:File name extensions', say: 'Choose **File name extensions**.' }, { at: 'menu:Show', say: 'Point at **Show**.' }, { at: ".w11-cmdbar button[aria-label='View']", say: 'Click **View** in the command bar.' }] },
            { text: 'Switch to **Details** view, then click the **Type** column heading to sort by type.', check: s => s.did('view', 'details') && s.did('sort', 'type'),
              target: [{ at: '.w11-colbtn.c-type', when: s => s.did('view', 'details'), say: 'Click the **Type** column heading.' }, { at: 'menu:Details', say: 'Choose **Details**.' }, { at: ".w11-cmdbar button[aria-label='View']", say: 'Click **View** in the command bar.' }] },
            { text: 'Make a folder named Audio and move Room.wav into it.', check: s => s.exists('Downloads > Audio > Room.wav'),
              target: s => s.route('Downloads') || (s.isFolder('Downloads > Audio') ? [{ at: 'item:Room.wav', to: 'item:Audio', say: 'Drag **Room.wav** onto the Audio folder.' }]
                : [{ at: '.w11-rename', say: 'Type **Audio** and press **Enter**.' }, { at: 'menu:Folder', say: 'Choose **Folder**.' }, { at: ".w11-cmdbar button[aria-label='New']", say: 'Click **New** in the command bar.' }]) },
            { text: 'Try renaming Poster.jpg to Poster.mp4. Read the warning, then choose **No**.', check: s => s.did('extension-warning') && s.exists('Downloads > Poster.jpg'), hint: 'Select Poster.jpg, press F2, change jpg to mp4 and press Enter.',
              target: [{ at: 'button:No', say: 'Read the warning, then choose **No**.' }, { at: '.w11-rename', say: 'Change **jpg** to **mp4** and press **Enter**.' }, { at: 'item:Poster.jpg', say: 'Click **Poster.jpg**, then press **F2**.' }] }
          ] })
    ],
    check: [
      q('The team needs a still logo for the opening. Which file should you import?', 'Club.png',
        [['Club.mov', 'This MOV holds moving footage.'], ['Club.wav', 'A WAV holds sound.']],
        'The PNG extension identifies the still image even though all three names start alike.',
        {
          svg: D.win11({ crop: [4, 4, 220, 116], windows: [{ x: 8, y: 8, w: 212, h: 104, title: 'Club assets', path: ['Club assets'], view: 'icons',
            items: [{ name: 'Club.wav' }, { name: 'Club.mov' }, { name: 'Club.png' }] }] }),
          alt: 'Club assets contains Club.wav, Club.mov and Club.png.'
        }),
      q('Which item stores your choices about what comes first?', 'The project file', [['The WAV file', 'The recorder stores sound.'], ['The JPG file', 'A still stores one picture.']], 'The project file holds your editing plan.'),
      q('What happens if you rename Door.jpg to Door.mp4?', 'The name changes. The data stays an image.', [['It becomes a video', 'The filename does not change the picture data.'], ['The editor makes a clip for you', 'Creating video takes an export or a conversion.']], 'Changing an extension does not convert a file.')
    ],
    remember: ['Read the [[file extension]] before you sort.', 'An [[image file]] holds a still. An [[audio file]] holds sound.', 'Keep the [[project file]] with its linked media.'],
    realCameraTitle: 'Try it', realCamera: 'Compare a camera MP4, a Resolve .drp and a review MP4 from the class share. Identify the edit instructions and play the finished result.',
    notes: { sketch: 'Draw icons for one moving image, one sound recording and one still. Write a filename under each.', frames: 3, frameLabels: ['Video', 'Audio', 'Image'], think: 'Why can’t a project file take the place of its original clips?' }
  });
})();
