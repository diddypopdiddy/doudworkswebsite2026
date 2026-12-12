// Numerical helpers are in source seconds; pitch is independent of tempo.
export const clamp=(n,lo,hi)=> Math.max(lo,Math.min(hi,n));
export const notes=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const keys = notes.concat(notes.map(k=>k+'m'));
export const db=g=>g>0 ? ((g>1?'+':'') + (20*Math.log10(g)).toFixed(1)+' dB') : '−∞ dB';
export function keyInfo(name) {
  const m=/^([A-Ga-g])([#b]?)(?:\s*(m|min|minor|maj|major))?$/.exec(String(name??'').replaceAll('♯','#').replaceAll('♭','b').trim());
  if(!m) return null;
  return {index:(notes.indexOf(m[1].toUpperCase())+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,minor:['m','min','minor'].includes(m[3])};
}
export function transpose(name,semi=0) {
  const k=keyInfo(name);return k ? notes[((k.index+Math.round(semi))%12+12)%12]+(k.minor?'m':'') : '—';
}
export function matchPitch(name,target,targetShift=0) {
  const a=keyInfo(name), b=keyInfo(target);
  if(!a||!b) return null;
  const distance=(b.index+targetShift-a.index)%12;
  return ((distance+18)%12)-6;
}
export function nextRegion(position, bpm, offset, beats, duration) {
  if(!(bpm>0 && beats>0 && duration>0)) return null;
  const step=60/bpm, span=step*beats;
  // A sub-sample rounding error on a full-length loop is harmless.
  if(span>duration+.00003) return null;
  const last=Math.floor((duration-span-offset+.00003)/step);
  const current=Math.floor((position-offset)/step+1e-6);
  const start=Math.max(0,offset+Math.min(last,current)*step);
  return {start,end:Math.min(duration,start+span),beats};
}
export function snapshot(channels) {
  const hasSolo=Object.values(channels).some(ch=>ch.solo);
  return Object.fromEntries(Object.entries(channels).filter(([,ch])=> !ch.mute && ch.level>0 && (!hasSolo||ch.solo)).map(([name,ch])=>[name,ch.level]));
}
export function formatTime(seconds) {
  const t=Math.floor(Math.max(0,Number(seconds)||0)*10+.000001);
  return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10;
}
export function viewport(position,duration,zoom) {
  const length=duration/zoom;
  const left=clamp(position-length*.35,0,duration-length);
  return {left,length};
}
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
