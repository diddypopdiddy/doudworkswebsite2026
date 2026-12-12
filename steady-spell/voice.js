(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.PracticeVoice=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Only a real, explicitly selected local English voice. Never send drafts or letter sounds.
  function choose(voices) {
    const local=voices.filter(v=>v.localService===true && /^en([-_]|$)/i.test(v.lang));
    return local.find(v=>/^en[-_]US$/i.test(v.lang))||local[0]||null;
  }
  function create(host, words) {
    let active=null;
    const available=()=>{ try{return choose(host.speechSynthesis?.getVoices()||[]);} catch{return null;} };
    function stop(){if(active)active.finish('cancelled');}
    function speak(word) {
      return Object.hasOwn(words,word)?play(word):Promise.resolve({status:'unavailable'});
    }
    function play(word) {
      stop();
      const voice=available();
      if(!voice||!host.SpeechSynthesisUtterance)return Promise.resolve({status:'unavailable'});
      return new Promise(resolve=>{
        let timer,utter,started=false;
        const run={finish(status){
          if(active!==run)return;
          active=null;clearTimeout(timer);
          if(utter)utter.onstart=utter.onend=utter.onerror=null;
          if(status!=='ended'){try{host.speechSynthesis.cancel();}catch{}}
          resolve({status});
        }};
        active=run;
        try{
          utter=new host.SpeechSynthesisUtterance(word);
          utter.voice=voice;utter.lang=voice.lang;utter.rate=.86;
          utter.onstart=()=>{started=true;};
          utter.onerror=()=>run.finish('failed');
          utter.onend=()=>run.finish(started?'ended':'failed');
          timer=setTimeout(()=>run.finish('failed'),9000);
          host.speechSynthesis.speak(utter);
        }catch{run.finish('failed');}
      });
    }
    const onChange=fn=>{try {host.speechSynthesis?.addEventListener?.('voiceschanged',fn);}catch{}};
    return {available,speak,stop,onChange};
  }
  return {choose,create};
});
