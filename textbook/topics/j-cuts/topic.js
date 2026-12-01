/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "j-cuts",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><text x=\"12\" y=\"26\" font-family=\"Arial,sans-serif\" font-size=\"16\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Split picture and sound</text><text x=\"9\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"12\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Picture</text><rect x=\"65\" y=\"46\" width=\"136\" height=\"36\" rx=\"4\" fill=\"#3157c8\" stroke=\"none\"/><rect x=\"201\" y=\"46\" width=\"104\" height=\"36\" rx=\"4\" fill=\"#9a542e\" stroke=\"none\"/><text x=\"69\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Hall</text><text x=\"205\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Reader</text><text x=\"9\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"12\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Sound</text><rect x=\"65\" y=\"97\" width=\"102\" height=\"36\" rx=\"4\" fill=\"#3157c8\" stroke=\"none\"/><rect x=\"167\" y=\"97\" width=\"138\" height=\"36\" rx=\"4\" fill=\"#9a542e\" stroke=\"none\"/><text x=\"69\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Hall</text><text x=\"171\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Reader</text><text x=\"65\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">0s</text><text x=\"99\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">1s</text><text x=\"133\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">2s</text><text x=\"167\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">3s</text><text x=\"201\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">4s</text><text x=\"235\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">5s</text><text x=\"269\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">6s</text><text x=\"303\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">7s</text></svg>",
    "alt": "Picture: Hall 0–4 s > Reader 4–7 s. Sound: Hall 0–3 s > Reader 3–7 s"
  },
  "hook": [
    "What announces the Reader before we see them?",
    "The voice at 3 s",
    "The picture at 4 s",
    "The voice changes one second before the picture. A [[J-cut|j-cut]] leads into a new shot with its sound."
  ],
  "questions": [
    [
      "At what time does the picture change in this diagram?",
      "4 seconds",
      "3 seconds",
      "Read the boundary on the picture row.",
      [
        [
          "7 seconds",
          "Seven is the end of the diagram."
        ],
        [
          "0 seconds",
          "Read the boundary between the two picture clips."
        ]
      ]
    ],
    [
      "A gym cheer should pull us out of a quiet classroom. Which change does that?",
      "Start the cheer under the classroom picture",
      "Hold classroom sound after the gym appears",
      "The sound we hear early belongs to the upcoming space.",
      [
        [
          "Mute the classroom sound",
          "Silence does not pull viewers into the gym."
        ],
        [
          "Add a wipe to the gym shot",
          "A wipe changes the picture, not the sound."
        ]
      ]
    ],
    [
      "What happens when you move only the incoming dialogue too far left?",
      "The line seems disconnected from the speaker",
      "The incoming picture automatically gets longer",
      "Listen for how long viewers wait to see the source.",
      [
        [
          "The scene gets louder",
          "Moving a clip does not change its volume."
        ],
        [
          "The cut becomes a dissolve",
          "Moving audio does not add a transition."
        ]
      ]
    ]
  ],
  "remember": [
    "A [[split edit|split-edit]] gives picture and sound different cut points.",
    "A [[J-cut|j-cut]] introduces the next scene by ear.",
    "Measure the [[audio lead|audio-lead]] from the sound change to the picture change."
  ],
  "objectives": [
    "Read the incoming audio offset on a timeline.",
    "Make a voice lead into a picture cut."
  ],
  "realCamera": "Record a quiet doorway and a friend speaking inside. Start the voice under the doorway shot.",
  "notes": {
    "sketch": "Draw the picture and sound boundary for a hallway-to-reader cut. Mark each boundary in seconds.",
    "frames": 2,
    "frameLabels": [
      "Straight cut",
      "Sound enters early"
    ],
    "think": "How long does the viewer hear the reader before seeing them?"
  },
  "teachTitle": "Sound arrives first",
  "teachIntro": "Picture and sound do not have to cut at the same moment.",
  "teach": [
    "In a basic cut, picture and sound change together. In a [[split edit|split-edit]], they change at different moments. Split edits are one of the main reasons professional edits feel smooth.",
    "A [[J-cut|j-cut]] lets the sound of the next shot start before its picture. You hear the Reader speaking while the hallway is still on screen, and then the picture catches up. On the timeline the shape looks like the letter J: the lower audio clip reaches back under the picture before it.",
    "The time between the sound change and the picture change is the [[audio lead|audio-lead]]. A short lead of half a second to two seconds pulls the viewer into the next scene. Too long, and viewers start wondering where the voice is coming from."
  ],
  "practiceTitle": "Lead with the sound"
});
