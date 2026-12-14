/* Pathway FM. These are fictional, local examples. Nothing is sent to a service.
 * Each topic gets a call from the station during its last credit. The short
 * roadside exercises below are rehearsal only, separate from the credit deck. */
window.ROAD_TEST_DISPATCH = [
  {
    id:'FM-P1', category:'prompting',
    onAir:'Pathway FM. On the way to school? Follow the smell of fresh bread to Maple Street Bakery. Breakfast for the whole family, in one stop.',
    exhibit:{kind:'broadcast', label:'Maple Street Bakery', content:'Radio spot • 15 seconds • Families on the way to school'},
    question:'You wrote the ad. Which prompt gets feedback while keeping you in charge of the rewrite?',
    options:[
      'Write a catchy 15-second ad in the style of my draft.',
      'Flag lines that might confuse families or take us over 15 seconds.',
      'Make it 15 seconds by replacing my long lines with yours.',
      'Score the script based on how funny you think it is.'
    ],answer:1,
    reason:'You set the audience and time limit, then asked for problems to fix yourself.'
  },
  {
    id:'FM-P2', category:'prompting',
    onAir:'Pathway FM. Today’s sound challenge at Pond Park. One phone, ten minutes. Can you capture a bird call, rustling leaves and ripples on the water?',
    exhibit:{kind:'broadcast', label:'Pond Park · Field recording', content:'One phone • 10 minutes • Natural sounds only'},
    question:'Which prompt will help your crew plan sounds it can actually record?',
    options:[
      'List ten park sounds and the best microphone to rent for each.',
      'Find a music track that sounds like a morning in the park.',
      'Build a soundscape using bird calls from an online library.',
      'Suggest three park sounds to capture by phone in ten minutes.'
    ],answer:3,
    reason:'Equipment, time and location are limits the AI needs to give your crew a usable plan.'
  },
  {
    id:'FM-D1', category:'privacy',
    onAir:'Pathway FM. A pair of blue headphones turned up at Pathway Plaza. Missing yours? Check with lost and found.',
    exhibit:{kind:'record', label:'Lost and found · Staff copy', content:'Blue headphones • Pathway Plaza • Student ID 5182 • Home number on file'},
    question:'The station allows an approved AI tool to draft a lost-item notice. What should you give it?',
    options:[
      'The item and the place it was found.',
      'The full record with the phone number covered.',
      'The student ID and the item, with no name.',
      'The phone number so listeners can call the owner.'
    ],answer:0,
    reason:'The item and location are enough. Leave identifying details in the private staff record.'
  },
  {
    id:'FM-D2', category:'privacy',
    onAir:'Pathway FM. Keep those song requests coming. Our tally counts every vote by song and artist. Your name stays off the list.',
    exhibit:{kind:'record', label:'School radio · Song requests', content:'Song • Artist • Student name • Homeroom'},
    question:'You can use an approved AI tool to count requests. What goes into the tool?',
    options:[
      'A screenshot of the complete request form.',
      'The names and requests without the homerooms.',
      'One row per request with only song and artist.',
      'The whole list with names shortened to initials.'
    ],answer:2,
    reason:'You need a row for every vote. Who cast each vote is irrelevant to the count.'
  },
  {
    id:'FM-V1', category:'verification',
    onAir:'Pathway FM. Heading to Lakeview? Gates open at four. The first band hits the stage at five. Remember, the last bus leaves at eight.',
    exhibit:{kind:'schedule', label:'Lakeview · Today’s official schedule', content:'Gates open at 4 • First band at 5 • Last bus at 8'},
    question:'AI wrote, “Live music starts at 4.” Which line can go on air?',
    options:[
      'Catch the first band at 4.',
      'The bands play from 5 until the last bus at 8.',
      'The first bus arrives at 4.',
      'Gates open at 4. Music starts at 5.'
    ],answer:3,
    reason:'The schedule confirms both times. It says when the last bus leaves, but gives no end time for the music.'
  },
  {
    id:'FM-V2', category:'verification',
    onAir:'Pathway FM. Eighty dollars on Friday and a hundred twenty on Saturday brings us to two hundred dollars. Just fifty more to reach our goal!',
    exhibit:{kind:'schedule', label:'School fundraiser · Final tally', content:'Friday raised $80 • Saturday raised $120 • Goal was $250'},
    question:'An AI recap says the crew passed its goal. What should you report?',
    options:[
      'The crew raised $250, right on target.',
      'The crew raised $200, leaving $50 to go.',
      'The crew raised $200 more than planned.',
      'The crew passed its goal by $50.'
    ],answer:1,
    reason:'Add the two daily totals and compare the result with the goal. Plausible wording can hide a math mistake.'
  },
  {
    id:'FM-E1', category:'ethics',
    onAir:'Pathway FM. We used AI to brainstorm interview topics. Our student crew wrote and recorded this segment. Thanks for listening.',
    exhibit:{kind:'broadcast', label:'Pathway School · Air check', content:'AI suggested interview topics • Students wrote and recorded the segment'},
    question:'The teacher allowed brainstorming and asked for a credit. Pick the accurate sign-off.',
    options:[
      'AI wrote our interview. We performed it.',
      'We recorded the interview and used AI to edit it.',
      'AI suggested topics. We wrote and recorded it.',
      'Our team handled every step without AI.'
    ],answer:2,
    reason:'The credit names the help you actually used and the work your team did.'
  },
  {
    id:'FM-E2', category:'ethics',
    onAir:'Pathway FM. In this history minute, you’ll hear an AI recreation of a street in the nineteen fifties. The sound was made for this story.',
    exhibit:{kind:'broadcast', label:'Downtown · History minute', content:'AI recreation of a 1950s street • No original recording'},
    question:'Your team has permission to use the sound. How do you avoid misleading listeners?',
    options:[
      'Call it an AI recreation before it plays.',
      'Give the file a name that ends in “recreation.”',
      'Introduce it as audio from the station archives.',
      'Call it a recording from the street in the 1950s.'
    ],answer:0,
    reason:'Listeners cannot see the filename. Tell them what was recreated before they hear it.'
  }
].map(q => ({...q, type:'Pathway FM', level:2, dispatch:true}));

