import {clamp,keys,keyInfo,transpose,matchPitch,db,nextRegion,snapshot,formatTime,viewport,esc} from './ui-logic.js';

const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const colors=['#66e8d7','#ffb968','#a5b4ff','#ff8d88'], sideNames=['left','right'];
const names='ABCD', timbres={drums:'Drums',bass:'Bass',guitar:'Guitar',piano:'Piano',vocals:'Vocals',other:'Other',mix:'Full mix'};
const stemOrder=Object.keys(timbres);
const icons={
 file:'<path d="M3 18v3h18v-3M12 16V3m-6 6 6-6 6 6"/>',
 play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
 pause:'<path d="M7 4v16M17 4v16" stroke-width="5"/>',
 back:'<path d="M4 4v16m16-16L7 12l13 8z" fill="currentColor" stroke-linejoin="round"/>',
 prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
 grid:'<path d="M5 4v16M12 4v16M19 4v16M3 9h18M3 15h18"/>',
 eject:'<path d="m4 14 8-10 8 10zm0 5h16"/>',
 reset:'<path d="M4 5v6h6M4 10a8 8 0 1 1 2 8"/>',
 more:'<path d="M4 12h.1m7.9 0h.1m7.9 0h.1" stroke-linecap="round" stroke-width="4"/>',
 stop:'<path d="M5 5h14v14H5z" fill="currentColor"/>',
 loop:'<path d="m16 3 4 4-4 4 M20 7H8a5 5 0 0 0-5 5m5 9-4-4 4-4m-4 4h12a5 5 0 0 0 5-5"/>',
 sound:'<path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>'
};
const ico=n=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">${icons[n]}</svg>`;
const signed=n=>n>0?`+${n}`:String(n);
let mixer,boot,noticeTimer,mode=2,visible=[0,1],saving=false,recordStart=0;
const popup=$('#popup'), sheet=$('#sheet');
let pointerButton=null;
const state=Array.from(names,(label,i)=>({
 i,label,side:i%2,accent:colors[i],gain:1,eq:{high:0,mid:0,low:0,filter:0},route:i%2?'B':'A',key:'',bpm:0,offset:0,zoom:1,
 root:null,channel:null,busy:false,source:null,manifest:null,stems:{},slots:[null,null,null],region:null,error:'',message:'',generation:0,cue:0
}));
const deck=s=>mixer?.decks?.[s.i];
const opposite=s=>state[visible[1-s.side]];
const stemText=(s,key)=>s.manifest?.synthetic&&key==='other'?'Percussion':(timbres[key]||key);
const live=s=>!!(s.manifest && deck(s)?.loaded);
const activity=s=>!!deck(s)?.playing||s.slots.some(c=>c?.on);
const level=v=>clamp((20*Math.log10(Math.max(v||0,.001))+48)/48,0,1);
const nameOfFile=f=>f.name.replace(/\.[^.]{1,6}$/,'')||f.name;
function safe(fn){return async (...args)=>{try{return await fn(...args);}catch(err){notify(err?.message||'That action failed. Try again.',true);}};}
function notify(message,error=false){
 const t=$('#toast');t.textContent=message;t.classList.toggle('warning',error);t.hidden=false;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{t.hidden=true},error?7500:4300);
}
function ask(title,body,ok='Continue') {
 if(popup.open)return Promise.resolve(false);
 return new Promise(resolve=>{
   sheet.innerHTML=`<form method="dialog"><h2 id="dialog-title">${esc(title)}</h2><p>${esc(body)}</p><div class="buttons"><button value="cancel" autofocus>Cancel</button><button class="accept" value="yes">${esc(ok)}</button></div></form>`;
   popup.returnValue='';popup.addEventListener('close',()=>resolve(popup.returnValue==='yes'),{once:true});popup.showModal();
 });
}
function slider(input,v=result(input)) {
 input.value=v;
 input.style.setProperty('--pos',`${(v-input.min)/(input.max-input.min)*100}%`);
}
function result(el){return el.valueAsNumber}
async function init(){
 if(!mixer){
   boot??=import('./engine.js?v=sc1').then(({Mixer})=>{mixer=new Mixer();mixer.onError=err=>notify(err.message,true); return mixer;}).catch(()=>{boot=null;throw Error('Audio engine unavailable. Reload Stem Deck.');});
   await boot;
 }
 await mixer.init();
 mixer.setMaster(result($('#master'))); mixer.setCrossfade(result($('#crossfade')));
}
function assign(s){
 const el=document.createElement('article');el.className='deck';el.setAttribute('aria-label',`Deck ${s.label}`);el.dataset.deck=s.label;
 el.style.setProperty('--deck',s.accent);s.root=el;
 const button=(action,text,title,cls='',deps=true)=>`<button data-act="${action}" title="${title}" aria-label="${title} on deck ${s.label}" class="${cls}" ${deps?'data-ready':''}>${text}</button>`;
 el.innerHTML=`
 <div class="head">
   <div class="deck-id">${s.label}</div>
   <button data-act="swap" class="swap" hidden>Show ${names[(s.i+2)%4]}</button>
   <div class="track"><h2>No track</h2><span class="detail">Drop audio or browse</span></div>
   <div class="clock"><span class="position">0:00.0</span><span class="duration">—</span></div>
   ${button('open',ico('file')+'<span>Load</span>','Load track','load',false)}
   ${button('eject',ico('eject'),'Unload track','eject')}
   <input hidden type="file" class="upload" accept="audio/*,.mp3,.m4a,.flac,.wav,.ogg,.aiff,.aif,.aac">
 </div>
 <div class="scope">
   <canvas class="wave" role="slider" aria-label="Seek in deck ${s.label}" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" tabindex="0"></canvas>
   <button data-act="open" class="drophere"><b>${ico('sound')}Drop a track</b><span>Auto-split into four stems</span></button>
   <div class="zoom">${button('zoomout',ico('minus'),'Zoom out')}${button('zoomin',ico('plus'),'Zoom in')}</div>
   <div class="job" hidden><div><b></b><span></span></div><progress max="1"></progress></div>
 </div>
 <div class="transport">
   ${button('play',ico('play')+'<span>Play</span>','Play or pause','play')}
   ${button('cue','Cue','Return to cue and pause','cue')}
   ${button('back',ico('back'),'Return to start','rewind')}
   <div class="step">${button('prev',ico('prev'),'Previous beat')}<span>Beat</span>${button('next',ico('next'),'Next beat')}</div>
   <span class="spacer"></span>
   ${button('grid',ico('grid')+'<span>Edit grid</span>','Edit grid, cue and key','gridbtn')}
 </div>
 <div class="tuning">
   <div class="bpm-panel">
     <div class="row">
       ${button('grid','<strong>—</strong><small>BPM</small>','Edit track tempo','read-bpm')}
       ${button('sync','Sync','Sync tempo and beat to other deck','sync')}
     </div>
     <div class="tempo-row">
       ${button('slower','−','Lower by 0.1 BPM','fine')}
       <input data-ready data-control="speed" type="range" class="slide speed" min=".5" max="2" value="1" step="0.0001" aria-label="Tempo ratio deck ${s.label}" title="Tempo, double-click to reset">
       ${button('faster','+','Raise by 0.1 BPM','fine')}
     </div>
   </div>
   <div class="key-panel">
     <div class="row">
       ${button('grid','<strong>—</strong><small>Key</small>','Edit original key','read-key')}
       ${button('match','Match','Match tonic to other deck','match')}
     </div>
     <div class="pitch-row">
       ${button('down','−','Transpose down one semitone','fine')}
       ${button('reset-pitch','0 st','Reset pitch','semitones')}
       ${button('up','+','Transpose up one semitone','fine')}
     </div>
   </div>
 </div>
 <div class="stem-bank">
   <div class="section-line">
     <h3>Stems</h3><span class="stem-mode"></span><span class="spacer"></span>
     ${button('files','Import…','Optional: load your own stems','import',false)}
     ${button('reset',ico('reset'),'Reset stem mutes, solos and levels','reset')}
   </div>
   <div class="stem-list"></div>
 </div>
 <div class="looper">
   <div class="row loops-row">
     <h3>Loop</h3>
     <div class="lengths">${[1,2,4,8,16].map(n=>button('loop'+n,n,`Loop ${n} beat${n===1?'':'s'}`,'span-btn')).join('')}</div>
     <small>beats</small>
     <span class="spacer"></span>${button('leave','Exit','Exit deck loop','leave')}
   </div>
   <div class="pads">${[0,1,2].map(n=>`
     <div class="pad" data-slot="${n}">
       ${button('pad'+n,ico('plus'),`Save or trigger loop pad ${n+1}`,'trigger')}
       <div class="pad-info"><button class="pad-label" data-act="pad${n}" data-ready>Save loop</button>
       <input aria-label="Deck ${s.label} pad ${n+1} volume" hidden data-pad="${n}" type="range" class="slide" value="1" min="0" max="1.5" step=".01">
       <button class="clear-pad" data-act="clear${n}" aria-label="Clear loop pad ${n+1} on deck ${s.label}" title="Clear saved loop" hidden>×</button>
       </div>
     </div>`).join('')}</div>
 </div>`;
 $('#'+sideNames[s.side]).appendChild(el);
 const q=selector=>$(selector,el);
 s.refs={wave:q('.wave'),clock:q('.position'),triggers:$$('.trigger',el),play:q('.play'),status:q('.detail'),progress:q('.job progress')};
 const onLoadFile=async file=>{if(file)await loadFiles([[s,file]]);};
 el.addEventListener('click',safe(async event=>{
    const t=event.target.closest('button[data-act]'); if(!t||t.disabled)return;
    const k=t.dataset.act;
    if(k==='open'){ q('.upload').click();return;}
    if(k==='swap'){switchDeck((s.i+2)%4);return;}
    if(k==='split'){enqueue(s);return;}
    if(k==='cancelSplit'){stopSplit(s);return;}
    if(k==='files'){await importStems(s);return;}
    if(k==='eject'){if(await replaceable([s],true))unload(s);return;}
    if(!live(s))return;
    if(k==='grid'){grid(s);return;}
    if(t.dataset.stem){ stemToggle(s,t.dataset.stem,k);return; }
    if(k==='reset'){resetStems(s);return;}
    if(k==='zoomout'||k==='zoomin'){s.zoom=clamp(s.zoom*(k==='zoomout'?.5:2),1,32); refresh(s);return;}
    const d=deck(s);
    if(k==='slower'||k==='faster')d.setTempo(clamp(d.tempo+(k==='slower'?-.1:.1)/s.bpm,.5,2));
    if(k==='up'||k==='down'||k==='reset-pitch')d.setPitch(k==='reset-pitch'?0:clamp(d.pitch+(k==='up'?1:-1),-12,12));
    if(k==='back'){leaveLoop(s);d.seek(0);}
    if(k==='cue'){leaveLoop(s);d.pause();d.seek(s.cue);}
    if(k==='prev'||k==='next')seek(s,d.position+(k==='prev'?-1:1)*60/s.bpm);
    if(k==='leave')leaveLoop(s);
    if(k.startsWith('loop'))setLoop(s,+k.slice(4));
    if(k==='match')match(s);
    if(k==='play'||k==='sync'||k.startsWith('pad')){
       await init();
       if(k==='play'){if(d.playing)d.pause();else {if(d.position>=d.duration-.0001)d.seek(0);await d.play();}}
       if(k==='sync')await sync(s);
       if(k.startsWith('pad'))await pad(s,+k.slice(3));
    }
    if(k.startsWith('edit'))editPad(s,+k.slice(4));
    if(k.startsWith('clear')){const slot=+k.slice(5);d.stopClip(slot);s.slots[slot]=null;paintPad(s,slot);s.refs.flag.classList.toggle('playing',activity(s));}
    refresh(s); refresh(opposite(s));
 }));
 q('.upload').addEventListener('change',safe(async e=>{const file=e.target.files[0];e.target.value='';await onLoadFile(file);}));
 el.addEventListener('dragover',e=>{if(!e.dataTransfer.types.includes('Files'))return;e.preventDefault();el.classList.add('drag');});
 el.addEventListener('dragleave',e=>{if(!el.contains(e.relatedTarget))el.classList.remove('drag');});
 el.addEventListener('drop',safe(async e=>{
    e.preventDefault(); el.classList.remove('drag');
    const fs=[...e.dataTransfer.files]; if(fs.length===1){await onLoadFile(fs[0]);return;}
    if(fs.length===2){await loadFiles([[s,fs[0]],[opposite(s),fs[1]]]);return;}
    notify('Drop one song here or two for the pair.',true);
 }));
 el.addEventListener('input',safe(e=>{
   const t=e.target;if(t.type!=='range'||!live(s))return;
   slider(t);const v=result(t),d=deck(s);
   if(t.dataset.control==='speed'){d.setTempo(v);showPitch(s);showPitch(opposite(s));}
   if(t.dataset.stem){s.stems[t.dataset.stem].level=v;d.setStemGain(t.dataset.stem,v);paintStems(s);}
   if(t.dataset.pad){const c=s.slots[+t.dataset.pad];if(c){c.level=v;d.setClipGain(+t.dataset.pad,v);t.title=db(v);}}
 }));
 el.addEventListener('dblclick',e=>{const t=e.target;if(t.matches('input[type="range"]')){t.value=1;t.dispatchEvent(new Event('input',{bubbles:true}));}});
 waveformEvents(s);
}
function assignChannel(s){
 const el=document.createElement('div'); s.channel=el;
 el.className='channel'; el.style.setProperty('--deck',s.accent);el.setAttribute('role','group');el.setAttribute('aria-label',`Channel ${s.label}`);
 el.innerHTML=`<button class="select" aria-label="Show deck ${s.label}" title="Show deck ${s.label}">${s.label}<i></i></button>
   <div class="eq">${['high','mid','low','filter'].map(key=>`<label title="${key}"><span>${key==='filter'?'Filter':key}</span>
    <div class="pot"><input data-knob="${key}" type="range" min="${key==='filter'?'-1':'-24'}" max="${key==='filter'?'1':'12'}" step="${key==='filter'?'.01':'0.5'}" value="0" aria-label="Deck ${s.label} ${key}"></div></label>`).join('')}</div>
   <div class="faders"><div class="vertical"><input class="fader" min="0" max="1.5" step=".01" value="1" type="range" aria-label="Deck ${s.label} volume"></div>
   <div class="peak" role="meter" aria-label="Deck ${s.label} level" aria-valuemin="-60" aria-valuemax="0" aria-valuenow="-60"><i></i></div></div>
   <output>0.0 dB</output>
   <select aria-label="Crossfade route deck ${s.label}" title="Crossfader routing"><option value="A">Left</option><option value="THRU">Thru</option><option value="B">Right</option></select>`;
 $('#channels').appendChild(el);
 s.refs.meter=$('.peak',el);s.refs.flag=$('.select',el);
 $('.select',el).onclick=()=>switchDeck(s.i);
 const route=$('select',el);
 route.value=s.route; route.onchange=()=>{s.route=route.value;mixer?.setRoute(s.i,s.route)};
 $$('input',el).forEach(input=>{
   const key=input.dataset.knob;
   input.addEventListener('input',()=>{
     const v=result(input);if(!key){s.gain=v;deck(s)?.setGain(v);$('output',el).textContent=db(v);input.setAttribute('aria-valuetext',db(v));return;}
     s.eq[key]=v;
     if(key==='filter')deck(s)?.setFilter(v);else deck(s)?.setEQ(key,v);
     paintKnob(input,v,key);
   });
   input.addEventListener('dblclick',()=>{input.value=key?0:1;input.dispatchEvent(new Event('input'));});
   if(!key)return;
   paintKnob(input,0,key);
   let drag;
   input.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;e.preventDefault();input.focus({preventScroll:true});input.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,result(input)];
   });
   input.addEventListener('pointermove',e=>{
      if(!drag||!input.hasPointerCapture(e.pointerId))return;
      input.value=drag[2]+(drag[1]-e.clientY+e.clientX-drag[0])*(key==='filter'?.012:.19)*(e.shiftKey?.25:1);
      input.dispatchEvent(new Event('input'));
   });
   input.addEventListener('lostpointercapture',()=>{drag=null;});
 });
}
function paintKnob(input,v,key){
 const k=key==='filter',v2=k?v:v/(v<0?24:12);
 const a=135*v2;
 const el=input.parentElement;
 el.style.setProperty('--rot',a+'deg');
 el.style.setProperty('--from',Math.min(180,180+a)+'deg');el.style.setProperty('--to',Math.max(180,180+a)+'deg');
 const t=k?(v?`${v<0?'LP':'HP'} ${Math.round(Math.abs(v)*100)}%`:'Off'):`${signed(v)} dB`;
 input.setAttribute('aria-valuetext',t);input.title=t;el.dataset.value=t;
}


