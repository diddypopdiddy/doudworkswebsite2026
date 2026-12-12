/* A tiny, deterministic artificial voice fixture: vowel formants + breath. */
(function(g) {
  'use strict';
  function drumExample(sampleRate=44100, gain=1, hiss=.001, score) {
    const bpm=96, eighth=30/bpm;
    const takes = score || [
      [0,'kick',.92], [1.03,'kick',.76], [1.98,'snare',.94], [3.01,'tom',.63],
      [4,'kick',1], [4.96,'tom',.71], [6.04,'kick',.86], [7,'snare',.89],
      [8,'kick',.96],[8.97,'hat',.50],[10.01,'snare',.91],[10.95,'hat',.48],
      [12.02,'kick',1],[12.53,'kick',.69],[13,'hat',.44],[14.03,'snare',1],[14.96,'hat',.62]
    ].map(([beat,k,v])=>[beat*eighth,k,v]);
    let seed=373;
    function noise() { seed = Math.imul(1664525,seed)+1013904223 | 0; return seed/2147483648;}
    const data = new Float32Array(Math.ceil(sampleRate*Math.max(5, (takes.at(-1)?.[0] || 0)+.30)));
    for(let i=0;i<data.length;i++) data[i] = noise()*hiss;
    const tau=2*Math.PI, sin=Math.sin;
    for (const [time,kind,vol] of takes) {
      let phase=0, last=0, low=0, mid=0;
      const start=Math.round(time*sampleRate);
      const a=1-Math.exp(-tau*3000/sampleRate);
      const b=1-Math.exp(-tau*1100/sampleRate);
      const frequency=kind==='kick'?103:kind==='tom'?148:135;
      for (let j=start;j<Math.min(data.length,start+sampleRate*.27);j++) {
        const t=(j-start)/sampleRate;
        phase+=tau*frequency*(1+.53*Math.exp(-t*36)+.022*sin(t*51))/sampleRate;
        const n=noise();
        low+=a*(n-low);mid+=b*(n-mid);
        let y=0;
        const vowel=sin(phase)+.28*sin(phase*2)+.08*sin(phase*3);
        if(kind==='kick') {
          y=.49*(vowel+.15*sin(phase*4))*Math.exp(-t*16)+1.35*mid*Math.exp(-t*120);
        } else if(kind==='snare') {
          const ch=(low-mid)*2.25*Math.exp(-t*23);
          const ah=(.30*sin(phase*4)+.26*sin(phase*6)+.14*sin(phase))*Math.exp(-Math.abs(t-.064)*34);
          y=ch+ah;
        } else if(kind==='hat') {
          y=.61*(n-last)*Math.exp(-t*34);
        } else {
          y=(.42*sin(phase*3)+.21*sin(phase*4)+.17*sin(phase))*Math.exp(-t*20)
           +.66*mid*Math.exp(-t*190);
        }
        last=n;
        data[j]+=Math.max(-.98,Math.min(.98,y*Math.min(1,t*650)*vol*gain));
      }
    }
    return {samples:data,sampleRate,bpm,takes};
  }
  g.drumExample=drumExample;
})(globalThis);
