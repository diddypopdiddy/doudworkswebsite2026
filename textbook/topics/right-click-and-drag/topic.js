(function () {
  const T = window.Textbook, D = T.draw;
  // Picture drawn like the practice desktop (shared/desktop.js, Textbook.draw.win11).
  const menuPic = D.win11({ desktop: [{ name: 'Project' }, { name: 'Poster.jpg' }, { name: 'draft.txt', sel: true }], menu: { x: 52, y: 62, hover: 'rename', tip: 'Rename (F2)', items: [{ label: 'Open', icon: 'open', bold: true, key: 'Enter' }, { label: 'Open with', icon: 'open', sub: true }, { label: 'Compress to ZIP file', icon: 'zip' }, { label: 'Copy as path', icon: 'path', key: 'Ctrl+Shift+C' }, { label: 'Properties', icon: 'props', key: 'Alt+Enter' }] } });
  T.topic({
  "slug": "right-click-and-drag",
  "minutes": 8,
  "bigIdea": "Right-click shows choices. Drag moves things.",
  "hook": {
    "svg": menuPic,
    "alt": "The right-click menu for draft.txt. The pointer rests on the Rename button.",
    "question": "Which command changes the label on draft.txt?",
    "options": [
      "Rename",
      "Open"
    ],
    "answer": 0,
    "reveal": "A [[right-click]] brings up a [[menu]] for that item. Rename changes its label."
  },
  "notes": {
    "sketch": "Draw the source and destination.",
    "frames": 2,
    "frameLabels": [
      "Before",
      "After"
    ],
    "think": "How will you check that the move finished?"
  },
  "vocab": [
    "right-click",
    "menu",
    "drag-and-drop"
  ],
  "review": [],
  "objectives": [
    "Rename one file from its context menu.",
    "Move a file into a folder and return it."
  ],
  "sections": [
    {
      "title": "Command or destination?",
      "intro": "First choose the file you mean.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Use a [[right-click]] to see a [[menu]] for the item under the pointer. On a trackpad, try a two-finger click. On a keyboard, use Shift+F10.</p><p>To [[drag and drop]], hold the file, move to the folder, then release. Within one drive the file changes location.</p>"
        },
        {
          "type": "figure",
          "svg": menuPic,
          "alt": "The Rename button in the right-click menu for draft.txt.",
          "caption": "The menu belongs to draft.txt."
        }
      ]
    },
    {
      "title": "Try the context menu",
      "intro": "Inspect the commands before committing a change.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Right-click draft.txt, or select it and press Shift+F10, to see its menu. Press Escape to close it. Drag the file into Project, then use Cut and Paste to bring it back.</p>"
        },
        {
          type: "desktop-sim",
          desktop: [
            { name: "draft.txt", text: "Shot list draft\n1. Wide of the hall\n2. Close-up of the note" },
            { name: "Project", children: ["TheNote_edit.prproj"] },
            { name: "Poster.jpg", media: "p4-hard-edge" }
          ],
          tasks: []
        }
      ]
    },
    {
      "title": "Try it yourself",
      "intro": "Open the menu on draft.txt and rename it plan.txt.",
      "blocks": [
        {
          type: "desktop-sim",
          desktop: [
            { name: "draft.txt", text: "Shot list draft\n1. Wide of the hall\n2. Close-up of the note" },
            { name: "Project", children: ["TheNote_edit.prproj"] },
            { name: "Poster.jpg", media: "p4-hard-edge" }
          ],
          guide: "guided",
          tasks: [
            { text: "Select draft.txt. Right-click and choose **Rename** or press F2. Name it plan.txt.", check: s => s.renamed("Desktop > plan.txt"), hint: "On a trackpad, click with two fingers. Type plan and press Enter; the .txt stays.",
              target: [{ at: ".w11-rename", say: "Type **plan** and press **Enter**. The .txt stays." }, { at: "menu:Rename", say: "Choose **Rename**." }, { at: "desk:draft.txt", say: "Right-click draft.txt. On a trackpad, click with two fingers." }] },
            { text: "Drag plan.txt into Project or use Ctrl+X, open Project and press Ctrl+V. Open plan.txt.", check: s => s.previewed("Desktop > Project > plan.txt"),
              target: [{ at: "item:plan.txt", when: s => s.exists("Desktop > Project > plan.txt"), say: "Double-click plan.txt." },
                { at: "desk:Project", when: s => s.exists("Desktop > Project > plan.txt"), say: "Double-click Project to open it." },
                { at: "desk:plan.txt", to: "desk:Project", say: "Drag plan.txt onto the Project folder and let go." }] },
            { text: "In Project, right-click plan.txt and choose **Cut**. Right-click an empty spot on the desktop and choose **Paste**.", check: s => s.movedTo("Desktop > plan.txt") && s.did("paste"),
              target: [{ at: "menu:Paste", when: s => s.clipboard === "cut", say: "Choose **Paste**." },
                { at: null, when: s => s.clipboard === "cut", say: "Right-click an empty spot on the blue desktop." },
                { at: "menu:Cut", say: "Choose **Cut** (the scissors)." },
                { at: "item:plan.txt", when: s => s.exists("Desktop > Project > plan.txt"), say: "Right-click plan.txt in the Project window." },
                { at: "desk:Project", say: "Open Project first." }] },
            { text: "Right-drag Poster.jpg onto Project and choose **Copy here**, or copy with Ctrl+C and paste inside Project with Ctrl+V.", check: s => s.exists("Desktop > Poster.jpg") && s.copiedTo("Desktop > Project > Poster.jpg"), hint: "A menu appears when you let go of the right button.",
              target: [{ at: "menu:Copy here", say: "Choose **Copy here**." }, { at: "desk:Poster.jpg", to: "desk:Project", say: "Hold the right button on Poster.jpg, drag it onto Project and let go." }] }
          ]
        }
      ]
    }
  ],
  "check": [
    {
      "q": "You click the Copy icon. What will be ready to paste?",
      "options": [
        {
          "text": "Both folders",
          "clue": "Check how many names are highlighted behind the menu."
        },
        "The folder called Props"
      ],
      "answer": 1,
      "explain": "The menu belongs to Props. Pasting into another folder will copy Props and its contents.",
      "svg": D.win11({"crop": [4, 4, 226, 124], "windows": [{"x": 8, "y": 8, "w": 218, "h": 102, "title": "Stage", "path": ["Documents", "Stage"], "cmd": false, "cols": [], "items": [{"name": "Lights"}, {"name": "Props", "sel": true}]}], "menu": {"x": 93, "y": 65, "w": 124, "hover": "copy", "tip": "Copy (Ctrl+C)", "items": [{"label": "Open", "icon": "open", "key": "Enter"}, {"label": "Properties", "icon": "props"}]}}),
      "alt": "Stage contains Lights and Props. Only Props is selected. Its right-click menu shows Copy (Ctrl+C)."
    },
    {
      "q": "Your pointer is over Project while you still hold the file. When does the move happen?",
      "options": [
        {
          "text": "When the cursor first touches it",
          "clue": "The mouse button is still down."
        },
        "When you release it over Project"
      ],
      "answer": 1,
      "explain": "Releasing over the folder sets the destination."
    },
    {
      "q": "Dragging is difficult. Which pair can move the same file?",
      "options": [
        {
          "text": "Copy, then Paste in Project",
          "clue": "Check whether the first location keeps a file."
        },
        "Cut, then Paste in Project"
      ],
      "answer": 1,
      "explain": "Cut and Paste relocate the existing file."
    }
  ],
  "remember": [
    "Use [[right-click]] on the item you want to change.",
    "Choose a command from the [[menu]].",
    "With [[drag and drop]], release over the intended folder."
  ],
  "realCameraTitle": "Try it on your computer",
  "realCamera": "Inside your practice folder, press Ctrl+Shift+N to create a folder. Use F2 or right-click and choose Rename. Type Practice and press Enter."
});
})();
