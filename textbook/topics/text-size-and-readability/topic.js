/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "text-size-and-readability",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><rect x=\"10\" y=\"22\" width=\"145\" height=\"137\" rx=\"12\" fill=\"#202c36\" stroke=\"none\"/><rect x=\"16\" y=\"35\" width=\"133\" height=\"101\" rx=\"4\" fill=\"#d8e0dc\" stroke=\"none\"/><text x=\"82\" y=\"91\" font-family=\"Arial,sans-serif\" font-size=\"7\" font-weight=\"600\" fill=\"#203346\" text-anchor=\"middle\">Film Club Tonight</text><text x=\"82\" y=\"151\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"middle\">Phone A</text><rect x=\"164\" y=\"22\" width=\"145\" height=\"137\" rx=\"12\" fill=\"#202c36\" stroke=\"none\"/><rect x=\"170\" y=\"35\" width=\"133\" height=\"101\" rx=\"4\" fill=\"#d8e0dc\" stroke=\"none\"/><text x=\"236\" y=\"91\" font-family=\"Arial,sans-serif\" font-size=\"15\" font-weight=\"600\" fill=\"#203346\" text-anchor=\"middle\">Film Club Tonight</text><text x=\"236\" y=\"151\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"middle\">Phone B</text></svg>",
    "alt": "Two equally sized phone screens show Film Club Tonight. A uses tiny letters, B uses large letters."
  },
  "hook": [
    "Which phone shows larger letters?",
    "Phone B",
    "Phone A",
    "The second preview gives each letter more screen space. [[Font size|font-size]] affects [[readability|readability]] at the final viewing size."
  ],
  "questions": [
    [
      "After enlarging the last line, which check would confirm the repair for this audience?",
      "View the export at actual phone size",
      "Zoom in on the desktop editor",
      "The smaller display is how this audience will watch.",
      [
        [
          "Check the spelling only",
          "Spelling does not change size."
        ],
        [
          "Check the title at full desktop size",
          "The full-size preview already passed."
        ]
      ]
    ],
    [
      "Which choice helps a tightly packed line?",
      "Fewer words with larger, distinct letters",
      "More words in an even smaller font",
      "Giving each letter more space makes recognition easier.",
      [
        [
          "A thin decorative font",
          "Thin strokes disappear at small sizes."
        ],
        [
          "All capital letters in a tiny font",
          "The letters are still too small."
        ]
      ]
    ],
    [
      "Two typefaces are the same size. What should decide between them?",
      "Which one the audience can read over the real image",
      "Which one has the most decoration",
      "The shapes of the letters and background affect reading together.",
      [
        [
          "Whichever is newest",
          "Age does not affect reading."
        ],
        [
          "Whichever is longest",
          "Length is not the test."
        ]
      ]
    ]
  ],
  "remember": [
    "Choose [[font size|font-size]] at the smallest expected viewing size.",
    "A simple [[sans serif|sans-serif]] can keep letter shapes distinct.",
    "Test [[readability|readability]] on the device viewers will use."
  ],
  "objectives": [
    "Compare text at two real display sizes.",
    "Adjust lettering and judge it on a small preview."
  ],
  "realCamera": "Test your title from the back of the room and on a small screen. If it fails, shorten the line before shrinking the type.",
  "briefs": [
    [
      "A six-word banner breaks into unreadable strokes at phone size. Which change preserves the message?",
      "Cut extra words and increase the letter size",
      "Add more thin strokes",
      "Fewer words leave more space per letter."
    ],
    [
      "A decorative font makes 1 and I look alike in a room number. What should you test?",
      "A simpler typeface with distinct shapes",
      "The same typeface at lower contrast",
      "Viewers must distinguish the actual characters."
    ],
    [
      "A title must work on both a projector and a phone. Which final test covers the brief?",
      "Play the exported title at each expected size",
      "Judge only the full-screen editing monitor",
      "A change in viewing size can expose a problem hidden in the editor."
    ]
  ],
  "notes": {
    "sketch": "Draw the same short name at two sizes inside equal phone frames.",
    "frames": 2,
    "frameLabels": [
      "Small lettering",
      "Revised lettering"
    ],
    "think": "Which letter or number would an unfamiliar viewer misread first?"
  },
  "teachTitle": "Readable at the smallest size",
  "teachIntro": "Judge text on the screen your audience will use.",
  "teach": [
    "[[Readability|readability]] is how easily viewers can read your words. Text that looks huge in the editor can become tiny on a phone. Choose [[font size|font-size]] for the smallest screen your audience will use.",
    "Simple fonts read best on screens. A [[sans serif|sans-serif]] font, without the small finishing strokes on each letter, keeps shapes clear at small sizes. Decorative or thin fonts can blur together, so 1 and I or 0 and O start to look the same.",
    "If the words do not fit at a readable size, use fewer words rather than smaller letters. Then export a test and view it on a real phone, at arm’s length."
  ],
  "practiceTitle": "Make it readable",
  "checkVisual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 172\" font-family=\"Arial,sans-serif\" fill=\"#182b38\"><rect width=\"360\" height=\"172\" rx=\"8\" fill=\"#eef2f3\"/><text x=\"12\" y=\"24\" font-size=\"16\" font-weight=\"600\">Audience   /   mobile viewers</text><rect x=\"12\" y=\"34\" width=\"332\" height=\"60\" rx=\"4\" fill=\"#c8e1f1\"/><text x=\"19.0\" y=\"68\" font-size=\"15\" font-weight=\"600\">Desktop preview   All words clear</text><rect x=\"12\" y=\"99\" width=\"332\" height=\"60\" rx=\"4\" fill=\"#f9dfb8\"/><text x=\"19.0\" y=\"134\" font-size=\"15\" font-weight=\"600\">Phone preview   Last line too small</text></svg>",
    "alt": "Audience   /   mobile viewers. Desktop preview   All words clear. Phone preview   Last line too small."
  }
});
