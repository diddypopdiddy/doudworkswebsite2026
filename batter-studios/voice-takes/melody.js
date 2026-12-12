/* Monophonic hum tracker. Pure JS; accepts mono PCM in [-1,1]. */
(function (root) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const sort = a => a.sort((x, y) => x - y);
  const q = (a, p) => a[Math.round((a.length - 1) * p)];
  function median(a) {
    sort(a);
    const h = a.length >> 1;
    return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
  }

  // Filter before downsampling: remove DC, breath rumble and high hiss.
  function prep(x, rate) {
    const step = Math.floor(rate / 8000), sr = rate / step;
    const y = new Float32Array(Math.floor(x.length / step));
    const k = Math.tan(Math.PI * 1900 / rate);
    const a = 1 / (1 + Math.SQRT2 * k + k*k);
    const b = k*k*a, c = 2 * (k*k - 1) * a, d = (1 - Math.SQRT2*k + k*k) * a;
    const dc = 1 - Math.exp(-2*Math.PI * 44 / rate);
    let low = 0, low2 = 0, p1 = 0, p2 = 0, u1 = 0, u2 = 0, n = 0;
    for (let i = 0; i < y.length * step; i++) {
      const v = Number.isFinite(x[i]) ? x[i] : 0;
      low += dc*(v-low);
      const h = v-low;
      low2 += dc*(h-low2);
      const z = h-low2;
      const f = b*z + p1;
      p1 = 2*b*z - c*f + p2;
      p2 = b*z - d*f;
      const g = b*f + u1;
      u1 = 2*b*f - c*g + u2;
      u2 = b*f - d*g;
      if ((i + 1) % step === 0) y[n++] = g;
    }
    return {y, sr};
  }

  // Search a centered 56 ms normalized difference curve. Favor the first
  // strong repetition, not the loudest harmonic or a multiple of the period.
  function pitchAt(y, mid, sr, curve) {
    const start = Math.max(0, mid - Math.round(.028*sr));
    const end = Math.min(y.length, mid + Math.round(.028*sr));
    const low = Math.floor(sr/1050), high = Math.min(Math.ceil(sr/60), (end-start)>>1);
    if (high <= low+2) return null;
    let left = 0, right = 0;
    for (let i=start;i<end;i++) left += y[i]*y[i];
    right = left;
    for (let lag=1;lag<=high+1;lag++) {
      left -= y[end-lag]*y[end-lag];
      right -= y[start+lag-1]*y[start+lag-1];
      if (lag < low-1) continue;
      let cross = 0;
      for (let i=start;i<end-lag;i++) cross += y[i]*y[i+lag];
      curve[lag] = 2*cross / (left + right + 1e-20);
    }
    const maxima = [];
    let best = 0;
    for (let lag=low;lag<=high;lag++) {
      const l = curve[lag-1], v = curve[lag], r = curve[lag+1];
      if (v < .5 || v <= l || v < r) continue;
      const dx = clamp((l-r) / (2*(l+r-2*v)), -.5, .5);
      const hz = sr/(lag+dx);
      if (hz < 59.9 || hz > 1050.5) continue;
      const clarity = clamp(v - .25*(l-r)*dx, 0, 1);
      best = Math.max(best, clarity);
      maxima.push({p:69 + 12*Math.log2(hz/440), clarity});
    }
    return maxima.find(m => m.clarity >= Math.max(.62,best-.032)) || null;
  }

  // Compare the plateaus on opposite sides. A single wobbly frame or a
  // halfway pitch in a glide should not create a new MIDI event.
  function splitNotes(frames) {
    const n = frames.length, f = frames.map(x => x.p);
    const m = f.map((v,i) => median(f.slice(Math.max(0,i-2),i+3)));
    const candidates = [];
    for (let i=6; i<=n-6; i++) {
      const left = sort(m.slice(Math.max(0,i-8),i)), right = sort(m.slice(i,i+8));
      const diff = Math.abs(median(left)-median(right));
      const spread = q(left,.8)-q(left,.2) + q(right,.8)-q(right,.2);
      const score = Math.min(4,diff) - .72*spread;
      if (diff >= .70 && score >= .52) candidates.push({i,score});
    }
    // Look across brief glides and octave glitches at transitions. Long
    // neighbor windows avoid treating a vibrato cycle as a pitch change.
    for (let i=14;i<n-14;i++) {
      const left = m.slice(i-14,i-3), right = m.slice(i+3,i+14);
      const pl = median(left), pr = median(right);
      const diff = Math.abs(pl-pr);
      if (diff < .74) continue;
      const spread = q(left,.8)-q(left,.2)+q(right,.8)-q(right,.2);
      const score = diff - .65*spread;
      if (score < .60) continue;
      const mid = (pl+pr)/2, sign = Math.sign(pr-pl);
      if (sign*(m[i-1]-mid)>0 || sign*(m[i]-mid)<0) continue;
      if (!candidates.some(c=>Math.abs(c.i-i)<10)) candidates.push({i,score:.45});
    }
    // Strongest boundary wins inside one minimum note length.
    candidates.sort((a,b) => b.score-a.score);
    const boundaries = [0,n];
    for (const c of candidates) {
      if (boundaries.every(b => Math.abs(b-c.i)>=7)) boundaries.push(c.i);
    }
    sort(boundaries);
    const ranges = [];
    for(let k=1;k<boundaries.length;k++) {
      const a = boundaries[k-1], b = boundaries[k];
      const center = median(m.slice(a,b));
      ranges.push({a,b,center});
    }
    // Fold short, still-moving pitches back into the connecting slide.
    for(let i=1; i<ranges.length-1;) {
      const l = ranges[i-1], x = ranges[i], r = ranges[i+1];
      const h = Math.max(2,Math.floor((x.b-x.a)*.34));
      const drift = median(m.slice(x.b-h,x.b))-median(m.slice(x.a,x.a+h));
      if (x.b-x.a<30 && (l.center-x.center)*(r.center-x.center)<0 &&
          Math.abs(drift)>.45 && (r.center-l.center)*drift>0) {
        const mid = Math.round((x.a+x.b)/2);
        l.b = mid; r.a = mid;
        ranges.splice(i,1);
      } else i++;
    }
    for(let i=1; i<ranges.length;) {
      const l = ranges[i-1], x = ranges[i];
      if (Math.abs(x.center-l.center)<.68 || Math.round(x.center)===Math.round(l.center)) {
        l.b = x.b;
        l.center = median(m.slice(l.a,l.b));
        ranges.splice(i,1);
      } else i++;
    }
    return ranges.map(r => frames.slice(r.a,r.b));
  }

  function analyze(samples, sampleRate, opts={}) {
    if (!samples || !Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 192000)
      throw new RangeError('Expected mono PCM at 8 to 192 kHz');
    const notes = [];
    const seconds = samples.length/sampleRate;
    if (seconds < .065) return {notes};
    const {y,sr} = prep(samples,sampleRate);
    const hop = Math.round(.01*sr), dt = hop/sr;
    const curve = new Float64Array(Math.ceil(sr/60)+3);
    const rms = [];
    for(let i=0;i<y.length;i+=hop) {
      let sum=0;
      for(let j=i;j<Math.min(y.length,i+hop);j++) sum+=y[j]*y[j];
      rms.push(Math.sqrt(sum/hop));
    }
    const levels = sort(rms.slice());
    const peak = levels[levels.length-1];
    if (peak < .0001) return {notes};
    const reference = Math.max(q(levels,.98),peak*.22);
    const floor = q(levels,.15);
    const gate = Math.max(.00005, reference*.024, floor<reference*.22 ? floor*1.6 : 0);
    let active = [];
    function flush() {
      if (active.length>=7) {
        for (const segment of splitNotes(active)) {
          const first = segment[0].i, last = segment[segment.length-1].i;
          const duration = Math.min(seconds,(last+1)*dt)-first*dt;
          const pitch = median(segment.map(x=>x.p));
          const midi = Math.round(pitch);
          const spread = median(segment.map(x=>Math.abs(x.p-pitch)));
          const clarity = median(segment.map(x=>x.clarity));
          if (duration<.064 || clarity<.68 || spread>1.45) continue;
          const level = q(sort(segment.map(x=>rms[x.i])),.8);
          const confidence = clamp(clarity*(1-.26*Math.min(1,spread)),0,1);
          notes.push({time:first*dt,duration,midi,velocity:clamp(Math.round(108 + 36*Math.log10(level/reference)),1,127),
            confidence,cents:(pitch-midi)*100,hz:440*Math.pow(2,(pitch-69)/12),kind:'melody'});
        }
      }
      active=[];
    }
    for(let i=0;i<rms.length;i++) {
      const p = rms[i]>=gate ? pitchAt(y, i*hop+(hop>>1),sr,curve) : null;
      if (p) active.push({i,p:p.p,clarity:p.clarity});
      else if (active.length && i-active[active.length-1].i >= 3) flush();
    }
    flush();
    return {notes};
  }
  root.VoiceMelody = {analyze};
})(globalThis);
