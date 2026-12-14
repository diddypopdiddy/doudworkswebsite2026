/* Web Audio. Build the engine and noise buffers once, locally. Speed drives
 * the tire sound, engine revolutions drive the combustion loop, and load
 * changes the intake and exhaust tone. Short cues never loop. */
RT.createAudio = function () {
  const {clamp,seeded}=RT.U;
  const chance=seeded(919),tau=2*Math.PI;
  let ctx=null, master, road, grain, motor, air, tires, wind, scrub, cars, passPan, reverse;
  let enabled=true, engineOn=true, unavailable=false, speaking=false, onRoad=false;
  let musicOn=false, radio=null, quietUntil=0, roadLevel=0;
  let ignition=-10, previous=0, gear=0, joints=0, chirpAt=0, lastShift=-1;
  function gain(value,to) {
    const g=ctx.createGain();g.gain.value=value;g.connect(to);return g;
  }
  function pan(to,side=0) {
    if(!ctx.createStereoPanner)return to;
    const p=ctx.createStereoPanner();p.pan.value=side;p.connect(to);return p;
  }
  function filter(type,hz,q,to){
    const f=ctx.createBiquadFilter();
    f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(to);return f;
  }
  function loop(buffer,type,hz,q,to,offset=0) {
    const amp=gain(0,to),eq=filter(type,hz,q,amp);
    const src=ctx.createBufferSource();
    src.buffer=buffer;src.loop=true;src.connect(eq);src.start(0,offset);
    return {src,eq,amp};
  }
  function motorSample(){
    // Two seconds at 1800 RPM, four slightly different firing pulses
    // per cycle. Wrap the resonant tails across the seam of the sample.
    const rate=24000, b=ctx.createBuffer(1,rate*2,rate);
    const pcm=b.getChannelData(0),r=seeded(928);
    const cylinders=[.95,1.03,.88,1.08];
    for(let p=0;p<120;p++){
      const amplitude=cylinders[p%4]*(.895+r()*.22);
      const at=Math.floor(p*rate/60+r()*19);
      const tuning=.95+r()*.1;
      for(let j=0;j<1280;j++){
        const t=j/rate, angle=t*tau*tuning;
        const thud=Math.sin(angle*86+.75*(1-Math.exp(-t*770)))*Math.exp(-t*85);
        const resonances=.53*Math.sin(angle*173+.21)*Math.exp(-t*115)+
          .31*Math.sin(angle*254-.8)*Math.exp(-t*126)+.19*Math.sin(angle*428)*Math.exp(-t*238);
        const pressure=(r()-.5)*.37*Math.exp(-t*155);
        pcm[(at+j)%pcm.length]+=(thud+resonances+pressure)*amplitude*(1-Math.exp(-t*1030));
      }
    }
    let dc=0;
    for(let i=0;i<pcm.length;i++){pcm[i]=Math.tanh(pcm[i]*1.16);dc+=pcm[i];}
    for(let i=0;i<pcm.length;i++)pcm[i]-=dc/pcm.length;
    return b;
  }
  function start() {
    if(unavailable)return;
    if(ctx){resume();return;}
    const AC=window.AudioContext || window.webkitAudioContext;
    if(!AC)return;
    try{
      ctx=new AC({latencyHint:'interactive'});
      master=gain(enabled?.76:0,ctx.destination);
      road=gain(0,master);
      grain=ctx.createBuffer(1,Math.round(ctx.sampleRate*3.2),ctx.sampleRate);
      const pcm=grain.getChannelData(0),r=seeded(178);
      for(let i=0;i<pcm.length;i++)pcm[i]=r()*2-1;
      motor=loop(motorSample(),'lowpass',470,.61,road);
      air=loop(grain,'bandpass',180,.85,road,.52);
      tires=loop(grain,'bandpass',540,.66,road,.81);
      wind=loop(grain,'lowpass',440,.46,road,1.44);
      scrub=loop(grain,'bandpass',1420,1.1,road,2.18);
      passPan=pan(road);cars=loop(grain,'bandpass',710,.65,passPan,2.83);
      reverse=loop(grain,'bandpass',480,23,road,.17);
      resume();
    }catch {
      // Audio restrictions or an unavailable output must never block a drive.
      unavailable=true;
      if(ctx?.close)ctx.close().catch(()=>{});
      ctx=null;
    }
  }
  function smooth(param,value,rate=.054){
    param.setTargetAtTime(value,ctx.currentTime,rate);
  }
  function mix(){
    if(ctx)smooth(master.gain,!enabled?0:speaking?.105:.76,.021);
  }
  function setEnabled(v){enabled=v;mix();if(!v)setEngine(0,0,false);}
  function setSpeaking(v){speaking=v;mix();}
  function setEngineOn(v){engineOn=v;if(!v)setEngine(0,0,false);}
  function setMusic(v) {
    musicOn=!!v;
    if(!musicOn)radio?.tick(false);
  }
  function setEngine(speed, throttle, running, state={}, traffic=[]) {
    if(!ctx)return;
    const t=ctx.currentTime;
    const play=running && enabled && musicOn;
    const quiet=t<quietUntil;
    if(play && !radio) {
      try {radio=RT.createDriveRadio(ctx,master);} catch {musicOn=false;}
    }
    radio?.tick(play,quiet);
    if(!running || !engineOn || !enabled) {
      if(onRoad)smooth(road.gain,0,.033);
      onRoad=false;gear=0;previous=t;
      return;
    }
    const target=quiet?.36:play?.72:1;
    if(!onRoad || target!==roadLevel) {
      roadLevel=target;
      smooth(road.gain,target,quiet?.018:.095);
    }
    if(!onRoad){
      onRoad=true;previous=t;
      chirpAt=t+3.2+chance()*5.5;
    }
    const v=Math.abs(speed),load=clamp(throttle||0,0,1);
    const dt=clamp(t-previous,0,.14);previous=t;
    const moving=clamp(v/16,0,1.36),idle=clamp(1-v*.42,0,1);
    const time=t-ignition;
    const startUp=clamp((time-.15)*4,0,1);
    const flare=670*Math.exp(-(((time-.39)/.23)**2));
    const wobble=1+(.003+.013*idle)*Math.sin(t*8.2)+.005*Math.cos(23*t);
    const rpm=clamp((state.rpm||860)+flare,580,6650);
    const rpmRatio=rpm/1800*wobble;
    smooth(motor.src.playbackRate,rpmRatio,.038);
    smooth(motor.eq.frequency,315+rpm*.102+load*810);
    smooth(motor.amp.gain,(.055+.086*load+.033*moving+flare*.00007)*startUp);
    smooth(air.amp.gain,(.05+.224*load+.034*moving)*startUp);
    smooth(air.eq.frequency,147+rpm*.054+load*85);
    smooth(air.src.playbackRate,.76+.14*rpmRatio);
    const turning=clamp(((Math.abs(state.yaw||0)*v)-4.5)/5,0,1);
    const braking=clamp(((state.brakePressure||0)-.65)*3.3,0,1)*clamp(v*.13,0,1);
    smooth(scrub.amp.gain,.077*turning+.038*braking);
    smooth(scrub.eq.frequency,1020+22*v+290*turning);
    smooth(tires.src.playbackRate,.54+v*.043);
    smooth(tires.eq.frequency,390+v*19);
    smooth(tires.amp.gain,.127*moving+.042*braking+.009*turning);
    smooth(wind.amp.gain,.011+.17*moving*moving,.20);
    smooth(reverse.eq.frequency,400+v*108);
    smooth(reverse.amp.gain,speed<-.05?Math.min(.33,v*.076):0);

    // The mechanical shift has its own impulse. The rev drop comes from
    // the actual gearbox, including the pause between two ratios.
    if(gear && state.gear && gear!==state.gear && t-lastShift>.4) {
      if(gear>0 && state.gear>0) {
        thump(.038,110,0,road); burst(370,.093,.085,.009,road);
      }else if(t>lastShift+.8) sfx.shift();
      lastShift=t;
    }
    gear=state.gear;
    joints+=v*dt;
    if(joints>24) {
      joints-=24+chance()*7;
      const level=.011+.012*moving;
      thump(level,102,0,road);thump(level*.84,91,2.5/Math.max(3,v),road);
    }
    // Passing cars move across the stereo field. Closing speed shapes the
    // pitch independently of which direction the player is heading.
    const fx=Math.sin(state.heading||0), fz=Math.cos(state.heading||0);
    let strength=0,shift=0,side=0;
    for(const c of traffic){
      const x=c.x-state.x,z=c.z-state.z;
      if(Math.abs(x)>27||Math.abs(z)>27||c.v<.45)continue;
      const d=Math.hypot(x,z);
      if(d>=27)continue;
      const dx=Math.sin(c.h)*c.v-fx*speed,dz=Math.cos(c.h)*c.v-fz*speed;
      const volume=Math.min(1,Math.hypot(dx,dz)/18)*(1-d/27)**1.8;
      if(volume<=strength)continue;
      strength=volume;side=clamp((fx*z-fz*x)/Math.max(3,d*.62),-1,1);
      shift=clamp(-(x*dx+z*dz)/Math.max(1,d),-30,30);
    }
    if(passPan.pan)smooth(passPan.pan,side,.045);
    smooth(cars.src.playbackRate,1+.009*shift);
    smooth(cars.eq.frequency,594+shift*10);
    smooth(cars.amp.gain,strength*.36);
    if(t>=chirpAt && v<7 && (state.x>190 || state.x>44 && state.z>123 || state.z< -198)){
      chirpAt=t+6.8+chance()*8.9;
      const pitch=1700+chance()*730;
      const tree=pan(road,chance()*1.5-.75);
      for(let i=0;i<3;i++){
        const note=pitch*(i===1?1.21:1);
        tone(note,.125,.021,i*.176,note*1.39,'sine',tree,.025);
        tone(note*1.24,.093,.013,i*.176+.07,note*.85,'sine',tree);
      }
    }
  }

  function envelope(duration,volume,delay,to,attack) {
    const amp=gain(0,to),t=ctx.currentTime+delay;
    const peak=t+Math.min(duration*.32,attack);
    amp.gain.setValueAtTime(.00001,t);
    amp.gain.linearRampToValueAtTime(volume,peak);
    amp.gain.exponentialRampToValueAtTime(volume*.19,t+duration*.48);
    amp.gain.exponentialRampToValueAtTime(.00001,t+duration);
    return amp;
  }
  function tone(hz,duration,level,delay=0,end=hz,type='sine',bus=master,attack=.006) {
    if(!ctx||!enabled)return;
    const source=ctx.createOscillator(),t=ctx.currentTime+delay;
    source.type=type;source.frequency.setValueAtTime(hz,t);
    if(end!==hz)source.frequency.exponentialRampToValueAtTime(end,t+duration);
    source.connect(envelope(duration,level,delay,bus,attack));source.start(t);source.stop(t+duration+.003);
  }
  function burst(hz,duration,level,delay=0,bus=master,q=.72) {
    if(!ctx||!enabled)return;
    const t=ctx.currentTime+delay,src=ctx.createBufferSource();
    src.buffer=grain;
    const eq=filter('bandpass',hz,q,envelope(duration,level,delay,bus,.003));
    src.connect(eq);src.start(t,chance()*1.95);src.stop(t+duration+.002);
  }
  function thump(level,frequency,delay=0,bus=master){
    tone(frequency*1.5,.143,level,delay,frequency*.55,'sine',bus,.002);
    burst(190,.125,level*1.7,delay+.003,bus);
  }
  function relay(strong,delay=0,bus=master){
    const f=strong?984:713, level=strong?1:.74;
    burst(strong?3200:2480,.039,.155*level,delay,bus);
    tone(f,.046,.049*level,delay,f*.68,'sine',bus,.001);
    tone(f*.49,.071,.048*level,delay+.006,f*.36,'sine',bus,.001);
    burst(2210,.018,.076*level,delay+.013,bus);
  }
  // Short electric-piano notes with a soft hammer, a detuned overtone
  // and a quiet octave tail. The same voicing ties the game cues together.
  function key(hz,delay=0,length=.48,level=.116,side=0) {
    if(!ctx||!enabled)return;
    const bus=pan(master,side);
    tone(hz,length,level,delay,hz*.998,'sine',bus,.008);
    tone(hz*2.006,length*.62,level*.34,delay,hz*2,'sine',bus,.004);
    tone(hz*3.967,length*.36,level*.114,delay,hz*3.913,'sine',bus,.002);
    tone(hz*1.002,length*.98,level*.16,delay+.037,hz*1.004,'sine',bus,.018);
    burst(1060,.047,level*.39,delay,bus);
  }
  const sfx={
    ignition() {
      if(!enabled||!engineOn||!ctx)return;
      ignition=ctx.currentTime;
      relay(true,0,road);
      for(let i=0;i<5;i++)thump(.093,87+i*13,.042+i*.048,road);
      tone(378,.276,.043,.036,568,'triangle',road,.035);
      burst(710,.349,.18,.054,road);
    },
    press(){burst(2200,.032,.098);tone(660,.063,.046,0,485,'sine',master,.002);},
    shift(){
      if(!ctx||!enabled)return;
      lastShift=ctx.currentTime;
      relay(false);thump(.108,117,.064);burst(1280,.092,.14,.057);
    },
    brakeCue(){
      if(ctx)quietUntil=ctx.currentTime+.36;
      key(659.26,0,.22,.083,-.14);key(493.88,.092,.31,.085,.1);
    },
    tick(on=true){relay(on);},
    card(){key(392,0,.37,.081,-.18);key(587.33,.078,.48,.108,.12);},
    note(){
      burst(1710,.114,.105);burst(2880,.165,.08,.044);
      key(440,.064,.39,.085);key(659.26,.155,.47,.094,.12);
    },
    correct(){
      key(392,0,.44,.103,-.17);key(493.88,.076,.47,.105);key(783.99,.166,.65,.102,.17);
    },
    wrong(){key(329.63,0,.34,.10);key(293.66,.136,.49,.092);key(196,.143,.43,.079,-.12);},
    smooth(){key(587.33,0,.22,.06);key(880,.078,.34,.063,.14);},
    stamp(){
      thump(.163,126);burst(835,.093,.26,.007);relay(false,.064);
      key(987.77,.098,.43,.084,.16);
    },
    warn(){
      for(const t of [0,.185]){
        tone(440,.16,.092,t,410,'triangle');tone(660,.17,.047,t+.002,616);
      }
    },
    radio(){
      relay(false);burst(1540,.186,.24,.028,master,1.37);
      key(659.26,.077,.225,.089,-.32);key(987.77,.132,.39,.075,.34);
      burst(2100,.079,.074,.213);
    },
    pullOver(){
      if(!ctx||!enabled)return;
      // Two sweeps then a short reflection, never a looping siren.
      const t=ctx.currentTime;
      for(const [echo,vol,side] of [[0,.137,-.18],[.087,.032,.42]]){
        const o=ctx.createOscillator(), amp=gain(0,pan(master,side));
        o.type=echo?'sine':'triangle';
        for(const [n,delay] of [0,.486].entries()){
          const at=t+delay+echo;
          const pitch=n?1.08:1;
          o.frequency.setValueAtTime(497*pitch,at);
          o.frequency.exponentialRampToValueAtTime(1110*pitch,at+.142);
          o.frequency.exponentialRampToValueAtTime(915*pitch,at+.192);
          o.frequency.exponentialRampToValueAtTime(433*pitch,at+.441);
          amp.gain.setValueAtTime(.00001,at);
          amp.gain.linearRampToValueAtTime(vol,at+.05);
          amp.gain.setValueAtTime(vol*.87,at+.238);
          amp.gain.exponentialRampToValueAtTime(.00001,at+.446);
        }
        o.connect(amp);o.start(t);o.stop(t+1+echo);
      }
      burst(1030,.115,.082,.01);
    },
    bump(type='curb',impact=5){
      const heavy=type==='crash',k=clamp((Number(impact)||5)/10,.5,1.2);
      thump((heavy?.245:.158)*k,heavy?98:144);
      burst(heavy?676:310,.245,.39*k,.003);
      burst(2200,.077,.164*k,.01);
      thump(.12*k,109,.108);
      if(heavy){
        burst(1140,.36,.248*k,.057);
        tone(322,.348,.071*k,.013,178,'triangle');
        relay(false,.14);thump(.066,140,.209);
      }
    },
    finish(){
      [392,493.88,587.33,783.99,987.77,1174.66].forEach((pitch,i)=>key(pitch,i*.113,.63,.107,(i-2)*.123));
      key(293.66,.563,.95,.073,-.17);key(392,.56,1.03,.11);key(783.99,.565,.88,.088,.18);
    }
  };
  function suspend(){if(ctx?.state==='running')ctx.suspend().catch(()=>{});}
  function resume(){if(ctx && ['suspended','interrupted'].includes(ctx.state))ctx.resume().catch(()=>{});}
  return {start,setEngine,setEnabled,setEngineOn,setMusic,setSpeaking,sfx,suspend,resume};
};
