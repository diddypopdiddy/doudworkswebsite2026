
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const num=(n,fallback)=>Number.isFinite(Number(n))?Number(n):fallback;
const int=(v,l,h,f)=>Math.round(clamp(num(v,f),l,h));
const dnames={36:'Kick',38:'Snare',42:'Closed hat',46:'Open hat',45:'Tom',39:'Clap',50:'High tom'};
const dk={36:'kick',38:'snare',42:'hat',46:'hat',45:'tom',39:'snare',50:'tom'};
const drums=[36,38,42,46,45,39,50];
const keynames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const keys={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
const harmonies={none:[0],octave:[0,12],fifth:[0,7],major:[0,4,7],minor:[0,3,7]};
const pats={drums:{studio:'Studio kit',dust:'Dust kit',808:'808 kit'},melody:{keys:'Electric keys',bass:'Soft bass',pluck:'Pluck',synth:'Warm synth'}};
const types=['drums','melody'];
const limits={seconds:30,bytes:24*1024*1024,notes:300};
const nameOf=m=>keynames[(m%12+12)%12]+(Math.floor(m/12)-1);
const safe=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const own=(o,k)=>Object.hasOwn(o,k);
const uid=()=>++serial;
const track=(k)=>({notes:[],name:'',patch:k==='drums'?'studio':'keys',snap:'off',strength:100,scale:'chromatic',root:0,harmony:'none',mute:false,tempo:null,tempoConfidence:0,lead:0,source:null,pending:null,duration:0});
let kind='drums', bpm=100, tracks={drums:track('drums'),melody:track('melody')},serial=0,history=[],selected=null;
let audio=null,playing=null,original=null,loop=false,metro=false,recording=null,waiting=false,busy=false,exporting=false,drag=null,suppressClick=false;
let nextFile='drums',micAttempt=null;
function micStatus(msg,alert=false){const x=$('#mic-feedback');x.hidden=!msg;x.textContent=msg||'';x.classList.toggle('problem',alert);}
const clipSource=t=>t.pending?.source||t.source;
const clipDuration=t=>t.pending?.duration??t.duration;
const active=()=>tracks[kind];
const status=msg=>{$('#status').textContent=msg;};
const reportCount=(n,k)=>n+' '+(k==='drums'?'hit':'note')+(n===1?'':'s');
const notesCount=()=>types.reduce((tot,k)=>tot+tracks[k].notes.length,0);
const setPress=(el,on)=>el.setAttribute('aria-pressed',String(on));
const option=(value,label,active)=>'<option value="'+safe(value)+'"'+(String(value)===String(active)?' selected':'')+'>'+safe(label)+'</option>';
function getAudio(){
 if(audio)return audio;
 const C=window.AudioContext||window.webkitAudioContext;
 if(!C)throw Error('This browser doesn’t support local audio. Try Brave or Chrome.');
 audio=new C();return audio;
}
async function startAudio(){const a=getAudio();if(a.state!=='running')await a.resume();return a;}
function checkpoint(){
 history.push({kind,bpm,tracks:Object.fromEntries(types.map(k=>[k,{...tracks[k],notes:tracks[k].notes.map(n=>({...n}))}]))});
 if(history.length>9)history.shift();
}
function restore(){
 if(!history.length)return;
 stop();stopSource();const h=history.pop();kind=h.kind;tracks=h.tracks;bpm=h.bpm;selected=null;render();status('Last change undone.');
}
const beat=()=>60/bpm;
function inScale(m,t){
 if(t.scale==='chromatic'||!keys[t.scale])return m;
 const scale=keys[t.scale];
 const diff=x=>(x-t.root+120)%12;
 for(let j=0;j<7;j++){
  if(scale.includes(diff(m-j)))return m-j;
  if(scale.includes(diff(m+j)))return m+j;
 }
 return m;
}
function effective(n,k,layer=false){
 const t=tracks[k],g=Number(t.snap)*beat();
 const at=t.snap==='off'||!g?n.time:n.time+(Math.round(n.time/g)*g-n.time)*t.strength/100;
 const midi=k==='melody'?inScale(n.midi,t):n.midi;
 const intervals=k==='melody'&&layer?harmonies[t.harmony]||[0]:[0];
 return intervals.filter(x=>midi+x<=127).map(x=>({...n,midi:midi+x,time:Math.max(0,at),velocity:Math.max(1,Math.round(n.velocity*(x ? .65 : 1)))}));
}
const kitTail=k=>tracks[k].patch==='808'?1.5:.65;
const output=(k,layer=true)=>tracks[k].notes.flatMap(n=>effective(n,k,layer)).sort((a,b)=>a.time-b.time||a.midi-b.midi);
function bars(){
 const last=Math.max(0,...types.flatMap(k=>output(k,false).map(n=>n.time+(k==='drums'?0.055:n.duration))));
 return clamp(Math.ceil((last-.001)/(beat()*4)),1,80);
}
function normalizeDetected(raw,k){
 if(!Array.isArray(raw))return [];
 return raw.filter(x=>x&&Number.isFinite(x.time)&&x.time>=0&&x.time<=limits.seconds&&Number.isFinite(x.midi))
  .sort((a,b)=>a.time-b.time).slice(0,limits.notes).map(x=>{
    const m=int(x.midi,0,127,k==='drums'?36:60),midi=k==='drums'&&!own(dnames,m)?42:m;
    const v=num(x.velocity,84);
    return {id:uid(),midi,time:x.time,duration:clamp(num(x.duration,k==='drums'?.08:.35),.035,10),
     velocity:int(v>0&&v<1?v*127:v,1,127,84),confidence:clamp(num(x.confidence,1),0,1),
     kind:k==='drums'?dk[midi]:'melody',...Number.isFinite(x.hz)&&x.hz>0?{hz:x.hz}:{},...Number.isFinite(x.cents)?{cents:x.cents}:{}};
  });
}
function analyzeClip(buffer,k,label){
 if(buffer.duration>limits.seconds+.20)throw Error('Keep takes under 30 seconds, then try again.');
 const mono=new Float32Array(buffer.length);
 for(let i=0;i<buffer.numberOfChannels;i++){
  const a=buffer.getChannelData(i);
  for(let j=0;j<a.length;j++)mono[j]+=a[j]/buffer.numberOfChannels;
 }
 const engine=k==='drums'?globalThis.VoiceDrums:globalThis.VoiceMelody;
 if(!engine?.analyze)throw Error('A local analysis file is missing. Open the standalone Voice Takes.html.');
 const report=engine.analyze(mono,buffer.sampleRate)||{};
 const notes=normalizeDetected(report.notes,k);
 if(!notes.length)throw Error(k==='drums'?'No clear hits found. Try separate “boom,” “cha,” and “ts” sounds.':'No clear pitch found. Try humming one steady note at a time.');
 const lead=notes[0].time;
 notes.forEach(n=>n.time=Math.max(0,n.time-lead));
 checkpoint();selected=null;
 tracks[k]={...tracks[k],notes,source:buffer,pending:null,duration:buffer.duration,name:label,lead,
  tempo:Number.isFinite(report.bpm)&&report.bpm>=40&&report.bpm<=220?Math.round(report.bpm):null,
  tempoConfidence:clamp(num(report.bpmConfidence,0),0,1)};
 return notes.length;
}
function wouldReplace(k){return !tracks[k].notes.length||confirm('Replace this '+(k==='drums'?'beatbox':'hum')+' take? The other track stays.');}
function paintWave(){
 const c=$('#wave'),box=c.getBoundingClientRect();
 if(box.width<1||box.height<1)return;
 const ratio=Math.min(devicePixelRatio||1,2);
 const W=Math.floor(box.width*ratio),H=Math.floor(box.height*ratio);
 if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;
 const d=c.getContext('2d');if(!d)return;
 d.fillStyle='#111714';d.fillRect(0,0,W,H);d.lineWidth=ratio;
 d.strokeStyle='#3e4f43';d.beginPath();
 for(let i=0;i<=16;i++){const x=Math.round(i*(W-1)/16)+.5;d.moveTo(x,0);d.lineTo(x,H);}
 d.moveTo(0,H/2+.5);d.lineTo(W,H/2+.5);d.stroke();
 const t=active();let signal=null;
 if(recording?.analyser){
  signal=recording.trace;recording.analyser.getFloatTimeDomainData(signal);
 }else if(clipSource(t))signal=clipSource(t).getChannelData(0);
 d.strokeStyle=kind==='drums'?'#c6e596':'#f0bd84';
 if(signal?.length){
  const columns=Math.max(24,Math.floor(W/2)),series=signal.length;
  d.beginPath();
  for(let i=0;i<columns;i++){
   const a=Math.floor(i*series/columns),b=Math.min(series,Math.max(a+1,Math.floor((i+1)*series/columns))),step=Math.max(1,Math.floor((b-a)/180));
   let min=0,max=0;
   for(let j=a;j<b;j+=step){const x=signal[j];if(x<min)min=x;if(x>max)max=x;}
   const x=i*W/columns,gain=recording?.analyser?2.4:1.35;
   d.moveTo(x,H/2-clamp(max*gain,-1,1)*H*.47);d.lineTo(x,H/2-clamp(min*gain,-1,1)*H*.47+1);
  }
  d.stroke();
  if(!recording&&!t.pending&&t.duration>0){
   d.strokeStyle='#f5ab93';d.globalAlpha=.63;
   t.notes.forEach(n=>{const x=clamp((n.time+t.lead)/t.duration,0,1)*W;d.beginPath();d.moveTo(x,H*.85);d.lineTo(x,H);d.stroke();});
   d.globalAlpha=1;
  }
 }
}
const formatClock=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')+'.'+Math.floor(v*10%10);
function drawClock(){
 const t=active();$('#take-time').textContent=formatClock(recording?Math.max(0,(performance.now()-recording.since)/1000):clipDuration(t));
}
function render(){
 const t=active(),n=t.notes.length;
 $$('[data-track]').forEach(b=>{setPress(b,b.dataset.track===kind);b.disabled=!!recording||waiting||busy;});
 $('#dcount').textContent=tracks.drums.notes.length?reportCount(tracks.drums.notes.length,'drums'):'Drum track';
 $('#mcount').textContent=tracks.melody.notes.length?reportCount(tracks.melody.notes.length,'melody'):'Melody track';
 $('#source-name').textContent=t.pending?.name||t.name||'No take yet';
 $('#source-name').title=t.name||'';
 $('#input-note').textContent=kind==='drums'?'A few crisp hits':'One note at a time';
 $('#take-hint').textContent=kind==='drums'?'Try “boom, ts, cha, ts.”':'Hum a few notes with a breath between them.';
 $('#rec-label').textContent=recording?'Stop recording':waiting?'Cancel mic request':'Record';
 setPress($('#record'),!!recording);$('#record').disabled=busy;
 $('#import').disabled=!!recording||waiting||busy;$('#demo').disabled=!!recording||waiting||busy;
 $('#session-open').disabled=!!recording||waiting||busy;
 $('#session-save').disabled=!notesCount()||!!recording||busy;
 $('#source-play').disabled=!clipSource(t)||!!recording||busy;
 $('#source-play').textContent=original?'Stop original':'Hear original';
 $('#work-title').textContent=kind==='drums'?'Drum notes':'Melody notes';
 $('#patch').innerHTML=Object.entries(pats[kind]).map(([k,v])=>option(k,v,t.patch)).join('');
 $('#bpm').value=bpm;
 $('#tempo-use').hidden=!t.tempo||t.tempo===bpm;
 $('#tempo-use').textContent=t.tempo?'Use '+t.tempo+' BPM':'';
 $('#tempo-use').title=t.tempoConfidence<.5?'Estimated tempo. Check it against playback.':'Apply estimated tempo';
 $('#snap').value=t.snap;$('#strength').value=t.strength;$('#strength-value').textContent=t.strength+'%';$('#strength-field').hidden=t.snap==='off';
 $$('.mel-only').forEach(el=>el.hidden=kind!=='melody');
 $('#scale').value=t.scale;$('#harmony').value=t.harmony;
 $('#key-field').hidden=kind!=='melody'||t.scale==='chromatic';
 $('#key').innerHTML=keynames.map((k,i)=>option(i,k,t.root)).join('');
 setPress($('#mute'),t.mute);$('#mute').textContent=t.mute?'Unmute track':'Mute track';
 setPress($('#loop'),loop);setPress($('#click'),metro);
 $('#play').disabled=!types.some(k=>tracks[k].notes.length&&!tracks[k].mute)||!!recording||busy;
 buttonPlay();
 $('#undo').disabled=!history.length||!!recording||busy;$('#plus').disabled=!!recording||busy||n>=limits.notes;
 $('#clear').disabled=(!n&&!clipSource(t))||!!recording||busy;
 $('#midi').disabled=!n||!!recording||busy;$('#wav-export').disabled=$('#play').disabled||exporting;
 const uncertain=t.notes.filter(q=>q.confidence<.57).length;
 const other=tracks[kind==='drums'?'melody':'drums'];
 $('#stats').textContent=n?reportCount(n,kind)+(uncertain?' · '+uncertain+' to check':'')+(other.notes.length?' · Play mixes both tracks':'')+(kind==='melody'&&t.harmony!=='none'?' · Harmony on':''):'Record a take or try a demo.';
 drawRoll();renderEdit();drawClock();paintWave();
}
function drawRoll(){
 const box=$('#roll'),before=[box.scrollLeft,box.scrollTop],t=active(),B=bars()*4,span=B*beat();
 const rowList=kind==='drums'?drums.slice(0,5).concat(drums.slice(5).filter(m=>t.notes.some(q=>q.midi===m))):(()=>{
  const pitches=output(kind,false).map(n=>n.midi);
  if(!pitches.length)return [67,65,64,62,60,58,55];
  const top=Math.min(127,Math.max(...pitches)+1),bottom=Math.max(0,Math.min(...pitches)-1),ret=[];
  for(let p=top;p>=bottom;p--)if(top-bottom<=15||pitches.includes(p))ret.push(p);
  return ret;
 })();
 box.dataset.track=kind;
 const width=Math.min(14000,Math.max(360,B*68));
 const label=kind==='drums'?'KIT':'PITCH';
 const markers=Array.from({length:B/4},(_,i)=>'<span style="left:'+(i*400/B)+'%">BAR '+(i+1)+'</span>').join('');
 const rows=output(kind,false);
 box.innerHTML='<div class="grid" style="--beats:'+B+';--gridw:'+width+'px"><div class="labels"><div class="ruler-label">'+label+'</div>'+
  rowList.map(m=>'<div class="lane-label">'+safe(kind==='drums'?dnames[m]:nameOf(m))+'</div>').join('')+'</div><div class="lanes"><div class="ruler">'+markers+'</div>'+
  rowList.map(m=>'<div class="lane">'+rows.filter(n=>n.midi===m).map(n=>{
   const nlabel=kind==='drums'?dnames[m]:nameOf(m);
   const when=(n.time/beat()+1).toFixed(2);
   const x=clamp(n.time/span*100,0,99.75), w=clamp((kind==='drums'?.125*beat():n.duration)/span*100,0.5,100-x);
   const check=n.confidence<.57?' · check detection':'';
   return '<button class="hit'+(kind==='melody'?' mel':'')+(check?' flag':'')+'" data-note="'+n.id+'" aria-pressed="'+(selected===n.id)+'" aria-label="'+safe(nlabel+' at beat '+when+check)+'" title="'+safe(nlabel+' · Beat '+when+check)+'" style="left:'+x+'%;width:'+w+'%">'+safe(kind==='melody'&&w>4?nameOf(n.midi):'')+'</button>';
  }).join('')+'</div>').join('')+'<div class="cursor" hidden></div>'+
  (!t.notes.length?'<div class="roll-empty">Your notes go here.</div>':'')+'</div></div>';
 box.scrollLeft=before[0];box.scrollTop=before[1];
}
function renderEdit(){
 const n=active().notes.find(x=>x.id===selected),panel=$('#edit');panel.hidden=!n;
 if(!n){panel.innerHTML='';return;}
 const lab=kind==='drums'?'Drum':'Note';
 const list=kind==='drums'?drums.map(m=>option(m,dnames[m],n.midi)).join(''):Array.from({length:88},(_,i)=>i+21).map(m=>option(m,nameOf(m),n.midi)).join('');
 const nr=kind==='drums'?dnames[n.midi]:nameOf(n.midi);
 const actual=effective(n,kind)[0];
 const label='Edit '+nr;
 const pitch=n.hz&&kind==='melody'?'Detected '+n.hz.toFixed(1)+' Hz'+(Number.isFinite(n.cents)?' · '+(n.cents>0?'+':'')+n.cents.toFixed(0)+' cents':''):'';
 const newName=kind==='melody'&&actual.midi!==n.midi?' · Plays '+nameOf(actual.midi):'';
 panel.innerHTML='<b>'+safe(label)+'</b><label>'+lab+'<select id="edit-pitch">'+list+'</select></label>'+
  '<label>Start (beat)<input id="edit-time" type="number" min="1" max="320" step=".025" value="'+(n.time/beat()+1).toFixed(2)+'"></label>'+
  (kind==='melody'?'<label>Length (beats)<input id="edit-length" type="number" min=".05" max="12" step=".05" value="'+(n.duration/beat()).toFixed(2)+'"></label>':'')+
  '<label>Velocity<input id="edit-velocity" type="number" min="1" max="127" value="'+n.velocity+'"></label>'+
  '<button id="listen-note">Hear note</button><button id="remove-note">Remove</button>'+
  '<small>'+safe(pitch+newName+(n.confidence<.57?' · Check this '+(kind==='drums'?'hit':'note'):'')+(active().snap!=='off'?' · Plays on beat '+(actual.time/beat()+1).toFixed(2):''))+'</small>';
}
function mutate(field,value){
 const n=active().notes.find(x=>x.id===selected);if(!n)return;
 checkpoint();stop();
 if(field==='pitch'){
  const m=int(value,0,127,n.midi);
  n.midi=kind==='drums'&&!own(dnames,m)?n.midi:m;
  if(kind==='drums')n.kind=dk[n.midi];
  n.confidence=1;
 }else if(field==='time')n.time=clamp((num(value,1)-1)*beat(),0,Math.min(120,beat()*319));
 else if(field==='length')n.duration=clamp(num(value,1)*beat(),.045,12);
 else if(field==='velocity')n.velocity=int(value,1,127,n.velocity);
 render();
 const el=$('#edit-'+field);if(el)el.focus();
}
function add(){
 if(active().notes.length>=limits.notes)return;
 checkpoint();stop();const t=active(),last=Math.max(-beat()/4,...t.notes.map(n=>n.time));
 const n={id:uid(),midi:kind==='drums'?36:60,time:clamp(last+beat()/4,0,120),duration:kind==='drums'?.09:beat()/2,kind:kind==='drums'?'kick':'melody',velocity:88,confidence:1};
 t.notes.push(n);selected=n.id;render();$('#edit-pitch')?.focus();
}
function mixer(ac,out,master){
 const g=ac.createGain(),lim=ac.createDynamicsCompressor();
 g.gain.value=master;lim.threshold.value=-5;lim.knee.value=12;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.13;
 g.connect(lim);lim.connect(out);
 return {g,lim};
}
function clickTone(ac,out,when,main){
 const o=ac.createOscillator(),g=ac.createGain();
 o.type='sine';o.frequency.value=main?1320:910;
 g.gain.setValueAtTime(.1,when);g.gain.exponentialRampToValueAtTime(.0005,when+.055);
 o.connect(g);g.connect(out);o.start(when);o.stop(when+.06);
}
function schedule(ac,dest,arr,at,clicks=false,length=0){
 for(const [k,notes] of arr)for(const n of notes)VoiceSound.trigger(ac,dest,n,at+n.time,tracks[k].patch);
 if(clicks)for(let b=0;b<Math.floor(length/beat()+.09);b++)clickTone(ac,dest,at+b*beat(),b%4===0);
}
function buttonPlay(){const b=$('#play');b.innerHTML=playing?'<span aria-hidden="true">■</span> Stop':'<span aria-hidden="true">▶</span> Play';}
function stop(){
 const p=playing;if(!p)return;
 playing=null;clearInterval(p.timer);cancelAnimationFrame(p.raf);
 try{p.g.gain.cancelScheduledValues(audio.currentTime);p.g.gain.setTargetAtTime(0,audio.currentTime,.008);}catch{}
 setTimeout(()=>{try{p.g.disconnect();p.lim.disconnect();}catch{}},90);
 const c=$('.cursor');if(c)c.hidden=true;
 buttonPlay();
}
function stopSource(){
 const o=original;if(!o)return;
 original=null;try{o.stop();}catch{};try{o.disconnect();}catch{};$('#source-play').textContent='Hear original';
}
async function play(){
 if(playing){stop();return;}
 if($('#play').disabled||recording)return;
 stopSource();
 try{
  const ac=await startAudio();if(playing||recording)return;
  const length=beat()*bars()*4;
  const arr=types.filter(k=>!tracks[k].mute&&tracks[k].notes.length).map(k=>[k,output(k)]);
  if(!arr.length)return;
  const mx=mixer(ac,ac.destination,.59),start=ac.currentTime+.105;
  const end=Math.max(length,...arr.flatMap(([k,ns])=>ns.map(n=>n.time+(k==='drums'?kitTail(k):n.duration+.38))));
  const p={...mx,start,length,next:start+length,stopAt:start+end+.06,out:arr,raf:0,timer:0};playing=p;
  schedule(ac,mx.g,arr,start,metro,length);buttonPlay();
  p.timer=setInterval(()=>{
   if(playing!==p)return;
   if(loop){while(p.next<ac.currentTime+.165){schedule(ac,mx.g,arr,p.next,metro,length);p.next+=length;}}
   else if(ac.currentTime>=p.stopAt){stop();}
  },45);
  const frame=()=>{
   if(playing!==p)return;
   const c=$('.cursor'),time=Math.max(0,ac.currentTime-start);
   if(c){c.hidden=false;c.style.left=(100*(loop?time%length:Math.min(time,length))/length)+'%';}
   p.raf=requestAnimationFrame(frame);
  };
  frame();
 }catch(e){stop();status(e.message||'Couldn’t start audio.');}
}
async function hearOne(){
 const n=active().notes.find(x=>x.id===selected);if(!n||recording)return;
 try{const ac=await startAudio(),mx=mixer(ac,ac.destination,.44);
  schedule(ac,mx.g,[[kind,effective(n,kind,true).map(v=>({...v,time:0,duration:Math.min(v.duration,.65)}))]],ac.currentTime+.02);
  setTimeout(()=>{try{mx.g.disconnect();mx.lim.disconnect();}catch{}},1800);
 }catch(e){status(e.message);}
}
async function hearSource(){
 if(original){stopSource();return;}
 if(!clipSource(active())||recording)return;
 stop();
 try{
  const ac=await startAudio(),t=active();
  const src=ac.createBufferSource(),g=ac.createGain();g.gain.value=.56;src.buffer=clipSource(t);
  src.connect(g);g.connect(ac.destination);original=src;
  src.onended=()=>{if(original===src){original=null;$('#source-play').textContent='Hear original';}try{g.disconnect();}catch{}};
  src.start(ac.currentTime+.02);$('#source-play').textContent='Stop original';
 }catch(e){status(e.message);}
}
function micFrame(o){
 if(recording!==o)return;
 drawClock();paintWave();
 if(o.trace){
  let peak=0;for(const v of o.trace)peak=Math.max(peak,Math.abs(v));
  o.peak=Math.max(o.peak,peak);
  const level=$('#mic-level');
  if(level){
   const pct=Math.round(Math.min(1,Math.sqrt(peak)*1.7)*100);
   level.style.setProperty('--level',pct+'%');
   level.setAttribute('aria-valuenow',pct);
  }
 }
 o.raf=requestAnimationFrame(()=>micFrame(o));
}
function release(o){
 clearTimeout(o.auto);cancelAnimationFrame(o.raf);
 for(const node of [o.input,o.analyser,o.pcm,o.sink])try{node?.disconnect();}catch{}
 if(o.pcm)o.pcm.onaudioprocess=null;
 o.stream?.getTracks().forEach(t=>t.stop());
 $('#mic-level').hidden=true;
}
function inspectTake(b,k,name,fromMic){
 if(b.numberOfChannels>8)throw Error('Use a mono or stereo recording.');
 try{
  const n=analyzeClip(b,k,name);
  if(fromMic)micStatus('Recorded '+b.duration.toFixed(1)+'s. '+reportCount(n,k)+' found.');
  status(reportCount(n,k)+' found. Press Play, or click a note to edit it.');
 }catch(e){
  if(b.duration<=limits.seconds+.20){
   tracks[k].pending={source:b,duration:b.duration,name:name+' · unconverted'};
   let peak=0;const buf=b.getChannelData(0);for(let j=0;j<buf.length;j++)peak=Math.max(peak,Math.abs(buf[j]));
   const msg='Recorded '+b.duration.toFixed(1)+'s. '+(peak<.009?'The mic signal was very quiet. ':'No clear '+(k==='drums'?'hits':'notes')+' detected. ')+'Use Hear original to check.';
   micStatus(msg,true);
  }
  status(e.message||'Couldn’t analyze this take.');
 }
}
async function takeAudio(blob,k,name,fromMic=false){
 waiting=false;busy=true;render();status('Listening for '+(k==='drums'?'drum hits…':'notes…'));
 try{
  if(!blob||blob.size===0)throw Error('Nothing was recorded. Try again or load a saved audio clip.');
  if(blob.size>limits.bytes)throw Error('That file is too large. Use a short clip under 24 MB.');
  const ac=getAudio();
  const b=await ac.decodeAudioData(await blob.arrayBuffer());
  inspectTake(b,k,name,fromMic);
 }catch(e){status(e instanceof DOMException&&e.name==='EncodingError'?'Couldn’t read that audio. Try a WAV, MP3, M4A or WebM your browser can play.':e.message||'Couldn’t read this take.');}
 finally{busy=false;render();}
}
function micError(e){
 if(!window.isSecureContext)return 'This preview can’t use the mic. Open Voice Takes in a normal browser tab.';
 if(e.name==='NotAllowedError'||e.name==='SecurityError'){
  if(window.top!==window.self)return 'This embedded preview blocks the mic. Open Voice Takes in Brave or Chrome outside ChatGPT.';
  return 'Microphone blocked. Allow it in this tab, and check macOS System Settings → Privacy & Security → Microphone.';
 }
 if(e.name==='NotFoundError')return 'No input device was available. Check macOS System Settings → Sound → Input, then try again.';
 if(e.name==='NotReadableError'||e.name==='AbortError')return 'The browser couldn’t start your mic. Check the selected input and whether another app is using it.';
 return e.message||'Couldn’t open your microphone.';
}
function takePcm(o,k,name){
 const count=o.chunks.reduce((total,c)=>total+c.length,0);
 if(count<o.ac.sampleRate*.06)return false;
 const b=o.ac.createBuffer(1,count,o.ac.sampleRate),channel=b.getChannelData(0);let j=0,peak=0;
 for(const c of o.chunks){channel.set(c,j);j+=c.length;for(const v of c)peak=Math.max(peak,Math.abs(v));}
 if(peak<.001&&o.pieces.length)return false;
 busy=true;render();
 try{inspectTake(b,k,name,true);}catch(e){micStatus(e.message,true);}
 finally{busy=false;render();}
 return true;
}
function endRecording(o){
 if(o.finished)return;o.finished=true;
 release(o);
 if(recording!==o)return;
 recording=null;
 const label=o.kind==='drums'?'Mic · Beatbox':'Mic · Hum';
 if(takePcm(o,o.kind,label))return;
 if(o.pieces.length){takeAudio(new Blob(o.pieces,{type:o.r?.mimeType||'audio/webm'}),o.kind,label,true);return;}
 micStatus('Mic stopped before audio arrived. Try a longer take or check the selected input.',true);
 status('No audio was saved. You can also use Load audio.');render();
}
function stopRecording(o){
 micStatus('Saving your take…');
 if(o.r&&o.r.state!=='inactive'){
  try{o.r.stop();if(!o.finished){clearTimeout(o.auto);o.auto=setTimeout(()=>endRecording(o),1200);}return;}catch{}
 }
 endRecording(o);
}
async function record(){
 if(recording){stopRecording(recording);return;}
 if(waiting){if(micAttempt)micAttempt.canceled=true;micAttempt=null;waiting=false;micStatus('Mic request canceled.');render();return;}
 if(busy)return;
 const k=kind;stop();stopSource();
 const deniedByFrame=window.top!==window.self&&(document.permissionsPolicy||document.featurePolicy)?.allowsFeature?.('microphone')===false;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||deniedByFrame){
  const msg='This preview can’t use the mic. Open Voice Takes in a normal Brave or Chrome tab, or load a voice memo.';
  micStatus(msg,true);status(msg);return;
 }
 // Request capture during the original click. Starting Web Audio first can
 // stall in embedded browsers, where autoplay waits for its own permission.
 const ticket={};micAttempt=ticket;
 let stream=null,o=null,ac=null;
 try{
  const request=navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:{ideal:1}}});
  try{ac=getAudio();if(ac.state!=='running')ac.resume().catch(()=>{});}catch{}
  waiting=true;micStatus('Check the browser’s mic permission prompt.');render();
  stream=await request;
  if(micAttempt!==ticket){stream.getTracks().forEach(t=>t.stop());return;}
  micAttempt=null;
  o={kind:k,ac,stream,r:null,pieces:[],chunks:[],since:performance.now(),input:null,analyser:null,trace:null,pcm:null,pcmReady:false,sink:null,peak:0,auto:0,raf:0,finished:false};
  if(ac){
   try{
    o.input=ac.createMediaStreamSource(stream);
    o.analyser=ac.createAnalyser();o.analyser.fftSize=2048;o.trace=new Float32Array(o.analyser.fftSize);
    o.input.connect(o.analyser);
    if(typeof ac.createScriptProcessor==='function'){
     o.pcm=ac.createScriptProcessor(2048,1,1);o.sink=ac.createGain();o.sink.gain.value=0;
     o.pcm.onaudioprocess=e=>{
      if(recording!==o)return;
      if(o.chunks.length*2048<ac.sampleRate*29.6)o.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
     };
     o.input.connect(o.pcm);o.pcm.connect(o.sink);o.sink.connect(ac.destination);o.pcmReady=true;
    }
   }catch{}
  }
  if(typeof MediaRecorder==='function'){
   try{
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'].find(v=>MediaRecorder.isTypeSupported(v));
    const r=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
    r.ondataavailable=e=>{if(e.data.size)o.pieces.push(e.data);};
    r.onstop=()=>endRecording(o);
    r.onerror=()=>{o.r=null;if(!o.pcmReady)endRecording(o);};
    r.start(160);o.r=r;
   }catch{}
  }
  if(!o.r&&!o.pcmReady)throw Error('This browser can’t capture mic audio. Open in Brave/Chrome or load a voice memo.');
  waiting=false;recording=o;
  o.auto=setTimeout(()=>stopRecording(o),29300);
  $('#mic-level').hidden=false;
  micStatus('Mic on. Make a sound, then click Stop recording.');status('Recording…');render();micFrame(o);
 }catch(e){
  if(o)release(o);else stream?.getTracks().forEach(t=>t.stop());
  if(ticket.canceled||micAttempt&&micAttempt!==ticket)return;
  micAttempt=null;waiting=false;recording=null;render();
  const msg=micError(e);micStatus(msg,true);status(msg);
 }
}
function example(k){
 // The standalone demos run through the same analysis as real takes, not prewritten MIDI.
 if(k==='drums'&&typeof drumExample==='function'){
  const fx=drumExample(24000);
  const b=getAudio().createBuffer(1,fx.samples.length,fx.sampleRate);
  b.getChannelData(0).set(fx.samples);return b;
 }
 const sr=24000,notes=k==='drums'?[
  [.25,36],[.54,42],[.875,38],[1.17,42],[1.50,36],[1.78,45],[2.109,38],[2.45,42],
  [2.75,36],[3.08,42],[3.39,38],[3.68,42],[3.99,36],[4.15,42],[4.35,36],[4.63,38],
  [4.97,42]]:[[.25,60,.42],[.8,64,.42],[1.35,67,.40],[1.91,69,.42],[2.46,67,.41],[3.0,64,.42],[3.56,62,.40],[4.11,60,.65]];
 const b=getAudio().createBuffer(1,Math.ceil(sr*5.5),sr),v=b.getChannelData(0);
 let seed=420193;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296*2-1;};
 let lp=0;
 for(let i=0;i<v.length;i++)v[i]=rnd()*.00085;
 for(const [at,m,d] of notes){
  const start=Math.floor(at*sr),dur=d??(m===42?.07:.17);
  for(let i=0;i<dur*sr&&i+start<v.length;i++){
   const t=i/sr,a=Math.min(1,t/(k==='drums'?.002:.036)),r=Math.min(1,(dur-t)/(k==='drums'?.012:.06));let signal;
   const q=rnd();lp+=(q-lp)*.23;
   if(k==='drums'){
    const low=Math.sin(2*Math.PI*(59*t+14*(1-Math.exp(-17*t))/17));
    const mid=Math.sin(2*Math.PI*191*t)+.28*Math.sin(2*Math.PI*406*t);
    signal=m===36?.68*low*Math.exp(-28*t)+.05*lp*Math.exp(-90*t):
     m===38?.31*mid*Math.exp(-44*t)+.57*(q-.64*lp)*Math.exp(-28*t):
     m===45?.42*Math.sin(2*Math.PI*(127*t+19*(1-Math.exp(-10*t))*.1))*Math.exp(-27*t)+.025*lp:
     .49*(q-lp)*Math.exp(-54*t);
   }else{
    const hz=440*2**((m-69)/12);
    const ph=2*Math.PI*(hz*t+hz*.003*Math.sin(2*Math.PI*5*t)/(2*Math.PI*5));
    signal=.47*Math.sin(ph)+.20*Math.sin(2*ph+.3)+.075*Math.sin(3*ph)+.038*lp;
   }
   v[i+start]=clamp(v[i+start]+a*r*signal,-.93,.93);
  }
 }
 return b;
}
async function demo(){
 if(!wouldReplace(kind))return;
 const k=kind;stop();stopSource();busy=true;render();
 try{const n=analyzeClip(example(k),k,k==='drums'?'Demo · Boom, ts, cha':'Demo · Hum');if(tracks[k].tempo===null&&k==='drums'){tracks[k].tempo=96;tracks[k].tempoConfidence=1;}status('Demo analyzed: '+reportCount(n,k)+'. Press Play.');}
 catch(e){status(e.message);}
 finally{busy=false;render();}
}
function download(data,type,name){
 const url=URL.createObjectURL(new Blob([data],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function saveMidi(){
 const notes=output(kind);
 if(!notes.length)return;
 try{download(VoiceSound.midi(notes,bpm,{drums:kind==='drums',patch:active().patch}),'audio/midi','Voice Takes - '+(kind==='drums'?'Beatbox':'Hum')+'.mid');status('MIDI exported for this track.');}
 catch(e){status('Couldn’t export MIDI: '+e.message);}
}
async function saveWav(){
 if(exporting||!types.some(k=>!tracks[k].mute&&tracks[k].notes.length))return;
 const arr=types.filter(k=>!tracks[k].mute&&tracks[k].notes.length).map(k=>[k,output(k)]);
 const tail=Math.max(0,...arr.flatMap(([k,ns])=>ns.map(n=>n.time+(k==='drums'?kitTail(k):n.duration+.42))));
 const len=Math.max(beat()*bars()*4,tail)+.08;
 if(len>150){status('That mix is too long to render. Export MIDI instead or use a shorter take.');return;}
 try{
  exporting=true;render();status('Rendering the mix…');
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  const ac=new O(2,Math.ceil(len*44100),44100),mx=mixer(ac,ac.destination,.65);
  schedule(ac,mx.g,arr,0,false,len);
  const b=await ac.startRendering();
  download(VoiceSound.wav(b),'audio/wav','Voice Takes - Mix.wav');status('WAV mix exported. It includes both unmuted tracks, without the click.');
 }catch(e){status('Couldn’t render WAV: '+e.message);}
 finally{exporting=false;render();}
}
function saveSession(){
 const exported=Object.fromEntries(types.map(k=>{const {source,pending,...t}=tracks[k];return [k,t];}));
 download(JSON.stringify({app:'voice-takes',version:1,bpm,kind,loop,metro,tracks:exported},null,2),'application/json','Voice Takes.vti.json');
 status('Session saved. The recorded voice stays in this tab.');
}
function importSession(x){
 if(!x||x.app!=='voice-takes'||x.version!==1||!x.tracks)throw Error('This isn’t a Voice Takes session.');
 const parsed={};
 for(const k of types){
  const d=x.tracks[k];if(!d||!Array.isArray(d.notes)||d.notes.length>limits.notes)throw Error('That session has invalid tracks.');
  const t=track(k);t.name=String(d.name??'').slice(0,80);t.notes=normalizeDetected(d.notes,k);
  // Manually edited sessions can place notes past the original 30-second voice file.
  if(d.notes.some(n=>n&&n.time>30)){
   if(d.notes.some(n=>!n||!Number.isFinite(n.time)||n.time>120||n.time<0))throw Error('That session has invalid note timing.');
   const late=d.notes.filter(n=>n.time>30);
   late.forEach(n=>{const m=normalizeDetected([{...n,time:0}],k)[0];if(m)t.notes.push({...m,time:n.time});});
   t.notes.sort((a,b)=>a.time-b.time);
  }
  t.patch=own(pats[k],d.patch)?d.patch:t.patch;
  t.snap=['off','1','0.5','0.25','.3333333333'].includes(d.snap)?d.snap:'off';
  t.strength=int(d.strength,0,100,100);t.scale=own(keys,d.scale)?d.scale:'chromatic';t.root=int(d.root,0,11,0);
  t.harmony=own(harmonies,d.harmony)?d.harmony:'none';t.mute=d.mute===true;
  t.duration=clamp(num(d.duration,0),0,limits.seconds);t.tempo=Number.isFinite(d.tempo)?int(d.tempo,40,220,100):null;
  parsed[k]=t;
 }
 if(notesCount()&&!confirm('Open this session and replace your current notes? You can undo.'))return;
 stop();stopSource();checkpoint();tracks=parsed;bpm=int(x.bpm,40,220,100);kind=types.includes(x.kind)?x.kind:'drums';
 loop=!!x.loop;metro=!!x.metro;selected=null;render();status('Session opened. Notes and sounds restored.');
}
function setting(el){
 const t=active(),id=el.id,val=el.value;checkpoint();stop();
 if(id==='bpm')bpm=int(val,40,220,bpm);
 else if(id==='strength')t.strength=int(val,0,100,100);
 else if(id==='key')t.root=int(val,0,11,0);
 else if(id==='patch'||id==='snap'||id==='scale'||id==='harmony')t[id]=val;
 render();$('#'+id)?.focus();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.track){if(kind!==b.dataset.track){stopSource();kind=b.dataset.track;selected=null;micStatus(tracks[kind].pending?'Your take is saved in this tab. Use Hear original to listen.':'');render();}return;}
 if(b.dataset.note){if(suppressClick){suppressClick=false;return;}selected=Number(b.dataset.note);drawRoll();renderEdit();$('#roll [data-note="'+selected+'"]')?.focus({preventScroll:true});return;}
 switch(b.id){
  case 'record':record();break;
  case 'import':if(wouldReplace(kind)){nextFile=kind;micStatus('');$('#file').click();}break;
  case 'demo':micStatus('');demo();break;
  case 'source-play':hearSource();break;
  case 'play':play();break;
  case 'loop':loop=!loop;setPress(b,loop);break;
  case 'click':metro=!metro;setPress(b,metro);if(playing){stop();play();}break;
  case 'tempo-use':checkpoint();stop();bpm=active().tempo||bpm;render();status('Tempo set to '+bpm+' BPM.');break;
  case 'mute':checkpoint();stop();active().mute=!active().mute;render();break;
  case 'plus':add();break;
  case 'undo':restore();break;
  case 'clear':
   if(confirm('Clear this track? The other track stays.')){checkpoint();stop();stopSource();tracks[kind]={...track(kind),patch:active().patch};selected=null;render();status('Track cleared.');}break;
  case 'listen-note':hearOne();break;
  case 'remove-note':if(selected!==null){checkpoint();stop();active().notes=active().notes.filter(n=>n.id!==selected);selected=null;render();$('#roll').focus();}break;
  case 'midi':saveMidi();break;
  case 'wav-export':saveWav();break;
  case 'session-save':saveSession();break;
  case 'session-open':$('#session').click();break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='strength')$('#strength-value').textContent=e.target.value+'%';});
document.addEventListener('change',async e=>{
 const el=e.target,id=el.id;
 if(id==='file'){const f=el.files[0];el.value='';if(f){stop();stopSource();await takeAudio(f,nextFile,f.name.slice(0,80));}}
 else if(id==='session'){const f=el.files[0];el.value='';if(f)try{if(f.size>1500000)throw Error('That session file is too large.');importSession(JSON.parse(await f.text()));}catch(err){status(err.message||'Couldn’t open the session.');}}
 else if(['bpm','strength','key','patch','snap','scale','harmony'].includes(id))setting(el);
 else if(id.startsWith('edit-'))mutate(id.slice(5),el.value);
});
const rolls=$('#roll');
rolls.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-note]');if(!el||e.button!==0||recording||busy)return;
 suppressClick=false;
 const n=active().notes.find(x=>x.id===Number(el.dataset.note));if(!n)return;
 drag={el,n,x:e.clientX,left:parseFloat(el.style.left),id:e.pointerId,width:el.closest('.lanes').getBoundingClientRect().width,moved:false};
 el.setPointerCapture(e.pointerId);
});
rolls.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>4||drag.moved){
  drag.moved=true;drag.el.style.left=clamp(drag.left+100*dx/drag.width,0,99.75)+'%';
 }
});
rolls.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;
 if(!d.moved)return;
 checkpoint();stop();
 const elapsed=(e.clientX-d.x)/d.width*bars()*4*beat();
 d.n.time=clamp(d.n.time+elapsed,0,120);selected=d.n.id;suppressClick=true;
 render();$('#roll [data-note="'+selected+'"]')?.focus({preventScroll:true});setTimeout(()=>suppressClick=false,80);
});
rolls.addEventListener('pointercancel',()=>{if(drag){drag.el.style.left=drag.left+'%';drag=null;}});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.repeat)return;
 const notePicked=e.target.closest('[data-note]');
 if(notePicked&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Delete','Backspace'].includes(e.key)){
  e.preventDefault();const n=active().notes.find(q=>q.id===Number(notePicked.dataset.note));if(!n)return;
  checkpoint();stop();selected=n.id;
  if(e.key==='Delete'||e.key==='Backspace'){active().notes=active().notes.filter(q=>q!==n);selected=null;}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')n.time=clamp(n.time+(e.key==='ArrowLeft'?-1:1)*beat()*(e.shiftKey?1:.25),0,120);
  else if(kind==='melody')n.midi=clamp(n.midi+(e.key==='ArrowUp'?1:-1),21,108);
  else {n.midi=drums[clamp(drums.indexOf(n.midi)+(e.key==='ArrowUp'?-1:1),0,drums.length-1)];n.kind=dk[n.midi];}
  render();($('#roll [data-note="'+selected+'"]')??rolls).focus({preventScroll:true});return;
 }
 if(e.code==='Space'&&!e.target.closest('input,button,select,summary,textarea')&&!recording){e.preventDefault();play();}
 if(e.code==='Escape'&&recording)record();
});
window.addEventListener('pagehide',()=>{if(recording){const o=recording;recording=null;release(o);try{if(o.r&&o.r.state!=='inactive')o.r.stop();}catch{}}micAttempt=null;stop();stopSource();});
if(window.ResizeObserver)new ResizeObserver(paintWave).observe($('#wave'));else window.addEventListener('resize',paintWave);
render();
