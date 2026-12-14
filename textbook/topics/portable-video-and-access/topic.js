(function () {
  const T = window.Textbook, D = T.draw;
  T.topic({
  "slug": "portable-video-and-access",
  "minutes": 12,
  "bigIdea": "Lighter cameras let more people tell their own stories.",
  "hook": {
     "svg": T.contact([['reel-1','Film camera'],['reel-2','Camcorder'],['reel-3','Phone']]),
    "alt": "Film camera on a tripod, handheld camcorder and pocket phone.",
    "question": "Which pictured tool is easiest to keep in a pocket all day?",
    "options": [
      "The phone",
      "The film camera shown on its tripod"
    ],
    "answer": 0,
    "reveal": "The small camera can already be at the event. [[Portable video]] brought recording outside the studio, and a phone can also send footage."
  },
  "notes": {
    "sketch": "Draw two places an eyewitness and news crew might stand.",
    "frames": 2,
    "frameLabels": [
      "Witness",
      "Crew"
    ],
    "think": "What could one viewpoint leave out?"
  },
  "vocab": [
    "camcorder",
    "portable-video",
    "citizen-journalism"
  ],
  "review": [],
  "objectives": [
    "Identify how portable video changed who could record an event.",
    "Distinguish eyewitness footage from a verified account of what happened."
  ],
  "sections": [
    {
      "title": "From a crew to a carry bag",
      "intro": "Lighter recording equipment changed where cameras could go.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Film cameras exposed film that needed processing. In the 1960s, portable videotape systems let small crews record away from a studio. Early systems could use a separate recorder.</p><p>In 1983 Sony sold Betamovie, a [[camcorder]] that combined the camera and recorder. In 2000 Sharp sold a phone that could send still photos. Later phones could also record and send [[portable video]].</p>"
        },
        {
          "type": "figure",
          "body": "hcx1600", "view": "hero", "alt": "Class HC-X1600 camcorder with built-in lens and recorder.",
          "caption": "This is the class HC-X1600, a modern camcorder. One operator can carry both the camera and recorder in one unit."
        }
      ]
    },
    {
      "title": "Who has the camera?",
      "intro": "Local access can reveal a viewpoint the visiting crew missed.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>[[Citizen journalism]] includes reporting by people who witness events in their community. A student on a bus may record a road closure before a newsroom can get there.</p><p>A recording shows one angle over one period of time. Find the original source, place and time before using it to explain an event.</p>"
        },
        {
          "type": "figure",
          "svg": D.editCards("Same event  •  two positions", [["Witness on bus", "Camera present", "Records closure starting"], ["News crew later", "Arrives after closure", "Checks cause with officials"]]),
          "alt": "Witness sees the start. A later crew can interview people and confirm facts.",
          "caption": "Different vantage points answer different questions."
        },
        {
          "type": "callout",
          "kind": "consider",
          "html": "A close shot may show one person shouting. What would a wider view or an earlier recording add?"
        }
      ]
    },
    {
      "title": "Name the change in access",
      "intro": "Use the example to separate capture from verification.",
      "blocks": [
        {
          "type": "quick-check",
          "q": "An eyewitness records rising water from a safe window before the news crew arrives. Which change made that view possible?",
          "options": [
            "A camera was already with the witness.",
            {
              "text": "The phone verified the cause of the flooding.",
              "clue": "Think about access versus verification."
            }
          ],
          "answer": 0,
          "explain": "Portability let someone record that place and moment."
        }
      ]
    }
  ],
  "check": [
    {
      "q": "Which feature makes the pictured device a camcorder?",
      "options": [
        "It captures and records video in one body.",
        {
          "text": "It sends the picture to a separate film recorder.",
          "clue": "Look for a camera with its recorder built into the same body."
        }
      ],
      "answer": 0,
      "explain": "A camcorder captures and records video in one portable unit.",
      "media": "cam-hcx1600-hero",
      "alt": "A class HC-X1600 with its lens, grip and recording controls."
    },
    {
      "q": "A resident records a flooded street as news for neighbors. What practice does this illustrate?",
      "options": [
        {
          "text": "A studio-only broadcast",
          "clue": "Who is reporting and where are they?"
        },
        "Citizen journalism"
      ],
      "answer": 1,
      "explain": "A community member documents an event directly."
    },
    {
      "q": "A short eyewitness clip appears online without a date. Before explaining the event, what should an editor do?",
      "options": [
        {
          "text": "Assume the upload date is the event date",
          "clue": "A repost can be newer than the images."
        },
        "Confirm source, time and place"
      ],
      "answer": 1,
      "explain": "Context must be checked before the clip supports a claim."
    }
  ],
  "remember": [
    "[[Portable video]] let smaller crews record outside studios.",
    "A [[camcorder]] combines a video camera and recorder in one device.",
    "[[Citizen journalism]] adds eyewitness views that still need context."
  ],
  "realCameraTitle": "Look for it",
  "realCamera": "Find an eyewitness recording in a news report. Identify the credited source and a fact the report checked separately."
});
})();
