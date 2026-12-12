/* Tiny synthesized sound kit (no audio files needed). */
RT.createAudio = function () {
  let ctx = null, master = null, engine = null, engineGain = null, engineFilter = null, enabled = true, engineOn = true;

  let unavailable = false, tire, wind, passing, pan;
  function noise(buffer, type, hz, q) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer=buffer; src.loop=true;
    filter.type=type; filter.frequency.value=hz; filter.Q.value=q;
    amp.gain.value=0;
    src.connect(filter);filter.connect(amp);src.start();
    return {src,filter,amp};
  }
  function start() {
    if (unavailable) return;
    if (ctx) { resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // A blocked audio device must not prevent driving.
    try { ctx = new AC(); } catch { unavailable = true; return; }
    master = ctx.createGain(); master.gain.value = enabled ? 0.6 : 0; master.connect(ctx.destination);
    engine = ctx.createOscillator();
    // Four-cylinder firing pulses and quieter upper harmonics.
    const partials = new Float32Array([0,1,.59,.34,.2,.16,.094,.06,.04]);
    engine.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(partials.length),partials));
    engine.frequency.value=32;
    const sub = ctx.createOscillator(); sub.type = 'triangle'; sub.frequency.value = 20;
    engineFilter = ctx.createBiquadFilter(); engineFilter.type = 'lowpass'; engineFilter.frequency.value = 300;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engine.connect(engineFilter); sub.connect(engineFilter); engineFilter.connect(engineGain); engineGain.connect(master);
    engine.start(); sub.start();
    engine._sub = sub;
    const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*2.7),ctx.sampleRate);
    const data=buffer.getChannelData(0),rand=RT.U.seeded(177);
    for(let i=0;i<data.length;i++) data[i]=rand()*2-1;
    tire=noise(buffer,'bandpass',485,.78);
    wind=noise(buffer,'lowpass',270,.52);
    passing=noise(buffer,'bandpass',530,.86);
    tire.amp.connect(master);wind.amp.connect(master);
    if (ctx.createStereoPanner) {
      pan=ctx.createStereoPanner();passing.amp.connect(pan);pan.connect(master);
    } else passing.amp.connect(master);
  }

  function setEnabled(v) { enabled = v; if (master) master.gain.setTargetAtTime(v ? 0.6 : 0, ctx.currentTime, 0.05); }

  function setEngine(speed, throttle, running, state, cars) {
    if (!ctx) return;
    const t=ctx.currentTime;
    const ease=(param,value,rate=.065)=>param.setTargetAtTime(value,t,rate);
    if (!running || !engineOn || !enabled) {
      for (const g of [engineGain,tire.amp,wind.amp,passing.amp]) ease(g.gain,0,.045);
      return;
    }
    const v=Math.abs(speed), roll=RT.U.clamp(v/16,0,1.4);
    const rpm=state.rpm || 850, hz=rpm/30;
    ease(engine.frequency,hz);ease(engine._sub.frequency,hz/2);
    ease(engineFilter.frequency,260+throttle*440+hz*1.65);
    ease(engineGain.gain,.013+throttle*.038+roll*.009);
    // Asphalt noise follows road speed independently of the gearbox.
    ease(tire.src.playbackRate,.63+v*.04);
    ease(tire.filter.frequency,410+v*19);
    ease(tire.amp.gain,roll*.048+Math.min(.03,Math.abs(state.yaw)*v*.0013));
    ease(wind.amp.gain,roll*roll*.058,.21);
    const fx=Math.sin(state.heading), fz=Math.cos(state.heading);
    let loudest=0, pitch=500, side=0;
    for(const c of cars) {
      const x=c.x-state.x,z=c.z-state.z,d=Math.hypot(x,z);
      if(d>23 || c.v<.4)continue;
      const dx=Math.sin(c.h)*c.v-fx*speed,dz=Math.cos(c.h)*c.v-fz*speed;
      const strength=Math.min(1,Math.hypot(dx,dz)/21)*(1-d/23)**2;
      if(strength<=loudest)continue;
      loudest=strength;
      side=RT.U.clamp((fx*z-fz*x)/Math.max(4,d*.53),-1,1);
      pitch=550-RT.U.clamp((x*dx+z*dz)/Math.max(1,d),-30,30)*8;
    }
    if(pan)ease(pan.pan,side);
    ease(passing.filter.frequency,pitch);
    ease(passing.amp.gain,loudest*.15);
  }

  function tone(freq, dur, type = 'sine', vol = 0.25, delay = 0, slideTo) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }

  const sfx = {
    card() { tone(660, 0.14, 'triangle', 0.18); tone(880, 0.2, 'triangle', 0.16, 0.08); },
    note() { tone(523, 0.16, 'sine', 0.18); tone(784, 0.24, 'sine', 0.15, 0.1); },
    correct() { tone(523, 0.14, 'triangle', 0.22); tone(659, 0.14, 'triangle', 0.22, 0.1); tone(784, 0.3, 'triangle', 0.22, 0.2); },
    wrong() { tone(220, 0.25, 'square', 0.08); tone(196, 0.35, 'square', 0.07, 0.15); },
    stamp() { tone(140, 0.12, 'square', 0.16, 0, 70); tone(1046, 0.25, 'sine', 0.12, 0.08); },
    smooth() { tone(523,.095,'sine',.07); tone(784,.14,'sine',.058,.09); },
    tick() { tone(1800, 0.025, 'square', 0.05); },
    warn() { tone(440, 0.12, 'square', 0.07); tone(440, 0.12, 'square', 0.07, 0.18); },
    pullOver() { tone(520, 0.28, 'triangle', 0.22, 0, 850); tone(850, 0.46, 'triangle', 0.2, 0.23, 410); },
    bump() { tone(90, 0.18, 'sawtooth', 0.18, 0, 50); },
    finish() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.18, i * 0.12)); }
  };

  // Silence everything while the tab is hidden; pick back up when it returns.
  function suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }
  function setEngineOn(v) { engineOn = v; if (!v) setEngine(0,0,false); }
  return { start, setEngine, setEnabled, setEngineOn, sfx, suspend, resume };
};
