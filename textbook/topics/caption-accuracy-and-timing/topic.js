/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "caption-accuracy-and-timing",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><rect x=\"6\" y=\"10.0\" width=\"308\" height=\"76.0\" rx=\"6\" fill=\"#fff\" stroke=\"#cad0ce\"/><text x=\"13\" y=\"26.0\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#465765\" text-anchor=\"start\">Spoken at 0 s</text><rect x=\"13.0\" y=\"32.0\" width=\"290.0\" height=\"49.0\" rx=\"4\" fill=\"#dce5f7\" stroke=\"none\"/><text x=\"18.0\" y=\"60.5\" font-family=\"Arial,sans-serif\" font-size=\"13\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">I reach for the book on the table.</text><rect x=\"6\" y=\"90.0\" width=\"308\" height=\"76.0\" rx=\"6\" fill=\"#fff\" stroke=\"#cad0ce\"/><text x=\"13\" y=\"106.0\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#465765\" text-anchor=\"start\">Caption at 1 s</text><rect x=\"13.0\" y=\"112.0\" width=\"290.0\" height=\"49.0\" rx=\"4\" fill=\"#dce5f7\" stroke=\"none\"/><text x=\"18.0\" y=\"140.5\" font-family=\"Arial,sans-serif\" font-size=\"13\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">I reach for the boot on the table.</text></svg>",
    "alt": "Spoken at 0 s: I reach for the book on the table.. Caption at 1 s: I reach for the boot on the table."
  },
  "hook": [
    "What must change to match this spoken line?",
    "Change “boot” to “book” and start earlier",
    "Change only the font color",
    "Both the noun and its start time differ. Accurate [[captions|captions]] need accurate [[caption timing|caption-timing]]."
  ],
  "questions": [
    [
      "Which caption belongs at 2 seconds to explain why the doors open?",
      "[school bell rings]",
      "[something happens]",
      "A specific sound label communicates the information the viewer missed.",
      [
        [
          "[music]",
          "Which sound matters to the story?"
        ],
        [
          "[noise]",
          "Name the specific sound."
        ]
      ]
    ],
    [
      "What makes a caption track closed?",
      "The viewer can switch it on or off",
      "It always translates speech into another language",
      "Closed refers to display control.",
      [
        [
          "It appears in a box",
          "Closed is about switching on or off."
        ],
        [
          "It is always at the top",
          "Position is not what makes it closed."
        ]
      ]
    ],
    [
      "How do you verify a sentence that a machine transcribed incorrectly?",
      "Listen at that cue and compare the words with the recording",
      "Accept any sentence with the right length",
      "Timing alone cannot repair a changed meaning.",
      [
        [
          "Trust the machine because it is fast",
          "Machines make mistakes."
        ],
        [
          "Shorten the caption to fit",
          "The words must match the recording."
        ]
      ]
    ]
  ],
  "remember": [
    "[[Captions|captions]] include speech and meaningful sound.",
    "Viewers can toggle [[closed captions|closed-captions]]; translated dialogue may appear as [[subtitles|subtitles]].",
    "Check [[caption timing|caption-timing]] at the start and end of each spoken phrase."
  ],
  "objectives": [
    "Compare an incorrect cue with an approved transcript.",
    "Correct caption words and align their start and end times."
  ],
  "realCamera": "Caption three phrases from a new clip. Watch muted for meaning, then listen and check the first and last word of each cue.",
  "notes": {
    "sketch": "Write one spoken phrase and its correct cue. Mark the first and last audible words with times.",
    "frames": 2,
    "frameLabels": [
      "Spoken phrase",
      "Corrected cue"
    ],
    "think": "How would an early cue change the audience’s experience?"
  },
  "teachTitle": "Right words, right moment",
  "teachIntro": "Captions must match what is said and when.",
  "teach": [
    "[[Captions|captions]] show spoken words and important sounds as text. Deaf and hard-of-hearing viewers rely on them, and so do people watching with the sound off. [[Closed captions|closed-captions]] can be switched on or off by the viewer. [[Subtitles|subtitles]] usually translate or transcribe dialogue.",
    "Accuracy means every word matches what was said. Automatic transcription is a helpful start, but it gets names, technical words and quiet speech wrong. Listen to each line and fix every mistake. Include sounds that matter to the story, such as [school bell rings].",
    "[[Caption timing|caption-timing]] means each caption appears when the words start and disappears when they end. A caption that comes too late or stays too long confuses viewers. Check both the start and the end of every line."
  ],
  "practiceTitle": "Correct the captions",
  "checkVisual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 172\" font-family=\"Arial,sans-serif\" fill=\"#182b38\"><rect width=\"360\" height=\"172\" rx=\"8\" fill=\"#eef2f3\"/><text x=\"12\" y=\"24\" font-size=\"16\" font-weight=\"600\">Sound log   /   hallway scene</text><rect x=\"12\" y=\"34\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c8e1f1\"/><text x=\"19.0\" y=\"58\" font-size=\"15\" font-weight=\"600\">0 s   Quiet hall</text><rect x=\"12\" y=\"77.3333\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#f9dfb8\"/><text x=\"19.0\" y=\"101\" font-size=\"15\" font-weight=\"600\">2 s   School bell rings</text><rect x=\"12\" y=\"120.667\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c4e4d9\"/><text x=\"19.0\" y=\"144\" font-size=\"15\" font-weight=\"600\">3 s   Classroom doors open</text></svg>",
    "alt": "Sound log   /   hallway scene. 0 s   Quiet hall. 2 s   School bell rings. 3 s   Classroom doors open."
  },
  "practiceIntro": "Use the book narration for this exercise. Listen first. Match each cue to the spoken words, then mute the sound and read all three cues in sequence."
});
