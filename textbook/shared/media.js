/* Media manifest (FOUNDATION M2). Pages refer to media by ID. */
(() => {
  const noteFolder = 'video/the-note/';
  const filmed = (file, name, frames, alt, extra = {}) => ({
    file: noteFolder + file + '.mp4', name, type: 'video', w: 1280, h: 720, fps: 24,
    duration: frames / 24, audio: true, alt, source: 'filmed', credit: 'Vince Doud',
    status: 'final', ...extra
  });
  const frame = (file, alt, from) => ({
    file: noteFolder + file + '.jpg', type: 'photo', w: 1280, h: 720, alt,
    source: 'filmed', credit: 'Vince Doud', status: 'final', ...(from ? { from } : {})
  });
  const hall = filmed('s02-hall-wide', 'Hall · wide', 168,
    'An empty hallway. The Reader enters from the left, crosses and exits on the right.',
    { shot: 'S02', events: { enter: 2, exit: 4.667 }, poster: noteFolder + 'hall-mid.jpg' });
  const master = filmed('s04-classroom-master', 'Classroom · master', 804,
    'A wide shot of the classroom. The Reader enters, sits, opens a book, reads a note and leaves.',
    { shot: 'S04', events: { door: 2.208, enter: 2.5, sitStart: 10.042, sitEnd: 10.833,
        bookStart: 10.958, bookEnd: 13.417, lookStart: 18.417, lookUp: 18.833, leave: 24.333, exit: 30.25 },
      poster: noteFolder + 'room-wide.jpg' });
  const medium = filmed('s05-table-medium', 'Table · medium', 468,
    'A medium shot of the Reader sitting, lifting the book and reading the note.',
    { shot: 'S05', events: { enter: 1.667, sitStart: 3.958, sitEnd: 4.667, bookStart: 4.75,
        bookEnd: 6.167, lookStart: 10.5, lookUp: 10.875 },
      offsetFrom: { media: 'room-wide', seconds: master.events.sitStart - 3.958 },
      poster: noteFolder + 'coverage-medium.jpg' });
  const book = filmed('s06-book-detail', 'Book · detail', 228,
    'The Reader lifts a book. A folded white note falls onto the table.',
    { shot: 'S06', events: { bookStart: 2.083, bookEnd: 3.875, noteDrop: 5.083 },
      offsetFrom: { media: 'room-wide', seconds: master.events.bookStart - 2.083 },
      poster: noteFolder + 'coverage-close.jpg' });
  const face = filmed('s07-reader-looks-up', 'Face · reaction', 102,
    'The Reader looks down at the note, then up toward screen left.',
    { shot: 'S07', events: { lookStart: 2.75, lookUp: 3.083 }, poster: noteFolder + 'face-close.jpg' });

window.TEXTBOOK_MEDIA = {
  "p12-note-rough": {
    "file": "finishing-study/rough.mp4",
    "name": "The Note · Rough cut",
    "type": "video",
    "w": 960,
    "h": 540,
    "fps": 24,
    "duration": 11,
    "audio": true,
    "source": "filmed",
    "status": "final",
    "credit": "Vince Doud · The Note, edited with a synthetic classroom voiceover",
    "alt": "A reader picks up a book. A folded note falls out. The reader looks up to the left.",
    "transcript": "I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.",
    "captions": [
      {
        "start": 3.5,
        "end": 5.125,
        "text": "I reach for the book on the table."
      },
      {
        "start": 5.458,
        "end": 8.167,
        "text": "A loose crease makes this page easy to find."
      },
      {
        "start": 8.5,
        "end": 10.75,
        "text": "The note tells me to come back through the hallway."
      }
    ]
  },
  "p12-note-fine": {
    "file": "finishing-study/fine.mp4",
    "name": "The Note · Fine cut",
    "type": "video",
    "w": 960,
    "h": 540,
    "fps": 24,
    "duration": 8,
    "audio": true,
    "source": "filmed",
    "status": "final",
    "credit": "Vince Doud · The Note, edited with a synthetic classroom voiceover",
    "alt": "A reader picks up a book. A folded note falls out. The reader looks up to the left.",
    "transcript": "I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.",
    "captions": [
      {
        "start": 0.5,
        "end": 2.125,
        "text": "I reach for the book on the table."
      },
      {
        "start": 2.458,
        "end": 5.167,
        "text": "A loose crease makes this page easy to find."
      },
      {
        "start": 5.5,
        "end": 7.75,
        "text": "The note tells me to come back through the hallway."
      }
    ]
  },
  "p12-note-final-clean": {
    "file": "finishing-study/final-clean.mp4",
    "name": "The Note · Final without captions",
    "type": "video",
    "w": 960,
    "h": 648,
    "fps": 24,
    "duration": 8,
    "audio": true,
    "source": "filmed",
    "status": "final",
    "credit": "Vince Doud · The Note, edited with a synthetic classroom voiceover",
    "alt": "A reader picks up a book. A folded note falls out. The reader looks up to the left.",
    "transcript": "I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.",
    "captions": [
      {
        "start": 0.5,
        "end": 2.125,
        "text": "I reach for the book on the table."
      },
      {
        "start": 2.458,
        "end": 5.167,
        "text": "A loose crease makes this page easy to find."
      },
      {
        "start": 5.5,
        "end": 7.75,
        "text": "The note tells me to come back through the hallway."
      }
    ]
  },
  "p12-note-final-captioned": {
    "file": "finishing-study/final-captioned.mp4",
    "name": "The Note · Final with captions",
    "type": "video",
    "w": 960,
    "h": 648,
    "fps": 24,
    "duration": 8,
    "audio": true,
    "source": "filmed",
    "status": "final",
    "credit": "Vince Doud · The Note, edited with a synthetic classroom voiceover",
    "alt": "A reader picks up a book. A folded note falls out. The reader looks up to the left.",
    "transcript": "I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.",
    "captions": [
      {
        "start": 0.5,
        "end": 2.125,
        "text": "I reach for the book on the table."
      },
      {
        "start": 2.458,
        "end": 5.167,
        "text": "A loose crease makes this page easy to find."
      },
      {
        "start": 5.5,
        "end": 7.75,
        "text": "The note tells me to come back through the hallway."
      }
    ]
  },

  'hall-walk': hall,
  'hall-medium': filmed('s03-hall-medium', 'Hall · medium', 96,
    'The Reader passes the lockers from left to right.',
    { shot: 'S03', events: { enter: 1, exit: 2.542 }, poster: noteFolder + 'hall-medium.jpg' }),
  'hall-reverse': filmed('hall-medium-reverse', 'Hall · reverse walk', 96,
    'The Reader passes the same lockers from right to left.',
    { events: { enter: 1, exit: 2.333 }, poster: noteFolder + 'hall-left.jpg' }),
  'room-wide': master,
  'sit-medium': medium,
  'book-close': book,
  'face-close': face,
  'establish-exterior': filmed('s01-exterior', 'Exterior · school entrance', 236,
    'A lit doorway at the top of the school steps at night. The Reader walks up from the left.',
    { shot: 'S01', poster: noteFolder + 'exterior.jpg' }),
  'note-insert': filmed('s08-note-insert', 'Note · readable insert', 129,
    'The Reader unfolds a white note that says “It’s TIME!”',
    { shot: 'S08', events: { readable: 2.5 }, poster: noteFolder + 'note-insert.jpg' }),
  'coverage-cutaway': filmed('s09-wall-clock', 'Clock · cutaway', 120,
    'A low-angle view of the red digital clock above the classroom door.',
    { shot: 'S09', poster: noteFolder + 'wall-clock.jpg' }),
  'conversation-180': filmed('s10-reader-and-clock', 'Reader and clock · wide', 71,
    'The Reader sits on the right and looks up toward the clock on the far left.',
    { shot: 'S10', events: { lookUp: 1.417 } }),
  'reader-opposite-look': filmed('reader-opposite-look', 'Reader · opposite look', 81,
    'From a different angle, the Reader looks toward screen right.',
    { events: { lookUp: 1.25 } }),
  'backpack-pickup': filmed('backpack-pickup', 'Backpack · pickup', 144,
    'A hand lifts a backpack off a chair, leaving the chair empty.',
    { events: { reach: 2.833, clear: 4 }, poster: noteFolder + 'backpack-before.jpg' }),
  'phone-wide': filmed('phone-wide', 'Phone · wide', 312,
    'At the table, the caller holds a red phone and faces screen left.', { audio: false }),
  'phone-close': filmed('phone-close', 'Phone · close', 158,
    'The close-up shows the caller still facing screen left.', { audio: false }),
  'phone-opposite': filmed('phone-opposite', 'Phone · opposite side', 354,
    'Across the table, the same caller now faces screen right.', { audio: false }),
  'the-note': filmed('the-note', 'The Note · scene', 1064,
    'The Reader enters the school, finds a note saying “It’s TIME!”, checks the clock and leaves.',
    { poster: noteFolder + 'exterior.jpg' }),

  /* ---- Photos ---- */
  'interview-a': {
    file: 'photos/interview-a.jpg', type: 'photo', w: 2400, h: 1350,
    landmarks: { headTop: [1170, 503], eyes: [1206, 597], chin: [1205, 688], chest: 810, gaze: 'right' },
    alt: 'A seated adult in a bright library, looking toward screen right.',
    source: 'generated', status: 'draft'
  },
  'interview-b': {
    file: 'photos/interview-b.jpg', type: 'photo', w: 2400, h: 1350,
    landmarks: { headTop: [1258, 509], eyes: [1225, 602], chin: [1235, 690], chest: 825, gaze: 'left' },
    alt: 'A seated adult in a studio lounge, looking toward screen left.',
    source: 'generated', status: 'draft'
  },

  /* ---- Stand-in lighting photos: one person, one image per lighting setup (STAND-IN-PHOTO-PROMPTS.md). ---- */
  "standin-front-bare": { file: "learning-stills/standin-front-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp beside the camera lights both cheeks evenly, with small crisp shadows under the nose and chin.", source: "generated", status: "draft" },
  "standin-key-l-bare": { file: "learning-stills/standin-key-l-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at 45° on the left of the picture. The nose casts a sharp shadow across the right cheek.", source: "generated", status: "draft" },
  "standin-key-r-bare": { file: "learning-stills/standin-key-r-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at 45° on the right of the picture. The nose casts a sharp shadow across the left cheek.", source: "generated", status: "draft" },
  "standin-side-l-bare": { file: "learning-stills/standin-side-l-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at the side lights the left half of the face. The right half is in deep shadow.", source: "generated", status: "draft" },
  "standin-side-r-bare": { file: "learning-stills/standin-side-r-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at the side lights the right half of the face. The left half is in deep shadow.", source: "generated", status: "draft" },
  "standin-top-bare": { file: "learning-stills/standin-top-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp overhead lights the hair, forehead and nose. The eye sockets and under the chin are dark.", source: "generated", status: "draft" },
  "standin-under-bare": { file: "learning-stills/standin-under-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp below the face lights the chin and under the nose. Shadows climb upward and a shadow rises on the wall.", source: "generated", status: "draft" },
  "standin-back-bare": { file: "learning-stills/standin-back-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp behind the head draws a bright rim around the hair and shoulders. The face is dark.", source: "generated", status: "draft" },
  "standin-key-l-soft": { file: "learning-stills/standin-key-l-soft.jpg", type: "photo", w: 1280, h: 720,
    alt: "A softbox at 45° on the left of the picture. The shadow fades gradually across the right cheek.", source: "generated", status: "draft" },
  "standin-key-fill-25": { file: "learning-stills/standin-key-fill-25.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a weak fill. The right cheek is clearly darker than the left.", source: "generated", status: "draft" },
  "standin-key-fill-50": { file: "learning-stills/standin-key-fill-50.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a medium fill. Both cheeks show detail; the right is still darker.", source: "generated", status: "draft" },
  "standin-key-fill-75": { file: "learning-stills/standin-key-fill-75.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a strong fill. The right cheek is only a little darker.", source: "generated", status: "draft" },
  "standin-key-fill-100": { file: "learning-stills/standin-key-fill-100.jpg", type: "photo", w: 1280, h: 720,
    alt: "Key and fill at equal power. The two cheeks are nearly the same brightness.", source: "generated", status: "draft" },
  "standin-fill-only": { file: "learning-stills/standin-fill-only.jpg", type: "photo", w: 1280, h: 720,
    alt: "Only the fill light, from the right. The face is dim, the right cheek a little brighter.", source: "generated", status: "draft" },
  "standin-back-only": { file: "learning-stills/standin-back-only.jpg", type: "photo", w: 1280, h: 720,
    alt: "Only the back light. A thin bright edge on the right side of the hair, ear and neck around a dark face.", source: "generated", status: "draft" },
  "standin-key-back": { file: "learning-stills/standin-key-back.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left plus a back light. The right cheek is dark and a rim lights the right edge of the hair and shoulder.", source: "generated", status: "draft" },
  "standin-fill-back": { file: "learning-stills/standin-fill-back.jpg", type: "photo", w: 1280, h: 720,
    alt: "Fill and back light only. The face is dim and a rim lights the right edge of the hair and shoulder.", source: "generated", status: "draft" },
  "standin-three-point": { file: "learning-stills/standin-three-point.jpg", type: "photo", w: 1280, h: 720,
    alt: "Key, fill and back light. The left cheek leads, the right cheek shows detail, and a rim separates the hair from the wall.", source: "generated", status: "draft" },
  "standin-all-off": { file: "learning-stills/standin-all-off.jpg", type: "photo", w: 1280, h: 720,
    alt: "All lights off. The frame is almost black.", source: "generated", status: "draft" },

  /* ---- Generated lesson stills (source studies in specs/GENERATED-IMAGE-AUDIT.md) ---- */
  "p4-hard-edge": { file: "learning-stills/standin-key-l-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at 45° on the left of the picture. The nose casts a sharp shadow across the right cheek.", source: "generated", status: "draft" },
  "p4-soft-edge": { file: "learning-stills/standin-key-l-soft.jpg", type: "photo", w: 1280, h: 720,
    alt: "A softbox at 45° on the left of the picture. The shadow fades gradually across the right cheek.", source: "generated", status: "draft" },
  "p4-dir-front": { file: "learning-stills/standin-front-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp beside the camera lights both cheeks evenly, with small crisp shadows under the nose and chin.", source: "generated", status: "draft" },
  "p4-dir-side": { file: "learning-stills/standin-side-l-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp at the side lights the left half of the face. The right half is in deep shadow.", source: "generated", status: "draft" },
  "p4-dir-top": { file: "learning-stills/standin-top-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp overhead lights the hair, forehead and nose. The eye sockets and under the chin are dark.", source: "generated", status: "draft" },
  "p4-dir-under": { file: "learning-stills/standin-under-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp below the face lights the chin and under the nose. Shadows climb upward and a shadow rises on the wall.", source: "generated", status: "draft" },
  "p4-dir-back": { file: "learning-stills/standin-back-bare.jpg", type: "photo", w: 1280, h: 720,
    alt: "A bare lamp behind the head draws a bright rim around the hair and shoulders. The face is dark.", source: "generated", status: "draft" },
  "p4-plot-key": { file: "learning-stills/standin-key-l-soft.jpg", type: "photo", w: 1280, h: 720,
    alt: "A softbox at 45° on the left of the picture. The shadow fades gradually across the right cheek.", source: "generated", status: "draft" },
  "p4-plot-key-fill-back": { file: "learning-stills/standin-three-point.jpg", type: "photo", w: 1280, h: 720,
    alt: "Key, fill and back light. The left cheek leads, the right cheek shows detail, and a rim separates the hair from the wall.", source: "generated", status: "draft" },
  "p4-plot-key-fill": { file: "learning-stills/standin-key-fill-50.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a medium fill. Both cheeks show detail; the right is still darker.", source: "generated", status: "draft" },
  "p4-plot-key-back": { file: "learning-stills/standin-key-back.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left plus a back light. The right cheek is dark and a rim lights the right edge of the hair and shoulder.", source: "generated", status: "draft" },
  "p4-plot-fill": { file: "learning-stills/standin-fill-only.jpg", type: "photo", w: 1280, h: 720,
    alt: "Only the fill light, from the right. The face is dim, the right cheek a little brighter.", source: "generated", status: "draft" },
  "p4-plot-fill-back": { file: "learning-stills/standin-fill-back.jpg", type: "photo", w: 1280, h: 720,
    alt: "Fill and back light only. The face is dim and a rim lights the right edge of the hair and shoulder.", source: "generated", status: "draft" },
  "p4-plot-back": { file: "learning-stills/standin-back-only.jpg", type: "photo", w: 1280, h: 720,
    alt: "Only the back light. A thin bright edge on the right side of the hair, ear and neck around a dark face.", source: "generated", status: "draft" },
  "p4-plot-off": { file: "learning-stills/standin-all-off.jpg", type: "photo", w: 1280, h: 720,
    alt: "All lights off. The frame is almost black.", source: "generated", status: "draft" },
  "p4-bg-pole": { file: "learning-stills/p4-bg-pole.jpg", type: "photo", w: 672, h: 378,
    alt: "A dark pole lines up with the top of the subject’s head.", source: "generated", status: "draft" },
  "p4-bg-clean": { file: "learning-stills/p4-bg-clean.jpg", type: "photo", w: 672, h: 378,
    alt: "A clearly lit face against a plain gray wall.", source: "generated", status: "draft" },
  "p4-bg-window": { file: "learning-stills/p4-bg-window.jpg", type: "photo", w: 672, h: 378,
    alt: "A bright window appears to the right of the face.", source: "generated", status: "draft" },
  "p4-bg-clutter": { file: "learning-stills/p4-bg-clutter.jpg", type: "photo", w: 672, h: 378,
    alt: "A colorful bulletin board fills the background behind the face.", source: "generated", status: "draft" },
  "p4-bg-wall": { file: "learning-stills/p4-bg-wall.jpg", type: "photo", w: 672, h: 378,
    alt: "A recognizable head shadow falls on the wall right behind the subject.", source: "generated", status: "draft" },
  "p4-bg-dark-clutter": { file: "learning-stills/p4-bg-dark-clutter.jpg", type: "photo", w: 672, h: 378,
    alt: "A face in deep shadow in front of a colorful bulletin board.", source: "generated", status: "draft" },
  "p4-fill-none": { file: "learning-stills/standin-key-l-soft.jpg", type: "photo", w: 1280, h: 720,
    alt: "A softbox at 45° on the left of the picture. The shadow fades gradually across the right cheek.", source: "generated", status: "draft" },
  "p4-fill-low": { file: "learning-stills/standin-key-fill-25.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a weak fill. The right cheek is clearly darker than the left.", source: "generated", status: "draft" },
  "p4-fill-middle": { file: "learning-stills/standin-key-fill-50.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a medium fill. Both cheeks show detail; the right is still darker.", source: "generated", status: "draft" },
  "p4-fill-high": { file: "learning-stills/standin-key-fill-75.jpg", type: "photo", w: 1280, h: 720,
    alt: "Soft key from the left with a strong fill. The right cheek is only a little darker.", source: "generated", status: "draft" },
  "p4-fill-full": { file: "learning-stills/standin-key-fill-100.jpg", type: "photo", w: 1280, h: 720,
    alt: "Key and fill at equal power. The two cheeks are nearly the same brightness.", source: "generated", status: "draft" },
  "p3-angle-eye": { file: "learning-stills/p3-angle-eye.jpg", type: "photo", w: 624, h: 351,
    alt: "The camera is level with the person’s eyes. The top of the wall is horizontal.", source: "generated", status: "draft" },
  "p3-angle-high": { file: "learning-stills/p3-angle-high.jpg", type: "photo", w: 624, h: 351,
    alt: "The camera looks down at a person surrounded by pavement.", source: "generated", status: "draft" },
  "p3-angle-low": { file: "learning-stills/p3-angle-low.jpg", type: "photo", w: 624, h: 351,
    alt: "The camera looks up at the person from below their chin, with sky behind them.", source: "generated", status: "draft" },
  "p3-angle-bird": { file: "learning-stills/p3-angle-bird.jpg", type: "photo", w: 624, h: 351,
    alt: "A view directly overhead shows the top of the person’s head and their feet on the pavement.", source: "generated", status: "draft" },
  "p3-angle-dutch": { file: "learning-stills/p3-angle-dutch.jpg", type: "photo", w: 624, h: 351,
    alt: "The person, wall and pavement slant diagonally across the frame.", source: "generated", status: "draft" },
  "p3-focus-near": { file: "learning-stills/p3-focus-near.jpg", type: "photo", w: 816, h: 459,
    alt: "The red mug in front is sharp. The seated person and bookshelves are blurred.", source: "generated", status: "draft" },
  "p3-focus-person": { file: "learning-stills/p3-focus-person.jpg", type: "photo", w: 816, h: 459,
    alt: "The seated person is sharp. The red mug and bookshelves are blurred.", source: "generated", status: "draft" },
  "p3-focus-far": { file: "learning-stills/p3-focus-far.jpg", type: "photo", w: 816, h: 459,
    alt: "The bookshelves are sharp. The red mug and seated person are blurred.", source: "generated", status: "draft" },
  "p3-focus-deep": { file: "learning-stills/p3-focus-deep.jpg", type: "photo", w: 816, h: 459,
    alt: "The red mug, seated person and bookshelves are all sharp.", source: "generated", status: "draft" },
  "p6-conversation-1": { file: "learning-stills/p6-conversation-1.jpg", type: "photo", w: 672, h: 378,
    alt: "A blue shoulder frames the left edge. The person in orange sits on the right and looks left.", source: "generated", status: "draft" },
  "p6-conversation-2": { file: "learning-stills/p6-conversation-2.jpg", type: "photo", w: 672, h: 378,
    alt: "The person in blue sits screen left facing the person in orange on screen right.", source: "generated", status: "draft" },
  "p6-conversation-3": { file: "learning-stills/p6-conversation-3.jpg", type: "photo", w: 672, h: 378,
    alt: "An orange shoulder frames the right edge. The person in blue sits on the left and looks right.", source: "generated", status: "draft" },
  "p6-conversation-4": { file: "learning-stills/p6-conversation-4.jpg", type: "photo", w: 672, h: 378,
    alt: "A blue shoulder frames the right edge. The person in orange sits on the left and looks right.", source: "generated", status: "draft" },
  "p6-conversation-5": { file: "learning-stills/p6-conversation-5.jpg", type: "photo", w: 672, h: 378,
    alt: "The person in orange sits screen left facing the person in blue on screen right.", source: "generated", status: "draft" },
  "p6-conversation-6": { file: "learning-stills/p6-conversation-6.jpg", type: "photo", w: 672, h: 378,
    alt: "An orange shoulder frames the left edge. The person in blue sits on the right and looks left.", source: "generated", status: "draft" },
  "p6-desk-base": { file: "learning-stills/p6-desk-base.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly full glass mug left of a closed blue book. The lamp is on. A yellow pencil lies in front of the book.", source: "generated", status: "draft" },
  "p6-desk-mug-low": { file: "learning-stills/p6-desk-mug-low.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly empty glass mug left of a closed blue book. The lamp is on. A pencil lies in front of the book.", source: "generated", status: "draft" },
  "p6-desk-book-open": { file: "learning-stills/p6-desk-book-open.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly full glass mug left of an open blue book. The lamp is on. A pencil lies in front of the book.", source: "generated", status: "draft" },
  "p6-desk-lamp-off": { file: "learning-stills/p6-desk-lamp-off.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly full glass mug left of a closed blue book. The lamp is off. A pencil lies in front of the book.", source: "generated", status: "draft" },
  "p6-desk-pencil-gone": { file: "learning-stills/p6-desk-pencil-gone.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly full glass mug left of a closed blue book. The lamp is on. The space in front of the book is empty.", source: "generated", status: "draft" },
  "p6-desk-mug-moved": { file: "learning-stills/p6-desk-mug-moved.jpg", type: "photo", w: 672, h: 378,
    alt: "A nearly full glass mug immediately next to the closed blue book. The lamp is on. A pencil lies in front of the book.", source: "generated", status: "draft" },
  "p5-mic-far": { file: "learning-stills/p5-mic-far.jpg", type: "photo", w: 832, h: 468,
    alt: "The phone on a table is several feet from the seated speaker.", source: "generated", status: "draft" },
  "p5-mic-lav": { file: "learning-stills/p5-mic-lav.jpg", type: "photo", w: 832, h: 468,
    alt: "A small wired microphone is clipped to the speaker’s shirt collar.", source: "generated", status: "draft" },
  "p5-mic-boom": { file: "learning-stills/p5-mic-boom.jpg", type: "photo", w: 832, h: 468,
    alt: "The boom mic points toward the speaker and sits above the blue camera frame.", cameraFrame: [15, 24, 70, 70], source: "generated", status: "draft" },
  "p5-mic-in": { file: "learning-stills/p5-mic-in.jpg", type: "photo", w: 832, h: 468,
    alt: "The tip of the boom microphone crosses the blue camera frame above the speaker’s head.", cameraFrame: [15, 24, 70, 70], source: "generated", status: "draft" },
  "p10-neutral-face": frame('neutral-reaction', 'The Reader looks at the camera with a neutral expression.', ['p10-kuleshov-face', 0.6]),
  "p10-lunch-soup": { file: "learning-stills/p10-lunch-soup.jpg", type: "photo", w: 832, h: 468,
    alt: "A bowl of tomato soup on a wooden tray.", source: "generated", status: "draft" },
  "p10-birthday-cake": { file: "learning-stills/p10-birthday-cake.jpg", type: "photo", w: 832, h: 468,
    alt: "A birthday cake with lit candles.", source: "generated", status: "draft" },
  "p10-marked-paper": { file: "learning-stills/p10-marked-paper.jpg", type: "photo", w: 832, h: 468,
    alt: "A school test marked with red crosses and a circled D.", source: "generated", status: "draft" },
  "p4-balance-left": { file: "learning-stills/p4-balance-left.jpg", type: "photo", w: 832, h: 468,
    alt: "The person and orange vase are both on the left. The right side is empty.", source: "generated", status: "draft" },
  "p4-balance-asymmetric": { file: "learning-stills/p4-balance-asymmetric.jpg", type: "photo", w: 832, h: 468,
    alt: "A person on the left is balanced by a small vivid orange vase on the right.", source: "generated", status: "draft" },
  "p4-balance-symmetric": { file: "learning-stills/p4-balance-symmetric.jpg", type: "photo", w: 832, h: 468,
    alt: "A centrally framed person sits between two identical orange vases, equally spaced.", source: "generated", status: "draft" },
  "p4-balance-empty": { file: "learning-stills/p4-balance-empty.jpg", type: "photo", w: 832, h: 468,
    alt: "A person sits on the left. The right side is empty.", source: "generated", status: "draft" },
  "p4-emphasis-poster": { file: "learning-stills/p4-emphasis-poster.jpg", type: "photo", w: 832, h: 468,
    alt: "A bright yellow poster competes with a red book near the center of the hallway.", source: "generated", status: "draft" },
  "p4-emphasis-book": { file: "learning-stills/p4-emphasis-book.jpg", type: "photo", w: 832, h: 468,
    alt: "The hallway floor and ceiling edges lead toward a red book near the center.", source: "generated", status: "draft" },
  "p4-emphasis-lines": { file: "learning-stills/p4-emphasis-lines.jpg", type: "photo", w: 832, h: 468,
    alt: "Floor and ceiling edges recede toward the center of the empty hallway.", source: "generated", status: "draft" },
  "p7-set-roles": { file: "learning-stills/p7-set-roles-training.jpg", type: "photo", w: 816, h: 459,
    alt: "A director cues the reader, an operator watches a tripod-mounted camera, and a recordist in headphones holds a boom mic.", source: "generated", status: "draft" },
  "p2-shared-script": { file: "learning-stills/p2-shared-script.jpg", type: "photo", w: 816, h: 459,
    alt: "Three crew members consult one printed script. A camera and headphones sit on the table.", source: "generated", status: "draft" },
  "p7-interview-set": { file: "learning-stills/p7-interview-set.jpg", type: "photo", w: 816, h: 459,
    alt: "An interviewer sits beside two tripods. A large softbox and a lavalier microphone serve the seated subject.", source: "generated", status: "draft" },
  "p7-note-insert": frame('book-note-drop', 'The folded white note lands on the table beneath the book.', ['book-close', 5.375]),
  "p3-shutter-slow": { file: "learning-stills/p3-shutter-slow.jpg", type: "photo", w: 816, h: 459,
    alt: "The moving ball leaves a long horizontal streak. The goal and grass are sharp.", source: "generated", status: "draft" },
  "p3-shutter-fast": { file: "learning-stills/p3-shutter-fast.jpg", type: "photo", w: 816, h: 459,
    alt: "The moving ball is frozen sharp in front of the goal.", source: "generated", status: "draft" },
  "p3-shutter-middle": { file: "learning-stills/p3-shutter-middle.jpg", type: "photo", w: 816, h: 459,
    alt: "The ball has a short streak of motion blur, with its shape still visible. The goal and grass are sharp.", source: "generated", status: "draft" },
  "p10-soccer-pass": { file: "learning-stills/p10-soccer-pass.jpg", type: "photo", w: 816, h: 459,
    alt: "A player's cleat passes the ball toward another player.", source: "generated", status: "draft" },
  "p3-perspective-wide": { file: "learning-stills/p3-perspective-wide.jpg", type: "photo", w: 816, h: 459,
    alt: "A person stands between two trees with a small gray building in the distance.", source: "generated", status: "draft" },
  "p3-perspective-zoom": { file: "learning-stills/p3-perspective-zoom.jpg", type: "photo", w: 816, h: 459,
    alt: "The person fills the frame and the buildings and trees also appear much larger.", source: "generated", status: "draft" },
  "p3-perspective-dolly": { file: "learning-stills/p3-perspective-dolly.jpg", type: "photo", w: 816, h: 459,
    alt: "The person fills the frame, but the building and trees look much smaller behind them.", source: "generated", status: "draft" },
  "p3-note-pov": frame('note-insert', 'From above the Reader’s hands, the handwritten note reads “It’s TIME!”', ['note-insert', 3.75]),
  "p6-reader-look-up": frame('reader-look-up', 'The seated Reader looks up toward screen left.', ['face-close', 3.5]),
  "p6-clock-low": frame('wall-clock', 'A digital clock hangs high on the classroom wall, seen from below.', ['coverage-cutaway', 2.25]),
  "p6-clock-level": { file: "learning-stills/p6-clock-level.jpg", type: "photo", w: 672, h: 378,
    alt: "The wall clock is seen straight on at eye level.", source: "generated", status: "draft" },
  "p6-clock-overhead": { file: "learning-stills/p6-clock-overhead.jpg", type: "photo", w: 672, h: 378,
    alt: "The clock lies flat on the library table, seen from above.", source: "generated", status: "draft" },
  "p6-note-insert": frame('book-with-note', 'A folded white note is tucked inside the book.', null),
  "p4-source-bulb": { file: "learning-stills/p4-source-bulb.jpg", type: "photo", w: 816, h: 459,
    alt: "A small bare bulb on a stand lights the seated person from the side.", source: "generated", status: "draft" },
  "p4-source-diffuser": { file: "learning-stills/p4-source-diffuser.jpg", type: "photo", w: 816, h: 459,
    alt: "A lamp behind a large translucent fabric frame lights its surface. The screen is broader than the person.", source: "generated", status: "draft" },
  "p4-source-window": { file: "learning-stills/p4-source-window.jpg", type: "photo", w: 816, h: 459,
    alt: "The subject sits near a bright window that extends well above and below their face.", source: "generated", status: "draft" },
  "p4-source-bounce": { file: "learning-stills/p4-source-bounce.jpg", type: "photo", w: 816, h: 459,
    alt: "A white card stands on the shadow side, across from the softbox and angled back toward the subject.", source: "generated", status: "draft" },
  "p4-frame-soft-clean": { file: "learning-stills/p4-frame-soft-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "A softly shaded face against a clear gray wall.", source: "generated", status: "draft" },
  "p4-frame-soft-clutter": { file: "learning-stills/p4-frame-soft-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "A softly shaded face in front of a distracting noticeboard.", source: "generated", status: "draft" },
  "p4-frame-soft-wall": { file: "learning-stills/p4-frame-soft-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "A softly shaded face sits close to a textured wall.", source: "generated", status: "draft" },
  "p4-frame-back-clean": { file: "learning-stills/p4-frame-back-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "Backlight makes a dark face with a clear rim against a plain wall.", source: "generated", status: "draft" },
  "p4-frame-back-clutter": { file: "learning-stills/p4-frame-back-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "Backlight makes a dark face with a bright rim in front of a distracting noticeboard.", source: "generated", status: "draft" },
  "p4-frame-back-wall": { file: "learning-stills/p4-frame-back-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "A face in silhouette sits close to the textured wall.", source: "generated", status: "draft" },
  "p4-frame-front-clean": { file: "learning-stills/p4-frame-front-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "Both cheeks are evenly lit against a plain wall.", source: "generated", status: "draft" },
  "p4-frame-front-clutter": { file: "learning-stills/p4-frame-front-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "Both cheeks are evenly lit in front of a distracting noticeboard.", source: "generated", status: "draft" },
  "p4-frame-front-wall": { file: "learning-stills/p4-frame-front-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "Both cheeks are evenly lit with the person close to the textured wall.", source: "generated", status: "draft" },
  "p4-package-soft-clean": { file: "learning-stills/p4-package-soft-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "Soft side light fades across the tea label against a plain wall.", source: "generated", status: "draft" },
  "p4-package-soft-clutter": { file: "learning-stills/p4-package-soft-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "Soft side light fades across a tea label with other colorful packages behind it.", source: "generated", status: "draft" },
  "p4-package-soft-wall": { file: "learning-stills/p4-package-soft-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "Soft side light fades across a tea label just in front of a wall.", source: "generated", status: "draft" },
  "p4-package-back-clean": { file: "learning-stills/p4-package-back-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "A narrow bright rim outlines the tea tin. Its dark label blends into the dark front.", source: "generated", status: "draft" },
  "p4-package-back-clutter": { file: "learning-stills/p4-package-back-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "The tea tin’s front is dark with a rim behind it. Colorful packages compete in the background.", source: "generated", status: "draft" },
  "p4-package-back-wall": { file: "learning-stills/p4-package-back-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "A backlit tea tin sits close to the wall. Its front is in shadow.", source: "generated", status: "draft" },
  "p4-package-front-clean": { file: "learning-stills/p4-package-front-clean.jpg", type: "photo", w: 544, h: 306,
    alt: "The tea label is evenly lit and readable against a plain wall.", source: "generated", status: "draft" },
  "p4-package-front-clutter": { file: "learning-stills/p4-package-front-clutter.jpg", type: "photo", w: 544, h: 306,
    alt: "The tea label is evenly lit with colorful packages behind it.", source: "generated", status: "draft" },
  "p4-package-front-wall": { file: "learning-stills/p4-package-front-wall.jpg", type: "photo", w: 544, h: 306,
    alt: "The tea label is evenly lit with the tin close to a wall.", source: "generated", status: "draft" },
  "p4-puppet-rest": { file: "learning-stills/p4-puppet-rest.jpg", type: "photo", w: 1168, h: 657,
    alt: "A backlit black paper puppet rests an arm by its side. Small fasteners mark the shoulder and elbow.", source: "generated", status: "draft" },
  "p4-puppet-reach": { file: "learning-stills/p4-puppet-reach.jpg", type: "photo", w: 1168, h: 657,
    alt: "The same paper puppet reaches up and to the right. The arm pieces pivot at the shoulder and elbow.", source: "generated", status: "draft" },
  "p3-shutter-slight": { file: "learning-stills/p3-shutter-slight.jpg", type: "photo", w: 1168, h: 657,
    alt: "The moving ball has a faint streak along one edge. The goal and grass are sharp.", source: "generated", status: "draft" },
  "p3-shutter-almost": { file: "learning-stills/p3-shutter-almost.jpg", type: "photo", w: 1168, h: 657,
    alt: "The ball is almost frozen, with a barely soft edge. The goal and grass are sharp.", source: "generated", status: "draft" },
  "p3-focus-middle": { file: "learning-stills/p3-focus-middle.jpg", type: "photo", w: 1664, h: 936,
    alt: "The seated person is sharp. The red mug and book spines are recognizably shaped with slightly soft edges.", source: "generated", status: "draft" },

  /* ---- Part 3 photos. Shot Sizes scenes (generated, v1 Shot Sizes spec). Regions are [x1, y1, x2, y2] in source pixels. ---- */
  'scene-paper': {
    file: 'photos/paper-folding.jpg', type: 'photo', w: 1672, h: 940,
    landmarks: { regions: { face: [755, 45, 935, 270], hands: [650, 495, 960, 590], fold: [800, 545, 880, 590] } },
    alt: 'A person sits at a wooden table in a bright room, folding a sheet of yellow paper. Window at left, shelf at right.',
    source: 'generated', status: 'draft'
  },
  'scene-shelf': {
    file: 'photos/library.jpg', type: 'photo', w: 1672, h: 940,
    landmarks: { regions: { face: [600, 30, 740, 165], faceTight: [615, 40, 740, 165], book: [905, 190, 1010, 335] } },
    alt: 'A person in a library holds a red book up to a gap on a bookshelf. Tables and windows at left, shelves at right.',
    source: 'generated', status: 'draft'
  },


  /* ---- Stills for exercises and print ---- */
  'still-hall-empty': frame('hall-empty', 'The empty hallway.', ['hall-walk', 1]),
  'still-hall-mid': frame('hall-mid', 'The Reader walks toward screen right.', ['hall-walk', 3.33]),
  'still-hall-mid-flip': frame('hall-left', 'The Reader walks toward screen left.', ['hall-reverse', 1.64]),
  'still-hall-medium': frame('hall-medium', 'The Reader walks past the lockers toward screen right.', ['hall-medium', 1.8]),
  'still-room-wide': frame('room-wide', 'A wide shot of the Reader seated in the classroom.', ['room-wide', 11.45]),
  'still-room-sit': frame('room-sit', 'Wide shot of the Reader lowering into the chair.', ['room-wide', 10.45]),
  'still-medium-sit': frame('medium-sit', 'Medium shot of the Reader lowering into the chair.', ['sit-medium', 4.32]),
  'still-medium-seated': frame('coverage-medium', 'Medium shot of the Reader seated at the table, reading the open book.', ['sit-medium', 6.6]),
  'still-book-close': frame('coverage-close', 'Close-up of two hands lifting the book off the table.', ['book-close', 1.9]),
  'still-face-close': frame('face-close', 'The Reader looks down to read.', ['face-close', 1.75]),
  'still-backpack-before': frame('backpack-before', 'The backpack sits on a chair.', ['backpack-pickup', 1.75]),
  'still-backpack-after': frame('backpack-after', 'The same chair is empty.', ['backpack-pickup', 4.8]),

  /* ---- Historical films. Classroom encodes in media/pd/. Check each source and edition before release.
         Times measured from contact sheets made with specs/tools/contact-sheet.cjs. ---- */
  'pd-lumiere-factory': {
    file: 'pd/lumiere-factory-1895/film.mp4', type: 'video', w: 640, h: 480, duration: 38.42, audio: false,
    title: 'Workers Leaving the Lumière Factory', year: 1895, credit: 'Louis Lumière',
    events: { start: 1.0, end: 36.5 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:La_Sortie_de_l%27Usine_Lumi%C3%A8re_%C3%A0_Lyon_I_1895.webm',
    alt: 'One fixed shot of workers streaming out of a factory gate. The camera never moves and there are no cuts.'
  },
  'pd-kiss-tunnel': {
    file: 'pd/kiss-in-the-tunnel-1899/film.mp4', type: 'video', w: 640, h: 480, duration: 68.99, audio: true,
    title: 'The Kiss in the Tunnel', year: 1899, credit: 'George Albert Smith',
    events: { cut1: 33.6, cut2: 58.6 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://archive.org/details/GeorgeAlbertSmithTheKissInTheTunnel1899',
    alt: 'A train enters a tunnel. Cut to a couple kissing inside a carriage. Cut to the view from the train leaving the tunnel.'
  },
  'pd-great-train-robbery': {
    file: 'pd/great-train-robbery-1903/film.mp4', type: 'video', w: 640, h: 480, duration: 807.71, audio: false,
    title: 'The Great Train Robbery', year: 1903, credit: 'Edwin S. Porter',
    events: { exitOffice: 107.4, cutToTower: 114.1 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Great_Train_Robbery_(1903).webm',
    alt: 'Robbers tie up a telegraph operator and leave through the door. The empty office holds, then the film cuts to the robbers at a railway water tower.'
  },
  'pd-american-fireman': {
    file: 'pd/american-fireman-1903/film.mp4', type: 'video', w: 598, h: 446, duration: 418.29, audio: false,
    title: 'Life of an American Fireman', year: 1903, credit: 'Edwin S. Porter',
    events: { insideStart: 228, outsideStart: 318 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Life_of_an_American_Fireman_(original_uncut_version).webm',
    alt: 'A firefighter rescues a mother and child inside a smoky room. Then the whole rescue is shown again from outside the house.'
  },
  'pd-rescued-by-rover': {
    file: 'pd/rescued-by-rover-1905/film.mp4', type: 'video', w: 960, h: 720, duration: 408.03, audio: false,
    title: 'Rescued by Rover', year: 1905, credit: 'Cecil Hepworth and Lewin Fitzhamon',
    events: { runStart: 101.5, streetExit: 110.4, cornerExit: 116.3, riverEnd: 140.4, runEnd: 153 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://archive.org/details/rescued-by-rover-1905-directed-by-cecil-m.-hepworth-lewin-fitzhamon',
    alt: 'A dog runs down a street, around a corner, swims across a river and reaches a row of houses, entering and leaving each shot the same way.'
  },
  'pd-melies-vanishing': {
    file: 'pd/melies-vanishing-1896/film.mp4', type: 'video', w: 632, h: 480, duration: 79.63, audio: false,
    title: 'The Vanishing Lady', year: 1896, credit: 'Georges Méliès',
    events: { covered: 28, vanish: 39.5, skeleton: 48, returns: 65 }, status: 'final', source: 'public-domain',
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Escamotage_d'une_dame_chez_Robert-Houdin_(Georges_M%C3%A9li%C3%A8s,_1896).webm",
    alt: 'A magician covers a seated woman with a cloth. When he pulls it away, she is gone. Later a skeleton appears in the chair, and then the woman returns.'
  },
  'pd-funny-faces': {
    file: 'pd/funny-faces-1906/film.mp4', type: 'video', w: 640, h: 480, duration: 180, audio: false,
    title: 'Humorous Phases of Funny Faces', year: 1906, credit: 'J. Stuart Blackton',
    events: { titleStart: 2, drawStart: 20, clownStart: 120, clownEnd: 160 }, status: 'final', source: 'public-domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Humorous_Phases_of_Funny_Faces_HD.webm',
    alt: 'Chalk drawings on a blackboard that draw themselves, change expression and move, one frame at a time.'
  },
  'pd-cameramans-revenge': {
    file: 'pd/cameramans-revenge-1912/film.mp4', type: 'video', w: 640, h: 360, duration: 711.07, audio: false,
    title: 'The Cameraman’s Revenge', year: 1912, credit: 'Ladislas Starewicz',
    events: { carStart: 28, carEnd: 58 }, status: 'final', source: 'public-domain',
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mest'_Kinomatograficheskogo_Operatora_(1912).webm",
    alt: 'Model beetles, moved a tiny amount for every frame, drive a toy car down a street.'
  },

  /* ---- Media for the remaining parts ---- */
  "p2-strong-psa": {
    file: "planning/psa-strong.mp4",
    poster: "planning/psa-strong.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 36,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P2-01",
    alt: "Storyboard: friends face phones at a lunch table, then turn them over to talk.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p2-weak-psa": {
    file: "planning/psa-weak.mp4",
    poster: "planning/psa-weak.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 36,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P2-02",
    alt: "Storyboard: credits and shots of phones end with an unclear message.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p12-profile-rough": {
    file: "finishing/profile-rough.mp4",
    poster: "finishing/profile-rough.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 12,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P12-01",
    alt: "Storyboard showing the first assembly of a student library volunteer interview.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p12-profile-fine": {
    file: "finishing/profile-fine.mp4",
    poster: "finishing/profile-fine.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 12,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P12-02",
    alt: "Storyboard showing a tightened interview with a close view of a bookshelf.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p12-profile-final": {
    file: "finishing/profile-final.mp4",
    poster: "finishing/profile-final.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 12,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P12-03",
    alt: "Storyboard of the final interview with its opening and ending chosen.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p12-profile-captioned": {
    file: "finishing/profile-captioned.mp4",
    poster: "finishing/profile-captioned.jpg",
    w: 1280,
    h: 720,
    fps: 24,
    type: "video",
    duration: 12,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P12-03",
    alt: "Same final storyboard with sample spoken words and one meaningful sound cue on screen.",
    replaceWith: "Film the matching shot from the part shot list."
  },
  "p2-strong-still": {
    w: 1280,
    h: 720,
    status: "standin",
    source: "generated",
    alt: "Storyboard: friends face phones at a lunch table, then turn them over to talk.",
    shot: "P2-01",
    file: "planning/psa-strong.jpg",
    type: "photo"
  },
  "p2-weak-still": {
    w: 1280,
    h: 720,
    status: "standin",
    source: "generated",
    alt: "Storyboard: credits and shots of phones end with an unclear message.",
    shot: "P2-02",
    file: "planning/psa-weak.jpg",
    type: "photo"
  },
  "p5-synth-demo": {
    file: "sound/p5-synth-demo.wav",
    type: "audio",
    duration: 7,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Original synthetic voice and pauses; not a student or teacher recording.",
    peaks: [0.333,0.335,0.339,0.337,0.335,0.338,0.34,0.337,0.34,0.341,0.335,0.337,0.337,0.334,0.341,0.338,0.336,0.335,0,0,0,0,0,0,0,0,0,0,0,0.335,0.337,0.337,0.34,0.336,0.337,0.338,0.338,0.337,0.339,0.338,0.334,0.333,0.332,0.338,0.339,0.337,0.34,0.337,0.337,0,0,0,0,0,0,0,0,0,0,0,0.339,0.334,0.336,0.337,0.33,0.337,0.338,0.338,0.338,0.34,0.338,0.34,0.338,0.339,0.338,0.34,0.337,0.339,0.339,0.339,0,0,0,0,0,0,0,0,0,0,0,0.337,0.334,0.337,0.339,0.335,0.338,0.338,0.337,0.338,0.341,0.338,0.334,0.341,0.338,0.334,0.341,0.339,0.341,0.338,0.336,0.326,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.341,0.335,0.338,0.338,0.341,0.336,0,0,0,0,0,0,0,0,0,0,0,0.339,0.339,0.34,0.34,0.34,0.339,0.335,0.34,0.338,0.335,0.339,0.339,0.336,0.339,0.337,0.341,0.335,0.341,0.339,0.336,0]
  },
  "p5-gain-low": {
    file: "sound/p5-gain-low.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A5-02",
    alt: "Interview, low gain",
    name: "Interview, low gain",
    peaks: [0.11,0.077,0.07,0.045,0.045,0.058,0.044,0.039,0.012,0.046,0.03,0.002,0.047,0.071,0.021,0.053,0.021,0.006,0.041,0.071,0.066,0.023,0.009,0.087,0.088,0.036,0.033,0.042,0.004,0.028,0.013,0.039,0.046,0.068,0.067,0.019,0.061,0.041,0.034,0.019,0.004,0,0,0,0,0,0,0,0.056,0.101,0.093,0.047,0.07,0.087,0.062,0.059,0.03,0.03,0.03,0.003,0.016,0.046,0.064,0.054,0.038,0.036,0.026,0.023,0.027,0.04,0.059,0.061,0.042,0.006,0.023,0.025,0.008,0.055,0.058,0.032,0.024,0.014,0,0.007,0.045,0.074,0.06,0.051,0.048,0.014,0.03,0.034,0.034,0.04,0.051,0.048,0.024,0.037,0.037,0.024,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-gain-good": {
    file: "sound/p5-gain-good.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A5-02",
    alt: "Interview, good gain",
    name: "Interview, good gain",
    peaks: [0.5,0.349,0.321,0.203,0.206,0.265,0.201,0.175,0.053,0.207,0.136,0.009,0.215,0.325,0.097,0.239,0.094,0.028,0.188,0.321,0.3,0.104,0.039,0.395,0.401,0.165,0.15,0.189,0.019,0.126,0.06,0.176,0.211,0.308,0.303,0.085,0.278,0.185,0.155,0.085,0.016,0.001,0,0,0,0,0,0,0.254,0.461,0.423,0.213,0.317,0.396,0.283,0.27,0.137,0.134,0.137,0.012,0.074,0.21,0.292,0.246,0.172,0.164,0.118,0.102,0.121,0.184,0.269,0.275,0.192,0.026,0.104,0.113,0.035,0.251,0.263,0.146,0.11,0.065,0,0.032,0.206,0.337,0.272,0.233,0.218,0.064,0.137,0.153,0.157,0.184,0.231,0.218,0.107,0.169,0.169,0.109,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-gain-clipped": {
    file: "sound/p5-gain-clipped.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A5-02",
    alt: "Interview, clipped gain",
    name: "Interview, clipped gain",
    peaks: [0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.528,0.99,0.99,0.09,0.99,0.99,0.97,0.99,0.941,0.276,0.99,0.99,0.99,0.99,0.39,0.99,0.99,0.99,0.99,0.99,0.185,0.99,0.605,0.99,0.99,0.99,0.99,0.848,0.99,0.99,0.99,0.85,0.162,0.008,0.003,0.004,0.004,0.004,0.004,0.004,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.12,0.735,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.26,0.99,0.99,0.349,0.99,0.99,0.99,0.99,0.652,0.005,0.321,0.99,0.99,0.99,0.99,0.99,0.639,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-interview-low": {
    file: "sound/p9-interview-low.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A9-01",
    alt: "Interview, low level",
    name: "Interview, low level",
    peaks: [0.18,0.126,0.115,0.073,0.074,0.095,0.072,0.063,0.019,0.075,0.049,0.003,0.077,0.117,0.035,0.086,0.034,0.01,0.068,0.116,0.108,0.037,0.014,0.142,0.144,0.059,0.054,0.068,0.007,0.045,0.022,0.063,0.076,0.111,0.109,0.03,0.1,0.067,0.056,0.031,0.006,0,0,0,0,0,0,0,0.092,0.166,0.152,0.077,0.114,0.143,0.102,0.097,0.049,0.048,0.049,0.004,0.026,0.075,0.105,0.089,0.062,0.059,0.043,0.037,0.044,0.066,0.097,0.099,0.069,0.009,0.038,0.041,0.013,0.09,0.095,0.053,0.04,0.023,0,0.012,0.074,0.121,0.098,0.084,0.078,0.023,0.049,0.055,0.056,0.066,0.083,0.079,0.039,0.061,0.061,0.039,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-interview-good": {
    file: "sound/p9-interview-good.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A9-01",
    alt: "Interview, good level",
    name: "Interview, good level",
    peaks: [0.5,0.349,0.321,0.203,0.206,0.265,0.201,0.175,0.053,0.207,0.136,0.009,0.215,0.325,0.097,0.239,0.094,0.028,0.188,0.321,0.3,0.104,0.039,0.395,0.401,0.165,0.15,0.189,0.019,0.126,0.06,0.176,0.211,0.308,0.303,0.085,0.278,0.185,0.155,0.085,0.016,0.001,0,0,0,0,0,0,0.254,0.461,0.423,0.213,0.317,0.396,0.283,0.27,0.137,0.134,0.137,0.012,0.074,0.21,0.292,0.246,0.172,0.164,0.118,0.102,0.121,0.184,0.269,0.275,0.192,0.026,0.104,0.113,0.035,0.251,0.263,0.146,0.11,0.065,0,0.032,0.206,0.337,0.272,0.233,0.218,0.064,0.137,0.153,0.157,0.184,0.231,0.218,0.107,0.169,0.169,0.109,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-interview-loud": {
    file: "sound/p9-interview-loud.wav",
    type: "audio",
    duration: 6,
    peakRate: 25,
    source: "generated",
    status: "standin",
    shot: "A9-01",
    alt: "Interview, loud level",
    name: "Interview, loud level",
    peaks: [0.9,0.628,0.577,0.366,0.37,0.477,0.362,0.315,0.095,0.373,0.245,0.016,0.387,0.584,0.174,0.43,0.169,0.05,0.338,0.578,0.54,0.187,0.07,0.711,0.722,0.297,0.27,0.341,0.033,0.226,0.109,0.317,0.38,0.555,0.545,0.153,0.5,0.333,0.278,0.153,0.029,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.458,0.829,0.762,0.383,0.571,0.714,0.51,0.485,0.247,0.242,0.247,0.022,0.132,0.377,0.526,0.443,0.309,0.296,0.213,0.184,0.218,0.331,0.484,0.496,0.346,0.047,0.188,0.204,0.063,0.452,0.473,0.263,0.198,0.117,0.001,0.058,0.37,0.606,0.489,0.42,0.392,0.115,0.246,0.275,0.282,0.331,0.415,0.393,0.193,0.305,0.305,0.197,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-music-bed": {
    file: "sound/p9-music-bed.wav",
    type: "audio",
    duration: 12,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original generated tone study; not for publication as music.",
    shot: "A9-02",
    alt: "Original synthetic pulse music stand-in.",
    peaks: [0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157]
  },
  "p9-music-bed-a": {
    file: "sound/p9-music-bed-a.wav",
    type: "audio",
    duration: 7,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original generated tone study; not for publication as music.",
    shot: "A9-02",
    alt: "Original synthetic pulse A.",
    peaks: [0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.414,0.414,0.414,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157,0.157]
  },
  "p9-music-bed-b": {
    file: "sound/p9-music-bed-b.wav",
    type: "audio",
    duration: 7,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original generated tone study; not for publication as music.",
    shot: "A9-02",
    alt: "Original synthetic pulse B.",
    peaks: [0.006,0.012,0.015,0.01,0.013,0.015,0.017,0.02,0.022,0.025,0.027,0.03,0.085,0.091,0.097,0.04,0.042,0.045,0.047,0.049,0.051,0.054,0.056,0.058,0.061,0.165,0.17,0.173,0.069,0.071,0.073,0.075,0.078,0.079,0.081,0.083,0.085,0.229,0.233,0.237,0.092,0.094,0.096,0.097,0.099,0.1,0.102,0.103,0.105,0.106,0.283,0.286,0.287,0.111,0.112,0.114,0.115,0.116,0.117,0.118,0.118,0.119,0.316,0.318,0.319,0.122,0.123,0.123,0.124,0.124,0.125,0.125,0.125,0.125,0.126,0.331,0.331,0.331,0.126,0.126,0.126,0.126,0.126,0.125,0.125,0.125,0.124,0.325,0.325,0.323,0.122,0.122,0.121,0.12,0.12,0.119,0.118,0.117,0.116,0.115,0.3,0.297,0.294,0.11,0.109,0.108,0.106,0.105,0.104,0.102,0.101,0.099,0.255,0.252,0.249,0.093,0.091,0.089,0.087,0.086,0.084,0.082,0.08,0.078,0.076,0.195,0.189,0.184,0.067,0.065,0.063,0.061,0.059,0.056,0.054,0.052,0.05,0.122,0.118,0.112,0.04,0.038,0.036,0.033,0.031,0.028,0.025,0.023,0.02,0.018,0.041,0.034,0.028,0.008,0.006,0.003,0.001,0.004,0.007,0.009,0.012,0.014,0.045,0.051,0.056,0.024,0.027,0.029,0.032,0.034,0.037,0.039,0.042,0.044,0.046]
  },
  "p9-performance-camera": {
    file: "sound/p9-performance-camera.wav",
    type: "audio",
    duration: 8,
    peakRate: 25,
    events: {
      clap: 1,
      pause: 5.5
    },
    source: "generated",
    status: "standin",
    shot: "F9-01",
    alt: "Camera reference, clap at 1.00 s",
    name: "Camera reference, clap at 1.00 s",
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0.085,0.006,0.001,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.26,0.182,0.167,0.106,0.107,0.138,0.105,0.091,0.027,0.108,0.071,0.005,0.112,0.169,0.05,0.124,0.049,0.014,0.098,0.167,0.156,0.054,0.02,0.205,0.209,0.086,0.078,0.099,0.01,0.065,0.031,0.092,0.11,0.16,0.157,0.044,0.145,0.096,0.08,0.044,0.008,0,0,0,0,0,0,0,0.132,0.24,0.22,0.111,0.165,0.206,0.147,0.14,0.071,0.07,0.071,0.006,0.038,0.109,0.152,0.128,0.089,0.085,0.061,0.053,0.063,0.095,0.14,0.143,0.1,0.013,0.054,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.086,0.078,0.099,0.01,0.065,0.031,0.092,0.11,0.16,0.157,0.044,0.145,0.096,0.08,0.044,0.008,0,0,0,0,0,0,0,0.132,0.24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-performance-recorder": {
    file: "sound/p9-performance-recorder.wav",
    type: "audio",
    duration: 8,
    peakRate: 25,
    events: {
      clap: 1.2
    },
    source: "generated",
    status: "standin",
    shot: "A9-03",
    alt: "Separate reference, clap at 1.20 s",
    name: "Separate reference, clap at 1.20 s",
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0.085,0.006,0.001,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.26,0.182,0.167,0.106,0.107,0.138,0.105,0.091,0.027,0.108,0.071,0.005,0.112,0.169,0.05,0.124,0.049,0.014,0.098,0.167,0.156,0.054,0.02,0.205,0.209,0.086,0.078,0.099,0.01,0.065,0.031,0.092,0.11,0.16,0.157,0.044,0.145,0.096,0.08,0.044,0.008,0,0,0,0,0,0,0,0.132,0.24,0.22,0.111,0.165,0.206,0.147,0.14,0.071,0.07,0.071,0.006,0.038,0.109,0.152,0.128,0.089,0.085,0.061,0.053,0.063,0.095,0.14,0.143,0.1,0.013,0.054,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.086,0.078,0.099,0.01,0.065,0.031,0.092,0.11,0.16,0.157,0.044,0.145,0.096,0.08,0.044,0.008,0,0,0,0,0,0,0,0.132,0.24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-distance-close": {
    file: "sound/p5-distance-close.wav",
    name: "Distance model, close",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    alt: "Distance model, close",
    duration: 6,
    peakRate: 25,
    peaks: [0.645,0.457,0.415,0.268,0.269,0.35,0.267,0.231,0.074,0.269,0.169,0.025,0.291,0.434,0.125,0.328,0.123,0.042,0.249,0.42,0.385,0.139,0.064,0.513,0.527,0.21,0.203,0.252,0.034,0.153,0.08,0.236,0.283,0.395,0.393,0.114,0.358,0.24,0.213,0.113,0.034,0.021,0.02,0.026,0.029,0.022,0.025,0.023,0.343,0.599,0.551,0.292,0.418,0.518,0.375,0.357,0.176,0.179,0.189,0.027,0.101,0.276,0.386,0.312,0.23,0.22,0.156,0.144,0.167,0.234,0.343,0.366,0.251,0.047,0.135,0.143,0.062,0.324,0.341,0.187,0.139,0.084,0.023,0.056,0.275,0.441,0.359,0.308,0.295,0.085,0.189,0.213,0.212,0.242,0.305,0.287,0.148,0.231,0.229,0.147,0.023,0.025,0.017,0.025,0.025,0.025,0.028,0.021,0.02,0.022,0.025,0.021,0.02,0.02,0.024,0.017,0.019,0.022,0.019,0.019,0.017,0.02,0.024,0.02,0.019,0.024,0.021,0.019,0.023,0.026,0.02,0.022,0.02,0.016,0.02,0.021,0.022,0.021,0.022,0.02,0.02,0.022,0.018,0.022,0.021,0.026,0.022,0.02,0.022,0.028]
  },
  "p5-distance-middle": {
    file: "sound/p5-distance-middle.wav",
    name: "Distance model, middle",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    alt: "Distance model, middle",
    duration: 6,
    peakRate: 25,
    peaks: [0.366,0.261,0.24,0.155,0.203,0.271,0.193,0.182,0.082,0.181,0.134,0.069,0.171,0.254,0.095,0.194,0.075,0.134,0.127,0.275,0.21,0.084,0.056,0.263,0.401,0.153,0.119,0.163,0.144,0.107,0.072,0.157,0.169,0.224,0.23,0.101,0.199,0.204,0.194,0.06,0.094,0.069,0.056,0.04,0.029,0.022,0.025,0.023,0.201,0.341,0.313,0.173,0.273,0.337,0.259,0.248,0.132,0.166,0.158,0.093,0.065,0.166,0.242,0.181,0.143,0.135,0.142,0.133,0.152,0.119,0.215,0.206,0.153,0.068,0.115,0.163,0.067,0.182,0.211,0.11,0.079,0.08,0.098,0.056,0.167,0.252,0.207,0.178,0.171,0.127,0.169,0.175,0.166,0.139,0.183,0.177,0.102,0.12,0.17,0.101,0.041,0.06,0.061,0.039,0.025,0.025,0.028,0.021,0.02,0.022,0.025,0.021,0.02,0.02,0.024,0.017,0.019,0.022,0.019,0.019,0.017,0.02,0.024,0.02,0.019,0.024,0.021,0.019,0.023,0.026,0.02,0.022,0.02,0.016,0.02,0.021,0.022,0.021,0.022,0.02,0.02,0.022,0.018,0.022,0.021,0.026,0.022,0.02,0.022,0.028]
  },
  "p5-distance-far": {
    file: "sound/p5-distance-far.wav",
    name: "Distance model, far",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    alt: "Distance model, far",
    duration: 6,
    peakRate: 25,
    peaks: [0.23,0.182,0.175,0.14,0.12,0.204,0.258,0.18,0.13,0.121,0.135,0.138,0.116,0.176,0.106,0.208,0.105,0.087,0.206,0.207,0.153,0.124,0.1,0.165,0.231,0.212,0.146,0.118,0.118,0.181,0.132,0.134,0.177,0.176,0.161,0.114,0.174,0.148,0.144,0.168,0.108,0.093,0.113,0.124,0.104,0.082,0.099,0.093,0.177,0.228,0.206,0.15,0.155,0.193,0.222,0.235,0.153,0.139,0.166,0.142,0.149,0.153,0.157,0.157,0.126,0.136,0.102,0.183,0.174,0.108,0.119,0.16,0.113,0.12,0.093,0.123,0.141,0.147,0.15,0.104,0.095,0.087,0.091,0.158,0.159,0.194,0.165,0.154,0.142,0.094,0.178,0.199,0.166,0.192,0.148,0.137,0.096,0.143,0.151,0.122,0.12,0.095,0.098,0.101,0.113,0.099,0.112,0.082,0.081,0.089,0.1,0.086,0.08,0.081,0.097,0.068,0.075,0.09,0.076,0.076,0.069,0.079,0.094,0.082,0.077,0.096,0.083,0.078,0.092,0.105,0.082,0.089,0.079,0.066,0.079,0.084,0.089,0.084,0.089,0.081,0.08,0.087,0.072,0.087,0.084,0.105,0.087,0.081,0.087,0.112]
  },
  "p5-noise-ac": {
    file: "sound/p5-noise-ac.wav",
    name: "AC behind the same line",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-03",
    alt: "AC behind the same line",
    duration: 6,
    peakRate: 25,
    peaks: [0.659,0.486,0.492,0.405,0.379,0.509,0.435,0.425,0.333,0.416,0.388,0.308,0.374,0.582,0.377,0.495,0.385,0.326,0.353,0.54,0.489,0.394,0.319,0.539,0.64,0.408,0.411,0.429,0.317,0.389,0.337,0.438,0.442,0.551,0.517,0.327,0.506,0.387,0.377,0.37,0.31,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.523,0.685,0.606,0.347,0.479,0.551,0.528,0.497,0.376,0.384,0.37,0.307,0.328,0.466,0.549,0.514,0.45,0.443,0.362,0.376,0.362,0.443,0.473,0.511,0.435,0.325,0.384,0.395,0.335,0.495,0.472,0.381,0.357,0.355,0.305,0.319,0.477,0.54,0.47,0.475,0.461,0.34,0.404,0.376,0.422,0.451,0.428,0.47,0.352,0.423,0.413,0.351,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305]
  },
  "p5-noise-wind": {
    file: "sound/p5-noise-wind.wav",
    name: "WIND behind the same line",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-03",
    alt: "WIND behind the same line",
    duration: 6,
    peakRate: 25,
    peaks: [0.45,0.425,0.405,0.293,0.197,0.323,0.382,0.301,0.258,0.427,0.317,0.507,0.577,0.629,0.617,0.98,0.654,0.589,0.591,0.668,0.556,0.54,0.584,0.547,0.64,0.545,0.531,0.286,0.617,0.262,0.422,0.327,0.335,0.499,0.368,0.238,0.384,0.25,0.162,0.201,0.129,0.223,0.149,0.19,0.181,0.148,0.278,0.236,0.474,0.513,0.642,0.308,0.392,0.537,0.573,0.487,0.703,0.539,0.425,0.737,0.703,0.738,0.737,0.649,0.594,0.553,0.584,0.415,0.588,0.722,0.647,0.614,0.495,0.391,0.366,0.242,0.192,0.445,0.337,0.254,0.176,0.123,0.129,0.172,0.373,0.371,0.307,0.32,0.369,0.178,0.295,0.458,0.45,0.419,0.529,0.534,0.51,0.701,0.512,0.552,0.516,0.768,0.454,0.843,0.757,0.695,0.613,0.684,0.452,0.554,0.533,0.489,0.233,0.383,0.354,0.322,0.3,0.176,0.227,0.121,0.144,0.133,0.174,0.127,0.186,0.17,0.122,0.202,0.193,0.212,0.335,0.203,0.344,0.286,0.549,0.385,0.402,0.462,0.532,0.46,0.5,0.542,0.612,0.788,0.489,0.742,0.649,0.534,0.707,0.481]
  },
  "p5-noise-traffic": {
    file: "sound/p5-noise-traffic.wav",
    name: "TRAFFIC behind the same line",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-03",
    alt: "TRAFFIC behind the same line",
    duration: 6,
    peakRate: 25,
    peaks: [0.431,0.323,0.285,0.248,0.2,0.22,0.193,0.21,0.091,0.204,0.173,0.11,0.212,0.327,0.165,0.338,0.109,0.122,0.168,0.268,0.278,0.121,0.132,0.36,0.364,0.226,0.163,0.225,0.141,0.206,0.115,0.207,0.253,0.327,0.317,0.178,0.33,0.259,0.214,0.264,0.221,0.264,0.26,0.304,0.383,0.348,0.507,0.491,0.564,0.751,0.672,0.518,0.557,0.561,0.549,0.705,0.554,0.661,0.624,0.739,0.59,0.833,0.84,0.734,0.698,0.791,0.59,0.622,0.613,0.708,0.68,0.612,0.661,0.706,0.565,0.449,0.521,0.551,0.409,0.491,0.436,0.315,0.252,0.326,0.41,0.377,0.312,0.34,0.319,0.163,0.204,0.257,0.258,0.275,0.263,0.209,0.158,0.259,0.185,0.131,0.105,0.127,0.081,0.116,0.148,0.128,0.137,0.105,0.073,0.101,0.122,0.108,0.085,0.091,0.115,0.089,0.102,0.093,0.086,0.095,0.085,0.09,0.117,0.097,0.114,0.111,0.1,0.091,0.075,0.096,0.084,0.109,0.103,0.082,0.111,0.093,0.101,0.097,0.086,0.098,0.108,0.102,0.1,0.092,0.078,0.143,0.103,0.087,0.099,0.129]
  },
  "p5-noise-echo": {
    file: "sound/p5-noise-echo.wav",
    name: "Reflections after words",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-03",
    alt: "Reflections after words",
    duration: 6,
    peakRate: 25,
    peaks: [0.48,0.335,0.308,0.195,0.198,0.415,0.458,0.374,0.204,0.251,0.196,0.288,0.264,0.394,0.148,0.312,0.17,0.093,0.373,0.386,0.29,0.185,0.048,0.38,0.478,0.282,0.232,0.173,0.18,0.279,0.248,0.238,0.285,0.323,0.297,0.167,0.28,0.27,0.257,0.236,0.067,0.178,0.167,0.175,0.147,0.127,0.034,0.111,0.22,0.454,0.425,0.205,0.305,0.381,0.53,0.438,0.205,0.201,0.272,0.223,0.327,0.302,0.358,0.29,0.262,0.206,0.164,0.232,0.289,0.155,0.188,0.236,0.199,0.192,0.157,0.172,0.163,0.26,0.281,0.144,0.179,0.133,0.111,0.197,0.214,0.343,0.282,0.224,0.206,0.138,0.26,0.273,0.271,0.274,0.24,0.227,0.174,0.252,0.285,0.2,0.162,0.091,0.111,0.16,0.111,0.092,0.087,0.043,0.068,0.068,0.044,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-problem-fix": {
    file: "sound/p5-problem-fix.wav",
    name: "Four noise problems and fixes",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-03",
    alt: "Four noise problems and fixes",
    duration: 48,
    peakRate: 25,
    peaks: [0.659,0.486,0.492,0.405,0.379,0.509,0.435,0.425,0.333,0.416,0.388,0.308,0.374,0.582,0.377,0.495,0.385,0.326,0.353,0.54,0.489,0.394,0.319,0.539,0.64,0.408,0.411,0.429,0.317,0.389,0.337,0.438,0.442,0.551,0.517,0.327,0.506,0.387,0.377,0.37,0.31,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.523,0.685,0.606,0.347,0.479,0.551,0.528,0.497,0.376,0.384,0.37,0.307,0.328,0.466,0.549,0.514,0.45,0.443,0.362,0.376,0.362,0.443,0.473,0.511,0.435,0.325,0.384,0.395,0.335,0.495,0.472,0.381,0.357,0.355,0.305,0.319,0.477,0.54,0.47,0.475,0.461,0.34,0.404,0.376,0.422,0.451,0.428,0.47,0.352,0.423,0.413,0.351,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.305,0.43,0.3,0.276,0.175,0.177,0.228,0.173,0.151,0.045,0.178,0.117,0.008,0.185,0.279,0.083,0.206,0.081,0.024,0.161,0.276,0.258,0.089,0.034,0.34,0.345,0.142,0.129,0.163,0.016,0.108,0.052,0.152,0.181,0.265,0.26,0.073,0.239,0.159,0.133,0.073,0.014,0.001,0,0,0,0,0,0,0.219,0.396,0.364,0.183,0.273,0.341,0.243,0.232,0.118,0.115,0.118,0.01,0.063,0.18,0.251,0.212,0.148,0.141,0.102,0.088,0.104,0.158,0.231,0.237,0.166,0.022,0.09,0.098,0.03,0.216,0.226,0.126,0.094,0.056,0,0.028,0.177,0.29,0.234,0.201,0.187,0.055,0.118,0.131,0.135,0.158,0.198,0.188,0.092,0.146,0.146,0.094,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.45,0.425,0.405,0.293,0.197,0.323,0.382,0.301,0.258,0.427,0.317,0.507,0.577,0.629,0.617,0.98,0.654,0.589,0.591,0.668,0.556,0.54,0.584,0.547,0.64,0.545,0.531,0.286,0.617,0.262,0.422,0.327,0.335,0.499,0.368,0.238,0.384,0.25,0.162,0.201,0.129,0.223,0.149,0.19,0.181,0.148,0.278,0.236,0.474,0.513,0.642,0.308,0.392,0.537,0.573,0.487,0.703,0.539,0.425,0.737,0.703,0.738,0.737,0.649,0.594,0.553,0.584,0.415,0.588,0.722,0.647,0.614,0.495,0.391,0.366,0.242,0.192,0.445,0.337,0.254,0.176,0.123,0.129,0.172,0.373,0.371,0.307,0.32,0.369,0.178,0.295,0.458,0.45,0.419,0.529,0.534,0.51,0.701,0.512,0.552,0.516,0.768,0.454,0.843,0.757,0.695,0.613,0.684,0.452,0.554,0.533,0.489,0.233,0.383,0.354,0.322,0.3,0.176,0.227,0.121,0.144,0.133,0.174,0.127,0.186,0.17,0.122,0.202,0.193,0.212,0.335,0.203,0.344,0.286,0.549,0.385,0.402,0.462,0.532,0.46,0.5,0.542,0.612,0.788,0.489,0.742,0.649,0.534,0.707,0.481,0.43,0.3,0.276,0.175,0.177,0.228,0.173,0.151,0.045,0.178,0.117,0.008,0.185,0.279,0.083,0.206,0.081,0.024,0.161,0.276,0.258,0.089,0.034,0.34,0.345,0.142,0.129,0.163,0.016,0.108,0.052,0.152,0.181,0.265,0.26,0.073,0.239,0.159,0.133,0.073,0.014,0.001,0,0,0,0,0,0,0.219,0.396,0.364,0.183,0.273,0.341,0.243,0.232,0.118,0.115,0.118,0.01,0.063,0.18,0.251,0.212,0.148,0.141,0.102,0.088,0.104,0.158,0.231,0.237,0.166,0.022,0.09,0.098,0.03,0.216,0.226,0.126,0.094,0.056,0,0.028,0.177,0.29,0.234,0.201,0.187,0.055,0.118,0.131,0.135,0.158,0.198,0.188,0.092,0.146,0.146,0.094,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.48,0.335,0.308,0.195,0.198,0.415,0.458,0.374,0.204,0.251,0.196,0.288,0.264,0.394,0.148,0.312,0.17,0.093,0.373,0.386,0.29,0.185,0.048,0.38,0.478,0.282,0.232,0.173,0.18,0.279,0.248,0.238,0.285,0.323,0.297,0.167,0.28,0.27,0.257,0.236,0.067,0.178,0.167,0.175,0.147,0.127,0.034,0.111,0.22,0.454,0.425,0.205,0.305,0.381,0.53,0.438,0.205,0.201,0.272,0.223,0.327,0.302,0.358,0.29,0.262,0.206,0.164,0.232,0.289,0.155,0.188,0.236,0.199,0.192,0.157,0.172,0.163,0.26,0.281,0.144,0.179,0.133,0.111,0.197,0.214,0.343,0.282,0.224,0.206,0.138,0.26,0.273,0.271,0.274,0.24,0.227,0.174,0.252,0.285,0.2,0.162,0.091,0.111,0.16,0.111,0.092,0.087,0.043,0.068,0.068,0.044,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.43,0.3,0.276,0.175,0.177,0.228,0.173,0.151,0.045,0.178,0.117,0.008,0.185,0.279,0.083,0.206,0.081,0.024,0.161,0.276,0.258,0.089,0.034,0.34,0.345,0.142,0.129,0.163,0.016,0.108,0.052,0.152,0.181,0.265,0.26,0.073,0.239,0.159,0.133,0.073,0.014,0.001,0,0,0,0,0,0,0.219,0.396,0.364,0.183,0.273,0.341,0.243,0.232,0.118,0.115,0.118,0.01,0.063,0.18,0.251,0.212,0.148,0.141,0.102,0.088,0.104,0.158,0.231,0.237,0.166,0.022,0.09,0.098,0.03,0.216,0.226,0.126,0.094,0.056,0,0.028,0.177,0.29,0.234,0.201,0.187,0.055,0.118,0.131,0.135,0.158,0.198,0.188,0.092,0.146,0.146,0.094,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.431,0.323,0.285,0.248,0.2,0.22,0.193,0.21,0.091,0.204,0.173,0.11,0.212,0.327,0.165,0.338,0.109,0.122,0.168,0.268,0.278,0.121,0.132,0.36,0.364,0.226,0.163,0.225,0.141,0.206,0.115,0.207,0.253,0.327,0.317,0.178,0.33,0.259,0.214,0.264,0.221,0.264,0.26,0.304,0.383,0.348,0.507,0.491,0.564,0.751,0.672,0.518,0.557,0.561,0.549,0.705,0.554,0.661,0.624,0.739,0.59,0.833,0.84,0.734,0.698,0.791,0.59,0.622,0.613,0.708,0.68,0.612,0.661,0.706,0.565,0.449,0.521,0.551,0.409,0.491,0.436,0.315,0.252,0.326,0.41,0.377,0.312,0.34,0.319,0.163,0.204,0.257,0.258,0.275,0.263,0.209,0.158,0.259,0.185,0.131,0.105,0.127,0.081,0.116,0.148,0.128,0.137,0.105,0.073,0.101,0.122,0.108,0.085,0.091,0.115,0.089,0.102,0.093,0.086,0.095,0.085,0.09,0.117,0.097,0.114,0.111,0.1,0.091,0.075,0.096,0.084,0.109,0.103,0.082,0.111,0.093,0.101,0.097,0.086,0.098,0.108,0.102,0.1,0.092,0.078,0.143,0.103,0.087,0.099,0.129,0.43,0.3,0.276,0.175,0.177,0.228,0.173,0.151,0.045,0.178,0.117,0.008,0.185,0.279,0.083,0.206,0.081,0.024,0.161,0.276,0.258,0.089,0.034,0.34,0.345,0.142,0.129,0.163,0.016,0.108,0.052,0.152,0.181,0.265,0.26,0.073,0.239,0.159,0.133,0.073,0.014,0.001,0,0,0,0,0,0,0.219,0.396,0.364,0.183,0.273,0.341,0.243,0.232,0.118,0.115,0.118,0.01,0.063,0.18,0.251,0.212,0.148,0.141,0.102,0.088,0.104,0.158,0.231,0.237,0.166,0.022,0.09,0.098,0.03,0.216,0.226,0.126,0.094,0.056,0,0.028,0.177,0.29,0.234,0.201,0.187,0.055,0.118,0.131,0.135,0.158,0.198,0.188,0.092,0.146,0.146,0.094,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-layer-voice": {
    file: "sound/p5-layer-voice.wav",
    name: "Scene layer, voice",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene layer, voice",
    duration: 6,
    peakRate: 25,
    peaks: [0.52,0.363,0.333,0.211,0.214,0.276,0.209,0.182,0.055,0.216,0.141,0.009,0.223,0.338,0.101,0.249,0.098,0.029,0.195,0.334,0.312,0.108,0.041,0.411,0.417,0.171,0.156,0.197,0.019,0.131,0.063,0.183,0.219,0.321,0.315,0.088,0.289,0.193,0.161,0.088,0.017,0.001,0,0,0,0,0,0,0.264,0.479,0.44,0.222,0.33,0.412,0.294,0.28,0.143,0.14,0.143,0.013,0.076,0.218,0.304,0.256,0.178,0.171,0.123,0.107,0.126,0.191,0.28,0.286,0.2,0.027,0.108,0.118,0.036,0.261,0.274,0.152,0.114,0.068,0,0.033,0.214,0.35,0.283,0.243,0.227,0.066,0.142,0.159,0.163,0.191,0.24,0.227,0.112,0.176,0.176,0.114,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-layer-paper": {
    file: "sound/p5-layer-paper.wav",
    name: "Scene layer, paper",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene layer, paper",
    duration: 6,
    peakRate: 25,
    peaks: [0.119,0.128,0.083,0.032,0.054,0.026,0.031,0.02,0.023,0.013,0.01,0.011,0.004,0.006,0.004,0.004,0.002,0.002,0.002,0.001,0.001,0,0.001,0,0.001,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.129,0.081,0.073,0.036,0.055,0.032,0.028,0.028,0.023,0.016,0.01,0.011,0.005,0.006,0.002,0.004,0.002,0.003,0.002,0.001,0.001,0,0.001,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.145,0.094,0.094,0.033,0.053,0.023,0.034,0.017,0.021,0.015,0.01,0.009,0.003,0.005,0.003,0.003,0.002,0.002,0.002,0.001,0.001,0,0.001,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-layer-effect": {
    file: "sound/p5-layer-effect.wav",
    name: "Scene layer, effect",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene layer, effect",
    duration: 6,
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.304,0.084,0.024,0.007,0.002,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.304,0.084,0.024,0.007,0.002,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p5-layer-music": {
    file: "sound/p5-layer-music.wav",
    name: "Scene layer, music",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene layer, music",
    duration: 6,
    peakRate: 25,
    peaks: [0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093,0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093,0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093,0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093,0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093,0.292,0.232,0.196,0.163,0.144,0.129,0.117,0.11,0.103,0.099,0.096,0.094,0.292,0.255,0.213,0.18,0.153,0.137,0.122,0.113,0.107,0.101,0.098,0.095,0.093]
  },
  "p5-layer-room": {
    file: "sound/p5-layer-room.wav",
    name: "Scene layer, room",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene layer, room",
    duration: 6,
    peakRate: 25,
    peaks: [0.02,0.021,0.022,0.018,0.023,0.02,0.019,0.022,0.018,0.023,0.018,0.022,0.023,0.02,0.021,0.028,0.018,0.022,0.022,0.021,0.019,0.021,0.024,0.02,0.022,0.022,0.019,0.023,0.018,0.02,0.017,0.018,0.021,0.02,0.021,0.022,0.023,0.021,0.02,0.023,0.021,0.021,0.02,0.026,0.029,0.022,0.025,0.023,0.019,0.022,0.025,0.022,0.022,0.024,0.026,0.024,0.019,0.024,0.019,0.024,0.028,0.022,0.033,0.024,0.018,0.023,0.02,0.019,0.019,0.024,0.022,0.019,0.024,0.027,0.022,0.021,0.021,0.019,0.025,0.025,0.019,0.02,0.022,0.027,0.021,0.026,0.027,0.02,0.022,0.016,0.019,0.026,0.022,0.022,0.024,0.021,0.018,0.022,0.024,0.019,0.023,0.025,0.017,0.025,0.025,0.025,0.028,0.021,0.02,0.022,0.025,0.021,0.02,0.02,0.024,0.017,0.019,0.022,0.019,0.019,0.017,0.02,0.024,0.02,0.019,0.024,0.021,0.019,0.023,0.026,0.02,0.022,0.02,0.016,0.02,0.021,0.022,0.021,0.022,0.02,0.02,0.022,0.018,0.022,0.021,0.026,0.022,0.02,0.022,0.028]
  },
  "p5-scene-none": {
    file: "sound/p5-scene-none.wav",
    name: "Scene mix, all layers",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene mix, all layers",
    duration: 6,
    peakRate: 25,
    peaks: [0.758,0.57,0.443,0.323,0.267,0.379,0.284,0.214,0.139,0.276,0.189,0.118,0.296,0.533,0.239,0.327,0.244,0.155,0.174,0.312,0.293,0.154,0.141,0.369,0.445,0.408,0.354,0.332,0.178,0.234,0.17,0.26,0.256,0.397,0.378,0.158,0.316,0.45,0.336,0.263,0.404,0.206,0.156,0.129,0.125,0.119,0.121,0.105,0.305,0.507,0.564,0.367,0.368,0.516,0.395,0.348,0.181,0.239,0.205,0.126,0.151,0.253,0.569,0.402,0.339,0.334,0.214,0.222,0.189,0.274,0.347,0.28,0.261,0.116,0.185,0.327,0.227,0.283,0.39,0.258,0.231,0.14,0.117,0.125,0.303,0.408,0.335,0.503,0.432,0.24,0.27,0.283,0.217,0.309,0.311,0.236,0.165,0.182,0.276,0.179,0.332,0.264,0.231,0.169,0.168,0.139,0.143,0.121,0.116,0.112,0.35,0.154,0.295,0.266,0.222,0.182,0.151,0.144,0.127,0.12,0.119,0.117,0.104,0.106,0.101,0.289,0.24,0.201,0.163,0.15,0.136,0.128,0.121,0.112,0.112,0.108,0.116,0.299,0.27,0.215,0.182,0.156,0.145,0.129,0.121,0.12,0.118,0.105,0.106,0.114]
  },
  "p5-scene-voice": {
    file: "sound/p5-scene-voice.wav",
    name: "Scene mix, without voice",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene mix, without voice",
    duration: 6,
    peakRate: 25,
    peaks: [0.354,0.275,0.222,0.187,0.176,0.145,0.136,0.121,0.139,0.109,0.11,0.115,0.293,0.273,0.218,0.192,0.154,0.144,0.123,0.123,0.113,0.117,0.11,0.097,0.102,0.306,0.237,0.207,0.173,0.152,0.141,0.125,0.115,0.12,0.116,0.102,0.106,0.303,0.262,0.224,0.408,0.206,0.155,0.129,0.125,0.119,0.121,0.105,0.106,0.102,0.354,0.257,0.228,0.175,0.189,0.143,0.141,0.121,0.116,0.126,0.113,0.111,0.292,0.262,0.216,0.178,0.159,0.146,0.137,0.125,0.116,0.104,0.105,0.106,0.104,0.299,0.227,0.206,0.169,0.165,0.139,0.123,0.117,0.111,0.113,0.114,0.11,0.289,0.254,0.216,0.189,0.163,0.145,0.131,0.113,0.122,0.111,0.105,0.106,0.099,0.332,0.264,0.231,0.169,0.168,0.139,0.143,0.121,0.116,0.112,0.35,0.154,0.295,0.266,0.222,0.182,0.151,0.144,0.127,0.12,0.119,0.117,0.104,0.106,0.101,0.289,0.24,0.201,0.163,0.15,0.136,0.128,0.121,0.112,0.112,0.108,0.116,0.299,0.27,0.215,0.182,0.156,0.145,0.129,0.121,0.12,0.118,0.105,0.106,0.114]
  },
  "p5-scene-effect": {
    file: "sound/p5-scene-effect.wav",
    name: "Scene mix, without effect",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene mix, without effect",
    duration: 6,
    peakRate: 25,
    peaks: [0.758,0.57,0.443,0.323,0.267,0.379,0.284,0.214,0.139,0.276,0.189,0.118,0.296,0.533,0.239,0.327,0.244,0.155,0.174,0.312,0.293,0.154,0.141,0.369,0.445,0.408,0.354,0.332,0.178,0.234,0.17,0.26,0.256,0.397,0.378,0.158,0.316,0.45,0.336,0.263,0.188,0.159,0.145,0.126,0.126,0.119,0.121,0.105,0.305,0.507,0.564,0.367,0.368,0.516,0.395,0.348,0.181,0.239,0.205,0.126,0.151,0.253,0.569,0.402,0.339,0.334,0.214,0.222,0.189,0.274,0.347,0.28,0.261,0.116,0.185,0.327,0.227,0.283,0.39,0.258,0.231,0.14,0.117,0.125,0.303,0.408,0.335,0.503,0.432,0.24,0.27,0.283,0.217,0.309,0.311,0.236,0.165,0.182,0.276,0.179,0.332,0.264,0.231,0.169,0.168,0.139,0.143,0.121,0.116,0.112,0.105,0.101,0.297,0.261,0.222,0.183,0.152,0.144,0.127,0.12,0.119,0.117,0.104,0.106,0.101,0.289,0.24,0.201,0.163,0.15,0.136,0.128,0.121,0.112,0.112,0.108,0.116,0.299,0.27,0.215,0.182,0.156,0.145,0.129,0.121,0.12,0.118,0.105,0.106,0.114]
  },
  "p5-scene-music": {
    file: "sound/p5-scene-music.wav",
    name: "Scene mix, without music",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-04",
    alt: "Scene mix, without music",
    duration: 6,
    peakRate: 25,
    peaks: [0.501,0.407,0.352,0.216,0.225,0.283,0.234,0.188,0.061,0.216,0.137,0.03,0.236,0.353,0.103,0.268,0.101,0.036,0.2,0.336,0.307,0.112,0.053,0.41,0.423,0.168,0.164,0.202,0.03,0.123,0.065,0.19,0.23,0.315,0.316,0.092,0.285,0.192,0.173,0.091,0.298,0.098,0.036,0.024,0.03,0.021,0.025,0.023,0.277,0.48,0.44,0.276,0.369,0.413,0.321,0.29,0.14,0.136,0.17,0.036,0.083,0.221,0.31,0.253,0.187,0.179,0.125,0.117,0.136,0.191,0.275,0.294,0.201,0.043,0.109,0.114,0.053,0.259,0.273,0.149,0.11,0.07,0.023,0.047,0.221,0.353,0.289,0.248,0.238,0.069,0.154,0.173,0.172,0.195,0.247,0.23,0.12,0.187,0.185,0.118,0.147,0.111,0.109,0.038,0.066,0.035,0.053,0.035,0.032,0.028,0.302,0.094,0.038,0.028,0.026,0.019,0.019,0.023,0.02,0.019,0.018,0.02,0.024,0.02,0.019,0.024,0.021,0.02,0.023,0.026,0.02,0.022,0.02,0.016,0.02,0.021,0.022,0.021,0.022,0.02,0.02,0.022,0.018,0.022,0.021,0.026,0.022,0.02,0.022,0.028]
  },
  "p9-mix-mask": {
    file: "sound/p9-mix-mask.wav",
    name: "Music masking the narrator",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-04",
    alt: "Music masking the narrator",
    duration: 6,
    peakRate: 25,
    peaks: [0.659,0.509,0.406,0.353,0.299,0.309,0.267,0.209,0.207,0.225,0.206,0.188,0.584,0.571,0.429,0.371,0.319,0.277,0.244,0.244,0.242,0.214,0.198,0.214,0.266,0.599,0.488,0.406,0.325,0.288,0.269,0.261,0.249,0.252,0.243,0.203,0.232,0.6,0.527,0.422,0.359,0.306,0.273,0.244,0.227,0.213,0.202,0.196,0.191,0.286,0.601,0.451,0.43,0.405,0.328,0.297,0.243,0.242,0.227,0.199,0.195,0.194,0.61,0.525,0.449,0.39,0.315,0.293,0.256,0.248,0.26,0.238,0.229,0.19,0.198,0.59,0.464,0.394,0.364,0.295,0.269,0.239,0.22,0.208,0.234,0.247,0.232,0.618,0.546,0.429,0.358,0.312,0.278,0.282,0.276,0.225,0.212,0.205,0.228,0.192,0.584,0.464,0.392,0.326,0.288,0.259,0.234,0.22,0.207,0.199,0.193,0.188,0.584,0.51,0.425,0.36,0.306,0.273,0.244,0.227,0.213,0.202,0.196,0.19,0.186,0.584,0.464,0.392,0.326,0.288,0.259,0.234,0.22,0.207,0.199,0.193,0.188,0.584,0.51,0.425,0.36,0.306,0.273,0.244,0.227,0.213,0.202,0.196,0.19,0.186]
  },
  "p9-mix-clear": {
    file: "sound/p9-mix-clear.wav",
    name: "Narrator above the music",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-04",
    alt: "Narrator above the music",
    duration: 6,
    peakRate: 25,
    peaks: [0.651,0.461,0.352,0.264,0.21,0.333,0.238,0.211,0.064,0.257,0.146,0.033,0.204,0.402,0.122,0.265,0.14,0.056,0.19,0.364,0.329,0.13,0.069,0.442,0.452,0.239,0.206,0.255,0.049,0.151,0.084,0.223,0.239,0.376,0.372,0.111,0.308,0.276,0.199,0.128,0.054,0.041,0.037,0.033,0.031,0.029,0.027,0.026,0.303,0.538,0.46,0.24,0.335,0.488,0.349,0.314,0.154,0.184,0.169,0.033,0.103,0.244,0.403,0.286,0.238,0.235,0.126,0.138,0.121,0.218,0.321,0.308,0.234,0.041,0.134,0.166,0.062,0.268,0.312,0.175,0.15,0.091,0.03,0.049,0.261,0.402,0.312,0.341,0.302,0.101,0.193,0.201,0.191,0.244,0.276,0.255,0.108,0.19,0.221,0.143,0.079,0.063,0.053,0.044,0.039,0.035,0.032,0.03,0.028,0.027,0.026,0.025,0.079,0.069,0.057,0.049,0.041,0.037,0.033,0.031,0.029,0.027,0.026,0.026,0.025,0.079,0.063,0.053,0.044,0.039,0.035,0.032,0.03,0.028,0.027,0.026,0.025,0.079,0.069,0.057,0.049,0.041,0.037,0.033,0.031,0.029,0.027,0.026,0.026,0.025]
  },
  "p9-pop": {
    file: "sound/p9-pop.wav",
    name: "Tone with abrupt edges",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-04",
    alt: "Tone with abrupt edges",
    duration: 6,
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-fade": {
    file: "sound/p9-fade.wav",
    name: "Tone with softened edges",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-04",
    alt: "Tone with softened edges",
    duration: 6,
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0.011,0.059,0.107,0.154,0.203,0.251,0.298,0.348,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.321,0.274,0.227,0.18,0.13,0.083,0.036,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p9-four-cuts": {
    file: "sound/p9-four-cuts.wav",
    name: "Four cuts of the same line",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-01",
    alt: "Four cuts of the same line",
    duration: 8,
    peakRate: 25,
    peaks: [0.36,0.251,0.231,0.146,0.148,0.191,0.145,0.126,0.038,0.149,0.098,0.007,0.155,0.234,0.07,0.172,0.068,0.02,0.135,0.231,0.216,0.075,0.028,0.284,0.289,0.119,0.108,0.136,0.013,0.09,0.044,0.127,0.152,0.222,0.218,0.061,0.2,0.133,0.111,0.061,0.012,0.001,0,0,0,0,0,0,0.183,0.332,0.36,0.251,0.231,0.146,0.148,0.191,0.145,0.126,0.038,0.149,0.098,0.007,0.155,0.234,0.07,0.172,0.068,0.02,0.135,0.231,0.216,0.075,0.028,0.284,0.289,0.119,0.108,0.136,0.013,0.09,0.044,0.127,0.152,0.222,0.218,0.061,0.2,0.133,0.111,0.061,0.012,0.001,0,0,0,0,0,0,0.183,0.332,0.9,0.628,0.577,0.366,0.37,0.477,0.362,0.315,0.095,0.373,0.245,0.016,0.387,0.584,0.174,0.43,0.169,0.05,0.338,0.578,0.54,0.187,0.07,0.711,0.722,0.297,0.27,0.341,0.033,0.226,0.109,0.317,0.38,0.555,0.545,0.153,0.5,0.333,0.278,0.153,0.029,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.458,0.829,0.36,0.251,0.231,0.146,0.148,0.191,0.145,0.126,0.038,0.149,0.098,0.007,0.155,0.234,0.07,0.172,0.068,0.02,0.135,0.231,0.216,0.075,0.028,0.284,0.289,0.119,0.108,0.136,0.013,0.09,0.044,0.127,0.152,0.222,0.218,0.061,0.2,0.133,0.111,0.061,0.012,0.001,0,0,0,0,0,0,0.183,0.332]
  },
  "p9-four-problems": {
    file: "sound/p9-four-problems.wav",
    name: "Distortion, buried words, abrupt tone, level jump",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A9-04",
    alt: "Distortion, buried words, abrupt tone, level jump",
    duration: 9,
    peakRate: 25,
    peaks: [0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.528,0.99,0.99,0.09,0.99,0.99,0.97,0.99,0.941,0.276,0.99,0.99,0.99,0.99,0.39,0.99,0.99,0.99,0.99,0.99,0.185,0.99,0.605,0.99,0.99,0.99,0.99,0.848,0.99,0.99,0.99,0.85,0.162,0.008,0.003,0.004,0.004,0.004,0.004,0.004,0.99,0.99,0.596,0.46,0.367,0.318,0.27,0.279,0.241,0.189,0.186,0.204,0.185,0.17,0.525,0.515,0.386,0.334,0.288,0.25,0.219,0.221,0.219,0.193,0.179,0.194,0.241,0.539,0.44,0.366,0.292,0.26,0.242,0.236,0.224,0.229,0.22,0.183,0.21,0.541,0.474,0.38,0.323,0.275,0.246,0.219,0.204,0.192,0.182,0.176,0.172,0.26,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.19,0.133,0.122,0.077,0.078,0.101,0.076,0.067,0.02,0.079,0.052,0.003,0.082,0.123,0.037,0.091,0.036,0.01,0.071,0.122,0.114,0.039,0.015,0.15,0.152,0.063,0.057,0.072,0.007,0.048,0.023,0.067,0.08,0.117,0.115,0.032,0.106,0.07,0.059,0.032,0.006,0,0,0,0,0,0,0,0.097,0.175,0.82,0.572,0.526,0.333,0.337,0.435,0.33,0.287,0.087,0.34,0.223,0.015,0.352,0.532,0.159,0.392,0.154,0.045,0.308,0.526,0.492,0.17,0.064,0.648,0.658,0.27,0.246,0.311,0.03,0.206,0.099,0.289,0.346,0.506,0.497,0.139,0.456,0.304,0.254,0.139,0.027,0.001,0,0.001,0.001,0.001,0.001,0.001,0.417,0.756]
  },
  "p4-warm": {
    file: "lighting/p4-warm.mp4",
    type: "video",
    name: "Interview warm color study",
    alt: "Interview warm color study",
    source: "generated",
    status: "standin",
    w: 640,
    h: 360,
    duration: 4,
    shot: "C4-02"
  },
  "p4-cool": {
    file: "lighting/p4-cool.mp4",
    type: "video",
    name: "Interview cool color study",
    alt: "Interview cool color study",
    source: "generated",
    status: "standin",
    w: 640,
    h: 360,
    duration: 4,
    shot: "C4-02"
  },
  "p4-match": {
    file: "lighting/p4-match.mp4",
    type: "video",
    name: "Interview match color study",
    alt: "Interview match color study",
    source: "generated",
    status: "standin",
    w: 640,
    h: 360,
    duration: 4,
    shot: "P4-06"
  },
  "p4-mismatch": {
    file: "lighting/p4-mismatch.mp4",
    type: "video",
    name: "Interview mismatch color study",
    alt: "Interview mismatch color study",
    source: "generated",
    status: "standin",
    w: 640,
    h: 360,
    duration: 4,
    shot: "P4-06"
  },
  "study-cutout": {
    file: "lighting/study-cutout.mp4",
    type: "video",
    name: "Illustrated cutout demonstration",
    alt: "Illustrated cutout demonstration",
    source: "generated",
    status: "standin",
    w: 640,
    h: 360,
    duration: 4,
    shot: "P4-03H"
  },
  "p9-score-pulse": {
    file: "sound/p9-score-pulse.wav",
    type: "audio",
    duration: 4,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original synthesized score made for this textbook exercise.",
    shot: "A9-02",
    alt: "pulse original score",
    peaks: [0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025]
  },
  "p9-score-gentle": {
    file: "sound/p9-score-gentle.wav",
    type: "audio",
    duration: 4,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original synthesized score made for this textbook exercise.",
    shot: "A9-02",
    alt: "gentle original score",
    peaks: [0.296,0.265,0.229,0.196,0.17,0.146,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.228,0.197,0.169,0.145,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.295,0.267,0.228,0.197,0.17,0.146,0.126,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.228,0.197,0.169,0.145,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.229,0.196,0.17,0.146,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018]
  },
  "p9-score-sparse": {
    file: "sound/p9-score-sparse.wav",
    type: "audio",
    duration: 4,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original synthesized score made for this textbook exercise.",
    shot: "A9-02",
    alt: "sparse original score",
    peaks: [0.302,0.286,0.263,0.244,0.224,0.208,0.191,0.177,0.162,0.151,0.138,0.128,0.118,0.109,0.101,0.093,0.086,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045,0.042,0.039,0.036,0.033,0.03,0.028,0.026,0.024,0.022,0.02,0.019,0.017,0.302,0.297,0.273,0.253,0.234,0.215,0.198,0.184,0.17,0.156,0.144,0.134,0.123,0.113,0.105,0.097,0.089,0.082,0.076,0.07,0.065,0.06,0.056,0.051,0.047,0.043,0.04,0.037,0.034,0.032,0.029,0.027,0.025,0.023,0.021,0.02,0.018,0.017,0.302,0.286,0.263,0.244,0.224,0.208,0.191,0.177,0.162,0.151,0.138,0.128,0.118,0.109,0.101,0.093,0.086,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045]
  },
  "p9-score-film": {
    file: "lighting/p9-score-film.mp4",
    type: "video",
    duration: 12,
    w: 640,
    h: 360,
    audio: true,
    peakRate: 25,
    source: "generated",
    status: "standin",
    license: "Original synthesized score, paired with the textbook book-close clip.",
    shot: "A9-02",
    alt: "The same book shot with energetic, gentle and sparse music.",
    peaks: [0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.267,0.187,0.118,0.072,0.045,0.028,0.266,0.214,0.133,0.081,0.051,0.032,0.264,0.242,0.15,0.093,0.057,0.035,0.226,0.266,0.169,0.105,0.064,0.04,0.025,0.296,0.265,0.229,0.196,0.17,0.146,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.228,0.197,0.169,0.145,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.295,0.267,0.228,0.197,0.17,0.146,0.126,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.228,0.197,0.169,0.145,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.296,0.265,0.229,0.196,0.17,0.146,0.125,0.108,0.093,0.08,0.069,0.059,0.051,0.044,0.038,0.033,0.028,0.024,0.021,0.018,0.302,0.286,0.263,0.244,0.224,0.208,0.191,0.177,0.162,0.151,0.138,0.128,0.118,0.109,0.101,0.093,0.086,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045,0.042,0.039,0.036,0.033,0.03,0.028,0.026,0.024,0.022,0.02,0.019,0.017,0.302,0.297,0.273,0.253,0.234,0.215,0.198,0.184,0.17,0.156,0.144,0.134,0.123,0.113,0.105,0.097,0.089,0.082,0.076,0.07,0.065,0.06,0.056,0.051,0.047,0.043,0.04,0.037,0.034,0.032,0.029,0.027,0.025,0.023,0.021,0.02,0.018,0.017,0.302,0.286,0.263,0.244,0.224,0.208,0.191,0.177,0.162,0.151,0.138,0.128,0.118,0.109,0.101,0.093,0.086,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045]
  },
  "p4-zebra-0": {
    file: "lighting/zebra-0.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop -3"
  },
  "p4-zebra-1": {
    file: "lighting/zebra-1.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop -2"
  },
  "p4-zebra-2": {
    file: "lighting/zebra-2.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop -1"
  },
  "p4-zebra-3": {
    file: "lighting/zebra-3.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop 0"
  },
  "p4-zebra-4": {
    file: "lighting/zebra-4.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop 1"
  },
  "p4-zebra-5": {
    file: "lighting/zebra-5.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop 2"
  },
  "p4-zebra-6": {
    file: "lighting/zebra-6.png",
    type: "photo",
    w: 640,
    h: 360,
    source: "generated",
    status: "standin",
    shot: "P4-01",
    alt: "Simulated zebra warning for exposure stop 3"
  },
  "p5-distance-lav-close": {
    file: "sound/p5-distance-lav-close.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "lav at close distance",
    alt: "Illustrative lav simulation at close distance",
    peakRate: 25,
    peaks: [0.646,0.45,0.413,0.265,0.268,0.341,0.263,0.229,0.06,0.203,0.133,0.019,0.286,0.428,0.124,0.322,0.121,0.04,0.246,0.418,0.381,0.137,0.059,0.512,0.521,0.21,0.199,0.249,0.031,0.132,0.064,0.233,0.277,0.396,0.391,0.112,0.355,0.239,0.21,0.112,0.029,0.016,0.016,0.02,0.023,0.017,0.02,0.018,0.334,0.578,0.543,0.288,0.408,0.515,0.372,0.352,0.118,0.122,0.14,0.023,0.099,0.274,0.372,0.308,0.225,0.218,0.109,0.105,0.12,0.233,0.341,0.361,0.249,0.04,0.099,0.103,0.058,0.324,0.341,0.151,0.099,0.068,0.018,0.048,0.273,0.436,0.353,0.305,0.283,0.084,0.13,0.205,0.204,0.231,0.303,0.284,0.114,0.223,0.221,0.145,0.018,0.019,0.014,0.02,0.02,0.02,0.022,0.016,0.016,0.018,0.02,0.017,0.016,0.016,0.019,0.013,0.014,0.018,0.014,0.015,0.014,0.015,0.019,0.015,0.015,0.019,0.016,0.015,0.018,0.02,0.016,0.017,0.015,0.013,0.016,0.016,0.017,0.017,0.017,0.015,0.016,0.017,0.014,0.017,0.017,0.021,0.017,0.016,0.017,0.021]
  },
  "p5-distance-lav-middle": {
    file: "sound/p5-distance-lav-middle.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "lav at middle distance",
    alt: "Illustrative lav simulation at middle distance",
    peakRate: 25,
    peaks: [0.366,0.257,0.236,0.152,0.153,0.196,0.204,0.196,0.089,0.153,0.086,0.071,0.186,0.291,0.073,0.212,0.078,0.027,0.141,0.229,0.208,0.082,0.037,0.292,0.299,0.168,0.145,0.169,0.022,0.123,0.114,0.153,0.155,0.254,0.222,0.07,0.199,0.142,0.145,0.109,0.079,0.03,0.079,0.058,0.049,0.028,0.021,0.018,0.194,0.329,0.309,0.169,0.234,0.294,0.213,0.259,0.132,0.11,0.121,0.117,0.09,0.17,0.222,0.183,0.143,0.128,0.062,0.085,0.088,0.105,0.153,0.187,0.147,0.032,0.059,0.06,0.072,0.216,0.219,0.085,0.068,0.049,0.025,0.077,0.19,0.243,0.215,0.177,0.165,0.049,0.102,0.187,0.156,0.18,0.183,0.152,0.074,0.133,0.146,0.085,0.066,0.056,0.03,0.052,0.048,0.034,0.022,0.016,0.016,0.018,0.02,0.017,0.016,0.016,0.019,0.013,0.014,0.018,0.014,0.015,0.014,0.015,0.019,0.015,0.015,0.019,0.016,0.015,0.018,0.02,0.016,0.017,0.015,0.013,0.016,0.016,0.017,0.017,0.017,0.015,0.016,0.017,0.014,0.017,0.017,0.021,0.017,0.016,0.017,0.021]
  },
  "p5-distance-lav-far": {
    file: "sound/p5-distance-lav-far.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "lav at far distance",
    alt: "Illustrative lav simulation at far distance",
    peakRate: 25,
    peaks: [0.208,0.161,0.156,0.11,0.096,0.122,0.197,0.177,0.117,0.113,0.097,0.111,0.136,0.218,0.076,0.172,0.072,0.054,0.111,0.168,0.131,0.095,0.069,0.165,0.181,0.147,0.139,0.131,0.046,0.151,0.154,0.128,0.118,0.184,0.138,0.061,0.128,0.104,0.127,0.137,0.11,0.062,0.115,0.088,0.078,0.059,0.061,0.054,0.144,0.194,0.182,0.124,0.143,0.173,0.142,0.232,0.156,0.13,0.101,0.168,0.122,0.141,0.144,0.129,0.111,0.101,0.06,0.1,0.114,0.089,0.113,0.111,0.101,0.067,0.058,0.077,0.104,0.163,0.157,0.064,0.054,0.06,0.058,0.098,0.181,0.163,0.154,0.129,0.118,0.046,0.093,0.199,0.147,0.154,0.127,0.084,0.065,0.108,0.121,0.098,0.101,0.097,0.051,0.083,0.077,0.062,0.066,0.048,0.047,0.053,0.059,0.051,0.047,0.047,0.058,0.04,0.043,0.053,0.043,0.044,0.041,0.045,0.056,0.046,0.045,0.057,0.048,0.046,0.054,0.06,0.048,0.052,0.046,0.039,0.047,0.049,0.052,0.05,0.052,0.046,0.047,0.052,0.042,0.051,0.05,0.063,0.052,0.048,0.052,0.063]
  },
  "p5-distance-shotgun-close": {
    file: "sound/p5-distance-shotgun-close.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "shotgun at close distance",
    alt: "Illustrative shotgun simulation at close distance",
    peakRate: 25,
    peaks: [0.648,0.455,0.415,0.266,0.268,0.347,0.264,0.229,0.071,0.269,0.173,0.013,0.284,0.427,0.125,0.318,0.118,0.038,0.246,0.418,0.388,0.136,0.056,0.513,0.524,0.213,0.198,0.249,0.027,0.159,0.079,0.232,0.274,0.399,0.389,0.111,0.36,0.24,0.206,0.111,0.022,0.009,0.008,0.011,0.012,0.009,0.01,0.01,0.336,0.599,0.55,0.283,0.415,0.516,0.371,0.353,0.177,0.176,0.183,0.02,0.098,0.274,0.382,0.315,0.226,0.215,0.155,0.138,0.161,0.236,0.346,0.361,0.251,0.033,0.133,0.146,0.052,0.325,0.341,0.189,0.141,0.08,0.01,0.048,0.27,0.439,0.356,0.303,0.288,0.083,0.183,0.205,0.206,0.24,0.299,0.285,0.143,0.225,0.224,0.144,0.01,0.01,0.007,0.011,0.011,0.01,0.012,0.009,0.008,0.009,0.01,0.009,0.008,0.009,0.01,0.007,0.008,0.009,0.008,0.008,0.007,0.008,0.01,0.009,0.008,0.01,0.009,0.008,0.01,0.011,0.009,0.009,0.008,0.007,0.008,0.009,0.009,0.009,0.009,0.008,0.008,0.009,0.008,0.009,0.009,0.011,0.009,0.009,0.009,0.012]
  },
  "p5-distance-shotgun-middle": {
    file: "sound/p5-distance-shotgun-middle.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "shotgun at middle distance",
    alt: "Illustrative shotgun simulation at middle distance",
    peakRate: 25,
    peaks: [0.368,0.26,0.236,0.152,0.153,0.198,0.153,0.164,0.054,0.164,0.104,0.038,0.173,0.268,0.071,0.199,0.073,0.023,0.14,0.233,0.216,0.079,0.028,0.292,0.299,0.143,0.129,0.156,0.017,0.094,0.066,0.143,0.153,0.237,0.221,0.069,0.203,0.137,0.131,0.079,0.044,0.016,0.042,0.031,0.026,0.015,0.011,0.01,0.193,0.341,0.313,0.164,0.237,0.294,0.21,0.225,0.1,0.109,0.122,0.062,0.073,0.156,0.22,0.178,0.14,0.124,0.087,0.086,0.091,0.114,0.173,0.197,0.143,0.028,0.077,0.083,0.041,0.196,0.204,0.108,0.085,0.053,0.014,0.045,0.161,0.245,0.208,0.174,0.166,0.048,0.117,0.143,0.133,0.159,0.166,0.157,0.087,0.131,0.135,0.066,0.036,0.03,0.02,0.028,0.026,0.018,0.012,0.009,0.008,0.009,0.01,0.009,0.008,0.009,0.01,0.007,0.008,0.009,0.008,0.008,0.007,0.008,0.01,0.009,0.008,0.01,0.009,0.008,0.01,0.011,0.009,0.009,0.008,0.007,0.008,0.009,0.009,0.009,0.009,0.008,0.008,0.009,0.008,0.009,0.009,0.011,0.009,0.009,0.009,0.012]
  },
  "p5-distance-shotgun-far": {
    file: "sound/p5-distance-shotgun-far.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "A5-01",
    duration: 6,
    name: "shotgun at far distance",
    alt: "Illustrative shotgun simulation at far distance",
    peakRate: 25,
    peaks: [0.206,0.155,0.144,0.095,0.091,0.118,0.125,0.128,0.063,0.107,0.071,0.059,0.115,0.181,0.053,0.141,0.056,0.032,0.087,0.131,0.12,0.051,0.036,0.166,0.176,0.105,0.092,0.105,0.026,0.091,0.082,0.098,0.103,0.155,0.131,0.047,0.113,0.087,0.095,0.076,0.058,0.033,0.061,0.047,0.042,0.032,0.032,0.029,0.124,0.194,0.178,0.109,0.14,0.169,0.131,0.16,0.09,0.093,0.085,0.089,0.071,0.11,0.135,0.115,0.094,0.082,0.052,0.061,0.075,0.07,0.092,0.112,0.09,0.038,0.051,0.047,0.055,0.13,0.129,0.066,0.058,0.049,0.032,0.053,0.129,0.155,0.137,0.11,0.106,0.032,0.077,0.13,0.103,0.11,0.105,0.088,0.061,0.089,0.092,0.061,0.053,0.051,0.033,0.045,0.041,0.033,0.035,0.026,0.025,0.028,0.031,0.027,0.025,0.026,0.031,0.021,0.024,0.028,0.024,0.024,0.022,0.025,0.03,0.026,0.024,0.03,0.026,0.025,0.029,0.033,0.026,0.028,0.025,0.021,0.025,0.027,0.028,0.027,0.028,0.025,0.025,0.027,0.023,0.028,0.026,0.033,0.027,0.026,0.027,0.035]
  },
  "p7-pretake-check": {
    topic: "check-picture-and-sound",
    status: "standin",
    shot: "PART7 C1",
    type: "video",
    file: "planning/part7/pre-take.mp4",
    alt: "Simulated pre-take check with a soft image, corrected face exposure and a monitored noisy and clean test line.",
    need: "Complete 30-second pre-take check with eye focus and headphone playback.",
    source: "generated",
    duration: 30,
    w: 640,
    h: 360,
    fps: 12,
    audio: true,
    replaceWith: "Complete 30-second pre-take check with eye focus and headphone playback."
  },
  "p7-coverage": filmed('coverage', 'The Note · coverage reel', 966,
    'Separate takes show the same action in the wide master, medium shot and book detail.',
    { topic: 'record-coverage-and-takes', shot: 'PART7 C2', events: { medium: 464 / 24, detail: 31.5 } }),
  "p7-cue-dry": {
    file: "planning/part7/cue-dry.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "PART7 A1",
    duration: 6,
    alt: "Paper drop alone",
    license: "Original synthesized paper and music samples from the textbook.",
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.237,0.255,0.166,0.065,0.108,0.053,0.062,0.04,0.046,0.025,0.02,0.021,0.007,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p7-cue-early": {
    file: "planning/part7/cue-early.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "PART7 A1",
    duration: 6,
    alt: "Music starts with the paper drop",
    license: "Original synthesized paper and music samples from the textbook.",
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.305,0.248,0.307,0.228,0.234,0.171,0.172,0.156,0.145,0.123,0.113,0.102,0.088,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045,0.041,0.038,0.035,0.033,0.03,0.028,0.026,0.024,0.022,0.02,0.019,0.017,0.016,0.015,0.014,0.012,0.217,0.214,0.197,0.183,0.168,0.155,0.143,0.133,0.122,0.113,0.104,0.096,0.089,0.082,0.075,0.07,0.064,0.059,0.055,0.051,0.047,0.043,0.04,0.037,0.034,0.031,0.029,0.027,0.025,0.023,0.021,0.019,0.018,0.016,0.015,0.014,0.013,0.012,0.217,0.206,0.189,0.175,0.161,0.149,0.137,0.127,0.117,0.108,0.1,0.092,0.085,0.079,0.073,0.067,0.062,0.054,0.044,0.035,0.027,0.019,0.014,0.008,0.004,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p7-cue-late": {
    file: "planning/part7/cue-late.wav",
    type: "audio",
    source: "generated",
    status: "standin",
    shot: "PART7 A1",
    duration: 6,
    alt: "Music waits for the words",
    license: "Original synthesized paper and music samples from the textbook.",
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.237,0.255,0.166,0.065,0.108,0.053,0.062,0.04,0.046,0.025,0.02,0.021,0.007,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.081,0.15,0.182,0.175,0.161,0.149,0.137,0.127,0.117,0.108,0.1,0.092,0.085,0.079,0.073,0.067,0.062,0.057,0.053,0.049,0.045,0.041,0.038,0.035,0.033,0.03,0.028,0.026,0.024,0.022,0.02,0.019,0.017,0.016,0.015,0.014,0.012,0.217,0.214,0.197,0.183,0.168,0.155,0.143,0.133,0.122,0.113,0.104,0.096,0.089,0.082,0.075,0.07,0.064,0.059,0.055,0.051,0.047,0.043,0.04,0.037,0.034,0.031,0.029,0.027,0.025,0.023,0.02,0.016,0.013,0.01,0.007,0.005,0.003,0.001]
  },
  /* Continuous takes for editing practice. Markers describe the action and leave the source intact. */
  'p8-note-exterior': filmed('practice/s01-exterior-take', 'Exterior · school entrance', 474,
    'Beginning with the empty entrance, the Reader climbs the stairs, opens the door and goes inside.',
    { shot: 'S01', poster: noteFolder + 'exterior.jpg' }),
  'p8-note-hall': { ...hall, shot: 'E1' },
  'p8-note-wide': filmed('practice/s04-classroom-master-take', master.name, 852,
    'A continuous classroom take from the closed door and window pass through the Reader leaving with the backpack.',
    { shot: 'E2', poster: master.poster,
      events: { windowPass: 1.875, door: 3.375, enter: 4.083, chairStart: 10.25, sitStart: 12.042, sitEnd: 12.833,
        bookStart: 12.958, bookEnd: 15.417, lookStart: 20.417, lookUp: 20.833, leave: 26.333,
        exit: 32.25, trimIn: 1.25, trimOut: 16.25 } }),
  'p8-note-medium': filmed('practice/s05-table-medium-take', medium.name, 492,
    'The Reader enters, pulls out the chair, sits, opens the book, reads the note, looks around and leaves frame.',
    { shot: 'E3', poster: medium.poster,
      events: { enter: 1.917, chairStart: 2.5, sitStart: 4.208, sitEnd: 4.917, bookStart: 5,
        bookEnd: 6.417, lookStart: 10.75, lookUp: 11.125, trimIn: 4, trimOut: 8.75 } }),
  'p8-note-detail': filmed('practice/s06-book-detail-take', book.name, 370,
    'The closed book rests on the table. The Reader opens it, turns a page, drops the note, sets down the book and picks up the note.',
    { shot: 'E4', poster: book.poster,
      events: { bookStart: 3.083, bookEnd: 4.875, noteDrop: 6.083, bookDown: 8.25, noteLift: 8.75 } }),
  'p8-note-reaction': filmed('practice/s07-reaction-take', face.name, 235,
    'The Reader looks down, glances up toward the clock, looks around and stands out of frame.',
    { shot: 'E8', poster: face.poster, events: { lookStart: 4.375, lookUp: 4.708 } }),
  'p8-pickup': filmed('practice/s08-note-insert-take', 'Note · insert', 168,
    'The Reader picks up the folded note, unfolds it to reveal “It’s TIME!” and lowers it.',
    { shot: 'S08', poster: noteFolder + 'note-insert.jpg' }),
  "p8-sync-clap": {
    file: "editing/sync-clap.mp4",
    name: "Clap · sound and picture",
    shot: "E5",
    events: {
      clap: 2
    },
    duration: 6,
    alt: "An illustrated pair of hands clap at the two-second mark, with a synchronized click.",
    type: "video",
    fps: 24,
    w: 1280,
    h: 720,
    audio: true,
    source: "generated",
    status: "standin",
    replaceWith: "Part 8 shot E5.",
    poster: "editing/sync-clap.jpg",
    peakRate: 25,
    peaks: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.687,0.123,0.021,0.004,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  "p8-cough": {
    file: "editing/remove-interruption.mp4",
    name: "Book take · simulated interruption",
    shot: "E7",
    events: {
      removeStart: 2.5,
      removeEnd: 3.5
    },
    duration: 8,
    alt: "A drawn take with two parts and a simulated interruption between 2.5 and 3.5 seconds.",
    type: "video",
    fps: 24,
    w: 1280,
    h: 720,
    audio: true,
    source: "generated",
    status: "standin",
    replaceWith: "Part 8 shot E7.",
    poster: "editing/remove-interruption.jpg",
    peakRate: 25,
    peaks: [0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0,0,0,0,0,0,0,0.626,0.513,0.258,0.124,0.06,0.03,0.015,0,0,0,0,0,0,0,0,0,0,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0,0,0,0.001,0.003,0.006,0.011,0.018,0.025,0.033,0.041,0.046,0.05,0.05,0.05,0.046,0.041,0.033,0.025,0.018,0.011,0.006,0.003,0.001,0,0]
  },
  "p8-interview": {
    file: "photos/interview-b.jpg",
    type: "photo",
    w: 2400,
    h: 1350,
    landmarks: {
      headTop: [
        1258,
        509
      ],
      eyes: [
        1225,
        602
      ],
      chin: [
        1235,
        690
      ],
      chest: 825,
      gaze: "left"
    },
    alt: "A seated adult in a studio lounge, looking toward screen left.",
    source: "generated",
    status: "standin",
    name: "Interview · still frame",
    events: {},
    shot: "E6",
    replaceWith: "Part 8 shot E6.",
    caption: "Generated still interview reference."
  },
  "p8-interview-audio": {
    file: "editing/note-narration.m4a",
    name: "Interview · practice narration",
    type: "audio",
    status: "standin",
    source: "generated",
    alt: "Synthetic lesson narration about the book and the hallway.",
    shot: "E6",
    transcript: "I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.",
    peakRate: 25,
    duration: 7.214603174603175,
    peaks: [0.637,0.432,0.407,0.251,0.252,0.325,0.248,0.215,0.078,0.273,0.195,0.015,0.264,0.399,0.119,0.301,0.115,0.034,0.23,0.405,0.372,0.127,0.05,0.494,0.5,0.202,0.185,0.232,0.023,0.177,0.089,0.216,0.26,0.386,0.372,0.105,0.345,0.229,0.195,0.106,0.02,0.001,0,0,0,0,0.001,0,0.313,0.58,0.522,0.262,0.39,0.496,0.351,0.335,0.173,0.285,0.238,0.015,0.093,0.257,0.362,0.302,0.212,0.203,0.2,0.175,0.185,0.225,0.329,0.349,0.236,0.04,0.161,0.169,0.06,0.308,0.322,0.204,0.187,0.143,0.001,0.041,0.252,0.42,0.347,0.298,0.271,0.078,0.206,0.189,0.197,0.226,0.29,0.273,0.133,0.212,0.207,0.134,0.104,0.151,0.1,0.02,0.029,0.488,0.487,0.356,0.361,0.364,0.249,0.116,0.091,0.064,0.098,0.071,0.01,0,0,0,0,0,0,0,0.086,0.475,0.522,0.359,0.619,0.67,0.596,0.508,0.101,0.001,0.225,0.169,0.679,0.718,0.469,0.335,0.162,0.11,0.321,0.314,0.21,0.179,0.32,0.243,0.092,0.173,0.443,0.546,0.301,0.256,0.536,0.507,0.625,0.587,0.242,0.042,0.015,0.029,0.24,0.248,0.276,0.153,0.47,0.311,0.121,0.425,0.447,0.423,0.257,0.271,0.43,0.23,0.177,0.152,0.118,0.034,0.001]
  },
  "p10-kuleshov-face": filmed('neutral-reaction', 'Neutral reaction', 83,
    'The Reader holds a neutral expression while looking at the camera.',
    { audio: false, poster: noteFolder + 'neutral-reaction.jpg' }),
  "p10-performance-a": {
    file: "post/p10-performance-a.mp4",
    type: "video",
    duration: 6,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-08",
    alt: "Gesture rehearsal, take A",
    name: "Gesture rehearsal, take A"
  },
  "p10-performance-b": {
    file: "post/p10-performance-b.mp4",
    type: "video",
    duration: 6,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-09",
    alt: "Gesture rehearsal, take B",
    name: "Gesture rehearsal, take B"
  },
  "p10-soup": {
    file: "learning-stills/p10-lunch-soup.mp4", poster: "learning-stills/p10-lunch-soup.jpg",
    type: "video", w: 1280, h: 720, fps: 24, duration: 3, audio: false,
    source: "generated", status: "draft", alt: "Soup bowl held as a still frame."
  },
  "p10-cake": {
    file: "learning-stills/p10-birthday-cake.mp4", poster: "learning-stills/p10-birthday-cake.jpg",
    type: "video", w: 1280, h: 720, fps: 24, duration: 3, audio: false,
    source: "generated", status: "draft", alt: "Birthday cake held as a still frame."
  },
  "p10-paper": {
    file: "learning-stills/p10-marked-paper.mp4", poster: "learning-stills/p10-marked-paper.jpg",
    type: "video", w: 1280, h: 720, fps: 24, duration: 3, audio: false,
    source: "generated", status: "draft", alt: "Marked test paper held as a still frame."
  },
  "p10-montage-study": {
    file: "post/p10-montage-study.mp4",
    type: "video",
    duration: 8,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-11",
    alt: "Original montage study, independent of the historical film",
    name: "Original montage study, independent of the historical film"
  },
  "p10-four-transitions": {
    file: "post/p10-four-transitions.mp4",
    type: "video",
    duration: 12,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-07",
    alt: "Four illustrated transitions",
    name: "Four illustrated transitions"
  },
  "p10-music-images": {
    file: "post/p10-music-images.mp4",
    type: "video",
    duration: 9,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-08",
    alt: "Three ways to picture a lyric",
    name: "Three ways to picture a lyric"
  },
  "p10-rough-edit": {
    file: "post/p10-rough-edit.mp4",
    type: "video",
    duration: 40,
    audio: false,
    status: "standin",
    source: "generated",
    shot: "P10-07",
    alt: "Illustrated rough cut for critique",
    name: "Illustrated rough cut for critique"
  },
  "p10-pulse": {
    file: "post/p10-pulse.wav",
    type: "audio",
    duration: 6,
    status: "standin",
    source: "generated",
    alt: "Original six-second pulse, one accent per second.",
    name: "Rehearsal pulse · 60 BPM",
    license: "Original synthesized course practice track",
    shot: "P10-08",
    peakRate: 12,
    peaks: [0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0.106,0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0.222,0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0.316,0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0.222,0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0.106,0.406,0.055,0.007,0.001,0,0,0,0,0,0,0,0]
  },
  "p10-j-straight": {
    file: "post/p10-j-straight.mp4",
    type: "video",
    audio: true,
    duration: 7,
    status: "standin",
    source: "generated",
    shot: "P10-05",
    alt: "J-cut lesson, straight version with generated practice narration.",
    captions: "post/captions/p10-j-straight.vtt",
    captionCues: [
      {
        start: 4,
        end: 5.62,
        text: "I reach for the book on the table."
      },
      {
        start: 5.95,
        end: 7,
        text: "A loose crease makes…"
      }
    ],
    transcript: "I reach for the book on the table. A loose crease makes…"
  },
  "p10-j-split": {
    file: "post/p10-j-split.mp4",
    type: "video",
    audio: true,
    duration: 7,
    status: "standin",
    source: "generated",
    shot: "P10-05",
    alt: "J-cut lesson, split version with generated practice narration.",
    captions: "post/captions/p10-j-split.vtt",
    captionCues: [
      {
        start: 3,
        end: 4.62,
        text: "I reach for the book on the table."
      },
      {
        start: 4.95,
        end: 6,
        text: "A loose crease makes…"
      }
    ],
    transcript: "I reach for the book on the table. A loose crease makes…"
  },
  "p10-l-straight": {
    file: "post/p10-l-straight.mp4",
    type: "video",
    audio: true,
    duration: 7,
    status: "standin",
    source: "generated",
    shot: "P10-06",
    alt: "L-cut lesson, straight version with generated practice narration.",
    captions: "post/captions/p10-l-straight.vtt",
    captionCues: [
      {
        start: 0,
        end: 1.62,
        text: "I reach for the book on the table."
      },
      {
        start: 1.95,
        end: 3,
        text: "A loose crease makes…"
      }
    ],
    transcript: "I reach for the book on the table. A loose crease makes…"
  },
  "p10-l-split": {
    file: "post/p10-l-split.mp4",
    type: "video",
    audio: true,
    duration: 7,
    status: "standin",
    source: "generated",
    shot: "P10-06",
    alt: "L-cut lesson, split version with generated practice narration.",
    captions: "post/captions/p10-l-split.vtt",
    captionCues: [
      {
        start: 0,
        end: 1.62,
        text: "I reach for the book on the table."
      },
      {
        start: 1.95,
        end: 4.64,
        text: "A loose crease makes this page easy to find."
      }
    ],
    transcript: "I reach for the book on the table. A loose crease makes this page easy to find."
  },
};
})();
// Sound studies. Generated by specs/tools/build-sound-studies.py.
for (const [id, study] of Object.entries({"p5-layer-voice":{"file":"sound-studies/p5-layer-voice.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Spoken narration","alt":"Spoken narration","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.138,0.242,0.221,0.215,0.154,0.184,0.196,0.151,0.153,0.08,0.18,0.114,0.01,0.214,0.214,0.124,0.188,0.082,0.017,0.189,0.217,0.2,0.026,0.041,0.231,0.219,0.141,0.159,0.144,0.005,0.128,0.102,0.15,0.186,0.212,0.204,0.18,0.202,0.158,0.139,0.062,0.008,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.237,0.235,0.229,0.16,0.226,0.231,0.205,0.184,0.13,0.181,0.164,0.074,0.063,0.183,0.208,0.175,0.15,0.141,0.142,0.134,0.116,0.164,0.197,0.203,0.154,0.081,0.165,0.107,0.051,0.198,0.19,0.143,0.13,0.017,0.005,0.048,0.195,0.22,0.201,0.188,0.165,0.065,0.165,0.139,0.15,0.164,0.185,0.167,0.118,0.149,0.143,0.027,0.081,0.112,0.06,0.02,0.024,0.231,0.225,0.205,0.208,0.19,0.147,0.09,0.068,0.044,0.075,0.05,0.003,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.194,0.235,0.233,0.206,0.244,0.242,0.241,0.207,0.025,0.001,0.158,0.207,0.244,0.245,0.22,0.183,0.123,0.017,0.195,0.187,0.094,0.13,0.194,0.094,0.072,0.162,0.234,0.236,0.188,0.16,0.234,0.236,0.241,0.237,0.13,0.034,0.011,0.027,0.166,0.168,0.178,0.201,0.228,0.153,0.088,0.223,0.224,0.218,0.144,0.2,0.222,0.16,0.124,0.104,0.069,0.015,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-layer-paper":{"file":"sound-studies/p5-layer-paper.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Paper rustles near the opening and again around 3 seconds.","alt":"Paper rustles near the opening and again around 3 seconds.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.001,0.005,0.014,0.044,0.095,0.118,0.159,0.185,0.135,0.123,0.132,0.104,0.032,0.003,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.006,0.02,0.054,0.092,0.146,0.218,0.205,0.163,0.106,0.122,0.102,0.079,0.146,0.177,0.164,0.206,0.133,0.106,0.113,0.049,0.005,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-layer-effect":{"file":"sound-studies/p5-layer-effect.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"A bright bell rings just before 6 seconds.","alt":"A bright bell rings just before 6 seconds.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.281,0.3,0.273,0.255,0.233,0.211,0.191,0.178,0.165,0.149,0.133,0.125,0.117,0.107,0.095,0.089,0.082,0.075,0.067,0.061,0.057,0.052,0.047,0.043,0.04,0.036,0.034,0.03,0.028,0.026,0.023,0.021,0.02,0.018,0.017,0.015,0.014,0.013,0.012,0.011,0.01,0.009,0.008,0.007,0.007,0.006,0.006,0.005,0.005,0.004,0.004,0.004,0.003,0.003,0.003,0.003,0.002,0.002,0.002,0.002,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-layer-music":{"file":"sound-studies/p5-layer-music.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Electric keys, bass and drums play a repeating groove.","alt":"Electric keys, bass and drums play a repeating groove.","transcript":"","peakRate":25,"peaks":[0.455,0.364,0.416,0.388,0.383,0.331,0.369,0.29,0.357,0.374,0.331,0.321,0.274,0.279,0.255,0.425,0.384,0.255,0.173,0.132,0.112,0.115,0.072,0.372,0.393,0.356,0.344,0.33,0.296,0.275,0.28,0.427,0.35,0.314,0.234,0.209,0.178,0.154,0.227,0.4,0.406,0.406,0.351,0.363,0.331,0.258,0.43,0.453,0.376,0.324,0.283,0.256,0.224,0.221,0.173,0.221,0.156,0.118,0.077,0.066,0.05,0.028,0.442,0.455,0.431,0.397,0.367,0.351,0.322,0.277,0.346,0.336,0.336,0.32,0.277,0.264,0.246,0.246,0.406,0.309,0.197,0.151,0.132,0.106,0.123,0.223,0.384,0.372,0.366,0.326,0.304,0.298,0.276,0.434,0.42,0.357,0.27,0.237,0.207,0.172,0.152,0.411,0.416,0.403,0.38,0.348,0.328,0.285,0.27,0.433,0.408,0.388,0.347,0.294,0.263,0.242,0.206,0.246,0.185,0.151,0.101,0.071,0.065,0.035,0.023,0.455,0.453,0.387,0.376,0.352,0.307,0.311,0.28,0.343,0.365,0.352,0.3,0.312,0.242,0.226,0.408,0.36,0.273,0.171,0.13,0.109,0.115,0.076,0.388,0.396,0.371,0.349,0.318,0.294,0.279,0.252,0.399,0.346,0.283,0.215,0.189,0.174,0.156,0.242,0.427,0.399,0.431,0.362,0.324,0.327,0.288,0.43,0.422,0.347,0.324,0.285,0.266,0.234,0.246,0.218,0.274,0.171,0.134,0.096,0.082,0.07,0.044,0.457,0.406,0.423,0.389,0.361,0.354,0.326,0.306,0.345,0.385,0.359,0.34,0.318,0.274,0.242,0.238,0.404,0.294,0.217,0.152,0.126,0.094,0.116,0.25,0.393,0.385,0.366,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166,0.13,0.346,0.431,0.418,0.386,0.367,0.348,0.29,0.293,0.438,0.437,0.369,0.322,0.295,0.24,0.208,0.165,0.161,0.126,0.102,0.049,0.026,0.016,0.006,0.002]},"p5-layer-room":{"file":"sound-studies/p5-layer-room.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Quiet continuous room hum.","alt":"Quiet continuous room hum.","transcript":"","peakRate":25,"peaks":[0.017,0.026,0.027,0.03,0.03,0.035,0.029,0.03,0.03,0.03,0.032,0.031,0.033,0.034,0.032,0.031,0.036,0.036,0.033,0.03,0.03,0.029,0.028,0.03,0.03,0.033,0.033,0.034,0.03,0.028,0.029,0.03,0.03,0.032,0.033,0.027,0.028,0.032,0.029,0.03,0.036,0.03,0.031,0.028,0.031,0.029,0.033,0.035,0.028,0.03,0.035,0.032,0.028,0.029,0.034,0.031,0.035,0.029,0.033,0.03,0.03,0.03,0.03,0.027,0.028,0.029,0.033,0.035,0.035,0.027,0.029,0.032,0.028,0.032,0.035,0.027,0.028,0.032,0.03,0.031,0.029,0.03,0.029,0.03,0.031,0.027,0.029,0.032,0.031,0.032,0.028,0.031,0.034,0.031,0.03,0.03,0.03,0.031,0.03,0.028,0.032,0.034,0.03,0.028,0.03,0.032,0.033,0.03,0.03,0.031,0.03,0.03,0.029,0.031,0.032,0.029,0.03,0.028,0.036,0.03,0.03,0.036,0.03,0.032,0.03,0.029,0.032,0.031,0.027,0.035,0.032,0.03,0.032,0.03,0.03,0.029,0.03,0.028,0.032,0.032,0.034,0.03,0.029,0.03,0.034,0.029,0.031,0.03,0.029,0.033,0.03,0.03,0.035,0.03,0.029,0.029,0.034,0.031,0.033,0.033,0.029,0.03,0.034,0.033,0.027,0.027,0.033,0.033,0.032,0.03,0.035,0.034,0.031,0.032,0.03,0.03,0.029,0.033,0.033,0.034,0.029,0.03,0.031,0.032,0.032,0.031,0.03,0.027,0.03,0.029,0.032,0.028,0.031,0.033,0.032,0.034,0.034,0.03,0.03,0.031,0.03,0.03,0.032,0.03,0.029,0.032,0.033,0.029,0.029,0.029,0.03,0.027,0.028,0.029,0.032,0.032,0.034,0.031,0.032,0.032,0.035,0.036,0.031,0.03,0.034,0.032,0.031,0.033,0.029,0.031,0.032,0.035,0.032,0.03,0.029,0.037,0.029,0.029,0.031,0.028,0.034,0.03,0.03,0.028,0.031,0.033,0.03,0.029,0.031,0.016]},"p5-scene-none":{"file":"sound-studies/p5-scene-none.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Paper and room tone with a bell over a beat.","alt":"Paper and room tone with a bell over a beat.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.166,0.135,0.154,0.144,0.137,0.114,0.132,0.116,0.16,0.212,0.184,0.201,0.151,0.136,0.155,0.15,0.147,0.095,0.071,0.048,0.044,0.04,0.031,0.138,0.3,0.252,0.246,0.221,0.213,0.23,0.168,0.214,0.14,0.232,0.138,0.084,0.187,0.195,0.115,0.232,0.184,0.142,0.218,0.236,0.213,0.103,0.137,0.307,0.274,0.196,0.198,0.177,0.085,0.148,0.108,0.176,0.181,0.175,0.149,0.144,0.151,0.126,0.186,0.16,0.156,0.139,0.13,0.127,0.113,0.097,0.119,0.117,0.264,0.265,0.227,0.175,0.209,0.241,0.27,0.225,0.189,0.201,0.164,0.111,0.111,0.206,0.289,0.234,0.224,0.222,0.223,0.201,0.15,0.266,0.286,0.239,0.121,0.117,0.147,0.113,0.067,0.238,0.242,0.22,0.212,0.133,0.131,0.098,0.196,0.269,0.24,0.259,0.223,0.127,0.165,0.148,0.16,0.156,0.19,0.111,0.095,0.127,0.115,0.03,0.053,0.211,0.165,0.15,0.143,0.246,0.252,0.254,0.222,0.206,0.188,0.162,0.129,0.113,0.122,0.102,0.143,0.123,0.094,0.069,0.189,0.183,0.177,0.167,0.339,0.361,0.33,0.297,0.342,0.325,0.306,0.249,0.196,0.157,0.225,0.216,0.251,0.268,0.213,0.184,0.246,0.163,0.234,0.243,0.169,0.168,0.19,0.147,0.162,0.193,0.237,0.258,0.189,0.173,0.212,0.229,0.242,0.233,0.084,0.058,0.043,0.035,0.131,0.26,0.267,0.207,0.266,0.212,0.151,0.204,0.254,0.228,0.201,0.19,0.262,0.169,0.135,0.148,0.112,0.14,0.106,0.078,0.059,0.046,0.04,0.04,0.099,0.144,0.143,0.125,0.116,0.109,0.097,0.103,0.145,0.156,0.115,0.078,0.078,0.065,0.06,0.047,0.117,0.16,0.16,0.137,0.133,0.13,0.105,0.114,0.157,0.154,0.131,0.121,0.115,0.083,0.08,0.067,0.063,0.05,0.041,0.023,0.019,0.019,0.017,0.008]},"p5-scene-voice":{"file":"sound-studies/p5-scene-voice.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Paper and room tone with a bell over a beat.","alt":"Paper and room tone with a bell over a beat.","transcript":"","peakRate":25,"peaks":[0.166,0.135,0.154,0.144,0.137,0.114,0.132,0.116,0.16,0.212,0.184,0.201,0.151,0.136,0.155,0.15,0.147,0.095,0.071,0.048,0.044,0.04,0.031,0.128,0.138,0.127,0.126,0.126,0.11,0.097,0.09,0.145,0.12,0.11,0.085,0.084,0.071,0.053,0.08,0.153,0.144,0.142,0.123,0.125,0.114,0.102,0.145,0.169,0.143,0.123,0.104,0.09,0.085,0.079,0.07,0.078,0.058,0.047,0.035,0.03,0.032,0.021,0.157,0.165,0.156,0.139,0.13,0.127,0.113,0.097,0.119,0.117,0.116,0.109,0.098,0.088,0.086,0.107,0.161,0.141,0.149,0.126,0.14,0.091,0.089,0.099,0.168,0.177,0.196,0.187,0.193,0.155,0.152,0.173,0.169,0.132,0.101,0.082,0.072,0.063,0.067,0.151,0.141,0.146,0.134,0.133,0.131,0.102,0.095,0.148,0.141,0.137,0.127,0.112,0.091,0.08,0.067,0.078,0.065,0.06,0.044,0.029,0.028,0.019,0.017,0.16,0.162,0.148,0.141,0.12,0.107,0.111,0.102,0.127,0.122,0.125,0.109,0.115,0.089,0.082,0.143,0.122,0.094,0.069,0.189,0.183,0.176,0.167,0.213,0.236,0.226,0.202,0.184,0.172,0.163,0.134,0.196,0.157,0.142,0.122,0.093,0.106,0.092,0.114,0.17,0.165,0.178,0.158,0.126,0.126,0.121,0.147,0.162,0.136,0.12,0.102,0.096,0.09,0.087,0.085,0.096,0.062,0.052,0.041,0.043,0.029,0.021,0.162,0.148,0.16,0.138,0.13,0.135,0.117,0.115,0.128,0.134,0.131,0.122,0.112,0.101,0.09,0.086,0.142,0.106,0.078,0.059,0.046,0.04,0.04,0.099,0.144,0.143,0.125,0.116,0.109,0.097,0.103,0.145,0.156,0.115,0.078,0.078,0.065,0.06,0.047,0.117,0.16,0.16,0.137,0.133,0.13,0.105,0.114,0.157,0.154,0.131,0.121,0.115,0.083,0.08,0.067,0.063,0.05,0.041,0.023,0.019,0.019,0.017,0.008]},"p5-scene-effect":{"file":"sound-studies/p5-scene-effect.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Paper and room tone over a beat.","alt":"Paper and room tone over a beat.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.166,0.135,0.154,0.144,0.137,0.114,0.132,0.116,0.16,0.212,0.184,0.201,0.151,0.136,0.155,0.15,0.147,0.095,0.071,0.048,0.044,0.04,0.031,0.138,0.3,0.252,0.246,0.221,0.213,0.23,0.168,0.214,0.14,0.232,0.138,0.084,0.187,0.195,0.115,0.232,0.184,0.142,0.218,0.236,0.213,0.103,0.137,0.307,0.274,0.196,0.198,0.177,0.085,0.148,0.108,0.176,0.181,0.175,0.149,0.144,0.151,0.126,0.186,0.16,0.156,0.139,0.13,0.127,0.113,0.097,0.119,0.117,0.264,0.265,0.227,0.175,0.209,0.241,0.27,0.225,0.189,0.201,0.164,0.111,0.111,0.206,0.289,0.234,0.224,0.222,0.223,0.201,0.15,0.266,0.286,0.239,0.121,0.117,0.147,0.113,0.067,0.238,0.242,0.22,0.212,0.133,0.131,0.098,0.196,0.269,0.24,0.259,0.223,0.127,0.165,0.148,0.16,0.156,0.19,0.111,0.095,0.127,0.115,0.03,0.053,0.211,0.165,0.15,0.143,0.246,0.252,0.254,0.222,0.206,0.188,0.162,0.129,0.113,0.122,0.102,0.143,0.123,0.094,0.069,0.042,0.042,0.041,0.037,0.264,0.285,0.266,0.243,0.271,0.277,0.244,0.201,0.143,0.131,0.191,0.199,0.225,0.231,0.185,0.175,0.221,0.143,0.233,0.235,0.156,0.17,0.178,0.146,0.152,0.196,0.24,0.262,0.193,0.175,0.216,0.228,0.24,0.232,0.084,0.056,0.041,0.034,0.128,0.261,0.266,0.207,0.268,0.211,0.151,0.202,0.256,0.23,0.201,0.19,0.261,0.17,0.135,0.147,0.111,0.141,0.106,0.078,0.058,0.046,0.04,0.04,0.099,0.143,0.143,0.125,0.116,0.109,0.097,0.103,0.145,0.156,0.115,0.078,0.078,0.065,0.06,0.047,0.117,0.16,0.16,0.137,0.133,0.13,0.105,0.114,0.157,0.154,0.131,0.121,0.115,0.083,0.08,0.067,0.063,0.05,0.041,0.023,0.019,0.019,0.017,0.008]},"p5-scene-music":{"file":"sound-studies/p5-scene-music.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Paper and room tone with a bell.","alt":"Paper and room tone with a bell.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.008,0.013,0.014,0.015,0.015,0.017,0.019,0.027,0.053,0.083,0.106,0.119,0.096,0.085,0.092,0.075,0.024,0.018,0.017,0.015,0.015,0.014,0.014,0.106,0.188,0.175,0.168,0.117,0.137,0.151,0.121,0.121,0.064,0.14,0.092,0.018,0.163,0.168,0.104,0.144,0.073,0.02,0.147,0.169,0.152,0.022,0.037,0.186,0.168,0.108,0.118,0.106,0.014,0.095,0.079,0.118,0.139,0.168,0.144,0.134,0.15,0.121,0.105,0.045,0.018,0.015,0.017,0.017,0.018,0.013,0.015,0.016,0.184,0.185,0.172,0.124,0.173,0.177,0.187,0.183,0.173,0.178,0.15,0.105,0.09,0.159,0.176,0.18,0.193,0.205,0.138,0.141,0.099,0.144,0.156,0.159,0.118,0.069,0.121,0.086,0.035,0.15,0.146,0.114,0.098,0.022,0.017,0.039,0.149,0.169,0.15,0.144,0.115,0.051,0.133,0.108,0.114,0.131,0.151,0.116,0.09,0.121,0.111,0.021,0.052,0.083,0.049,0.023,0.024,0.19,0.172,0.162,0.163,0.143,0.118,0.07,0.06,0.036,0.063,0.045,0.016,0.015,0.015,0.015,0.174,0.183,0.174,0.162,0.232,0.289,0.244,0.26,0.254,0.248,0.247,0.189,0.083,0.068,0.15,0.185,0.22,0.217,0.197,0.156,0.112,0.04,0.155,0.154,0.093,0.099,0.152,0.086,0.063,0.124,0.177,0.187,0.156,0.119,0.185,0.182,0.193,0.184,0.09,0.035,0.021,0.03,0.126,0.133,0.141,0.153,0.175,0.121,0.063,0.173,0.173,0.169,0.108,0.146,0.157,0.123,0.09,0.078,0.054,0.023,0.015,0.016,0.016,0.015,0.014,0.015,0.015,0.014,0.014,0.015,0.016,0.016,0.017,0.016,0.016,0.016,0.018,0.018,0.015,0.015,0.017,0.016,0.015,0.017,0.015,0.016,0.016,0.017,0.016,0.015,0.015,0.018,0.015,0.015,0.016,0.014,0.017,0.015,0.015,0.014,0.016,0.016,0.015,0.015,0.016,0.008]},"p9-mix-mask":{"file":"sound-studies/p9-mix-mask.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Keys and drums compete with the narration.","alt":"Keys and drums compete with the narration.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.455,0.364,0.416,0.388,0.383,0.331,0.369,0.29,0.357,0.374,0.331,0.321,0.274,0.279,0.255,0.425,0.384,0.255,0.173,0.132,0.112,0.115,0.072,0.371,0.597,0.507,0.499,0.453,0.407,0.42,0.342,0.518,0.35,0.454,0.277,0.209,0.29,0.309,0.274,0.519,0.457,0.406,0.424,0.461,0.42,0.26,0.42,0.635,0.538,0.431,0.396,0.36,0.225,0.284,0.221,0.331,0.304,0.251,0.224,0.196,0.218,0.17,0.489,0.459,0.43,0.397,0.367,0.351,0.322,0.277,0.346,0.336,0.5,0.499,0.403,0.334,0.351,0.42,0.554,0.425,0.255,0.23,0.208,0.106,0.126,0.338,0.568,0.461,0.374,0.351,0.385,0.372,0.279,0.562,0.542,0.429,0.248,0.238,0.266,0.202,0.152,0.522,0.53,0.497,0.45,0.349,0.328,0.28,0.376,0.569,0.531,0.527,0.471,0.3,0.33,0.29,0.304,0.35,0.341,0.188,0.164,0.18,0.187,0.057,0.085,0.509,0.449,0.391,0.383,0.457,0.483,0.49,0.396,0.382,0.36,0.373,0.303,0.309,0.256,0.25,0.408,0.36,0.273,0.171,0.13,0.109,0.115,0.076,0.533,0.583,0.499,0.482,0.527,0.506,0.428,0.372,0.4,0.346,0.4,0.314,0.401,0.389,0.303,0.342,0.484,0.397,0.45,0.49,0.384,0.392,0.349,0.43,0.422,0.429,0.433,0.46,0.355,0.342,0.388,0.419,0.43,0.381,0.178,0.098,0.082,0.073,0.177,0.57,0.557,0.445,0.508,0.463,0.373,0.431,0.491,0.438,0.456,0.425,0.523,0.359,0.282,0.312,0.27,0.402,0.294,0.217,0.152,0.126,0.094,0.116,0.25,0.393,0.385,0.366,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166,0.13,0.346,0.431,0.418,0.386,0.367,0.348,0.29,0.293,0.438,0.437,0.369,0.322,0.295,0.24,0.208,0.165,0.161,0.126,0.102,0.049,0.026,0.016,0.006,0.002]},"p9-mix-clear":{"file":"sound-studies/p9-mix-clear.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Music dips under the narration and returns after \u201challway.\u201d","alt":"Music dips under the narration and returns after \u201challway.\u201d","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.455,0.364,0.416,0.388,0.383,0.331,0.369,0.29,0.357,0.374,0.331,0.321,0.274,0.279,0.255,0.425,0.384,0.253,0.14,0.093,0.061,0.036,0.019,0.134,0.286,0.245,0.242,0.194,0.198,0.224,0.17,0.172,0.104,0.203,0.131,0.03,0.219,0.222,0.123,0.209,0.126,0.057,0.211,0.244,0.225,0.04,0.069,0.256,0.241,0.161,0.19,0.17,0.032,0.144,0.115,0.164,0.202,0.212,0.205,0.174,0.198,0.159,0.139,0.104,0.06,0.056,0.052,0.049,0.045,0.039,0.049,0.047,0.274,0.271,0.236,0.174,0.239,0.234,0.237,0.198,0.134,0.182,0.159,0.077,0.07,0.202,0.253,0.21,0.155,0.15,0.166,0.143,0.108,0.219,0.23,0.235,0.156,0.1,0.175,0.118,0.062,0.23,0.211,0.191,0.167,0.051,0.046,0.056,0.196,0.254,0.222,0.235,0.188,0.088,0.166,0.155,0.17,0.161,0.203,0.164,0.118,0.151,0.144,0.03,0.082,0.156,0.089,0.063,0.065,0.261,0.249,0.236,0.228,0.202,0.176,0.124,0.089,0.061,0.091,0.073,0.057,0.051,0.038,0.024,0.018,0.015,0.016,0.011,0.241,0.261,0.269,0.241,0.278,0.276,0.258,0.216,0.056,0.048,0.178,0.221,0.264,0.252,0.228,0.176,0.167,0.056,0.222,0.226,0.115,0.134,0.197,0.095,0.107,0.175,0.234,0.265,0.203,0.174,0.253,0.254,0.267,0.257,0.121,0.043,0.017,0.032,0.165,0.221,0.224,0.206,0.252,0.172,0.113,0.233,0.261,0.226,0.168,0.206,0.263,0.166,0.138,0.124,0.073,0.057,0.055,0.057,0.05,0.053,0.053,0.069,0.189,0.328,0.337,0.345,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166,0.13,0.346,0.431,0.418,0.386,0.367,0.348,0.29,0.293,0.438,0.437,0.369,0.322,0.295,0.24,0.208,0.165,0.161,0.126,0.102,0.049,0.026,0.016,0.006,0.002]},"p9-music-bed":{"file":"sound-studies/p9-music-bed.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Keys, bass and drums.","alt":"Keys, bass and drums.","transcript":"","peakRate":25,"peaks":[0.455,0.364,0.416,0.388,0.383,0.331,0.369,0.29,0.357,0.374,0.331,0.321,0.274,0.279,0.255,0.425,0.384,0.255,0.173,0.132,0.112,0.115,0.072,0.372,0.393,0.356,0.344,0.33,0.296,0.275,0.28,0.427,0.35,0.314,0.234,0.209,0.178,0.154,0.227,0.4,0.406,0.406,0.351,0.363,0.331,0.258,0.43,0.453,0.376,0.324,0.283,0.256,0.224,0.221,0.173,0.221,0.156,0.118,0.077,0.066,0.05,0.028,0.442,0.455,0.431,0.397,0.367,0.351,0.322,0.277,0.346,0.336,0.336,0.32,0.277,0.264,0.246,0.246,0.406,0.309,0.197,0.151,0.132,0.106,0.123,0.223,0.384,0.372,0.366,0.326,0.304,0.298,0.276,0.434,0.42,0.357,0.27,0.237,0.207,0.172,0.152,0.411,0.416,0.403,0.38,0.348,0.328,0.285,0.27,0.433,0.408,0.388,0.347,0.294,0.263,0.242,0.206,0.246,0.185,0.151,0.101,0.071,0.065,0.035,0.023,0.455,0.453,0.387,0.376,0.352,0.307,0.311,0.28,0.343,0.365,0.352,0.3,0.312,0.242,0.226,0.408,0.36,0.273,0.171,0.13,0.109,0.115,0.076,0.388,0.396,0.371,0.349,0.318,0.294,0.279,0.252,0.399,0.346,0.283,0.215,0.189,0.174,0.156,0.242,0.427,0.399,0.431,0.362,0.324,0.327,0.288,0.43,0.422,0.347,0.324,0.285,0.266,0.234,0.246,0.218,0.274,0.171,0.134,0.096,0.082,0.07,0.044,0.457,0.406,0.423,0.389,0.361,0.354,0.326,0.306,0.345,0.385,0.359,0.34,0.318,0.274,0.242,0.238,0.404,0.294,0.217,0.152,0.126,0.094,0.116,0.25,0.393,0.385,0.366,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166,0.13,0.346,0.431,0.418,0.386,0.367,0.348,0.29,0.293,0.438,0.437,0.369,0.322,0.295,0.24,0.208,0.165,0.161,0.126,0.102,0.049,0.026,0.016,0.006,0.002]},"p9-music-bed-a":{"file":"sound-studies/p9-music-bed-a.mp3","duration":4,"type":"audio","source":"generated","status":"standin","name":"Keys and drums, first passage.","alt":"Keys and drums, first passage.","transcript":"","peakRate":25,"peaks":[0.356,0.344,0.33,0.296,0.275,0.28,0.427,0.35,0.314,0.234,0.209,0.178,0.154,0.227,0.4,0.406,0.406,0.351,0.363,0.331,0.258,0.43,0.453,0.376,0.324,0.283,0.256,0.224,0.221,0.173,0.221,0.156,0.118,0.077,0.066,0.05,0.028,0.442,0.455,0.431,0.397,0.367,0.351,0.322,0.277,0.346,0.336,0.336,0.32,0.277,0.264,0.246,0.246,0.406,0.309,0.197,0.151,0.132,0.106,0.123,0.223,0.384,0.372,0.366,0.326,0.304,0.298,0.276,0.434,0.42,0.357,0.27,0.237,0.207,0.172,0.152,0.411,0.416,0.403,0.38,0.348,0.328,0.285,0.27,0.433,0.408,0.388,0.347,0.294,0.263,0.242,0.206,0.246,0.185,0.151,0.101,0.071,0.065,0.035,0.023]},"p9-music-bed-b":{"file":"sound-studies/p9-music-bed-b.mp3","duration":4,"type":"audio","source":"generated","status":"standin","name":"Keys and drums, second passage.","alt":"Keys and drums, second passage.","transcript":"","peakRate":25,"peaks":[0.455,0.453,0.387,0.376,0.352,0.307,0.311,0.28,0.343,0.365,0.352,0.3,0.312,0.242,0.226,0.408,0.36,0.273,0.171,0.13,0.109,0.115,0.076,0.388,0.396,0.371,0.349,0.318,0.294,0.279,0.252,0.399,0.346,0.283,0.215,0.189,0.174,0.156,0.242,0.427,0.399,0.431,0.362,0.324,0.327,0.288,0.43,0.422,0.347,0.324,0.285,0.266,0.234,0.246,0.218,0.274,0.171,0.134,0.096,0.082,0.07,0.044,0.457,0.406,0.423,0.389,0.361,0.354,0.326,0.306,0.345,0.385,0.359,0.34,0.318,0.274,0.242,0.238,0.404,0.294,0.217,0.152,0.126,0.094,0.116,0.25,0.393,0.385,0.366,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166]},"p5-distance-close":{"file":"sound-studies/p5-distance-close.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated close position. Room reflections trail the voice.","alt":"Simulated close position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.017,0.026,0.027,0.03,0.443,0.447,0.586,0.492,0.381,0.543,0.507,0.486,0.288,0.387,0.501,0.234,0.172,0.43,0.455,0.46,0.451,0.299,0.147,0.393,0.445,0.335,0.268,0.437,0.499,0.385,0.344,0.415,0.314,0.16,0.317,0.334,0.343,0.376,0.432,0.32,0.375,0.391,0.358,0.259,0.201,0.137,0.106,0.07,0.079,0.06,0.055,0.048,0.036,0.446,0.495,0.495,0.499,0.678,0.515,0.559,0.558,0.492,0.409,0.203,0.161,0.166,0.388,0.389,0.407,0.311,0.274,0.288,0.275,0.189,0.341,0.393,0.401,0.232,0.258,0.32,0.203,0.114,0.389,0.342,0.328,0.291,0.093,0.093,0.237,0.428,0.444,0.39,0.469,0.362,0.324,0.352,0.346,0.384,0.341,0.396,0.305,0.31,0.337,0.341,0.188,0.231,0.224,0.125,0.103,0.094,0.444,0.475,0.533,0.552,0.439,0.381,0.256,0.274,0.249,0.194,0.133,0.085,0.09,0.057,0.05,0.045,0.041,0.038,0.029,0.405,0.41,0.475,0.537,0.648,0.761,0.768,0.482,0.403,0.381,0.52,0.46,0.561,0.55,0.566,0.388,0.439,0.287,0.452,0.36,0.208,0.359,0.379,0.166,0.187,0.355,0.49,0.522,0.394,0.304,0.616,0.561,0.539,0.511,0.276,0.279,0.213,0.179,0.366,0.334,0.32,0.467,0.508,0.374,0.304,0.504,0.523,0.498,0.43,0.47,0.499,0.372,0.364,0.252,0.175,0.129,0.104,0.109,0.062,0.069,0.049,0.049,0.044,0.042,0.032,0.026,0.04,0.035,0.033,0.033,0.032,0.03,0.03,0.032,0.031,0.029,0.032,0.033,0.029,0.029,0.029,0.03,0.027,0.028,0.029,0.032,0.032,0.034,0.031,0.032,0.032,0.035,0.036,0.031,0.03,0.034,0.032,0.031,0.033,0.029,0.031,0.032,0.035,0.032,0.03,0.029,0.037,0.029,0.029,0.031,0.028,0.034,0.03,0.03,0.028,0.031,0.033,0.03,0.029,0.031,0.016]},"p5-distance-middle":{"file":"sound-studies/p5-distance-middle.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated middle position. Room reflections trail the voice.","alt":"Simulated middle position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.017,0.026,0.027,0.03,0.189,0.227,0.366,0.287,0.336,0.372,0.334,0.345,0.243,0.236,0.326,0.204,0.174,0.222,0.241,0.271,0.29,0.25,0.149,0.193,0.222,0.189,0.267,0.239,0.272,0.266,0.203,0.26,0.198,0.159,0.187,0.177,0.203,0.189,0.22,0.28,0.221,0.222,0.201,0.208,0.189,0.138,0.106,0.069,0.079,0.06,0.055,0.048,0.036,0.19,0.254,0.365,0.355,0.453,0.311,0.36,0.407,0.416,0.248,0.174,0.15,0.113,0.185,0.189,0.262,0.192,0.177,0.201,0.17,0.171,0.177,0.187,0.208,0.181,0.172,0.177,0.113,0.112,0.2,0.18,0.204,0.154,0.094,0.089,0.135,0.202,0.214,0.208,0.322,0.278,0.213,0.252,0.223,0.225,0.196,0.219,0.24,0.187,0.192,0.207,0.183,0.162,0.142,0.124,0.096,0.083,0.197,0.256,0.367,0.375,0.284,0.282,0.218,0.229,0.218,0.162,0.111,0.085,0.09,0.057,0.05,0.045,0.041,0.038,0.029,0.176,0.195,0.274,0.319,0.391,0.516,0.518,0.377,0.403,0.32,0.419,0.237,0.324,0.374,0.36,0.318,0.321,0.255,0.271,0.201,0.207,0.263,0.235,0.165,0.172,0.18,0.268,0.282,0.244,0.248,0.367,0.325,0.313,0.373,0.276,0.279,0.211,0.173,0.25,0.16,0.168,0.287,0.303,0.257,0.237,0.308,0.301,0.356,0.318,0.258,0.328,0.25,0.241,0.197,0.158,0.129,0.104,0.109,0.062,0.069,0.049,0.049,0.044,0.042,0.032,0.026,0.04,0.035,0.033,0.033,0.032,0.03,0.03,0.032,0.031,0.029,0.032,0.033,0.029,0.029,0.029,0.03,0.027,0.028,0.029,0.032,0.032,0.034,0.031,0.032,0.032,0.035,0.036,0.031,0.03,0.034,0.032,0.031,0.033,0.029,0.031,0.032,0.035,0.032,0.03,0.029,0.037,0.029,0.029,0.031,0.028,0.034,0.03,0.03,0.028,0.031,0.033,0.03,0.029,0.031,0.016]},"p5-distance-far":{"file":"sound-studies/p5-distance-far.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated far position. Room reflections trail the voice.","alt":"Simulated far position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.017,0.026,0.027,0.03,0.074,0.142,0.267,0.253,0.367,0.302,0.258,0.284,0.244,0.168,0.25,0.192,0.175,0.139,0.172,0.239,0.218,0.228,0.15,0.131,0.165,0.169,0.267,0.237,0.175,0.213,0.252,0.198,0.191,0.158,0.129,0.122,0.139,0.122,0.156,0.262,0.164,0.202,0.161,0.185,0.191,0.14,0.107,0.069,0.079,0.06,0.054,0.048,0.037,0.075,0.216,0.334,0.291,0.353,0.25,0.27,0.34,0.385,0.207,0.174,0.15,0.108,0.108,0.126,0.198,0.173,0.156,0.161,0.142,0.168,0.143,0.118,0.157,0.174,0.168,0.125,0.109,0.112,0.131,0.171,0.154,0.102,0.094,0.087,0.099,0.111,0.138,0.192,0.267,0.241,0.18,0.209,0.166,0.217,0.161,0.174,0.211,0.132,0.137,0.147,0.18,0.15,0.119,0.124,0.093,0.078,0.106,0.172,0.292,0.295,0.246,0.24,0.219,0.208,0.204,0.149,0.103,0.085,0.09,0.057,0.049,0.045,0.041,0.038,0.029,0.074,0.163,0.183,0.224,0.275,0.417,0.405,0.329,0.402,0.32,0.373,0.151,0.216,0.316,0.327,0.308,0.268,0.241,0.2,0.149,0.206,0.22,0.184,0.165,0.168,0.152,0.177,0.231,0.236,0.232,0.255,0.283,0.271,0.343,0.276,0.279,0.21,0.175,0.2,0.109,0.157,0.219,0.21,0.235,0.215,0.229,0.216,0.299,0.278,0.201,0.252,0.23,0.203,0.205,0.183,0.129,0.104,0.109,0.062,0.069,0.049,0.049,0.044,0.042,0.032,0.026,0.04,0.035,0.033,0.033,0.032,0.03,0.03,0.032,0.031,0.029,0.032,0.033,0.029,0.029,0.029,0.03,0.027,0.028,0.029,0.032,0.032,0.034,0.031,0.032,0.032,0.035,0.036,0.031,0.03,0.034,0.032,0.031,0.033,0.029,0.031,0.032,0.035,0.032,0.03,0.029,0.037,0.029,0.029,0.031,0.028,0.034,0.03,0.03,0.028,0.031,0.033,0.03,0.029,0.031,0.016]},"p5-distance-lav-close":{"file":"sound-studies/p5-distance-lav-close.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated close position. Room reflections trail the voice.","alt":"Simulated close position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.019,0.03,0.031,0.034,0.446,0.457,0.615,0.512,0.409,0.573,0.535,0.518,0.297,0.404,0.528,0.258,0.195,0.437,0.467,0.476,0.474,0.328,0.167,0.401,0.454,0.337,0.303,0.448,0.514,0.41,0.358,0.435,0.329,0.181,0.33,0.343,0.358,0.378,0.44,0.352,0.382,0.399,0.37,0.281,0.22,0.155,0.12,0.079,0.09,0.068,0.062,0.054,0.041,0.449,0.505,0.514,0.532,0.716,0.536,0.589,0.597,0.532,0.427,0.207,0.171,0.176,0.393,0.393,0.427,0.318,0.284,0.307,0.288,0.204,0.339,0.4,0.411,0.237,0.265,0.323,0.209,0.126,0.398,0.344,0.344,0.299,0.105,0.104,0.245,0.435,0.452,0.399,0.497,0.391,0.343,0.376,0.364,0.399,0.353,0.409,0.33,0.324,0.346,0.356,0.212,0.246,0.232,0.141,0.115,0.104,0.448,0.489,0.565,0.585,0.463,0.409,0.275,0.299,0.275,0.212,0.146,0.096,0.102,0.064,0.056,0.051,0.046,0.043,0.032,0.408,0.416,0.493,0.56,0.677,0.807,0.814,0.522,0.455,0.402,0.566,0.472,0.583,0.576,0.594,0.407,0.471,0.317,0.466,0.371,0.235,0.385,0.393,0.187,0.209,0.363,0.505,0.538,0.413,0.327,0.642,0.582,0.559,0.528,0.312,0.315,0.241,0.201,0.386,0.337,0.323,0.484,0.53,0.392,0.324,0.526,0.543,0.531,0.458,0.484,0.526,0.388,0.384,0.27,0.191,0.146,0.118,0.123,0.07,0.078,0.056,0.056,0.05,0.047,0.036,0.03,0.045,0.04,0.037,0.037,0.036,0.034,0.034,0.036,0.035,0.033,0.036,0.038,0.033,0.033,0.033,0.033,0.031,0.032,0.033,0.036,0.036,0.038,0.035,0.037,0.036,0.04,0.041,0.035,0.034,0.038,0.036,0.035,0.038,0.033,0.035,0.036,0.039,0.036,0.034,0.033,0.041,0.033,0.033,0.036,0.031,0.038,0.034,0.034,0.032,0.035,0.037,0.034,0.033,0.035,0.018]},"p5-distance-lav-middle":{"file":"sound-studies/p5-distance-lav-middle.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated middle position. Room reflections trail the voice.","alt":"Simulated middle position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.019,0.03,0.031,0.034,0.191,0.238,0.395,0.307,0.385,0.407,0.363,0.378,0.275,0.254,0.353,0.228,0.197,0.235,0.255,0.3,0.314,0.278,0.169,0.201,0.232,0.207,0.302,0.27,0.289,0.291,0.232,0.282,0.217,0.18,0.2,0.189,0.217,0.199,0.231,0.313,0.238,0.24,0.214,0.231,0.214,0.157,0.12,0.078,0.09,0.068,0.062,0.054,0.041,0.192,0.279,0.406,0.389,0.492,0.337,0.39,0.447,0.464,0.266,0.197,0.169,0.123,0.193,0.2,0.284,0.209,0.193,0.219,0.186,0.193,0.192,0.194,0.218,0.203,0.193,0.189,0.125,0.127,0.209,0.199,0.219,0.163,0.106,0.1,0.144,0.21,0.222,0.222,0.352,0.307,0.231,0.276,0.241,0.252,0.209,0.235,0.266,0.2,0.206,0.223,0.206,0.177,0.156,0.14,0.108,0.093,0.201,0.271,0.4,0.409,0.308,0.311,0.243,0.255,0.243,0.18,0.124,0.096,0.102,0.064,0.056,0.051,0.046,0.043,0.032,0.179,0.208,0.292,0.342,0.419,0.562,0.564,0.417,0.455,0.361,0.465,0.249,0.346,0.412,0.391,0.357,0.353,0.285,0.292,0.214,0.233,0.289,0.256,0.186,0.193,0.189,0.284,0.299,0.263,0.278,0.393,0.352,0.334,0.416,0.312,0.316,0.238,0.196,0.273,0.167,0.184,0.311,0.325,0.285,0.263,0.331,0.321,0.39,0.352,0.275,0.356,0.279,0.263,0.224,0.183,0.146,0.118,0.123,0.07,0.078,0.056,0.056,0.05,0.047,0.036,0.03,0.045,0.04,0.037,0.037,0.036,0.034,0.034,0.036,0.035,0.033,0.036,0.038,0.033,0.033,0.033,0.033,0.031,0.032,0.033,0.036,0.036,0.038,0.035,0.037,0.036,0.04,0.041,0.035,0.034,0.038,0.036,0.035,0.038,0.033,0.035,0.036,0.039,0.036,0.034,0.033,0.041,0.033,0.033,0.036,0.031,0.038,0.034,0.034,0.032,0.035,0.037,0.034,0.033,0.035,0.018]},"p5-distance-lav-far":{"file":"sound-studies/p5-distance-lav-far.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated far position. Room reflections trail the voice.","alt":"Simulated far position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.019,0.03,0.031,0.034,0.076,0.158,0.295,0.285,0.416,0.337,0.287,0.317,0.276,0.185,0.281,0.217,0.198,0.152,0.192,0.268,0.242,0.256,0.17,0.146,0.185,0.191,0.301,0.267,0.192,0.237,0.288,0.22,0.216,0.179,0.142,0.137,0.153,0.137,0.174,0.295,0.184,0.227,0.182,0.208,0.216,0.158,0.12,0.078,0.09,0.068,0.062,0.054,0.041,0.079,0.242,0.375,0.324,0.393,0.279,0.3,0.38,0.434,0.234,0.197,0.169,0.122,0.121,0.144,0.222,0.195,0.176,0.18,0.159,0.19,0.162,0.131,0.176,0.196,0.19,0.141,0.123,0.127,0.145,0.193,0.172,0.115,0.106,0.098,0.11,0.123,0.156,0.221,0.302,0.27,0.203,0.234,0.185,0.245,0.182,0.198,0.237,0.147,0.154,0.162,0.203,0.169,0.134,0.14,0.105,0.088,0.12,0.192,0.326,0.329,0.277,0.269,0.249,0.234,0.229,0.168,0.116,0.096,0.102,0.064,0.056,0.051,0.046,0.043,0.032,0.078,0.183,0.201,0.248,0.304,0.467,0.451,0.369,0.455,0.361,0.419,0.171,0.238,0.354,0.369,0.347,0.299,0.271,0.228,0.168,0.233,0.246,0.205,0.186,0.19,0.172,0.196,0.263,0.27,0.261,0.281,0.321,0.305,0.386,0.312,0.316,0.237,0.198,0.223,0.124,0.178,0.243,0.232,0.265,0.242,0.255,0.239,0.338,0.312,0.225,0.28,0.259,0.228,0.232,0.209,0.146,0.118,0.123,0.07,0.078,0.056,0.056,0.05,0.047,0.036,0.03,0.045,0.04,0.037,0.037,0.036,0.034,0.034,0.036,0.035,0.033,0.036,0.038,0.033,0.033,0.033,0.033,0.031,0.032,0.033,0.036,0.036,0.038,0.035,0.037,0.036,0.04,0.041,0.035,0.034,0.038,0.036,0.035,0.038,0.033,0.035,0.036,0.039,0.036,0.034,0.033,0.041,0.033,0.033,0.036,0.031,0.038,0.034,0.034,0.032,0.035,0.037,0.034,0.033,0.035,0.018]},"p5-distance-shotgun-close":{"file":"sound-studies/p5-distance-shotgun-close.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated close position. Room reflections trail the voice.","alt":"Simulated close position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.012,0.019,0.02,0.022,0.438,0.439,0.526,0.451,0.322,0.479,0.445,0.418,0.279,0.349,0.443,0.196,0.123,0.417,0.428,0.425,0.401,0.238,0.105,0.377,0.424,0.331,0.193,0.416,0.467,0.367,0.313,0.371,0.28,0.116,0.289,0.315,0.313,0.37,0.416,0.251,0.358,0.374,0.334,0.21,0.161,0.099,0.076,0.05,0.057,0.043,0.039,0.035,0.026,0.441,0.474,0.453,0.426,0.594,0.468,0.495,0.474,0.417,0.37,0.196,0.144,0.144,0.376,0.379,0.362,0.294,0.265,0.249,0.247,0.157,0.345,0.381,0.38,0.222,0.243,0.313,0.19,0.105,0.368,0.337,0.295,0.274,0.066,0.069,0.224,0.414,0.427,0.37,0.419,0.308,0.291,0.3,0.307,0.351,0.325,0.372,0.249,0.281,0.318,0.308,0.138,0.199,0.209,0.104,0.079,0.073,0.435,0.444,0.481,0.479,0.389,0.323,0.228,0.218,0.194,0.172,0.107,0.061,0.065,0.041,0.036,0.032,0.029,0.028,0.021,0.398,0.402,0.436,0.49,0.587,0.663,0.67,0.397,0.29,0.34,0.422,0.436,0.515,0.496,0.505,0.351,0.371,0.222,0.419,0.338,0.161,0.303,0.367,0.12,0.155,0.344,0.458,0.49,0.354,0.256,0.56,0.518,0.505,0.476,0.199,0.201,0.155,0.131,0.324,0.328,0.314,0.429,0.462,0.335,0.26,0.469,0.48,0.438,0.368,0.444,0.439,0.336,0.319,0.213,0.139,0.093,0.075,0.078,0.045,0.05,0.035,0.035,0.032,0.03,0.023,0.019,0.029,0.025,0.024,0.024,0.023,0.022,0.022,0.023,0.022,0.021,0.023,0.024,0.021,0.021,0.021,0.021,0.02,0.02,0.021,0.023,0.023,0.025,0.022,0.023,0.023,0.025,0.026,0.022,0.022,0.024,0.023,0.022,0.024,0.021,0.022,0.023,0.025,0.023,0.022,0.021,0.026,0.021,0.021,0.023,0.02,0.024,0.022,0.022,0.02,0.023,0.023,0.021,0.021,0.022,0.011]},"p5-distance-shotgun-middle":{"file":"sound-studies/p5-distance-shotgun-middle.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated middle position. Room reflections trail the voice.","alt":"Simulated middle position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.012,0.019,0.02,0.022,0.183,0.204,0.305,0.245,0.229,0.297,0.273,0.275,0.175,0.198,0.267,0.153,0.125,0.194,0.212,0.223,0.239,0.189,0.107,0.176,0.202,0.15,0.192,0.2,0.238,0.214,0.173,0.216,0.164,0.115,0.159,0.155,0.172,0.166,0.195,0.209,0.185,0.188,0.173,0.159,0.135,0.099,0.077,0.05,0.057,0.043,0.039,0.034,0.026,0.185,0.223,0.275,0.283,0.367,0.261,0.296,0.321,0.312,0.208,0.125,0.108,0.091,0.17,0.17,0.215,0.157,0.144,0.161,0.142,0.125,0.144,0.173,0.185,0.133,0.133,0.15,0.096,0.081,0.179,0.148,0.17,0.136,0.067,0.065,0.116,0.188,0.197,0.18,0.258,0.216,0.174,0.2,0.183,0.191,0.168,0.19,0.185,0.158,0.162,0.174,0.133,0.13,0.112,0.089,0.07,0.062,0.188,0.225,0.295,0.303,0.233,0.221,0.163,0.173,0.163,0.122,0.084,0.061,0.065,0.041,0.036,0.033,0.029,0.027,0.021,0.17,0.18,0.235,0.27,0.329,0.417,0.42,0.291,0.29,0.23,0.321,0.212,0.278,0.294,0.295,0.235,0.253,0.189,0.226,0.173,0.149,0.207,0.191,0.119,0.127,0.162,0.234,0.248,0.204,0.186,0.311,0.275,0.267,0.281,0.199,0.201,0.152,0.126,0.201,0.145,0.139,0.234,0.257,0.198,0.18,0.257,0.258,0.282,0.246,0.224,0.268,0.189,0.197,0.145,0.111,0.093,0.075,0.078,0.045,0.05,0.035,0.035,0.032,0.03,0.023,0.019,0.029,0.025,0.024,0.024,0.023,0.022,0.022,0.023,0.022,0.021,0.023,0.024,0.021,0.021,0.021,0.021,0.02,0.02,0.021,0.023,0.023,0.025,0.022,0.023,0.023,0.025,0.026,0.022,0.022,0.024,0.023,0.022,0.024,0.021,0.022,0.023,0.025,0.023,0.022,0.021,0.026,0.021,0.021,0.023,0.02,0.024,0.022,0.022,0.02,0.023,0.023,0.021,0.021,0.022,0.011]},"p5-distance-shotgun-far":{"file":"sound-studies/p5-distance-shotgun-far.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Simulated far position. Room reflections trail the voice.","alt":"Simulated far position. Room reflections trail the voice.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.012,0.019,0.02,0.022,0.068,0.112,0.205,0.183,0.26,0.226,0.195,0.212,0.176,0.13,0.188,0.139,0.126,0.111,0.128,0.176,0.166,0.167,0.108,0.098,0.123,0.122,0.192,0.171,0.138,0.16,0.174,0.151,0.138,0.114,0.1,0.092,0.109,0.092,0.117,0.191,0.123,0.147,0.119,0.136,0.137,0.1,0.077,0.05,0.057,0.043,0.039,0.034,0.026,0.068,0.161,0.244,0.218,0.267,0.187,0.206,0.254,0.282,0.15,0.125,0.108,0.077,0.083,0.094,0.151,0.126,0.113,0.121,0.106,0.122,0.103,0.091,0.117,0.126,0.121,0.094,0.079,0.081,0.101,0.124,0.116,0.078,0.068,0.063,0.074,0.088,0.099,0.13,0.197,0.178,0.13,0.155,0.127,0.157,0.114,0.13,0.156,0.102,0.105,0.114,0.13,0.108,0.089,0.089,0.067,0.057,0.079,0.13,0.22,0.223,0.178,0.178,0.156,0.153,0.148,0.109,0.075,0.061,0.065,0.041,0.036,0.033,0.029,0.027,0.021,0.066,0.121,0.144,0.172,0.213,0.309,0.306,0.243,0.29,0.23,0.275,0.111,0.17,0.235,0.236,0.223,0.2,0.175,0.151,0.108,0.148,0.164,0.139,0.119,0.121,0.111,0.137,0.161,0.164,0.169,0.198,0.199,0.198,0.251,0.199,0.201,0.151,0.125,0.151,0.077,0.112,0.166,0.164,0.172,0.158,0.174,0.165,0.22,0.205,0.151,0.192,0.168,0.147,0.147,0.129,0.093,0.075,0.078,0.045,0.05,0.035,0.035,0.032,0.03,0.023,0.019,0.029,0.025,0.024,0.024,0.023,0.022,0.022,0.023,0.022,0.021,0.023,0.024,0.021,0.021,0.021,0.021,0.02,0.02,0.021,0.023,0.023,0.025,0.022,0.023,0.023,0.025,0.026,0.022,0.022,0.024,0.023,0.022,0.024,0.021,0.022,0.023,0.025,0.023,0.022,0.021,0.026,0.021,0.021,0.023,0.02,0.024,0.022,0.022,0.02,0.023,0.023,0.021,0.021,0.022,0.011]},"p5-noise-vent":{"file":"sound-studies/p5-noise-vent.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"A steady buzz fills the pauses.","alt":"A steady buzz fills the pauses.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.039,0.164,0.176,0.171,0.359,0.346,0.346,0.282,0.267,0.267,0.34,0.287,0.224,0.232,0.335,0.2,0.164,0.351,0.3,0.313,0.258,0.179,0.182,0.295,0.307,0.295,0.165,0.317,0.36,0.277,0.268,0.254,0.257,0.176,0.259,0.278,0.273,0.348,0.326,0.221,0.328,0.267,0.248,0.246,0.159,0.182,0.153,0.164,0.17,0.151,0.165,0.151,0.162,0.357,0.387,0.325,0.285,0.369,0.366,0.339,0.328,0.245,0.295,0.206,0.187,0.181,0.333,0.351,0.279,0.299,0.245,0.282,0.266,0.178,0.296,0.331,0.34,0.176,0.243,0.285,0.19,0.184,0.307,0.282,0.287,0.237,0.175,0.186,0.221,0.334,0.351,0.304,0.324,0.175,0.276,0.246,0.259,0.282,0.302,0.316,0.222,0.246,0.248,0.253,0.189,0.185,0.249,0.175,0.188,0.165,0.335,0.33,0.332,0.323,0.324,0.248,0.202,0.207,0.179,0.216,0.161,0.166,0.163,0.162,0.173,0.166,0.165,0.165,0.164,0.376,0.344,0.349,0.341,0.383,0.356,0.375,0.303,0.157,0.256,0.281,0.346,0.381,0.325,0.288,0.284,0.254,0.185,0.303,0.32,0.165,0.267,0.315,0.177,0.194,0.312,0.373,0.306,0.292,0.209,0.348,0.362,0.394,0.326,0.153,0.163,0.158,0.173,0.313,0.276,0.215,0.311,0.337,0.226,0.231,0.384,0.346,0.344,0.263,0.283,0.295,0.271,0.248,0.219,0.18,0.166,0.175,0.166,0.16,0.161,0.164,0.166,0.162,0.16,0.168,0.17,0.168,0.191,0.173,0.147,0.155,0.169,0.171,0.157,0.181,0.166,0.15,0.172,0.173,0.163,0.151,0.165,0.184,0.172,0.166,0.155,0.169,0.161,0.158,0.159,0.174,0.164,0.154,0.165,0.17,0.187,0.185,0.157,0.155,0.162,0.167,0.161,0.168,0.175,0.174,0.174,0.167,0.17,0.171,0.163,0.184,0.177,0.159,0.163,0.178,0.17,0.155,0.149,0.167,0.13,0.043]},"p5-noise-wind":{"file":"sound-studies/p5-noise-wind.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Low gusts rumble in bursts.","alt":"Low gusts rumble in bursts.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.019,0.084,0.074,0.072,0.267,0.302,0.263,0.301,0.249,0.275,0.309,0.3,0.248,0.242,0.447,0.251,0.375,0.378,0.356,0.355,0.338,0.565,0.351,0.694,0.523,0.352,0.366,0.319,0.526,0.39,0.372,0.315,0.335,0.292,0.295,0.23,0.256,0.472,0.348,0.265,0.379,0.233,0.211,0.175,0.089,0.077,0.083,0.068,0.086,0.061,0.059,0.041,0.039,0.245,0.253,0.219,0.162,0.238,0.219,0.215,0.182,0.13,0.182,0.101,0.074,0.064,0.197,0.208,0.165,0.152,0.141,0.134,0.137,0.081,0.193,0.208,0.2,0.099,0.155,0.18,0.135,0.096,0.268,0.234,0.208,0.235,0.204,0.152,0.187,0.359,0.42,0.327,0.463,0.36,0.325,0.345,0.475,0.347,0.461,0.419,0.358,0.413,0.358,0.32,0.234,0.258,0.243,0.176,0.132,0.225,0.279,0.293,0.27,0.276,0.193,0.158,0.112,0.091,0.057,0.079,0.035,0.022,0.02,0.021,0.015,0.021,0.028,0.025,0.026,0.229,0.281,0.214,0.225,0.265,0.297,0.269,0.242,0.075,0.222,0.209,0.298,0.35,0.313,0.251,0.247,0.268,0.119,0.351,0.33,0.179,0.314,0.406,0.225,0.251,0.386,0.404,0.339,0.333,0.329,0.341,0.455,0.347,0.393,0.219,0.332,0.297,0.314,0.386,0.418,0.403,0.395,0.448,0.35,0.331,0.489,0.431,0.459,0.336,0.304,0.425,0.295,0.373,0.271,0.262,0.258,0.258,0.176,0.156,0.187,0.189,0.201,0.123,0.103,0.11,0.119,0.08,0.126,0.086,0.1,0.065,0.061,0.045,0.052,0.053,0.037,0.032,0.026,0.018,0.024,0.016,0.026,0.011,0.017,0.01,0.01,0.007,0.007,0.005,0.005,0.003,0.004,0.004,0.003,0.003,0.001,0.002,0.002,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-noise-echo":{"file":"sound-studies/p5-noise-echo.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Each phrase repeats after a delay.","alt":"Each phrase repeats after a delay.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.242,0.274,0.408,0.306,0.289,0.373,0.337,0.352,0.309,0.258,0.391,0.207,0.203,0.326,0.281,0.315,0.294,0.313,0.144,0.269,0.365,0.261,0.243,0.278,0.369,0.263,0.235,0.291,0.247,0.134,0.194,0.243,0.211,0.243,0.293,0.29,0.229,0.282,0.313,0.22,0.202,0.189,0.12,0.139,0.147,0.113,0.089,0.082,0.076,0.245,0.3,0.33,0.354,0.474,0.331,0.367,0.382,0.445,0.337,0.22,0.196,0.21,0.264,0.321,0.348,0.337,0.245,0.236,0.229,0.201,0.248,0.212,0.253,0.187,0.213,0.195,0.126,0.097,0.31,0.298,0.219,0.167,0.135,0.08,0.171,0.325,0.327,0.288,0.343,0.261,0.211,0.241,0.322,0.352,0.305,0.336,0.251,0.224,0.283,0.306,0.188,0.242,0.221,0.136,0.14,0.125,0.304,0.293,0.378,0.367,0.325,0.248,0.188,0.267,0.246,0.203,0.173,0.149,0.089,0.062,0.1,0.102,0.089,0.072,0.058,0.229,0.251,0.3,0.351,0.446,0.517,0.514,0.372,0.447,0.363,0.499,0.382,0.374,0.484,0.456,0.314,0.266,0.263,0.337,0.332,0.364,0.375,0.278,0.169,0.168,0.281,0.323,0.348,0.338,0.247,0.394,0.372,0.456,0.396,0.284,0.24,0.207,0.212,0.364,0.355,0.331,0.354,0.303,0.238,0.259,0.398,0.41,0.382,0.351,0.382,0.39,0.299,0.302,0.306,0.259,0.142,0.17,0.158,0.112,0.136,0.108,0.093,0.047,0.073,0.067,0.053,0.039,0.034,0.018,0.004,0.004,0.003,0.002,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-noise-traffic":{"file":"sound-studies/p5-noise-traffic.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"An engine rises, passes and recedes.","alt":"An engine rises, passes and recedes.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.001,0.003,0.003,0.004,0.241,0.24,0.221,0.215,0.132,0.189,0.196,0.153,0.14,0.134,0.184,0.077,0.018,0.221,0.209,0.19,0.192,0.064,0.024,0.198,0.217,0.182,0.034,0.194,0.235,0.215,0.158,0.186,0.14,0.046,0.148,0.171,0.187,0.206,0.252,0.131,0.208,0.24,0.202,0.14,0.094,0.084,0.112,0.112,0.127,0.131,0.115,0.148,0.113,0.345,0.315,0.324,0.281,0.36,0.326,0.304,0.283,0.282,0.29,0.226,0.261,0.23,0.359,0.414,0.347,0.34,0.31,0.31,0.324,0.32,0.376,0.329,0.323,0.307,0.33,0.383,0.286,0.28,0.483,0.433,0.414,0.347,0.308,0.324,0.343,0.419,0.469,0.394,0.43,0.388,0.309,0.374,0.293,0.359,0.415,0.407,0.297,0.366,0.384,0.317,0.295,0.329,0.365,0.251,0.26,0.259,0.393,0.38,0.389,0.351,0.274,0.273,0.245,0.228,0.238,0.243,0.198,0.208,0.186,0.172,0.146,0.148,0.167,0.155,0.149,0.267,0.306,0.303,0.326,0.337,0.329,0.307,0.228,0.092,0.215,0.2,0.268,0.29,0.261,0.252,0.169,0.154,0.11,0.218,0.2,0.082,0.148,0.218,0.043,0.067,0.196,0.253,0.236,0.189,0.146,0.245,0.248,0.255,0.226,0.019,0.035,0.015,0.029,0.163,0.179,0.175,0.208,0.23,0.133,0.156,0.225,0.224,0.207,0.126,0.225,0.209,0.149,0.116,0.099,0.058,0.005,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-problem-fix":{"file":"sound-studies/p5-problem-fix.mp3","duration":64,"type":"audio","source":"generated","status":"standin","name":"Vent, wind, echo and traffic. Each example repeats with the added noise removed.","alt":"Vent, wind, echo and traffic. Each example repeats with the added noise removed.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway. (Repeated eight times.)","peakRate":25,"peaks":[0.039,0.164,0.176,0.171,0.359,0.346,0.346,0.282,0.267,0.267,0.34,0.287,0.224,0.232,0.335,0.2,0.164,0.351,0.3,0.313,0.258,0.179,0.182,0.295,0.307,0.295,0.165,0.317,0.36,0.277,0.268,0.254,0.257,0.176,0.259,0.278,0.273,0.348,0.326,0.221,0.328,0.267,0.248,0.246,0.159,0.182,0.153,0.164,0.17,0.151,0.165,0.151,0.162,0.357,0.387,0.325,0.285,0.369,0.366,0.339,0.328,0.245,0.295,0.206,0.187,0.181,0.333,0.351,0.279,0.299,0.245,0.282,0.266,0.178,0.296,0.331,0.34,0.176,0.243,0.285,0.19,0.184,0.307,0.282,0.287,0.237,0.175,0.186,0.221,0.334,0.351,0.304,0.324,0.175,0.276,0.246,0.259,0.282,0.302,0.316,0.222,0.246,0.248,0.253,0.189,0.185,0.249,0.175,0.188,0.165,0.335,0.33,0.332,0.323,0.324,0.248,0.202,0.207,0.179,0.216,0.161,0.166,0.163,0.162,0.173,0.166,0.165,0.165,0.164,0.376,0.344,0.349,0.341,0.383,0.356,0.375,0.303,0.157,0.256,0.281,0.346,0.381,0.325,0.288,0.284,0.254,0.185,0.303,0.32,0.165,0.267,0.315,0.177,0.194,0.312,0.373,0.306,0.292,0.209,0.348,0.362,0.394,0.326,0.153,0.163,0.158,0.173,0.313,0.276,0.215,0.311,0.337,0.226,0.231,0.384,0.346,0.344,0.263,0.283,0.295,0.271,0.248,0.219,0.18,0.166,0.175,0.166,0.16,0.161,0.164,0.166,0.162,0.16,0.168,0.17,0.168,0.191,0.173,0.147,0.155,0.0,0.0,0.0,0.0,0.242,0.241,0.221,0.212,0.136,0.192,0.196,0.153,0.142,0.14,0.18,0.075,0.012,0.214,0.202,0.188,0.183,0.058,0.018,0.196,0.217,0.18,0.008,0.2,0.231,0.198,0.131,0.159,0.142,0.002,0.128,0.15,0.151,0.197,0.212,0.097,0.198,0.202,0.158,0.101,0.04,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.237,0.235,0.211,0.153,0.231,0.22,0.205,0.18,0.13,0.181,0.098,0.074,0.063,0.199,0.208,0.166,0.15,0.142,0.134,0.134,0.08,0.197,0.203,0.187,0.11,0.114,0.165,0.087,0.051,0.198,0.185,0.143,0.13,0.004,0.019,0.126,0.21,0.22,0.187,0.188,0.127,0.165,0.139,0.139,0.151,0.164,0.185,0.103,0.139,0.149,0.131,0.016,0.092,0.112,0.042,0.02,0.027,0.231,0.212,0.199,0.208,0.175,0.139,0.09,0.068,0.056,0.075,0.028,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.213,0.235,0.199,0.206,0.244,0.241,0.238,0.195,0.004,0.158,0.148,0.223,0.245,0.24,0.211,0.144,0.123,0.085,0.195,0.175,0.062,0.13,0.194,0.021,0.072,0.191,0.236,0.232,0.183,0.145,0.234,0.237,0.241,0.232,0.021,0.034,0.008,0.027,0.166,0.174,0.178,0.204,0.228,0.131,0.154,0.224,0.223,0.204,0.123,0.222,0.208,0.147,0.116,0.099,0.057,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.019,0.084,0.074,0.072,0.267,0.302,0.263,0.301,0.249,0.275,0.309,0.3,0.248,0.242,0.447,0.251,0.375,0.378,0.356,0.355,0.338,0.565,0.351,0.694,0.523,0.352,0.366,0.319,0.526,0.39,0.372,0.315,0.335,0.292,0.295,0.23,0.256,0.472,0.348,0.265,0.379,0.233,0.211,0.175,0.089,0.077,0.083,0.068,0.086,0.061,0.059,0.041,0.039,0.245,0.253,0.219,0.162,0.238,0.219,0.215,0.182,0.13,0.182,0.101,0.074,0.064,0.197,0.208,0.165,0.152,0.141,0.134,0.137,0.081,0.193,0.208,0.2,0.099,0.155,0.18,0.135,0.096,0.268,0.234,0.208,0.235,0.204,0.152,0.187,0.359,0.42,0.327,0.463,0.36,0.325,0.345,0.475,0.347,0.461,0.419,0.358,0.413,0.358,0.32,0.234,0.258,0.243,0.176,0.132,0.225,0.279,0.293,0.27,0.276,0.193,0.158,0.112,0.091,0.057,0.079,0.035,0.022,0.02,0.021,0.015,0.021,0.028,0.025,0.026,0.229,0.281,0.214,0.225,0.265,0.297,0.269,0.242,0.075,0.222,0.209,0.298,0.35,0.313,0.251,0.247,0.268,0.119,0.351,0.33,0.179,0.314,0.406,0.225,0.251,0.386,0.404,0.339,0.333,0.329,0.341,0.455,0.347,0.393,0.219,0.332,0.297,0.314,0.386,0.418,0.403,0.395,0.448,0.35,0.331,0.489,0.431,0.459,0.336,0.304,0.425,0.295,0.373,0.271,0.262,0.258,0.258,0.176,0.156,0.187,0.189,0.201,0.123,0.103,0.11,0.119,0.08,0.126,0.086,0.1,0.065,0.0,0.0,0.0,0.0,0.242,0.241,0.221,0.212,0.136,0.192,0.196,0.153,0.142,0.14,0.18,0.075,0.012,0.214,0.202,0.188,0.183,0.058,0.018,0.196,0.217,0.18,0.008,0.2,0.231,0.198,0.131,0.159,0.142,0.002,0.128,0.15,0.151,0.197,0.212,0.097,0.198,0.202,0.158,0.101,0.04,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.237,0.235,0.211,0.153,0.231,0.22,0.205,0.18,0.13,0.181,0.098,0.074,0.063,0.199,0.208,0.166,0.15,0.142,0.134,0.134,0.08,0.197,0.203,0.187,0.11,0.114,0.165,0.087,0.051,0.198,0.185,0.143,0.13,0.004,0.019,0.126,0.21,0.22,0.187,0.188,0.127,0.165,0.139,0.139,0.151,0.164,0.185,0.103,0.139,0.149,0.131,0.016,0.092,0.112,0.042,0.02,0.027,0.231,0.212,0.199,0.208,0.175,0.139,0.09,0.068,0.056,0.075,0.028,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.213,0.235,0.199,0.206,0.244,0.241,0.238,0.195,0.004,0.158,0.148,0.223,0.245,0.24,0.211,0.144,0.123,0.085,0.195,0.175,0.062,0.13,0.194,0.021,0.072,0.191,0.236,0.232,0.183,0.145,0.234,0.237,0.241,0.232,0.021,0.034,0.008,0.027,0.166,0.174,0.178,0.204,0.228,0.131,0.154,0.224,0.223,0.204,0.123,0.222,0.208,0.147,0.116,0.099,0.057,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.242,0.274,0.408,0.306,0.289,0.373,0.337,0.352,0.309,0.258,0.391,0.207,0.203,0.326,0.281,0.315,0.294,0.313,0.144,0.269,0.365,0.261,0.243,0.278,0.369,0.263,0.235,0.291,0.247,0.134,0.194,0.243,0.211,0.243,0.293,0.29,0.229,0.282,0.313,0.22,0.202,0.189,0.12,0.139,0.147,0.113,0.089,0.082,0.076,0.245,0.3,0.33,0.354,0.474,0.331,0.367,0.382,0.445,0.337,0.22,0.196,0.21,0.264,0.321,0.348,0.337,0.245,0.236,0.229,0.201,0.248,0.212,0.253,0.187,0.213,0.195,0.126,0.097,0.31,0.298,0.219,0.167,0.135,0.08,0.171,0.325,0.327,0.288,0.343,0.261,0.211,0.241,0.322,0.352,0.305,0.336,0.251,0.224,0.283,0.306,0.188,0.242,0.221,0.136,0.14,0.125,0.304,0.293,0.378,0.367,0.325,0.248,0.188,0.267,0.246,0.203,0.173,0.149,0.089,0.062,0.1,0.102,0.089,0.072,0.058,0.229,0.251,0.3,0.351,0.446,0.517,0.514,0.372,0.447,0.363,0.499,0.382,0.374,0.484,0.456,0.314,0.266,0.263,0.337,0.332,0.364,0.375,0.278,0.169,0.168,0.281,0.323,0.348,0.338,0.247,0.394,0.372,0.456,0.396,0.284,0.24,0.207,0.212,0.364,0.355,0.331,0.354,0.303,0.238,0.259,0.398,0.41,0.382,0.351,0.382,0.39,0.299,0.302,0.306,0.259,0.142,0.17,0.158,0.112,0.136,0.108,0.093,0.047,0.073,0.067,0.053,0.039,0.034,0.018,0.004,0.004,0.0,0.0,0.0,0.0,0.242,0.241,0.221,0.212,0.136,0.192,0.196,0.153,0.142,0.14,0.18,0.075,0.012,0.214,0.202,0.188,0.183,0.058,0.018,0.196,0.217,0.18,0.008,0.2,0.231,0.198,0.131,0.159,0.142,0.002,0.128,0.15,0.151,0.197,0.212,0.097,0.198,0.202,0.158,0.101,0.04,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.237,0.235,0.211,0.153,0.231,0.22,0.205,0.18,0.13,0.181,0.098,0.074,0.063,0.199,0.208,0.166,0.15,0.142,0.134,0.134,0.08,0.197,0.203,0.187,0.11,0.114,0.165,0.087,0.051,0.198,0.185,0.143,0.13,0.004,0.019,0.126,0.21,0.22,0.187,0.188,0.127,0.165,0.139,0.139,0.151,0.164,0.185,0.103,0.139,0.149,0.131,0.016,0.092,0.112,0.042,0.02,0.027,0.231,0.212,0.199,0.208,0.175,0.139,0.09,0.068,0.056,0.075,0.028,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.213,0.235,0.199,0.206,0.244,0.241,0.238,0.195,0.004,0.158,0.148,0.223,0.245,0.24,0.211,0.144,0.123,0.085,0.195,0.175,0.062,0.13,0.194,0.021,0.072,0.191,0.236,0.232,0.183,0.145,0.234,0.237,0.241,0.232,0.021,0.034,0.008,0.027,0.166,0.174,0.178,0.204,0.228,0.131,0.154,0.224,0.223,0.204,0.123,0.222,0.208,0.147,0.116,0.099,0.057,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.003,0.003,0.004,0.241,0.24,0.221,0.215,0.132,0.189,0.196,0.153,0.14,0.134,0.184,0.077,0.018,0.221,0.209,0.19,0.192,0.064,0.024,0.198,0.217,0.182,0.034,0.194,0.235,0.215,0.158,0.186,0.14,0.046,0.148,0.171,0.187,0.206,0.252,0.131,0.208,0.24,0.202,0.14,0.094,0.084,0.112,0.112,0.127,0.131,0.115,0.148,0.113,0.345,0.315,0.324,0.281,0.36,0.326,0.304,0.283,0.282,0.29,0.226,0.261,0.23,0.359,0.414,0.347,0.34,0.31,0.31,0.324,0.32,0.376,0.329,0.323,0.307,0.33,0.383,0.286,0.28,0.483,0.433,0.414,0.347,0.308,0.324,0.343,0.419,0.469,0.394,0.43,0.388,0.309,0.374,0.293,0.359,0.415,0.407,0.297,0.366,0.384,0.317,0.295,0.329,0.365,0.251,0.26,0.259,0.393,0.38,0.389,0.351,0.274,0.273,0.245,0.228,0.238,0.243,0.198,0.208,0.186,0.172,0.146,0.148,0.167,0.155,0.149,0.267,0.306,0.303,0.326,0.337,0.329,0.307,0.228,0.092,0.215,0.2,0.268,0.29,0.261,0.252,0.169,0.154,0.11,0.218,0.2,0.082,0.148,0.218,0.043,0.067,0.196,0.253,0.236,0.189,0.146,0.245,0.248,0.255,0.226,0.019,0.035,0.015,0.029,0.163,0.179,0.175,0.208,0.23,0.133,0.156,0.225,0.224,0.207,0.126,0.225,0.209,0.149,0.116,0.099,0.058,0.005,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.242,0.241,0.221,0.212,0.136,0.192,0.196,0.153,0.142,0.14,0.18,0.075,0.012,0.214,0.202,0.188,0.183,0.058,0.018,0.196,0.217,0.18,0.008,0.2,0.231,0.198,0.131,0.159,0.142,0.002,0.128,0.15,0.151,0.197,0.212,0.097,0.198,0.202,0.158,0.101,0.04,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.237,0.235,0.211,0.153,0.231,0.22,0.205,0.18,0.13,0.181,0.098,0.074,0.063,0.199,0.208,0.166,0.15,0.142,0.134,0.134,0.08,0.197,0.203,0.187,0.11,0.114,0.165,0.087,0.051,0.198,0.185,0.143,0.13,0.004,0.019,0.126,0.21,0.22,0.187,0.188,0.127,0.165,0.139,0.139,0.151,0.164,0.185,0.103,0.139,0.149,0.131,0.016,0.092,0.112,0.042,0.02,0.027,0.231,0.212,0.199,0.208,0.175,0.139,0.09,0.068,0.056,0.075,0.028,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.213,0.235,0.199,0.206,0.244,0.241,0.238,0.195,0.004,0.158,0.148,0.223,0.245,0.24,0.211,0.144,0.123,0.085,0.195,0.175,0.062,0.13,0.194,0.021,0.072,0.191,0.236,0.232,0.183,0.145,0.234,0.237,0.241,0.232,0.021,0.034,0.008,0.027,0.166,0.174,0.178,0.204,0.228,0.131,0.154,0.224,0.223,0.204,0.123,0.222,0.208,0.147,0.116,0.099,0.057,0.005,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-gain-low":{"file":"sound-studies/p5-gain-low.wav","duration":8,"type":"audio","source":"generated","status":"standin","name":"Low peaks.","alt":"Low peaks.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.108,0.108,0.099,0.095,0.061,0.086,0.088,0.069,0.064,0.063,0.081,0.034,0.005,0.096,0.091,0.084,0.082,0.026,0.008,0.088,0.097,0.081,0.004,0.09,0.103,0.089,0.059,0.071,0.063,0.001,0.057,0.067,0.068,0.088,0.095,0.044,0.089,0.09,0.071,0.045,0.018,0.002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.106,0.105,0.095,0.069,0.104,0.099,0.092,0.08,0.058,0.081,0.044,0.033,0.028,0.089,0.093,0.074,0.067,0.063,0.06,0.06,0.036,0.088,0.091,0.084,0.049,0.051,0.074,0.039,0.023,0.089,0.083,0.064,0.058,0.002,0.009,0.056,0.094,0.098,0.084,0.084,0.057,0.074,0.062,0.062,0.068,0.073,0.083,0.046,0.062,0.067,0.059,0.007,0.041,0.05,0.019,0.009,0.012,0.103,0.095,0.089,0.093,0.079,0.062,0.04,0.03,0.025,0.034,0.012,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.096,0.105,0.089,0.092,0.109,0.108,0.106,0.088,0.002,0.071,0.066,0.1,0.11,0.107,0.095,0.065,0.055,0.038,0.087,0.078,0.028,0.058,0.087,0.01,0.032,0.086,0.106,0.104,0.082,0.065,0.105,0.106,0.108,0.104,0.009,0.015,0.004,0.012,0.075,0.078,0.08,0.091,0.102,0.059,0.069,0.101,0.1,0.091,0.055,0.099,0.093,0.066,0.052,0.044,0.025,0.002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-gain-good":{"file":"sound-studies/p5-gain-good.wav","duration":8,"type":"audio","source":"generated","status":"standin","name":"Speech peaks at \u22126 dBFS.","alt":"Speech peaks at \u22126 dBFS.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.493,0.49,0.451,0.432,0.278,0.392,0.4,0.311,0.289,0.284,0.368,0.154,0.025,0.437,0.412,0.383,0.373,0.118,0.037,0.4,0.441,0.366,0.016,0.407,0.47,0.404,0.268,0.324,0.289,0.004,0.26,0.306,0.308,0.401,0.432,0.198,0.403,0.41,0.321,0.206,0.082,0.01,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.484,0.479,0.43,0.312,0.471,0.448,0.417,0.366,0.265,0.368,0.199,0.151,0.129,0.405,0.424,0.338,0.305,0.288,0.273,0.272,0.163,0.401,0.414,0.38,0.224,0.232,0.336,0.178,0.105,0.404,0.376,0.291,0.265,0.008,0.039,0.256,0.427,0.447,0.38,0.383,0.259,0.337,0.282,0.284,0.307,0.334,0.376,0.209,0.283,0.304,0.268,0.033,0.187,0.229,0.086,0.04,0.054,0.47,0.431,0.405,0.425,0.357,0.283,0.183,0.138,0.114,0.154,0.056,0.003,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0.434,0.478,0.406,0.42,0.496,0.49,0.484,0.398,0.008,0.322,0.302,0.453,0.5,0.488,0.431,0.294,0.251,0.174,0.398,0.357,0.126,0.264,0.396,0.044,0.147,0.39,0.481,0.473,0.374,0.295,0.477,0.483,0.491,0.472,0.043,0.068,0.016,0.056,0.339,0.355,0.363,0.416,0.464,0.267,0.314,0.457,0.455,0.416,0.251,0.452,0.423,0.3,0.237,0.201,0.115,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p5-gain-clipped":{"file":"sound-studies/p5-gain-clipped.wav","duration":8,"type":"audio","source":"generated","status":"standin","name":"Loud syllables flatten at full scale.","alt":"Loud syllables flatten at full scale.","transcript":"I reach for the book on the table. A loose crease makes this page easy to find. The note tells me to come back through the hallway.","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.247,1.0,1.0,1.0,1.0,1.0,0.373,1.0,1.0,1.0,0.16,1.0,1.0,1.0,1.0,1.0,1.0,0.044,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.817,0.098,0.006,0.007,0.007,0.008,0.008,0.007,0.008,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.085,0.394,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.328,1.0,1.0,0.863,0.398,0.543,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.562,0.027,0.008,0.007,0.008,0.008,0.007,0.007,0.008,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.08,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.438,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.428,0.683,0.163,0.56,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.104,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-interview-low":{"file":"sound-studies/p9-interview-low.mp3","duration":2,"type":"audio","source":"generated","status":"standin","name":"First sentence at low level.","alt":"First sentence at low level.","transcript":"I reach for the book on the table.","peakRate":25,"peaks":[0.0,0.0,0.16,0.159,0.146,0.14,0.09,0.127,0.13,0.101,0.094,0.092,0.119,0.05,0.008,0.142,0.134,0.124,0.121,0.038,0.012,0.13,0.143,0.119,0.005,0.132,0.153,0.131,0.087,0.105,0.094,0.001,0.085,0.099,0.1,0.13,0.14,0.064,0.131,0.133,0.104,0.067,0.027,0.003,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-interview-good":{"file":"sound-studies/p9-interview-good.mp3","duration":2,"type":"audio","source":"generated","status":"standin","name":"First sentence at good level.","alt":"First sentence at good level.","transcript":"I reach for the book on the table.","peakRate":25,"peaks":[0.0,0.0,0.439,0.436,0.401,0.384,0.247,0.349,0.356,0.277,0.258,0.253,0.327,0.137,0.022,0.389,0.367,0.341,0.332,0.105,0.033,0.356,0.393,0.326,0.014,0.363,0.418,0.36,0.239,0.288,0.257,0.004,0.232,0.273,0.275,0.357,0.384,0.177,0.359,0.366,0.286,0.184,0.073,0.009,0.001,0.001,0.001,0.001,0.0,0.0]},"p9-interview-loud":{"file":"sound-studies/p9-interview-loud.mp3","duration":2,"type":"audio","source":"generated","status":"standin","name":"First sentence at loud level.","alt":"First sentence at loud level.","transcript":"I reach for the book on the table.","peakRate":25,"peaks":[0.0,0.0,0.8,0.796,0.732,0.701,0.451,0.636,0.649,0.506,0.47,0.462,0.597,0.249,0.04,0.709,0.669,0.622,0.606,0.192,0.061,0.649,0.717,0.595,0.026,0.662,0.763,0.656,0.435,0.526,0.469,0.007,0.423,0.497,0.501,0.651,0.701,0.322,0.654,0.667,0.522,0.335,0.133,0.016,0.001,0.001,0.001,0.001,0.0,0.0]},"p9-four-cuts":{"file":"sound-studies/p9-four-cuts.mp3","duration":8,"type":"audio","source":"generated","status":"standin","name":"Third sentence jumps louder.","alt":"Third sentence jumps louder.","transcript":"I reach for the book on the table. (Repeated four times.)","peakRate":25,"peaks":[0.0,0.0,0.29,0.288,0.265,0.254,0.163,0.231,0.235,0.183,0.17,0.167,0.216,0.09,0.015,0.257,0.242,0.225,0.22,0.07,0.022,0.235,0.26,0.216,0.009,0.24,0.276,0.238,0.158,0.191,0.17,0.003,0.153,0.18,0.182,0.236,0.254,0.117,0.237,0.242,0.189,0.122,0.048,0.006,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.29,0.288,0.265,0.254,0.163,0.231,0.235,0.183,0.17,0.167,0.216,0.09,0.015,0.257,0.242,0.225,0.22,0.07,0.022,0.235,0.26,0.216,0.009,0.24,0.276,0.238,0.158,0.191,0.17,0.003,0.153,0.18,0.182,0.236,0.254,0.117,0.237,0.242,0.189,0.122,0.048,0.006,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.82,0.816,0.75,0.718,0.462,0.652,0.666,0.518,0.482,0.473,0.612,0.256,0.041,0.727,0.685,0.637,0.621,0.197,0.062,0.666,0.735,0.61,0.027,0.678,0.782,0.673,0.446,0.539,0.48,0.007,0.433,0.51,0.514,0.668,0.719,0.33,0.67,0.683,0.535,0.344,0.136,0.016,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.29,0.288,0.265,0.254,0.163,0.231,0.235,0.183,0.17,0.167,0.216,0.09,0.015,0.257,0.242,0.225,0.22,0.07,0.022,0.235,0.26,0.216,0.009,0.24,0.276,0.238,0.158,0.191,0.17,0.003,0.153,0.18,0.182,0.236,0.254,0.117,0.237,0.242,0.189,0.122,0.048,0.006,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-pop":{"file":"sound-studies/p9-pop.wav","duration":2,"type":"audio","source":"generated","status":"standin","name":"Tone starts and ends abruptly.","alt":"Tone starts and ends abruptly.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-fade":{"file":"sound-studies/p9-fade.wav","duration":2,"type":"audio","source":"generated","status":"standin","name":"Tone fades in and out.","alt":"Tone fades in and out.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.035,0.084,0.131,0.18,0.227,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.227,0.18,0.131,0.084,0.035,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-four-problems":{"file":"sound-studies/p9-four-problems.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Distortion, competing music, abrupt tone, then a loudness jump.","alt":"Distortion, competing music, abrupt tone, then a loudness jump.","transcript":"I reach for the book on the table. (Twice, then a tone, then twice more.)","peakRate":25,"peaks":[0.0,0.0,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.151,0.42,0.42,0.42,0.42,0.42,0.227,0.42,0.42,0.42,0.097,0.42,0.42,0.42,0.42,0.42,0.42,0.027,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.06,0.003,0.004,0.004,0.005,0.0,0.0,0.454,0.353,0.412,0.454,0.446,0.348,0.401,0.297,0.37,0.332,0.319,0.329,0.302,0.261,0.243,0.417,0.44,0.248,0.212,0.144,0.102,0.148,0.129,0.368,0.385,0.362,0.372,0.337,0.309,0.28,0.259,0.425,0.365,0.307,0.248,0.224,0.236,0.161,0.271,0.434,0.439,0.411,0.343,0.359,0.326,0.252,0.416,0.446,0.365,0.311,0.0,0.0,0.0,0.0,0.0,0.0,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.24,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.14,0.139,0.128,0.123,0.079,0.111,0.114,0.089,0.082,0.081,0.104,0.044,0.007,0.124,0.117,0.109,0.106,0.034,0.011,0.114,0.125,0.104,0.005,0.116,0.133,0.115,0.076,0.092,0.082,0.001,0.074,0.087,0.088,0.114,0.123,0.056,0.114,0.117,0.091,0.059,0.023,0.003,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.67,0.666,0.613,0.587,0.378,0.533,0.544,0.424,0.393,0.387,0.5,0.209,0.034,0.594,0.56,0.521,0.507,0.161,0.051,0.544,0.6,0.499,0.022,0.554,0.639,0.55,0.364,0.441,0.393,0.006,0.354,0.417,0.42,0.546,0.587,0.27,0.548,0.558,0.437,0.281,0.111,0.013,0.001,0.001,0.001,0.001,0.0,0.0]},"p9-performance-camera":{"file":"sound-studies/p9-performance-camera.wav","duration":8,"type":"audio","source":"generated","status":"standin","name":"Clap at 1.00 seconds, then two lines with a pause.","alt":"Clap at 1.00 seconds, then two lines with a pause.","transcript":"I reach for the book on the table. (Twice.)","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.82,0.104,0.024,0.002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.36,0.358,0.329,0.315,0.203,0.286,0.292,0.228,0.211,0.208,0.269,0.112,0.018,0.319,0.301,0.28,0.273,0.087,0.027,0.292,0.322,0.268,0.012,0.298,0.343,0.295,0.196,0.237,0.211,0.003,0.19,0.224,0.225,0.293,0.315,0.145,0.294,0.3,0.235,0.151,0.06,0.007,0.0,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.36,0.358,0.329,0.315,0.203,0.286,0.292,0.228,0.211,0.208,0.269,0.112,0.018,0.319,0.301,0.28,0.273,0.087,0.027,0.292,0.322,0.268,0.012,0.298,0.343,0.295,0.196,0.237,0.211,0.003,0.19,0.224,0.225,0.293,0.315,0.145,0.294,0.3,0.235,0.151,0.06,0.007,0.0,0.001,0.001,0.001,0.0,0.0,0.0,0.0]},"p9-performance-recorder":{"file":"sound-studies/p9-performance-recorder.wav","duration":8,"type":"audio","source":"generated","status":"standin","name":"Clap at 1.20 seconds, then two lines with a pause.","alt":"Clap at 1.20 seconds, then two lines with a pause.","transcript":"I reach for the book on the table. (Twice.)","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.82,0.104,0.024,0.002,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.36,0.358,0.329,0.315,0.203,0.286,0.292,0.228,0.211,0.208,0.269,0.112,0.018,0.319,0.301,0.28,0.273,0.087,0.027,0.292,0.322,0.268,0.012,0.298,0.343,0.295,0.196,0.237,0.211,0.003,0.19,0.224,0.225,0.293,0.315,0.145,0.294,0.3,0.235,0.151,0.06,0.007,0.0,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.36,0.358,0.329,0.315,0.203,0.286,0.292,0.228,0.211,0.208,0.269,0.112,0.018,0.319,0.301,0.28,0.273,0.087,0.027,0.292,0.322,0.268,0.012,0.298,0.343,0.295,0.196,0.237,0.211,0.003,0.19,0.224,0.225,0.293,0.315,0.145,0.294,0.3,0.235,0.151,0.06,0.007,0.0,0.001,0.001]},"p9-join-cut":{"file":"sound-studies/p9-join-cut.mp3","duration":8,"type":"audio","source":"generated","status":"standin","name":"At four seconds the first passage cuts straight to the next.","alt":"At four seconds the first passage cuts straight to the next.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.045,0.101,0.162,0.207,0.237,0.28,0.427,0.39,0.314,0.252,0.216,0.178,0.154,0.134,0.4,0.387,0.406,0.374,0.363,0.331,0.294,0.314,0.453,0.388,0.334,0.285,0.271,0.249,0.205,0.221,0.221,0.169,0.12,0.087,0.067,0.057,0.028,0.425,0.455,0.431,0.397,0.37,0.351,0.322,0.277,0.275,0.346,0.336,0.32,0.292,0.264,0.248,0.232,0.406,0.393,0.245,0.157,0.135,0.106,0.123,0.083,0.384,0.376,0.372,0.35,0.302,0.304,0.276,0.246,0.434,0.357,0.3,0.237,0.207,0.172,0.156,0.294,0.416,0.403,0.38,0.348,0.328,0.315,0.27,0.433,0.431,0.388,0.347,0.294,0.286,0.263,0.232,0.246,0.185,0.311,0.28,0.365,0.342,0.352,0.312,0.246,0.242,0.204,0.408,0.357,0.273,0.162,0.113,0.101,0.115,0.075,0.396,0.391,0.351,0.342,0.318,0.294,0.279,0.244,0.399,0.346,0.283,0.215,0.174,0.15,0.156,0.292,0.427,0.399,0.431,0.362,0.324,0.327,0.282,0.43,0.406,0.331,0.313,0.285,0.244,0.23,0.246,0.274,0.209,0.171,0.131,0.09,0.082,0.062,0.027,0.457,0.397,0.423,0.363,0.361,0.354,0.324,0.306,0.385,0.373,0.359,0.327,0.318,0.274,0.242,0.404,0.402,0.294,0.205,0.138,0.111,0.116,0.103,0.254,0.393,0.37,0.357,0.318,0.294,0.277,0.251,0.43,0.359,0.277,0.169,0.097,0.054,0.015,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-join-blend":{"file":"sound-studies/p9-join-blend.mp3","duration":8,"type":"audio","source":"generated","status":"standin","name":"The two passages overlap and trade levels around four seconds.","alt":"The two passages overlap and trade levels around four seconds.","transcript":"","peakRate":25,"peaks":[0.0,0.0,0.0,0.0,0.0,0.0,0.045,0.101,0.162,0.207,0.237,0.28,0.427,0.39,0.314,0.252,0.216,0.178,0.154,0.134,0.4,0.387,0.406,0.374,0.363,0.331,0.294,0.314,0.453,0.388,0.334,0.285,0.271,0.249,0.205,0.221,0.221,0.169,0.12,0.087,0.067,0.057,0.028,0.425,0.455,0.431,0.397,0.37,0.351,0.322,0.277,0.275,0.346,0.336,0.32,0.292,0.264,0.248,0.232,0.406,0.393,0.245,0.157,0.135,0.106,0.123,0.083,0.384,0.376,0.372,0.35,0.302,0.304,0.276,0.246,0.434,0.357,0.3,0.237,0.207,0.172,0.156,0.294,0.416,0.403,0.38,0.348,0.328,0.315,0.27,0.433,0.431,0.388,0.347,0.289,0.287,0.236,0.205,0.241,0.175,0.215,0.178,0.249,0.275,0.295,0.302,0.246,0.242,0.204,0.408,0.357,0.273,0.162,0.113,0.101,0.115,0.075,0.396,0.391,0.351,0.342,0.318,0.294,0.279,0.244,0.399,0.346,0.283,0.215,0.174,0.15,0.156,0.292,0.427,0.399,0.431,0.362,0.324,0.327,0.282,0.43,0.406,0.331,0.313,0.285,0.244,0.23,0.246,0.274,0.209,0.171,0.131,0.09,0.082,0.062,0.027,0.457,0.397,0.423,0.363,0.361,0.354,0.324,0.306,0.385,0.373,0.359,0.327,0.318,0.274,0.242,0.404,0.402,0.294,0.205,0.138,0.111,0.116,0.103,0.254,0.393,0.37,0.357,0.318,0.294,0.277,0.251,0.43,0.359,0.277,0.169,0.097,0.054,0.015,0.0,0.0,0.0,0.0,0.0,0.0]},"p9-street":{"file":"sound-studies/p9-street.mp3","duration":10,"type":"audio","source":"generated","status":"standin","name":"Keys and drums with passing engine noise.","alt":"Keys and drums with passing engine noise.","transcript":"","peakRate":25,"peaks":[0.456,0.365,0.417,0.391,0.384,0.333,0.369,0.289,0.354,0.375,0.334,0.322,0.271,0.28,0.258,0.421,0.387,0.252,0.176,0.124,0.109,0.115,0.078,0.378,0.402,0.356,0.344,0.338,0.307,0.266,0.279,0.429,0.356,0.306,0.234,0.201,0.178,0.178,0.222,0.416,0.442,0.411,0.367,0.362,0.365,0.257,0.429,0.494,0.401,0.38,0.343,0.285,0.272,0.236,0.201,0.277,0.225,0.223,0.187,0.168,0.181,0.179,0.537,0.562,0.55,0.473,0.459,0.476,0.414,0.366,0.377,0.452,0.457,0.419,0.372,0.383,0.319,0.395,0.502,0.364,0.335,0.285,0.315,0.267,0.336,0.34,0.612,0.583,0.416,0.499,0.465,0.307,0.501,0.629,0.604,0.327,0.379,0.415,0.427,0.391,0.261,0.481,0.505,0.515,0.498,0.47,0.467,0.369,0.381,0.585,0.485,0.523,0.388,0.367,0.37,0.333,0.304,0.322,0.277,0.246,0.184,0.171,0.176,0.14,0.124,0.532,0.56,0.48,0.467,0.414,0.358,0.301,0.341,0.391,0.397,0.403,0.355,0.285,0.292,0.234,0.377,0.37,0.268,0.169,0.154,0.144,0.142,0.113,0.388,0.424,0.375,0.341,0.337,0.296,0.294,0.25,0.391,0.347,0.275,0.225,0.185,0.184,0.154,0.249,0.424,0.399,0.429,0.362,0.328,0.326,0.292,0.431,0.422,0.347,0.326,0.286,0.265,0.234,0.247,0.217,0.275,0.171,0.135,0.095,0.083,0.07,0.045,0.458,0.406,0.422,0.389,0.361,0.354,0.326,0.305,0.344,0.385,0.359,0.34,0.318,0.274,0.242,0.238,0.404,0.294,0.217,0.152,0.126,0.094,0.116,0.25,0.393,0.385,0.366,0.341,0.318,0.277,0.251,0.43,0.412,0.299,0.23,0.208,0.16,0.166,0.13,0.346,0.431,0.418,0.386,0.367,0.348,0.29,0.293,0.438,0.437,0.369,0.322,0.295,0.24,0.208,0.165,0.161,0.126,0.102,0.049,0.026,0.016,0.006,0.002]}})) {
  window.TEXTBOOK_MEDIA[id] = { ...window.TEXTBOOK_MEDIA[id], ...study };
}

// Photo plates, drawn boards and short offline edits. All subjects in the new plates are fictional.
// Keep existing IDs and event times so the class exercises and previously saved timelines still open.
(() => {
  const M = window.TEXTBOOK_MEDIA;
  const sheets = {
    moves: ['A camera waits at the left end of a slider in front of a seated subject.', 'The camera is now at the right end of the same rail.', 'The lens blades surround a large opening.', 'Blades close around a very small opening.'],
    studio: ['An interview subject sits to the left of a bright window.', 'Two people on a gym floor face each other with hands extended.', 'A blue book sits on a library table beside a red mug and empty chair.', 'The reader sits at the same table with both hands on the book.'],
    race: ['A stopwatch hand points to the right.', 'A runner in white shoes sprints on a red track.', 'The red stopwatch hand approaches the top of the dial.', 'A fingertip traces a sharp crease across a sheet of paper.'],
    details: ['Blue drops spread in a beaker of water.', 'A chain of brightly colored paper links.', 'Audience members applaud in a theater.', 'An empty microphone stand onstage under one light.'],
    key: ['A speaker faces the camera against a mural.', 'The speaker holds a brass key near her waist.', 'One hand points at the brass key.', 'The speaker leans toward the camera to examine the key.'],
    lunch: ['Two friends at lunch look down at their phones.', 'One friend looks up and waits for an answer.', 'Two phones lie face down between the lunch trays.', 'The friends make eye contact and laugh.'],
    kit: ['Removable tripod plate with a mounting screw between two grip strips.', 'Tripod head with an empty mounting channel and a long pan handle.', 'A flip lock on the telescoping section of a tripod leg.', 'Camera mounted on a tripod with three feet spread on a level floor.'],
    history: ['Model of a slotted zoetrope drum with horse drawings around its inner edge.', 'Light travels from a film projector lens toward a screen.', 'A pianist plays beside the screen while a seated audience watches a silent film.', 'Perforated film strips meet at the cutting edge of a splicer.'],
    reel: ['A hand-cranked film camera on a wooden tripod.', 'An operator balances a tape camcorder on one shoulder.', 'A phone held horizontally with the lenses uncovered.', 'Two tape decks with separate monitors showing different sailboat shots.'],
    walk: ['A student in yellow strides right past rows of lockers.', 'The student approaches a door at the right edge of the hallway.', 'The same student enters from the left and walks right along a path.', 'A skateboarder moves right with open space ahead.'],
    clap: ['Hands held wide apart.', 'A narrow strip of space separates the palms.', 'The palms touch.', 'Hands separate again after the clap.'],
    music: ['Tight angle on a singer at the microphone.', 'The tight angle keeps the face visible and leaves the arms out of view.', 'A pop filter obscures the face in the wider take.', 'The wider take shows the singer pointing right.'],
    montage: ['Heavy boots descend concrete steps.', 'A group scatters across the plaza below the steps.', 'A friend with a backpack leaves through an open door.', 'Two human shadows angle away from each other.'],
    board: ['Storyboard panel showing a reader at a library table.', 'Storyboard close-up of hands opening a book with a note inside.', 'Drawn insert of a hand reaching for the note.', 'Drawn close-up of the reader looking up in surprise.'],
    swap: ['A performer stands beside a white mug.', 'A sunflower in a glass vase takes the place of the mug.', 'A camera points toward a seated doll on a table.', 'A hand suspends the doll above the table on threads.'],
    storage: ['Memory card, USB flash drive and portable external drive, left to right.', 'A laptop and flash drive share the same bag.', 'The camera operator wears headphones while recording an interview.', 'An outdoor boom operator uses a furry windscreen above a speaker.'],
    mural: ['Interview with the mural artist framed to the right.', 'Close view of the artist facing the camera.', 'An artist paints a large orange arc on a pale mural.', 'Two other people appear behind the mural artist.']
  };
  for (const [group, descriptions] of Object.entries(sheets)) descriptions.forEach((alt, i) => {
    const id = group + '-' + (i + 1);
    M[id] = {file:'visuals/' + id + '.webp', w:816, h:459, type:'photo', source:'generated', status:'draft', alt};
  });
  M['window-wall'] = {file:'visuals/window.webp', w:1680, h:560, type:'photo', source:'generated', status:'draft', alt:'A bright window in the center of a dark wall.'};
  for (const [id, file, alt] of [
    ['p2-strong-psa','psa-strong','Silent photo sequence. A friend waits for an answer. The two put their phones face down and talk.'],
    ['p2-weak-psa','psa-weak','Silent photo sequence with opening credits, repeated phone shots and the closing line Be responsible.'],
    ['p8-sync-clap','clap','Stepped photo study. Palms first touch on the click at two seconds.'],
    ['p8-cough','interruption','A reader reaches for the book. A one-second cough interrupts the action before the note appears.'],
    ['p10-performance-a','take-a','Two held performance frames. The close angle shows the face but misses the pointing hand.'],
    ['p10-performance-b','take-b','Two held performance frames. At three seconds the singer leans past the pop filter and points right.'],
    ['p10-montage-study','montage','Boots and a scattering group alternate in progressively shorter shots.'],
    ['p10-music-images','lyric','A singer at a microphone, a departing friend and two diverging shadows.'],
    ['p10-four-transitions','transitions','The same desk changes from closed book to open book by cut, dissolve, fade through black and wipe.'],
    ['p10-rough-edit','rough','A desk scene with an abrupt jump, a wipe and an unrelated soccer shot over a line about a book.']
  ]) {
    Object.assign(M[id], {file:'visuals/'+file+'.mp4',poster:'visuals/'+file+'.jpg',w:1280,h:720,fps:24,alt,
      credit:['rough','interruption'].includes(file) ? 'Vince Doud · The Note with simulated study inserts' : 'Generated teaching study'});
  }
  M['p10-four-transitions'].name='Four transitions on the same action';
  M['p10-rough-edit'].name='Rough cut for critique';
  for (const version of ['strong','weak']) {
    const movie=M['p2-'+version+'-psa'];
    Object.assign(M['p2-'+version+'-still'], {file:movie.poster,status:'draft',alt:version==='strong' ? M['lunch-1'].alt : 'School video project and four names cover the opening shot.'});
  }
})();
(() => {
  for(const [id,alt] of Object.entries({
    'depth-1':'Close view with a sharp face against soft shelves.',
    'depth-2':'Close view with more distinct books behind the face.',
    'depth-3':'A wider view with a small figure against rows of books.',
    'depth-4':'The distant reader, books and foreground mug all show detail.'
  })) window.TEXTBOOK_MEDIA[id]={file:'visuals/'+id+'.webp',type:'photo',source:'generated',status:'draft',w:816,h:459,alt};
  for(const [id,alt] of Object.entries({
    exit:'The Reader leaves through the classroom door.',arrival:'The Reader enters the classroom.',empty:'A wide view of the empty room.',
    'jump-before':'The Reader looks down at the book.', 'jump-after':'The hands jump up to hold the note.',
    wipe:'A moving edge cuts across the Reader and book.',blend:'The open and closed books overlap.',hand:'The Reader grips the book cover.'
  }))window.TEXTBOOK_MEDIA[id]={file:'visuals/'+id+'.jpg',type:'photo',source:id==='blend'?'generated':'filmed',status:'final',w:1280,h:720,alt};
})();

(() => {
  const m=window.TEXTBOOK_MEDIA;
  for(let i=1;i<=12;i++){
    const id='stride-'+String(i).padStart(2,'0');
    m[id]={file:'visuals/'+id+'.jpg',type:'photo',source:'filmed',credit:'Vince Doud · The Note, S02',status:'final',w:816,h:459,alt:'Frame '+i+' of 12. The reader '+(i<4?'enters from the left.':i<9?'walks right past the hallway door.':'moves toward the right edge.')};
  }
  for(const kind of ['j','l'])for(const mix of ['straight','split']){
    const id='p10-'+kind+'-'+mix;
    Object.assign(m[id],{file:'visuals/'+id+'.mp4',poster:'visuals/'+id+'.jpg',w:1280,h:720,fps:24,
      alt:(kind==='j'?'A hallway cuts to a reader at four seconds. ':'A speaker cuts to a listener at three seconds. ')+(mix==='straight'?'The audio cuts with the picture.':kind==='j'?'The voice starts one second before the picture changes.':'The voice track runs two seconds past the picture change.')});
  }
})();

window.TEXTBOOK_MEDIA['hall-study']={file:'visuals/hall-study.webp',type:'photo',w:4480,h:2520,status:'final',source:'filmed',credit:'Vince Doud · The Note, S02',alt:'Forty-nine consecutive frames of the hallway crossing.'};
Object.assign(window.TEXTBOOK_MEDIA['study-cutout'],{file:'visuals/puppet.mp4',poster:'visuals/puppet.jpg',status:'draft',w:1280,h:720,fps:24,name:'Hinges in silhouette',alt:'A paper figure raises one arm. Brass pins stay visible at the shoulder, elbow and wrist as the hand lifts.',credit:'Original articulated puppet simulation'});

window.TEXTBOOK_MEDIA['mural-1'].name='Maya Chen · Interview';
window.TEXTBOOK_MEDIA['mural-1'].landmarks={headTop:[670,8],eyes:[659,109],chin:[658,233],chest:343,gaze:'left'};
