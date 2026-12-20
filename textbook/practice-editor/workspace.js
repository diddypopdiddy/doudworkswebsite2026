/* The standalone Edit page and in-book exercises share this workspace. */
(() => {
  'use strict';
  const { el } = Textbook;
  const time = t => PracticeEditor.timecode(t, 24);
  const paths = {
    pool:'M2 5h7l2 2h11v13H2z M4 3h7l2 2h7 M9 11l6 3-6 3z',
    effects:'M4 3h16v18H4z M11 5l-4 9h5l-1 5 6-9h-5l2-5',
    index:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
    mixer:'M5 3v10m0 4v4m7-18v4m0 4v10m7-18v8m0 4v6M3 13h4v4H3zM10 7h4v4h-4zM17 11h4v4h-4z',
    explore:'M5 2l14 12h-7l-4 7z', tutorial:'M3 5h18v13H3z M10 9l5 3-5 3z M8 21h8',
    troubleshoot:'M21 4l-5 5-2-2 5-5a7 7 0 0 0-9 9l-7 7a2.2 2.2 0 0 0 3 3l7-7a7 7 0 0 0 8-10z',
    save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    keys:'M2 5h20v14H2z M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
    film:'M3 4h18v16H3z M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4M7 12h10',
    edit:'M2 6h11v5H2z M15 6h7v5h-7z M2 14h6v4H2z M10 14h12v4H10z',
    back:'M14 5l-7 7 7 7', next:'M9 5l7 7-7 7', close:'M5 5l14 14M19 5L5 19',
    check:'M4 13l5 5L20 6', reset:'M3 4v6h6M4 9a9 9 0 1 1 0 7', play:'M6 4l13 8-13 8z',
    hint:'M9 21h6m-6-4c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8z'
  };
  function icon(key) {
    return Textbook.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[key] + '"/></svg>', 'pe-icon');
  }
  const button = (label, fn, glyph, attrs) => el('button', {type:'button', onclick:fn, ...attrs}, glyph && icon(glyph), label);
  function pressed(btn, on) { btn.setAttribute('aria-pressed', String(on)); }
  const shot = (media, start, duration, from = 0) => ({ media, track:'V1', start, duration, in:from, linkAudio:true });
  const example = () => ({video:1,audio:1,clips:[
    shot('p8-note-hall',0,2.5,1.5), shot('p8-note-wide',2.5,3,3.5),
    shot('p8-note-medium',5.5,2.5,3), shot('p8-note-detail',8,2.75,4.5),
    shot('p8-pickup',10.75,2,2.5), shot('p8-note-reaction',12.75,2.75,3.75)
  ]});
  const practiceMedia = ['p8-note-exterior','p8-note-hall','hall-medium','p8-note-wide','p8-note-medium',
    'p8-note-detail','p8-note-reaction','p8-pickup','coverage-cutaway','backpack-pickup'];
  function start(explore, work, lesson) {
    const oldBar = work.querySelector('.practice-bar');
    const [fresh, open, download] = oldBar.querySelectorAll('button');
    const note = oldBar.querySelector('.hint-line');
    const keyboard = work.querySelector('.editor-keyboard');
    const back = oldBar.querySelector('a');
    const heading = oldBar.querySelector('h1');
    const input = oldBar.querySelector('input');
    const modeStrip = el('div',{className:'pe-modes',role:'group','aria-label':'Practice mode'});
    const menus = el('nav',{className:'pe-menus','aria-label':'Editor menus'});
    const coach = el('section',{className:'pe-coach',hidden:true,'aria-label':'Activity'});
    const shell = el('div',{className:'pe-top'});
    const status = el('span',{className:'pe-tip'});
    const project = el('span',{className:'pe-info'});
    const banner = el('div',{className:'pe-note',hidden:true},note,
      button('',()=>{ note.textContent=''; },'close',{'aria-label':'Dismiss message'}));
    const help = el('dialog',{className:'pe-help','aria-label':'Editing shortcuts and keyboard controls'});
    const overlays = el('div',{className:'pe-overlays'});
    let active = explore, mode = 'explore', menu = '', sub = false;
    const sessions = new Map(), completed = new Set();
    const modes = {explore:'Explore', tutorial:'Tutorial', troubleshoot:'Troubleshoot'};
    const actions = {tutorial: window.editTutorials, troubleshoot: window.editProblems};
    const ctx = {el,icon,button,shot,example,coach,work,completed,chooser,enter,leave,finish,
      closeMenu, get menu(){return sub ? 'import' : menu;}, get mode(){return mode;}};
    work.classList.add('pe-work');
    back.title = 'Back to the textbook'; back.setAttribute('aria-label',back.title);
    back.replaceChildren(icon('back'),icon('edit'));
    if(window.TEXTBOOK_CONFIG.editorOnly){
      back.removeAttribute('href');back.removeAttribute('title');back.removeAttribute('aria-label');
      back.replaceChildren(icon('edit'));
    }
    const brand = el('div',{className:'pe-brand'},lesson ? lesson.toggle : back,lesson ? null : heading);
    for (const [id,label] of Object.entries(modes)) {
      const b = button(label,()=>id==='explore'?leave():chooser(id),id,{'data-mode':id});
      modeStrip.append(b);
    }
    download.className = 'pe-download';
    download.prepend(icon('save'));
    download.title = 'Download timeline JSON. This editor does not autosave.';
    const top = el('header',{className:'pe-mainbar'},brand,menus,modeStrip);
    shell.append(top, coach);
    oldBar.replaceWith(shell);
    const fileCommands = el('div',{className:'pe-files-hidden',hidden:true},fresh,open,input);
    const footer = el('footer',{className:'pe-footer'},el('span',{className:'pe-edit'},icon('edit'),'Edit'),
      status,project, el('span',{className:'pe-autosave'},'No autosave'),
      button('Keyboard',showHelp,'keys',{title:'Shortcuts and keyboard editing controls (?)'}));
    keyboard.hidden=true;
    work.append(footer,fileCommands,overlays);
    document.body.append(banner,help);
    new MutationObserver(()=>{banner.hidden = !note.textContent;}).observe(note,{childList:true,subtree:true,characterData:true});
    const sizes = new ResizeObserver(()=>document.documentElement.style.setProperty('--pe-import-top',shell.offsetHeight+'px'));
    sizes.observe(shell);
    if(lesson?.inline) help.addEventListener('close',()=>{
      lesson.keyboardHome.after(keyboard);
      keyboard.hidden=false;
    });
    function showHelp(){
      stop(active);
      if(!help.hasChildNodes()){
        const rows = [
          ['Source / Timeline','Q'],['Play or pause','Space'],['Shuttle back / Stop / Forward','J   K   L'],
          ['Step one frame','←   →'],['Jump to edit','↑   ↓'],['Mark In / Out','I   O'],['Clear marks','Alt + X'],
          ['Selection / Trim / Blade','A   T   B'],['Split at playhead','Ctrl + B'],['Snapping','N'],
          ['Select clips','Drag from empty space'],['Add clips','Shift + drag'],['Ignore links','Alt + drag'],['Cancel selection box','Esc'],
          ['Link selection','Ctrl + Shift + L'],['Nudge selection',',   .'],['Lift / Ripple delete','Backspace / Delete'],
          ['Insert / Overwrite','F9 / F10'],['Replace / Place on Top','F11 / F12'],['Append at end','Shift + F12'],
          ['Add marker','M'],['Enable clip','D'],['Zoom to fit','Shift + Z'],['Undo / Redo','Ctrl + Z / Ctrl + Shift + Z'],
          ['Import Media','Ctrl + I'],['Full screen','Ctrl + F11'],['Match Frame','F'],['Go to timecode','Click timeline time']];
        help.append(el('header',{},el('strong',{},'Keyboard shortcuts'),button('',()=>help.close(),'close',{'aria-label':'Close shortcuts'})),
          el('p',{},'Click a viewer to control it. On Mac, use Command for Ctrl and Option for Alt. Use Shift + Backspace for ripple delete on a compact keyboard.'),
          el('div',{className:'pe-shortcuts'},rows.map(([name,keys])=>el('div',{},name,el('kbd',{},keys)))),
          keyboard);
      }
      if (lesson?.inline) help.append(keyboard);
      keyboard.hidden=mode!=='explore';
      help.showModal();
    }
    function stop(e) { e._cancelMarquee?.(); e.source?.stop(); e.stop(); e.hideMenu(); }
    function showExample() {
      if(explore.allClips().length && !confirm('Load the sample cut over your current timeline? Undo brings your edit back.')) return;
      stop(explore);
      const tl = example();
      tl.clips.forEach(c=>explore.importLibrary.ensure(c.media));
      explore.saveUndo();
      explore.tracks=[]; explore.markers=[]; explore.inPt=explore.outPt=null;
      explore.clearSel(); explore.targetA=explore.targetV=0;
      explore.mixer?.loadState({});
      explore._loadTimeline(tl);
      explore.setPlayhead(0); explore.setTool('select'); explore.zoomToFit();
      explore.changed(); explore.source.activate('timeline'); explore.root.focus({preventScroll:true});
    }
    function refresh(e) {
      if(active!==e) return;
      const n=e.vTracks().reduce((total,tr)=>total+tr.clips.length,0);
      project.textContent = n + (n===1?' video clip':' video clips')+'   ·   ' +
        PracticeEditor.timecode(e.duration(),e.fps,0)+'   ·   '+e.fps+' fps';
      e.root.classList.toggle('pe-empty',!e.allClips().length);
      if(e.panel==='index') e.drawIndex();
      if(mode==='explore') {
        const files=e.allClips().some(c=>c.mediaId && e.mediaById(c.mediaId)?.sessionOnly);
        download.classList.toggle('local',files);
        download.title = files ? 'Device clips work only in this tab. Remove them to save a reusable timeline.' : 'Download timeline JSON. This editor does not autosave.';
      }
    }
    function setup(e) {
      const {root,ui}=e, guided=!!e.opts.activity;
      root.classList.add('pe-editor');
      const rail=el('div',{className:'pe-panels'});
      const full=root.querySelector('[title="Full screen editor"]');
      const insp=ui.inspBtn, mix=button('Mixer',()=>e.mixer.toggle(),'mixer',{'data-panel':'mixer'});
      const group=el('div',{className:'pe-pair'});
      const tools=el('div',{className:'pe-pair pe-right'});
      const indexBody=el('div',{className:'pe-indexbody'});
      const search=el('input',{type:'search',placeholder:'Search edit index','aria-label':'Search edit index',oninput:()=>e.drawIndex()});
      const index=el('section',{className:'nle-panel pe-index','aria-label':'Edit Index'},search,indexBody);
      ui.left.append(index);
      const divider=ui.body.querySelector('.nle-vsplit');
      const sections={pool:ui.pool,effects:ui.lib,index};
      const panelButtons = {};
      for(const [key,label] of [['pool','Media Pool'],['effects','Effects'],['index','Edit Index']]){
        const btn=button(label,()=>e.showPanel(e.panel===key ? '' : key),key,{'data-panel':key});
        panelButtons[key]=btn; group.append(btn);
      }
      e.drawIndex=()=>{
        const clips=e.api().clips();
        const entries=[...clips.map(c=>({...c,tag:c.track})),...e.markers.map((m,i)=>({name:'Marker '+(i+1),start:m.t,tag:'M'}))];
        const results=entries.sort((a,b)=>a.start-b.start).filter(c=>(c.tag+' '+c.name).toLowerCase().includes(search.value.toLowerCase()));
        indexBody.replaceChildren(...results.map(c=>button([el('b',{},c.tag),el('span',{className:'nle-ell'},c.name),el('time',{},time(c.start))],()=>{
          stop(e); e.source.activate('timeline'); e.setPlayhead(c.start); e._ensureVisible();
          if(c.id) {e.select(e.clipById(c.id)); e.renderTimeline(); e.renderInspector(); e._showTrack(e.trackOf(e.clipById(c.id)));}
        })));
        if(!results.length)indexBody.append(el('p',{className:'nle-empty'},entries.length?'No matching edits.':'Add a shot or marker to see it here.'));
      };
      e.showPanel=key=>{
        e.panel=key; ui.left.hidden=divider.hidden=!key;
        for(const [k,panel] of Object.entries(sections)){panel.hidden=k!==key;pressed(panelButtons[k],k===key);}
        if(key==='index')e.drawIndex();
      };
      ui.left.querySelector('.nle-hsplit').hidden=true;
      ui.upper.prepend(ui.left,divider);
      ui.inspBtn.append('Inspector'); insp.dataset.panel='inspector';
      const sync=()=>{pressed(insp,e.inspectorOpen); pressed(mix,!!e.mixer?.isOpen());};
      const toggle=e.toggleInspector.bind(e);
      e.toggleInspector=force=>{toggle(force);sync();};
      e.toggleFullscreen=()=>{
        if(lesson){if(lesson.expanded())lesson.close();else lesson.expand(full);return;}
        if(document.fullscreenElement)document.exitFullscreen();
        else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>e.toast('Full screen is unavailable here.'));
        else e.toast('Use the full screen command in your browser.');
      };
      tools.append(ui.undoBtn || root.querySelector('[title^="Undo ("]'),ui.redoBtn || root.querySelector('[title^="Redo ("]'),
        el('span',{className:'nle-vsep'}),mix,insp,full);
      if(!guided)tools.append(download);
      rail.append(group, el('span',{className:'pe-title'},guided?'The Note':lesson?.title || 'The Note'),tools);
      root.prepend(rail);
      const edit=root.querySelector('.nle-edit-tools'),sizes=root.querySelector('.nle-sizing');
      const bar=el('div',{className:'pe-editbar'});
      sizes.before(bar);
      bar.append(sizes.querySelector('.nle-track-tools'), edit,sizes.querySelector('.nle-zoom-tools'));
      sizes.remove();
      e.showPanel('pool');
      e.importLibrary=attachMedia(e);
      e.source=attachSource(e);
      if (lesson?.inline && !guided && e.allClips().length) e.source.activate('timeline');
      e.filmstrips=window.attachFilmstrips?.(e);
      e.mixer=attachMixer(e);
      // Locate the matching frame in the original take, including this edit's
      // source range. Titles and generators above the take have no source.
      e.matchFrame=()=>{
        const pict=e.vTracks().reverse().filter(t=>t.enabled);
        const under=pict.flatMap(t=>t.clips).find(c=>c.mediaId && !c.disabled && c.tf.opacity>0 &&
          c.start<=e.playhead+e.EPS && e.end(c)>e.playhead+e.EPS);
        if(!under){e.toast('Move the playhead over a video clip first.');return;}
        if(!e.source.open(under.mediaId))return;
        e.source.clear();
        e.source.seek(under.srcIn);e.source.mark('in');
        e.source.seek(under.srcIn+under.dur-1/e.fps);e.source.mark('out');
        e.source.seek(under.srcIn+e.playhead-under.start);
      };
      // Keep time entry anchored to the readout across timeline redraws.
      const entry=el('input',{className:'pe-time-entry',hidden:true,spellcheck:'false',
        'aria-label':'Timeline timecode in hours, minutes, seconds and frames',maxlength:11});
      root.append(entry);
      e.goToTime=()=>{
        stop(e);e.source.activate('timeline');
        const rect=ui.tcBig.parentElement.getBoundingClientRect(), site=root.getBoundingClientRect();
        Object.assign(entry.style,{left:rect.left-site.left+'px',top:rect.top-site.top+'px',width:rect.width+'px',height:rect.height+'px'});
        entry.value=time(e.playhead);entry.hidden=false;entry.focus({preventScroll:true});entry.select();
      };
      ui.tlInner.addEventListener('click',ev=>{if(ev.target.closest('.nle-tcbig'))e.goToTime();});
      entry.addEventListener('blur',()=>{entry.hidden=true;});
      entry.addEventListener('keydown',ev=>{
        if(!['Escape','Enter'].includes(ev.key))return;
        ev.stopPropagation();ev.preventDefault();
        if(ev.key==='Enter'){
          const digits=entry.value.replaceAll(':','');
          const [h,m,s,f]=digits.padStart(8,'0').match(/../g).map(Number);
          const sec=(h>0?h-1:0)*3600+m*60+s+f/e.fps;
          if(!/^\d{1,8}$/.test(digits)||m>59||s>59||f>=e.fps||sec>e.duration()+30){
            e.toast('Enter a time near the edit. For 3 seconds and 12 frames, type 0312.');entry.select();return;
          }
          e.setPlayhead(e.fr(sec));e._ensureVisible();
        }
        entry.hidden=true;root.focus({preventScroll:true});
      });
      root.addEventListener('mix:toggle',sync);
      root.addEventListener('media:import',()=>e.showPanel('pool'));
      sync();
      const prev=e.opts.onChange;
      e.opts.onChange=api=>{prev?.(api);refresh(e);};
      if(!guided && !lesson?.inline){
        const empty=el('div',{className:'pe-starter'},icon('film'),
          el('strong',{},'Your timeline is empty'),
          el('span',{},'Drag a clip to V1 or try a finished sequence.'),
          button('Load sample cut',showExample,'edit',{'data-command':'sample'}));
        ui.canvas.append(empty);
      }
      root.addEventListener('pointerover',ev=>{
        const hit=ev.target.closest('[title]');
        if(hit && e===active)status.textContent=hit.title;
      });
      root.addEventListener('pointerout',ev=>{
        if(e===active && ev.target.closest('[title]'))status.textContent=defaultHint();
      });
      e._layoutViewer();
      if(e.opts.startZoom)e.setZoom(e.opts.startZoom);else e.zoomToFit();
      refresh(e);
    }
    function defaultHint(){
      return mode==='explore'?'Double-click to preview a clip. Drag it to a track to edit.':'Practice copy  ·  Your Explore edit is separate.';
    }
    function setMode(id,e,focus=true) {
      closeMenu(); note.textContent='';
      if(active!==e){
        stop(active); active.importLibrary.close(); active.root.hidden=true;
      }
      active=e; mode=id; work.dataset.mode=id;
      for(const b of modeStrip.children)pressed(b,b.dataset.mode===id);
      e.root.hidden=false; coach.hidden=mode==='explore';e.source.layout();
      delete coach.dataset.stage;delete coach.dataset.step;delete coach.dataset.lesson;
      status.textContent=defaultHint(); refresh(e);
      requestAnimationFrame(()=>{if(e===active){e._layoutViewer();e.renderTimeline();if(focus && (!lesson || lesson.expanded()))e.root.focus({preventScroll:true});}});
    }
    function closeMenu(){
      overlays.replaceChildren(); menu=''; sub=false;
      for (const b of menus.children)b.setAttribute('aria-expanded','false');
    }
    function menuItems(id) {
      const e=active, ui=e.ui, selected=!!e.sel.size, src=e.source.getState().active==='source';
      const mark=(which)=>e.source.getState().active==='source'?(which==='clear'?e.source.clear():e.source.mark(which)):
        which==='in'?e.markIn():which==='out'?e.markOut():e.clearMarks();
      const a=(name,fn,key='',disabled=false)=>({name,fn,key,disabled});
      return ({
        File:[a(lesson?.inline?'Reset exercise':'New Timeline…',()=>fresh.click(),'',mode!=='explore'),a('Load Sample Cut',showExample,'',mode!=='explore'||lesson?.inline),null,
          a('Import',null,'›'),null,a('Open timeline…',()=>open.click(),'',mode!=='explore'),
          a('Download timeline',()=>download.click(),'',mode!=='explore')],
        Import:[a('Media…',()=>e.importLibrary.open(),'Ctrl+I')],
        Edit:[a('Undo',()=>e.undo(),'Ctrl+Z',!e.undoStack.length),a('Redo',()=>e.redo(),'Ctrl+Shift+Z',!e.redoStack.length),null,
          a('Cut',()=>{e.copy();e.deleteSelection(false);},'Ctrl+X',!selected),a('Copy',()=>e.copy(),'Ctrl+C',!selected),a('Paste',()=>e.paste(),'Ctrl+V',!e.clipboard),null,
          a('Delete Selected',()=>e.deleteSelection(false),'Backspace'),a('Ripple Delete',()=>e.deleteSelection(true),'Delete'),null,
          ...['Insert','Overwrite','Replace','Place on Top','Append at End'].map((op,i)=>a(op,()=>e.editFromPool(['insert','overwrite','replace','top','append'][i]),['F9','F10','F11','F12','Shift+F12'][i]))],
        Trim:[a('Selection Mode',()=>e.setTool('select'),'A'),a('Trim Edit Mode',()=>e.setTool('trim'),'T'),a('Blade Edit Mode',()=>e.setTool('blade'),'B'),null,
          a('Split Clip',()=>e.splitAtPlayhead(),'Ctrl+B'),a('Snapping',()=>ui.snapBtn.click(),'N'),a('Linked Selection',()=>ui.linkBtn.click(),'Ctrl+Shift+L')],
        Timeline:[a('Match Frame',()=>e.matchFrame(),'F'),a('Go to Timecode…',()=>e.goToTime()),null,
          a('Add Video Track',()=>e._addEmptyTrack('video')),a('Add Audio Track',()=>e._addEmptyTrack('audio')),null,
          a('Zoom to Fit',()=>e.zoomToFit(),'Shift+Z'),a('Zoom In',()=>e.setZoom(e.zoom*1.5),'='),a('Zoom Out',()=>e.setZoom(e.zoom/1.5),'−')],
        Clip:[a('Enable / Disable Clip',()=>e.toggleDisable(),'D',!selected),a('Link Clips',()=>e.setSelectionLink([...e.sel],true),'',!selected),
          a('Unlink Clips',()=>e.setSelectionLink([...e.sel],false),'',!selected),a('Flag',()=>e.toggleFlag(),'',!selected)],
        Mark:[a('Mark In',()=>mark('in'),'I'),a('Mark Out',()=>mark('out'),'O'),a('Clear In and Out',()=>mark('clear'),'Alt+X'),null,a('Add Marker',()=>e.addMarker(),'M')],
        Playback:[a('Play / Stop',()=>src?e.source.togglePlay():e.togglePlay(),'Space'),a('Go to Start',()=>{if(src){e.source.stop();e.source.seek(0);}else{e.stop();e.setPlayhead(0);e._ensureVisible();}},'Home'),a('Previous Edit',()=>e.jumpEdit(-1),'↑'),a('Next Edit',()=>e.jumpEdit(1),'↓'),a('Loop',()=>src?e.source.toggleLoop():ui.loopBtn.click())],
        Workspace:[a('Media Pool',()=>e.showPanel('pool')),a('Effects',()=>e.showPanel('effects')),a('Edit Index',()=>e.showPanel('index')),a('Mixer',()=>e.mixer.toggle()),a('Inspector',()=>e.toggleInspector()),null,
          a('Reset UI Layout',()=>{e.showPanel('pool');e.toggleInspector(false);e.mixer.toggle(false);e.source.resetLayout();e.layout={...e.opts.layout};e._applyLayout();e.zoomToFit();}),
          a('Full Screen',()=>e.toggleFullscreen(),'Ctrl+F11'),a('Keyboard Shortcuts',showHelp,'?')]
      })[id];
    }
    function pop(id,anchor){
      if(active.root.inert)return;
      const nested=id==='Import';
      if(!nested){
        const was=menu;closeMenu();
        if(was===id)return;
        active.hideMenu(); menu=id;anchor.setAttribute('aria-expanded','true');
      }else{if(sub)return;sub=true;}
      const list=el('div',{className:'pe-menu',role:'menu','aria-label':id});
      for(const item of menuItems(id)){
        if(!item){list.append(el('hr'));continue;}
        const b=button([item.name,el('span',{},item.key)],()=>{
          if(!item.fn){pop('Import',b);return;}
          closeMenu(); active.root.focus({preventScroll:true}); item.fn();
        },null,{role:'menuitem',disabled:item.disabled,'data-item':item.name});
        list.append(b);
      }
      const r=anchor.getBoundingClientRect();overlays.append(list);
      list.style.top=(nested?r.top-4:shell.getBoundingClientRect().bottom)+'px';
      list.style.left=Math.min(innerWidth-list.offsetWidth-4,nested?r.right-2:r.left)+'px';
      list.querySelector('button:enabled')?.focus({preventScroll:true});
    }
    for (const id of ['File','Edit','Trim','Timeline','Clip','Mark','Playback','Workspace']){
      const b=button(id,()=>pop(id,b),null,{'data-menu':id,'aria-haspopup':'menu'});
      menus.append(b);
    }
    document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.pe-menus,.pe-menu'))closeMenu();});
    document.addEventListener('keydown',ev=>{
      if(lesson && !work.contains(ev.target))return;
      if(help.open || active.importLibrary.isOpen() || picker.open || ev.target.matches('input,textarea,select'))return;
      if(menu){
        if(ev.key==='Escape'){closeMenu();active.root.focus();ev.preventDefault();}
        const list=ev.target.closest('.pe-menu');
        if(list && ['ArrowDown','ArrowUp'].includes(ev.key)){
          const items=[...list.querySelectorAll('button:enabled')];
          items[(items.indexOf(ev.target)+(ev.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();ev.preventDefault();
        }
        return;
      }
      if(active.root.inert || mode==='tutorial'&&!coach.classList.contains('complete'))return;
      if(ev.key.toLowerCase()==='f'&&!ev.altKey&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey){
        ev.preventDefault();active.matchFrame();
      }
      if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='i'){ev.preventDefault();active.importLibrary.open();}
      if(ev.key==='?'){ev.preventDefault();showHelp();}
      if(ev.ctrlKey&&ev.key==='F11'){ev.preventDefault();active.toggleFullscreen();}
    },true);
    const picker=el('dialog',{className:'pe-picker','aria-labelledby':'pe-choice-title'});
    document.body.append(picker);
    picker.addEventListener('click',ev=>{if(ev.target===picker)picker.close();});
    picker.addEventListener('close',()=>{if(!picker.returnValue)sessions.get(mode)?.controller.resume();});
    function chooser(kind) {
      closeMenu();stop(active);
      sessions.get(mode)?.controller.pause?.();
      active.importLibrary.close();
      const catalog=actions[kind], saved=sessions.get(kind);
      const list=el('div',{className:'pe-options'});
      for (const item of catalog.items) {
        const done=completed.has(item.id), resume=saved?.item===item&&!done;
        const row=button([el('span',{className:'pe-topic-icon'},icon(done?'check':item.icon)),
          el('span',{},el('strong',{},item.name),el('small',{},item.detail)),
          el('span',{className:'pe-action'},resume?'Resume':done?'Retry':kind==='tutorial'?item.count+' steps':'Try',icon('next'))],
          ()=>{picker.close('selected');enter(kind,item,!resume);},null,{'data-activity':item.id});
        list.append(row);
      }
      picker.replaceChildren(el('section',{},
        el('header',{},el('h2',{id:'pe-choice-title'},kind==='tutorial'?'Choose a tutorial':'What went wrong?'),
          button('',()=>picker.close(),'close',{'aria-label':'Close activity list'})),
        el('p',{},kind==='tutorial'?'Follow the highlighted controls on a practice timeline. Explore keeps your own edit.':
          'Watch the problem, then fix it in the editor. Try a hint if you get stuck. Your Explore timeline stays separate.'),list));
      picker.returnValue='';picker.showModal();
    }
    function dispose(s) {
      if(!s)return;
      s.controller.destroy(); const e=s.editor;
      e.importLibrary.destroy();e.filmstrips?.destroy();e.source.destroy();e.mixer.destroy();e.destroy();
      e.root.remove();
      const at=PracticeEditor.instances.indexOf(e);
      if(at>=0)PracticeEditor.instances.splice(at,1);
    }
    function leave(){
      sessions.get(mode)?.controller.pause?.();
      coach.replaceChildren();
      setMode('explore',explore);
    }
    function enter(kind,item,restart=true) {
      lesson?.expand();
      const previous=sessions.get(kind);
      sessions.get(mode)?.controller.pause?.();
      if(previous?.item===item&&!restart){
        setMode(kind,previous.editor); previous.controller.resume();return;
      }
      if(mode===kind) setMode('explore',explore);
      dispose(previous);
      const root=el('div',{'data-practice':item.id});
      footer.before(root);
      // An audio, title or picture-only assignment must never leak its checks,
      // timeline settings or restricted pool into a guided practice copy.
      const sources=lesson ? practiceMedia.map(id=>explore.importLibrary.definition(id)) : explore.opts.media;
      const opts={level:3,resolveMode:true,height:'auto',poolView:'grid',layout:{left:.265,viewer:.545},
        activity:item.id,media:sources.map(m=>{
        const clip=explore.mediaById(m.id);
        const preview=clip && {ready:clip.ready,offline:clip.offline,src:clip.src,width:clip.width,height:clip.height,thumb:clip.thumb};
        return {...m,preview};
      }),
        timeline:item.timeline?.()||{video:1,audio:1},libraryStart:'vtrans'};
      const e=PracticeEditor.mount(root,opts);
      setup(e);setMode(kind,e);
      const controller=actions[kind].create(ctx,e,item);
      sessions.set(kind,{editor:e,item,controller});
      controller.resume();
    }
    function finish(kind,item){
      completed.add(item.id);
      coach.className='pe-coach complete';
      coach.replaceChildren(icon('check'),el('div',{className:'pe-message',role:'status'},
        el('strong',{},kind==='tutorial'?'Tutorial complete':'You fixed it!'),el('span',{},item.success)),
        button('Retry',()=>enter(kind,item),'reset'),button('More',()=>chooser(kind),'next'),
        button('Back to Explore',leave,'explore',{className:'pe-solid'}));
    }
    setup(explore);setMode('explore',explore,!lesson);
    window.addEventListener('pagehide',()=>stop(active));
    function openRoute(route,resume=false){
      if(picker.open)picker.close('route');
      if(route==='explore'||!route){if(mode!=='explore')leave();else if(lesson)explore.root.focus({preventScroll:true});return;}
      if(route==='sample'){if(mode!=='explore')leave();showExample();return;}
      if(Object.hasOwn(actions,route))chooser(route);
      else for (const [kind,group] of Object.entries(actions)){
        const item=group.items.find(i=>i.id===route);
        if(item)enter(kind,item,!resume || completed.has(item.id));
      }
    }
    if(lesson) return {
      open:id=>openRoute(id,true),
      leave(){
        if (mode!=='explore') leave();
        stop(explore);closeMenu();explore.importLibrary.close();note.textContent='';
      }
    };
    const followLink=()=>openRoute(location.hash.slice(1));
    window.addEventListener('hashchange',followLink);
    followLink();
  }
  window.PracticeLab={start,practiceMedia};
})();
