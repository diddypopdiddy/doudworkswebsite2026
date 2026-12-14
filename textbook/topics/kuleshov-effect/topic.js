/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "kuleshov-effect",
  "visual": {
    "svg": Textbook.contact([['p10-lunch-soup','A   Soup'],['p10-neutral-face','Same face'],['p10-birthday-cake','B   Cake'],['p10-neutral-face','Same face']],2),
    "alt": "A bowl of soup followed by a neutral face. A cake followed by exactly the same face."
  },
  "hook": [
    "Which earlier image gives the face a reason to seem hungry?",
    "The soup",
    "The birthday cake",
    "Both versions end on the same face. The [[Kuleshov effect|kuleshov-effect]] lets the object change our reading of that face."
  ],
  "questions": [
    [
      "Which element must be identical in both silent cuts to isolate the effect of the food?",
      "The face clip and its length",
      "Only the location of the camera",
      "A new expression would give another reason for the change.",
      [
        [
          "The plate in both shots",
          "The food is the one thing we want to change."
        ],
        [
          "The colour of the object",
          "The object can change; the face must not."
        ]
      ]
    ],
    [
      "A neutral face follows an empty chair. What might viewers infer?",
      "Someone is missed",
      "The person is reading a menu",
      "The empty place can suggest an absence.",
      [
        [
          "The person is about to sneeze",
          "Nothing in the shots suggests a sneeze."
        ],
        [
          "The person is angry at the camera",
          "An empty chair suggests absence, not anger."
        ]
      ]
    ],
    [
      "Which edit tests the importance of context?",
      "Swap the chair for a trophy and replay the same face",
      "Swap both the face and the chair",
      "Changing only the surrounding object isolates its effect.",
      [
        [
          "Replace the face with a smiling one",
          "Changing the face adds a second variable."
        ],
        [
          "Show the face twice in a row",
          "Nothing has changed around the face."
        ]
      ]
    ]
  ],
  "remember": [
    "A [[reaction shot|reaction-shot]] invites a guess about a feeling.",
    "[[Context|context]] supplies clues when the expression stays still.",
    "Test the [[Kuleshov effect|kuleshov-effect]] by changing one neighboring image."
  ],
  "objectives": [
    "Identify the shot that changes a viewer’s inference.",
    "Compare two readings of one unchanged face."
  ],
  "realCamera": "Pair the same two-second face clip with a trophy and then a torn ticket. Ask what the person feels and which image gave that clue.",
  "briefs": [
    [
      "A neutral face follows an untouched birthday cake. Which interpretation has support?",
      "Anticipation of a celebration",
      "The face identifies the baker’s exact age",
      "An object suggests an occasion but cannot prove a biography."
    ],
    [
      "Which pair is the fairest comparison of two audience reactions?",
      "Same face after cake and after marked paper",
      "Different faces, different objects, different durations",
      "Holding the face and timing constant isolates context."
    ],
    [
      "A viewer reads worry where you expected relief. What should you ask?",
      "Which detail suggested worry?",
      "Why did you ignore the correct feeling?",
      "An inference can differ; the supporting image tells you what was communicated."
    ]
  ],
  "notes": {
    "sketch": "Draw the same expression twice. Add a different object under each face.",
    "frames": 2,
    "frameLabels": [
      "After the soup",
      "After the cake"
    ],
    "think": "What stayed constant in your test and why was that important?"
  },
  "teachTitle": "Same face, different feeling",
  "teachIntro": "The shot next to a face changes how we read it.",
  "teach": [
    "The [[Kuleshov effect|kuleshov-effect]] takes its name from filmmaker Lev Kuleshov. Try a version of the experiment here. Watch the same face beside different objects and notice what you imagine the person is thinking.",
    "A [[reaction shot|reaction-shot]] invites viewers to connect an expression to something nearby. One viewer might read a face beside soup as hungry. Another might see disappointment. The object gives [[context|context]] for both readings.",
    "Editors use this all the time. A neutral face after a birthday cake can read as happy or as lonely, depending on what came before. To test it, change only the neighbouring shot and keep the face clip exactly the same."
  ],
  "practiceTitle": "Change the context",
  "checkVisual": {
    "svg": Textbook.draw.studyFrame('bin-context'),
    "alt": "Soup leads to a two-second reaction. Cake leads to the same two-second reaction."
  }
});
