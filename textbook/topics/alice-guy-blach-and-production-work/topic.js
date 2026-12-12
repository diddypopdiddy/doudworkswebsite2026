(function () {
  const T = window.Textbook, D = T.draw;
  T.topic({
  "slug": "alice-guy-blach-and-production-work",
  "minutes": 12,
  "bigIdea": "One of the first directors ran a whole studio.",
  "hook": {
    "svg": D.editCards("Falling Leaves  •  production credits", [["Director", "Alice Guy-Blaché", "1912"], ["Production company", "Solax", "United States"]]),
    "alt": "A credit card names Alice Guy-Blaché as director and Solax as production company.",
    "question": "Which name identifies the person who directed Falling Leaves?",
    "options": [
      "Alice Guy-Blaché",
      "Solax"
    ],
    "answer": 0,
    "reveal": "The director credit names Alice Guy-Blaché. At Solax the filmmaker also led a [[studio]] and worked as a [[producer]]."
  },
  "notes": {
    "sketch": "Place two productions on a timeline.",
    "frames": 2,
    "frameLabels": [
      "Gaumont",
      "Solax"
    ],
    "think": "What evidence in a credit tells you who organized or directed a film?"
  },
  "vocab": [
    "producer",
    "studio"
  ],
  "review": [
    "director"
  ],
  "objectives": [
    "Connect Guy-Blaché’s directing at Gaumont and leadership at Solax.",
    "Distinguish directing a scene from organizing a production."
  ],
  "sections": [
    {
      "title": "From Gaumont to Solax",
      "intro": "Follow the same filmmaker across two companies.",
      "blocks": [
        {
          "type": "text",
          "html": "<p>Alice Guy directed early story films for Gaumont in France. Guy later described an 1896 version of <em>The Cabbage Fairy</em>. The Gaumont catalogue dates its version to 1900.</p><p>In 1910 Guy-Blaché helped found Solax in the United States. As a [[producer]], Guy-Blaché organized work and resources. As a director, the filmmaker shaped performances and staged the action. A [[studio]] could support both jobs.</p>"
        },
        {
          "type": "figure",
          "svg": D.editCards("Alice Guy-Blaché", [["France  •  Gaumont", "Early story films", "Cabbage Fairy: 1900 version"], ["US  •  Solax", "Co-founded 1910", "Falling Leaves: 1912"]]),
          "alt": "Timeline of the Gaumont and Solax periods.",
          "caption": "Two companies, two countries and several production roles. <a href=\"https://blogs.loc.gov/headlinesandheroes/2022/01/alice-guy-blache/\">Library of Congress career history</a>."
        }
      ]
    },
    {
      "title": "Plan a reveal",
      "intro": "In The Cabbage Fairy, a fairy presents babies among cabbages. Plan a classroom version with a doll.",
      "blocks": [
        {
          type: 'figure',
          svg: D.editCards('Classroom plan for a reveal', [['Before filming', 'Borrow a doll.', 'Find large paper leaves.', 'Book the room.'], ['During the take', 'Look down.', 'Part the leaves.', 'Lift the doll into view.']]),
          alt: 'One list covers borrowing props and booking a room. Another gives the performer three actions.',
          caption: 'An original class plan inspired by <a href="https://www.gaumont.com/en/movie/la-fee-aux-choux">The Cabbage Fairy</a>.',
        },
        {
          type: 'quick-check', q: 'Your room is booked but the doll is missing. Which job needs attention first?',
          options: ['Producing', { text: 'Directing the gesture', clue: 'Can the performer rehearse the lift without the prop?' }],
          answer: 0, explain: 'The producer can arrange a replacement. The director can then decide when the performer should reveal it.',
        }
      ]
    },
    {
      "title": "Show what the child believes",
      "intro": "In Falling Leaves, a child hears that her sister may die when the last leaf falls.",
      "blocks": [
        {
          type: 'quick-check', q: 'Direct a silent scene. Which action shows the child thinks she can save her sister by keeping the leaves in place?',
          options: [{ text: 'Sweep the fallen leaves into a pile', clue: 'What would keep a leaf on the tree?' }, 'Tie a fallen leaf back onto a branch'],
          answer: 1, explain: 'Tying leaves to the tree makes the child’s thinking visible. A director can ask the performer to hold the knot in view.',
        },
        { type: 'callout', kind: 'try', html: 'Plan your own shot with a paper leaf. Write one request for the producer and one instruction for the performer. Compare your plan with the <a href="https://catalog.afi.com/Film/66063-FALLING-LEAVES">story summary for <i>Falling Leaves</i></a>.' }
      ]
    },
    {
      "title": "Read the production credits",
      "intro": "Identify the job from the decision.",
      "blocks": [
        {
          "type": "quick-check",
          "q": "A crew has a location and cast but needs direction for the child’s action. Who shapes the performance?",
          "options": [
            {
              "text": "Producer booking the location",
              "clue": "The question asks about what appears on camera."
            },
            "Director"
          ],
          "answer": 1,
          "explain": "The director guides what the performer does in the shot."
        }
      ]
    }
  ],
  "check": [
    {
      "q": "The lobby poster needs the studio name. Which credit goes on that line?",
      "options": [
        {
          "text": "Sam Lee",
          "clue": "Look for the company that made the film. The director gets a separate credit."
        },
        "Cedar Street Films"
      ],
      "answer": 1,
      "explain": "Cedar Street Films is the production company. Sam Lee directed this fictional short.",
      "svg": D.editCards("Class film · sample credits", [["Directed by", "Sam Lee"], ["Production company", "Cedar Street Films"]]),
      "alt": "Sample credits for a class film read directed by Sam Lee and production company Cedar Street Films."
    },
    {
      "q": "Which decision is mainly producing work?",
      "options": [
        "Organize crew, locations and resources",
        {
          "text": "Ask the performer to wait before lifting a prop",
          "clue": "Which choice arranges the production?"
        }
      ],
      "answer": 0,
      "explain": "Coordinating resources makes the shoot possible."
    },
    {
      "q": "Which description connects the two companies?",
      "options": [
        {
          "text": "Solax hired Guy before the Gaumont films",
          "clue": "Check the order of the timeline."
        },
        "Guy directed for Gaumont and later led Solax"
      ],
      "answer": 1,
      "explain": "The French work preceded the American studio."
    }
  ],
  "remember": [
    "A [[studio]] can support many productions.",
    "A [[producer]] arranges the people and resources for filming.",
    "Guy-Blaché led a [[studio]] and also directed the action on screen."
  ],
  "realCameraTitle": "Look for it",
  "realCamera": "Look at the credits of a show you know. Find one producer and one director. Write one decision each role might make."
});
})();
