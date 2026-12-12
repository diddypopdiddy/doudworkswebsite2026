/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "add-and-edit-titles",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><rect x=\"6\" y=\"10.0\" width=\"308\" height=\"76.0\" rx=\"6\" fill=\"#fff\" stroke=\"#cad0ce\"/><text x=\"13\" y=\"26.0\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#465765\" text-anchor=\"start\">Approved spelling</text><rect x=\"13.0\" y=\"32.0\" width=\"290.0\" height=\"49.0\" rx=\"4\" fill=\"#dce5f7\" stroke=\"none\"/><text x=\"18.0\" y=\"60.5\" font-family=\"Arial,sans-serif\" font-size=\"13\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Maya Chen</text><rect x=\"6\" y=\"90.0\" width=\"308\" height=\"76.0\" rx=\"6\" fill=\"#fff\" stroke=\"#cad0ce\"/><text x=\"13\" y=\"106.0\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#465765\" text-anchor=\"start\">Opening graphic</text><rect x=\"13.0\" y=\"112.0\" width=\"290.0\" height=\"49.0\" rx=\"4\" fill=\"#dce5f7\" stroke=\"none\"/><text x=\"18.0\" y=\"140.5\" font-family=\"Arial,sans-serif\" font-size=\"13\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Maya Chne</text></svg>",
    "alt": "Approved spelling: Maya Chen. Opening graphic: Maya Chne"
  },
  "hook": [
    "Which change matches the approved spelling?",
    "Swap the last two letters",
    "Add a space after Maya",
    "The title reverses two letters in Chen. Edit the words in the [[text box|text-box]]."
  ],
  "questions": [
    [
      "Which edit fixes the mismatch while leaving the interview intact?",
      "Edit the title clip’s text field",
      "Trim the underlying picture",
      "The approved name is Jo Rivera. Change the text on V2 and leave V1 in place.",
      [
        [
          "Re-record the interview",
          "The title is a separate layer."
        ],
        [
          "Delete the video track",
          "The footage is fine."
        ]
      ]
    ],
    [
      "The words are correct, but the lettering style is wrong. What should change?",
      "The font",
      "The title’s start time",
      "Typeface controls the form of each letter.",
      [
        [
          "The colour of the background",
          "The background is not the letters."
        ],
        [
          "The spelling",
          "The words are already correct."
        ]
      ]
    ],
    [
      "How should you confirm someone’s name before delivery?",
      "Compare the exported graphic with the approved spelling",
      "Choose the spelling with the fewest letters",
      "A source can confirm a name that a spellchecker accepts either way.",
      [
        [
          "Ask a friend to guess",
          "Use an approved source."
        ],
        [
          "Use whatever autocorrect suggests",
          "Autocorrect does not know names."
        ]
      ]
    ]
  ],
  "remember": [
    "A [[title|title]] is editable text in the sequence.",
    "A [[text box|text-box]] holds the words you can correct.",
    "Choose a [[font|font]] whose letters remain distinct at viewing size."
  ],
  "objectives": [
    "Correct a title against an approved source.",
    "Add an editable title above the picture."
  ],
  "realCamera": "Correct a name in a title over ten seconds of footage. Compare every letter with the approved name and play the result.",
  "notes": {
    "sketch": "Sketch the title as received and as approved. Circle the letters that changed.",
    "frames": 2,
    "frameLabels": [
      "Rough spelling",
      "Approved spelling"
    ],
    "think": "Whose source should settle a disagreement about the speaker’s name?"
  },
  "teachTitle": "Get the words right first",
  "teachIntro": "A title is only useful if every letter is correct.",
  "teach": [
    "A [[title|title]] is any text shown on screen: a show name, a person’s name, a location. In the editor, a title sits in its own [[text box|text-box]] on a track above the video, so you can change the words without touching the footage.",
    "Copy the name and role from a teacher-approved list or ask the speaker to confirm them. Compare the graphic letter by letter. Two different spellings can both pass a spellcheck.",
    "Then choose how the letters look. The [[font|font]] is the design of the letters. Simple, clean fonts stay readable on small screens. Decorative fonts can make letters such as 1 and I look alike."
  ],
  "practiceTitle": "Fix the title",
  "checkVisual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 172\" font-family=\"Arial,sans-serif\" fill=\"#182b38\"><rect width=\"360\" height=\"172\" rx=\"8\" fill=\"#eef2f3\"/><text x=\"12\" y=\"24\" font-size=\"16\" font-weight=\"600\">Interview   /   name check</text><rect x=\"12\" y=\"34\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c8e1f1\"/><text x=\"19.0\" y=\"58\" font-size=\"15\" font-weight=\"600\">Approved spelling     Jo Rivera</text><rect x=\"12\" y=\"77.3333\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#f9dfb8\"/><text x=\"19.0\" y=\"101\" font-size=\"15\" font-weight=\"600\">V2   Title                   Jo Rivrea</text><rect x=\"12\" y=\"120.667\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c4e4d9\"/><text x=\"19.0\" y=\"144\" font-size=\"15\" font-weight=\"600\">V1   Interview picture</text></svg>",
    "alt": "Interview   /   name check. Approved spelling     Jo Rivera. V2   Title                   Jo Rivrea. V1   Interview picture."
  }
});
