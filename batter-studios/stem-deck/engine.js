import { alignedPosition } from './stretch-worklet.js?v=sc1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const valid=(x,lo,hi,fallback=lo)=>Number.isFinite(+x)?clamp(+x,lo,hi):fallback;
const volume=x=>valid(x,0,1.5);
const count=1200;
const MB=1024*1024, budget=640*MB;
const memoryMessage='This mix is too large to play safely. Eject another deck or load a shorter section.';
const cancelled=()=>new DOMException('Track load cancelled','AbortError');
const stereo={channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers'};
const stretchURL=new URL('./stretch-worklet.js?v=sc1',import.meta.url);
const zero=()=>new Float32Array(count);
const monotone=(param,value,ctx)=>param.setTargetAtTime(value,ctx.currentTime,.006);
const contextError='Audio unavailable. Open in an up-to-date browser on HTTPS.';

function projected(base,advance,loop,duration) {
  const p=base+advance;
  if(!loop)return clamp(p,0,duration);
  return p>=loop.end?loop.start+(p-loop.start)%(loop.end-loop.start):Math.max(loop.start,p);
}

export function crossfadeGain(route,x) {
  if(route==='THRU')return 1;
  if(route==='A')return x===1?0:Math.cos(x*Math.PI*.5);
  return x===0?0:Math.sin(x*Math.PI*.5);
}

export function makeWav(chunks,sr) {
  const bytes=chunks.reduce((n,c)=>n+c.byteLength,0);
  const buf=new ArrayBuffer(44),v=new DataView(buf);
  const tag=(i,s)=>{for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k));};
  tag(0,'RIFF'); v.setUint32(4,36+bytes,true); tag(8,'WAVEfmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);
  tag(36,'data');v.setUint32(40,bytes,true);
  return new Blob([buf,...chunks],{type:'audio/wav'});
}

// Store immutable PCM16 on the rendering thread only. A shared scale for both
// channels preserves panning and protects floating-point stems above full scale.
export function packStem(audio,wave,frames=audio.length) {
  const l=audio.getChannelData(0),r=audio.numberOfChannels===1?l:audio.getChannelData(1);
  const n=Math.min(frames,l.length), left=new Int16Array(frames+3);
  const right=r===l?left:new Int16Array(frames+3);
  let peak=.00001;
  for(let i=0;i<n;i++) {
    const a=Math.max(Math.abs(l[i]),Math.abs(r[i]));
    if(a>peak)peak=a;
  }
  if(!Number.isFinite(peak))throw new Error('Audio has invalid samples.');
  const scale=peak/32767, inv=1/scale;
  for(let i=0;i<n;i++) {
    left[i+1]=Math.round(l[i]*inv);
    if(r!==l)right[i+1]=Math.round(r[i]*inv);
  }
  for(let k=0;k<wave.length;k++) {
    const a=Math.floor(k*n/wave.length),b=Math.floor((k+1)*n/wave.length);
    let p=0;
    for(let j=a;j<b;j++)p=Math.max(p,Math.abs(l[j]),Math.abs(r[j]));
    wave[k]+=Number.isFinite(p)?p:0;
  }
  left[0]=left[1];right[0]=right[1];
  left[frames+1]=left[frames+2]=left[frames];
  right[frames+1]=right[frames+2]=right[frames];
  return {left,right,scale};
}

async function decode(src,ctx,signal) {
  if(src?.getChannelData) {
    if(src.sampleRate!==ctx.sampleRate)throw new Error('The supplied PCM buffer needs the same sample rate as the mixer.');
    return src;
  }
  if(src?.url)src=src.url;
  let data;
  if(src instanceof ArrayBuffer)data=src.slice(0);
  else if(src instanceof Blob)data=await src.arrayBuffer();
  else throw new Error('Choose a file on this device.');
  if(data.byteLength>budget)throw new Error(memoryMessage);
  if(signal.aborted)throw cancelled();
  return ctx.decodeAudioData(data);
}
function bounds(deck,start,end) {
  const a=valid(start,0,deck.duration),b=valid(end,0,deck.duration);
  if(!(b-a>=.02))throw new Error('Choose a loop at least 20 ms long and inside the track.');
  return {start:a,end:b};
}
function requireSlot(k) {
  if(!Number.isInteger(k)||k<0||k>2)throw new Error('Choose loop pad 1, 2 or 3.');
}

