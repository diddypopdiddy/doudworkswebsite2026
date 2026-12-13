import {RATE,pc,pitchName,hz,mono,wav,demo,chords,smf} from './music.mjs';
const $=id=>document.getElementById(id),audio=$('audio'),roll=$('roll'),g=roll.getContext('2d');
const inputs=['play','back','ahead','speed','mix','seek','loop','setA','setB'];
const MAX=(matchMedia('(pointer:coarse)').matches?300:480);
let state={token:0,len:0,timeline:[],notes:[],bank:{},view:'chords',kind:'demo',status:'',mode:'mix',a:0,b:0,loop:false,rate:1},job=null, picker='song',loading=false, switchCount=0, pendingSeek=null,ac=null, keys=[], events=[],frame=0,oldSelected=null;
const time=t=>{t=Math.floor(Math.max(0,t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const press=(id,v)=>$(id).setAttribute('aria-pressed',String(v));
const say=t=>{if(state.status===t)return;state.status=t;$('status').textContent=t;};
const makeUrl=blob=>URL.createObjectURL(blob);
function closeJob(refresh=true){if(job){job.worker.terminate();clearTimeout(job.timer);job=null;}if(refresh)controls()}
function urlClear(){for(const v of new Set(Object.values(state.bank)))if(v)URL.revokeObjectURL(v)}
function current(){return pendingSeek!==null?pendingSeek:clamp(audio.currentTime||0,0,state.len)}
function controls(){
 const disabled=state.len<=0;
 for(const k of inputs)$(k).disabled=disabled;
 $('mix').disabled=disabled||state.kind==='vocal';
 $('solo').disabled=!state.bank.vocals;
 $('split').hidden=state.kind!=='song'||!!job||!!state.bank.vocals||!state.buffer;
 $('cancel').hidden=!job;
 $('midi').hidden=state.view!=='melody';
 $('midi').disabled=!state.notes.length;
 $('seek').max=String(state.len||1);$('duration').textContent=time(state.len);
 press('mix',state.mode==='mix');press('solo',state.mode==='vocals');press('loop',state.loop);
 $('loop').title=state.loop?'Turn loop off':'Loop between A and B';
 $('span').textContent=time(state.a)+' → '+time(state.b);
}
function setSource(mode,t=0,resume=false){
 const src=state.bank[mode];if(!src)return;
 const wasPlaying=resume, seq=++switchCount;
 state.mode=mode;pendingSeek=t;
 audio.pause(); audio.src=src;audio.preservesPitch=true;audio.playbackRate=state.rate;
 function metadata(){if(seq!==switchCount)return;seek(t);if(wasPlaying)audio.play().catch(()=>say('Press Play to resume.'))}
 if(audio.readyState>=1)metadata();else audio.addEventListener('loadedmetadata',metadata,{once:true});
 if(wasPlaying)audio.play().catch(()=>{}); // preserve the user activation on mobile
 controls();paint();
}
function load({title,len,kind,bank,buffer=null,timeline=[],notes=[]},seq){
 if(seq!==state.token){for(const u of new Set(Object.values(bank)))URL.revokeObjectURL(u);return;}
 closeJob(false);urlClear();Object.assign(state,{len,kind,bank,buffer,timeline,notes,a:0,b:len,loop:false,status:'',view:kind==='vocal'?'melody':'chords'});
 $('track').textContent=title;$('details').textContent=kind==='demo'?'Original demo · 96 BPM':kind==='vocal'?'Isolated vocal · one melody':'Chord estimates · local file';
 press('chordsTab',state.view==='chords');press('notesTab',state.view==='melody');$('soundChord').disabled=true;
 setSource(kind==='vocal'?'vocals':'mix'); eventButtons(); controls();
}
function example(){
 loading=false;
 const seq=++state.token,d=demo();
 load({title:'Original demo',len:d.len,kind:'demo',bank:{mix:makeUrl(wav([d.m],d.rate)),vocals:makeUrl(wav([d.v],d.rate))},timeline:d.c,notes:d.notes},seq);
 say('Play the demo or open a file. Audio stays on this device.');
}
$('demo').onclick=example;
for(const key of ['song','vocal'])$(key).onclick=()=>{picker=key;$('file').value='';$('file').click()};
$('file').onchange=()=>{const f=$('file').files[0];if(f)openFile(f,picker)};
async function openFile(f,kind){
 if(f.size>90*1024*1024){say('This file is over 90 MB. Open a smaller file.');return;}
 const seq=++state.token;loading=true;closeJob();say('Opening the audio on this device…');
 try{
  const ctx=new OfflineAudioContext(2,1,RATE);
  const buffer=await ctx.decodeAudioData(await f.arrayBuffer());
  if(seq!==state.token)return;
  if(buffer.duration<.28)throw new Error('Open at least a half-second of audio.');
  if(buffer.duration>MAX)throw new Error('Open a clip under '+Math.floor(MAX/60)+' minutes on this device.');
  const mix=makeUrl(f);
  load({title:f.name,len:buffer.duration,kind,bank:kind==='vocal'?{vocals:mix}:{mix},buffer:kind==='song'?buffer:null},seq);
  const samples=mono(buffer),secret=()=>seq!==state.token;
  let res;
  if(kind==='song'){
   say('Ready to play · estimating chords…');
   res=await chords(samples,buffer.duration,()=>{},secret);
  }else{
   say('Ready to play · finding melody…');
   res=await window.analyzeVocalPitch(samples,RATE/4,p=>{if(!secret()&&p>=10)say('Finding melody · '+Math.floor(p/10)*10+'%')},secret);
  }
  if(secret())return;
  state[kind==='song'?'timeline':'notes']=res;
  if(kind==='song')say('Chord names are estimates. Select a chord to jump there.');
  else say(res.length?'Melody found. Select a note to jump there.':'No clear notes found. Try a dry, single-voice recording.');
  eventButtons();
 }catch(e){if(seq===state.token)say(e instanceof Error&&/^(Open|This)/.test(e.message)?e.message:'Couldn’t open or analyze that file. Try an MP3 or WAV.')}
 finally{if(seq===state.token){loading=false;controls();paint()}}
}
function stemChannels(s){
 const n=s.left.length-3,l=new Float32Array(n),r=new Float32Array(n);
 for(let i=0;i<n;i++){l[i]=s.left[i+1]*s.scale;r[i]=s.right[i+1]*s.scale}
 return [l,r]
}
$('split').onclick=()=>{
 if(!state.buffer||state.bank.vocals||job)return;
 let worker;try{worker=new Worker(new URL('../stem-deck/separator.js?v=sc1',import.meta.url),{type:'module'})}
 catch{say('Vocal separation couldn’t start. Open an isolated vocal instead.');return;}
 const seq=state.token, b=state.buffer, j={worker,timer:setTimeout(()=>{if(job===j){closeJob();say('Separation timed out. Try a shorter clip or open an isolated vocal.')}},15*60*1000)};
 job=j;controls();say('Loading separator · the mix is ready to play…');
 const fail=t=>{if(job!==j)return;closeJob();say(t)};
 worker.onerror=()=>fail('Vocal separation couldn’t start. Try a current browser.');
 worker.onmessage=async({data})=>{
  if(job!==j||seq!==state.token)return;
  if(data.type==='progress'){say(data.message+' Mix playback stays available.');return;}
  if(data.type==='fail'){fail(data.message);return;}
  if(data.type!=='done')return;
  const stem=data.stems.find(x=>x.name==='vocals');
  if(!stem){fail('No vocal track returned.');return;}
  worker.terminate(); clearTimeout(j.timer);
  say('Vocals ready · finding notes…');
  const ch=stemChannels(stem), v=makeUrl(wav(ch)), proxy={getChannelData:i=>ch[i],numberOfChannels:2};
  state.bank.vocals=v;controls();
  try{
   const notes=await window.analyzeVocalPitch(mono(proxy),RATE/4,p=>{if(job===j&&seq===state.token&&p>=10)say('Finding melody · '+Math.floor(p/10)*10+'%')},()=>job!==j||seq!==state.token);
   if(job!==j||seq!==state.token)return;
   state.notes=notes;closeJob();say(notes.length?'Vocals and melody ready. Switch between Mix and Vocals.':'Vocals isolated; no clear single melody found.');
   eventButtons();controls();paint();
  }catch{if(job===j&&state.token===seq){closeJob();say('Vocals are ready. The melody couldn’t be tracked.');paint()}}
 };
 const l=new Float32Array(b.getChannelData(0)), r=new Float32Array(b.getChannelData(b.numberOfChannels>1?1:0));
 worker.postMessage({song:[l,r]},[l.buffer,r.buffer]);
};
$('cancel').onclick=()=>{closeJob();say(state.bank.vocals?'Melody tracking canceled. Vocals are still available.':'Split canceled. The original is still ready to play.');};
function seek(n){const t=clamp(n,0,state.len);if(audio.readyState>=1){pendingSeek=null;audio.currentTime=t}else pendingSeek=t;paint();}
async function play(){
 if(state.len<=0)return;
 if(!audio.paused){audio.pause();return;}
 if(current()>=state.len-.005)seek(state.loop?state.a:0);
 if(state.loop&&(current()<state.a||current()>=state.b-.01))seek(state.a);
 try{await audio.play()}catch{say('Playback couldn’t start. Try Play again.')}
}
$('play').onclick=play;$('back').onclick=()=>seek(current()-5);$('ahead').onclick=()=>seek(current()+5);
$('seek').oninput=e=>seek(+e.target.value);
$('speed').onchange=e=>{state.rate=+e.target.value; audio.playbackRate=state.rate};
$('mix').onclick=()=>{if(state.mode!=='mix')setSource('mix',current(),!audio.paused)};
$('solo').onclick=()=>{if(state.mode!=='vocals')setSource('vocals',current(),!audio.paused)};
$('setA').onclick=()=>{state.a=Math.max(0,Math.min(current(),state.len-.24));if(state.b<state.a+.24)state.b=Math.min(state.len,state.a+.24);controls();paint()};
$('setB').onclick=()=>{state.b=Math.min(state.len,Math.max(current(),.24));if(state.a>state.b-.24)state.a=Math.max(0,state.b-.24);controls();paint()};
$('loop').onclick=()=>{state.loop=!state.loop;if(state.loop&&(current()<state.a||current()>=state.b-.01))seek(state.a);controls();paint()};
audio.onplay=()=>{const p=$('play');p.setAttribute('aria-label','Pause');p.innerHTML='❚❚ <span>Pause</span>';if(!frame)frame=requestAnimationFrame(tick)};
audio.onpause=()=>{const p=$('play');p.setAttribute('aria-label','Play');p.innerHTML='▶ <span>Play</span>';if(frame)cancelAnimationFrame(frame);frame=0;paint()};
audio.onended=()=>{if(state.loop){seek(state.a);audio.play().catch(()=>{});}};
audio.ontimeupdate=()=>{if(!audio.paused&&state.loop&&current()>=state.b-.025)seek(state.a)};
function tick(){frame=0;if(!audio.paused&&state.loop&&current()>=state.b-.025)seek(state.a);paint();if(!audio.paused)frame=requestAnimationFrame(tick)}
function tab(v){state.view=v;press('chordsTab',v==='chords');press('notesTab',v==='melody');eventButtons();controls();paint()}
$('chordsTab').onclick=()=>tab('chords');$('notesTab').onclick=()=>tab('melody');
$('midi').onclick=()=>{
 if(!state.notes.length)return;
 const u=makeUrl(new Blob([smf(state.notes)],{type:'audio/midi'})),a=document.createElement('a');
 a.href=u;a.download='band-practice-melody.mid';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
};
const chordAt=t=>state.timeline.find(x=>t>=x.t&&t<x.t+x.d);
const noteAt=t=>state.notes.find(x=>t>=x.t&&t<x.t+x.d);
let viewRange=[0,1];
roll.onclick=e=>{if(!state.len)return;const r=roll.getBoundingClientRect(),ratio=clamp((e.clientX-r.x)/r.width,0,1);seek(viewRange[0]+(viewRange[1]-viewRange[0])*ratio)};
function eventButtons(){
 const v=state.view==='chords'?state.timeline:state.notes,list=$('events'),els=[];oldSelected=null;
 for(const x of v){
   const n=document.createElement('button'),s=document.createElement('span');
   n.textContent=state.view==='chords'?x.label:pitchName(x.m);
   s.textContent=time(x.t);n.append(s);n.onclick=()=>seek(x.t+.012);els.push(n);
 }
 events=els;list.replaceChildren(...els);paint();
}
function fill(text,x,y,color='#c9d8ce',size=12){g.fillStyle=color;g.font='600 '+size+'px ui-monospace,monospace';g.fillText(text,x,y)}
function paint(){
 const len=state.len,t=current(),at=chordAt(t),note=noteAt(t);
 $('time').textContent=time(t);if(document.activeElement!==$('seek'))$('seek').value=String(t);
 const tag=at?.label??'–';$('chordNow').textContent=tag;$('soundChord').disabled=!at?.tones?.length;
 for(const a of keys){a.el.classList.toggle('chord',at?.tones?.includes(a.m%12)||false);a.el.classList.toggle('sung',note?.m===a.m)}
 const v=state.view==='chords'?state.timeline:state.notes,active=state.view==='chords'?at:note,selected=events[v.indexOf(active)];
 if(selected!==oldSelected){oldSelected?.classList.remove('current');oldSelected=selected;selected?.classList.add('current');
  if(selected&&!audio.paused){const p=$('events');if(selected.offsetLeft+selected.offsetWidth>p.scrollLeft+p.clientWidth||selected.offsetLeft<p.scrollLeft)p.scrollLeft=Math.max(0,selected.offsetLeft-90)}
 }
 const empty=$('empty');
 empty.hidden=!!v.length;
 empty.textContent=state.view==='chords'?'Open a song to see chord estimates.':state.kind==='song'?'Isolate the vocals to see one melody.':'No clear melody detected.';
 const w=roll.clientWidth,h=roll.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!w||!h)return;
 if(roll.width!==Math.round(w*dpr)||roll.height!==Math.round(h*dpr)){roll.width=Math.round(w*dpr);roll.height=Math.round(h*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const page=Math.min(len||1,w<520?10:18),a=clamp(t-page*.22,0,(len||1)-page),b=a+page;
 viewRange=[a,b];const x=s=>(s-a)*w/page;
 const dx=page>13?2:1;
 for(let j=Math.ceil(a/dx)*dx;j<b;j+=dx){g.fillStyle='#29372e';g.fillRect(x(j),0,1,h);fill(time(j),x(j)+4,h-9)}
 if(state.loop) {g.fillStyle='#6de4be13';g.fillRect(x(state.a),1,x(state.b)-x(state.a),h-20)}
 if(state.view==='chords'){
  for(const z of v){if(z.t>=b||z.t+z.d<=a)continue;const start=Math.max(0,x(z.t)),end=Math.min(w,x(z.t+z.d)),dy=clamp(24,0,h/4);
   g.fillStyle=active===z?'#466254':'#253f35';g.fillRect(start+1,dy,Math.max(2,end-start-2),h-2*dy-9);
   if(end-start>33)fill(z.label,start+8,dy+39,active===z?'#ffdd8f':'#98ebcb',22);
   if(end-start>95&&z.tones.length)fill(z.tones.map(j=>pc[j]).join('  '),start+8,dy+64,'#bbd9ca');
  }
 }else {
  const shown=v.filter(z=>z.t<b&&z.t+z.d>a);
  const range=shown.map(z=>z.m),lo=Math.min(58,...range)-1,hi=Math.max(lo+13,...range)+1,y=n=>18+(hi-n)*(h-43)/(hi-lo);
  for(let n=lo;n<=hi;n++){g.fillStyle=n%12===0?'#415449':'#26392d';g.fillRect(0,y(n),w,1);if(n%12===0)fill(pitchName(n),3,y(n)-2);}
  for(const z of shown){const start=x(z.t),end=x(z.t+z.d);g.fillStyle=active===z?'#ffd179':'#77dfba';g.fillRect(start,y(z.m)-4,Math.max(3,end-start),7);
   if(end-start>=31)fill(pitchName(z.m),start+3,y(z.m)-6,'#e6f6ed',10);
   if(z.contour?.length){g.beginPath();g.strokeStyle='#fbc171';g.lineWidth=1.2;z.contour.filter(f=>Number.isFinite(f[1])).forEach(([s,n],i)=>{if(i===0)g.moveTo(x(s),y(n));else g.lineTo(x(s),y(n))});g.stroke()}
  }
 }
 if(state.len){g.fillStyle='#f8d080';g.fillRect(clamp(x(t),0,w-1),0,1,h)}
}
const white=[0,2,4,5,7,9,11];let col=0;
function sound(m,d=.42){
 try{if(!ac)ac=new AudioContext();void ac.resume();const end=ac.currentTime,dyn=ac.createGain();
  const o=ac.createOscillator(),harm=ac.createOscillator(),a=ac.createGain();o.type='sine';harm.type='triangle';o.frequency.value=hz(m);harm.frequency.value=2*hz(m);a.gain.value=.13;
  dyn.gain.setValueAtTime(.0001,end);dyn.gain.exponentialRampToValueAtTime(.15*(.08+.92*+$('keysVolume').value),end+.012);
  dyn.gain.exponentialRampToValueAtTime(.0001,end+d);o.connect(dyn);harm.connect(a).connect(dyn);dyn.connect(ac.destination);
  o.start();harm.start();o.stop(end+d+.02);harm.stop(end+d+.02);o.onended=()=>{dyn.disconnect();o.disconnect();harm.disconnect();a.disconnect()};
 }catch{}
 const k=keys.find(x=>x.m===m)?.el;if(k){k.classList.add('on');setTimeout(()=>k.classList.remove('on'),170);}
}
for(let m=48;m<=72;m++){
 const b=document.createElement('button'),w=white.includes(m%12);
 if(w)col++;
 b.className=w?'white':'black';b.setAttribute('aria-label',pitchName(m));b.textContent=w&&m%12===0?pitchName(m):'';
 b.style.gridColumn=String(col);b.style.gridRow='1';
 b.onclick=()=>sound(m);$('piano').append(b);keys.push({m,el:b});
}
$('soundChord').onclick=()=>{const a=chordAt(current());if(!a?.tones?.length)return;for(const k of a.tones)sound(48+k,.72);};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('button, input, select, textarea, a, [contenteditable]'))return;
 if(e.code==='Space'){e.preventDefault();play();return;}
 const keyMap='awsedftgyhujkolp';const i=keyMap.indexOf(e.key?.toLowerCase());if(i>=0&&e.key.length===1){sound(60+i);e.preventDefault()}
});
window.addEventListener('pagehide',()=>{if(ac)void ac.suspend()});
new ResizeObserver(()=>paint()).observe($('rollBox'));example();
for(const id of ['demo','song','vocal','chordsTab','notesTab'])$(id).disabled=false;
