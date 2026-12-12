(function () {
  const T = window.Textbook, D = T.draw;
  const reel = T.mediaRecord('p7-coverage');
  T.topic({
  "slug": "record-coverage-and-takes",
  "minutes": 12,
  "bigIdea": "Get the shots you planned, plus extras.",
  "hook": {
    "svg": D.editCards("The Note  •  card inventory", [["Shot list: 6 setups", "S04 master", "S05 medium", "S06 detail ..."], ["Card: 14 clips", "S04 T01, S04 T02", "S05 T01, S05 T02", "S06 T01, S06 T02 ..."]]),
    "alt": "Same shot numbers appear with multiple take numbers.",
    "question": "How can six planned setups produce fourteen clips?",
    "options": [
      "Several attempts can share one shot number.",
      "The editor must have lost eight setups."
    ],
    "answer": 0,
    "reveal": "S04 appears as T01 and T02. Each attempt gets a [[take number]]. An extra usable attempt can be a [[safety take]]."
  },
  "notes": {
    "sketch": "Label a master, its safety and one detail shot.",
    "frames": 3,
    "frameLabels": [
      "Master",
      "Safety",
      "Detail"
    ],
    "think": "What new information would a close-up provide?"
  },
  "vocab": [
    "take-number",
    "safety-take",
    "b-roll"
  ],
  "review": [
    "coverage",
    "slate"
  ],
  "objectives": [
    "Separate new coverage from another take of the same shot.",
    "Choose the next take or detail that gives the editor a usable option."
  ],
  "sections": [
    {
      "title": "One setup, several attempts",
      "intro": "Keep the slate tied to the planned setup.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>S04 is the wide master of the complete classroom action. Each repeat gets another [[take number]]. Record a [[safety take]] after a usable attempt if time allows.</p><p>S05 and S06 change the framing. They add [[coverage]] of the same movement. [[B-roll]] can show a relevant detail, such as the clock the Reader looks toward.</p>"
        },
        {
          "type": "figure",
          "svg": D.editCards("The Note  •  card inventory", [["Shot list: 6 setups", "S04 master", "S05 medium", "S06 detail ..."], ["Card: 14 clips", "S04 T01, S04 T02", "S05 T01, S05 T02", "S06 T01, S06 T02 ..."]]),
          "alt": "Shot list and camera-card counts with repeated take numbers.",
          "caption": "Redoing S04 creates a new take. Changing to S06 creates a new setup."
        }
      ]
    },
    {
      "title": "Watch the full coverage reel",
      "intro": "See the same action recorded at three shot sizes.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Play the master, medium and book detail in shooting order. Compare the part of the movement each setup preserves. Decide where the editor could change size without repeating the action.</p>"
        },
        {
          "type": "video-segments",
          "media": "p7-coverage",
          "caption": "The wide master, medium and book detail are separate takes from the shoot. Watch how the timing changes.",
          "segments": [
            {
              "label": "S04 master",
              "from": 0,
              "to": reel.events.medium
            },
            {
              "label": "S05 medium",
              "from": reel.events.medium,
              "to": reel.events.detail
            },
            {
              "label": "S06 detail",
              "from": reel.events.detail,
              "to": reel.duration
            }
          ],
          "pauses": [
            {
              "at": 8.45,
              "prompt": "What movement must the medium take repeat to match this sit?"
            },
            {
              "at": reel.events.detail + 3.5,
              "prompt": "Where in this close shot could you match the opening of the book?"
            }
          ]
        }
      ]
    },
    {
      "title": "Choose what to record next",
      "intro": "Each choice should solve a particular editing need.",
      "blocks": [
        {
          "type": "quiz",
          "items": [
            {
              "q": "S04 is usable and the crew has time for one more attempt in the same setup.",
              "options": [
                {
                  "text": "Call the repeat S05 because it is the next clip",
                  "clue": "Did the planned setup change?"
                },
                "Slate S04 T02 and record a safety take"
              ],
              "answer": 1,
              "explain": "T02 gives the editor another complete S04."
            },
            {
              "q": "The clock matters but appears tiny in every master take.",
              "options": [
                {
                  "text": "Record three more identical masters",
                  "clue": "What information is missing from every frame?"
                },
                "Record a clock insert from the Reader’s viewpoint"
              ],
              "answer": 1,
              "explain": "The insert provides new coverage of the clock."
            },
            {
              "q": "A perfect book close-up begins after the hand already touched it.",
              "options": [
                "Repeat the whole reach with a lead-in and a hold",
                {
                  "text": "Stop filming because the book is sharp",
                  "clue": "Look for overlap with the master."
                }
              ],
              "answer": 0,
              "explain": "The complete action gives the editor a matching cut point."
            }
          ]
        }
      ]
    },
    {
      id: 'camera-practice', title: 'Slate and record three takes',
      intro: 'Your shot list calls this setup S04. Keep that shot number and change the take number on each attempt.',
      blocks: [{
        type: 'camera-sim', title: 'Record two attempts and a safety', body: 'g97', level: 1, scene: 'note-library',
        start: { power: true }, kit: ['slate'], callAction: true,
        tasks: [1, 2, 3].map(n => ({
          text: 'Slate S04 take ' + n + (n === 3 ? ' as the safety' : '') + ' and record the reader sitting down.',
          hint: 'Choose the slate in the kit bag, set shot S04 and take ' + n + ', start recording, and call action. Keep rolling until the reader has settled into the chair.',
          check: s => s.takes.some(t => t.slate && t.slate.shot === 'S04' && Number(t.slate.take) === n && t.covers('sit', 'sit', .5) && !t.interrupted)
        })), doneText: 'The editor can identify both attempts and the safety take.'
      }]
    }
  ],
  "check": [
    {
      "q": "The crew repeats the close-up once more. What goes on the next slate?",
      "options": [
        {
          "text": "S10 T01",
          "clue": "The framing stays the same. Which field counts attempts?"
        },
        "S09 T03"
      ],
      "answer": 1,
      "explain": "The hand close-up stays shot 09. After two attempts, the next take is 03.",
      "svg": D.editCards("Concert · camera log", [["S09 T01", "Hands on keys", "Focus soft"], ["S09 T02", "Hands on keys", "Bench creaks"]]),
      "alt": "Shot 09 take 01 shows hands on keys with soft focus. Shot 09 take 02 repeats the hands and records a creaking bench."
    },
    {
      "q": "You have one clean take and film a second clean one with identical framing. What have you gained?",
      "options": [
        {
          "text": "A different angle",
          "clue": "Did the camera move?"
        },
        "A safety take"
      ],
      "answer": 1,
      "explain": "An extra usable attempt protects the edit."
    },
    {
      "q": "What extra image would support the Reader’s glance toward the clock?",
      "options": [
        "An insert of the clock",
        {
          "text": "A second take of the empty hallway",
          "clue": "Which object answers the glance?"
        }
      ],
      "answer": 0,
      "explain": "The clock detail tells viewers what the Reader saw."
    }
  ],
  "remember": [
    "Give each attempt its own [[take number]].",
    "Get a [[safety take]] while the setup is ready.",
    "Plan [[coverage]] and relevant [[B-roll]] for the editor."
  ],
  "realCamera": "Record one action three times. Keep the shot number and change the take number. Log the filenames. Have a partner find your pick without help."
});
})();
