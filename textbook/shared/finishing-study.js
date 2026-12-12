/* Part 12. Local media and in-memory draft captions work over file: as well as HTTP. */
(function () {
  'use strict';
  const T = window.Textbook, el = T.el;
  T.blocks['release-study'] = ({versions, access}) => {
    const stage = el('div', {className:'post-stage'});
    const group = el('div', {style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:16px;align-items:start'});
    stage.append(el('p', {text:'The Note · Footage by Vince Doud. This edit uses a synthetic voiceover written for practice. The camera sound is muted.'}), group);
    function player(rec, label, audioOnly) {
      const node = el(audioOnly ? 'audio' : 'video', {
        controls:true, playsinline:true, preload:'metadata', muted:access && !audioOnly,
        style:'display:block;width:100%;height:auto;margin-top:6px',
        'aria-label':label, src:T.mediaURL(rec)
      });
      const item = {stop:() => node.pause()};
      T.players.add(item);
      node.addEventListener('play', () => T.stopPlayers(item));
      return node;
    }
    const records = versions.map(v => T.mediaRecord(v.media));
    versions.forEach(({media, label}, index) => {
      T.mediaUsed.add(media);
      const rec = records[index];
      const video = player(rec, label, false);
      if (!access && index < 2 && window.VTTCue && video.addTextTrack) {
        const track = video.addTextTrack('captions', 'English practice captions', 'en');
        track.mode = 'hidden';
        rec.captions.forEach(c => track.addCue(new VTTCue(c.start, c.end, c.text)));
      }
      group.append(el('div', {}, el('strong', {text:label + ' · ' + rec.duration + ' s'}), video));
    });
    if (access) {
      stage.append(el('div', {}, el('strong', {text:'Listen without the picture'}),
        el('p', {text:'Use this player for sound alone. Can you tell how the reader found the note?'}),
        player(records[0], 'The Note · voiceover only', true)));
    } else {
      stage.append(el('p', {text:'You can turn on optional captions in the draft players where supported. The final has its words built into the picture.'}));
    }
    const transcript = el('details', {}, el('summary', {text:'Timed transcript and picture description'}));
    const rec = records[records.length-1];
    transcript.append(el('p', {text:access ? 'Both clips have the same voiceover.' : 'These times match the fine and final cuts. Add three seconds for the rough cut.'}),
      el('ol', {}, rec.captions.map(c => el('li', {text:c.start.toFixed(2) + '–' + c.end.toFixed(2) + ' s · ' + c.text}))),
      el('p', {text:'0–2 s · The reader sits at a table and reaches for a book. At 2 s the view moves in close. A folded white note falls from the pages. At 6 s we see the reader’s face. The reader looks up to the left.'}));
    if (!access) transcript.append(el('p', {text:'The rough cut starts with an empty chair and the reader walking in. The final fades to black while the last caption finishes.'}));
    stage.append(transcript, el('details', {}, el('summary', {text:'Compare your observations'}),
      el('p', {text:access
        ? 'The captions tell us to come back through the hallway. The voice never says the note fell out of the book. Try “A folded note falls out.” The pause is short, so extend the shot and leave space between the last two lines before recording the description.'
        : 'The book close-up starts at 5 seconds in the rough cut and 2 seconds in the fine cut. Both the picture and voice move three seconds earlier. The final keeps the cuts at 2 and 6 seconds, adds captions below the action and fades out.'})));
    return {el:stage, wide:true, interactive:true, printNote:access ?
      'Watch the two versions of The Note muted. Name the instruction the captions add. Listen without looking. Describe the action the voice leaves out.' :
      'Compare the three versions of The Note. Time the first picture cut and identify one finishing change.'};
  };
})();
