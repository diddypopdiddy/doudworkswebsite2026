(function () {
  const T = window.Textbook, D = T.draw;
  // Pictures drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const win = (title, x, y, w, h, items, o) => Object.assign({ title, x, y, w, h, items, cmd: false }, o);
  const usb = { icon: 'usb', pathIcon: 'usb' }, desk = { icon: 'desktop', pathIcon: 'desktop' }, src = { path: ['Documents', 'Source'] };
  const beforeAfter = (top, bottom) => D.win11({ labels: [{ x: 82, y: 13, text: 'Before' }, { x: 238, y: 13, text: 'After' }], windows: [
    win(top[0], 8, 19, 148, 72, top[1], top[3]), win(bottom[0], 8, 99, 148, 72, bottom[1], bottom[3]),
    win(top[0], 164, 19, 148, 72, top[2], top[3]), win(bottom[0], 164, 99, 148, 72, bottom[2], bottom[3])] });
  const clip = [{ name: 'S04.mp4' }], none = [];
  const copyPic = beforeAfter(['USB Drive (E:)', clip, clip, usb], ['Source', none, clip, src]);
  const movePic = beforeAfter(['Desktop', clip, none, desk], ['Source', none, clip, src]);
  T.topic({
  "slug": "copy-versus-move",
  "minutes": 12,
  "bigIdea": "Copy makes two. Move keeps one.",
  "hook": {
    "svg": copyPic,
    "alt": "The same file is listed on the USB drive before and after the drag.",
    "question": "After this drag, can the crew still use the USB original?",
    "options": [
      "Yes",
      "No"
    ],
    "answer": 0,
    "reveal": "S04.mp4 appears at both locations. A [[copy]] leaves the original in place."
  },
  "notes": {
    "sketch": "Draw both drives before and after a copy.",
    "frames": 2,
    "frameLabels": [
      "Before",
      "After"
    ],
    "think": "How many usable copies survive if you lose the USB drive?"
  },
  "vocab": [
    "copy",
    "move",
    "paste",
    "duplicate"
  ],
  "review": [
    "file-path"
  ],
  "objectives": [
    "Predict whether an action leaves one file or two.",
    "Copy and open two clips while keeping both USB originals."
  ],
  "sections": [
    {
      "title": "Count the locations",
      "intro": "Look for the original after each operation.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Use [[copy]], choose a destination, then [[paste]]. A [[duplicate]] is another version. A [[move]] takes the file out of its old location.</p><p>In this Windows simulation, dragging within one drive moves a file. Dragging to a different drive copies it. Check both locations when you finish.</p>"
        },
        {
          "type": "figure-row",
          "items": [
            {
              "type": "figure",
              "svg": copyPic,
              "alt": "After a copy, the USB drive and Source each hold S04.mp4.",
              "caption": "Copy between drives."
            },
            {
              "type": "figure",
              "svg": movePic,
              "alt": "Only Source has the file after a move.",
              "caption": "Move on the same drive."
            }
          ]
        }
      ]
    },
    {
      "title": "Predict the USB result",
      "intro": "Decide how many copies you expect first.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Drag a USB file into the Documents window. Check both windows. Then drag the Documents copy into Source and check both locations again.</p>"
        },
        {
          type: "desktop-sim",
          documents: [{ name: "Source", children: [] }],
          drives: [{ name: "USB Drive", letter: "E", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S06_book.mp4", media: "p8-note-detail" }] }],
          open: ["Documents", "USB Drive"],
          tasks: []
        }
      ]
    },
    {
      "title": "Protect the originals",
      "intro": "Sort six requests, then perform a two-clip ingest.",
      "blocks": [
        {
          "type": "sorter",
          "prompt": "Choose the action that leaves files where the crew needs them.",
          "groups": [
            "Copy",
            "Move"
          ],
          "items": [
            {
              "text": "Keep the card intact while starting the edit.",
              "group": 0,
              "clue": "Will the card need an original?",
              "why": "A working copy goes to the editor."
            },
            {
              "text": "A scratch edit is filed under Exports. Put it in Project only.",
              "group": 1,
              "clue": "Should Exports still contain the edit?",
              "why": "One file changes its home."
            },
            {
              "text": "Give the teacher a finished video and keep yours.",
              "group": 0,
              "clue": "Two people need the same file.",
              "why": "The teacher gets another file."
            },
            {
              "text": "A take sits in the wrong shot folder. Correct its only working location.",
              "group": 1,
              "clue": "Count the wanted working locations.",
              "why": "The file leaves the wrong folder."
            },
            {
              "text": "Keep a second version before testing a new cut.",
              "group": 0,
              "clue": "One version must stay untouched.",
              "why": "A duplicate protects the earlier version."
            },
            {
              "text": "A verified backup exists. Relocate one working folder on the same drive.",
              "group": 1,
              "clue": "The task asks for a single new working location.",
              "why": "The working folder changes place."
            }
          ]
        },
        {
          type: "desktop-sim",
          documents: [{ name: "Source", children: [] }],
          drives: [{ name: "USB Drive", letter: "E", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S06_book.mp4", media: "p8-note-detail" }] }],
          open: ["Documents", "USB Drive"],
          tasks: [
            { text: "Drag S04_master.mp4 from the USB Drive window onto **Source** in the Documents window. The tip says **Copy to Source**.", check: s => s.copiedTo("Documents > Source > S04_master.mp4"), hint: "Drag the title bar of a window to move it if one covers the other.",
              target: [{ at: "item:S04_master.mp4@USB Drive", to: "item:Source@Documents", say: "Drag S04_master.mp4 onto the **Source** folder and let go." }, { at: "item:S04_master.mp4@USB Drive", say: "Drag it onto **Source** in the Documents window. Move a window if one covers the other." }] },
            { text: "Copy S06_book.mp4 into Source with **Ctrl+C**, then open Source and press **Ctrl+V**. Leave both originals on the USB drive.", check: s => s.copiedTo("Documents > Source > S06_book.mp4") && s.exists("USB Drive > S04_master.mp4") && s.exists("USB Drive > S06_book.mp4"),
              target: [{ at: "win:Source", when: s => s.clipboard === "copy", say: "Click an empty spot in the Source window, then press **Ctrl+V** (**Command+V** on a Mac)." },
                { at: "item:Source@Documents", when: s => s.clipboard === "copy", say: "Double-click **Source** to open it." },
                { at: "item:S06_book.mp4@USB Drive", say: "Click **S06_book.mp4**, then press **Ctrl+C** (**Command+C** on a Mac)." }] },
            { text: "Open both copies from Source to check the destination.", check: s => ["S04_master.mp4", "S06_book.mp4"].every(n => s.previewed("Documents > Source > " + n)),
              target: s => {
                const n = ["S04_master.mp4", "S06_book.mp4"].find(x => !s.previewed("Documents > Source > " + x));
                return [{ at: "item:" + n + "@Source", say: "Double-click **" + n + "** in Source." }, { at: "item:Source@Documents", say: "Open **Source** first." }];
              } }
          ]
        },
        {
          "type": "callout",
          "kind": "mistake",
          "html": "Cutting the only copy off a borrowed drive empties the source. Keep it until the destination and a separate backup are verified."
        }
      ]
    }
  ],
  "check": [
    {
      "q": "Does Downloads still hold a copy of Bell.wav?",
      "options": [
        {
          "text": "Yes. Both folders still have it.",
          "clue": "Compare both windows in the After column."
        },
        "No. The only listed copy is in Source."
      ],
      "answer": 1,
      "explain": "Bell.wav disappears from Downloads and appears in Source. This is a move.",
      "svg": beforeAfter(['Downloads', [{ name: 'Bell.wav' }], none, { icon: 'downloads' }], ['Source', none, [{ name: 'Bell.wav' }], src]),
      "alt": "Before, Downloads holds Bell.wav and Source is empty. After, Downloads is empty and Source holds Bell.wav."
    },
    {
      "q": "A file vanishes from Downloads and appears inside Source on the same drive. What occurred?",
      "options": [
        {
          "text": "A duplicate",
          "clue": "Count the locations after the action."
        },
        "A move"
      ],
      "answer": 1,
      "explain": "Only the destination still holds the file."
    },
    {
      "q": "You clicked Copy on a USB clip. Which step puts it into Source?",
      "options": [
        {
          "text": "Close the USB window and unplug it",
          "clue": "Copy alone only prepares the next command."
        },
        "Open Source and paste there"
      ],
      "answer": 1,
      "explain": "Paste creates the destination copy."
    }
  ],
  "remember": [
    "A [[copy]] leaves the original in place.",
    "A [[move]] changes the file’s location.",
    "After [[paste]], open the destination copy before clearing any media."
  ],
  "realCameraTitle": "Try it on your computer",
  "realCamera": "Copy a teacher-provided practice take from the class share. Play the copy from Source and show where the original remains. Try Move only on a spare copy."
});
})();