function switchDeck(index){
 if(index>=mode)return;
 visible[index%2]=index;
 for(const s of state){
  s.root.hidden=visible[s.side]!==s.i;
  s.channel.hidden=s.i>=mode;
  $('.swap',s.root).hidden=mode===2;
  s.refs.flag.classList.toggle('shown',!s.root.hidden);
  s.refs.flag.setAttribute('aria-pressed',String(!s.root.hidden));
  showPitch(s);
 }
 allState();
}
function changeLayout(n){
 if(n===mode)return;
 if(n===2&&state.slice(2).some(s=>activity(s)||s.busy)){notify('Stop C and D and finish loading before hiding those decks.',true);return;}
 mode=n;document.body.classList.toggle('quad',mode===4);
 $('#two').setAttribute('aria-pressed',String(n===2));$('#four').setAttribute('aria-pressed',String(n===4));
 switchDeck(n===2?0:2);switchDeck(n===2?1:3);
 if(n===4)notify('A and B are still loaded. Select any channel letter to bring that deck forward.');
}
function allState(){
 const active=state.slice(0,mode).filter(live),playing=active.some(s=>deck(s).playing);
 const b=$('#all');b.disabled=!active.length;b.innerHTML=ico(playing?'pause':'play')+(playing?'Pause ':'Play ')+(active.length===1?active[0].label:mode===2?'both':'all');
 $('#stop').disabled=!active.length;$('#record').disabled=!active.length&&!mixer?.recording;
 $('#recipe').hidden=!(state[0].manifest?.synthetic&&state[1].manifest?.synthetic);
 $('#recipe').disabled=state[0].busy||state[1].busy;
 $('#demo').disabled=state[0].busy||state[1].busy;
}
const gridReady=s=>s.edited||s.manifest?.synthetic||s.manifest?.manual;
function showPitch(s){
 const el=s.root,d=deck(s),loaded=live(s),other=opposite(s);
 $('.read-bpm strong',el).textContent=loaded&&gridReady(s)?(s.bpm*d.tempo).toFixed(1):'—';
 $('.read-key strong',el).textContent=loaded?transpose(s.key,d.pitch):'—';
 $('.semitones',el).textContent=loaded?`${signed(d.pitch)} st`:'— st';
 const speed=$('.speed',el);slider(speed,loaded?d.tempo:1);
 speed.setAttribute('aria-valuetext',loaded?`${(s.bpm*d.tempo).toFixed(1)} BPM`:'No audio');
 for(const [kind,n] of [['sync','Sync'],['match','Match']]){
   const btn=$('.'+kind,el);btn.textContent=n+' '+other.label;
   const needsGrid=kind==='sync'&&(!gridReady(s)||!gridReady(other));
   const needsKey=kind==='match'&&(!keyInfo(s.key)||!keyInfo(other.key));
   btn.disabled=!loaded||!live(other)||needsGrid||needsKey;
   const aligned=!btn.disabled && (kind==='sync'?Math.abs(s.bpm*d.tempo-other.bpm*deck(other).tempo)<.015:!!keyInfo(s.key)&&transpose(s.key,d.pitch)===transpose(other.key,deck(other).pitch));
   btn.classList.toggle('matched',!!aligned);
   const title=kind==='sync'?`Align tempo and beat with ${other.label}. Starts this deck if ${other.label} is playing.`:`Match the root note of ${other.label}. Does not rewrite the chords.`;
   btn.setAttribute('aria-label',`${n} ${s.label} to ${other.label}`);btn.title=needsGrid?'Set both tempos in Edit grid first.':needsKey?'Set both keys in Edit grid first.':title;
 }
 if(!loaded)return;
 $('[data-act="up"]',el).disabled=d.pitch>=12;$('[data-act="down"]',el).disabled=d.pitch<=-12;
}
function paintStems(s){
 const solo=Object.values(s.stems).some(x=>x.solo);
 for(const el of $$('.strip',s.root)){
   const k=el.dataset.name, item=s.stems[k], level=item?.level??1;
   for(const action of ['mute','solo']){
     const btn=$('[data-act='+action+']',el);
     btn.setAttribute('aria-pressed',String(!!item?.[action]));
   }
   el.classList.toggle('cut',!!item&&(item.mute||(solo&&!item.solo)));
   const f=$('input',el);slider(f,level);f.title=db(level);f.setAttribute('aria-valuetext',db(level));
   $('output',el).textContent=item?db(level):'—';
 }
}
function buildStems(s){
 const el=$('.stem-list',s.root),loaded=live(s);
 const list=loaded?Object.keys(s.stems).sort((l,r)=>stemOrder.indexOf(l)-stemOrder.indexOf(r)):['drums','bass','vocals','other'];
 el.innerHTML=list.map((k,i)=>{
   const n=esc(stemText(s,k)), tag=esc(k), a=`${n} on ${s.label}`;
   return `<div class="strip" data-name="${tag}" ${k==='piano'&&!s.manifest?.synthetic?'title="Some keyboards may be in Other. Listen to both."':''}>
    <span class="name">${n}</span>
    <button data-ready data-stem="${tag}" data-act="mute" title="Mute ${n}" aria-label="Mute ${a}">M</button>
    <button data-ready data-stem="${tag}" data-act="solo" title="Solo ${n}" aria-label="Solo ${a}">S</button>
    <input data-ready class="slide" type="range" min="0" max="1.5" step=".01" value="1" data-stem="${tag}" aria-label="${n} volume on ${s.label}"><output></output>
   </div>`;
 }).join('');
 if(loaded&&list.length===1&&list[0]==='mix'){
   const t=document.createElement('div');t.className='split-status';
   t.innerHTML='<span role="status" class="split-state"></span><button data-act="split">Split stems</button><progress aria-label="Split progress"></progress>';
   el.appendChild(t);paintSplit(s);
 }
 paintStems(s);
}
function resetStems(s){
 for(const [key,c] of Object.entries(s.stems)){
   c.mute=c.solo=false;c.level=1;const d=deck(s); d.muteStem(key,false);d.soloStem(key,false);d.setStemGain(key,1);
 }
 paintStems(s);
}
function stemToggle(s,key,type){
 const c=s.stems[key];if(!c)return;
 c[type]=!c[type];
 if(type==='mute'){deck(s).muteStem(key,c.mute);if(c.mute&&c.solo){c.solo=false;deck(s).soloStem(key,false);}}
 else {deck(s).soloStem(key,c.solo);if(c.solo&&c.mute){c.mute=false;deck(s).muteStem(key,false);}}
 paintStems(s);
}
function paintPad(s,n){
 const el=$$('.pad',s.root)[n],c=s.slots[n];
 el.classList.toggle('filled',!!c);el.classList.toggle('active',!!c?.on);
 const trig=$('.trigger',el), label=$('.pad-label',el),run=c?.on;
 trig.innerHTML=c?ico(run?'stop':'play'):ico('plus');
 trig.setAttribute('aria-pressed',String(!!run));
 const title=c?`${run?'Stop':'Launch'} ${c.beats}-beat loop from ${formatTime(c.start)}.`:'Save the current loop, or four beats here. Captures audible stems.';
 trig.title=title;trig.setAttribute('aria-label',`Deck ${s.label} pad ${n+1}: ${title}`);
 label.textContent=c?`${c.beats} beat${c.beats===1?'':'s'}`:'Save loop';
 label.title=c?'Edit the stems in this layer':title;label.dataset.act=(c?'edit':'pad')+n;
 label.setAttribute('aria-label',`${s.label} pad ${n+1}: ${label.title}`);
 $('input',el).hidden=$('.clear-pad',el).hidden=!c;
 slider($('input',el),c?.level??1);
 trig.style.setProperty('--play','0deg');
}
function refresh(s){

 const el=s.root,d=deck(s),m=s.manifest,loaded=live(s),busy=s.busy;
 el.classList.toggle('loaded',loaded);el.classList.toggle('busy',busy);el.classList.toggle('failed',!!s.error);
 $('h2',el).textContent=m?.title||s.source||'No track';$('h2',el).title=m?.title||'';
 const src=loaded&&!gridReady(s)?'Edit grid · Set BPM and key':loaded?`${Number(s.bpm.toFixed(2))} BPM · ${s.key||'Set key'}${s.edited?' · Edited':m.synthetic?' · Demo':m.manual?' · Imported':' · Set BPM'}`:'Drop audio or browse';
 s.refs.status.textContent=s.error||s.message||src;s.refs.status.title=s.refs.status.textContent;
 $('.duration',el).textContent=loaded?formatTime(d.duration):'—';
 s.refs.clock.textContent=loaded?formatTime(d.position):'0:00.0';
 for(const b of $$('[data-ready]',el))b.disabled=!loaded;
 s.refs.wave.tabIndex=loaded?0:-1;s.refs.wave.setAttribute('aria-valuemax',loaded?String(d.duration.toFixed(3)):'0');
 $('.drophere',el).hidden=loaded||busy;$('.zoom',el).hidden=!loaded;
 $('.eject',el).hidden=!loaded||busy;$('.load',el).disabled=busy;$('.import',el).disabled=busy;
 $('.stem-mode',el).textContent=loaded?(s.stems.mix?'Full mix':s.manifest.synthetic?'Demo':s.manifest.automatic?'Auto · 4':'Imported'):'';
 paintSplit(s);
 const job=$('.job',el);job.hidden=!busy;$('.scope',el).classList.toggle('splitting',!!(busy&&loaded));$('.job b',el).textContent=s.message||'Preparing track…';
 $('.job span',el).textContent=s.progress>0?`${Math.round(100*s.progress)}%`:'';
 if(s.progress>0)s.refs.progress.value=s.progress;else s.refs.progress.removeAttribute('value');
 $('[data-act="zoomout"]',el).disabled=!loaded||s.zoom<=1;$('[data-act="zoomin"]',el).disabled=!loaded||s.zoom>=32;
 $('.leave',el).disabled=!s.region;
 for(const b of $$('.span-btn',el)){const size=+b.dataset.act.slice(4);b.disabled=!loaded||size*60/s.bpm>d.duration+.00003;b.setAttribute('aria-pressed',String(size===s.region?.beats));}
 showPitch(s); if(opposite(s).root)showPitch(opposite(s));
 paintPlay(s);allState();
}
function paintPlay(s){
 const d=deck(s), playing=!!d?.playing;
 if(s.playing===playing)return;
 s.playing=playing;
 const b=s.refs.play;b.classList.toggle('running',playing);b.setAttribute('aria-pressed',String(playing));
 b.innerHTML=ico(playing?'pause':'play')+`<span>${playing?'Pause':'Play'}</span>`;
 s.refs.flag.classList.toggle('playing',playing||s.slots.some(c=>c?.on));allState();
}
function seek(s,t){
 const d=deck(s);
 if(s.region&&(t<s.region.start||t>=s.region.end))leaveLoop(s);
 d.seek(clamp(t,0,d.duration));refresh(s);
}
function leaveLoop(s){deck(s)?.setLoop(null);s.region=null;}
function setLoop(s,beats){
 if(s.region?.beats===beats){leaveLoop(s);return;}
 const d=deck(s),region=nextRegion(s.region?.start??d.position,s.bpm,s.offset,beats,d.duration);
 if(!region)return notify('This loop is longer than the track.',true);
 d.setLoop(region.start,region.end); s.region=region;
}
async function pad(s,i){
 const d=deck(s);let c=s.slots[i];
 if(!c){
   const reg=s.region||nextRegion(d.position,s.bpm,s.offset,4,d.duration);
   if(!reg)return notify('Select a shorter loop first.',true);
   const gains=snapshot(s.stems);
   if(!Object.keys(gains).length)return notify('Unmute a stem before saving.',true);
   c=s.slots[i]={...reg,on:false,gains,level:1};notify(`Pad ${s.label}${i+1} saved: ${Object.keys(gains).map(k=>stemText(s,k)).join(' + ')}. Tap its circle to play.`);
 }else if(c.on){d.stopClip(i);c.on=false;}
 else{
   if(!Object.values(c.gains).some(v=>v>0))return notify('Open the pad label and turn up a stem.',true);
   const ok=d.triggerClip(i,c.start,c.end,Object.keys(c.gains),{quantize:true,level:c.level,gains:c.gains});
   if(ok===false)return notify('This loop could not be started.',true);
   c.on=true;
 }
 paintPad(s,i);s.refs.flag.classList.toggle('playing',activity(s));
}
function editPad(s,n){
 const c=s.slots[n];if(!c)return;
 sheet.dataset.padOwner=s.label+':'+n;
 sheet.innerHTML=`<h2 id="dialog-title">Layer ${s.label}${n+1}</h2><p>${formatTime(c.start)} · ${c.beats} beat${c.beats===1?'':'s'}. These levels change the saved layer, not the main track.</p>
 ${Object.keys(c.gains).map(k=>`<label class="layer-edit"><span>${esc(stemText(s,k))}</span><input type="range" class="slide" min="0" max="1.5" step=".01" value="${c.gains[k]}" data-clip="${esc(k)}"><output>${db(c.gains[k])}</output></label>`).join('')}
 <div class="buttons"><button class="accept" data-close>Done</button></div>`;
 for(const el of $$('input',sheet)){
   const k=el.dataset.clip;slider(el);el.oninput=()=>{const v=result(el);slider(el);c.gains[k]=v;$('output',el.parentElement).textContent=db(v);if(c.on)deck(s).setClipStemGain(n,k,v);};
 }
 $('[data-close]',sheet).onclick=()=>popup.close();popup.showModal();
}
function sync(s){
 const ref=opposite(s);if(!live(ref))return;
 const ratio=ref.bpm*deck(ref).tempo/s.bpm;
 if(ratio<.5||ratio>2)throw Error('Tempos are too far apart. Check the beat grid or halve/double BPM.');
 leaveLoop(s);mixer.sync(s.i,ref.i);refresh(s);
}
function match(s){
 const ref=opposite(s);if(!live(ref))return;
 const semis=matchPitch(s.key,ref.key,deck(ref).pitch);
 if(semis===null)throw Error('Set the original keys in Edit grid first.');
 deck(s).setPitch(semis);
 if(keyInfo(s.key).minor!==keyInfo(ref.key).minor)notify('Root notes matched, but one track is major and the other minor. Listen for clashes.');
 refresh(s);
}
function stopAll(){
 if(!mixer)return;
 mixer.pauseAll();
 for(const s of state){
   if(!live(s))continue;
   deck(s).stopClips();leaveLoop(s);deck(s).seek(0);
   s.slots.forEach((c,i)=>{if(c){c.on=false;paintPad(s,i);}});
   s.refs.flag.classList.remove('playing');refresh(s);
 }
}
async function together(){
 const active=state.slice(0,mode).filter(live);
 if(!active.length)return;
 await init();
 const indices=active.map(s=>s.i);
 if(active.some(s=>deck(s).playing)){
   for(const s of active)deck(s).pause();
 }else{
   for(const s of active)if(deck(s).position>=deck(s).duration-.0001)deck(s).seek(0);
   mixer.playAll(indices);
 }
 active.forEach(refresh);
}
async function recipe(){
 const [a,b]=state;if(!a.manifest?.synthetic||!b.manifest?.synthetic)return;
 await init();
 const resume=deck(a).playing||deck(b).playing;
 [a,b].forEach((s,i)=>{
    switchDeck(i);const d=deck(s);d.pause();d.stopClips();s.slots.forEach((c,j)=>{if(c){c.on=false;paintPad(s,j);}});
    d.seek(0);leaveLoop(s);resetStems(s);
    s.bpm=s.manifest.bpm;s.key=s.manifest.key;s.offset=0;s.edited=false;
    d.bpm=s.bpm;d.offset=0;d.setPitch(0);d.setTempo(1);
    for(const k in s.stems)if(!(i?['piano','other']:['drums','bass']).includes(k))stemToggle(s,k,'mute');
    s.route=names[i];mixer.setRoute(i,s.route);$('select',s.channel).value=s.route;
    refresh(s);
 });
 setCross(.5);sync(b);match(b);
 if(resume)mixer.playAll([0,1]);
 notify('A: drums + bass. B: keys + percussion. Both in G minor at 102 BPM.'+(resume?'':' Press Play both.'));
}


