(function () {
  const T = window.Textbook, D = T.draw;
  // Picture drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const downloadsPic = D.win11({ crop: [4, 4, 244, 128], windows: [{ x: 8, y: 8, w: 236, h: 116, title: 'Downloads', icon: 'downloads', pathIcon: 'downloads', path: ['Downloads'], items: [{ name: 'TheNote.prproj', note: 'editable sequence' }, { name: 'TheNote_final.mp4', note: 'delivered cut' }, { name: 'VID_004.mp4', note: 'camera original' }] }] });
  T.topic({
  "slug": "organize-source-project-and-export-files",
  "minutes": 12,
  "bigIdea": "Keep the raw clips, the edit and the final video apart.",
  "hook": {
    "svg": downloadsPic,
    "alt": "Downloads contains a camera original, an editable sequence and a delivered cut.",
    "question": "Which file can you hand to someone who just wants to watch the finished cut?",
    "options": [
      "TheNote_final.mp4",
      "TheNote.prproj"
    ],
    "answer": 0,
    "reveal": "The delivered cut is an [[export]]. The [[project file]] stores decisions for further editing."
  },
  "notes": {
    "sketch": "Label one original, one project and one export.",
    "frames": 3,
    "frameLabels": [
      "Source",
      "Project",
      "Exports"
    ],
    "think": "Which two kinds of files does the next editor need?"
  },
  "vocab": [
    "source-media",
    "project-file",
    "export",
    "naming-convention"
  ],
  "review": [
    "file-path",
    "subfolder"
  ],
  "objectives": [
    "Sort original media, editable decisions and delivery files.",
    "Name a take with the project, shot, take and date."
  ],
  "sections": [
    {
      "title": "Give every file a job",
      "intro": "Two files can both end in .mp4 and serve different purposes.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>[[Source media]] is the material you record or bring into the edit. A [[project file]] stores the sequence and points to media. Keep both to continue editing.</p><p>An [[export]] is a rendered viewing copy. The .prproj in this illustration belongs to Premiere Pro. Resolve saves edits in its project library. A .drp is a project export. Keep the source files with it.</p>"
        },
        {
          "type": "figure",
          "svg": downloadsPic,
          "alt": "Roles shown beside three files in Downloads.",
          "caption": "File extensions alone cannot tell you which MP4 is the export."
        }
      ]
    },
    {
      "title": "Name the take",
      "intro": "Build a label that sorts and survives a handoff.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Use the same [[naming convention]] for each camera take. Name the working copies before editing so the project keeps its links.</p>"
        },
        {
          "type": "steps",
          "items": [
            "Start with the project name, TheNote.",
            "Add the shot and take with leading zeros, S04_T02.",
            "Add the shoot date, 2026-11-21. Keep the original extension.",
            "Read the full label: TheNote_S04_T02_2026-11-21.mp4."
          ]
        }
      ]
    },
    {
      title: "Clean up a real download",
      intro: "Move each file into the folder for its job, then rename a clip.",
      blocks: [
        {
          type: "text",
          html: "<p>Downloads holds a mix of [[source media]], a [[project file]] and an [[export]]. Move each into The Note. Open a second window with Ctrl+N, or drag onto folders in the left pane.</p>"
        },
        {
          type: "desktop-sim",
          downloads: [
            { name: "VID_004.mp4", media: "p8-note-wide" }, { name: "VID_005.mp4", media: "p8-note-reaction" }, { name: "clock_detail.mov", media: "p8-note-detail" },
            "TheNote.prproj", "TheNote_final.mp4", "Room tone.wav"
          ],
          documents: [{ name: "The Note", children: [{ name: "Source", children: [] }, { name: "Project", children: [] }, { name: "Exports", children: [] }] }],
          view: "details",
          open: "Downloads",
          tasks: [
            { text: "Select the three camera clips and Room tone.wav with **Ctrl+click**, then move them into The Note > Source.", check: s => ["VID_004.mp4", "VID_005.mp4", "clock_detail.mov", "Room tone.wav"].every(n => s.movedTo("Documents > The Note > Source > " + n)), hint: "Drag the selection onto Documents in the left pane, open it, then keep dragging onto The Note and Source. Or use Cut and Paste.",
              target: T.desktopMove(["VID_004.mp4", "VID_005.mp4", "clock_detail.mov", "Room tone.wav"], "Downloads", "Documents > The Note > Source") },
            { text: "Move TheNote.prproj into Project.", check: s => s.exists("Documents > The Note > Project > TheNote.prproj"), target: T.desktopMove("TheNote.prproj", "Downloads", "Documents > The Note > Project") },
            { text: "Move TheNote_final.mp4 into Exports.", check: s => s.exists("Documents > The Note > Exports > TheNote_final.mp4"), target: T.desktopMove("TheNote_final.mp4", "Downloads", "Documents > The Note > Exports") },
            { text: "In Source, rename VID_004.mp4 to TheNote_S04_T01_2026-11-21.mp4.", check: s => s.exists("Documents > The Note > Source > TheNote_S04_T01_2026-11-21.mp4"),
              target: s => s.route("Documents > The Note > Source") || [{ at: ".w11-rename", say: "Type **TheNote_S04_T01_2026-11-21** and press **Enter**." }, { at: "menu:Rename", say: "Choose **Rename**." }, { at: "item:VID_004.mp4", say: "Click **VID_004.mp4**, then press **F2**." }] },
            { text: "Check Downloads. It should now be empty.", check: s => s.at("Downloads") && s.count === 0, target: { at: "nav:Downloads", say: "Click **Downloads** in the left pane." } }
          ]
        }
      ]
    },
    {
      "title": "Sort the download and label the next take",
      "intro": "File ten items, then choose consistent take names.",
      "blocks": [
        {
          "type": "sorter",
          "prompt": "File each item by what it does. An MP4 can be an original or a delivery.",
          "groups": [
            "Source",
            "Project",
            "Exports"
          ],
          "items": [
            {
              "text": "Camera A: hallway wide.mp4",
              "group": 0,
              "clue": "Does the editor use this as an ingredient?",
              "why": "This is material for the edit."
            },
            {
              "text": "Library room tone.wav",
              "group": 0,
              "clue": "Does the editor use this as an ingredient?",
              "why": "This is material for the edit."
            },
            {
              "text": "TheNote_rough_cut.prproj",
              "group": 1,
              "clue": "Which file keeps the editable sequence?",
              "why": "This stores edit decisions."
            },
            {
              "text": "TheNote_final_delivery.mp4",
              "group": 2,
              "clue": "Which file can the audience watch?",
              "why": "This is a rendered viewing copy."
            },
            {
              "text": "Camera phone: clock detail.mov",
              "group": 0,
              "clue": "Does the editor use this as an ingredient?",
              "why": "This is material for the edit."
            },
            {
              "text": "Voice recorded for the scene.wav",
              "group": 0,
              "clue": "Does the editor use this as an ingredient?",
              "why": "This is material for the edit."
            },
            {
              "text": "TheNote_revised_edit.drp (edit decisions)",
              "group": 1,
              "clue": "Which file keeps the editable sequence?",
              "why": "This stores edit decisions."
            },
            {
              "text": "TheNote_captioned_delivery.mp4",
              "group": 2,
              "clue": "Which file can the audience watch?",
              "why": "This is a rendered viewing copy."
            },
            {
              "text": "Camera B: book insert.mp4",
              "group": 0,
              "clue": "Does the editor use this as an ingredient?",
              "why": "This is material for the edit."
            },
            {
              "text": "TheNote_review_export.mp4",
              "group": 2,
              "clue": "Which file can the audience watch?",
              "why": "This is a rendered viewing copy."
            }
          ]
        },
        {
          "type": "quiz",
          "items": [
            {
              "q": "The Note, shot 04, take 02, November 21 2026. Which label follows Project_Shot_Take_Date?",
              "options": [
                "TheNote_S04_T02_2026-11-21.mp4",
                {
                  "text": "TheNote_T02_S04_2026-11-21.mp4",
                  "clue": "Compare the shot and take fields."
                }
              ],
              "answer": 0,
              "explain": "Shot comes before take."
            },
            {
              "q": "The same shot is filmed again. Which field changes?",
              "options": [
                {
                  "text": "S04 to S05",
                  "clue": "The framing and planned shot stayed the same."
                },
                "T02 to T03"
              ],
              "answer": 1,
              "explain": "Another attempt changes the take field."
            },
            {
              "q": "The next day you film S06 T01. Which name separates the two shoots?",
              "options": [
                {
                  "text": "TheNote_S06_T01_latest.mp4",
                  "clue": "Which field can be sorted by capture day?"
                },
                "TheNote_S06_T01_2026-11-22.mp4"
              ],
              "answer": 1,
              "explain": "The date identifies the shoot day."
            }
          ]
        }
      ]
    }
  ],
  "check": [
    {
      "q": "Your editor has the source clips. Which file lets them resume your Resolve edit?",
      "options": [
        {
          "text": "Choir_show.mp4",
          "clue": "A screening copy plays the result. Find the file that holds the cuts."
        },
        "Choir.drp"
      ],
      "answer": 1,
      "explain": "Import Choir.drp to recover the timeline. Keep the clips available so Resolve can find them.",
      "svg": D.win11({"crop": [4, 4, 226, 111], "windows": [{"x": 8, "y": 8, "w": 218, "h": 102, "title": "Choir", "path": ["School drive", "Choir"], "cmd": false, "cols": [], "items": [{"name": "Choir_show.mp4", "note": "Screening copy"}, {"name": "Choir.drp", "note": "Project export"}, {"name": "Source", "note": "Camera takes"}]}]}),
      "alt": "Choir contains Choir_show.mp4 labeled screening copy, Choir.drp labeled project export and Source labeled camera takes."
    },
    {
      "q": "Where should a camera original that ends in .mp4 go?",
      "options": [
        {
          "text": "Exports",
          "clue": "Who produced the file, the camera or the editor?"
        },
        "Source"
      ],
      "answer": 1,
      "explain": "Camera recordings are source media even when they share a delivery format."
    },
    {
      "q": "TheNote_S06_T03_2026-11-21.mp4 is which take?",
      "options": [
        {
          "text": "Sixth attempt at shot three",
          "clue": "S and T identify different fields."
        },
        "Third attempt at shot six"
      ],
      "answer": 1,
      "explain": "S06 gives shot six and T03 gives take three."
    }
  ],
  "remember": [
    "Keep [[source media]] together so the [[project file]] can find it.",
    "Give the audience a verified [[export]].",
    "Use a [[naming convention]] that identifies each take."
  ],
  "realCameraTitle": "Try it on your computer",
  "realCamera": "Point to or name the camera take, Resolve project export and review video in the practice set. Which file can a viewer play to see your edit?"
});
})();
