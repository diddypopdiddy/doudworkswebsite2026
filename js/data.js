/* Content for every room in the basement. Edit text and links here. */

export const SITE = {
  name: "Vince Doud",
  headline: "Teacher + Creator",
  email: "vinceandrewdoud@gmail.com",
  youtube: "https://www.youtube.com/@diddypopdiddy",
  bandcamp: "https://diddypopdiddy.bandcamp.com/",
};

/** Each space in the house: what it's called, what the room label says, and where it goes. */
export const SPACES = {
  art:      { label: "Art",      verb: "walk the gallery",     blurb: "Walk through two rooms of my paintings." },
  music:    { label: "Music",    verb: "listen",               blurb: "Ten albums and one click wheel." },
  video:    { label: "Video",    verb: "watch",                blurb: "Covers, school videos and tributes on DVD." },
  teaching: { label: "Teaching", verb: "view the library",     blurb: "Lessons, games and tools from my classroom." },
  ai:       { label: "AI & apps", verb: "open the laptop",     blurb: "AI projects and tools I’ve built for schools and small businesses." },
  about:    { label: "About", roomLabel: "About me", blurb: "Open my wallet and pick a card." },
  skateboards: { label: "Skateboards", roomLabel: "Vince’s skateboard collection", blurb: "Take a closer look at my deck collection." },
  tickets:  { label: "Tickets", roomLabel: "Vince’s event archive", blurb: "Ticket stubs from concerts, festivals and other events I’ve been to." },
  contact:  { label: "Contact", blurb: "Email me or try the coin return." },
};
export const ORDER = ["art", "music", "video", "teaching", "ai", "about", "tickets", "skateboards", "contact"];

// The teaching shelf and laptop use the same public project information.
const FRAMEWORK = {
  id: "ai-production-framework",
  title: "AI Production Framework and Pathway",
  kind: "Interactive framework tour",
  summary: "Explore AI Literacy, the Core Competencies and the five AI Modes, then see how students in grades 7–12 progress from the AI Permit to the AI Production License.",
  preview: "ai-framework-pathway-tour.webp",
  previewAlt: "The guided tour’s cream cover with the red AI Production Framework logo.",
  href: "/frameworkpathway/",
  sameTab: true,
  action: "Explore the Framework",
};

const PLAYBOOK = {
  id: "ai-educator-playbook",
  title: "AI Production Teacher Playbook",
  kind: "Teaching guide",
  summary: "Start with an AI Literacy lesson, a printable plan and a quiz. See how the seven modules fit together.",
  preview: "ai-educator-playbook-modules.webp",
  previewAlt: "The Teacher Playbook preview with the new logo, AI Permit and AI License cards.",
  href: "/aiplaybook/",
  sameTab: true,
  action: "Open the Playbook",
};

const TEXTBOOK = {
  id: "video-production-textbook",
  title: "Video Production Textbook",
  kind: "Interactive textbook",
  summary: "Explore 126 topics across 12 parts. Practice with camera simulators, a live 3D production studio, and editing tools. Print guided notes for each topic.",
  preview: "video-production-textbook-2026-11-21.webp",
  previewAlt: "The Shot Sizes viewfinder shows a wide shot and the controls for reframing it.",
  href: "/textbook/",
  sameTab: true,
  action: "Open the textbook",
};

const ROADTEST = {
  id: "ai-road-test",
  title: "AI Road Test: Permit Drive",
  kind: "Interactive driving game",
  summary: "Drive with keyboard, touch or tilt. Answer AI questions at red lights, collect Road Notes and review missed answers. Read-aloud is built in.",
  preview: "ai-road-test-touch-and-tilt.webp",
  previewAlt: "A student-driver car by Maple Street with a minimap, speedometer and progress panel.",
  href: "/aipermitgame/",
  sameTab: true,
  action: "Start Permit Drive",
};

const WRITE = {
  id: "write-with-ai",
  title: "Write with AI",
  kind: "Classroom writing game",
  summary: "Write a paragraph with a chatbot in two rounds, then review the conversation and compare what you contributed. Play solo, with a partner or in a teacher-paced class.",
  preview: "write-with-ai-2026-11-21.webp",
  previewAlt: "Round 1 challenges the player to write one paragraph in five minutes using a chatbot.",
  href: "/writewithai/",
  sameTab: true,
  action: "Play Write with AI",
};

