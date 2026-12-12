// Stem Deck • local PCM transport and stereo WSOLA renderer.
// No network, no extra DSP dependency. One clock and one warp path per voice,
// shared across every stem and both channels (never run 12 independent clocks).
const limit = (x,a,b) => Math.min(b, Math.max(a,x));
const fraction = x => x - Math.floor(x);
const curve = t => t*t*(3-2*t);
export function alignedPosition(source, sourceBpm, sourceOffset, target, targetBpm, targetOffset, first, last) {
  const phase = fraction((source - sourceOffset) * sourceBpm / 60);
  const beat = 60 / targetBpm;
  const anchor = targetOffset + phase*beat;
  const earliest = Math.ceil((first-anchor)/beat - 1e-7);
  const latest = Math.floor((last-anchor)/beat - 1e-7);
  if (latest < earliest) return first;
  return Math.max(first, anchor + limit(Math.round((target-anchor)/beat),earliest,latest)*beat);
}

// Every channel has a guard sample on the left and two on the right.
// Cubic Hermite interpolation approximates fractional frames under pitch shift.
function sample(data, i, f) {
  const s = data[i+1];
  if (f === 0) return s;
  const a = data[i], b = data[i+2], c = data[i+3];
  return s + .5*f*(b-a + f*(2*a-5*s+4*b-c + f*(3*(s-b)+c-a)));
}

// Keep timing exact on the beat grid, but move the next grain to the nearest
// highly correlated waveform. Search a coarse grid, refine the best lag, and
// prefer centre on ties. Avoid a separate FFT and per-quantum heap churn.
function findSplice(stems, weights, previous, ideal, first, last, sr, overlap, step) {
  const window = Math.floor(Math.min(overlap*step, .018*sr));
  const spread = Math.round(sr*.012);
  const center = Math.floor(ideal), anchor = Math.floor(previous);
  const low = Math.max(Math.ceil(first),center-spread), high = Math.min(Math.floor(last)-window-2, center+spread);
  if (window < 80 || anchor < first || anchor+window+2 >= last || low > high) return ideal;
  const spacing = Math.max(1,Math.floor(window/70));
  let data, energy = 0, maxSignal = 0;
  for (let k=0;k<stems.length;k++) {
    if (weights[k]<=0) continue;
    const a=stems[k].left;
    let sum=0;
    for (let i=1;i<=window;i+=spacing) {const v=a[anchor+i]; sum += v*v;}
    const weight = weights[k]*stems[k].scale;
    const power=sum*weight*weight;
    if (power>maxSignal) {data=a;energy=sum;maxSignal=power;}
  }
  if (!data || maxSignal<1e-10) return ideal;
  let best=center, bestScore=-Infinity;
  const stride=Math.max(3,Math.round(sr/7200));
  for (let pass=0;pass<2;pass++) {
    const from=pass?Math.max(low,best-stride):low, to=pass?Math.min(high,best+stride):high;
    const increment=pass?1:stride;
    for (let candidate=from;candidate<=to;candidate+=increment) {
      let dot=0,power=0;
      for (let i=1;i<=window;i+=spacing) {
        const v=data[candidate+i]; dot+=data[anchor+i]*v; power+=v*v;
      }
      const drift=(candidate-center)/spread;
      const score=2*dot/(energy+power)-.058*drift*drift;
      if(score>bestScore){best=candidate; bestScore=score;}
    }
  }
  return best + fraction(previous);
}