function unload(s){
 if(s.busy)return;
 stopSplit(s);s.generation++;s.splitNote='';s.noSplit=false;
 s.lastSource=null;s.lastDraw=null;
 const wave=s.refs.wave;
 wave.getContext('2d').clearRect(0,0,wave.width,wave.height);
 wave.setAttribute('aria-valuenow','0');wave.removeAttribute('aria-valuetext');
 mixer?.unload(s.i);
 Object.assign(s,{source:null,manifest:null,error:'',message:'',stems:{},region:null,slots:[null,null,null],cue:0,edited:false});
 buildStems(s);for(let j=0;j<3;j++)paintPad(s,j);refresh(s);
}
async function replaceable(sources,eject=false){
 if(sources.some(s=>s.busy)){notify('Wait for the current track to finish loading.',true);return false;}
 if(sources.some(s=>s.slots.some(Boolean)||activity(s))){
   return await ask(`${eject?'Unload':'Replace'} ${sources.map(s=>s.label).join(' and ')}?`,'This stops playback on these decks and clears their loop pads. Your original audio files will not change.',eject?'Unload':'Replace');
 }
 return true;
}
async function install(s,m,g){
 if(g!==s.generation)return;
 s.message='Preparing audio…';s.decoding=true;refresh(s);
 await mixer.load(s.i,m);
 if(g!==s.generation)return;
 Object.assign(s,{manifest:m,source:null,key:m.key||'',bpm:Number(m.bpm)||120,offset:Number(m.offset)||0,zoom:1,region:null,cue:0,slots:[null,null,null],edited:false,error:'',message:''});
 const nd=deck(s);nd.bpm=s.bpm;nd.offset=s.offset;
 nd.setGain(s.gain);mixer.setRoute(s.i,s.route);
 for(const [k,v] of Object.entries(s.eq))if(k==='filter')nd.setFilter(v);else nd.setEQ(k,v);
 s.stems=Object.fromEntries(nd.stemNames.map(k=>[k,{mute:false,solo:false,level:1}]));
 s.refs.flag.classList.toggle('playing',activity(s));
 buildStems(s);for(let i=0;i<3;i++)paintPad(s,i);
 s.decoding=false;s.busy=false;
 refresh(s);
}
function fail(s,g,e){
 if(g!==s.generation)return;
 s.busy=false;s.source=null;s.message='';s.decoding=false;
 s.error=e?.message||'Could not load this track.';
 refresh(s);notify(`${s.label}: ${s.error}`,true);
}
function start(s,text,source){
 stopSplit(s);s.splitNote='';s.noSplit=false;
 const g=++s.generation;
 Object.assign(s,{source,busy:true,decoding:false,message:text,progress:0,error:''});refresh(s);return g;
}
// One on-device model at a time, even when a pair is dropped together.
// Jobs retain their source generation and manifest: no late event can install
// stale stems on an ejected deck or a replacement mix with the same filename.
const pending=[];
let running=null;
function paintSplit(s){
 const holder=$('.split-status',s.root); if(!holder)return;
 const job=s.auto;
 const label=job?.message||s.splitNote||'Full mix ready';
 const progress=$('progress',holder),button=$('button',holder);
 $('.split-state',holder).textContent=label;
 progress.hidden=!job;
 if(job?.completed>0){progress.max=job.total;progress.value=job.completed;}
 else progress.removeAttribute('value');
 button.textContent=job?'Cancel':'Split stems';
 button.dataset.act=job?'cancelSplit':'split';
 button.setAttribute('aria-label',button.textContent+' on '+s.label);
 button.hidden=!!s.noSplit;
 button.disabled=s.busy;
}
function current(j){return j.s.auto===j&&j.s.generation===j.g&&j.s.manifest===j.m}
function finish(j,reason='',permanent=false){
 if(!current(j))return;
 const s=j.s;
 j.worker?.terminate();clearTimeout(j.timer);
 const index=pending.indexOf(j);if(index>=0)pending.splice(index,1);
 if(running===j)running=null;
 s.auto=null;s.splitNote=reason;s.noSplit=permanent;paintSplit(s);
 queueMicrotask(runNext);
}
function stopSplit(s){
 if(s.auto)finish(s.auto,'Split stopped. Full mix ready.');
}
function enqueue(s) {
 if(!live(s)||!s.stems.mix||s.auto||s.busy||!s.manifest?.mix)return;
 const j={s,g:s.generation,m:s.manifest,message:running?'Queued · full mix ready':'Preparing separator…'};
 s.auto=j;s.noSplit=false;pending.push(j);paintSplit(s);runNext();
}
function rejectSize(s) {
 const small=/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||navigator.deviceMemory<=4;
 const limit=small?5:10;
 if(deck(s).duration>limit*60)return 'Full mix only. Split up to '+limit+' min on this device.';
 if(mixer.ctx.sampleRate!==44100)return 'Full mix only. This browser needs 44.1 kHz playback for splitting.';
 return '';
}
async function runNext(){
 if(running||!pending.length)return;
 const j=running=pending.shift(),s=j.s,d=deck(s);
 const limit=rejectSize(s);
 if(limit)return finish(j,limit,true);
 const budget=()=>d.checkSplitCapacity();
 const arm=()=>{clearTimeout(j.timer);j.timer=setTimeout(()=>finish(j,'Split timed out. Full mix ready.'),5*60*1000);};
 try{
  budget();arm();
  j.message='Reading song…';paintSplit(s);
  // Decode the original at the mixer's rate only for the active job. Queued
  // decks retain a file handle and their playable packed mix, not float copies.
  const input=await j.m.mix.arrayBuffer();if(!current(j))return;
  let source=await mixer.ctx.decodeAudioData(input);if(!current(j))return;
  if(source.length!==Math.round(d.duration*44100))throw Error('Track length changed.');
  const l=source.getChannelData(0).slice(),r=source.numberOfChannels>1?source.getChannelData(1).slice():l;
  source=null;
  const w=j.worker=new Worker(new URL('./separator.js?v=sc1',import.meta.url),{type:'module'});
  w.onerror=()=>finish(j,'Couldn’t start the separator. Try a current desktop browser.');
  w.onmessageerror=()=>finish(j,'Split interrupted. Full mix ready.');
  w.onmessage=({data:m})=>{
   if(!current(j))return;
   if(m.type==='progress'){
    arm();
    let message=m.message;
    if(m.total){
     j.began??=performance.now();
     message='Splitting 4 stems…';
     if(m.completed>0){
      const seconds=Math.ceil((performance.now()-j.began)/1000/m.completed*(m.total-m.completed));
      message+=' '+Math.floor(100*m.completed/m.total)+'% · ~'+(seconds<60?seconds+'s':Math.ceil(seconds/60)+'m')+' left';
     }
    }
    Object.assign(j,{message,completed:m.completed,total:m.total});paintSplit(s);return;
   }
   if(m.type==='fail'){finish(j,m.message);return;}
   if(m.type!=='done')return;
   try{
    budget();
    const previous=s.stems.mix;
    d.promote(m.stems);
    s.stems=Object.fromEntries(d.stemNames.map(k=>[k,{...previous,solo:false}]));
    s.manifest.automatic=true;s.manifest.split=true;
    for(let i=0;i<s.slots.length;i++){
     const pad=s.slots[i];if(!pad)continue;
     pad.gains=Object.fromEntries(d.stemNames.map(k=>[k,pad.gains.mix??1]));
     if(popup.open&&sheet.dataset.padOwner===s.label+':'+i)editPad(s,i);
     paintPad(s,i);
    }
    finish(j);buildStems(s);refresh(s);
    notify(s.label+' · Four stems ready.');
   }catch(e){finish(j,e.message||'Couldn’t apply stems. Full mix ready.');}
  };
  w.postMessage({song:[l,r]},l===r?[l.buffer]:[l.buffer,r.buffer]);
 }catch(e){
  finish(j,e.name==='NotSupportedError'?'Full mix only. Use a current desktop browser.':e.message||'Split unavailable. Full mix ready.');
 }
}


