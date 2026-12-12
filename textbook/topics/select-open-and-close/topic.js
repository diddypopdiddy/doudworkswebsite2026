(function () {
  const T = window.Textbook, D = T.draw;
  // Pictures drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const selectedPic = D.win11({ desktop: [{ name: 'This PC', icon: 'pc' }, { name: 'Recycle Bin', icon: 'bin' }, { name: 'Project', sel: true }, { name: 'S04_master.mp4' }, { name: 'S06_book.mp4' }, { name: 'Notes.txt' }] });
  const openedPic = D.win11({ desktop: [{ name: 'This PC', icon: 'pc' }, { name: 'Recycle Bin', icon: 'bin' }, { name: 'Project' }, { name: 'S04_master.mp4' }, { name: 'S06_book.mp4' }, { name: 'Notes.txt' }], windows: [{ x: 70, y: 14, w: 238, h: 132, title: 'Project', path: ['Desktop', 'Project'], items: [{ name: 'Shot list.txt' }, { name: 'TheNote_edit.prproj' }] }] });
  T.topic({
  "slug": "select-open-and-close",
  "minutes": 8,
  "bigIdea": "One click selects. Two clicks open.",
  "hook": {
    "svg": selectedPic,
    "alt": "Project is highlighted. Two clips remain visible beside it.",
    "question": "Can you see the contents of Project yet?",
    "options": [
      "No. I see its neighbors.",
      "Yes. Project has a highlight."
    ],
    "answer": 0,
    "reveal": "The highlight marks the folder you [[select]]. When you [[open]] it, the view shows its contents."
  },
  "notes": {
    "sketch": "Draw the highlighted folder and its open window.",
    "frames": 2,
    "frameLabels": [
      "Selected",
      "Opened"
    ],
    "think": "Which change tells you a folder actually opened?"
  },
  "vocab": [
    "select",
    "open",
    "window",
    "close"
  ],
  "review": [],
  "objectives": [
    "Select one or more files for a command.",
    "Open a folder and close its window without changing its contents."
  ],
  "sections": [
    {
      "title": "Read the highlight",
      "intro": "Compare the list with the folder open.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>A single click lets you [[select]] an item. A double-click or Enter lets you [[open]] it.</p><p>A [[window]] shows what is inside. When you [[close]] it, the folder and its files stay where they were.</p>"
        },
        {
          "type": "figure-row",
          "items": [
            {
              "type": "figure",
              "svg": selectedPic,
              "alt": "Project highlighted among neighboring items.",
              "caption": "Selected. The clips are still beside Project."
            },
            {
              "type": "figure",
              "svg": openedPic,
              "alt": "The Project window is open. It holds a shot list and an edit file.",
              "caption": "Opened. The location ends in Project."
            }
          ]
        }
      ]
    },
    {
      "title": "Try the two clicks",
      "intro": "Watch the address while you work.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Click Project once and notice the highlight. Double-click it and a File Explorer window opens. Close it with the X in the top-right corner. The folder is still on the desktop.</p>"
        },
        {
          type: "desktop-sim",
          title: "Try it: the practice desktop",
          desktop: [
            { name: "Project", children: ["TheNote_edit.prproj", { name: "Shot list.txt", text: "S04 wide: enter, sit\nS06 close: open the book" }] },
            { name: "S04_master.mp4", media: "p8-note-wide" },
            { name: "S06_book.mp4", media: "p8-note-detail" },
            { name: "Notes.txt", text: "Bring the blue notebook." }
          ],
          tasks: []
        }
      ]
    },
    {
      "title": "Try it yourself",
      "intro": "Open, close and select on a Windows 11 desktop.",
      "blocks": [
        {
          type: "desktop-sim",
          desktop: [
            { name: "Project", children: ["TheNote_edit.prproj", { name: "Shot list.txt", text: "S04 wide: enter, sit\nS06 close: open the book" }] },
            { name: "S04_master.mp4", media: "p8-note-wide" },
            { name: "S06_book.mp4", media: "p8-note-detail" },
            { name: "Notes.txt", text: "Bring the blue notebook." }
          ],
          guide: "guided",
          tasks: [
            { text: "Double-click **Project** on the desktop to open it.", check: s => s.opened("Desktop > Project"), hint: "Point at the yellow Project folder and click twice quickly.", target: "desk:Project" },
            { text: "Close the Project window with the **X** in its top-right corner.", check: s => s.closed("Desktop > Project"), target: ["close:Project", { at: "desk:Project", say: "Open Project first, then close it." }] },
            { text: "Select both MP4 files together. Ctrl-click the second file, or use the arrows to select the first and Shift+arrow to extend the selection.", check: s => s.selection.length === 2 && s.selection.every(x => /\.mp4$/i.test(x.name)), hint: "On a Mac, hold Command instead of Ctrl.",
              target: s => {
                const one = s.selectedNames.length === 1 && /\.mp4$/i.test(s.selectedNames[0]) ? s.selectedNames[0] : null;
                if (!one) return { at: "desk:S04_master.mp4", say: "Click S04_master.mp4 once." };
                const other = /S04/.test(one) ? "S06_book.mp4" : "S04_master.mp4";
                return { at: "desk:" + other, say: "Now hold **Ctrl** (**Command** on a Mac) and click " + other + "." };
              } },
            { text: "Double-click S04_master.mp4 to play it, then close Media Player.", check: s => s.previewed("Desktop > S04_master.mp4") && s.did("close-app", e => e.app === "player"),
              target: [{ at: "close:Media Player", when: s => s.apps.includes("player"), say: "Close Media Player with its **X**." }, { at: "desk:S04_master.mp4", say: "Double-click S04_master.mp4." }] },
            { text: "Click an empty part of the desktop, then press **Ctrl+A** to select everything.", check: s => s.did("select-all") }
          ]
        }
      ]
    }
  ],
  "check": [
    {
      "q": "You press Enter once. Which take opens?",
      "options": [
        "Jump_02.mp4",
        {
          "text": "Jump_01.mp4",
          "clue": "Look for the shaded row, even if it comes second."
        }
      ],
      "answer": 0,
      "explain": "Enter opens the selected take. The highlight is on Jump_02.mp4.",
      "svg": D.win11({"crop": [4, 4, 226, 111], "windows": [{"x": 8, "y": 8, "w": 218, "h": 102, "title": "Practice", "path": ["Documents", "Practice"], "cmd": false, "cols": [], "items": [{"name": "Jump_01.mp4"}, {"name": "Jump_02.mp4", "sel": true}, {"name": "Jump_03.mp4"}]}]}),
      "alt": "Practice lists Jump_01.mp4, Jump_02.mp4 and Jump_03.mp4. The middle row is highlighted."
    },
    {
      "q": "How can you open the selected folder with the keyboard?",
      "options": [
        "Press Enter",
        {
          "text": "Press the right mouse button",
          "clue": "A context menu offers commands."
        }
      ],
      "answer": 0,
      "explain": "Enter opens the selected item."
    },
    {
      "q": "After you close Project, where is the edit file?",
      "options": [
        {
          "text": "In the recycle bin",
          "clue": "Closing changes the view."
        },
        "Inside Project"
      ],
      "answer": 1,
      "explain": "The folder still holds its contents."
    }
  ],
  "remember": [
    "[[Select]] an item to aim a command at it.",
    "[[Open]] a folder to see its contents.",
    "[[Close]] the [[window]] when you finish."
  ],
  "realCameraTitle": "Try it on your computer",
  "realCamera": "Open one class practice clip. Close its player and find the file again. Select it with the arrow keys and press Enter to replay it."
});
})();