export class Deck {
  constructor(mixer,index) {
    this.mixer=mixer;this.i=index;this.route=index%2?'B':'A';this.gain=1;
    this.eq={low:0,mid:0,high:0};this.filter=0;this._reset();
  }
  _reset() {
    this.loaded=false;this.manifest=null;this.duration=0;this.bpm=0;this.offset=0;this.key=null;
    this._base=0;this._time=0;this.loop=null;this.playing=false;this.tempo=1;this.pitch=0;
    this.stemNames=[];this.waveform=zero();this._stems=new Map();this._pads=[null,null,null];
    this._bytes=0;this._level=0;this._meterT=-1;
  }
  _wire() {
    const m=this.mixer,c=m.ctx;
    const filter=(type,hz,gain=0,Q=.7)=>{
      const node=c.createBiquadFilter();node.type=type;
      node.frequency.value=hz;node.Q.value=Q;node.gain.value=gain;return node;
    };
    this._eq={low:filter('lowshelf',210,this.eq.low),mid:filter('peaking',1100,this.eq.mid,.85),high:filter('highshelf',4600,this.eq.high)};
    this._low=filter('lowpass',c.sampleRate/2,0,-3);
    this._high=filter('highpass',0,0,-3);
    this._fader=c.createGain();this._fader.gain.value=this.gain;
    this._pan=c.createGain();this._pan.gain.value=crossfadeGain(this.route,m.crossfade);
    this._analyser=c.createAnalyser();this._analyser.fftSize=1024;this._data=new Float32Array(1024);
    m.node.connect(this._eq.low,this.i);
    this._eq.low.connect(this._eq.mid).connect(this._eq.high).connect(this._low).connect(this._high)
      .connect(this._fader).connect(this._analyser).connect(this._pan).connect(m.masterNode);
    this.setFilter(this.filter);
  }
  get meter() {
    if(!this.loaded || !this._analyser)return 0;
    const t=this.mixer.ctx.currentTime;
    if(t-this._meterT>1/75) {
      this._analyser.getFloatTimeDomainData(this._data);let peak=0;
      for(let i=0;i<this._data.length;i++)peak=Math.max(peak,Math.abs(this._data[i]));
      this._level=Math.min(1,Math.max(peak,this._level*Math.exp(-(t-this._meterT)*10)));
      this._meterT=t;
    }
    return this._level;
  }
  get position() {
    return this.playing?projected(this._base,Math.max(0,this.mixer.ctx.currentTime-this._time)*this.tempo,this.loop,this.duration):this._base;
  }
  _stamp(at) {this._base=at;this._time=this.mixer.ctx?.currentTime||0;}
  _status(state,time) {
    this.playing=state.playing;this._base=state.p;this._time=time;
    state.clips.forEach((v,k)=>{const c=this._pads[k];if(c && v){c.position=v[0];c.time=time;c.delay=v[1];}});
  }
  _send(type,fields={}) {this.mixer._send({i:this.i,type,...fields});}
  _load(manifest,frames,stems,names,waveform,bytes,transfer) {
    const m=this.mixer;
    this._reset();this.loaded=true;this.manifest=manifest;
    this.duration=frames/m.ctx.sampleRate;this.bpm=Number(manifest.bpm)||0;
    this.offset=Number(manifest.offset)||0;this.key=manifest.key||null;
    this._bytes=bytes;this.stemNames=names;this.waveform=waveform;
    for(const name of names)this._stems.set(name,{gain:1,mute:false,solo:false});
    m._send({type:'load',i:this.i,frames,stems,levels:this._levels()},transfer);
    return this;
  }
  checkSplitCapacity() {
    const next=(Math.round(this.duration*this.mixer.ctx.sampleRate)+3)*4*2*2;
    const total=this.mixer.decks.reduce((n,d)=>n+(d===this?next:Math.max(d._bytes,this.mixer._loads[d.i]?.bytes||0)),0);
    if(total>budget)throw Error('Not enough memory. Eject a deck and retry.');
    return next;
  }
  promote(stems) {
    if(this.stemNames.length!==1||this.stemNames[0]!=='mix')throw Error('The current mix changed.');
    const samples=Math.round(this.duration*this.mixer.ctx.sampleRate)+3;
    if(stems.length!==4||stems.map(s=>s.name).join(',')!=='drums,bass,other,vocals'||
       stems.some(s=>s.left.length!==samples||s.right.length!==samples||!(s.scale>0&&Number.isFinite(s.scale))))
       throw Error('Incomplete separation. Full mix ready.');
    const bytes=this.checkSplitCapacity(),names=stems.map(s=>s.name);
    const mix=this._stems.get('mix');
    const transfer=stems.flatMap(s=>[s.left.buffer,s.right.buffer]);
    this.mixer._send({type:'promote',i:this.i,stems},transfer);
    this.stemNames=names;this._bytes=bytes;
    this._stems=new Map(names.map(n=>[n,{...mix,solo:false}]));
    for(const pad of this._pads)if(pad)pad.levels=names.map(()=>pad.levels[0]);
  }
  _toggle(playing) {
    if(!this.loaded)return false;
    if(playing && this.position>=this.duration-1e-7)this._stamp(this.loop?.start||0);
    else this._stamp(this.position);
    this.playing=playing;return true;
  }
  play() {
    if(!this._toggle(true))return false;
    this.mixer._resume();this._send('play');return true;
  }
  pause() {if(!this._toggle(false))return false;this._send('pause');return true;}
  seek(seconds) {
    if(!this.loaded)return false;
    const at=valid(seconds,0,this.duration);
    if(this.loop && (at<this.loop.start || at>=this.loop.end))this.setLoop(null);
    this._stamp(at);this._send('seek',{at});return true;
  }
  cue(seconds=0) {this.pause();return this.seek(seconds);}
  setLoop(start,end) {
    if(!this.loaded)return false;
    const now=this.position;
    this.loop=start==null?null:bounds(this,start,end);
    this._stamp(this.loop && (now<this.loop.start || now>=this.loop.end)?this.loop.start:now);
    this._send('loop',this.loop??{start:null,end:0});return true;
  }
  _warp() {if(this.loaded)this._send('warp',{tempo:this.tempo,pitch:this.pitch});}
  setTempo(ratio) {
    this._stamp(this.position);
    for(let k=0;k<3;k++) {const c=this._pads[k]; if(c){
      const t=this.mixer.ctx.currentTime;
      c.position=this.clipPosition(k);c.delay=Math.max(0,c.delay-(t-c.time)*this.tempo);c.time=t;
    }}
    this.tempo=valid(ratio,.5,2,1);this._warp();return this.tempo;
  }
  setPitch(v) {this.pitch=valid(v,-12,12,0);this._warp();return this.pitch;}
  setGain(v) {this.gain=volume(v);if(this._fader)monotone(this._fader.gain,this.gain,this.mixer.ctx);}
  setEQ(band,v) {
    if(!Object.hasOwn(this.eq,band))return false;
    this.eq[band]=valid(v,-24,12,0);
    if(this._eq)monotone(this._eq[band].gain,this.eq[band],this.mixer.ctx);return true;
  }
  setFilter(v) {
    this.filter=valid(v,-1,1,0);
    if(!this._low)return;
    const c=this.mixer.ctx,nyquist=c.sampleRate/2;
    monotone(this._low.frequency,this.filter<0?nyquist*Math.pow(115/nyquist,-this.filter):nyquist,c);
    monotone(this._high.frequency,this.filter>0?20*Math.pow(320,this.filter):0,c);
  }
  _levels() {
    const solo=Array.from(this._stems.values()).some(s=>s.solo);
    return this.stemNames.map(name=>{const s=this._stems.get(name);return s.mute || solo && !s.solo?0:s.gain;});
  }
  _adjust(name,key,x) {
    const item=this._stems.get(name);if(!item)return false;
    item[key]=x;this._send('levels',{levels:this._levels()});return true;
  }
  setStemGain(name,v){return this._adjust(name,'gain',volume(v));}
  muteStem(name,b){return this._adjust(name,'mute',!!b);}
  soloStem(name,b){return this._adjust(name,'solo',!!b);}
  triggerClip(k,start,end,names,options={}) {
    requireSlot(k);if(!this.loaded)return false;
    const range=bounds(this,start,end),level=volume(options.level??1);
    const set=names==null?null:new Set(names),levels=this._levels();
    for(let n=0;n<this.stemNames.length;n++) {
      const name=this.stemNames[n];
      if(set)levels[n]=!set.has(name)?0:volume(options.gains?.[name]??this._stems.get(name).gain);
    }
    this.mixer._resume();
    this._pads[k]={...range,levels,level,position:range.start,time:this.mixer.ctx.currentTime,delay:0};
    this._send('clip',{...range,slot:k,levels,level,quantize:options.quantize!==false,bpm:this.bpm,offset:this.offset});return true;
  }
  stopClip(k) {requireSlot(k);this._pads[k]=null;if(this.loaded)this._send('clipOff',{slot:k});}
  stopClips() {this._pads.fill(null);if(this.loaded)this._send('clipsOff');}
  clipPosition(k) {
    const c=this._pads[k];if(!c)return null;
    return projected(c.position,Math.max(0,(this.mixer.ctx.currentTime-c.time)*this.tempo-c.delay),c,this.duration);
  }
  setClipGain(k,v) {
    const c=this._pads[k];if(!c)return false;
    c.level=volume(v);this._send('clipGain',{slot:k,level:c.level});return true;
  }
  setClipStemGain(k,name,v) {
    const c=this._pads[k],n=this.stemNames.indexOf(name);if(!c||n<0)return false;
    c.levels[n]=volume(v);this._send('clipLevels',{slot:k,levels:c.levels});return true;
  }
}

