/* VoiceDrums | sample-domain beatbox transcription. No network, clock or audio context. */
(function (g) {
  'use strict';
  const clip = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const gm = {kick:36, snare:38, hat:42, tom:45};

  // Fourth-order Butterworth energy bands. Keep integration windows short for
  // consonants, longer for low vowels so a bass waveform isn't counted twice.
  function rmsBands(samples, sr, hop) {
    const size = Math.ceil(samples.length / hop);
    const bands = [];
    let offset=0;
    for(let i=0;i<samples.length;i++) offset+=(samples[i]||0);
    offset/=samples.length;
    for (const cutoff of [0, 310, 760, -1800, -3850]) {
      const bins = new Float32Array(size);
      const w = Math.min(.91, 2*Math.abs(cutoff)/sr) * Math.PI, c = Math.cos(w);
      const high = cutoff < 0, mult = high ? -2 : 2;
      const coeffs = [.5411961, 1.306563].map(q => {
        const a = Math.sin(w)/(2*q);
        return [(1+(high ? c : -c))/(2+2*a), -2*c/(1+a), (1-a)/(1+a)];
      });
      const [[b,a1,a2],[d,e1,e2]]=coeffs;
      let u=0,v=0,p=0,q=0,last=offset,hp=0;
      const dc = Math.exp(-2*Math.PI*33/sr);
      for (let i=0, j=0; i<size; i++) {
        let power=0;
        const end = Math.min(samples.length, j+hop);
        for (; j<end; j++) {
          const x = samples[j] || 0;
          hp = x-last + dc*hp; last=x;
          let out = hp;
          if (cutoff) {
            const mid = b*hp + u;
            u = mult*b*hp - a1*mid + v;
            v = b*hp - a2*mid;
            out = d*mid + p;
            p = mult*d*mid - e1*out + q;
            q = d*mid - e2*out;
          }
          power += out*out;
        }
        bins[i]=Math.sqrt(power/hop);
      }
      bands.push(bins);
    }
    return bands;
  }
  function envelope(bins,width) {
    const out = new Float32Array(bins.length);
    let sum=0;
    for (let i=0; i<bins.length; i++) {
      sum += bins[i]**2;
      if(i>=width) sum -= bins[i-width]**2;
      out[i] = Math.sqrt(Math.max(0,sum/width));
    }
    return out;
  }
  function findAttacks(bands, sensitivity, secondsPerHop) {
    const n = bands[0].length;
    const envelopes = [envelope(bands[0],4), envelope(bands[2],5), envelope(bands[3],3)];
    const attacks = [];
    const short = n<15;
    const profiles=envelopes.map((env,k) => {
      const sorted=env.slice().sort();
      const peak=sorted[n-1];
      const floor = short ? 0 : sorted[Math.floor(n*.13)];
      const gate=Math.max(2e-5,peak * (.12 * Math.pow(.075,sensitivity)),
        Math.min(peak*.85,floor*(3.5 - 1.5*sensitivity)));
      return {env,gate,peak,floor,raw:bands[[0,2,3][k]]};
    });
    const main=profiles[0];
    if (main.peak < .000075 || (!short && main.peak < main.floor * 1.66)) return [];
    const minimumGap = Math.round((.106-.043*sensitivity)/secondsPerHop);
    for (let i=0;i<n;i++) {
      let score=0, best=0;
      for (let k=0;k<profiles.length;k++) {
        const {env,gate,peak} = profiles[k];
        const a=env[i];
        if (a<gate || a<main.peak*.008) continue;
        let previous=0;
        for(let j=Math.max(i-12,0); j<=i-4; j++) previous=Math.max(previous,env[j]);
        if (a < previous*(2.2-.82*sensitivity) + .17*gate) continue;
        const flux=(a-previous)/Math.sqrt(peak*gate);
        if(flux>score) {score=flux;best=k;}
      }
      if (score===0) continue;
      const {env,raw,gate} = profiles[best];
      // Find the front edge, not the peak of the syllable.
      let start=i;
      const threshold = Math.max(gate*.52,env[i]*.18,.19*(raw[i+1]||0),.19*(raw[i+2]||0));
      while(start>Math.max(0,i-7) && raw[start-1]>threshold) start--;
      const prior = attacks[attacks.length-1];
      if(prior && start-prior.start < minimumGap) {
        if(score>prior.score) {
          if (score>prior.score*3 && start-prior.start>9) prior.start=start;
          prior.score=score;
        }
        continue;
      }
      if (prior && (start-prior.start)*secondsPerHop<.17) {
        // Don't split the plosive and the vowel in a "cha" or "boom".
        let valley=Infinity, previousPeak=0;
        for(let j=prior.start;j<start;j++) {
          if(j>prior.start+4) valley=Math.min(valley,main.env[j]);
          previousPeak=Math.max(previousPeak,main.env[j]);
        }
        if (valley>previousPeak*.42 && main.env[i]<valley*1.75) continue;
      }
      attacks.push({start,score});
    }
    // A sustained fricative changing into a vowel is one 'cha', not
    // hat + kick. Retain independent hits after even a brief quiet gap.
    const merged=[];
    for (let i=0;i<attacks.length;i++) {
      const hit=attacks[i], prev=merged[merged.length-1];
      if (prev) {
        const delta=(hit.start-prev.start)*secondsPerHop;
        if (delta<.24) {
          let valley=Infinity,top=0,air=0,all=0;
          for (let j=prev.start;j<hit.start;j++) {
            const level=main.env[j];
            if(j>prev.start+4) valley=Math.min(valley,level);
            top=Math.max(top,level);
            air+=bands[3][j]**2;
            all+=bands[0][j]**2;
          }
          if (valley>top*.24) {
            if(hit.score<.19*prev.score) continue;
            if(delta<.17 && air>.65*all) {
              let low=0,power=0;
              for (let j=hit.start;j<Math.min(n,hit.start+10);j++) {
                low+=bands[2][j]**2;
                power+=bands[0][j]**2;
              }
              if(low>.22*power) {prev.cha=true;continue;}
              if(hit.score>4*prev.score) merged.pop();
            }
          }
        }
      }
      merged.push(hit);
    }
    return merged;
  }
  function classify(bands, start, end, hopSec, noise) {
    const early=new Float64Array(5), full=new Float64Array(5);
    let peak=0;
    for(let i=start;i<end;i++) {
      peak=Math.max(peak,bands[0][i]);
      for(let k=0;k<5;k++) {
        const power=bands[k][i]**2 - noise[k];
        full[k]+=power;
        if((i-start)*hopSec<.045) early[k]+=power;
      }
    }
    // Remove stationary mic/room energy from the whole integration window.
    for (let k=0;k<5;k++) {
      full[k]=Math.max(0,full[k]);
      early[k]=Math.max(0,early[k]);
    }
    const total=full[0]+1e-15;
    const bass=full[1]/total, low=full[2]/total, air=full[3]/total;
    const bright=full[4]/total;
    const burst=early[3]/(early[0]+1e-15);
    let kind, confidence;
    if (air>.62 && (bright>.44 || bright>air*.55) && low<.2) {
      kind='hat'; confidence=.54+.36*clip((bright-.38)/.4);
    } else if (burst>.24 || air>.14 || low<.37) {
      kind='snare'; confidence=.54 + .33*clip((Math.max(burst,air)-.15)*2.5);
      if (air>.64 && bright>.34) confidence=Math.min(confidence,.61);
    } else if (bass>.52 || (bass>.26 && low>.82)) {
      kind='kick'; confidence=.6+.35*clip((bass-.3)/.65);
    } else {
      kind='tom'; confidence=.52+.23*clip((low-bass)*1.2);
    }
    return {kind,confidence,peak};
  }
  // Suggest a pulse, not a tempo lock. Phase concentration avoids assuming
  // the first hit is the downbeat. A dense, even pattern may fit half/double.
  function pulse(notes) {
    const count=Math.min(notes.length,128);
    if(count<5 || notes[count-1].time-notes[0].time<1.05) return {};
    let best=0, bpm=0, support=0;
    for (let n=60;n<=180;n+=.25) {
      const angle=2*Math.PI*n/60;
      let x=0,y=0,x2=0,y2=0,x4=0,y4=0;
      for (let i=0;i<count;i++) {
        const phase=(notes[i].time-notes[0].time)*angle;
        const c=Math.cos(phase),s=Math.sin(phase);
        const c2=c*c-s*s,s2=2*s*c;
        x+=c;y+=s;x2+=c2;y2+=s2;x4+=c2*c2-s2*s2;y4+=2*c2*s2;
      }
      const quarter=Math.hypot(x,y)/count, eighth=Math.hypot(x2,y2)/count;
      const sixteenth=Math.hypot(x4,y4)/count;
      const alignment=Math.max(.76*eighth+.24*sixteenth,
        .82*sixteenth+.18*eighth,.82*quarter+.18*eighth);
      if (count<10 && quarter<.83 && eighth<.78) continue;
      const score=alignment+.11*quarter+.06*eighth-.18*Math.abs(Math.log2(n/108));
      if (score>best) {best=score;bpm=n;support=alignment;}
    }
    const threshold=count<7 ? .93 : count<10 ? .86 : count<14 ? .76 : .64;
    if(support<threshold) return {};
    return {bpm:Math.round(bpm),
      bpmConfidence:Math.round(100*clip(support*(.54+.021*count),.1,.93))/100};
  }
  function analyze(samples,sampleRate,opts={}) {
    if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>384000)
      throw new RangeError('Use a sample rate from 8000 to 384000 Hz.');
    if(!samples || samples.length<sampleRate*.009) return {notes:[]};
    const hop=Math.round(sampleRate*.004), step=hop/sampleRate;
    const sensitivity=Number.isFinite(opts.sensitivity)?clip(opts.sensitivity):.5;
    const bands=rmsBands(samples,sampleRate,hop);
    const attacks=findAttacks(bands,sensitivity,step);
    if (!attacks.length) return {notes:[]};
    const noise=bands.map(b => b.slice().sort()[Math.floor(b.length*.25)]**2);
    const notes=[];
    let maxPeak=0;
    for(let i=0;i<attacks.length;i++) {
      const {start,score}=attacks[i];
      const next=i+1<attacks.length ? attacks[i+1].start : bands[0].length;
      const end=Math.min(next,start+Math.round(.118/step));
      let {kind,confidence,peak}=classify(bands,start,end,step,noise);
      if (attacks[i].cha) {kind="snare";confidence=.74;}
      if (!peak) continue;
      // Suppress an isolated ADC switch-on spike without dropping short hats.
      if (start===0 && end>2 && peak===bands[0][0] && bands[0][1]<peak*.09 && bands[0][2]<peak*.09) continue;
      maxPeak=Math.max(peak,maxPeak);
      const time=start*step;
      const duration=Math.min((next-start)*step,kind==='hat' ? .065 : kind==='kick' ? .15 : .12,
        samples.length/sampleRate-time);
      notes.push({time,duration,midi:gm[kind],kind,velocity:peak,
        confidence:Math.round(100*confidence*(.76+.24*clip(score/2)))/100});
    }
    for (const note of notes)
      note.velocity = Math.round(24+96*Math.pow(note.velocity/maxPeak,.55));
    return {notes,...pulse(notes)};
  }
  g.VoiceDrums={analyze};
})(globalThis);
