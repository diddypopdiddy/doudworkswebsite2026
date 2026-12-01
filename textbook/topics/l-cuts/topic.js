/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "l-cuts",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><text x=\"12\" y=\"26\" font-family=\"Arial,sans-serif\" font-size=\"16\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Split picture and sound</text><text x=\"9\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"12\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Picture</text><rect x=\"65\" y=\"46\" width=\"102\" height=\"36\" rx=\"4\" fill=\"#3157c8\" stroke=\"none\"/><rect x=\"167\" y=\"46\" width=\"138\" height=\"36\" rx=\"4\" fill=\"#9a542e\" stroke=\"none\"/><text x=\"69\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Speaker</text><text x=\"171\" y=\"68\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Listener</text><text x=\"9\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"12\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">Sound</text><rect x=\"65\" y=\"97\" width=\"170\" height=\"36\" rx=\"4\" fill=\"#3157c8\" stroke=\"none\"/><rect x=\"235\" y=\"97\" width=\"70\" height=\"36\" rx=\"4\" fill=\"#9a542e\" stroke=\"none\"/><text x=\"69\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Speaker</text><text x=\"239\" y=\"119\" font-family=\"Arial,sans-serif\" font-size=\"11\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">Room</text><text x=\"65\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">0s</text><text x=\"99\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">1s</text><text x=\"133\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">2s</text><text x=\"167\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">3s</text><text x=\"201\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">4s</text><text x=\"235\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">5s</text><text x=\"269\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">6s</text><text x=\"303\" y=\"159\" font-family=\"Arial,sans-serif\" font-size=\"10\" font-weight=\"600\" fill=\"#171b1f\" text-anchor=\"start\">7s</text></svg>",
    "alt": "Picture: Speaker 0–3 s > Listener 3–7 s. Sound: Speaker 0–5 s > Room 5–7 s"
  },
  "hook": [
    "Whose words continue over the new face?",
    "The speaker’s",
    "The listener’s",
    "The listener appears at 3 s while the speaker continues until 5 s. That overlap makes an [[L-cut|l-cut]]."
  ],
  "questions": [
    [
      "For how long does the voice carry over the listener?",
      "2 seconds",
      "5 seconds",
      "Subtract the picture change at 3 s from the voice ending at 5 s.",
      [
        [
          "3 seconds",
          "Three is when the picture changes, not how long the overlap lasts."
        ],
        [
          "8 seconds",
          "Subtract the picture change from the voice end."
        ]
      ]
    ],
    [
      "A listener smiles during the speaker’s last word. Which cut shows both events?",
      "Cut to the smile while the last word continues",
      "Wait until the voice ends to show the listener",
      "The smile and the last word can occupy the same moment.",
      [
        [
          "Show the smile in a separate scene later",
          "The smile reacts to this line."
        ],
        [
          "Cut the last word out",
          "The last word is part of the moment."
        ]
      ]
    ],
    [
      "A voice disappears halfway through a word. What should you change?",
      "Extend the outgoing sound beyond the picture cut",
      "Shorten the outgoing sound more",
      "Listen for the entire word over the reaction.",
      [
        [
          "Add music over the gap",
          "Music does not finish the word."
        ],
        [
          "Mute the whole clip",
          "The word still needs to be heard."
        ]
      ]
    ]
  ],
  "remember": [
    "An [[L-cut|l-cut]] keeps the outgoing sound after its picture ends.",
    "An [[audio tail|audio-tail]] can carry a complete word across the cut.",
    "Use a [[reaction shot|reaction-shot]] while the speaker finishes a thought."
  ],
  "objectives": [
    "Identify the voice that crosses a picture change.",
    "Extend outgoing sound over a listener."
  ],
  "realCamera": "Record a friend telling a short story and a listener nodding. Keep the final line over the nod.",
  "notes": {
    "sketch": "Draw the picture and sound boundary for a cut from the speaker to the listener.",
    "frames": 2,
    "frameLabels": [
      "Both change together",
      "Outgoing voice continues"
    ],
    "think": "Which part of the line would viewers miss if both tracks ended together?"
  },
  "teachTitle": "Sound stays behind",
  "teachIntro": "Let a voice finish over the next picture.",
  "teach": [
    "An [[L-cut|l-cut]] is the opposite of a J-cut. The picture changes, but the sound of the first shot keeps going for a moment. On the timeline the audio clip sticks out past the picture, making the shape of the letter L.",
    "The extra sound after the picture change is the [[audio tail|audio-tail]]. It is most often used in conversations. The speaker finishes the sentence while we cut to the listener, so we see the listener react while hearing the end of the line.",
    "L-cuts make dialogue feel natural, because in real life we often look at the listener before the speaker stops talking. Check that the tail carries whole words. A voice that cuts off in the middle of a word sounds like a mistake."
  ],
  "practiceTitle": "Let the line finish"
});
