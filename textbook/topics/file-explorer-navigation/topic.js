(function () {
  const T = window.Textbook, D = T.draw;
  // Picture drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const notePic = D.win11({ crop: [4, 4, 244, 128], windows: [{ x: 8, y: 8, w: 236, h: 116, title: 'The Note', path: ['This PC', 'Documents', 'Video', 'The Note'], items: [{ name: 'Exports', note: 'inside: TheNote_final.mp4' }, { name: 'Project', note: 'inside: TheNote_edit.prproj' }, { name: 'Source', note: 'inside: S04_master.mp4' }] }] });
  T.topic({
  "slug": "file-explorer-navigation",
  "minutes": 12,
  "bigIdea": "Every file has an address.",
  "hook": {
    "svg": notePic,
    "alt": "The address bar reads This PC, Documents, Video, The Note. Inside are Exports, Project and Source.",
    "question": "How many folders below This PC do you enter to reach S04_master.mp4?",
    "options": [
      "Four",
      "Three"
    ],
    "answer": 0,
    "reveal": "Documents, Video, The Note and Source are four folders. Together with the drive and filename, they form the [[file path]]."
  },
  "notes": {
    "sketch": "Trace two routes with their shared parent.",
    "frames": 2,
    "frameLabels": [
      "Source route",
      "Exports route"
    ],
    "think": "Why is a filename alone sometimes insufficient?"
  },
  "vocab": [
    "file-explorer",
    "folder",
    "file-path",
    "address-bar"
  ],
  "review": [
    "open"
  ],
  "objectives": [
    "Read the parent folders in a file path.",
    "Reach a named file by following folders or entering an address."
  ],
  "sections": [
    {
      "title": "Read a path from left to right",
      "intro": "The first name tells you which drive to open.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>In Windows, [[File Explorer]] displays the current [[folder]]. Each part of the [[file path]] is one step from the drive.</p><p>Read the [[address bar]] to see where you are. Enter a full folder address to go there directly.</p>"
        },
        {
          "type": "figure",
          "svg": notePic,
          "alt": "File Explorer open at The Note, showing Exports, Project and Source.",
          "caption": "The three folders share a parent."
        },
        {
          "type": "callout",
          "kind": "consider",
          "title": "On a Chromebook",
          "html": "Open Files. My files is on this device. Google Drive is a separate location linked to your account."
        }
      ]
    },
    {
      "title": "Follow a branch",
      "intro": "Try two routes to the same folder.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Click Documents in the left pane and follow the folders to Source. Use Back once. Then click an empty part of the address bar, type C:\\Users\\Student\\Documents\\Video\\The Note\\Source and press Enter.</p>"
        },
        {
          type: "desktop-sim",
          documents: [
            { name: "Video", children: [
              { name: "The Note", children: [
                { name: "Source", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S06_book.mp4", media: "p8-note-detail" }] },
                { name: "Project", children: ["TheNote_edit.prproj"] },
                { name: "Exports", children: ["TheNote_final.mp4"] }
              ] }
            ] },
            "Permission form.pdf"
          ],
          drives: [{ name: "USB Drive", letter: "E", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S05_reaction.mp4", media: "p8-note-reaction" }, { name: "S06_book.mp4", media: "p8-note-detail" }] }],
          open: "Home",
          tasks: []
        }
      ]
    },
    {
      "title": "Try it yourself",
      "intro": "Follow Documents, Video, The Note, then Source. Open S04_master.mp4.",
      "blocks": [
        {
          type: "desktop-sim",
          documents: [
            { name: "Video", children: [
              { name: "The Note", children: [
                { name: "Source", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S06_book.mp4", media: "p8-note-detail" }] },
                { name: "Project", children: ["TheNote_edit.prproj"] },
                { name: "Exports", children: ["TheNote_final.mp4"] }
              ] }
            ] },
            "Permission form.pdf"
          ],
          drives: [{ name: "USB Drive", letter: "E", children: [{ name: "S04_master.mp4", media: "p8-note-wide" }, { name: "S05_reaction.mp4", media: "p8-note-reaction" }, { name: "S06_book.mp4", media: "p8-note-detail" }] }],
          open: "Home",
          guide: "guided",
          tasks: [
            { text: "In the left pane, click **Documents**. Open Video, The Note, then Source. Double-click S04_master.mp4.", check: s => s.previewed("Documents > Video > The Note > Source > S04_master.mp4"),
              target: s => s.at("Documents > Video > The Note > Source") ? { at: "item:S04_master.mp4", say: "Double-click S04_master.mp4." }
                : s.at("Documents > Video > The Note") ? { at: "item:Source", say: "Double-click **Source**." }
                : s.at("Documents > Video") ? { at: "item:The Note", say: "Double-click **The Note**." }
                : s.at("Documents") ? { at: "item:Video", say: "Double-click **Video**." }
                : [{ at: "nav:Documents", say: "Click **Documents** in the left pane." }, { at: "taskbar:File Explorer", say: "Open File Explorer from the taskbar." }] },
            { text: "Click **The Note** in the address bar (or press Back). Open Project and double-click TheNote_edit.prproj.", check: s => s.previewed("Documents > Video > The Note > Project > TheNote_edit.prproj") && (s.did("crumb") || s.did("back")),
              target: s => s.at("Documents > Video > The Note > Project") ? { at: "item:TheNote_edit.prproj", say: "Double-click TheNote_edit.prproj." }
                : s.at("Documents > Video > The Note") ? { at: "item:Project", say: "Double-click **Project**." }
                : { at: "button:The Note", say: "Click **The Note** in the address bar." } },
            { text: "Click an empty part of the address bar. Type `C:\\Users\\Student\\Documents\\Video\\The Note\\Exports` and press Enter. Open TheNote_final.mp4.", check: s => s.did("address") && s.previewed("Documents > Video > The Note > Exports > TheNote_final.mp4"), hint: "Each backslash \\ separates one folder from the next.",
              target: s => s.at("Documents > Video > The Note > Exports") ? { at: "item:TheNote_final.mp4", say: "Double-click TheNote_final.mp4." }
                : [{ at: ".w11-addr-in", say: "Type the path exactly, then press **Enter**." }, { at: "address", say: "Click an empty part of the address bar, to the right of the folder names." }] },
            { text: "Open **View** in the command bar and choose **List**. Then switch to **Large icons**.", check: s => s.did("view", "list") && s.did("view", "large"),
              target: [{ at: "menu:List", when: s => !s.did("view", "list"), say: "Choose **List**." }, { at: "menu:Large icons", when: s => s.did("view", "list"), say: "Choose **Large icons**." },
                { at: ".w11-cmdbar button[aria-label='View']", say: "Click **View** in the command bar." }] },
            { text: "Click the USB Drive in the left pane. Click S04_master.mp4, hold **Shift** and click S06_book.mp4 to select all three clips.", check: s => s.did("select-range") && s.selection.length === 3 && s.at("USB Drive"),
              target: s => !s.at("USB Drive") ? { at: "nav:USB Drive", say: "Click **USB Drive** in the left pane." }
                : s.selectedNames.length === 1 && /S04/.test(s.selectedNames[0]) ? { at: "item:S06_book.mp4", say: "Hold **Shift** and click S06_book.mp4." }
                : { at: "item:S04_master.mp4", say: "Click S04_master.mp4 once." } }
          ]
        }
      ]
    }
  ],
  "check": [
    {
      "q": "Starting in Choir, which route reaches Solo.wav?",
      "options": [
        {
          "text": "Audio, then Source",
          "clue": "Read the folder names from left to right after Choir."
        },
        "Source, then Audio"
      ],
      "answer": 1,
      "explain": "Source is inside Choir. Audio is inside Source and holds Solo.wav.",
      "svg": D.win11({"crop": [4, 4, 226, 111], "windows": [{"x": 8, "y": 8, "w": 218, "h": 102, "title": "Audio", "path": ["Choir", "Source", "Audio"], "cmd": false, "cols": [], "items": [{"name": "Room.wav"}, {"name": "Solo.wav"}]}]}),
      "alt": "The address bar reads Choir, Source, Audio in order. The file list shows Room.wav and Solo.wav."
    },
    {
      "q": "Two drives each contain a folder named Video. What part of the path distinguishes them?",
      "options": [
        {
          "text": "The folder name Video",
          "clue": "Read from the far left."
        },
        "The first name, the drive"
      ],
      "answer": 1,
      "explain": "The drive identifies the starting location."
    },
    {
      "q": "You opened Source instead of Project. Which route stays within The Note?",
      "options": [
        "Back once, then Project",
        {
          "text": "Open the USB drive",
          "clue": "The two destinations share a parent."
        }
      ],
      "answer": 0,
      "explain": "Back returns to The Note, where Project is visible."
    }
  ],
  "remember": [
    "A [[file path]] names each step from the drive.",
    "The [[address bar]] shows the current location.",
    "Use [[File Explorer]] to open a [[folder]] or enter its address."
  ],
  "realCameraTitle": "Try it on your computer",
  "realCamera": "Find a practice take on the class share. Give a partner only its path. Can they open the same take?"
});
})();
