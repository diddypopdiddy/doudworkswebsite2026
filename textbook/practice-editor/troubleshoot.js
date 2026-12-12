/* Faults live in the real edit. A replay demonstrates a symptom, never the fix. */
(() => {
  'use strict';
  const base = () => ({video:1,audio:1,clips:[
    {media:'p8-note-medium', track:'V1', in:15, start:0, duration:5, linkAudio:true}
  ]});
  const items = [
    { id:'locked', icon:'edit', name:'The clip won’t move', detail:'I drag the shot on V1, but it stays put.',
      hint:'Look at the controls next to the V1 track name. Which one protects a track from changes?',
      setup(e,v){v.locked=true;},
      check:(e,v,a)=>!v.locked && !a.locked && !e.posLock && e.tool==='select',
      success:'V1 was locked. Unlocking the track lets you move the clip again.' },
    { id:'blade', icon:'film', name:'Every click cuts the shot', detail:'I want to select a clip. Each time I click, I get another cut.',
      hint:'Check the active tool above the timeline. You need the pointer to select and move clips.',
      setup(e){e.setTool('blade');},
      check:(e,v)=>e.tool==='select' && !v.locked,
      success:'Selection mode is back. Press A whenever you need to put the Blade away.' },
    { id:'quiet', icon:'mixer', name:'The waveform is there', detail:'There’s sound recorded on A1, but playback is silent.',
      hint:'Open Mixer. Compare the A1 level with Bus 1. Bring the quiet channel up near 0 dB.',
      setup(e,v,a){e.mixer.loadState({[a.id]:0});},
      check:(e,v,a)=>e.mixer.getGain(a.id)>=.5 && soundWorks(e,a),
      success:'The A1 fader was all the way down. The track can now reach Bus 1. Play it back to listen.' },
    { id:'picture', icon:'film', name:'Sound, but no picture', detail:'The playhead crosses a video clip, yet the timeline viewer stays black.',
      hint:'Compare V1 and A1. Look for a screen icon on the video track itself.',
      setup(e,v){v.enabled=false;e.mixer.toggle(true);},
      check:(e,v)=>v.enabled && v.clips.some(c=>!c.disabled && c.tf.opacity>0),
      success:'V1 was disabled. Enabling its video output brings back the picture.' },
    { id:'unlinked', icon:'edit', name:'The audio gets left behind', detail:'The clips have link symbols, but moving the picture leaves the sound behind.',
      hint:'Find the chain on the timeline toolbar. The clips are linked, but are they being selected together?',
      setup(e){e.toggleLinkedSelection();},
      check:(e,v,a)=>e.linkedSel && e.tool==='select' && v.clips.some(c=>c.link && a.clips.some(d=>d.link===c.link && Math.abs((c.start-c.srcIn)-(d.start-d.srcIn))<e.EPS)),
      success:'Linked Selection is back on. Clicking one half now selects its linked partner.' },
    { id:'muted', icon:'mixer', name:'A quiet track', detail:'A1 has a healthy fader setting. It’s still silent when I play the timeline.',
      hint:'Check the letter buttons on A1. A red M takes the entire track out of the mix.',
      setup(e,v,a){a.muted=true;},
      check:(e,v,a)=>soundWorks(e,a),
      success:'A1 was muted. The M button in the track header and Mixer controls the same mute.' }
  ].map(item=>({...item,timeline:base}));
  function soundWorks(e,a) {
    return a.enabled && !a.muted && !e.masterMute && e.mixer.getGain('master')>.05 && e.mixer.getGain(a.id)>.05 &&
      (a.solo || !e.aTracks().some(t=>t.solo)) && a.clips.some(c=>!c.disabled && c.volume>.05 && !e.mediaById(c.mediaId)?.offline);
  }
  function create(ctx,e,item) {
    const {coach,button,el}=ctx;
    const video=e.vTracks()[0], audio=e.aTracks()[0];
    const ids=[video.clips[0].id,audio.clips[0].id];
    const [vId,aId]=[video.id,audio.id];
    let running=false, solved=false, first=true, cancel=null, timer=0, hint=false;
    e.source.activate('timeline');
    item.setup(e,video,audio);
    e.changed();e.undoStack=[];e.redoStack=[];e._syncHistory();
    const message=el('div',{className:'pe-message',role:'status'});
    const replay=button('Replay',()=>{ if(cancel)endReplay(); else ctx.enter('troubleshoot',item); },'play',{'data-action':'replay',title:'Restart the problem and watch the symptom again'});
    const clue=button('Hint',()=>{hint=!hint;describe();},'hint',{'data-action':'hint'});
    function describe(){
      const watching=!!cancel;
      message.replaceChildren(el('strong',{},watching?'Watch what happens':hint?'Hint':item.name),
        el('span',{},hint?item.hint:item.detail));
      replay.lastChild.textContent=watching?'Skip replay':'Replay';
      replay.title=watching?'Stop the example and try the fix':'Reset this challenge and replay the problem';
      clue.disabled=watching;clue.lastChild.textContent=hint?'Problem':'Hint';
      coach.dataset.stage=watching?'replay':'solve';
    }
    function endReplay(){
      const restore=cancel;cancel=null;restore?.();e.root.inert=false;
      if(!running)return;
      describe();e.root.focus({preventScroll:true});
    }
    function check(){
      if(!running || solved || cancel || e.dragging)return;
      const v=e.trackById(vId),a=e.trackById(aId);
      if(!v || !a || !ids.every(id=>e.clipById(id)))return;
      if(!item.check(e,v,a))return;
      solved=true;clearInterval(timer);ctx.finish('troubleshoot',item);
    }
    function pause(){
      running=false; clearInterval(timer); endReplay();
      e.stop(); e.source.stop();
    }
    function resume(){
      if(solved){ctx.finish('troubleshoot',item);return;}
      if(running)return;
      running=true;coach.className='pe-coach pe-problem';
      coach.replaceChildren(button('Problems',()=>ctx.chooser('troubleshoot'),'index'),message,replay,clue,
        button('Explore',ctx.leave,'explore',{'data-action':'exit'}));
      if(first){
        first=false;e.root.inert=true;
        const frame=requestAnimationFrame(()=>{
          if(!running || !cancel)return;
          e.zoomToFit();e.ui.tlScroll.scrollTop=e.ui.tlScroll.scrollLeft=0;
          cancel=window.replayProblem(e,item.id,()=>{cancel=null;endReplay();});
        });
        cancel=()=>cancelAnimationFrame(frame);
      }
      describe();
      timer=setInterval(check,100);
    }
    return {pause,resume,destroy:pause};
  }
  window.editProblems={items,create};
})();
