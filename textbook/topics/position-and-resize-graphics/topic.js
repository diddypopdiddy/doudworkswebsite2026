/* Lesson evidence, checks and guided-note prompts. */
Textbook.postTopic({
  "slug": "position-and-resize-graphics",
  "visual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect x=\"0\" y=\"0\" width=\"320\" height=\"180\" rx=\"4\" fill=\"#f3f1ec\" stroke=\"none\"/><rect x=\"7\" y=\"7\" width=\"306\" height=\"165\" rx=\"4\" fill=\"#bacad0\" stroke=\"none\"/><path d=\"M7 130 L313 108 V172 H7Z\" fill=\"#9b8b79\"/><path d=\"M137 159 Q142 105 179 102 Q212 101 229 163Z\" fill=\"#3157c8\"/><ellipse cx=\"182\" cy=\"81\" rx=\"27\" ry=\"34\" fill=\"#e9c6a5\"/><path d=\"M154 73 Q157 34 191 47 Q210 50 209 70 Q181 59 154 73Z\" fill=\"#342922\"/><path d=\"M172 91h17\" stroke=\"#754c43\" stroke-width=\"2\"/><rect x=\"26\" y=\"20\" width=\"268\" height=\"135\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><rect x=\"238\" y=\"116\" width=\"109\" height=\"29\" rx=\"4\" fill=\"#233447\" stroke=\"none\"/><text x=\"244\" y=\"136\" font-family=\"Arial,sans-serif\" font-size=\"13\" font-weight=\"600\" fill=\"#fff\" text-anchor=\"start\">COURSE NEWS</text></svg>",
    "alt": "The words COURSE NEWS sit at the far right. The right letters cross the dashed safe-area guide and the screen edge."
  },
  "hook": [
    "Which part of the logo is nearest the cropped edge?",
    "The right end",
    "The left end",
    "The last letters cross the guide. Change [[position|position]] or [[scale|scale]] to bring the whole graphic into the [[safe area|safe-area]]."
  ],
  "questions": [
    [
      "Which single control will fix the logo problem in this report?",
      "Horizontal position",
      "Scale",
      "Moving the logo keeps the letters their current size.",
      [
        [
          "Rotation",
          "Rotating does not move it away from the edge."
        ],
        [
          "Opacity",
          "Fading does not move it."
        ]
      ]
    ],
    [
      "A centered card is too wide for the guide. What would preserve its center?",
      "Reduce scale",
      "Move it farther left at the same size",
      "Both outer edges need to come inward.",
      [
        [
          "Increase scale",
          "Bigger makes it wider still."
        ],
        [
          "Rotate it",
          "Rotation does not shrink the width."
        ]
      ]
    ],
    [
      "What must fit inside the guide?",
      "The entire visible graphic",
      "Only its anchor point",
      "Letters can cross the guide even when their anchor is inside.",
      [
        [
          "Only the first letter",
          "Every edge must fit."
        ],
        [
          "Nothing; the guide is optional",
          "Graphics outside it may be cropped."
        ]
      ]
    ]
  ],
  "remember": [
    "[[Position|position]] moves the graphic without resizing it.",
    "[[Scale|scale]] changes its size around an anchor.",
    "Check every edge against the [[safe area|safe-area]]."
  ],
  "objectives": [
    "Identify which edge crosses a safe-area guide.",
    "Move and shrink a graphic to fit its space."
  ],
  "realCamera": "Move and resize a logo inside the guide. Play at the smallest delivery size. Check all four edges and read the smallest letters.",
  "notes": {
    "sketch": "Draw safe guides and the edges of the logo before and after adjustment.",
    "frames": 2,
    "frameLabels": [
      "Logo crossing guide",
      "Full logo inside"
    ],
    "think": "Which control changed the logo’s size and which moved it?"
  },
  "teachTitle": "Keep graphics inside the guide",
  "teachIntro": "Move and resize graphics so nothing gets cut off.",
  "teach": [
    "Different screens crop the picture slightly differently. A TV, a projector or a phone app may cut off the outer edges. The [[safe area|safe-area]] is a guide line inside the frame. Anything inside it is very likely to be seen on every screen.",
    "Two controls fix most problems. [[Position|position]] moves a graphic up, down, left or right without changing its size. [[Scale|scale]] makes it bigger or smaller around its anchor point, which is usually the centre.",
    "If a logo is the right size but too close to the edge, change the position. If a graphic is too wide to fit between the guides, reduce the scale. Then check every edge of the graphic, not just its centre point."
  ],
  "practiceTitle": "Fit the graphic",
  "checkVisual": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 172\" font-family=\"Arial,sans-serif\" fill=\"#182b38\"><rect width=\"360\" height=\"172\" rx=\"8\" fill=\"#eef2f3\"/><text x=\"12\" y=\"24\" font-size=\"16\" font-weight=\"600\">Sponsor logo   /   position check</text><rect x=\"12\" y=\"34\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c8e1f1\"/><text x=\"19.0\" y=\"58\" font-size=\"15\" font-weight=\"600\">Size   Approved</text><rect x=\"12\" y=\"77.3333\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#f9dfb8\"/><text x=\"19.0\" y=\"101\" font-size=\"15\" font-weight=\"600\">Vertical   Centered</text><rect x=\"12\" y=\"120.667\" width=\"332\" height=\"38.3333\" rx=\"4\" fill=\"#c4e4d9\"/><text x=\"19.0\" y=\"144\" font-size=\"15\" font-weight=\"600\">Right edge   24 px past guide</text></svg>",
    "alt": "Sponsor logo   /   position check. Size   Approved. Vertical   Centered. Right edge   24 px past guide."
  }
});