// One tap opens a strategy, never the answer key. Read aloud includes the open hint.
window.ROAD_TEST_HINTS = {
  prompting:'A prompt is the instruction you give AI. Look for the job, the audience and any limits. Which decisions should stay yours?',
  privacy:'Look for details that identify someone, even in combination. What is the least information an approved tool needs?',
  verification:'AI can produce convincing text by predicting likely words. What could you check outside the AI response?',
  ethics:'Who could be affected? Check what help is allowed, whose work it is and what other people need to know.'
};

// Each roadside task has one concrete edit. The two actions are shuffled on screen.
window.ROAD_TEST_REPAIRS = {
  prompting:[
    { label:'Producer’s note', line:'“Make our intro better.”',
      ask:'You want a hook for sixth graders. Add one direction.',
      fix:'Suggest two opening questions for sixth graders.', other:'Use your best judgment and make it sound professional.',
      why:'Naming the audience and the kind of opening gives AI a clear job.' },
    { label:'Interview prep', line:'You need to practice answering questions.',
      ask:'Give the AI a job that leaves you time to think.',
      fix:'Ask me one question and wait for my reply.', other:'Show each question beside a sample answer.',
      why:'Waiting lets you try first. Then you can ask for feedback on your own answer.' },
    { label:'Editing room', line:'You want to keep your own writing voice.',
      ask:'Choose a request for feedback.',
      fix:'Point out where my argument gets hard to follow.', other:'Replace the weak parts with clearer sentences.',
      why:'Ask AI to locate the problem. You decide how to rewrite it.' }
  ],
  privacy:[
    { label:'Lost dog bulletin', line:'The school office will take all calls.',
      ask:'Remove one detail before asking AI for a draft.',
      fix:'The student’s home number', other:'The dog’s collar color',
      why:'The collar helps people spot the dog. The student’s private number can stay out of the prompt.' },
    { label:'Photo for a caption', line:'A student ID is visible beside a science project.',
      ask:'The project photo is approved. What do you crop out first?',
      fix:'The student ID', other:'The poster title',
      why:'A badge can reveal personal details even when you leave names out of the prompt.' },
    { label:'Studio tech support', line:'The login screen asks for a password.',
      ask:'An approved assistant can help. What can you share?',
      fix:'A general description of the error', other:'A screenshot with the password visible',
      why:'A general description explains the problem without giving away access.' }
  ],
  verification:[
    { label:'Park notice', line:'AI says the park is closed today.',
      ask:'Which check could confirm that before you go on air?',
      fix:'Read today’s notice from the park office.', other:'Ask the chatbot to give a confidence score.',
      why:'A dated notice from the park is evidence. Confidence alone cannot confirm a closure.' },
    { label:'Interview tape', line:'AI put the mayor’s words in quotation marks.',
      ask:'Check the quote before you use it.',
      fix:'Play the original recording.', other:'Ask AI to repeat the quotation.',
      why:'A chatbot can repeat a made-up line. The original audio lets you check the exact words.' },
    { label:'AI recap', line:'“All students want a longer show.”',
      ask:'Everyone in one class voted yes. Which wording fits the poll?',
      fix:'Everyone in the class we polled agreed.', other:'Every student in school agreed.',
      why:'A result from one class cannot tell you what the whole school thinks.' }
  ],
  ethics:[
    { label:'School podcast', line:'AI helped brainstorm. You wrote the script.',
      ask:'Choose an honest credit.',
      fix:'AI suggested ideas. I wrote the script.', other:'I created everything on my own.',
      why:'Giving credit means describing the help you used and what you did yourself.' },
    { label:'School announcements', line:'A classmate wants AI to imitate a teacher’s voice.',
      ask:'The teacher hasn’t agreed. Pick the recording to use.',
      fix:'Your own voice introducing the joke', other:'The imitation with a joke label',
      why:'A label does not give you someone’s permission to imitate their voice.' },
    { label:'Club poster', line:'The AI draft shows only boys building robots.',
      ask:'The club is open to everyone. What should you change?',
      fix:'Show a mix of students doing the work.', other:'Leave the picture and change the font.',
      why:'Check who gets left out. A new font will not change the stereotype in the picture.' }
  ]
};

// Build a report from real events. One of the two sentences is unsupported.
window.ROAD_TEST_INCIDENTS = {
  'rolled-stop':{label:'Rolling stop', claim:'The driver rolled through a stop sign.', tip:'Stop at the white line until the Road Note appears.'},
  speeding:{label:'Speeding', claim:'The driver exceeded the speed limit.', tip:'Ease off the gas as you reach the posted limit.'},
  'wrong-side':{label:'Wrong lane', claim:'The car traveled on the wrong side.', tip:'Stay to the right of the center line.'},
  crash:{label:'Collision', claim:'The car hit another vehicle.', tip:'Leave more space behind the car ahead.'},
  curb:{label:'Curb bump', claim:'The car bumped the curb.', tip:'Slow down before turning. Aim for the center of your lane.'}
};
