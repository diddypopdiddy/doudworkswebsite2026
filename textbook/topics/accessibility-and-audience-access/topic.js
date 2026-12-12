(function () {
  'use strict';
  const T = Textbook, D = T.draw;
  const card = (title, alt, rows) => ({ svg: D.editCards(title, rows), alt });
  const figure = (picture, caption) => ({ type: 'figure', ...picture, caption });
  const teach = (title, intro, copy, ...blocks) => ({ title, intro, blocks: [{ type: 'text', html: copy }, ...blocks] });
  const hook = (pic, question, options, answer, reveal) => ({ ...pic, question, options, answer, reveal });
  const q = (stem, right, wrong, explain, pic) => ({ ...(pic || {}), q: stem, options: [right, ...wrong.map(([text, clue]) => ({ text, clue }))], answer: 0, explain });
  const quiz = (...items) => ({ type: 'quiz', items });
  const practice = (title, intro, ...blocks) => ({ title, intro, blocks });

  const muted = card('Viewing without sound', 'A: a speaker on screen with no captions. B: the same speaker with the captions I help other students find a book.', [['A · Sound off', 'Speaker on screen', 'No words shown'], ['B · Sound off', '“I help students', 'find a book.”']]);
  T.topic({
    slug: 'accessibility-and-audience-access', minutes: 12,
    hook: hook(muted, 'Can you follow what the person says from both versions while muted?', ['Only from B', 'From both equally'], 0, 'B gives you the words when the sound is unavailable. [[Accessibility]] helps more viewers get the same information.'),
    vocab: ['accessibility', 'audio-description'], review: ['captions', 'contrast'],
    objectives: ['Choose the right access feature for information in picture or sound.', 'Test a video with its sound muted and with its picture out of view.'],
    sections: [
      teach('Follow the message in The Note', 'Both videos start muted. Play A and then B. What does the reader need to do next?',
        '<p>Write down the instruction you can recover from each version. Listen to the audio alone and name one action you only learned from the picture. Then replay B with sound to check the words against the voice.</p>',
        { type: 'release-study', access:true, versions: [
          {label:'A · Without captions', media:'p12-note-final-clean'},
          {label:'B · With captions', media:'p12-note-final-captioned'}
        ] }),
      teach('Make an access pass', 'The information should survive when the viewer cannot use all the media at once.',
        '<p>[[Accessibility]] includes accurate [[captions]] for spoken words and important sounds. Check reading time and [[contrast]]. [[Audio description]] uses short descriptions for important things only shown in the picture.</p><p>Watch muted, then listen without looking. Repair any essential point that disappears.</p>', figure(muted, 'A viewer who cannot hear still needs the speaker’s answer.')),
      practice('Practice: pick an access fix', 'Match the missing information to the tool that can carry it.', quiz(
        q('The door slam explains why a person turns. What should the caption include?', 'A cue like [door slams]', [['Only the next spoken line.', 'The sound carries part of the story.'], ['A note that the screen is blue.', 'The problem is a meaningful sound.']], 'Caption the sound that changes what the viewer understands.'),
        q('You can only see which key the subject presses. What can add that information to audio?', 'Audio description during a pause', [['Larger captions for the dialogue', 'Those captions do not describe the action for listeners.'], ['A louder music bed', 'Music does not tell which key was pressed.']], 'A short description carries the visual information.'),
        q('White captions disappear over a bright window. What change improves access?', 'Add a dark backing and check the whole shot.', [['Make the captions disappear sooner.', 'Viewers still need time to read the text.'], ['Move them onto the speaker’s face.', 'That can hide important picture information.']], 'A dark backing keeps light text readable across changing frames.')))
    ],
    check: [
      q('Which caption preserves the reason the runner starts?', '[whistle blows]', [['[crowd murmurs]', 'That sound continues before and after the start.'], ['[feet pounding]', 'The runner moves after the cue.']], 'The whistle signals the start. Include the sound at the moment it happens.', card('Race sound log', 'The crowd murmurs throughout. At two seconds a whistle blows. The runner starts at three seconds.', [['0–5 s', 'Crowd murmurs'], ['2 s', 'Whistle blows'], ['3 s', 'Runner starts']])),
      q('What does audio description add in an appropriate pause?', 'The visual detail a listener needs to follow the story.', [['A transcript of every subtitle on the page.', 'Choose the actions that matter.'], ['Only a volume change.', 'Volume does not explain a visible event.']], 'Hear the information that otherwise exists only on screen.'),
      q('What can you check with your picture out of view?', 'Whether the story still makes sense from sound and description.', [['Whether the caption color matches.', 'That requires inspecting the picture.'], ['Whether the final frame is sharp.', 'Sharpness is a visual check.']], 'Listen for essential picture information that disappears.')
    ],
    remember: ['Plan [[accessibility]] for the information your audience needs.', 'Test [[accessibility]] by watching muted and listening without the picture.', 'Use [[audio description]] for important picture-only information.'],
    realCameraTitle: 'Try it', realCamera: 'Watch muted, then listen without looking. Fix a lost word or visual detail and repeat the check.',
    notes: { sketch: 'Draw a frame with a caption and mark a pause where an audio description could fit.', frames: 1, frameLabels: ['Access check'], think: 'Which action needs a spoken description? Where could you make room for it?' }
  });
})();
