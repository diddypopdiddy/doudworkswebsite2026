// Original Stem Deck demo arrangements. Render one four-bar phrase per part,
// repeat it at absolute sample offsets for 16 bars and keep each stem separate.
// Nothing is fetched, recorded or sent to a server.
const TAU = Math.PI * 2;
const {sin,exp,min,sqrt,round} = Math;
const shape=(t,a,d)=>min(t/a,1)*exp(-t/d);
const hz=n=>440*2**((n-69)/12);
function song(ctx, title, bpm, key, root, variant) {
  const sr=ctx.sampleRate, beat=60/bpm, phrase=16*beat, size=round(64*beat*sr);
  let seed=710+variant;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const noise=()=> (rand()+rand()+rand()+rand()-2)*1.732;
  const buffers={};
  const parts=['drums','bass','guitar','piano','other'];
  for (const name of parts) buffers[name]=ctx.createBuffer(2,size,sr);
  function hit(name,step,duration,gain,fn,pan=0){
    const left=buffers[name].getChannelData(0),right=buffers[name].getChannelData(1);
    const l=gain*sqrt(1-pan), r=gain*sqrt(1+pan), count=round(duration*sr);
    const pos=[0,1,2,3].map(n=>round((step*beat+n*phrase)*sr));
    for(let i=0;i<count;i++){
      const v=fn(i/sr)*min(1,(count-1-i)/(.010*sr));
      for(let p=0;p<4;p++){
        const k=(pos[p]+i)%size;
        left[k]+=v*l;right[k]+=v*r;
      }
    }
  }
  const kick=t=>sin(TAU*(49*t+3.4*(1-exp(-43*t))))*shape(t,.001,.067)+noise()*.065*shape(t,.001,.011);
  const snare=t=>noise()*.36*shape(t,.0012,.037)+sin(TAU*(158*t+.66*(1-exp(-17*t))))*.58*shape(t,.0017,.045);
  const bright=(s,a,d)=>{let last=0;return t=>{const n=noise(),v=n-last;last=n;return v*s*shape(t,a,d);};};
  const rim=t=>(sin(TAU*986*t)+.55*sin(TAU*1631*t))*.55*shape(t,.002,.028);
  function voice(n,kind){
    const w=TAU*hz(n);
    if(kind==='bass')return t=>(sin(w*t)+.37*sin(2*w*t)*exp(-t/.19)+.16*sin(w*3*t)*exp(-t/.14))*.73*shape(t,.007,.22);
    if(kind==='guitar')return t=>(sin(w*t)+.48*sin(2*w*t)*exp(-t/.12)+.29*sin(3*w*t)*exp(-t/.065)+.09*sin(4*w*t+TAU*2.2*t))*.55*shape(t,.006,.12);
    return t=>(.72*sin(w*t+.49*sin(w*2.012*t)*exp(-t/.06))+.17*sin(w*2.002*t))*shape(t,.016,.26);
  }
  const swing=variant?.058:.034;
  const bars=[[0,[0,3,7,10]],[3,[0,4,7,11]],[8,[0,4,7,11]],[7,[0,3,7,10]]];
  for(let bar=0;bar<4;bar++){
    const [base,chord]=bars[bar], b=4*bar;
    (variant?[0,2,2.77]:[0,1.54,2,3.57]).forEach((x,j)=>hit('drums',b+x,.22,.46*(j%2?.78:1),kick));
    for(const x of [1,3])hit('drums',b+x+.007,.16,.32,snare,.075);
    if(bar%2)hit('drums',b+2.77,.12,.14,snare,-.14);
    for(let n=0;n<8;n++)hit('drums',b+n*.5+(n%2?swing:0),.11,.13*(n%2?.66:1),bright(.36,.001,.022),-.30);
    for(const x of variant?[.74,1.54,2.74,3.54]:[.54,2.54,3.76])hit('other',b+x,.115,.135,bright(.29,.012,.027),.43);
    if(variant)for(const x of [.54,2.25,3.54])hit('other',b+x,.095,.15,rim,-.38);
    const bass=variant?[[0,0,.43],[1.07,12,.25],[2,0,.37],[2.6,7,.21],[3.34,10,.23]]:
      [[0,0,.37],[.77,0,.19],[1.54,7,.26],[2,12,.28],[2.76,10,.21],[3.54,7,.25]];
    for(const [x,shift,length] of bass)hit('bass',b+x,length,variant?.28:.34,voice(root+base+shift,'bass'));
    for(const x of variant?[0,1.56,2.54,3.14]:[.54,1.54,2.54,3.54]){
      chord.forEach((n,j)=>{
        hit('guitar',b+x+.013*j,.24,variant?.042:.062,voice(root+24+base+n,'guitar'),-.42);
        if(variant||bar===3)hit('piano',b+x+.003*j,.51,variant?.076:.05,voice(root+24+base+n+12*(j%2),'keys'),j%2?.24:-.12);
      });
    }
    if(variant)for(const [x,n] of [[.78,7],[1.24,10],[2.28,12],[3.53,3]]){
      hit('piano',b+x,.34,.12,voice(root+37+(bar===3?(n+5)%12:n),'keys'),.31);
    }
  }
  return {title,bpm,key,offset:0,duration:size/sr,split:true,synthetic:true,stems:buffers};
}
export async function renderPair(ctx){
  const a=song(ctx,'After Hours',102,'Gm',31,0);
  await new Promise(resolve=>setTimeout(resolve,0));
  return [a,song(ctx,'Neon Steps',110,'Bbm',34,1)];
}
