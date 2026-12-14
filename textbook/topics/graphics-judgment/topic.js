/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "graphics-judgment",
  "visual": {
    "svg": Textbook.draw.studyFrame('graphics-judgment'),
    "alt": "Approved: Maya Chen · Mural artist. Rough graphic: MAYA CHNE. Timing: 0.5 s · pale text over face"
  },
  "hook": [
    "Which two problems can you identify from the approved name and duration alone?",
    "A spelling error and a very short hold",
    "A missing camera and a bad microphone",
    "The surname differs and the name flashes for half a second. Check the [[lower third|lower-third]] against the source and its [[reading time|reading-time]]."
  ],
  "questions": [
    [
      "When does the name first cover the mouth in this log?",
      "3 seconds",
      "0 seconds",
      "The speaker lifts the key at 2 seconds. At 3 seconds she leans into the name. Move the graphic and replay the approach.",
      [
        [
          "2 seconds",
          "The key comes into view then. Check the mouth."
        ],
        [
          "It stays clear throughout",
          "Check the final entry."
        ]
      ],
      "The name starts below the chin."
    ],
    [
      "Which revision fixes white text over a moving bright window?",
      "Add a dark backing and test it through the shot",
      "Change the displayed name",
      "The backing separates the letters from the changing image.",
      [
        [
          "Make the text bigger",
          "Bigger white text still washes out."
        ],
        [
          "Change the font",
          "The font is not the contrast problem."
        ]
      ]
    ],
    [
      "What final check tests the viewer’s actual experience?",
      "Watch the export at the smallest intended viewing size",
      "Check only the project’s filename",
      "Export, display size and timing all matter to a viewer.",
      [
        [
          "Watch it only in the editor",
          "The editor shows it large."
        ],
        [
          "Read the script again",
          "Watch the actual export."
        ]
      ]
    ]
  ],
  "remember": [
    "Compare each [[lower third|lower-third]] with an approved spelling.",
    "Check [[readability|readability]] and [[reading time|reading-time]] together at delivery size.",
    "Keep the full name inside the [[safe area|safe-area]] and clear of faces."
  ],
  "objectives": [
    "Locate errors in spelling, placement, contrast and duration.",
    "Repair a graphic and verify the result over the full shot."
  ],
  "realCamera": "Ask a partner to time one collision or rushed title. Replay the same moment after revision at the smallest planned viewing size.",
  "notes": {
    "sketch": "Sketch the rough name graphic and the corrected version. Label the changes a silent viewer would notice.",
    "frames": 2,
    "frameLabels": [
      "Rough version",
      "Ready for viewers"
    ],
    "think": "Which problem required playback to spot?"
  },
  "teachTitle": "Check every graphic",
  "teachIntro": "Run the same checks on every title before you export.",
  "teach": [
    "This review puts Part 11 together. Every graphic needs the same checks, in order. First, accuracy: compare each [[lower third|lower-third]] with the approved spelling of the name and role.",
    "Next, [[readability|readability]]. Is the text big enough on a phone? Does it have enough contrast through the whole shot? Is it inside the [[safe area|safe-area]] and clear of faces?",
    "Last, timing. Is the [[reading time|reading-time]] long enough for someone who has never seen it? Watch the exported video at the smallest viewing size, from start to finish, the way your audience will."
  ],
  "practiceTitle": "Repair the graphic",
  "checkVisual": {
    "svg": Textbook.draw.studyFrame('bin-lean'),
    "alt": "At zero and two seconds the name sits on the shirt. At three the same strip covers the speaker’s mouth."
  }
});
