/* Explore uses the lesson timeline when available and the sample cut of The Note otherwise.
   Tutorial and problem IDs come from practice-editor/tutorials.js and troubleshoot.js. */
window.Textbook.editorPractice = {
  topics: {
    // Continuity and Coverage
    '6.01': { prompt: 'Play the scene with and without the classroom wide shot to see which version makes the location clearer.' },
    '6.02': { prompt: 'Import Hall · reverse walk and cut to it from the wide shot to see the Reader change direction.', tutorial: 'import' },
    '6.05': { prompt: 'Cut from the Reader looking up to Clock · cutaway and check where the glance seems to land.', tutorial: 'insert' },
    '6.07': { prompt: 'Step through the cut to the book detail and trim it until the hand movement continues smoothly.', tutorial: 'trim' },
    '6.08': { prompt: 'Find the book opening in the wide, medium and detail shots and choose where to switch views.', tutorial: 'range' },
    '6.10': { prompt: 'Step across the cut from the table to the book and check the position of the Reader’s hands.' },

    // Editing Tools
    '8.02': { prompt: 'Choose File > Import > Media and compare the frame size, frame rate and length of two takes.', tutorial: 'import' },
    '8.03': { prompt: 'Import a practice take and play the beginning and end in the Source Viewer.', tutorial: 'import' },
    '8.04': { prompt: 'Open the book detail in the Media Pool and compare the Source Viewer with the shot on V1.', tutorial: 'import', problem: 'picture' },
    '8.05': { prompt: 'Move the reaction to the start, play the new opening and use Undo to restore the original order.' },
    '8.06': { prompt: 'Place the hall, table and book shots in order on V1 with no gaps.', tutorial: 'import' },
    '8.07': { prompt: 'Step through the clap one frame at a time and mark In when the palms first touch.', tutorial: 'range' },
    '8.08': { prompt: 'Fit the whole clip on screen, then zoom in until you can see individual frame marks.' },
    '8.09': { prompt: 'Move the reaction after the book opens and replay the four shots in order.', problem: 'locked' },
    '8.10': { prompt: 'Trim both ends of each shot to the markers and check that the full action still plays.', tutorial: 'trim' },
    '8.11': { prompt: 'Cut out the cough and close the gap in both picture and sound.', tutorial: 'blade-cut', problem: 'blade' },
    '8.12': { prompt: 'Ripple trim the hall shot and watch where the next clip starts.', tutorial: 'trim' },
    '8.13': { prompt: 'Try Insert and Overwrite at the same marker and compare the length of each cut.', tutorial: 'insert' },
    '8.14': { prompt: 'Unlink the clap, move the sound half a second late and line it up again before relinking.', problem: 'unlinked' },
    '8.15': { prompt: 'Place the book and hall shots on V2 as the speaker mentions each one.', problem: 'picture' },
    '8.16': { prompt: 'Fade the detail in from black and back out to black with Dip to Color Dissolve.' },

    // Sound in the Edit
    '9.01': { prompt: 'Find the clap and the quiet stretch on the waveform, then play each one to check.', problem: 'quiet' },
    '9.03': { prompt: 'Adjust each answer’s volume in the Inspector until all four sound as loud as the first.' },
    '9.04': { prompt: 'Fade the first music clip out as the second fades in and listen through the overlap.' },
    '9.06': { prompt: 'Move the recorder audio on A2 until both clap peaks line up with the hands touching.' },
    '9.07': { prompt: 'Mute the traffic on A1 and check that the performance on A2 still plays.', problem: 'muted' },
    '9.08': { prompt: 'Mute the damaged recording and lower the music until you can hear every word of the clean take.', tutorial: 'mix', problem: 'quiet' },

    // Editing Choices and Story
    '10.01': { prompt: 'Show the reaction before the note and compare what the audience knows in each version.' },
    '10.02': { prompt: 'Import Neutral reaction and compare how the same face reads before a shot of the note or the clock.', tutorial: 'import' },
    '10.04': { prompt: 'Start the voice one second before the picture cuts to the Reader.' },
    '10.05': { prompt: 'Extend the voice two seconds past the cut to the listener.' },
    '10.06': { prompt: 'Compare a straight cut with a Cross Dissolve from the room to the book.', tutorial: 'dissolve' },
    '10.07': { prompt: 'Shorten the note insert and check whether you still have time to read it.', tutorial: 'trim' },
    '10.08': { prompt: 'Shorten the first two shots and replay the opening to see how the pace changes.', tutorial: 'trim' },
    '10.09': { prompt: 'Mark two beats and cut to the book and the reaction on those beats.' },
    '10.10': { prompt: 'Trim the start of take B to reveal take A for three seconds while both stay in sync.' },
    '10.11': { prompt: 'Try a clock cutaway after the Reader looks up and decide what it adds to the story.', tutorial: 'insert' },
    '10.12': { prompt: 'Try opening with the note instead of the hall and compare the questions each opening raises.' },
    '10.14': { prompt: 'Replace the field shot with a book detail that matches the speaker’s words.', tutorial: 'insert' },

    // Words, Graphics and Captions
    '11.01': { prompt: 'Add a title on V2 and change the words to Art Club Voices in the Inspector.', tutorial: 'title' },
    '11.02': { prompt: 'Resize the two graphics and place Art Club on the left and AC on the right.' },
    '11.03': { prompt: 'Put the name on V3 above its backing on V2 and check that you can read it.' },
    '11.04': { prompt: 'Add a lower third with Maya Chen on the first line and Mural artist on the second.', tutorial: 'title' },
    '11.05': { prompt: 'Extend each title until you can read it twice during playback.' },
    '11.06': { prompt: 'Add The Note over the opening shot and compare two text sizes in the Inspector.', tutorial: 'title' },
    '11.07': { prompt: 'Try light and dark lettering over the hall shot and check which stays readable as the Reader passes.', tutorial: 'title' },
    '11.08': { prompt: 'Place a title over the reaction shot and move it clear of the Reader’s face.', tutorial: 'title' },
    '11.09': { prompt: 'Try a title over the note insert, then move it earlier so viewers can read one message at a time.', tutorial: 'title' },
    '11.11': { prompt: 'Correct Maya Chen’s name and keep it below the face for at least three seconds.' },

    // Finish and Share
    '12.01': { prompt: 'Play the whole cut, tighten one slow moment and watch again from the start.', tutorial: 'trim' },
    '12.02': { prompt: 'Ask a viewer where the story gets hard to follow, mark that moment and replay your revision.' },
    '12.04': { prompt: 'Listen with your eyes closed and identify a visual detail you would need someone to describe.' },
    '12.05': { prompt: 'Rehearse a watch-back by playing the timeline from the first frame to the last and marking any gaps.', problem: 'picture' },
    '12.07': { prompt: 'Download the sample timeline, reopen it with Open timeline and check the first and last shots.' }
  },
  parts: {
    6: { prompt: 'Step across the cut to the book detail and check whether the hand movement matches.' },
    8: { prompt: 'Open a take in the Media Pool and compare it with the shorter version on the timeline.', tutorial: 'range', problem: 'locked' },
    9: { prompt: 'Play the cut and watch the A1 meter as you lower and restore the track level.', tutorial: 'mix', problem: 'muted' },
    10: { prompt: 'Try moving the reaction before the note and watch how the meaning changes.', tutorial: 'insert' },
    11: { prompt: 'Add The Note over the first shot and play the opening to check the reading time.', tutorial: 'title' },
    12: { prompt: 'Watch the sample cut all the way through and mark one moment you would revise.', problem: 'picture' }
  },
  projects: {
    6: { prompt: 'Study how the cut to the book keeps the action going, then choose a similar cut for your handoff.' },
    8: { prompt: 'Preview the hall and classroom takes and choose the frames that connect the two places.', tutorial: 'range' },
    9: { prompt: 'Practice lowering and restoring one track in the Mixer before balancing your interview.', tutorial: 'mix', problem: 'quiet' },
    10: { prompt: 'Recut the final two shots of The Note and ask a viewer what the Reader is reacting to.' },
    11: { prompt: 'Practice timing an opening title on the sample cut before titling your interview.', tutorial: 'title' },
    12: { prompt: 'Download the rough cut’s timeline, revise one edit and save the new timeline under a different name.' }
  }
};
