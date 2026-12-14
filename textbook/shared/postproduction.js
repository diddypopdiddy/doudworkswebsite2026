/* Offline editing and graphics studies for Parts 10 and 11. */
(function () {
  'use strict';
  const T = window.Textbook, el = T.el;
  const seg = (media, from, to) => ({ media, from, to });
  const W = 'room-wide', M = 'sit-medium', B = 'book-close', F = 'face-close';
  const bookStart = T.mediaRecord(B).events.bookStart;
  const lookUp = T.mediaRecord(F).events.lookUp;
  const roomExit = T.mediaRecord(W).events.exit;
  const voice = 'p8-interview-audio', pulse = 'p10-pulse';
  const takeA = 'p10-performance-a', takeB = 'p10-performance-b';
  const stage = node => ({ el: node, wide: true, interactive: true });
  const section = (title, intro, ...blocks) => ({ title, intro, blocks });
  const text = html => ({ type: 'text', html: '<p>' + html + '</p>' });
  const mediaClip = (media, track, start, duration, from = 0) => ({ media, track, start, duration, in: from });
  const titleClip = (name, track, start, duration, words, extra = {}) => ({
    title: 'text', name, track, start, duration, props: { text: words, ...extra }
  });
  const step = (text, hint, check, target) => ({ text, hint, check, target: typeof target === 'string' ? {at:target,say:hint} : target });
  const inspect = (track, field, say) => api => {
    const c = api.clips(track).find(c => c.title);
    if (!c) return {at:'lane:'+track,say:'Add the title on '+track+' first.'};
    if (!api.selected.includes(c.id)) return {at:'clipid:'+c.id,say:'Select the title here, or choose it in Timeline clips and use Inspect selected.'};
    return [{at:'field:'+field,say}, {at:'button:Inspector',say:'Open Inspector or use Inspect selected under Edit with the keyboard.'}];
  };
  const template = (name, keyboard) => [
    {at:'fx:'+name,to:'lane:V2',say:'Drag '+name+' to V2 at 0 s. Or enter 0 in Edit with the keyboard and choose '+keyboard+'.'},
    {at:'cat:titles',say:'Open Titles to find '+name+'.'},
    {at:'button:Effects',say:'Open Effects and choose Titles. Or enter 0 in Edit with the keyboard and choose '+keyboard+'.'}
  ];
  const onTrack = (api, track, test) => {
    const tracks = api.tracks(), lane = tracks.find(t => t.name === track);
    if (!lane || !lane.enabled || lane.muted) return false;
    if (lane.type === 'audio' && !lane.solo && tracks.some(t => t.type === 'audio' && t.solo)) return false;
    return api.clips(track).some(c => !c.disabled && (lane.type === 'audio' ? c.volume > 0 : c.opacity > 0) && test(c));
  };
  const close = (a, b) => Math.abs(a - b) <= 2 / 24;
  function edit(title, brief, clips, steps, extra = []) {
    return { type: 'editor-exercise', level: 3, media: [...new Set(clips.map(c => c.media).filter(Boolean).concat(extra))],
      options: {pictureOnly:true}, timeline: { video: 3, audio: 1, clips }, task: { title, brief: '“' + brief + '”', steps } };
  }
  const graphicsBase = () => mediaClip('mural-1', 'V1', 0, 8);
  function editorExercise(slug) {
    if (slug === 'j-cuts' || slug === 'l-cuts') {
      const j = slug === 'j-cuts', cut = j ? 4 : 3;
      const first=j ? 'still-hall-empty' : 'p6-conversation-1', second=j ? 'p6-reader-look-up' : 'p6-conversation-3';
      return edit(j ? 'Hear the reader early' : 'Stay with the speaker’s voice',
        j ? 'Let the voice lead viewers into the next room by one second.' : 'Stay on the listener for two seconds while the speaker finishes.',
        [mediaClip(first, 'V1', 0, cut), mediaClip(second, 'V1', cut, 7 - cut), mediaClip(voice, 'A1', j ? 4 : 0, 3)],
        [step(j ? 'Start the narration at 3 s.' : 'Extend the narration to 5 s.',
          j ? 'Select the narration on A1. In Edit with the keyboard, enter 3 and use Move clip on A1.' : 'In Edit with the keyboard, select the narration on A1. Enter 5 and use Trim end.',
          api => onTrack(api,'A1',c => c.media === voice && (j ? close(c.start,3) : close(c.end,5))), j ? 'clip:'+voice : 'clipend:'+voice),
        step(j ? 'Keep the Reader’s picture at 4 s, with the voice playing across the cut.' : 'Keep the reaction at 3 s, with two seconds of outgoing voice over it.',
          'Keep both pictures touching on V1. Change the sound independently.',
          api => onTrack(api,'V1',v => [first,j ? W : F].includes(v.media) && v.start===0 && close(v.end,cut)) &&
            onTrack(api,'V1',v => [second,j ? F : M].includes(v.media) && close(v.start,cut) &&
            onTrack(api,'A1',a => a.media === voice && (j ? close(v.start-a.start,1) && a.end>v.start : close(a.end-v.start,2) && a.start<v.start))), 'clipstart:'+second)]);
    }
    if (slug === 'cuts-dissolves-and-effects') return edit('Show time passing','Blend the room into the later book detail at 4 seconds.',
      [mediaClip(W,'V1',0,4),mediaClip(B,'V1',4,4)],
      [step('Place a Cross Dissolve at 4 s.','Open Effects and choose Video Transitions. Drag Cross Dissolve to the join at 4 seconds.',
        api => api.transitions().some(t => t.type==='dissolve' && t.track==='V1' && close(t.at,4)), [
          {at:'fx:Cross Dissolve',to:'clipstart:'+B,say:'Drag Cross Dissolve to the book shot’s left edge.'},
          {at:'cat:vtrans',say:'Open Video Transitions to find Cross Dissolve.'},
          {at:'button:Effects',say:'Open Effects and choose Video Transitions. Or select Book in Timeline clips and choose Cross Dissolve at start.'}
        ]),
      step('Keep the opening and ending clean. Use only the dissolve at the join.','Check both sides of the touching clips. Remove transitions from their outer edges.',
        api => onTrack(api,'V1',c=>c.media===W && close(c.end,4)) && onTrack(api,'V1',c=>c.media===B && close(c.start,4)) && api.transitions().length===1 && api.transitions().every(t => t.type==='dissolve' && close(t.at,4)) && !api.gaps('V1').length, 'lane:V1')]);
    if (slug === 'editing-on-the-beat') return edit('Mark and cut a pulse','Cut from wide to book to reaction. Replay from the start and listen for both changes.',
      [mediaClip(W,'V1',0,6,9),mediaClip(B,'V1',6,2,2),mediaClip(F,'V1',8,2,2),mediaClip(pulse,'A1',0,6)],
      [step('Mark the beats at 2 and 4 s.','In Edit with the keyboard, enter 2, Set playhead, then Add marker. Repeat at 4. Keep the six-second pulse on A1.',
        api => [2,4].every(t=>api.markers.some(m=>close(t,m))) && onTrack(api,'A1',c=>c.media===pulse && c.start===0 && c.in===0 && c.end===6 && c.volume>0),'button:Add marker'),
      step('Move the book detail to 2 s on V1.','Select the book at 6 s in Timeline clips. Choose V1, enter 2 and use Move clip. This replaces two seconds of the wide shot.',
        api => onTrack(api,'V1',c=>c.media===B && close(c.start,2) && close(c.end,4)), 'clip:'+B),
      step('Move the reaction to 4 s. Finish at 6 s.','Select the reaction at 8 s. Choose V1, enter 4 and use Move clip. Replay from start. Check for three different views.',
        api => api.clips('V1').length===3 && !api.gaps('V1').length && close(api.duration,6) &&
          !api.clips().some(c=>c.trackType==='video' && c.track!=='V1' && !c.disabled) &&
          [W,B,F].every((id,i)=>onTrack(api,'V1',c=>c.media===id && c.opacity===1 && close(c.start,2*i) && close(c.end,2*i+2))), 'clip:'+F)]);
    if (slug === 'performance-a-b-editing') return edit('Switch takes at the phrase','Show A’s clear face, then B’s gesture. Keep both takes on the same pulse.',
      [mediaClip(takeA,'V1',0,6),mediaClip(takeB,'V2',0,6),mediaClip(pulse,'A1',0,6)],
      [step('Reveal take A for the first three seconds.','In Edit with the keyboard, select B on V2. Enter 3 and use Trim start to expose A.',
        api => onTrack(api,'V1',c=>c.media===takeA&&close(c.start,0)&&c.end>=3) && !onTrack(api,'V2',c=>c.start<2.92), 'clipstart:'+takeB),
      step('Show B on V2 from 3 to 6 s with its source time still aligned.','Drag the left edge in Selection mode. Check that the source In and timeline start both read 3.',
        api => onTrack(api,'V2',c=>c.media===takeB&&close(c.start,3)&&close(c.in,3)&&close(c.end,6)) && onTrack(api,'A1',c=>c.media===pulse&&close(c.start,0)&&close(c.end,6)), 'clipstart:'+takeB)]);
    if (slug === 'edit-judgment') return edit('Repair the rough cut','Hide the face jump, remove the mid-line wipe, and replace the unrelated field with a book detail.',
      [mediaClip(W,'V1',0,2),{...mediaClip(M,'V1',2,2),transitionIn:'wipe'},mediaClip(F,'V1',4,2),
        mediaClip('p10-rough-edit','V2',4,2,12),mediaClip(B,'V3',6,2),mediaClip(voice,'A1',0,6)],
      [step('Cover the picture jump at 2 s with the book detail.','In Edit with the keyboard, select the book at 6 s. Choose V3, enter 1 and use Move clip.',
        api=>api.clips().some(c=>c.media===B&&['V2','V3'].includes(c.track)&&!c.disabled&&c.start<2&&c.end>2), 'clip:'+B),
      step('Remove the wipe at 2 s.','Select the wipe. In Inspector, click Remove transition beside its name.',api=>!api.transitions().some(t=>t.type==='wipe'), {at:'.nle-trans',say:'Select the wipe and press Delete. Or select the medium shot in Timeline clips and choose Remove transitions.'}),
      step('Replace the field over the book line at 4–6 s with a relevant book close-up.','Drag Book · detail from the Media Pool onto the field shot on V2 at 4 seconds. Trim the right edge to 6 seconds.',
        api=>!onTrack(api,'V2',c=>c.media==='p10-rough-edit')&&api.clips().some(c=>c.media===B&&['V2','V3'].includes(c.track)&&close(c.start,4)&&!c.disabled&&c.end>=5.92), api=>api.clips('V2').some(c=>c.media===B&&close(c.start,4)) ?
          {at:'clipend:'+B+'@V2',say:'Drag the right edge to 6 seconds on the timeline. In Edit with the keyboard, use Trim end at source time 2.'} :
          [{at:'media:'+B,to:'lane:V2',say:'Drag Book · detail to V2 at 4 seconds. Trim it to end at 6 seconds.'},
           {at:'button:Media Pool',say:'Open the Media Pool. In Edit with the keyboard, set the playhead to 4, choose Book and V2, then Overwrite.'}])]);
    if (slug === 'add-and-edit-titles') return edit('Title the interview','Introduce the interview with the exact words Art Club Voices on a title above the video.',
      [graphicsBase()],
      [step('Add a Text or Text+ clip to V2.','Open Effects and choose Titles. Drag Text to V2 above the image.',api=>onTrack(api,'V2',c=>['text','textplus'].includes(c.title)),template('Text','Add Text above picture')),
      step('Type Art Club Voices into the title. Compare a larger and smaller Size in the Inspector.','Select the title and open Inspector. Type Art Club Voices in the Text field.',
        api=>onTrack(api,'V2',c=>['text','textplus'].includes(c.title)&&c.text==='Art Club Voices'),inspect('V2','Text','Type Art Club Voices in Text. Use Size below to compare two sizes.'))]);
    if (slug === 'position-and-resize-graphics') return edit('Make room for two graphics','Put the title on the left and the club initials on the right within the lower half of the frame.',
      [graphicsBase(),titleClip('Interview title','V2',0,5,'Art Club'),titleClip('Club logo','V3',0,5,'AC')],
      [['Art Club',-450,'left'],['AC',450,'right']].map(([name,target,side])=>step('Place '+name+' on the '+side+' and scale it to 60–80%.',
        'Select '+name+'. In Inspector under Transform, try X '+target+', Y 220 and Zoom 0.70. Position values are pixels from center.',
        api=>onTrack(api,side==='left'?'V2':'V3',c=>c.title&&c.text===name&&Math.abs(c.x-target)<=150&&c.y>=120&&c.y<=320&&c.zoom>=.6&&c.zoom<=.8),inspect(side==='left'?'V2':'V3','Zoom','Enter 0.70 for Zoom, '+target+' for Position X and 220 for Position Y.'))));
    if (slug === 'stack-text-and-track-order') return edit('Uncover the name','Keep the interview visible. Place the name above its backing.',
      [graphicsBase(),titleClip('Speaker name','V2',0,5,'Maya Chen'),{generator:'solid',track:'V3',start:0,duration:5,opacity:.65}],
      [step('Put the backing on V2.','Temporarily move the name to a free time. Move the box to V2 at 0 s.',
        api=>onTrack(api,'V2',c=>c.generator==='solid'&&close(c.start,0)), api=>api.clips('V2').some(c=>c.title && c.start<5) ? {at:'clip:Speaker name',say:'Move Speaker name to V2 at 5 s first. Use Move clip under Edit with the keyboard.'} : {at:'clip:Solid Color',say:'Move Solid Color to V2 at 0 s.'}),
      step('Put the name on V3 at 0 s, in front of the box.','Select Speaker name, choose V3, enter 0 and use Move clip.',
        api=>onTrack(api,'V3',c=>c.title&&c.text==='Maya Chen'&&close(c.start,0))&&onTrack(api,'V2',c=>c.generator==='solid'&&close(c.start,0)), 'clip:Speaker name')]);
    if (slug === 'opening-titles-lower-thirds-and-credits') return edit('Identify the speaker','Identify Maya Chen as Mural artist using a lower third during the interview.',
      [graphicsBase()],
      [step('Add a lower-third template above the speaker on V2.','Open Effects and choose Titles. Drag Left Lower Third onto V2 at the start of the interview.',
        api=>onTrack(api,'V2',c=>/^lower/.test(c.title||'')&&c.start<6),template('Left Lower Third','Add lower third above picture')),
      step('Enter Maya Chen and Mural artist on separate lines.','Select the lower third and open Inspector. Use Text for the name and Subtitle for the role.',
        api=>onTrack(api,'V2',c=>/^lower/.test(c.title||'')&&c.text==='Maya Chen'&&c.text2==='Mural artist'),inspect('V2','Text','Type Maya Chen in Text and Mural artist in Subtitle.'))]);
    if (slug === 'title-timing') return edit('Set two reading times','Give each title words ÷ 3 + 1 seconds. The second title starts at 4 seconds.',
      [graphicsBase(),titleClip('Three words','V2',0,1,'Art Club Voices'),titleClip('Six words','V2',4,1,'Our mural opens this Friday afternoon')],
      [['Art Club Voices',2],['Our mural opens this Friday afternoon',3]].map(([name,seconds])=>step('Hold “'+name+'” for '+seconds+' seconds.',
        'In Edit with the keyboard, select this title and use Trim end at '+seconds+'. Check its duration.',
        api=>onTrack(api,'V2',c=>c.text===name&&close(c.duration,seconds)), 'clipend:'+(seconds===2?'Three words':'Six words'))));
    if (slug === 'graphics-judgment') return edit('Repair the interview graphic','Use the approved name Maya Chen. Give the viewer three seconds to read it, below and left of the face.',
      [graphicsBase(),titleClip('Draft name','V2',0,.5,'Maya Chne')],
      [step('Correct the name to Maya Chen.','Select the draft title. Open Inspector and compare the Text field with the approved name.',api=>onTrack(api,'V2',c=>c.text==='Maya Chen'),inspect('V2','Text','Change Maya Chne to Maya Chen.')),
      step('Hold the corrected name for at least 3 s.','In Edit with the keyboard, select Draft name. Enter 3 and use Trim end.',api=>onTrack(api,'V2',c=>c.title&&c.text==='Maya Chen'&&c.duration>=3), 'clipend:Draft name'),
      step('Move the name below and left of center.','Open Transform in Inspector. Try X −420 and Y 250 to leave a margin around the full title.',
        api=>onTrack(api,'V2',c=>c.title&&c.text==='Maya Chen'&&c.duration>=3&&c.x>=-570&&c.x<=-270&&c.y>=165&&c.y<=325),inspect('V2','Position X','Set Position X to −420 and Position Y to 250.'))]);
  }
  T.blocks['sequence-swap'] = () => {
    const face=seg('p10-kuleshov-face',.3,2.3), options=[['Soup','p10-soup'],['Cake','p10-cake'],['Marked paper','p10-paper']];
    const player=T.sequence([face,seg(options[0][1],0,2),face],{label:'Play face, object, face'});
    const buttons=el('div',{className:'chips',role:'group','aria-label':'Middle shot'});
    options.forEach(([name,id],i)=>{const b=T.button(name,()=>{player.setSegments([face,seg(id,0,2),face]);[...buttons.children].forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));},'chip');b.setAttribute('aria-pressed',String(!i));buttons.append(b);});
    return stage(el('div',{},buttons,player.el));
  };
  T.blocks['post-split-listen'] = b => {
    const player = el('video', { controls: true, preload: 'metadata', playsinline: true, 'aria-label': 'Split edit comparison' });
    const captions = player.addTextTrack('captions', 'English', 'en');
    captions.mode = 'showing';
    const captionButton = T.button('English captions', () => {
      captions.mode = captions.mode === 'showing' ? 'hidden' : 'showing';
      syncCaptionButton();
    }, 'small');
    function syncCaptionButton() {
      captionButton.setAttribute('aria-pressed', String(captions.mode === 'showing'));
    }
    player.textTracks.addEventListener('change', syncCaptionButton);
    syncCaptionButton();

    const names = b.j ? ['p10-j-straight', 'p10-j-split'] : ['p10-l-straight', 'p10-l-split'];
    const labels = ['Straight cut', b.j ? 'Sound leads by 1 s' : 'Sound trails by 2 s'];
    const controls = el('div', { className: 'chips', role: 'group', 'aria-label': 'Edit versions' });
    const note = el('p', { className: 'caption' });
    function choose(i) {
      const record = T.mediaRecord(names[i]);
      T.mediaUsed.add(names[i]);
      if (record) {
        player.src = T.mediaURL(record);
        // Runtime cues also work when the book is opened directly from disk.
        const mode = captions.mode;
        captions.mode = 'hidden';
        for (const cue of Array.from(captions.cues || [])) captions.removeCue(cue);
        for (const { start, end, text } of record.captionCues || []) {
          captions.addCue(new VTTCue(start, end, text));
        }
        captions.mode = mode;
      }
      [...controls.children].forEach((button, j) => button.setAttribute('aria-pressed', String(j === i)));
      syncCaptionButton();
      note.textContent = labels[i] + '. Two held photos with simulated narration. Listen for the voice crossing the picture cut.';
    }
    labels.forEach((label, i) => controls.append(T.button(label, () => choose(i), 'chip')));
    choose(0);
    return stage(el('div', { className: 'post-stage' }, controls, player, el('div', {}, captionButton), note));
  };
  T.blocks['post-title-duration'] = () => {
    const duration=el('input',{type:'range',min:.5,max:6,step:.5,value:1,'aria-label':'Title hold in seconds'}),out=el('output'),screen=el('div',{className:'post-read-screen'}),status=el('p',{role:'status'});
    let timer;
    function reset(){clearTimeout(timer);screen.textContent='Ready';out.textContent=duration.value+' seconds';status.textContent='';}
    duration.addEventListener('input',reset);reset();
    const play=T.button('Test this hold',()=>{clearTimeout(timer);screen.textContent='Our mural opens this Friday afternoon';status.textContent='Read at a comfortable pace.';timer=setTimeout(()=>{screen.textContent='End of title';status.textContent='Did you have time to read it twice? Adjust the hold and test again.';},+duration.value*1000);});
    return stage(el('div',{className:'post-stage'},screen,el('label',{},'Hold length ',duration,' ',out),play,status));
  };
  T.blocks['text-overlay'] = b => {
    const photos=b.judged?['mural-1','interview-b','interview-a']:['mural-1'];
    const texts=['Maya Chen','Alex Kim · editor','Maya Chen · mural artist'];
    let round=0,x=b.requireBacking?94:50,y=45,size=b.requireBacking?14:(b.focus==='size'?12:21),back=b.focus!=='contrast',shade=false,small=false;
    const frame=el('div',{className:'post-overlay'}),photo=el('img',{alt:''}),safe=el('div',{className:'post-safe'}),face=el('div',{className:'post-face','aria-hidden':'true'}),words=el('span',{className:'post-words',tabindex:0}),
      desc=el('p',{className:'caption'}),fb=el('p',{role:'status'}),panel=el('div',{className:'overlay-controls'}),font=el('select',{'aria-label':'Typeface'},['Arial','Georgia','monospace'].map(v=>el('option',{text:v,value:v})));
    frame.append(photo,safe,face,words);
    function draw(){
      const id=photos[round],r=T.mediaRecord(id);T.mediaUsed.add(id);photo.src=T.mediaURL(r);photo.alt=r.alt;
      const l=r.landmarks,pad=(l.chin[1]-l.headTop[1])*.52, fx=(l.eyes[0]-pad)/r.w*100,fy=l.headTop[1]/r.h*100,fw=2*pad/r.w*100,fh=(l.chin[1]-l.headTop[1])/r.h*100;
      Object.assign(face.style,{left:fx+'%',top:fy+'%',width:fw+'%',height:fh+'%'});
      frame.classList.toggle('post-phone',small);words.textContent=texts[round];
      Object.assign(words.style,{left:x+'%',top:y+'%',fontSize:size/6.4+'cqw',fontFamily:font.value,color:'#fff',background:back?'#14202a':'transparent',textShadow:shade?'0 1px 3px black, 1px 0 2px black':'none'});
      desc.textContent=(b.judged?'Brief '+(round+1)+' of 3. ':'')+(round===2?'Place the longer name above the subject. ':'')+
        (b.focus==='size'?'Compare the small screen and the larger screen.':b.focus==='contrast'?'Try the lighter part of the image with and without a backing.':'Keep the entire name inside the dashed guide and outside the marked face.');
    }
    function move(dx,dy){x=Math.max(0,Math.min(100,x+dx));y=Math.max(0,Math.min(100,y+dy));fb.textContent='';draw();}
    words.addEventListener('keydown',e=>{const delta={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[e.key];if(delta){e.preventDefault();move(...delta);}});
    words.addEventListener('pointerdown',e=>words.setPointerCapture(e.pointerId));
    words.addEventListener('pointermove',e=>{if(!words.hasPointerCapture(e.pointerId))return;const a=frame.getBoundingClientRect();x=100*(e.clientX-a.left)/a.width;y=100*(e.clientY-a.top)/a.height;draw();});
    const btn=(label,fn)=>panel.append(T.button(label,()=>{fn();draw();},'small'));
    for(const [s,dx,dy] of [['Left',-4,0],['Right',4,0],['Up',0,-4],['Down',0,4]])btn(s,()=>move(dx,dy));
    btn('Smaller letters',()=>size=Math.max(10,size-3));btn('Larger letters',()=>size=Math.min(40,size+3));font.addEventListener('change',draw);panel.append(font);
    btn('Toggle backing box',()=>back=!back);btn('Toggle shadow',()=>shade=!shade);btn('Toggle small screen',()=>small=!small);
    const check=T.button('Check graphic',()=>{
      const a=words.getBoundingClientRect(),s=safe.getBoundingClientRect(),f=face.getBoundingClientRect();
      const inside=a.left>=s.left&&a.right<=s.right&&a.top>=s.top&&a.bottom<=s.bottom;
      const hits=a.left<f.right&&a.right>f.left&&a.top<f.bottom&&a.bottom>f.top;
      if(!inside||hits||round===2&&a.bottom>f.top||b.requireBacking&&(!back||size<20)){
        fb.textContent=!inside?'A letter crosses the guide. Move the full name inward.':hits?'The letters overlap the face. Try a clear area beside or below it.':round===2&&a.bottom>f.top?'For this brief, leave the whole name above the face.':'Increase the letter size and add a dark backing for the bright area.';return;
      }
      if(b.judged&&round<2){round++;x=50;y=45;draw();fb.textContent='That placement fits. Try the next frame.';}
      else fb.textContent='The whole graphic fits the guide and clears the face.'+(b.judged?' All three briefs are complete.':'');
    },'primary');draw();
    return stage(el('div',{className:'post-stage'},desc,frame,panel,b.judged||b.requireBacking?check:null,fb));
  };
  T.blocks['caption-editor'] = () => {
    const reference=[['I reach for the book on the table.',0,1.62],['A loose crease makes this page easy to find.',1.95,4.64],['The note tells me to come back through the hallway.',4.99,7.18]];
    const rec=T.mediaRecord(voice);T.mediaUsed.add(voice);
    const audio=el('audio',{controls:true,preload:'metadata',src:T.mediaURL(rec),'aria-label':'Recorded practice narration'});
    const cues=reference.map(([words,start,end],i)=>({text:i===0?words.replace('book','boot'):words,start:start+.45,end:end+.30}));
    const rendered=el('div',{className:'caption-render'}),time=el('output'),list=el('div',{className:'caption-list'}),fb=el('p',{role:'status'});
    function draw(){const t=audio.currentTime,c=cues.find(c=>t>=c.start&&t<c.end);rendered.textContent=c?c.text:'';time.textContent='Playhead '+t.toFixed(2)+' s';}
    audio.addEventListener('timeupdate',draw);audio.addEventListener('seeked',draw);
    const ref=el('details',{},el('summary',{text:'Approved transcript and spotting times'}),el('ol',{},reference.map(([s,a,b])=>el('li',{text:a.toFixed(2)+'–'+b.toFixed(2)+' s · '+s}))));
    cues.forEach((c,i)=>{const label='Cue '+(i+1);const field=(key,title,number)=>{
      const n=el('input',{type:number?'number':'text',min:number?0:null,max:number?rec.duration:null,step:number?.01:null,value:number?c[key].toFixed(2):c[key],'aria-label':label+' '+title});
      n.addEventListener('input',()=>{c[key]=number?n.valueAsNumber:n.value;draw();});return el('label',{},title+' ',n);};
      list.append(el('fieldset',{className:'caption-cue'},el('legend',{text:label}),field('start','In (seconds)',true),field('end','Out (seconds)',true),field('text','Words',false)));
    });
    const check=T.button('Check captions',()=>{for(const [i,[words,start,end]] of reference.entries()){
      const c=cues[i],issue=c.text.trim()!==words?'Compare the words and punctuation with the approved transcript.':
        !close(c.start,start)?'Check when this phrase begins.':!close(c.end,end)?'Check when the phrase finishes.':'';
      if(issue){fb.textContent='Cue '+(i+1)+'. '+issue;return;}
    }fb.textContent='Every cue matches the transcript and lands within two frames at 24 fps.';},'primary');draw();
    return stage(el('div',{className:'post-stage'},el('p',{text:'Listen to the synthetic practice interview. Fix each cue, then play it with the captions visible.'}),
      el('div',{className:'caption-screen'},T.media('hand'),rendered),audio,time,ref,list,check,fb));
  };
  T.blocks['post-free-order'] = () => {
    const shots = [[W,'Room',3,6],[B,'Book',1.5,4],[F,'Face',0,2]];
    let order=[0,1,2]; const player=T.sequence([],{label:'Play this order'});
    const controls=el('div',{className:'overlay-controls'}),status=el('p',{role:'status'});
    function redraw(){status.textContent='Order: '+order.map(i=>shots[i][1]).join(' → ');player.setSegments(order.map(i=>seg(shots[i][0],shots[i][2],shots[i][3])));}
    shots.forEach((shot,i)=>controls.append(T.button('Put '+shot[1]+' first',()=>{order=[i,...order.filter(v=>v!==i)];redraw();},'small')));
    redraw();return stage(el('div',{className:'post-stage'},controls,status,player.el));
  };
  function version(label,segments,note){return {label,segments,note};}
  function compare(prompt,versions){return {type:'sequence-compare',versions,predict:{q:prompt,options:versions.map(v=>v.label)}};}
  const study = (media,pauses) => ({type:'video-segments',media,pauses:pauses.map(([at,prompt])=>({at,prompt}))});
  function orderBlock(pace) {
    const reactionStart = lookUp - (pace ? 0.5 : 1.9);
    const reactionEnd = lookUp + (pace ? 0.5 : 1.1);
    return {type:'sequence-builder',start:[2,0,1],prompt:pace?'“Start with a long look at the room. Accelerate into the reaction.”':'“Let us see the room, discover the book, then read the reaction.”',
      shots:[{label:'Place',desc:pace?'Hold the setting for four seconds.':'Show where the reader is.',segment:seg(W,3,pace?7:6),thumbAt:3},
        {label:'Book',desc:pace?'Spend two seconds on the detail.':'Show what attracts attention.',segment:seg(B,bookStart,bookStart+(pace?2:3)),thumbAt:3.4},
        {label:'Reaction',desc:pace?'Hold the reaction for one second.':'Give the discovery a response.',segment:seg(F,reactionStart,reactionEnd),thumbAt:lookUp+.4}],
      success:pace?'The 4–2–1 pattern accelerates as the viewer approaches the reaction.':'The reaction now follows the detail that caused it.',
      clue:pace?'Compare the durations. This brief needs the longest first and the shortest last.':'Which image shows the cause of the reaction?'};
  }
  const notesWatch = {
    'montage-and-context':['Original montage study','Watch how repeated boots and scattered figures build a sense of pressure. This illustration models a technique used by Soviet filmmakers, including Sergei Eisenstein in Battleship Potemkin (1925).',study('p10-montage-study',[[3.2,'What new idea appears when the crowd replaces the boots?'],[5.3,'What changes when the boots return?']])],
    'cuts-dissolves-and-effects':['Four ways to change shots','Follow the edge of each image. Pause before the second and fourth changes to predict what happens.',study('p10-four-transitions',[[2.5,'During the next second, can you see both images at once?'],[8.6,'Compare a moving edge with a full-frame blend.']])],
    'performance-story-and-conceptual-balance':['One lyric, three approaches','Watch the three illustrated images. Decide which gives you an artist, an event or an idea.',study('p10-music-images',[[3.2,'What can a door suggest about the character’s choice?'],[6.4,'How do the shadows suggest distance?']])],
    'edit-judgment':['The forty-second rough cut','Track three different problems. Use the time display to make each note specific.',study('p10-rough-edit',[[4.4,'What jumps in the reader’s hands?'],[12.3,'Does a field illustrate a line about a book?']])]
  };
  function imageChoice(rounds,closing) {
    return {type:'picture-choice',closing,rounds:rounds.map(([prompt,correct,wrong,explain,clue],i)=>{
      const options=[correct,{...wrong,clue}];if(i%2)options.reverse();return {prompt,options,answer:i%2?options.length-1:0,explain};
    })};
  }
  const still=(id,label,t=0)=>({media:{id,t},label});
  // The first look, worked example and printed question share the same evidence.
  T.draw.studyFrame = slug => {
    const plate=T.plate, grid=T.contact, wrap=(body,h=180)=>T.draw.svg(body,'0 0 320 '+h);
    const rect=(x,y,w,h,fill='#10212f',extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
    const label=(x,y,txt,size=12,anchor='start',color='white')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="bold" text-anchor="'+anchor+'" fill="'+color+'">'+txt+'</text>';
    const band=(y,txt)=>rect(0,y,320,27)+label(160,y+18,txt,12,'middle');
    const strip=(y,txt)=>rect(10,y,300,25,'#0d1e2c')+label(160,y+17,txt,13,'middle');
    const guide=rect(16,10,288,160,'none','stroke="#fff" stroke-dasharray="5 3" stroke-width="1.4"');
    const name=rect(22,117,140,43)+rect(22,117,4,43,'#ffc662')+label(34,136,'Maya Chen',16)+label(34,151,'School mural artist',10);
    const title=(words,y)=>label(160,y,words,23,'middle');
    const desk='p6-desk-base',book='p7-note-insert',face='p6-reader-look-up';
    switch(slug) {
      case 'bin-order':return grid([['still-hall-empty','A'],['p6-note-insert','B'],['exit','C'],[face,'D']],2);
      case 'bin-context':return grid([['p10-lunch-soup','A   Soup'],['p10-neutral-face','2 seconds'],['p10-birthday-cake','B   Cake'],['p10-neutral-face','2 seconds']],2);
      case 'bin-race':return grid([['race-1','1'],['race-2','2'],['race-3','3']]);
      case 'bin-fade':return wrap([0,.5,1].map((fade,i)=>'<g transform="translate('+i*108+' 0)">'+plate('p10-neutral-face',0,0,104,58.5)+rect(0,0,104,58.5,'black','opacity="'+fade+'"')+rect(0,58.5,104,21)+label(52,73,(i+6)+' s    '+(100-fade*100)+'%',11,'middle')+'</g>').join(''),80);
      case 'bin-crease':return wrap(band(0,'“The crease was our first clue.”')+'<svg y="30" width="320" height="230" viewBox="0 0 320 230">'+grid([['still-hall-empty','A   School hall'],['race-4','B   Fold'],['studio-4','C   Wide'],['studio-3','D   Shelves']],2)+'</svg>',261);
      case 'bin-water':return wrap(rect(0,0,320,229)+
        ['Studio crew','Ari Moss','Sam Diaz','J. Lin','C. Gomez'].map((t,i)=>label(78,16+i*16,t,i?10:12,'middle')).join('')+
        '<path d="M216 15H269V49Q258 69 243 74Q225 66 216 49Z" fill="#28618c" stroke="#aacce7" stroke-width="2"/>'+label(243,47,'HS',21,'middle')+
        plate('details-1',0,117,158,89)+plate('key-1',162,117,158,89)+rect(171,168,140,25)+label(241,185,'Welcome, everyone!',12,'middle')+
        [0,1,2,3].map(i=>label(i%2?241:79,i<2?104:222,'ABCD'[i],12,'middle')).join(''),229);
      case 'bin-chorus':return grid([['details-2','A'],['details-3','B'],['music-1','C'],['details-4','D']],2);
      case 'bin-jump':return grid([['jump-before','3.9 s'],['jump-after','4.0 s']]);
      case 'bin-key':return grid([['key-1','0 s'],['key-2','1 s'],['key-3','2 s']]);
      case 'bin-lean':return wrap(['key-1','key-2','key-4'].map((id,i)=>'<g transform="translate('+i*108+' 0)">'+plate(id,0,0,104,58.5)+rect(22,32,60,13)+label(52,41.5,'Jo Rivera',9,'middle')+rect(0,58.5,104,21)+label(52,73,[0,2,3][i]+' s',11,'middle')+'</g>').join(''),80);
      case 'bin-spelling':return wrap(plate('key-1',0,26,320,180)+band(0,'Approved spelling     Jo Rivera')+rect(12,132,132,32)+label(23,154,'Jo Rivrea',18));
      case 'title-open':return wrap(plate('mural-3')+rect(0,0,320,180,'#10212f','opacity=".68"')+label(160,88,'Art Club Voices',30,'middle')+label(160,114,'A school interview',15,'middle','#ffdc8c'));
      case 'title-close':return wrap(rect(0,0,320,180)+rect(44,32,232,3,'#ffc662')+['Camera','Sound','Edit'].map((role,i)=>label(136,69+i*32,role,15,'end','#ffdc8c')+label(155,69+i*32,['Jules Park','T. Reyes','Noor Ali'][i],17)).join(''));
      case 'walk-crowded':
      case 'walk-clear':return wrap(plate('walk-4')+rect(111,17,192,146,'#10212f','opacity=".93"')+(slug==='walk-clear'?
        label(130,50,'Photo walk',22)+label(130,83,'Friday at 3:15',18)+label(130,108,'Room 12',18)+label(130,140,'Bring a camera.',15,'start','#ffc662'):
        ['Last year our club','met after school. We','went on a photo walk','and took pictures.','Everyone enjoyed','the trip.'].map((t,i)=>label(128,44+i*20,t,14)).join('')));
      case 'shot-order-and-meaning':return grid([['arrival','A   Enter'],[book,'Open book'],[face,'Look up'],[face,'B   Look up'],['arrival','Enter'],[book,'Open book']],3);
      case 'montage-and-context':return grid([['montage-1','1'],['montage-2','2']]);
      case 'j-cuts':
      case 'l-cuts': {
        const j=slug==='j-cuts',pic=j?4:3,audio=j?3:5,px=20+pic*40,ax=20+audio*40;
        return wrap(rect(0,0,320,180)+
          plate(j?'still-hall-empty':'p6-conversation-1',20,31,40*pic,65)+
          plate(j?face:'p6-conversation-3',px,31,280-40*pic,65)+
          Array.from({length:8},(_,i)=>label(20+40*i,20,i+' s',10,'middle')).join('')+
          rect(20,96,px-20,26,'#315d97')+rect(px,96,300-px,26,'#98502e')+
          label((20+px)/2,113,j?'Hall':'Speaker',12,'middle')+label((px+300)/2,113,j?'Reader':'Listener',12,'middle')+
          rect(20,126,ax-20,32,'#226650')+rect(ax,126,300-ax,32,'#643f75')+
          label((20+ax)/2,146,j?'Hall sound':'Speaker’s voice',12,'middle')+label((ax+300)/2,146,j?'Reader’s voice':'Room',12,'middle')+
          '<path d="M'+px+' 27V124H'+ax+'V163" fill="none" stroke="#ffdf85" stroke-width="3"/>');
      }
      case 'cuts-dissolves-and-effects':return grid([[desk,'Before'],['blend','During'],['p6-desk-book-open','After']]);
      case 'shot-length-and-new-information':return grid([['hand','0 s   Reach'],[book,'2 s   Lift'],['p3-note-pov','3 s   Message'],['p3-note-pov','7 s   Same view']],2);
      case 'pace-and-rhythm':return grid([['still-room-sit','A   4 s'],[book,'4 s'],[face,'4 s'],['still-room-sit','B   1 s'],[book,'1 s'],[face,'1 s']],3);
      case 'performance-a-b-editing':return grid([['music-1','A    First phrase'],['music-3','B    First phrase'],['music-2','A    Second phrase'],['music-4','B    Second phrase']],2);
      case 'openings-and-endings':return grid([['empty','A   Empty room · 8 s'],[book,'B   A note falls']]);
      case 'performance-story-and-conceptual-balance':return grid([['music-1','1'],['montage-3','2'],['montage-4','3']]);
      case 'edit-judgment':return grid([['jump-before','Before 4 s'],['jump-after','At 4 s'],['wipe','8 s    Mid-line wipe'],['p10-soccer-pass','12 s    “In the book”']],2);
      case 'add-and-edit-titles':return wrap(plate('mural-1')+band(0,'Approved spelling    Maya Chen')+rect(18,126,128,32)+label(28,148,'Maya Chne',17));
      case 'position-and-resize-graphics':return wrap(plate('mural-3')+rect(218,120,140,32)+label(226,142,'COURSE NEWS',15)+guide);
      case 'stack-text-and-track-order':return wrap(plate('mural-1',0,0,320,92)+rect(16,52,118,28,'#2353ba')+
        [['V3','Opaque blue box','#2353ba'],['V2','Maya Chen','#643f75'],['V1','Interview','#226650']].map(([n,l,c],i)=>rect(0,94+i*29,320,27,c)+label(12,112+i*29,n)+label(56,112+i*29,l)).join(''));
      case 'opening-titles-lower-thirds-and-credits':return wrap(plate('mural-1')+name);
      case 'title-timing':return wrap(plate('mural-3')+rect(0,0,320,180,'#10171b','opacity=".68"')+title('Our mural opens',74)+title('this Friday afternoon',103)+band(153,'On at 0.0 s    ·    Off at 0.5 s'));
      case 'text-size-and-readability':return wrap([0,1].map(i=>'<g transform="translate('+i*162+' 0)">'+rect(0,0,158,111,'#172630','rx="8"')+plate('mural-3',5,5,148,80)+rect(5,32,148,27)+label(79,50,'Film Club Tonight',i?15:6,'middle')+label(79,102,i?'Phone B':'Phone A',11,'middle')+'</g>').join(''),111);
      case 'text-contrast':return wrap([0,1].map(i=>'<svg x="0" y="'+i*98+'" width="320" height="94" viewBox="594 156 492 145">'+plate('window-wall',0,0,1680,560)+rect(594,156,492,145,'#486070','opacity=".15"')+(i?rect(685,180,310,94):'')+label(840,242,'Art Club',45,'middle')+'</svg>').join(''),192);
      case 'text-placement':return wrap(plate('mural-2')+guide+rect(98,70,136,30)+label(166,90,'MAYA CHEN',16,'middle'));
      case 'information-on-screen':return wrap(band(0,'Voice    “Bring a camera and meet after school.”')+
        [0,1].map(i=>'<g transform="translate(0 '+(31+i*87)+')">'+plate('walk-4',0,0,320,83)+rect(102,5,212,73,'#10212f','opacity=".93"')+
        label(113,22,i?'B   Photo walk':'A   Last year at our club',13)+
        (i ? label(113,44,'Friday at 3:15',16)+label(113,64,'Room 12',15) : label(113,39,'Last year our club took a walk',11)+label(113,54,'after school. We had a great time',11)+label(113,69,'taking pictures with friends.',11))+'</g>').join(''),201);
      case 'caption-accuracy-and-timing':return wrap(plate('hand')+band(0,'0 s    “I reach for the book on the table.”')+strip(137,'1 s    I reach for the boot on the table.'));
      case 'graphics-judgment':return wrap(plate('mural-2')+band(0,'Approved    Maya Chen · Mural artist')+label(162,91,'MAYA CHNE',19,'middle','#f4ddc6')+band(153,'Name visible for 0.5 s'));
      case 'accessibility-and-audience-access':return wrap([0,1].map(i=>'<g transform="translate(0 '+i*146+')">'+plate('mural-1',0,0,320,142)+rect(5,6,96,21)+label(12,21,(i?'B':'A')+'   Sound off',11)+(i?strip(110,'I help other students find a book.'):'')+'</g>').join(''),288);
      default:throw new Error('No study frame for '+slug);
    }
  };

  function graphicSample(bg,back,shadow,words) {
    const svg='<svg viewBox="0 0 320 180"><svg width="320" height="180" viewBox="592 140 496 279">'+T.plate('window-wall',0,0,1680,560)+'<rect width="1680" height="560" fill="#486070" opacity=".15"/></svg>'+
      (back?'<rect x="27" y="63" width="266" height="56" rx="4" fill="#203141"/>':'')+
      '<text x="160" y="98" text-anchor="middle" font-family="Arial" font-weight="700" font-size="24" stroke="'+(shadow?'#242424':'none')+'" stroke-width="3" paint-order="stroke" fill="white">'+words+'</text></svg>';
    return {svg,alt:words+' in white '+(back?'on a dark backing':shadow?'with a dark outline':'on a pale background')};
  }
  function practiceOptions(slug,d) {
    if(slug==='b-roll-relevance') return imageChoice([
      ['“We practise passing before kickoff.” Which image illustrates the line?',still('p10-rough-edit','Playing field',13),still('scene-shelf','Shelf'),'The field locates the practice.','Look for evidence of the sport.'],
      ['“The loose crease shows me which page to open.” What should viewers see?',still(B,'Book opening',3),still(W,'Whole room',4),'The book detail shows the object named by the speaker.','Can you inspect a page from this distance?'],
      ['“I was surprised when I read it.” Which shot adds evidence of the feeling?',still(F,'Reader’s expression',lookUp+.4),still('p8-note-hall','Hallway',3),'The reaction shows how the news landed.','Which image contains a face?']
    ],'Listen to the exact phrase before choosing a cover shot.');
    if(slug==='text-contrast')return imageChoice([
      ['Which title stays readable over a pale highlight?',graphicSample('#cddae4',true,false,'Art Club'),graphicSample('#cddae4',false,false,'Art Club'),'The dark backing separates every letter.','Compare the white edges against the highlight.'],
      ['The shot must stay unboxed. Which treatment separates the letter edges?',graphicSample('#dedac6',false,true,'Friday at 3'),graphicSample('#dedac6',false,false,'Friday at 3'),'The dark stroke separates the edges from the bright shape.','Inspect the letters where the bright shape crosses.'],
      ['Choose the more reliable title for a background that changes from dark to bright.',graphicSample('#65745e',true,false,'Room 103'),graphicSample('#65745e',false,false,'Room 103'),'The backing stays behind the whole line.','Notice where the light shape meets the words.']
    ],'Test the title across the changing shot.');
    if(slug==='shot-order-and-meaning'||slug==='pace-and-rhythm')return orderBlock(slug==='pace-and-rhythm');
    if(slug==='text-placement')return {type:'text-overlay',judged:true};
    if(slug==='caption-accuracy-and-timing')return {type:'caption-editor'};
    return editorExercise(slug);
  }
  // Row: [question, right, wrong, explanation, extra wrong answers [[text, clue], …], clue for the first wrong answer].
  // The page shuffles options (seeded), so the order here does not matter.
  function question(row,reverse,visual) {
    const [q,yes,no,explain,extras=[],noClue]=row;
    const wrong=[{text:no,clue:noClue||explain},...extras.map(([text,clue])=>({text,clue}))];
    const choices=[yes,...wrong];if(reverse)choices.reverse();
    return {...visual,q,options:choices,answer:reverse?choices.length-1:0,explain};
  }
  
  T.postTopic = d => {
    const slug=d.slug,found=T.findTopic(slug),topic=found.topic,reviewTopic=topic.bigIdea.startsWith('Review:');
    const glossary=window.TEXTBOOK_GLOSSARY;
    const vocab=glossary.filter(g=>g.introducedIn===slug).map(g=>g.id);
    const marked=[...new Set(d.remember.flatMap(s=>[...s.matchAll(/\[\[[^|\]]+\|([^\]]+)\]\]/g)].map(m=>m[1])))];
    const review=marked.filter(id=>!vocab.includes(id));
    const main=d.hook,reverse=Number(topic.id.split('.')[1])%2===0,hook=question(main,reverse,d.visual);
    // Think first stays out of Check yourself once a topic has three questions of its own.
    // The first question carries the lesson visual so Check yourself keeps a picture question (Foundation T7).
    const own=d.questions.map((q,i)=>question(q,(i+Number(reverse))%2===0,i===0?(d.checkVisual||d.visual):undefined));
    const check=d.questions.length>=3?own:[question(main,!reverse,d.visual),...own];
    const labelled=vocab.filter(id=>!marked.includes(id));
    const supplemental={
      'hold-duration':'Check the [[hold duration|hold-duration]] from the first visible title frame to its last.',
      'stacking-order':'At each playhead position, inspect the [[stacking order|stacking-order]] from the top visible track down.'
    };
    const extra=labelled.map(id=>supplemental[id]).filter(Boolean).join(' ');
    const evidence=d.visual.pair
      ? {type:'figure-row',items:d.visual.pair,caption:main[3]}
      : {type:'figure',...d.visual,caption:main[3]};
    // d.teach: the lesson's explanation as paragraphs. Older data falls back to the Remember lines.
    const teach=d.teach?d.teach.map((p,i)=>text(i===d.teach.length-1&&extra?p+' '+extra:p))
      :[text(d.remember.slice(0,2).join(' ')+' '+d.questions[0][3]+' '+extra)];
    const sections=[section(d.teachTitle||(reviewTopic?'Read the rough cut':'Read the evidence'),d.teachIntro||d.objectives[0],
      ...teach,evidence)];
    if(d.motionStudy) sections[0].blocks.push({type:d.motionStudy});
    if(slug==='shot-order-and-meaning')sections.push(section('Reorder the same three shots','Make any order, then play it and name the feeling you get.',
      text('Choose a shot to move to the front. Repeat until you have the order you want.'),{type:'post-free-order'}));
    if(slug==='information-on-screen')sections.push(section('Cut the competing paragraph','The narrator invites students on a photo walk. Compare what the two graphics ask viewers to read.',
      text('Decide which graphic contributes information a listener can act on.'),{type:'compare',labels:['Crowded','Edited'],items:[
      {svg:T.draw.studyFrame('walk-crowded'),alt:'A paragraph about last year’s club and walk.'},
      {svg:T.draw.studyFrame('walk-clear'),alt:'Photo walk meeting time, location and equipment.'}],
      captions:['The paragraph competes with the invitation.','The time and location give the viewer a next step.']}));
    if(slug==='opening-titles-lower-thirds-and-credits')sections[0].blocks.push({type:'figure-row',items:[
      {svg:T.draw.studyFrame('title-open'),alt:'Opening title introduces Art Club Voices.',caption:'Introduce the story.'},
      {...d.visual,caption:'Identify the speaker.'},
      {svg:T.draw.studyFrame('title-close'),alt:'Credits list the crew and roles.',caption:'Acknowledge contributors.'}]});
    if(slug==='kuleshov-effect')sections.push(section('Change the middle shot','Keep the first and last face exactly the same.',
      {type:'figure-row',items:[
        {media:'p10-lunch-soup',caption:'Soup'},
        {media:'p10-birthday-cake',caption:'Birthday cake'},
        {media:'p10-marked-paper',caption:'Marked test paper'}]},
      text('Choose an object and predict a feeling before playback. Which part of your interpretation comes from the object?'),{type:'sequence-swap'},
      {type:'callout',kind:'history',html:'The demonstration takes its name from Soviet filmmaker Lev Kuleshov. Compare it with the original montage study in the next lesson.',link:{label:'Montage and Context',href:'../montage-and-context/index.html'}}));
    if(slug==='j-cuts'||slug==='l-cuts')sections.push(section('Compare the sound edits','Listen at normal speed to hear which carries the voice across the picture change.',
      text(slug==='j-cuts'?'Predict which version lets you hear the reader while the hall is still on screen.':'Predict which version lets you hear the speaker while the next shot is on screen.'),{type:'post-split-listen',j:slug==='j-cuts'}));
    if(notesWatch[slug]){const [label,intro,block]=notesWatch[slug];sections.push(section(label,intro,text(d.questions[1][3]),block));}
    if(slug==='shot-order-and-meaning'||slug==='openings-and-endings'||slug==='pace-and-rhythm'||slug==='performance-a-b-editing'){
      let prompt,versions;
      if (slug === 'pace-and-rhythm') {
        prompt = 'Which version feels urgent?';
        versions = [
          version('Long holds', [seg(W, 3, 7), seg(B, bookStart, bookStart + 4), seg(F, .2, 4.2)], 'Each image stays for four seconds.'),
          version('Quick cuts', [seg(W, 3, 4), seg(B, bookStart, bookStart + 1), seg(F, lookUp - .5, lookUp + .5)], 'The same order gives you only one second per image.')
        ];
      }
      else if(slug==='performance-a-b-editing'){prompt='Each angle holds one photo per phrase. Which angle reveals the gesture in the second phrase?';versions=[version('Take A',[seg(takeA,0,6)],'The face is clear in the first phrase. The late gesture is blocked.'),version('Take B',[seg(takeB,0,6)],'The early face is blocked. The later gesture is clear.')];}
      else {
        prompt = slug === 'shot-order-and-meaning'
          ? 'Which version shows the reader’s reaction after the book?'
          : 'Which opening immediately gives the viewer an object to wonder about?';
        const room = seg(W, 0, 3);
        const detail = seg(B, bookStart, bookStart + 3.5);
        const reaction = seg(F, lookUp - 1, lookUp + 1);
        versions = [
          version('Room first', [room, detail, reaction], 'We locate the room and then connect the book to the face.'),
          version('Detail first', [detail, reaction, room], 'The detail raises a question before we know where the reader is.')
        ];
      }
      sections.push(section('Play both versions','Make a prediction and then compare the two cuts.',text(d.remember[2]),compare(prompt,versions)));
      if(slug==='openings-and-endings')sections.push(section('Compare the last image','The ending can leave us with the place or the person.',
        text('Decide which final image lets the audience consider the reader’s response.'),compare('Which ending leaves the reaction with the viewer?',[
          version('End on the reader', [seg(B, bookStart, bookStart + 2), seg(F, lookUp - 1, lookUp + 1)], 'The expression is our last image.'),
          version('End on the room', [seg(F, lookUp - 1, lookUp + 1), seg(W, roomExit + .5, roomExit + 2.5)], 'The empty location pulls our attention away from the face.')
        ])));
    }
    if(slug==='shot-length-and-new-information')sections.push(section('Find the end of the action','Trim a walk until the viewer has seen the person leave.',
      text('Compare a shot cut mid-crossing with a complete crossing. Then shorten the empty hold.'),
      {type:'trim-explore',media:'p8-note-hall',states:[{title:'Whole crossing',text:'The viewer sees the arrival and departure.'},{title:'Late entrance',text:'The crossing has already started.'},{title:'Missing departure',text:'The walker still has somewhere to go.'},{title:'Only the middle',text:'Both ends of the crossing are missing.'}],
        presets:[{label:'Complete crossing',in:-.4,out:.4},{label:'Cut it short',in:-.4,out:-1},{label:'Long empty hold',in:-.4,out:1.8}],checks:['Arrival visible','Departure visible'],tasks:['Keep the start of the crossing','Keep the end','Play the complete change'],completion:'The full action reads. Keep only as much empty hallway as the mood requires.'}));
    if(slug==='add-and-edit-titles')sections.push(section('Choose a typeface','Compare the shape and size of the letters over an interview.',
      text('Use the Typeface menu and letter-size buttons. Check how a name reads in the small-screen preview before adding your own title.'),{type:'text-overlay',focus:'size'}));
    if(slug==='title-timing')sections.push(section('Read against the clock','Test how long six words need on screen.',text('Set the slider. Read the words comfortably and try a second pass before they disappear.'),{type:'post-title-duration'}));
    if(['text-size-and-readability','text-contrast','text-placement'].includes(slug)){
      const focus=slug==='text-contrast'?'contrast':slug==='text-placement'?'placement':'size';
      sections.push(section('Try it on the interview','Change one setting and inspect the result on the actual frame.',text(d.remember[2]),{type:'text-overlay',focus}));
    }
    if(slug==='caption-accuracy-and-timing')sections[0].blocks.push({type:'callout',kind:'consider',html:'Watch once with the sound off. Which story information needs a caption beyond the spoken words?',link:{label:'Accessibility and Audience Access',href:'../accessibility-and-audience-access/index.html'}});
    if(slug==='graphics-judgment')sections.push(section('Check the graphic in playback','Check the spelling against the approved source before judging the appearance.',
      {type:'steps',items:['Compare every letter of the approved name.','Read the entire title at the smallest delivery size.','Check that the full text stays inside the guide.','Time the hold with an unfamiliar reader.','Watch the face while the title is visible.']}));
    const practice=practiceOptions(slug,d),quiz={type:'quiz',label:'Director’s decisions',items:(d.briefs||d.questions).map((r,i)=>question(r,i%2===1))};
    const blocks=practice?[practice]:[quiz];
    if(slug==='text-placement'||slug==='pace-and-rhythm')blocks.push(text(slug==='text-placement'?'Now check a placement problem that develops later in a moving shot.':'Use the timing pattern from your edit to judge these new sequences.'),quiz);
    if(slug==='edit-judgment')blocks.unshift(quiz,text('Apply those decisions to this six-second timeline. The waiting book clip is parked at the end.'));
    if(slug==='graphics-judgment')blocks.push(text('Use the backing and size controls to make the contrast repair. Keep the whole name clear of the face.'),{type:'text-overlay',requireBacking:true,focus:'contrast'});
    sections.push(section(d.practiceTitle||'Make the edit',d.practiceIntro||d.objectives[1],...blocks));
    const id=Number(topic.id.split('.')[1]),part=found.part.number;
    const minutes=part===10?(id===7?10:[10,14].includes(id)?15:12):([10,11].includes(id)?15:[4,8].includes(id)?12:10);
    T.topic({slug,minutes,bigIdea:topic.bigIdea,hook:{...d.visual,question:hook.q,options:hook.options.map(o=>typeof o==='string'?o:o.text),answer:hook.answer,reveal:main[3]},
      notes:d.notes,
      vocab,review,objectives:d.objectives,sections,check,remember:d.remember,realCameraTitle:'Try it in your own edit',realCamera:d.realCamera});
  };
})();
