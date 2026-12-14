/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "add-and-edit-titles",
  "visual": {
    "svg": Textbook.draw.studyFrame('add-and-edit-titles'),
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
    "svg": Textbook.draw.studyFrame('bin-spelling'),
    "alt": "The approved spelling is Jo Rivera. The title says Jo Rivrea."
  }
});