export class Mixer {
  constructor() {
    this.crossfade=.5;this.master=.8;this.ctx=null;this.meter=0;
    this.decks=Array.from({length:4},(_,i)=>new Deck(this,i));
    this._loads=[null,null,null,null];this._seq=0;
    this.recordLimit=720;this.recording=false;this._tape=[];
  }
  _resume() {
    if(this.ctx && this.ctx.state!=='running' && this.ctx.state!=='closed') {
      // Do not block buffer loading while a browser awaits a user gesture.
      this.ctx.resume().catch(e=>this.onError?.(e));
    }
  }
  async init() {
    if(this._initializing) {this._resume();return this._initializing;}
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Context)throw new Error(contextError);
    try{this.ctx=new Context({latencyHint:'interactive',sampleRate:44100});}
    catch{this.ctx=new Context({latencyHint:'interactive'});}
    this._resume();
    this._initializing=this._configure().catch(e=>{
      this.ctx?.close().catch(()=>{});this.ctx=null;this.node=this.bus=null;this._initializing=null;throw e;
    });
    return this._initializing;
  }
  async _configure() {
    const c=this.ctx;
    if(!c.audioWorklet)throw new Error(contextError);
    await c.audioWorklet.addModule(stretchURL.href);
    this.node=new AudioWorkletNode(c,'stem-deck-transport',{...stereo,numberOfInputs:0,numberOfOutputs:4,outputChannelCount:[2,2,2,2]});
    this.bus=new AudioWorkletNode(c,'stem-deck-output',{...stereo,numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
    this.node.onprocessorerror=this.bus.onprocessorerror=()=>this.onError?.(new Error('Audio processor stopped. Reload Stem Deck to restart it.'));
    this.masterNode=c.createGain();this.masterNode.gain.value=this.master;
    this.masterNode.connect(this.bus).connect(c.destination);
    for(const d of this.decks)d._wire();
    this.node.port.onmessage=({data:s})=>{
      if(s.seq!==this._seq)return;
      for(let k=0;k<4;k++)if(s.tracks[k])this.decks[k]._status(s.tracks[k],s.frame/c.sampleRate);
    };
    this.bus.port.onmessage=({data:s})=>{
      if(s.peak!==undefined)this.meter=s.peak;
      if(s.pcm)this._tape.push(s.pcm);
      if(s.limit)this.onRecordingLimit?.();
      if(s.done && this._flush) {
        const resolve=this._flush, blob=makeWav(this._tape,c.sampleRate);
        this._tape=[];this._flush=null;this.recording=false;resolve(blob);
      }
    };
    return this;
  }
  _send(message,transfer=[]) {
    if(this.node)this.node.port.postMessage({...message,seq:++this._seq},transfer);
  }
  _deck(i) {
    if(!Number.isInteger(i)||i<0||i>3)throw new Error('Choose a deck A through D.');
    return this.decks[i];
  }
  _reserve(i,bytes) {
    const staged=this._loads.reduce((n,item,k)=>n+(i===k?bytes:(item?.bytes||0)),0);
    const live=this.decks.reduce((n,d)=>n+d._bytes,0);
    const final=this.decks.reduce((n,d,k)=>n+(k===i?bytes:Math.max(d._bytes,this._loads[k]?.bytes||0)),0);
    if(final>budget || live+staged>budget+352*MB)throw new Error(memoryMessage);
    this._loads[i].bytes=bytes;
  }
  cancelLoad(i) {this._deck(i);this._loads[i]?.aborter.abort();this._loads[i]=null;}
  async load(i,manifest) {
    const deck=this._deck(i);this.cancelLoad(i);
    const job=this._loads[i]={aborter:new AbortController(),bytes:0};
    const check=()=>{if(this._loads[i]!==job)throw cancelled();};
    try {
      await this.init();check();
      const dict=manifest?.stems;
      const pairs=Array.isArray(dict)?dict.map(s=>[s.name,s.url]):Object.entries(dict||{});
      if(!pairs.length && manifest?.mix)pairs.push(['mix',manifest.mix]);
      if(!pairs.length || pairs.length>12 || pairs.some(([name,input])=>!name||!input) || new Set(pairs.map(([name])=>name)).size!==pairs.length)throw new Error('Choose a full mix or a set of named stems.');
      const rate=this.ctx.sampleRate;
      if(manifest.duration>0)this._reserve(i,Math.ceil(manifest.duration*rate)*pairs.length*2);
      const wave=zero(),stems=[],names=[],transfer=[];
      let bytes=0,frames=0;
      for(const [name,src] of pairs) {
        let buf=await decode(src,this.ctx,job.aborter.signal);check();
        if(!buf.length||buf.numberOfChannels<1)throw new Error('This audio track is empty.');
        if(buf.numberOfChannels>2)throw new Error('Please choose a mono or stereo mix.');
        if(!frames)frames=buf.length;
        if(Math.abs(frames-buf.length)>.1*rate)throw new Error('Stems must share the same start and duration. Export aligned files.');
        bytes+=(frames+3)*buf.numberOfChannels*2;
        this._reserve(i,bytes);
        const pcm=packStem(buf,wave,frames);buf=null;
        stems.push(pcm);names.push(name);transfer.push(pcm.left.buffer);
        if(pcm.left!==pcm.right)transfer.push(pcm.right.buffer);
      }
      const peak=Math.max(1e-6,...wave);
      for(let k=0;k<wave.length;k++)wave[k]/=peak;
      check();
      return deck._load(manifest,frames,stems,names,wave,bytes,transfer);
    } catch(error) {
      if(job.aborter.signal.aborted)throw cancelled();
      if(error?.name==='EncodingError')throw new Error('Could not decode this audio. Try WAV, M4A or MP3.');
      throw error;
    } finally {if(this._loads[i]===job)this._loads[i]=null;}
  }
  unload(i) {
    this.cancelLoad(i);this._deck(i)._reset();this._send({type:'unload',i});
  }
  _all(indices,play) {
    const commands=[];
    for(const i of new Set(indices??[0,1,2,3])) {
      const d=this._deck(i);
      if(!d._toggle(play))continue;
      commands.push({i,type:play?'play':'pause'});
      if(!play){d._pads.fill(null);commands.push({i,type:'clipsOff'});}
    }
    if(!commands.length)return false;
    if(play)this._resume();
    this._send({type:'batch',commands});return true;
  }
  playAll(indices){return this._all(indices,true);}
  pauseAll(indices){return this._all(indices,false);}
  sync(index,source) {
    const d=this._deck(index),l=this._deck(source);
    if(index===source || !d.loaded || !l.loaded || !(d.bpm>0 && l.bpm>0))throw new Error('Load two tracks with a BPM before syncing.');
    const tempo=l.bpm*l.tempo/d.bpm;
    if(!Number.isFinite(tempo) || tempo<.5 || tempo>2)throw new Error('Tempos are too far apart. Check half or double BPM on the beat grids.');
    const pos=alignedPosition(l.position,l.bpm,l.offset,d.position,d.bpm,d.offset,d.loop?.start??0,d.loop?.end??d.duration);
    d._stamp(pos);d.tempo=tempo;
    if(l.playing){d.playing=true;this._resume();}
    this._send({type:'sync',i:index,from:source,sourceBpm:+l.bpm,sourceOffset:+l.offset,targetBpm:+d.bpm,targetOffset:+d.offset,tempo});
    return tempo;
  }
  setMaster(x) {
    this.master=volume(x);
    if(this.masterNode)monotone(this.masterNode.gain,this.master,this.ctx);
  }
  setCrossfade(x) {
    this.crossfade=valid(x,0,1,.5);
    for(const d of this.decks)if(d._pan)monotone(d._pan.gain,crossfadeGain(d.route,this.crossfade),this.ctx);
  }
  setRoute(i,route) {
    const d=this._deck(i);
    if(!['A','B','THRU'].includes(route))return false;
    d.route=route;
    if(d._pan)monotone(d._pan.gain,crossfadeGain(route,this.crossfade),this.ctx);
    return true;
  }
  async startRecording() {
    await this.init();
    if(this.recording)return false;
    this._tape=[]; this.recording=true;
    this.bus.port.postMessage({type:'record',limit:Math.floor(this.recordLimit*this.ctx.sampleRate)});return true;
  }
  async stopRecording() {
    if(!this.recording)throw new Error('No recording in progress.');
    if(this._flush)return this._pending;
    this._resume();
    this._pending=new Promise(resolve=>{this._flush=resolve;});
    this.bus.port.postMessage({type:'stop'});return this._pending;
  }
}
