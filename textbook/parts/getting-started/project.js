window.TEXTBOOK_PROJECT = {
  "part": "getting-started",
  "title": "Set up and hand off",
  "time": "One class period",
  "brief": "<p>Use the five files on the practice desktop below. If your teacher assigned the real computer task, use the five files on the class share. The Resolve footage ZIP is a different exercise. Prepare three takes, a Resolve project export (.drp) and a review MP4 for another editor. The simulator only models the handoff. It cannot run Resolve.</p><p>For this exercise, rename unlinked camera copies before editing. Use TheNote_S04_T01_2026-11-21.mp4 as your model. Keep filenames unchanged for media already linked to an edit.</p>",
  "requirementsTitle": "Your handoff must include",
  "requirements": [
    "In your assigned work area, build The Note with one [[subfolder]] each for Source, Project and Exports.",
    "[[Copy]] the five class files into the correct working folders and keep all five originals on the share.",
    "Use the class [[naming convention]] for all three working camera takes. Keep each extension.",
    "[[Open]] each camera file from the destination and record its [[file path]].",
    "Give a partner only the folder path. Time how long they take to find S05 T02, the .drp and the review MP4. Aim for one minute.",
    "Copy The Note to your school drive. Show your teacher the backup path. On a second PC, have your partner play all three clips and the review from the backup."
  ],
  "taskSheet": {
    "title": "File and handoff record",
    "columns": [
      "#",
      "Target or check",
      "File path / result",
      "Time or initials"
    ],
    "rows": 8
  },
  "storyboardFrames": 0,
  "checklist": [
    "Three sibling folders appear inside The Note.",
    "Source contains three correctly named camera takes.",
    "Project contains the editable file.",
    "Exports contains the review video.",
    "Five originals remain on the class share.",
    "All three working takes open from the destination.",
    "A partner found three targets and recorded the elapsed time.",
    "The school-drive backup contains the whole project and the export opens."
  ],
  "rubricLevels": [
    "4 · Independent",
    "3 · Usable",
    "2 · Revise",
    "1 · Incomplete"
  ],
  "rubric": [
    {
      "criterion": "Folder structure",
      "levels": [
        "Three correctly populated sibling folders.",
        "Three folders with one misfiled item.",
        "One needed folder missing or nested incorrectly.",
        "Files have no usable project structure."
      ]
    },
    {
      "criterion": "Naming",
      "levels": [
        "All three camera names have correct shot, take, date and extension.",
        "One field needs correction on one file.",
        "Fields vary and take identity is unclear.",
        "Files cannot be identified from their labels."
      ]
    },
    {
      "criterion": "Copy safety",
      "levels": [
        "All originals remain and three destination files open.",
        "All originals remain and one destination was tested.",
        "Transfer completed without a destination check.",
        "Originals or working files are missing."
      ]
    },
    {
      "criterion": "Findability",
      "levels": [
        "Partner finds all three unaided and records the time.",
        "Partner finds all three with one hint.",
        "Partner needs several hints or finds only two.",
        "Partner cannot identify the project or delivery."
      ]
    },
    {
      "criterion": "Backup",
      "levels": [
        "Complete second-location copy and verified export with written path.",
        "Complete second copy and path, playback unverified.",
        "Second location lacks a required file.",
        "Only one working location exists."
      ]
    }
  ],
  "reflection": [
    "Which field or folder saved your partner the most time? Cite the timed result.",
    "If the class computer failed tomorrow, give the restore path and the first check you would run."
  ],
  "desktop": {
    type: 'desktop-sim',
    open: ['Class share', 'Documents'],
    drives: [
      { name: 'Class share', kind: 'network', letter: 'S', children: [
        { name: 'S04_T01.mp4', media: 'p8-note-wide' },
        { name: 'S05_T02.mp4', media: 'p8-note-medium' },
        { name: 'S06_T01.mp4', media: 'p8-note-detail' },
        'TheNote_edit.drp',
        { name: 'TheNote_review.mp4', media: 'the-note' }
      ] },
      { name: 'School drive', kind: 'network', letter: 'H', children: [] }
    ],
    tasks: [
      { text: 'In Documents, create The Note. Inside it, create Source, Project and Exports.',
        check: s => ['Source','Project','Exports'].every(n => s.isFolder('Documents > The Note > ' + n)), sticky: false },
      { text: 'Copy the five Class share files into their folders. Rename only the camera copies, like TheNote_S04_T01_2026-11-21.mp4.',
        check: s => completeFolder(s, 'Documents') && originals.every(n => s.exists('Class share > ' + n)), sticky: false },
      { text: 'Open each renamed clip from Documents > The Note > Source.',
        check: s => workingTakes.every(n => s.previewed('Documents > The Note > Source > ' + n)) },
      { text: 'Copy The Note from Documents to School drive. Open the review MP4 from that backup.',
        check: s => completeFolder(s, 'School drive') && s.previewed('School drive > The Note > Exports > TheNote_review.mp4'), sticky: false }
    ]
  }
};

const originals = ['S04_T01.mp4', 'S05_T02.mp4', 'S06_T01.mp4', 'TheNote_edit.drp', 'TheNote_review.mp4'];
const workingTakes = originals.slice(0, 3).map(name => 'TheNote_' + name.replace('.mp4', '_2026-11-21.mp4'));
function completeFolder(s, drive) {
  const paths = workingTakes.map(name => 'Source > ' + name).concat('Project > TheNote_edit.drp', 'Exports > TheNote_review.mp4');
  return paths.every(path => s.exists(drive + ' > The Note > ' + path));
}

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  const exercise = document.createElement('section');
  exercise.className = 'project-editor no-print';
  exercise.id = 'project-files';
  const heading = document.createElement('h2');
  heading.textContent = 'Prepare the five-file handoff';
  exercise.append(heading, Textbook.desktopSim(window.TEXTBOOK_PROJECT.desktop));
  document.getElementById('app').append(exercise);
  const link = document.createElement('a');
  link.className = 'button small';
  link.href = '#project-files';
  link.textContent = 'Open the practice drives';
  document.querySelector('.test-tools').append(link);
});
