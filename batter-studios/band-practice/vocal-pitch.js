// Track one dominant fundamental from isolated audio. Return both the sung
// contour and stable note names; do not derive pitches from the chord chart.
function groupVocal(frames, duration) {
 const med = a => {const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
 const recent = frames.map(([t,p,q],i) => {
   const group=frames.slice(Math.max(0,i-2),i+3).map(f=>f[1]).filter(n=>Math.abs(n-p)<2.4);
   return [t,group.length>=3?.67*p+.33*med(group):p,q];
 });
 const notes=[];
 let i=0;
 while(i<recent.length){
   let j=i+1;
   const m=Math.round(recent[i][1]);
   while(j<recent.length && recent[j][0]-recent[j-1][0]<.036 && Math.abs(recent[j][1]-m)<.72)j++;
   const body=recent.slice(i,j), length=body.at(-1)[0]-body[0][0]+.02;
   if(length>=.065 && body.reduce((n,f)=>n+f[2],0)/body.length>=.76){
     const t=Math.max(0,body[0][0]-.01), end=Math.min(duration,t+length);
     if(end>t)notes.push({t,d:end-t,m:Math.round(med(body.map(f=>f[1]))), contour:body});
   }
   i=j;
 }
 // Extend ordinary vibrato without filling gaps or treating a swoop as
 // quantized notes. The curve draws only the measured, reliable frames.
 const accepted=[];
 for(const n of notes){
   const p=accepted.at(-1);
   if(p&&p.m===n.m&&n.t-(p.t+p.d)<.04){p.d=n.t+n.d-p.t;p.contour.push(...n.contour)}
   else accepted.push(n);
 }
 return accepted;
}
async function analyzeVocalPitch(samples,rate,notify=()=>{},aborted=()=>false){
 const hop=Math.round(rate*.02), win=Math.round(rate*.0267);
 const tauMin=Math.floor(rate/1150), tauMax=Math.ceil(rate/69);
 const rmsWin=Math.round(rate*.018), scan=win+tauMax;
 const signal=new Float32Array(samples.length);
 // A gentle high-pass removes DC and most bass leakage. The anti-alias
 // filter is provided by decodeAudioData's resampler before this stage.
 let dc=0;
 const a=1-Math.exp(-2*Math.PI*95/rate);
 for(let i=0;i<samples.length;i++){dc+=a*(samples[i]-dc);signal[i]=samples[i]-dc;}
 function rms(center){
   let value=0;
   const begin=Math.max(0,center-rmsWin), end=Math.min(signal.length,center+rmsWin);
   for(let i=begin;i<end;i++)value+=signal[i]*signal[i];
   return Math.sqrt(value/Math.max(1,end-begin));
 }
 const levels=[];
 for(let c=rmsWin;c<signal.length;c+=Math.round(rate*.14))levels.push(rms(c));
 levels.sort((x,y)=>x-y);
 const peak=levels[Math.floor(levels.length*.93)]||0, gate=Math.max(.0017,peak*.087);
 const dif=new Float64Array(tauMax+2),raw=[];
 let lastTick=performance.now();
 for(let center=Math.round(scan/2);center<signal.length-Math.floor(scan/2);center+=hop){
   if(performance.now()-lastTick>22){
     if(aborted())throw new Error('Cancelled');
     notify(Math.min(99,Math.round(100*center/signal.length)));
     await new Promise(r=>setTimeout(r,0));
     lastTick=performance.now();
   }
   if(rms(center)<gate)continue;
   const start=center-Math.round(scan/2);
   let total=0,chosen=0,best=0;
   dif[0]=1;
   for(let tau=1;tau<=tauMax;tau++){
     let err=0;
     for(let j=start,k=start+tau;j<start+win;j++,k++){const d=signal[j]-signal[k];err+=d*d;}
     total+=err;
     dif[tau]=total>1e-10?err*tau/total:1;
     if(tau>=tauMin && (!best||dif[tau]<dif[best]))best=tau;
     if(tau>tauMin&&dif[tau-1]<.153&&dif[tau-1]<=dif[tau]&&dif[tau-1]<dif[tau-2]){
       chosen=tau-1;break;
     }
   }
   const k=chosen||best;
   if(k<=tauMin||k>=tauMax||dif[k]>.239)continue;
   const diff=2*(2*dif[k]-dif[k-1]-dif[k+1]);
   const refine=Math.abs(diff)>1e-8?Math.max(-.5,Math.min(.5,(dif[k+1]-dif[k-1])/diff)):0;
   const p=69+12*Math.log2(rate/((k+refine)*440));
   if(Number.isFinite(p))raw.push([center/rate,p,1-dif[k]]);
 }
 return groupVocal(raw,samples.length/rate);
}
