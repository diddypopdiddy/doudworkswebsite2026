export const RATE=44100;
export const pc=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
export const hz=m=>440*2**((m-69)/12);
export const pitchName=m=>pc[(m%12+12)%12]+(Math.floor(m/12)-1);
export const mono=b=>{const c=b.getChannelData(0),d=b.numberOfChannels>1?b.getChannelData(1):c,out=new Float32Array(Math.ceil(c.length/4));for(let i=0;i<out.length;i++){let x=0,n=0;for(let j=i*4;j<Math.min(c.length,i*4+4);j++){x+=(c[j]+d[j])*.5;n++}out[i]=x/n}return out};
export function wav(chans,rate=RATE){
 const len=chans[0].length,n=chans.length,out=new ArrayBuffer(44+len*n*2),d=new DataView(out);
 const s=(p,t)=>{for(let i=0;i<t.length;i++)d.setUint8(p+i,t.charCodeAt(i))};
 s(0,'RIFF');d.setUint32(4,36+len*n*2,true);s(8,'WAVE');s(12,'fmt ');d.setUint32(16,16,true);
 d.setUint16(20,1,true);d.setUint16(22,n,true);d.setUint32(24,rate,true);d.setUint32(28,rate*n*2,true);d.setUint16(32,n*2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,len*n*2,true);
 for(let i=0,p=44;i<len;i++)for(const c of chans){d.setInt16(p, Math.round(32767*Math.max(-1,Math.min(1,c[i]))),true);p+=2}
 return new Blob([out],{type:'audio/wav'});
}
const N=8192, SR=11025;
const rev=new Uint16Array(N),co=new Float32Array(N/2),si=new Float32Array(N/2),win=new Float32Array(N);
for(let i=0;i<N;i++){rev[i]=(rev[i>>1]>>1)|((i&1)<<12);win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));}
for(let i=0;i<N/2;i++){co[i]=Math.cos(-2*Math.PI*i/N);si[i]=Math.sin(-2*Math.PI*i/N)}
const profiles=Array.from({length:24},(_,i)=>{const root=i%12,minor=i>=12;return {root,minor,label:pc[root]+(minor?'m':''),tones:[root,(root+(minor?3:4))%12,(root+7)%12]}});
const med=(a)=>[...a].sort((x,y)=>x-y)[a.length>>1];
async function relax(){await new Promise(r=>setTimeout(r,0))}
export async function chords(samples,elapsed,notify=()=>{},cancel=()=>false){
 const re=new Float32Array(N),im=new Float32Array(N),power=new Float32Array(1601),frames=[];
 const step=.36;
 let last=performance.now();
 for(let t=.31;t<elapsed+.15;t+=step){
  if(cancel())return [];
  if(performance.now()-last>19){notify(Math.round(100*t/elapsed));await relax();last=performance.now()}
  const start=Math.round(t*SR)-N/2;let energy=0;
  for(let i=0;i<N;i++){const x=samples[start+i]||0;re[rev[i]]=x*win[i];im[i]=0;energy+=x*x}
  if(energy/N<1.4e-6){frames.push({t,ix:-1});continue}
  for(let n=2;n<=N;n*=2){const h=n/2,q=N/n;for(let x=0;x<N;x+=n)for(let i=x,j=x+h,k=0;i<x+h;i++,j++,k+=q){
    const a=re[j]*co[k]-im[j]*si[k],b=re[j]*si[k]+im[j]*co[k];re[j]=re[i]-a;im[j]=im[i]-b;re[i]+=a;im[i]+=b;
  }}
  let max=0;for(let i=30;i<power.length;i++){power[i]=Math.hypot(re[i],im[i]);if(power[i]>max)max=power[i]}
  const ch=new Float64Array(12),lo=new Float64Array(12);let total=0,bass=0;
  for(let i=35;i<power.length-1;i++){
   const a=power[i-1],v=power[i],c=power[i+1];if(v<max*.045||v<=a||v<c)continue;
   const div=a+c-2*v,j=i+(div?Math.max(-.5,Math.min(.5,.5*(a-c)/div)):0);
   const f=j*SR/N, m=69+12*Math.log2(f/440),near=Math.round(m);if(Math.abs(near-m)>.38||near<34||near>94)continue;
   const k=near%12,mag=(v/max)**.79*(f>970?.55:1);ch[k]+=mag;total+=mag;
   if(f<200){lo[k]+=mag/(1+f/145);bass+=mag/(1+f/145)}
  }
  if(!total){frames.push({t,ix:-1});continue}
  for(let i=0;i<12;i++){ch[i]/=total;lo[i]/=bass||1}
  const scores=profiles.map(({root,tones},id)=>{
    const [x,y,z]=tones.map(p=>ch[p]);
    return {id,s: .83*(x+y+z)+.25*x+.25*y+.10*z+.19*lo[root]+.39*Math.min(x,y,z)};
  }).sort((a,b)=>b.s-a.s);
  const best=scores[0],third=ch[profiles[best.id].tones[1]];
  frames.push({t,ix:best.s>.45&&third>.035&&(best.s-scores[1].s>.008||third>.16)?best.id:-1});
 }
 if(!frames.length)return [{t:0,d:elapsed,label:'–',tones:[]}];
 for(let i=1;i<frames.length-1;i++)if(frames[i-1].ix===frames[i+1].ix)frames[i].ix=frames[i-1].ix;
 const out=[];
 for(let i=0;i<frames.length;){
   let j=i+1;while(j<frames.length&&frames[j].ix===frames[i].ix)j++;
   const t=i===0?0:Math.max(0,frames[i].t-step/2),end=j>=frames.length?elapsed:Math.min(elapsed,frames[j].t-step/2);
   if(end>t)out.push({t,d:end-t,...(profiles[frames[i].ix]||{label:'–',tones:[]})});
   i=j;
 }
 return out;
}
export function demo(){
 const len=20,rate=22050,v=new Float32Array(len*rate),m=new Float32Array(v.length),c=[],notes=[];
 const names=['Am','F','C','G','Am','F','C','G'], tri=[[57,60,64],[53,57,60],[55,60,64],[55,59,62]];
 const lines=[[69,72,71,69],[65,69,72,69],[67,64,67,72],[71,69,67,62]];
 let seed=172;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 const roots=[45,41,48,43],beat=.625,bar=beat*4;
 for(let b=0;b<8;b++){
  const k=b%4,base=b*bar;
  c.push({t:base,d:bar,label:names[b],tones:tri[k].map(p=>p%12),root:roots[k]%12});
  for(let n=0;n<4;n++){
   const start=base+n*beat+.075,d=n===3?.46:.43,midi=lines[k][n],contour=[];
   for(let t=0;t<d;t+=.02)contour.push([start+t,midi+.14*Math.sin(t*31)*Math.min(1,t*5)]);
   notes.push({t:start,d,m:midi,contour});
   const first=Math.round(start*rate),dt=2*Math.PI*hz(midi)/rate;
   for(let i=0;i<d*rate&&first+i<v.length;i++){
    const x=i/rate,e=(1-Math.exp(-x*55))*Math.min(1,(d-x)*22);
    const p=i*dt+.8*Math.sin(x*29)*Math.min(.7,x*2);
    v[first+i]+=e*(.14*Math.sin(p)+.045*Math.sin(p*2)+.021*Math.sin(p*3)+.006*Math.sin(p*4));
   }
  }
  for(let i=0;i<bar*rate;i++){
   const at=Math.round(base*rate)+i,t=i/rate,beatT=t%beat,beatN=Math.floor(t/beat),off=((t+beat/2)%beat);
   const j=at;if(j>=m.length)break;
   let x=.13*Math.exp(-beatT*5)*(Math.sin(2*Math.PI*hz(roots[k])*(beatT))+.25*Math.sin(4*Math.PI*hz(roots[k])*(beatT)));
   for(const tone of tri[k])x+=.054*Math.exp(-off*19)*Math.min(1,off*140)*Math.sin(2*Math.PI*hz(tone)*off);
   if(beatN===0||beatN===2)x+=.19*Math.sin(2*Math.PI*(54*beatT+3*(1-Math.exp(-beatT*18))))*Math.exp(-beatT*21);
   else x+=.13*rand()*Math.exp(-beatT*24);
   x+=.036*rand()*Math.exp(-off*78);
   m[j]=x+v[j];
  }
 }
 return {m,v,c,notes,len,rate}
}
export function smf(notes){
 const variable=n=>{const a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a};
 const tr=[],ev=[];let pos=0;
 for(const n of notes){const t=Math.round(n.t*960),p=Math.max(0,Math.min(127,n.m));ev.push([t,p,88],[Math.max(t+1,Math.round((n.t+n.d)*960)),p,0]);}
 ev.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
 for(const [t,p,v] of ev){tr.push(...variable(t-pos),v?144:128,p,v);pos=t}tr.push(0,255,47,0);
 const n=tr.length;return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255,...tr]);
}