/** Teaching shelf books. Each id also names an image in assets/covers/. */
export const BOOKS = [
  {
    ...FRAMEWORK,
    art: "book-plain-ink-blue", color: "#182751", spine: "AI Framework",
    chapters: [
      { t: "AI Literacy and Core Competencies", n: 1 },
      { t: "The five AI Modes", n: 7 },
      { t: "From AI Permit to AI License", n: 15 },
      { t: "Classroom planning and safeguards", n: 23 },
    ],
  },
  {
    ...PLAYBOOK,
    coverAddress: "vincedoud.com/aiplaybook",
    emblem: "ai-educator-playbook.svg",
    chapters: [
      { t: "Teacher preparation and AI Literacy", n: 1 },
      { t: "The four AI Core Competencies", n: 2 },
      { t: "Guided practice and Mode rubrics", n: 3 },
      { t: "The License assessment and subject examples", n: 4 },
      { t: "Assignment permissions and concerns", n: 5 },
      { t: "Printable quizzes and classroom resources", n: 6 },
    ],
    art: "book-plain-brick", color: "#a3301f", spine: "Teacher Playbook",
  },
  {
    ...TEXTBOOK,
    id: "moving-image",
    coverAddress: "vincedoud.com/textbook",
    emblem: "moving-image.svg",
    chapters: [
      { t: "Get started and plan a project", n: 1 },
      { t: "Framing, lighting and sound", n: 11 },
      { t: "Continuity, coverage and shooting", n: 21 },
      { t: "Editing, graphics and captions", n: 31 },
      { t: "Finish and share", n: 41 },
    ],
    art: "book-plain-teal", color: "#176a6d", spine: "Video Textbook",
  },
  {
    ...ROADTEST,
    emblem: "ai-road-test.svg",
    chapters: [
      { t: "Start at the permit office", n: 1 },
      { t: "AI questions at red lights", n: 7 },
      { t: "Road Notes at stop signs", n: 15 },
      { t: "Six practice hours and 12 credits", n: 21 },
    ],
    art: "book-plain-ochre", color: "#c98a1e", spine: "The AI Road Test",
  },
  {
    ...WRITE,
    emblem: "write-with-ai.svg",
    chapters: [
      { t: "Choose how to play", n: 1 },
      { t: "Round 1 in five minutes", n: 3 },
      { t: "Review the conversation", n: 5 },
      { t: "Try again in Round 2", n: 13 },
      { t: "Compare what you contributed", n: 17 },
    ],
    art: "book-plain-forest", color: "#3a5f31", spine: "Write with AI",
  },
  {
    id: "ai-workbook",
    title: "AI Production Student Workbook",
    kind: "Interactive practice",
    summary: "Try the AI Literacy Quiz Board and keep track of your scores and reflections.",
    href: "/aiworkbook/",
    sameTab: true,
    action: "Open the Workbook",
    art: "book-plain-plum", color: "#52365e", spine: "Student Workbook",
    coverAddress: "vincedoud.com/aiworkbook",
    emblem: "ai-workbook.svg",
    chapters: [
      { t: "AI Literacy: The Quiz Board", n: 1 },
      { t: "Core Competencies: Station Rotation", n: 2 },
      { t: "AI Modes: Final Boss", n: 3 },
    ],
  },
  {
    id: "rethink",
    title: "Rethink",
    kind: "Classroom creativity game",
    summary: "Roll a challenge, draw everyday objects and invent something new in 60 seconds. Pitch your idea to a judge who changes each round.",
    href: "/rethink/",
    sameTab: true,
    action: "Play Rethink",
    art: "book-plain-forest", color: "#15523f", spine: "Rethink",
    coverAddress: "vincedoud.com/rethink",
    emblem: "rethink.svg",
    chapters: [
      { t: "Set up 3 to 8 players", n: 1 },
      { t: "Roll the challenge die", n: 2 },
      { t: "Draw everyday objects", n: 3 },
      { t: "Invent in 60 seconds", n: 4 },
      { t: "Pitch and award a point", n: 5 },
    ],
  },
  {
    id: "seat-wizard",
    title: "Seat Wizard",
    kind: "Interactive classroom demo",
    summary: "Try my classroom grouping tool with a sample class. Shuffle groups, build production crews, and make a seating chart.",
    href: "/seat-wizard/",
    sameTab: true,
    action: "Try Seat Wizard",
    art: "book-plain-plum", color: "#483568", spine: "Seat Wizard",
    coverAddress: "vincedoud.com/seat-wizard",
    emblem: "seat-wizard.svg",
    chapters: [
      { t: "Shuffle a sample class", n: 1 },
      { t: "Build production crews", n: 2 },
      { t: "Make a seating chart", n: 3 },
    ],
  },
  {
    id: "wavetv-studio",
    title: "WaveTV Studio",
    kind: "Interactive classroom demo",
    summary: "Step inside a fictional student broadcast crew. Pitch an idea, move a segment through production, and arrange the episode rundown.",
    href: "/wavetv-studio/",
    sameTab: true,
    action: "Try WaveTV Studio",
    art: "book-plain-forest", color: "#163c33", spine: "WaveTV Studio",
    coverAddress: "vincedoud.com/wavetv-studio",
    emblem: "wavetv-studio.svg",
    chapters: [
      { t: "Pitch an idea for Winter", n: 1 },
      { t: "Move a segment through production", n: 2 },
      { t: "Build the episode rundown", n: 3 },
      { t: "Explore the finished Fall episode", n: 4 },
    ],
  },
  {
    id: "steady-spell",
    title: "Steady Spell",
    kind: "Interactive spelling preview",
    summary: "Find the letters that make a sound, then build a word from memory. Get a little help and the tricky words come back for another try.",
    href: "/steady-spell/",
    sameTab: true,
    action: "Try Steady Spell",
    art: "book-plain-ochre", color: "#155e57", spine: "Steady Spell",
    coverAddress: "vincedoud.com/steady-spell",
    emblem: "steady-spell.svg",
    chapters: [
      { t: "Match a sound to a spelling", n: 1 },
      { t: "Build a word from memory", n: 2 },
      { t: "Review tricky words", n: 3 },
    ],
  },
];