class Voice {
  constructor(sr, stems, frames, levels) {
    this.sr=sr; this.stems=stems; this.frames=frames;
    this.current=Float64Array.from(levels); this.levels=Float64Array.from(levels);
    this.gain=1; this.target=1; this.ramp=Math.min(1, 1/(.002*sr));
    this.position=0; this.start=0; this.end=frames; this.loop=false;
    this.active=false; this.delay=0; this.ending=0; this.tailL=0; this.tailR=0;
    this.outL=0; this.outR=0;
    this.cut=Math.max(2,Math.round(sr*.002)); this.seam=Math.max(2,Math.round(sr*.0008));
    this.reset(0);
  }
  reset(at, length=this.cut) {
    this.position=at; this.head=at; this.previous=at;
    this.untilSplice=0; this.overlap=0; this.size=0;
    this.tailL=this.outL; this.tailR=this.outR; this.fade=this.fadeLength=length;
    this.ending=0;
  }
  play() {
    if(this.active) return;
    this.active=true;
    this.reset(this.position>=this.end-1e-6?this.start:this.position);
  }
  stop() {
    if (!this.active) return;
    this.active=false; this.ending=this.cut; this.delay=0;
    this.tailL=this.outL; this.tailR=this.outR;
  }
  setLoop(start,end) {
    this.loop=start!=null;
    this.start=this.loop?start:0; this.end=this.loop?end:this.frames;
    if (this.loop && (this.position<this.start || this.position>=this.end)) this.reset(this.start);
    else if(this.head<this.start || this.head>=this.end) this.reset(this.position);
  }
  process(left,right,tempo,pitch) {
    if(!this.active && !this.ending) return;
    const stems=this.stems, levels=this.levels, current=this.current;
    const direct=Math.abs(tempo-pitch)<1e-8;
    const start=this.start, end=this.end, upper=Math.min(end-1,this.frames-1), lower=Math.min(start,upper);
    const length=end-start;
    const hop=Math.max(24,Math.floor(.027*this.sr/Math.max(1,tempo,pitch)));
    for(let i=0;i<left.length;i++) {
      if(!this.active) {
        if(!this.ending) return;
        const g=curve(--this.ending/this.cut);
        left[i]+=this.outL=this.tailL*g; right[i]+=this.outR=this.tailR*g;
        continue;
      }
      if(this.delay>1e-6) { this.delay-=tempo; continue; }
      if (!this.untilSplice || (direct && this.head!==this.position && !this.overlap)) {
        const prior=this.head;
        const overlap=Math.max(8, Math.round(hop*.64));
        const next=direct ? this.position :
          Math.abs(prior-this.position)<1e-7 ? prior :
          findSplice(stems, levels, prior, this.position, start, end, this.sr, overlap,pitch);
        this.previous=prior; this.head=next;
        this.overlap=this.size=Math.abs(prior-next) < 1e-7 ? 0:overlap;
        this.untilSplice=hop;
      }
      const q=limit(this.head,lower,upper), qi=Math.floor(q), fq=q-qi;
      let a=0, ai=0, fa=0, mix=1;
      if(this.overlap>0) {
        a=limit(this.previous,lower,upper);ai=Math.floor(a);fa=a-ai;
        mix=curve(1-this.overlap/this.size);
      }
      let l=0,r=0;
      for(let j=0;j<stems.length;j++) {
        let g=current[j];
        if(g!==levels[j]) {g+=this.ramp*(levels[j]-g); if(Math.abs(g-levels[j])<1e-5)g=levels[j];current[j]=g;}
        if(!g) continue;
        const s=stems[j];g*=s.scale;
        let vl=sample(s.left,qi,fq), vr=s.left===s.right ? vl:sample(s.right,qi,fq);
        if(mix!==1) {
          const pl=sample(s.left,ai,fa),pr=s.left===s.right?pl:sample(s.right,ai,fa);
          vl=pl+(vl-pl)*mix; vr=pr+(vr-pr)*mix;
        }
        l+=vl*g;r+=vr*g;
      }
      if(this.gain!==this.target) {
        this.gain+=this.ramp*(this.target-this.gain);
        if(Math.abs(this.gain-this.target)<1e-5)this.gain=this.target;
      }
      let env=this.gain;
      const remaining=(end-this.position)/tempo;
      if(remaining<this.seam)env*=curve(remaining/this.seam);
      l*=env;r*=env;
      if(this.fade>0) {
        const g=curve(1-this.fade/this.fadeLength);
        l=this.tailL+(l-this.tailL)*g;r=this.tailR+(r-this.tailR)*g;--this.fade;
      }
      left[i]+=this.outL=l; right[i]+=this.outR=r;
      this.position+=tempo; this.head+=pitch; this.untilSplice--;
      if(this.overlap>0){--this.overlap;this.previous+=pitch;}
      if(this.position>=end-1e-6) {
        if(this.loop) this.reset(start+Math.max(0,(this.position-end)%length),this.seam);
        else {this.position=end;this.stop();}
      }
    }
  }
}

