// Stem Deck • SCNet in an isolated worker. The only fetched data are the
// model and runtime on this site. No audio, names or file data are sent.
import * as ort from './ml/ort.wasm.min.mjs';
const ROOT=new URL('./ml/',import.meta.url);
const N=4096,H=1024,F=2049,T=476,P=F*T,S=485100,MAX=(T-1)*H;
const names=['drums','bass','other','vocals'];
const hashModel='98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845';
const hashWasm='3398c10d07d229bd91b364548e130e0e51a8e5704b88c7c083ebbeb78842dee2';
const tell=(message,completed,total)=>self.postMessage({type:'progress',message,completed,total});
async function checkedAsset(path,sha,size) {
 const r=await fetch(new URL(path,ROOT),{credentials:'omit',redirect:'error',mode:'same-origin'});
 if(!r.ok)throw Error('Asset unavailable');
 const bytes=await r.arrayBuffer();
 if(bytes.byteLength!==size)throw Error('Asset incomplete');
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==sha)throw Error('Integrity check failed');
 return new Uint8Array(bytes);
}
async function openModel(){
 tell('Loading separator…');
 const [model,wasm]=await Promise.all([
   checkedAsset('scnet.int8.onnx',hashModel,12900277),
   checkedAsset('ort-wasm-simd-threaded.wasm',hashWasm,14239897)
 ]);
 ort.env.wasm.numThreads=1;
 ort.env.wasm.proxy=false;
 ort.env.wasm.wasmPaths=ROOT.href;
 ort.env.wasm.wasmBinary=wasm;
 ort.env.logLevel='error';
 const session=await ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 ort.env.wasm.wasmBinary=undefined;
 return session;
}
// Two real channels in a single complex FFT. The graph expects a *rectangular*
// window and a unitary transform on each channel, not a Hann analysis window.
const bit=new Uint16Array(N),cos=new Float64Array(N/2),sin=new Float64Array(N/2);
const re=new Float64Array(N),im=new Float64Array(N);
for(let i=0;i<N;i++)bit[i]=(bit[i>>1]>>1)|((i&1)<<11);
for(let i=0;i<N/2;i++){cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=Math.sin(2*Math.PI*i/N);}
function fft(inverse){
 for(let i=0;i<N;i++){
  const j=bit[i];if(i>=j)continue;
  const a=re[j],b=im[j];re[j]=re[i];im[j]=im[i];re[i]=a;im[i]=b;
 }
 const sign=inverse?1:-1;
 for(let n=2;n<=N;n*=2){
  const half=n>>1,step=N/n;
  for(let q=0;q<N;q+=n)for(let i=q,j=q+half,k=0;i<q+half;i++,j++,k+=step){
   const c=cos[k],s=sign*sin[k],a=c*re[j]-s*im[j],b=s*re[j]+c*im[j];
   re[j]=re[i]-a;im[j]=im[i]-b;re[i]+=a;im[i]+=b;
  }
 }
}
function reflect(i,length){
 if(length<2)return 0;
 const span=2*(length-1);i%=span;
 if(i<0)i+=span;
 return i<length?i:span-i;
}
function spectrum(song,start,mean,gain){
 const x=new Float32Array(4*P),l=new Float32Array(MAX),r=new Float32Array(MAX);
 for(let i=0;i<S;i++){
  const j=reflect(start+i,song[0].length);
  l[i]=(song[0][j]-mean)*gain;r[i]=(song[1][j]-mean)*gain;
 }
 for(let t=0;t<T;t++){
  const a=t*H-N/2;
  for(let i=0;i<N;i++){
   const j=reflect(a+i,MAX);re[i]=l[j];im[i]=r[j];
  }
  fft(false);
  for(let f=0,k=t;f<F;f++,k+=T){
   const j=(N-f)&(N-1);
   x[k]=(re[f]+re[j])/128; x[k+P]=(im[f]-im[j])/128;
   x[k+2*P]=(im[f]+im[j])/128; x[k+3*P]=(re[j]-re[f])/128;
  }
 }
 return x;
}
// Give each complex bin's residual back to the loudest contributors in
// proportion to power. This restores the original at unity without routing
// every error into a single, less usable "other" group.
function matchMix(x,y){
 const stride=4*P;
 for(let c=0;c<2;c++)for(let k=c*P*2,stop=k+P;k<stop;k++){
  const a=k,b=k+stride,d=b+stride,e=d+stride;
  const r=x[k]-y[a]-y[b]-y[d]-y[e],i=x[k+P]-y[a+P]-y[b+P]-y[d+P]-y[e+P];
  const p=y[a]**2+y[a+P]**2,q=y[b]**2+y[b+P]**2,u=y[d]**2+y[d+P]**2+1e-14,v=y[e]**2+y[e+P]**2;
  const inv=1/(p+q+u+v),rr=r*inv,ii=i*inv;
  y[a]+=rr*p;y[a+P]+=ii*p;y[b]+=rr*q;y[b+P]+=ii*q;
  y[d]+=rr*u;y[d+P]+=ii*u;y[e]+=rr*v;y[e+P]+=ii*v;
 }
}
const envelope=new Float32Array(S);
for(let t=0;t<T;t++){
 const pos=t*H-N/2;
 for(let j=Math.max(0,pos);j<Math.min(pos+N,S);j++)envelope[j]++;
}
for(let j=0;j<S;j++)envelope[j]=1/(64*envelope[j]);
function synthesize(y,s,valid){
 const l=new Float32Array(S),r=new Float32Array(S);
 for(let t=0;t<T;t++){
  const pos=t*H-N/2;
  if(pos>=valid)break;
  for(let f=0,k=s*4*P+t;f<F;f++,k+=T){
   const a=y[k],b=y[k+P],c=y[k+2*P],d=y[k+3*P];
   re[f]=a-d;im[f]=b+c;
   if(f&&f<N/2){re[N-f]=a+d;im[N-f]=c-b;}
  }
  fft(true);
  for(let i=Math.max(0,-pos),end=Math.min(N,valid-pos);i<end;i++){
   const j=i+pos;l[j]+=re[i];r[j]+=im[i];
  }
 }
 return [l,r];
}
function endpoints(a,n){a[0]=a[1];a[n+1]=a[n+2]=a[n]}
function pack(stem,samples,start,count){
 const {left,right}=stem,l=samples[0],r=samples[1];let peak=0;
 for(let i=0;i<count;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
 if(!Number.isFinite(peak)||peak>128)throw Error('Invalid model output');
 if(peak>stem.scale*32767){
  // Short floating-point working blocks, not 4 full stereo float copies.
  const next=peak*1.1/32767,k=stem.scale/next;
  for(let j=1;j<=start;j++){left[j]=Math.round(left[j]*k);right[j]=Math.round(right[j]*k)}
  stem.scale=next;
 }
 const scale=1/stem.scale;
 for(let i=0;i<count;i++){left[start+i+1]=Math.round(l[i]*scale);right[start+i+1]=Math.round(r[i]*scale);}
}
async function run(model,song){
 const a=song[0],b=song[1],n=a.length;
 if(n!==b.length||!n||n>44100*720)throw Error('Unsupported track');
 let mean=0,power=0,mid=0;
 for(let i=0;i<n;i++){
  const m=(a[i]+b[i])/2;
  mean+=m;mid+=m*m;power+=a[i]*a[i]+b[i]*b[i];
 }
 mean/=n;
 const deviation=Math.sqrt(Math.max(1e-16,mid/n-mean*mean,power/n*.005));
 if(!Number.isFinite(deviation)||deviation<1e-7)throw Error('No audio');
 const stems=names.map(name=>({name,scale:1e-6,left:new Int16Array(n+3),right:new Int16Array(n+3)}));
 // ~3s overlaps; redistribute the last partial window evenly to avoid an
 // inference on a tiny tail, and crossfade in the shared context only.
 const blocks=1+Math.ceil(Math.max(0,n-S)/352800);
 const starts=Array.from({length:blocks},(_,i)=>blocks===1?0:Math.round((n-S)*i/(blocks-1)));
 const tails=names.map(()=>null);
 for(let block=0;block<blocks;block++){
  const start=starts[block],count=Math.min(S,n-start),until=(starts[block+1]??n)-start;
  tell('Splitting '+(block+1)+' of '+blocks+'…',block,blocks);
  const x=spectrum(song,start,mean,1/deviation);
  const input=new ort.Tensor('float32',x,[1,4,F,T]);
  const {stems_spec:output}=await model.run({mix_spec:input});
  const y=output.data;
  if(y.length!==16*P)throw Error('Wrong model shape');
  matchMix(x,y);
  for(let s=0;s<4;s++){
   const audio=synthesize(y,s,count),dc=s===2?mean:0;
   const old=tails[s],overlap=old?.[0].length||0;
   for(let c=0;c<2;c++){
    const buf=audio[c];
    for(let i=0;i<count;i++)buf[i]=buf[i]*envelope[i]*deviation+dc;
    for(let i=0;i<overlap;i++){
     const w=.5-.5*Math.cos(Math.PI*i/overlap);
     buf[i]=old[c][i]+w*(buf[i]-old[c][i]);
    }
   }
   pack(stems[s],audio,start,until);
   tails[s]=block+1<blocks?audio.map(x=>x.slice(until,count)):null;
  }
  output.dispose();input.dispose();
 }
 for(const s of stems){endpoints(s.left,n);endpoints(s.right,n)}
 return stems;
}
self.onmessage=async ({data})=>{
 let model;
 try{
  model=await openModel();
  const stems=await run(model,data.song);
  self.postMessage({type:'done',stems},stems.flatMap(s=>[s.left.buffer,s.right.buffer]));
 }catch(e){
  const msg=e.message==='No audio'?'No audible signal.':model?'Split interrupted. Try a shorter track.':'Couldn’t load the separator. Check your connection or use a current browser.';
  self.postMessage({type:'fail',message:msg});
 }finally{await model?.release().catch(()=>{});}
};