/** Apps on the laptop. */
export const APPS = [
  { ...FRAMEWORK, name: "AI Framework" },
  { ...PLAYBOOK, name: "Playbook" },
  { ...TEXTBOOK, name: "Video Textbook" },
  { ...ROADTEST, name: "Road Test" },
  { ...WRITE, name: "Write with AI" },
  {
    id: "sk8maps", name: "SK8MAPS", title: "SK8MAPS", icon: "sk8maps.svg",
    video: { src: "sk8maps-interface.mp4", poster: "sk8maps-interface-poster.png" }, kind: "Private teaching workspace", color: "#698071",
    summary: "I built SK8MAPS to see what I’m teaching next, how long I have and what to put on the screen.",
    inquiry: true,
    story: {
      problem: "My lesson plans lived in one place, my schedule in another. A change to the school day meant updating both.",
      built: "I built a planner that puts each class, lesson and resource on the day I teach it.",
      use: "When the bell schedule changes, I can check the time I have left and pull up the right lesson for that class.",
    },
    note: "The video is a quick tour. The classroom workspace stays private.",
  },
  {
    id: "dry-eye-clinical-support", name: "Clinical", title: "Dry Eye Clinical Decision Support", icon: "dry-eye-clinical-support.svg",
    preview: "premier-eye-clinical-platform.png", kind: "Interactive demo · Fictional cases", color: "#6d8588",
    summary: "Try seven sample cases, switch between technician and doctor, or rehearse a conversation with a fictional patient.",
    inquiry: true,
    story: {
      problem: "How can staff practice a patient conversation while keeping clinical decisions with the doctor?",
      built: "I built two workspaces for an eye care team. One guides case review and the other lets staff practice conversations.",
      use: "Send a sample case for review, switch roles to inspect it, then try a practice scenario. Refresh the demo to clear your work.",
    },
    href: "/dry-eye/", action: "Try the demo",
    note: "Clinical rules are awaiting physician review. Use fictional details only.",
  },
  {
    id: "jmcd-hair-extension-preview", name: "JMCD Studio", title: "JMCD Hair Extension Preview Studio", icon: "jmcd-hair-extension-preview.svg",
    kind: "Custom build · Public prototype", color: "#967b79",
    summary: "See how a different length, color or finish might look on your own hair before a salon appointment.",
    inquiry: true,
    story: {
      problem: "A reference photo can show the style a client likes. It’s harder to picture that style on yourself.",
      built: "I made a studio for trying different lengths, colors and levels of fullness on one photo.",
      use: "A stylist and client can compare options together before choosing a look.",
    },
    href: "/jmcd/", action: "Open the studio",
  },
  {
    id: "bigcut-studio", name: "BigCut Studio", title: "BigCut Studio", icon: "bigcut-studio.svg",
    kind: "Custom tool · Video editor", color: "#47708b",
    summary: "I built BigCut for students who find it hard to drag tiny timeline handles. They can trim and arrange clips with big buttons.",
    inquiry: true,
    story: {
      problem: "A student can tell me exactly where to cut and still need someone else to work the mouse.",
      built: "I made a browser-based editor that lets students choose where each shot starts and ends, play it back and adjust the cut.",
      use: "Cut from a wide shot of a skater to a close-up of the wheels. Does the cut feel better just before the landing or right when the wheels hit?",
    },
    href: "https://bigcut-studio.diddypopdiddy.chatgpt.site", action: "Open editor",
  },
  {
    id: "batter-studios", name: "Batter Studios", title: "Batter Studios",
    kind: "Music rack", icon: "batter-studios.svg", href: "/batter-studios/", direct: true,
  },
  {
    detailOnly: true,
    id: "chop-deck", name: "Chop Deck", title: "Chop Deck", icon: "chop-deck.svg",
    kind: "Music project · Browser sampler", color: "#744b35",
    summary: "An MPC-inspired sampler for chopping sounds across 16 pads and building beats on a step grid.",
    inquiry: true,
    story: {
      problem: "I wanted to cut a track into playable pieces without setting up hardware or a full recording session.",
      built: "I made a browser sampler with a waveform, 16 playable pads, a swingable sequencer and WAV export.",
      use: "Start with the generated kit or load your own audio. Map it to the pads, then play or sequence a beat.",
    },
    note: "The starter kit is synthesized. Audio you load stays in your browser.",
    href: "/chop-deck/", action: "Play Chop Deck",
  },
  {
    detailOnly: true,
    id: "band-practice", name: "Band Practice", title: "Band Practice", icon: "band-practice.svg",
    kind: "Music project · Local prototype", color: "#51465f",
    summary: "Turn a recording into a play-along with estimated chords, bass notes and drum hits lined up under one playhead.",
    inquiry: true,
    story: {
      problem: "Replaying the whole song makes it hard to isolate the part you’re trying to learn.",
      built: "I built a Mac prototype that analyzes a recording and shows synchronized guitar, bass, drum and piano practice views.",
      use: "Slow down a tough bar or loop it. Switch between the recording, a synthesized guide and an isolated part.",
    },
    note: "The full app and its music library run on Mac.",
    href: "/batter-studios/", action: "Back to Batter Studios", sameTab: true,
  },
];

