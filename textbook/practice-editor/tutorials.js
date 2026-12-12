/* Each step names a live control and verifies a change in the editor. */
(() => {
  'use strict';
  const shot=(media,start,duration,from)=>({media,start,duration,in:from,linkAudio:true,track:'V1'});
  const two=()=>({video:1,audio:1,clips:[shot('p8-note-hall',0,4,1),shot('p8-note-medium',4,4,3)]});
  const single=()=>({video:1,audio:1,clips:[shot('p8-note-medium',0,6,3)]});
  const items=[
    {id:'import',icon:'pool',name:'Import Media',detail:'Bring a new take into the Media Pool and preview it.',count:6,
      success:'Your clip is in the Media Pool and open in Source. Importing leaves the timeline alone.'},
    {id:'range',icon:'film',name:'Mark In and Out',detail:'Choose part of a take, then edit just those frames onto V1.',count:6,
      success:'Only the marked range went into the timeline. The original recording stays intact.'},
    {id:'insert',icon:'edit',name:'Insert or Overwrite',detail:'Try both edits at the same cut and compare the results.',count:5,timeline:two,
      success:'Insert pushed the next shot later. Overwrite replaced its frames and kept the sequence the same length.'},
    {id:'blade-cut',icon:'edit',name:'Blade and ripple delete',detail:'Cut a shot, switch tools and take out the extra piece.',count:6,timeline:two,
      success:'Ripple Delete removed the piece and closed the gap in both picture and sound.'},
    {id:'trim',icon:'edit',name:'Ripple trim',detail:'Shorten the first shot without leaving black between shots.',count:3,timeline:two,
      success:'The second shot moved up to the new cut. The linked audio moved with it.'},
    {id:'title',icon:'effects',name:'Add a title',detail:'Place text over a shot and change the words in the Inspector.',count:5,timeline:single,
      success:'Your text is on V2. The footage on V1 is still underneath.'},
    {id:'mix',icon:'mixer',name:'Mix a track',detail:'Play the edit, adjust the A1 fader and restore its level.',count:5,
      timeline:()=>({video:1,audio:1,clips:[shot('p8-note-medium',0,5,15)]}),
      success:'The fader changes the entire track. The clip’s own volume setting stays the same.'},
    {id:'dissolve',icon:'effects',name:'Add a dissolve',detail:'Choose a video transition and drag it onto a cut.',count:3,timeline:two,
      success:'Cross Dissolve blends the outgoing and incoming shots at the cut.'}
  ];
  function create(ctx,e,item){
    const {el,button,coach}=ctx, u=e.ui;
    const root=e.root, $=s=>root.querySelector(s), page=s=>document.querySelector(s);
    const pool=id=>()=>$('[data-media="'+id+'"]');
    const step=(label,text,find,ok,extra={})=>({label,text,find,ok,...extra});
    const tool=(key,name,description,shortcut)=>step(name,description,()=>u.tools[key],()=>e.tool===key,{keys:[shortcut]});
    const v=()=>e.api().clips('V1'), a=()=>e.api().clips('A1');
    const c=i=>$('.nle-lane.v .nle-clip[data-id="'+v()[i]?.id+'"]');
    const clipButton=title=>()=>$('.nle-edit-tools [title^="'+title+'"]');
    const source=key=>()=>$('[data-source="'+key+'"]');
    const src=()=>e.source.getState();
    const loaded=id=>()=>opened===id && src().mediaId===id && src().ready;
    const effects=step('Open Effects','Click Effects above the Media Pool.',()=>$('[data-panel="effects"]'),()=>e.panel==='effects');
    const select=tool('select','Return to Selection','Click the pointer or press A to stop cutting.','a');
    const openMenu=(name,label)=>step('Open '+name,label,()=>page('[data-menu="'+name+'"]'),()=>ctx.menu===name);
    const atCut=()=>c(1);
    const onTimeline=()=>e.source.activate('timeline');
    let opened=null, imported=false, index=0, alive=false, solved=false, waiting=false, timer=0;
    let cue,ring,destination,frame,tipTimer,listeners;
    const aria=el('span',{className:'pe-instruction',role:'status','aria-live':'polite'});
    const count=el('span',{className:'pe-progress'});
    const steps={
      import:[
        openMenu('File','Click File at the top left to find the import commands.'),
        step('Find Import','Choose Import in the File menu to see the types of files you can bring in.',()=>page('[data-item="Import"]'),()=>ctx.menu==='import'),
        step('Choose Media','Click Media… to open the Source folder for The Note.',()=>page('[data-item="Media…"]'),()=>e.importLibrary.isOpen()),
        step('Pick a take','Select Hall · reverse walk. The preview lets you check the file before you add it.',()=>page('[data-sample="hall-reverse"]'),
          ()=>page('[data-sample="hall-reverse"]')?.getAttribute('aria-selected')==='true'||imported),
        step('Add the clip','Click Open to add the selected take to the Media Pool.',()=>page('[data-import-open]'),()=>imported && !!e.mediaById('hall-reverse')),
        step('Check the import','Double-click Hall · reverse walk in the Media Pool to load the Source Viewer.',pool('hall-reverse'),loaded('hall-reverse'),{double:true})
      ],
      range:[
        step('Open a source','Double-click Hall · wide in the Media Pool. This loads the original take.',pool('p8-note-hall'),loaded('p8-note-hall'),{double:true}),
        step('Choose the first frame','Click near the first quarter of the Source scrub bar to choose where to start.',source('scrub'),()=>src().position>=.75 && src().position<=3.25,{part:[.14,.42]}),
        step('Mark In','Click Mark In under Source or press I. The range will begin on this frame.',source('in'),()=>src().inPoint!==null,{keys:['i']}),
        step('Find the last frame','Click near the last quarter of the same scrub bar. Watch the Source timecode advance.',source('scrub'),()=>src().position>=4 && src().position<7,{part:[.61,.93]}),
        step('Mark Out','Click Mark Out or press O. The shaded range includes this last frame.',source('out'),()=>src().outPoint>src().inPoint,{keys:['o']}),
        step('Insert the range','Click Insert above the timeline. Look for the new picture on V1 and sound on A1.',clipButton('Insert clip'),()=>v().length===1&&a().length===1&&v()[0].duration===src().rangeDuration,{keys:['f9']})
      ],
      insert:[
        step('Choose the new shot','Double-click Hall · medium. The playhead is parked between two shots.',pool('hall-medium'),loaded('hall-medium'),{double:true}),
        step('Insert','Click Insert. Watch the second shot move right to make room for four seconds of new footage.',clipButton('Insert clip'),()=>v().length===3&&v()[1].media==='hall-medium'&&e.duration()===12,{keys:['f9']}),
        step('Undo the insert','Click Undo to restore the two original shots.',()=>u.undoBtn,()=>v().length===2 && v()[1].media==='p8-note-medium',{keys:['ctrl+z']}),
        step('Return to the cut','Click the middle of the timeline scrub bar. Aim for the cut at 01:00:04:00.',()=>u.scrub,()=>Math.abs(e.playhead-4)<=.25,{part:[.475,.525],after:()=>e.setPlayhead(4)}),
        step('Overwrite','Click Overwrite. Check which shot disappears and where the sequence ends.',clipButton('Overwrite clip'),()=>v().length===2&&v()[1].media==='hall-medium'&&e.duration()===8,{keys:['f10']})
      ],
      'blade-cut':[
        tool('blade','Choose Blade','Click the razor blade above the timeline or press B.','b'),
        step('Make one cut','Click inside the first blue clip on V1. The linked audio should split, too.',()=>c(0),()=>v().length===3&&a().length===3,{part:[.28,.72]}),
        select,
        step('Select the extra piece','Click the second blue piece on V1. Both halves of the linked pair should be outlined.',()=>c(1),()=>e.sel.has(v()[1]?.id)&&e.sel.has(a()[1]?.id)),
        openMenu('Edit','Open the Edit menu to find the two ways to remove a clip.'),
        step('Close the space','Choose Ripple Delete so the next shot slides left instead of leaving a gap.',()=>page('[data-item="Ripple Delete"]'),
          ()=>v().length===2 && a().length===2 && e.duration()<8 && !e.api().gaps('V1').length,{keys:['delete','shift+backspace']})
      ],
      trim:[
        tool('trim','Choose Trim Edit','Click Trim Edit or press T. Watch the second shot as you shorten the first one.','t'),
        step('Shorten the first shot','Drag the right edge of Hall · wide to the left, then let go. The shots should still touch.',()=>c(0)?.querySelector('.nle-trim-r'),
          ()=>v()[0].duration<4 && v()[1].start===v()[0].end && a()[1].start===v()[1].start,{drag:true}),
        select
      ],
      title:[
        effects,
        step('Find the titles','Click Titles under Toolbox to see the text templates.',()=>$('[data-category="titles"]'),()=>e.libCat==='titles'),
        step('Add a title','Double-click Text. A new title clip goes above the picture on V2.',()=>$('[aria-label="Apply Text"]'),()=>!!e.api().clips('V2').find(x=>x.title==='text'),{double:true,after:()=>e.setPlayhead(1)}),
        step('Open the Inspector','Click Inspector in the upper right to edit the selected title.',()=>u.inspBtn,()=>e.inspectorOpen),
        step('Write the title','Replace the sample text with The Note. Watch the words change over the picture.',()=>$('.nle-insp textarea, .nle-insp .nle-field.col input'),()=>e.api().clips('V2')[0]?.text?.trim().toLowerCase()==='the note',{textInput:true})
      ],
      mix:[
        step('Open Mixer','Click Mixer at the upper right. Find the strip labeled A1.',()=>$('[data-panel="mixer"]'),()=>e.mixer.isOpen()),
        step('Listen to the track','Press Play in the Timeline Viewer. Watch the level meters beside A1 and Bus 1.',()=>u.playBtn,()=>e.playing,{keys:[' ']}),
        step('Lower the track','Drag the A1 fader down until it reads below −6 dB. Compare the sound and meters.',()=>$('.rv-channel:not([data-id="master"]) .rv-fader'),()=>e.mixer.getGain(e.aTracks()[0].id)<.5,{drag:true}),
        step('Reset to unity','Click the dB readout under A1 to bring its fader back to 0 dB.',()=>$('.rv-channel:not([data-id="master"]) .rv-gain'),()=>e.mixer.getGain(e.aTracks()[0].id)===1),
        step('Stop playback','Click Stop or press K to finish listening.',()=>$('.nle-viewer button[title^="Stop"]'),()=>!e.playing,{keys:['k']})
      ],
      dissolve:[
        effects,
        step('Video Transitions','Choose Video Transitions in the Toolbox.',()=>$('[data-category="vtrans"]'),()=>e.libCat==='vtrans'),
        step('Blend two shots','Drag Cross Dissolve onto the cut between the two blue clips on V1.',()=>$('[aria-label="Apply Cross Dissolve"]'),
          ()=>v()[1]?.transitionIn==='dissolve' || v()[0]?.transitionOut==='dissolve',{drag:true,to:atCut})
      ]
    }[item.id];
    if(item.timeline)onTimeline();
    if(item.id==='insert'||item.id==='dissolve')e.setPlayhead(4);
    if(item.id==='mix'){e.loop=true;u.loopBtn.classList.add('on');u.loopBtn.setAttribute('aria-pressed','true');}
    if(item.id==='dissolve'){e.libCat='titles';e.renderLib();}
    const current=()=>steps[index];
    const locate=()=>{
      const n=current()?.find();
      n?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      ring?.getAnimations().forEach(a=>a.cancel());
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        ring?.animate([{outlineOffset:'12px'},{outlineOffset:'1px'}],{duration:380,iterations:2});
    };
    function point(box,node,part,edge){
      if(!node?.getClientRects().length){box.hidden=true;return;}
      const r=node.getBoundingClientRect();
      let x=r.left, w=r.width;
      if(part){x+=w*part[0];w*=part[1]-part[0];}
      if(edge){x-=11;w=22;}
      if(w<15){x-=(15-w)/2;w=15;}
      box.hidden=false;
      Object.assign(box.style,{left:Math.max(3,x-2)+'px',top:Math.max(3,r.top-2)+'px',width:(w+4)+'px',height:(r.height+4)+'px'});
      box.classList.toggle('pe-below',r.top<115);
      box.classList.toggle('pe-above',r.bottom>innerHeight-60);
    }
    function outline(){
      if(!alive||solved)return;
      const s=current();
      point(ring,s.find(),s.part,false);point(destination,s.to?.(),null,true);
      frame=requestAnimationFrame(outline);
    }
    function render(){
      const s=current();
      coach.dataset.step=index+1;
      coach.dataset.lesson=item.id;
      coach.style.setProperty('--progress',100*(index+1)/steps.length+'%');
      count.textContent=(index+1)+' / '+steps.length;
      aria.replaceChildren(el('strong',{},s.label),el('span',{},s.text));
      cue.textContent=s.drag?'Drag':s.double?'Double-click':s.textInput?'Type':'Click';
      clearTimeout(tipTimer);ring.classList.remove('miss');
      locate();
    }
    function nudge(){
      if(!alive)return;
      locate(); ring.classList.add('miss');
      clearTimeout(tipTimer);tipTimer=setTimeout(()=>ring.classList.remove('miss'),1000);
    }
    function evaluate(){
      timer=0;
      if(!alive||solved||waiting)return;
      if(item.id==='import'&&index<5){
        if(imported){index=5;render();return;}
        else if(index>=3 && !e.importLibrary.isOpen()){index=0;render();return;}
        else if(index===4 && !steps[3].ok()){index=3;render();return;}
      }
      if(index && !ctx.menu && !e.importLibrary.isOpen() && !current().find() && !current().ok()){
        if(item.id==='import' && index<3){index=0;render();return;}
        if(item.id==='blade-cut' && index===5){index=4;render();return;}
      }
      const s=current();
      if(!s.ok())return;
      s.after?.();index++;
      if(index<steps.length){render();return;}
      solved=true;
      pause();ctx.finish('tutorial',item);
    }
    function queue(){
      if(!timer)timer=setTimeout(evaluate,0);
    }
    function guard(ev){
      if(!alive||solved)return;
      const s=current(), hit=s.find(), target=ev.target;
      // Closing the picker briefly returns focus to the Tutorial button.
      // Escape must still leave the lesson before the next animation frame.
      if(target.closest?.('.pe-picker'))return;
      if(ev.type==='keydown' && ev.key==='Escape'){
        ev.preventDefault(); ev.stopImmediatePropagation();
        if(e.importLibrary.isOpen())e.importLibrary.close();
        else if(ctx.menu)ctx.closeMenu();
        else ctx.leave();
        queue();return;
      }
      if(target.closest?.('.pe-modes,.pe-coach,.pe-lesson-toggle'))return;
      if(ev.type==='keydown'){
        if(ev.key==='Tab'){queue();return;}
        const key=((ev.ctrlKey||ev.metaKey)?'ctrl+':'')+(ev.shiftKey?'shift+':'')+ev.key.toLowerCase();
        if((s.keys||[]).includes(key)){queue();return;}
        if(target===hit && (s.textInput || ['Enter',' ','ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(ev.key))){queue();return;}
        if(ev.key==='Enter' && hit){
          ev.preventDefault();ev.stopImmediatePropagation();
          if(s.double&&hit.dataset.media)e.previewSource(hit.dataset.media);
          else if(s.double)hit.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));
          else if(hit.matches('input,textarea'))hit.focus();
          else hit.click();
          queue();return;
        }
      }else if(hit && hit.contains(target) && ev.type!=='contextmenu' && ev.type!=='drop'){
        if(ev.type==='pointerdown')waiting=true;
        queue();return;
      }else if(ev.type==='click'&&ev.detail>0&&target===root)return;
      ev.preventDefault();ev.stopImmediatePropagation();
      if(ev.type==='pointerdown'||ev.type==='keydown')nudge();
    }
    function pause(){
      alive=false;waiting=false;
      listeners?.abort();cancelAnimationFrame(frame);clearTimeout(timer);timer=0;
      clearTimeout(tipTimer);ring?.remove();destination?.remove();
      e.source.stop();e.stop();ctx.closeMenu();e.importLibrary.close();
      if(!solved && item.id==='import'&&index<5)index=0;
      if(!solved && item.id==='blade-cut'&&index===5)index=4;
    }
    function resume(){
      if(solved){ctx.finish('tutorial',item);return;}
      if(alive)return;
      alive=true;listeners=new AbortController();
      const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{signal:listeners.signal,capture});
      coach.className='pe-coach pe-tutorial';
      coach.replaceChildren(button('Tutorials',()=>ctx.chooser('tutorial'),'index'),count,aria,
        button('Show me',locate,'hint',{'data-action':'locate'}),
        button('Restart',()=>ctx.enter('tutorial',item),'reset',{'data-action':'restart'}));
      cue=el('span');ring=el('div',{className:'pe-ring','aria-hidden':'true'},cue);
      destination=el('div',{className:'pe-ring pe-drop','aria-hidden':'true',hidden:true},el('span',{},'Drop'));
      document.body.append(ring,destination);
      for(const type of ['click','pointerdown','keydown','contextmenu','dblclick','drop'])on(window,type,guard,true);
      for(const type of ['pointerup','pointercancel','blur'])on(window,type,()=>{waiting=false;queue();},true);
      for(const type of ['input','change','click','keyup'])on(document,type,queue,true);
      on(root,'sourcechange',ev=>{if(ev.detail.reason==='open')opened=ev.detail.mediaId;queue();});
      on(root,'media:import',ev=>{if(ev.detail.ids.includes('hall-reverse'))imported=true;queue();});
      for(const type of ['media:open','media:select','media:close','mix:change','mix:toggle'])on(root,type,queue);
      if(item.id==='mix'&&index>=2&&!e.playing)e.play(1);
      render();outline();
    }
    return {resume,pause,destroy:pause};
  }
  window.editTutorials={items,create};
})();