export class StemTransport {
  constructor(sr) {this.sr=sr; this.tracks=Array(4).fill(null); this.seq=0;}
  apply(msg) {
    if(msg.seq)this.seq=msg.seq;
    if(msg.type==='batch') {for(const command of msg.commands)this.apply(command);return;}
    const i=msg.i, t=this.tracks[i], sr=this.sr;
    if(msg.type==='unload') {this.tracks[i]=null;return;}
    if(msg.type==='load') {
      const v=new Voice(sr,msg.stems,msg.frames,msg.levels);
      this.tracks[i]={v,tempo:msg.tempo||1,pitch:2**((msg.pitch||0)/12),clips:[null,null,null]};
      return;
    }
    if(!t)return;
    const v=t.v;
    switch(msg.type) {
      case 'promote': {
        // Replace samples in place, not the voices. This retains every playhead,
        // loop seam, stretch phase, mute ramp, and quantized layer start.
        for(const voice of [v,...t.clips]){
          if(!voice)continue;
          voice.stems=msg.stems;
          voice.current=new Float64Array(msg.stems.length).fill(voice.current[0]);
          voice.levels=new Float64Array(msg.stems.length).fill(voice.levels[0]);
        }
        break;
      }
      case 'play': v.play();break;
      case 'pause': v.stop();break;
      case 'seek': v.reset(msg.at*sr);break;
      case 'warp': t.tempo=msg.tempo;t.pitch=2**(msg.pitch/12);break;
      case 'levels': v.levels.set(msg.levels);break;
      case 'loop': v.setLoop(msg.start==null?null:msg.start*sr,msg.end*sr);break;
      case 'sync': {
        const leader=this.tracks[msg.from];
        if(!leader)break;
        t.tempo=msg.tempo;
        const at=alignedPosition(leader.v.position/sr,msg.sourceBpm,msg.sourceOffset,v.position/sr,msg.targetBpm,msg.targetOffset,v.start/sr,v.end/sr);
        v.reset(at*sr);
        if(leader.v.active)v.play();
        break;
      }
      case 'clip': {
        const c=new Voice(sr,v.stems,v.frames,msg.levels);
        c.gain=c.target=msg.level;c.setLoop(msg.start*sr,msg.end*sr);
        c.reset(msg.start*sr);c.play();
        const old=t.clips[msg.slot];
        if(old && old.active) {c.tailL=old.outL;c.tailR=old.outR;}
        if(msg.quantize && v.active && msg.bpm>0) {
          const beat=sr*60/msg.bpm;
          const phase=fraction((v.position-msg.offset*sr)/beat);
          if(phase>.012 && phase<.999999)c.delay=(1-phase)*beat;
        }
        t.clips[msg.slot]=c;
        break;
      }
      case 'clipLevels': if(t.clips[msg.slot])t.clips[msg.slot].levels.set(msg.levels);break;
      case 'clipGain': if(t.clips[msg.slot])t.clips[msg.slot].target=msg.level;break;
      case 'clipOff': t.clips[msg.slot]?.stop();break;
      case 'clipsOff': for(const c of t.clips)c?.stop();break;
    }
  }
  render(outputs) {
    for(let i=0;i<4;i++) {
      const t=this.tracks[i],dest=outputs[i];
      if(!t || !dest?.length)continue;
      const l=dest[0],r=dest[1];
      t.v.process(l,r,t.tempo,t.pitch);
      for(let k=0;k<3;k++) {
        const c=t.clips[k];
        if(c)c.process(l,r,t.tempo,t.pitch);
      }
    }
  }
  status(frame) {
    return {seq:this.seq,frame,tracks:this.tracks.map(t=>t?{
      p:t.v.position/this.sr,playing:t.v.active,
      clips:t.clips.map(c=>c?.active?[c.position/this.sr,Math.max(0,c.delay)/this.sr]:null)
    }:null)};
  }
}

// Stereo-linked protection. All samples through the knee are untouched;
// even an accidental stack of 12 hot loop layers remains bounded.
export function ceiling(peak) {
  if(peak<=.89)return 1;
  return (.89+.098*Math.tanh((peak-.89)/.098))/peak;
}

if(typeof registerProcessor==='function' && typeof AudioWorkletProcessor==='function') {
  class Worklet extends AudioWorkletProcessor {
    constructor() {
      super();
      this.transport=new StemTransport(sampleRate);this.untilUpdate=0;
      this.port.onmessage=({data})=>{this.transport.apply(data);this.untilUpdate=0;};
    }
    process(_inputs,outputs) {
      this.transport.render(outputs);
      const size=outputs[0][0].length;
      this.untilUpdate-=size;
      if(this.untilUpdate<=0) {
        this.port.postMessage(this.transport.status(currentFrame+size));
        this.untilUpdate=Math.floor(sampleRate/32);
      }
      return true;
    }
  }
  class MixBus extends AudioWorkletProcessor {
    constructor() {
      super();this.capture=false;this.position=0;this.frames=0;this.peak=0;this.tick=0;
      this.port.onmessage=({data:m})=>{
        if(m.type==='record'){
          this.limit=m.limit;this.frames=0;this.position=0;this.tape=new Int16Array(16384);this.capture=true;
        }
        if(m.type==='stop'){this.send();this.capture=false;this.port.postMessage({done:true});}
      };
    }
    send() {
      if(this.position>0) {
        const pcm=this.position===this.tape.length?this.tape:this.tape.slice(0,this.position);
        this.port.postMessage({pcm},[pcm.buffer]);
        this.position=0; this.tape=new Int16Array(16384);
      }
    }
    process(inputs,outputs) {
      const l=outputs[0][0],r=outputs[0][1];
      const x=inputs[0][0],y=inputs[0][1]??x;
      let peak=this.peak;
      for(let k=0;k<l.length;k++) {
        const a=x?x[k]:0,b=y?y[k]:0;
        const inPeak=Math.max(Math.abs(a),Math.abs(b)),g=ceiling(inPeak);
        l[k]=a*g;r[k]=b*g;
        peak=Math.max(peak,inPeak*g);
        if(this.capture){
          this.tape[this.position++]=Math.round(a*g*32767);
          this.tape[this.position++]=Math.round(b*g*32767);
          if(this.position===this.tape.length)this.send();
          if(++this.frames>=this.limit){this.send();this.capture=false;this.port.postMessage({limit:true});}
        }
      }
      this.tick+=l.length;
      if(this.tick>sampleRate/30){this.port.postMessage({peak});peak*=.78;this.tick=0;}
      this.peak=peak;return true;
    }
  }
  registerProcessor('stem-deck-transport',Worklet);
  registerProcessor('stem-deck-output',MixBus);
}
