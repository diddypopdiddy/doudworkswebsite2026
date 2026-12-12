/* 3.14 Frame rate and shutter speed. Generated stills illustrate different amounts of motion blur. */
(function () {
  const T = Textbook;
  const blur = (level, label, clue) => ({ media: 'p3-shutter-' + level, label, clue });

  T.topic({
    slug: 'frame-rate-and-shutter-speed',
    minutes: 15,
    bigIdea: 'Frame rate sets how often. Shutter speed sets how blurry.',
    hook: {
      pair: [ { media: 'p3-shutter-slow', alt: 'A ball smeared into a long streak.', caption: 'Shot 1' }, { media: 'p3-shutter-fast', alt: 'A ball frozen sharp in the air.', caption: 'Shot 2' } ],
      question: 'Same ball, same speed. Why is one a streak and the other frozen?',
      options: ['The ball moved faster in Shot 1', 'Each picture was exposed for a different length of time', 'Shot 2 was zoomed in'],
      answer: 1,
      reveal: 'The first study shows [[motion blur]] from a longer exposure, such as 1/30 of a second. A fast [[shutter speed]], such as 1/1000, can freeze the ball as in Shot 2.'
    },
    notes: {
      sketch: 'Draw a ball moving fast twice: once with a slow shutter speed (long streak) and once with a fast shutter speed (frozen).',
      frames: 2, frameLabels: ['Slow shutter', 'Fast shutter'],
      think: 'Why might an action film use a fast shutter speed in a fight scene?'
    },
    vocab: ['frame-rate', 'frames-per-second', 'shutter-speed', 'motion-blur', 'slow-motion'],
    review: ['frame'],
    objectives: [
      'Explain what frame rate and shutter speed each control.',
      'Predict how shutter speed changes motion blur.',
      'Choose a frame rate for normal motion or slow motion.'
    ],
    sections: [
      {
        title: 'How often: frame rate',
        intro: 'Video is a fast run of still frames. Frame rate is how many each second.',
        blocks: [
          { type: 'text', html: '<p>[[Frame rate]] is how many pictures the camera takes each second, measured in [[frames per second]] (fps). Many films use 24 fps. Phones and TV often use 30 fps, and sports use 60 fps for smoother movement.</p><p>All four balls below move at the same speed. Only the frame rate is different. Watch how smooth each one looks.</p>' },
          { type: 'fps-demo', rates: [6, 12, 24, 60], caption: 'Low frame rates jump. Higher frame rates look smoother.' },
          { type: 'callout', kind: 'onset', html: 'Pick a playback rate for the project. Shoot at that rate for regular action. Plan any higher rates you need for slow motion.' }
        ]
      },
      {
        title: 'How blurry: shutter speed',
        intro: 'Keep the camera at 24 fps. In these illustrations, only shutter speed changes. Follow the ball’s edge.',
        blocks: [
          { type: 'text', html: '<p>[[Shutter speed]] is how long each picture is exposed to light. A slow shutter, like 1/30 of a second, lets moving things smear: [[motion blur]]. A fast shutter, like 1/1000, freezes them.</p><p>For normal-looking video, use a shutter speed about double the frame rate: at 24 fps, about 1/50. A little blur makes movement look natural.</p>' },
          { type: 'slider-demo', label: 'Illustrated shutter speed', noteLabel: 'Example shutter setting', ends: ['Slow (more blur)', 'Fast (frozen)'], value: 1, stops: [
            { label: '1/30 second', media: 'p3-shutter-slow', alt: 'A long streak.', note: '<p>Slow. A long smear. Fast action turns to mush.</p>' },
            { label: '1/50 second', media: 'p3-shutter-middle', alt: 'A short streak.', note: '<p>The usual choice at 24 fps. A little blur looks natural on screen.</p>' },
            { label: '1/125 second', media: 'p3-shutter-slight', note: '<p>The ball keeps its shape with a faint smear at the edge.</p>' },
            { label: '1/500 second', media: 'p3-shutter-almost', note: '<p>Nearly frozen. A fast speed like this can keep a sports photo sharp.</p>' },
            { label: '1/1000 second', media: 'p3-shutter-fast', alt: 'Frozen.', note: '<p>At this speed the ball travels very little during each exposure.</p>' }
          ] }
        ]
      },
      {
        title: 'Slow motion',
        intro: 'Film fast, play back slow.',
        blocks: [
          { type: 'text', html: '<p>[[Slow motion]] comes from filming at a high frame rate and playing back at a normal one. Capture one second at 60 fps. Show all 60 frames at 24 fps and the toss lasts 2.5 seconds. Play those same frames at 60 fps and the toss lasts one second. Film at 120 fps for even slower motion.</p><p>At high capture rates you have less time for each exposure. A faster shutter may mean you need more light.</p>' },
          { type: 'camera-study', study: 'toss', label: 'One-second toss', prompt: 'Play both tosses together. Drag to 1.00 s. Where is the lower ball when the upper clip ends? Drag to the end and compare durations.', answer: 'At one second the second clip has shown 24 of its 60 frames. The ball is still rising. It takes 2.5 seconds to show all 60 at 24 fps.' }
        ]
      },
      {
        title: 'Practice: set the camera',
        intro: 'Choose the setting that gets each shot.',
        blocks: [
          { type: 'picture-choice', closing: 'Frame rate for smoothness and slow motion. Shutter speed for blur.', rounds: [
            { prompt: 'Freeze a soccer ball mid-kick for a sharp photo.', options: [ blur('slow', '1/30', 'That leaves a long streak.'), blur('fast', '1/1000'), blur('middle', '1/50', 'Still a little blurred.') ], answer: 1, explain: 'A very fast shutter freezes fast action.' },
            { prompt: 'Normal-looking video at 24 fps. Which shutter speed?', options: [ blur('fast', '1/1000', 'At 24 fps this looks choppy and stuttery.'), blur('middle', '1/50'), blur('slow', '1/30', 'Slower than the usual rule.') ], answer: 1, explain: 'About double the frame rate: 1/50 at 24 fps.' },
            { prompt: 'Show speed with a streak, like a car racing past.', options: [ blur('slow', '1/30'), blur('almost', '1/500', 'The ball is nearly frozen.'), blur('fast', '1/1000', 'That freezes the movement.') ], answer: 0, explain: 'A slow shutter turns movement into a streak.' }
          ] },
          { type: 'quick-check', q: 'You want a slow-motion shot of a jump. What should you change?', options: ['Film at a higher frame rate, like 60 or 120 fps', { text: 'Use a slower shutter speed', clue: 'That adds blur, not slow motion.' }, { text: 'Zoom in', clue: 'Zoom changes size, not speed.' }], answer: 0, explain: 'Film fast, play back at normal speed.' }
        ]
      },
      {
        id: 'camera-practice', title: 'Film the moving ball',
        intro: 'For each take, start recording, choose Call action and keep rolling until the ball passes the top of its arc.',
        blocks: [{
          type: 'camera-sim', title: 'Change the way motion looks', body: 'g97', level: 3, scene: 'ball-toss', callAction: true,
          start: { power: true, mode: 'video', settings: { exposureMode: 'M', iso: 'AUTO' } },
          tasks: [
            { text: 'Record a ball toss at 1/500 second or faster to give the moving ball a sharp edge.',
              hint: 'In Creative Video with manual exposure, turn the shutter-speed dial. Call action and watch the ball reach the top.',
              check: s => s.takes.some(t => t.covers('peak', 'peak', .2) && !t.slow && t.settings.shutter >= 500) },
            { text: 'Record a second take at FHD 60p and 1/125 second for a more natural trail.',
              hint: 'Choose FHD 60p under Rec Quality, then set the shutter speed to 1/125.',
              check: s => s.takes.some(t => t.covers('peak', 'peak', .2) && !t.slow && t.settings.fps === 60 && t.settings.shutter === 125) },
            { text: 'Use S&Q to record a slow-motion take. Play it back and listen.',
              hint: 'Turn the mode dial to S&Q, record the ball, then play the saved take.',
              check: s => s.takes.some(t => t.covers('peak', 'peak', .2) && t.slow && t.played && t.sound.level === 'none') }
          ], doneText: 'You recorded three different versions of the same movement.'
        }]
      }
    ],
    check: [
      { media: 'p3-shutter-slow', alt: 'A ball smeared into a streak.', q: 'What caused the streak?', options: ['A slow shutter speed', { text: 'A high frame rate', clue: 'Frame rate is how many pictures per second.' }, { text: 'Bad focus', clue: 'The goal post is sharp.' }], answer: 0, explain: 'The ball moved while the picture was exposed.' },
      { q: 'What does frame rate measure?', options: ['How many pictures the camera takes each second', { text: 'How long each picture is exposed', clue: 'That is shutter speed.' }, { text: 'How big the picture is', clue: 'That is resolution.' }], answer: 0, explain: 'Measured in frames per second.' },
      { q: 'At 24 fps, which shutter speed looks most natural?', options: ['About 1/50 second', { text: '1/1000 second', clue: 'Too sharp: movement looks choppy.' }, { text: '1 second', clue: 'Everything would smear.' }], answer: 0, explain: 'Double the frame rate.' },
      { q: 'How is slow motion made?', options: ['Play every frame at a lower rate than capture', { text: 'Film at a low frame rate', clue: 'That makes movement jumpy or fast.' }, { text: 'Use a slow shutter', clue: 'That makes blur.' }], answer: 0, explain: 'Playing 60 captured frames at 24 fps takes 2.5 seconds.' }
    ],
    remember: [
      '[[Frame rate]] is how many pictures each second, in [[frames per second]].',
      '[[Shutter speed]] sets [[motion blur]]: slow smears, fast freezes.',
      'For [[slow motion]], show all the frames at a lower rate than you captured them.'
    ],
    realCamera: 'Find your phone’s slow-motion mode. Film a friend tossing a ball, then film it again in normal video. Compare how each one looks.'
  });
})();