async function loadFiles(pairs){
 if(pairs.some(([,file])=>file.size>180*1024*1024))throw Error('Each song must be under 180 MB.');
 if(!await replaceable(pairs.map(([s])=>s)))return;
 await init();
 await Promise.all(pairs.map(async([s,file])=>{
  const g=start(s,'Decoding…',file.name);
  try{
   await install(s,{title:nameOfFile(file),mix:file,key:'',bpm:120,offset:0},g);
   if(g===s.generation)enqueue(s);
  }catch(e){fail(s,g,e);}
 }));
}
async function demos(){
 const targets=state.slice(0,2);
 if(!await replaceable(targets))return;
 await init();
 switchDeck(0);switchDeck(1);
 const generations=targets.map(s=>start(s,'Opening demo…','Demo'));
 let songs;try{songs=await (await import('./demo.js')).renderPair(mixer.ctx);}catch(e){targets.forEach((s,i)=>fail(s,generations[i],e));return;}
 await Promise.all(targets.map(async(s,i)=>{try{await install(s,songs[i],generations[i]);}catch(e){fail(s,generations[i],e);}}));
 if(targets.every(s=>s.manifest?.synthetic))notify('Press Rhythm + keys for a ready-made blend, or mix the pair yourself.');
}
function grid(s){
 const m=s.manifest, d=deck(s), here=d.position;
 sheet.innerHTML=`<form id="grid-form">
  <h2 id="dialog-title">${s.label} · Track setup</h2>
  <p>${m.synthetic?'Demo tempo and key':m.manual||s.edited?'Manual tempo and key':'Set BPM and key. 120 BPM is a starting value, not an estimate.'}</p>
  <div class="fields">
   <label>Original BPM<input required name="bpm" type="number" min="20" max="400" step="any" value="${s.bpm}"></label>
   <label>Original key<select name="key"><option value="">Not sure</option>${keys.map(k=>`<option ${k===transpose(s.key)?'selected':''}>${k}</option>`).join('')}</select></label>
  </div>
  <div class="tools"><button type="button" data-half>÷ 2</button><button type="button" data-twice>× 2</button><button type="button" data-tap>Tap BPM</button></div>
  <div class="fields">
   <label>Grid start · sec<input name="offset" required type="number" step="any" min="0" max="${d.duration}" value="${Math.max(0,s.offset)}"></label>
   <label>Cue · sec<input required name="cue" type="number" min="0" step="any" max="${d.duration}" value="${s.cue}"></label>
  </div>
  <div class="tools"><button type="button" data-anchor>Beat 1 here</button><button type="button" data-cue>Set cue here</button></div>
  <p>“Here” is ${formatTime(here)}, where you opened this panel. Changing the beat grid releases the active deck loop. Saved layers keep their original cuts.</p>
  <div class="buttons"><button type="button" data-close>Cancel</button><button class="accept">Apply</button></div>
 </form>`;
 const f=$('form',sheet),fields=f.elements;
 $('[data-half]',f).onclick=()=>fields.bpm.value=result(fields.bpm)/2;
 $('[data-twice]',f).onclick=()=>fields.bpm.value=result(fields.bpm)*2;
 let taps=[];$('[data-tap]',f).onclick=()=>{const t=performance.now();if(t-taps.at(-1)>2500)taps=[];taps.push(t);taps=taps.slice(-9);if(taps.length>1)fields.bpm.value=(60000*(taps.length-1)/(t-taps[0])).toFixed(2);};
 $('[data-anchor]',f).onclick=()=>fields.offset.value=here;
 $('[data-cue]',f).onclick=()=>fields.cue.value=here;
 $('[data-close]',f).onclick=()=>popup.close();
 f.onsubmit=e=>{
  e.preventDefault();if(!live(s)||s.manifest!==m){popup.close();return;}
  if(result(fields.bpm)!==s.bpm||result(fields.offset)!==s.offset)leaveLoop(s);
  s.bpm=d.bpm=result(fields.bpm);s.offset=d.offset=result(fields.offset);s.key=fields.key.value;s.cue=result(fields.cue);s.edited=true;
  popup.close();refresh(s);
 };
 popup.showModal();
}
async function importStems(s){
 if(!await replaceable([s]))return;
 const choices=stemOrder.slice(0,-1);
 sheet.innerHTML=`<form id="import-form">
   <h2 id="dialog-title">Import stems · ${s.label}</h2>
   <p>Optional: use two to six files of the same duration and start time. For a single song, choose Load instead.</p>
   <div class="fields"><label>Original BPM<input type="number" required step="any" min="20" max="400" name="bpm" placeholder="e.g. 102"></label><label>Key<select name="key"><option value="">Not sure</option>${keys.map(k=>`<option>${k}</option>`).join('')}</select></label></div>
   <label class="choose">Choose stem files<input type="file" required multiple accept="audio/*,.flac,.wav,.mp3,.aiff,.ogg,.m4a" name="files"></label>
   <div class="assignments"></div><p class="problem" role="alert"></p>
   <div class="buttons"><button type="button" data-close>Cancel</button><button class="accept">Load stems</button></div>
 </form>`;
 const f=$('form',sheet),fields=f.elements, input=fields.namedItem('files'),problem=$('.problem',f);
 input.onchange=()=>{
   const fs=[...input.files];problem.textContent='';
   const taken=new Set();
   $('.assignments',sheet).innerHTML=fs.slice(0,6).map(file=>{
    const match=file.name.toLowerCase().match(/drum|bass|guitar|piano|key|vocal|other|percuss/);
    const text=match?.[0];const mapped=({drum:'drums',key:'piano',vocal:'vocals',percuss:'other'})[text]||text;
    const role=choices.includes(mapped)&&!taken.has(mapped)?mapped:choices.find(x=>!taken.has(x));taken.add(role);
    return `<label class="assignment"><span title="${esc(file.name)}">${esc(file.name)}</span><select data-role>${choices.map(k=>`<option value="${k}" ${k===role?'selected':''}>${timbres[k]}</option>`).join('')}</select></label>`;
   }).join('');
   if(fs.length<2||fs.length>6)problem.textContent='Select two to six files.';
 };
 $('[data-close]',f).onclick=()=>popup.close();
 f.onsubmit=safe(async e=>{
   e.preventDefault();const fs=[...input.files],roles=$$('[data-role]',f).map(el=>el.value);
   if(fs.length<2||fs.length>6){problem.textContent='Select two to six files.';return;}
   if(fs.some(f=>f.size>180*1024*1024)||fs.reduce((a,b)=>a+b.size,0)>385*1024*1024){problem.textContent='Choose a smaller set of audio files.';return;}
   if(new Set(roles).size!==roles.length){problem.textContent='Choose a different channel for each file.';return;}
   const m={manual:true,split:true,bpm:result(fields.bpm),key:fields.key.value,title:nameOfFile(fs[0]).replace(/[-_ ]*(drums?|guitar|bass|vocals?|piano|other|keys)$/i,'')||`Deck ${s.label}`,offset:0,stems:{}};
   await init();popup.close();fs.forEach((file,i)=>{m.stems[roles[i]]=file;});
   const g=start(s,'Reading aligned stems…',m.title);
   try{await install(s,m,g);}catch(error){fail(s,g,error);}
 });
 popup.showModal();
}