export const ABOUT = {
  name: "Vince Doud",
  portrait: "assets/media/portrait.jpg",
  intro: "I started out teaching art. These days I teach video production, play music, skate and build the tools I wish I had in my classroom.",
  services: [
    { title: "AI workshops", description: "Bring a lesson you teach. We’ll try it with AI, check the results and decide which parts students should do themselves." },
    { title: "Consulting", description: "We’ll walk through a school day or a business process, pick one task to try with AI and decide how to tell if it helped." },
    { title: "Custom builds", description: "Show me a job you keep doing by hand. I build tools around how you work, from a lesson planner to a salon preview studio." },
  ],
  endorsements: ["Music", "Video", "Art", "Teaching", "AI"],
};

// In board order. Each link leads straight to something a visitor can try.
export const FEATURES = [
  { book: "moving-image", title: "Shot sizes", href: "/textbook/topics/shot-sizes/", note: "Watch the same moment in two shots. Which one tells the story better?" },
  { book: "ai-road-test", title: "AI Road Test", note: "Take the wheel and answer an AI question at each red light." },
  { book: "wavetv-studio", title: "WaveTV Studio", note: "Try the student view and pitch a segment for the winter episode." },
].map(item => ({ href: BOOKS.find(book => book.id === item.book).href, ...item }));
