/* VoiceSound: original synthesized patches. Times in seconds; MIDI velocity 1–127. */
(function (root) {
  'use strict';
  const tau = 2 * Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const finite = (x, d) => Number.isFinite(+x) ? +x : d;
  const pitch = n => clamp(Math.round(finite(n.midi, 60)), 0, 127);
  const duration = n => Math.max(.01, finite(n.duration, .18));
  const velocity = n => {
    const v = finite(n.velocity, 104);
    return clamp(v >= 1 ? v / 127 : v, 0, 1);
  };
  const kitCache = new WeakMap();

  // Resonant band source for membrane attacks, snare wires and cymbal air.
  function band(rate, hz, q) {
    const a = tau * Math.min(.45, hz / rate);
    const b = Math.sin(a) / (2 * q);
    const b0 = b / (1 + b), c1 = 2 * Math.cos(a) / (1 + b), c2 = (1 - b) / (1 + b);
    let last = 0, older = 0, out = 0, prev = 0;
    return x => {
      const y = b0 * (x - older) + c1 * out - c2 * prev;
      older = last; last = x; prev = out; out = y;
      return y;
    };
  }

  // Short synthesized one-shots, cached per context. Two stick positions and two
  // attack strengths avoid a single repeated sample on a string of identical hits.
  function drum(ctx, patch, key, v, pos) {
    let cache = kitCache.get(ctx);
    if (!cache) kitCache.set(ctx, cache = new Map());
    const kick = key === 36 || key === 35;
    const tom = [41,43,45,47,48,50].includes(key);
    const hat = [42,44,46,49,51].includes(key);
    const open = hat && key >= 46;
    const dust = patch === 'dust', sub = patch === '808';
    const hard = v >= .73;
    const tag = [patch,key,+hard,pos].join('/');
    if (cache.has(tag)) return cache.get(tag);
    // Fixed rates keep the tone consistent across devices and offline bounces.
    const sr = hat ? 44100 : kick || tom ? 24000 : 32000;
    const seconds = (kick ? sub ? 1.48 : .66 : tom ? .8 : hat ? open ? .89 : .165 : .57) * (dust ? .75 : 1);
    const len = Math.ceil(seconds * sr);
    const buf = ctx.createBuffer(2, len, sr);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let state = (0x43752a ^ (key * 809) ^ (pos * 5879)) | 0;
    const noise = () => {
      state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
      return state / 2147483648;
    };
    const mid = band(sr, hat ? 5950 : kick ? 1280 : 2260, hat ? 2 : .95);
    const hi = band(sr, hat ? 10100 : 6100, 1.45);
    const lo = band(sr, 840, 1.85);
    const f = (tom ? 94 * Math.pow(2,(key - 41) / 12) : kick ? sub ? 46 : dust ? 61 : 55 : sub ? 188 : dust ? 166 : 182) * (pos && !sub ? 1.011 : 1);
    const bright = hard ? 1 : .58;
    let largest = .0001, last = 0, smooth = 0, held = 0;
    const a = Math.floor(.0077*sr), b = Math.floor(.0129*sr), c = Math.floor(.0207*sr), d = Math.floor(.0329*sr);
    const room = sub ? .018 : dust ? .072 : .116;
    const crush = Math.max(1,Math.round(sr/15500));
    for (let i=0; i<len; i++) {
      const t = i / sr, t2 = t * tau;
      const transient = (kick || tom) && t > .066;
      const n = transient ? 0 : noise(), m = transient ? 0 : mid(n),
            h = transient ? 0 : hi(n), low = transient || hat ? 0 : lo(n);
      let y;
      if (kick || tom) {
        const drop = tom ? 17 : sub ? 97 : 83;
        const decay = tom ? .045 : sub ? .022 : .026;
        const cycles = f*t + drop*decay*(1-Math.exp(-t/decay)) + (tom ? .06 : .38)*(1-Math.exp(-t/.002));
        const p = tau*cycles;
        const ring = Math.sin(p)*Math.exp(-t/(sub ? .305 : tom ? .15 : .106));
        y = ring + (sub ? .10 : .26)*Math.sin(1.61*p)*Math.exp(-t/.057)
          + (sub ? .09 : .22)*Math.sin(2.27*p)*Math.exp(-t/.042)
          + bright*(.65*m+.29*h+.52*low)*Math.exp(-t/(sub ? .005 : .009));
        if (sub || dust) y = Math.tanh(y*(sub ? 1.47 : 1.9));
        else y = y / (1 + .31*Math.abs(y));
      } else if (hat) {
        // Six inharmonic partials mixed with band-limited air and a short tick.
        const u = t2 * (pos ? 1.021 : 1);
        const metal = Math.sin(3571*u) + Math.sin(4699*u) + Math.sin(5201*u)
                    + Math.sin(7093*u) + Math.sin(7637*u) + Math.sin(9103*u);
        const tick = Math.exp(-t/.0065);
        y = ((.96*m + 1.45*h) * (sub ? .61 : 1) + (sub ? .23 : .085)*metal)
          * (Math.exp(-t/(open ? .146 : sub ? .022 : .028)) + .55*tick)
          + bright*1.2*h*tick;
        const raw = y;
        y = Math.tanh((y - last*.72)*1.15); last = raw;
      } else {
        const p = t2*f + (1 - Math.exp(-t/.018))*2.4;
        const head = .8*Math.sin(p)*Math.exp(-t/.082)
           + .42*Math.sin(p*1.68)*Math.exp(-t/.051)
           + .26*Math.sin(p*2.29)*Math.exp(-t/.033);
        const wires = (.76*m + (hard ? 1.33 : .94)*h + .39*low)
          * (1 - .72*Math.exp(-t/.003))*Math.exp(-t/(sub ? .071 : .083));
        y = (sub ? 1.4 : .88)*head + 1.7*wires + bright*(h+n*.6)*Math.exp(-t/.005);
        if (!dust) y = y / (1 + .36*Math.abs(y));
      }
      if (dust) {
        smooth += .39*(y-smooth);
        if (i%crush === 0) held = Math.round(Math.tanh(2.5*smooth)*180)/180;
        y = held;
      }
      y *= Math.min(1,i/(sr*(kick ? .00098 : .00034)));
      const l = y + room*((i>=a ? L[i-a] : 0) + (i>=c ? .76*R[i-c] : 0) - (i>=d ? .41*R[i-d] : 0));
      const r = y + room*((i>=b ? R[i-b] : 0) + (i>=d ? .73*L[i-d] : 0) - (i>=c ? .35*L[i-c] : 0));
      const fade = Math.min(1,(len-1-i)/(.018*sr));
      L[i] = l*fade*(hat ? .89 : 1);
      R[i] = r*fade*(tom ? .87 : 1);
      largest = Math.max(largest,Math.abs(L[i]),Math.abs(R[i]));
    }
    // Loudness-match the crushed kit and sustained sub against the acoustic transients.
    const peak = dust ? (hat ? .17 : kick ? .265 : tom ? .205 : .24)
      : sub ? (hat ? .20 : kick ? .24 : tom ? .22 : .35)
      : (hat ? .21 : kick ? .46 : .39);
    const scale = peak / largest;
    for (let i=0;i<len;i++) { L[i] *= scale; R[i] *= scale; }
    cache.set(tag,buf);
    return buf;
  }

  function instrument(ctx, destination, when, note, patch, vol) {
    const f = 440*Math.pow(2,(pitch(note)-69)/12);
    const length = duration(note);
    const end = when + length;
    const osc = [];
    // Each partial has its own attack, sustain and key-off. Short notes are
    // released from their current amplitude rather than jumping to sustain.
    function tone(ratio, amp, attack, decay, floor, release, slide = 0) {
      const hz = f*ratio;
      if (hz >= ctx.sampleRate*.48) return;
      const s = ctx.createOscillator(), g = ctx.createGain(), level = amp*vol*(patch === 'bass' ? .77 : 1);
      const peak = when + Math.min(length*.70,attack);
      s.frequency.setValueAtTime(hz*(1+slide),when);
      if (slide) s.frequency.setTargetAtTime(hz,when,.026);
      const valueAt = t => level*(floor + (1-floor)*Math.exp(-(t-peak)/decay));
      g.gain.setValueAtTime(0,when);
      g.gain.linearRampToValueAtTime(level,peak);
      // Exponential envelope approximation that needs no cancelAndHoldAtTime.
      for (let t=peak+.45*decay;t<end && t<peak+6*decay;t+=.45*decay)
        g.gain.exponentialRampToValueAtTime(Math.max(1e-7,valueAt(t)),t);
      g.gain.exponentialRampToValueAtTime(Math.max(1e-7,valueAt(end)),end);
      g.gain.exponentialRampToValueAtTime(1e-7,end+release);
      s.connect(g); g.connect(destination);
      s.start(when); s.stop(end+release+.003);
      osc.push(s);
    }
    if (patch === 'bass') {
      tone(1,.235,.004,.21,.65,.104,.026);
      tone(2,.099,.003,.13,.36,.075,.015);
      tone(3,.062,.002,.08,.15,.066);
      tone(5,.038*vol,.0015,.039,.01,.039);
    } else if (patch === 'synth') {
      for (const detune of [.995,1.005]) {
        tone(detune,.081,.036,.45,.87,.35);
        tone(2*detune,.027,.064,.7,.67,.30);
        tone(3*detune,.012,.094,.54,.42,.28);
        tone(4*detune,.007,.065,.28,.22,.26);
      }
      tone(1,.041,.011,.31,.7,.23);
    } else if (patch === 'pluck') {
      tone(1,.175,.003,.34,.075,.16,.004);
      tone(2.001,.078,.002,.18,.025,.116,.009);
      tone(3.004,.041,.0015,.125,.01,.086);
      tone(4.011,.037,.0012,.085,.001,.055);
      tone(6.023,.016,.001,.034,.001,.044);
      tone(8.05,.013,.001,.019,.001,.04);
    } else {
      tone(1,.169,.006,.88,.18,.24);
      tone(1.003,.044,.014,.71,.09,.30);
      tone(2,.04,.006,.25,.055,.135);
      tone(3.008,.047*vol,.003,.127,.03,.112);
      tone(4.98,.032*vol,.002,.066,.005,.085);
      tone(7.04,.014*vol,.001,.022,.003,.041);
    }
    return {stop(t) {for (const s of osc) s.stop(t);}};
  }

  function trigger(context,destination,note,when,patch) {
    const v = velocity(note);
    const at = Math.max(0,finite(when,context.currentTime));
    if (!v) return {stop(){}};
    if (patch === 'studio' || patch === '808' || patch === 'dust') {
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = drum(context,patch,pitch(note),v,Math.floor(finite(note.time,0)*173.13+.49)&1);
      gain.gain.value = Math.pow(v,.82);
      source.connect(gain); gain.connect(destination);
      source.start(at);
      return source;
    }
    return instrument(context,destination,at,note,patch,v);
  }

  // Standard MIDI File (format 0). Convert absolute seconds at the *encoded*
  // tempo so repeating fractions cannot drift over a long phrase.
  function midi(notes,bpm,{drums=false,patch=''}={}) {
    const ppq = 480;
    const mpqn = clamp(Math.round(60000000/Math.max(1,finite(bpm,120))),1,0xffffff);
    const ticks = t => clamp(Math.round(finite(t,0)*ppq*1000000/mpqn),0,0x0ffffffe);
    const track = [0,255,81,3,mpqn>>16,(mpqn>>8)&255,mpqn&255, 0,255,88,4,4,2,24,8];
    const program = {keys:4,bass:33,pluck:24,synth:89};
    if (!drums && Object.hasOwn(program,patch)) track.push(0,192,program[patch]);
    const channel = drums ? 9 : 0;
    const events = [], last = new Map();
    const ns = Array.from(notes).sort((a,b) => a.time-b.time);
    for (const n of ns) {
      if (velocity(n) <= 0) continue;
      const t = Math.max(0,finite(n.time,0)), start = ticks(t), id = pitch(n);
      const end = Math.max(start+1,ticks(t+duration(n)));
      const vel = Math.max(1,Math.round(velocity(n)*127));
      // Collapse simultaneous unisons; never let a previous note-off cancel a reattack.
      const prev = last.get(id);
      if (prev && prev.on.tick === start) {
        prev.on.v = Math.max(prev.on.v,vel);
        prev.off.tick = Math.max(prev.off.tick,end);
        continue;
      }
      if (prev) prev.off.tick = Math.min(prev.off.tick,start);
      const on = {tick:start,id,v:vel}, off = {tick:end,id,v:0};
      events.push(on,off); last.set(id,{on,off});
    }
    events.sort((a,b) => a.tick-b.tick || a.v-b.v || a.id-b.id);
    function vlq(n) {
      const stack = [n&127];
      while ((n>>>=7)) stack.push(128 | (n&127));
      while (stack.length) track.push(stack.pop());
    }
    let prev = 0;
    for (const {tick,id,v} of events) {
      vlq(tick-prev);
      track.push((v ? 144 : 128)|channel,id,v); prev=tick;
    }
    track.push(0,255,47,0);
    const bytes = new Uint8Array(track.length+22);
    bytes.set([77,84,104,100,0,0,0,6,0,0,0,1,ppq>>8,ppq&255,77,84,114,107]);
    new DataView(bytes.buffer).setUint32(18,track.length,false);
    bytes.set(track,22);
    return bytes;
  }

  function wav(buffer) {
    const channels = Math.min(2,buffer.numberOfChannels);
    const data = Array.from({length:channels},(_,c) => buffer.getChannelData(c));
    const size = channels*buffer.length*2;
    const bytes = new Uint8Array(44+size), view = new DataView(bytes.buffer);
    const u16 = (i,x) => view.setUint16(i,x,true);
    const u32 = (i,x) => view.setUint32(i,x,true);
    bytes.set([82,73,70,70]); u32(4,size+36);
    bytes.set([87,65,86,69,102,109,116,32],8); u32(16,16);
    u16(20,1); u16(22,channels); u32(24,buffer.sampleRate);
    u32(28,2*buffer.sampleRate*channels); u16(32,channels*2); u16(34,16);
    bytes.set([100,97,116,97],36); u32(40,size);
    let j = 44;
    for (let i=0;i<buffer.length;i++) for (const samples of data) {
      const x = clamp(samples[i],-1,1);
      view.setInt16(j,Math.round(x*(x<0 ? 32768 : 32767)),true); j+=2;
    }
    return bytes;
  }

  root.VoiceSound = {trigger,midi,wav};
})(globalThis);
