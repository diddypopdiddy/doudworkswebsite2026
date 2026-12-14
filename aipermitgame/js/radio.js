/* "Maple at Six" • Pathway FM. An original instrumental for the drive.
 * Small mono samples are made once, on demand. The Web Audio clock plays
 * the notes so neither animation rate nor the physics steps set the tempo. */
RT.createDriveRadio = function(ctx,output) {
  const mix=ctx.createGain(), tau=Math.PI*2, rate=24000;
  const rand=RT.U.seeded(1608);
  mix.gain.value=0; mix.connect(output);
  const voice=(duration,fn)=>{
    const b=ctx.createBuffer(1,Math.ceil(rate*duration),rate);
    const ch=b.getChannelData(0);
    let prev=0;
    for(let i=0;i<ch.length;i++){
      const t=i/rate, n=rand()*2-1;
      const sample=fn(t,n,n-prev);
      ch[i]=sample*Math.min(1,260*t,85*(duration-t));
      prev=n;
    }
    return b;
  };
  const {sin,exp}=Math;
  const piano=voice(2.2,(t,n)=>{
    const p=t*tau*220;
    const body=sin(p+.61*sin(2.008*p)*exp(-4.2*t));
    return (.81*body+.21*sin(1.003*p)+.10*sin(4.01*p)*exp(-4*t))*exp(-2.45*t)
      +n*.026*exp(-88*t);
  });
  const bass=voice(1.5,(t,n)=>{
    const p=t*tau*55+.45*(1-exp(-172*t));
    return (.8*sin(p)+.32*sin(2*p)*exp(-2*t)+.18*sin(3.005*p)*exp(-4*t)
      +.12*sin(5*p)*exp(-9*t)+.05*n*exp(-80*t))*exp(-1.27*t);
  });
  const lead=voice(1.7,(t,n)=>{
    const p=t*tau*440+.19*sin(t*32)*Math.min(1,t*3.2);
    return (.79*sin(p+.68*exp(-7*t)*sin(2*p))+.21*sin(2.004*p)
      +.065*sin(3*p)+.016*n)*exp(-2.1*t)*Math.min(1,t*42);
  });
  const kick=voice(.42,(t,n)=>.94*sin(t*tau*49+7.8*(1-exp(-66*t)))*exp(-10.5*t)+.32*n*exp(-230*t));
  const rim=voice(.25,(t,n,d)=>{
    const shell=.55*sin(t*tau*187+.9*(1-exp(-80*t)))+.24*sin(t*tau*329);
    return shell*exp(-30*t)+(.53*n+.25*d)*exp(-19*t)+.28*sin(1740*t*tau)*exp(-127*t);
  });
  const hat=voice(.23,(t,n,d)=>(.49*d+.13*sin(t*tau*6727)+.08*sin(t*tau*7883))*exp(-32*t));
  const shaker=voice(.14,(t,n,d)=>.46*d*exp(-28*t)*Math.min(1,t*93));
  const channels=[-.26,0,.26].map(side=>{
    if(!side || !ctx.createStereoPanner)return mix;
    const bus=ctx.createStereoPanner();bus.pan.value=side;bus.connect(mix);return bus;
  });
  function play(buffer,when,vol,ratio=1,duration=1.8,channel=1) {
    const node=ctx.createBufferSource(),gain=ctx.createGain();
    node.buffer=buffer;node.playbackRate.value=ratio;
    const length=Math.min(duration,buffer.duration/ratio);
    gain.gain.value=vol;
    gain.gain.setValueAtTime(vol,when+length*.77);
    gain.gain.linearRampToValueAtTime(0,when+length);
    node.connect(gain);gain.connect(channels[channel]);node.start(when);node.stop(when+length+.002);
  }

  // Bass root and four-key voicings. The second half opens up into a
  // different progression before the hook comes back in the last eight.
  const chords=[
    [38,54,57,61,64],[37,52,56,59,61],[35,50,54,57,61],[40,50,56,61,66],
    [33,49,52,56,59],[42,52,57,61,68],[40,50,57,59,66],[37,53,56,59,62],
    [31,50,54,57,59],[36,52,55,58,62]
  ];
  const chart=[0,1,2,3,4,5,2,6, 0,1,2,3,4,7,5,5, 2,1,0,0,8,9,2,3, 0,1,2,6,4,5,2,3];
  // Each pair is a sixteenth and a pitch. Leave air around the responses.
  const phrases=[
    [6,69,9,73,12,76,15,78],[2,76,6,73,10,71],[],[9,68,11,71,14,73],
    [2,76,8,73,11,71],[0,69,6,68,10,66],[],[10,64,13,68,15,71],
    [0,73,3,76,6,78,10,81],[0,80,6,76,12,73],[4,71,7,73,10,69],[6,68,10,66],[0,64],[],[6,69,10,73,13,76],[2,73,10,68],
    [],[10,68,11,69,14,71],[0,73,6,76,11,78],[],[6,71,11,74],[2,72,7,70,11,67],[0,66,7,69,10,71],[2,68,9,66],
    [6,69,9,73,12,76,15,78],[2,76,6,73,10,71],[0,69],[],[6,64,10,68,13,69],[0,73,8,71,11,69],[4,66,7,69,10,71],[2,68,9,64]
  ];
  const ratio=(note,base)=>2**((note-base)/12);
  const step=60/96/4;
  let beat=0,next=0,active=false,level=0;
  function pulse(index,time) {
    const bar=Math.floor(index/16)%chart.length, i=index%16, fill=bar%8===7;
    const intro=bar<4, bridge=bar>=16&&bar<20;
    const [root,...keys]=chords[chart[bar]];
    const t=time+(i%2?.016:0);
    if(i===0 || i===6 || i===10 && bar%2 || i===8 && !(bar%2) || i===14 && fill)
      play(kick,t,.17,i===0?1:.98);
    if(!bridge && (i===4 || i===12))play(rim,t+.009,.096,i===4?.995:1.047);
    if((i===15 && fill || i===3 && bar%4===2) && !intro)play(rim,t,.034,1.16);
    if(!(i%2) && !bridge)play(hat,t,.032+rand()*.021,i===14&&bar%2?.65:1+rand()*.18,.2,0);
    if(i%2 && !intro)play(shaker,t,.022+rand()*.014,.92+rand()*.19,.16,2);
    if(i===0 || i===6 || i===10 || i===14 && bar%2) {
      const target=chords[chart[(bar+1)%chart.length]][0];
      const note=i===0 ? root : i===6 ? root+7 : i===10 ? root+(bar%2?12:0) : target-1;
      play(bass,t,.115,ratio(note,33),step*(i===0?5:i===6?2:3.3));
    }
    if(!i || i===7 && bar%2 || i===10 && !(bar%2)) {
      const long=!i;
      keys.forEach((pitch,j)=>play(piano,t+j*.011,.041*(long?1:.77),ratio(pitch,57),long?1.17:.39,j%2?0:2));
    }
    const line=phrases[bar];
    for(let k=0;k<line.length;k+=2)if(i===line[k]){
      const pitch=ratio(line[k+1],69), len=Math.min(.84,((line[k+2]??(i+5))-i)*step);
      play(lead,t,.051,pitch,len);
      play(lead,t+step*3,.013,pitch,len*.83,2);
    }
  }
  function tick(on,quiet) {
    const now=ctx.currentTime;
    const v=on?(quiet?.18:.86):0;
    if(level!==v){
      mix.gain.setTargetAtTime(v,now,v>level?.12:.026);
      level=v;
    }
    if(!on){active=false;return;}
    // Stop scheduling while a question is open. Resume on the next beat
    // without replaying a backlog if the tab or audio device was suspended.
    if(!active || next<now)next=now+.015;
    active=true;
    while(next<now+.205) {
      pulse(beat,next);
      next+=step;
      beat=(beat+1)%(chart.length*16);
    }
  }
  return {tick};
};