function waveformEvents(s){
 const canvas=s.refs.wave;let gesture=null;
 function move(e){
   if(!gesture||!live(s))return;
   const v=gesture.view;
   const sec=v.left+clamp((e.clientX-gesture.rect.left)/gesture.rect.width,0,1)*v.length;
   seek(s,sec);
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!live(s)||e.button!==0)return;
   const rect=canvas.getBoundingClientRect(),d=deck(s);
   gesture={rect,view:viewport(d.position,d.duration,e.clientY>rect.bottom-14?1:s.zoom)};
   canvas.setPointerCapture(e.pointerId);move(e);
 });
 canvas.addEventListener('pointermove',e=>{if(gesture&&canvas.hasPointerCapture(e.pointerId))move(e);});
 canvas.addEventListener('lostpointercapture',()=>{gesture=null;});
 canvas.addEventListener('keydown',e=>{
  if(!live(s))return;
  const d=deck(s),step=e.shiftKey?.05:60/s.bpm;
  const t={Home:0,End:d.duration,ArrowLeft:d.position-step,ArrowRight:d.position+step}[e.key];
  if(t!==undefined){e.preventDefault();seek(s,t);}
 });
}
function draw(s){
 const cv=s.refs.wave, d=deck(s),pos=d.position,dur=d.duration;
 const width=cv.clientWidth,height=cv.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
 if(width<1||height<1)return;
 const token=[pos,dur,s.zoom,width,height,ratio,s.bpm,s.offset,s.cue,s.region?.start,s.region?.end].join('|');
 if(token===s.lastDraw&&s.lastSource===s.manifest)return;
 s.lastDraw=token;s.lastSource=s.manifest;
 const ctx=cv.getContext('2d');
 const n=Math.floor(width*ratio),h=Math.floor(height*ratio);
 if(cv.width!==n||cv.height!==h){cv.width=n;cv.height=h;}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
 const {left,length}=viewport(pos,dur,s.zoom),dx=t=>Math.round(width*(t-left)/length);
 const step=60/s.bpm,scale=step*width/length,last=height-16,mid=last/2+3,px=dx(pos);
 ctx.fillStyle='#080f13';ctx.fillRect(0,0,width,height);
 ctx.fillStyle=s.accent+'13';ctx.fillRect(0,0,px,last);
 if(s.region){ctx.fillStyle=s.accent+'40';ctx.fillRect(dx(s.region.start),0,dx(s.region.end)-dx(s.region.start),last);}
 const first=Math.ceil((left-s.offset)/step),end=Math.ceil((left+length-s.offset)/step);
 const every=scale<1.8?16:scale<5?4:1;
 ctx.font='10px ui-monospace, monospace';
 for(let i=first-first%every;i<=end;i+=every){
   const x=dx(s.offset+i*step);
   ctx.fillStyle=i%4===0?'#ffffff37':'#ffffff12';ctx.fillRect(x,0,1,last);
   if(i>=0&&i%4===0&&scale>10){ctx.fillStyle='#b4bec5';ctx.fillText(String(i/4+1),x+3,10);}
 }
 const peaks=d.waveform;
 function bars(t0,span,y,hh,stride,overview=false){
   for(let x=0;x<width;x+=stride){
     const a=(t0+span*x/width)*peaks.length/dur,b=(t0+span*(x+stride)/width)*peaks.length/dur;
     let amp=0;for(let j=Math.floor(a);j<Math.ceil(b)&&j<peaks.length;j++)amp=Math.max(amp,peaks[j]||0);
     const m=Math.max(.5,amp*hh);
     ctx.fillStyle=overview?'#73838d':x<px?s.accent+'90':s.accent;
     ctx.fillRect(x,y-m,stride===1?1:stride-.75,2*m);
   }
 }
 bars(left,length,mid,(last-10)/2,2.25);bars(0,dur,height-7,6,1,true);
 ctx.fillStyle='#edf2ef';ctx.fillRect(clamp(px-1,0,width-2),0,2,last);
 ctx.fillStyle=s.accent;ctx.fillRect(width*pos/dur-1,last+1,2,15);
 if(s.zoom>1){ctx.strokeStyle=s.accent;ctx.strokeRect(width*left/dur,height-14,width*length/dur,13);}
 const mark=dx(s.cue);ctx.fillStyle='#ff7c70';ctx.fillRect(mark,0,2,8);ctx.fillRect(mark,0,7,3);
 const text=formatTime(pos);if(text!==s.refs.clock.textContent){
   s.refs.clock.textContent=text;cv.setAttribute('aria-valuenow',pos.toFixed(3));cv.setAttribute('aria-valuetext',text);
 }
}
function meter(el,peak,stamp){
 const scale=Math.round(level(peak)*1000);
 if(el.level!==scale){
   el.style.setProperty('--lv',scale/10+'%');el.level=scale;
 }
 if(!el.last||stamp-el.last>350){el.last=stamp;el.setAttribute('aria-valuenow',Math.round(20*Math.log10(Math.max(.001,peak||0))));}
}
let last=0;
function tick(now){
 requestAnimationFrame(tick);
 if(now-last<29)return;
 last=now;
 for(const s of state){
   if(s.i>=mode)continue;
   meter(s.refs.meter,deck(s)?.meter||0,now);paintPlay(s);
   if(!live(s)||s.root.hidden)continue;
   draw(s);
   s.slots.forEach((c,j)=>{
     if(c?.on){
       const fraction=clamp((deck(s).clipPosition(j)-c.start)/(c.end-c.start),0,1);
       s.refs.triggers[j].style.setProperty('--play',Math.round(fraction*360)+'deg');
     }
   });
 }
 meter($('#output'),mixer?.meter||0,now);
 if(mixer?.recording)$('#record span').textContent='Stop '+formatTime(mixer.ctx.currentTime-recordStart).split('.')[0];
}
function setCross(v){
 $('#crossfade').value=v;mixer?.setCrossfade(v);
 $('#crossfade').setAttribute('aria-valuetext',v===.5?'Centered':`${Math.round(Math.abs(v-.5)*200)}% ${v<.5?'left':'right'}`);
}
async function toggleRecording(){
 if(saving)return;
 saving=true;
 try{
   await init();const b=$('#record');
   if(!mixer.recording){
     mixer.onRecordingLimit=safe(async()=>{if(mixer.recording)await toggleRecording();});
     await mixer.startRecording();recordStart=mixer.ctx.currentTime;b.setAttribute('aria-pressed','true');
     notify('Recording master output. Stop recording to save a WAV. Limit: 12 minutes.');
   }else{
     const blob=await mixer.stopRecording(),link=$('#last-take'),url=URL.createObjectURL(blob);
     if(link.hasAttribute('href'))URL.revokeObjectURL(link.href);
     link.href=url;link.download=`Stem Deck ${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.wav`;link.hidden=false;
     b.setAttribute('aria-pressed','false');$('span',b).textContent='Record mix';
     link.click();notify('WAV ready. Use Last take if the download didn’t start.');
   }
 }finally{saving=false;}
}
function guide(){
 sheet.innerHTML=`<h2 id="dialog-title">Play Stem Deck</h2>
   <ol>
    <li><b>Start with the demo.</b> Load demo pair, use Rhythm + keys, then Play both. Ride the crossfader between the rhythm section on A and the keyboards and percussion on B.</li>
    <li><b>Drop a song.</b> Play immediately. Drums, bass, vocals and other instruments separate automatically, one song at a time. Audio stays on your device. The first split downloads a 27 MB separator; full songs can take several minutes.</li>
    <li><b>Stems.</b> Cancel keeps the full mix. Split stems retries. Guitar and keys share Other, and some sound may bleed across faders. Import… optionally loads your own files. <a href="./ml/NOTICE.txt" target="_blank" rel="noopener">Model &amp; licenses</a>.</li>
    <li><b>Shape a mix.</b> M mutes; S solos one or more stems. Drag the knobs up or sideways. Double-click a knob or slider to reset it. Left and Right follow the crossfader; Thru bypasses it.</li>
    <li><b>Line up the beat.</b> Click a waveform or scrub the bottom strip to seek. Edit grid corrects BPM, first beat, key and cue. Sync sets tempo and beat phase once against the opposite deck and starts if it’s playing. A live drummer can drift. Match changes pitch by semitones to the other root note, not the chords or major/minor mode.</li>
    <li><b>Loop and layer.</b> Pick a beat count. Tap a blank circle to save the audible stems, or save four beats without an active loop. Change the main mix, then tap the circle again to launch or stop that layer. Tap its beat label to mix the saved parts. Layers keep playing when a deck pauses.</li>
    <li><b>Go further.</b> Four decks adds C and D. The mixer letters show each deck without stopping the others. Record mix captures the master for up to 12 minutes, including silence. Stop recording to download. Reloading loses unsaved loops and deck state.</li>
   </ol>
   <div class="keytable"><kbd>Space</kbd> Play / pause tracks <kbd>Esc</kbd> Stop all tracks and layers <kbd>Q / P</kbd> Left / right playback <kbd>1 2 3</kbd> Left loop pads <kbd>8 9 0</kbd> Right loop pads <kbd>?</kbd> Guide</div>
   <div class="buttons"><button data-close class="accept">Close</button></div>`;
 $('[data-close]',sheet).onclick=()=>popup.close();popup.showModal();
}
function go(){
 popup.addEventListener('close',()=>{delete sheet.dataset.padOwner});
 for(const s of state){assign(s);assignChannel(s);buildStems(s);}
 for(const s of state){for(let n=0;n<3;n++)paintPad(s,n);refresh(s);}
 switchDeck(0);switchDeck(1);
 $('#two').onclick=()=>changeLayout(2);$('#four').onclick=()=>changeLayout(4);
 $('#all').onclick=safe(together);$('#stop').onclick=stopAll;$('#demo').onclick=safe(demos);$('#recipe').onclick=safe(recipe);
 $('#record').onclick=safe(toggleRecording);$('#guide').onclick=guide;
 const master=$('#master');
 const setMaster=()=>{slider(master);$('#master-db').textContent=db(result(master));master.setAttribute('aria-valuetext',db(result(master)));mixer?.setMaster(result(master));};
 master.oninput=setMaster;master.ondblclick=()=>{master.value=.8;setMaster()};setMaster();
 $('#crossfade').oninput=e=>setCross(result(e.target));$('#crossfade').ondblclick=$('#center').onclick=()=>setCross(.5);
 $('#to-a').onclick=()=>setCross(0);$('#to-b').onclick=()=>setCross(1);setCross(.5);
 window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
 window.addEventListener('drop',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
 window.addEventListener('pointerdown',e=>{pointerButton=e.target.closest('button,a');});
 window.addEventListener('keydown',safe(e=>{
    if(e.key==='Tab')pointerButton=null;
    if(popup.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('select,textarea,input:not([type=range])'))return;
    const key=e.key.toLowerCase();
    if(key==='escape'){e.preventDefault();stopAll();return;}
    if(key==='?'){e.preventDefault();guide();return;}
    if(e.code==='Space'&&(e.target===pointerButton||!e.target.matches('button,a'))){e.preventDefault();return together();}
    if(key==='q'||key==='p'){e.preventDefault();state[visible[key==='q'?0:1]].refs.play.click();return;}
    const n='123890'.indexOf(key);if(n>=0){e.preventDefault();state[visible[n<3?0:1]].refs.triggers[n%3].click();}
 }));
 window.addEventListener('beforeunload',e=>{if(mixer?.recording||state.some(s=>s.slots.some(Boolean))){e.preventDefault();e.returnValue='';}});
 requestAnimationFrame(tick);
}
go();
