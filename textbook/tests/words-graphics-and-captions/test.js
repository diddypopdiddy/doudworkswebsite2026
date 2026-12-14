/* Student test. Keys are held separately. */
window.TEXTBOOK_TEST = {
  "part": "words-graphics-and-captions",
  "minutes": 45,
  "instructions": "Answer every item. Select the one best answer for each multiple-choice question. Use the two written responses to explain specific edits.",
  "sections": [
    {
      "title": "Section A · Terms and foundations",
      "items": [
        {
          "id": "a-match",
          "level": 1,
          "obj": 0,
          "topic": "opening-titles-lower-thirds-and-credits",
          "type": "match",
          "stem": "Match each description to a term. Two terms remain unused.",
          "terms": [
            "title",
            "font",
            "scale",
            "safe area",
            "lower third",
            "credits",
            "background box",
            "caption timing",
            "end card",
            "drop shadow"
          ],
          "defs": [
            "A graphic that often identifies a speaker near the bottom of the frame.",
            "An editable graphic that displays words.",
            "When a caption begins and ends relative to its sound.",
            "A setting that changes the size of a graphic.",
            "The design of the letters used in text.",
            "A list that acknowledges people who contributed to a production.",
            "An inner boundary used to protect important text from cropping.",
            "A shape placed behind words to separate them from the picture."
          ]
        },
        {
          "id": "a2",
          "type": "mc",
          "level": 1,
          "topic": "add-and-edit-titles",
          "obj": 0,
          "stem": "Which field changes the displayed words of a title?",
          "options": [
            "Position X",
            "Text",
            "Scale",
            "Opacity"
          ]
        },
        {
          "id": "a3",
          "type": "mc",
          "level": 1,
          "topic": "opening-titles-lower-thirds-and-credits",
          "obj": 0,
          "stem": "What normally identifies the people who made a film?",
          "options": [
            "Credits",
            "Safe-area guides",
            "Captions",
            "A playhead marker"
          ]
        },
        {
          "id": "a4",
          "type": "mc",
          "level": 1,
          "topic": "caption-accuracy-and-timing",
          "obj": 0,
          "stem": "What distinguishes closed captions?",
          "options": [
            "They must be translated into another language",
            "They never include sound descriptions",
            "They are permanently part of every picture",
            "Viewers can turn them on or off"
          ]
        }
      ]
    },
    {
      "title": "Section B · Read the evidence",
      "items": [
        {
          "id": "b1",
          "type": "mc",
          "level": 2,
          "topic": "position-and-resize-graphics",
          "obj": 0,
          "stem": "Which change directly fixes the logo crossing the right guide?",
          "options": [
            "Raise the volume",
            "Move it farther right",
            "Move it left until all letters fit",
            "Shorten its duration"
          ],
          "svg": Textbook.draw.studyFrame('position-and-resize-graphics'),
          "alt": "The words COURSE NEWS sit at the far right. The right letters cross the dashed safe-area guide and the screen edge."
        },
        {
          "id": "b2",
          "type": "mc",
          "level": 2,
          "topic": "stack-text-and-track-order",
          "obj": 0,
          "stem": "Why can the name disappear?",
          "options": [
            "The interview video is on the lowest track",
            "The opaque box occupies a track above the name",
            "A text layer always hides itself",
            "V2 cannot contain text"
          ],
          "svg": Textbook.draw.studyFrame('stack-text-and-track-order'),
          "alt": "V3 top: Opaque blue box. V2: Maya Chen. V1 bottom: Interview shot"
        },
        {
          "id": "b3",
          "type": "mc",
          "level": 2,
          "topic": "text-size-and-readability",
          "obj": 0,
          "stem": "Which preview makes the words easier to distinguish from this viewing distance?",
          "options": [
            "Phone B",
            "Phone A",
            "Both show identical letter size",
            "Neither has text"
          ],
          "svg": Textbook.draw.studyFrame('text-size-and-readability'),
          "alt": "Two equally sized phone screens show Film Club Tonight. A uses tiny letters, B uses large letters."
        },
        {
          "id": "b4",
          "type": "mc",
          "level": 2,
          "topic": "text-contrast",
          "obj": 0,
          "stem": "What specifically improves the lower example?",
          "options": [
            "The text is translated",
            "The graphic is held longer",
            "The name is spelled differently",
            "The backing separates light letters from light sky"
          ],
          "svg": Textbook.draw.studyFrame('text-contrast'),
          "alt": "White letters over the bright window above. The same letters on a dark backing below."
        },
        {
          "id": "b5",
          "type": "mc",
          "level": 2,
          "topic": "text-placement",
          "obj": 0,
          "stem": "What part of the picture should the editor uncover?",
          "options": [
            "The top-left background",
            "The empty floor",
            "The speaker’s mouth",
            "The safe-area guide itself"
          ],
          "svg": Textbook.draw.studyFrame('text-placement'),
          "alt": "Maya Chen name graphic lies over the mouth of the person in the middle of the frame."
        },
        {
          "id": "b6",
          "type": "mc",
          "level": 2,
          "topic": "opening-titles-lower-thirds-and-credits",
          "obj": 0,
          "stem": "Which element identifies a speaker without interrupting the interview?",
          "options": [
            "A scrolling list of camera operators",
            "A lower third with name and role",
            "A final website card",
            "A new full-screen opening title"
          ]
        },
        {
          "id": "b7",
          "type": "mc",
          "level": 2,
          "topic": "information-on-screen",
          "obj": 0,
          "stem": "What is the strongest reason to use a short information graphic?",
          "options": [
            "It can add a specific date or place while the voice explains the event",
            "It allows smaller letters",
            "It replaces all captions",
            "It makes every sentence appear twice"
          ]
        },
        {
          "id": "b8",
          "type": "mc",
          "level": 2,
          "topic": "title-timing",
          "obj": 0,
          "stem": "Using words ÷ 3 + 1, what starting hold fits a six-word title?",
          "options": [
            "1 second",
            "6 seconds",
            "9 seconds",
            "3 seconds"
          ]
        }
      ]
    },
    {
      "title": "Section C · Make a decision",
      "items": [
        {
          "id": "c1",
          "type": "mc",
          "level": 3,
          "topic": "graphics-judgment",
          "obj": 1,
          "stem": "The name and duration have been repaired. What else in this rough cut requires attention?",
          "options": [
            "A new title for the whole film",
            "A faster music track",
            "Contrast and overlap with the face",
            "An additional crew credit"
          ],
          "svg": Textbook.draw.studyFrame('graphics-judgment'),
          "alt": "Approved: Maya Chen · Mural artist. Rough graphic: MAYA CHNE. Timing: 0.5 s · pale text over face"
        },
        {
          "id": "c2",
          "type": "mc",
          "level": 3,
          "topic": "add-and-edit-titles",
          "obj": 1,
          "stem": "Which edit brings this graphic into agreement with its approved source?",
          "options": [
            "Change the approved document to match the title",
            "Change Chne to Chen in the title",
            "Leave the error and add a shadow",
            "Make the surname smaller"
          ],
          "svg": Textbook.draw.studyFrame('add-and-edit-titles'),
          "alt": "Approved spelling: Maya Chen. Opening graphic: Maya Chne"
        },
        {
          "id": "c3",
          "type": "mc",
          "level": 3,
          "topic": "caption-accuracy-and-timing",
          "obj": 1,
          "stem": "Which revision fixes both problems in this cue?",
          "options": [
            "Replace boot with book and move the cue start to 0 s",
            "Change only the text color",
            "Delay the cue by another second",
            "Use boot and remove the period"
          ],
          "svg": Textbook.draw.studyFrame('caption-accuracy-and-timing'),
          "alt": "The line at zero seconds says “I reach for the book on the table.” At one second the caption reads “I reach for the boot on the table.”"
        },
        {
          "id": "c4",
          "type": "mc",
          "level": 3,
          "topic": "title-timing",
          "obj": 1,
          "stem": "A nine-word title has been assigned two seconds. What hold is the starting estimate?",
          "options": [
            "2 seconds exactly for all viewers",
            "1 second because there is one line",
            "9 seconds without testing",
            "4 seconds, then check actual reading"
          ]
        },
        {
          "id": "c5",
          "type": "mc",
          "level": 3,
          "topic": "text-placement",
          "obj": 1,
          "stem": "A lower third clears the face in frame one but covers a hand gesture later. What is the most direct fix?",
          "options": [
            "Inspect only its first frame again",
            "Reduce the sound level",
            "Reposition or retime it and replay the entire interval",
            "Move it outside the safe area"
          ]
        },
        {
          "id": "c6",
          "type": "mc",
          "level": 3,
          "topic": "information-on-screen",
          "obj": 1,
          "stem": "An announcement already explains the art show. Which graphic gives the viewer a usable next step?",
          "options": [
            "We would now like to talk about a very exciting event at our school",
            "Friday 6 p.m. · Main gallery",
            "A repeat of the entire spoken announcement",
            "A paragraph about last year’s film club"
          ]
        },
        {
          "id": "c7",
          "type": "mc",
          "level": 3,
          "topic": "text-contrast",
          "obj": 1,
          "stem": "A title crosses a bright moving window. Which test checks the proposed dark backing?",
          "options": [
            "Play the whole shot at viewer size and read every word",
            "Check only the edit timeline color",
            "Read the words on a white document page",
            "Increase the speaker’s volume"
          ]
        }
      ]
    },
    {
      "title": "Section D · Explain your edit",
      "items": [
        {
          "id": "d1",
          "type": "written",
          "level": 4,
          "topic": "graphics-judgment",
          "obj": 1,
          "stem": "Sketch an opening title and a name-and-role graphic for an interview with Maya Chen, mural artist. Give a placement, contrast treatment and reading-time plan for each.",
          "lines": 5,
          "sketch": 2
        },
        {
          "id": "d2",
          "type": "written",
          "level": 4,
          "topic": "caption-accuracy-and-timing",
          "obj": 1,
          "stem": "A student’s name is misspelled in an interview caption, a bell interrupts the answer, and the last cue appears early. Describe a repair and verification pass for a viewer watching silently.",
          "lines": 5,
          "sketch": false
        }
      ]
    }
  ]
};
