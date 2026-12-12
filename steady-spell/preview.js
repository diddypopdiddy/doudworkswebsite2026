(() => {
  "use strict";
  const svg = paths => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
  const icon = {
    speaker: svg('<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8c3 2 3 6 0 8M18 5c5 4 5 10 0 14"/>'),
    check: svg('<path d="M5 12.5 10 17.5 19 7"/>'),
    retry: svg('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/>'),
    undo: svg('<path d="M9 5h11v14H9l-6-7 6-7Z"/><path d="m12 9.5 5 5m0-5-5 5"/>'),
    next: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    pencil: svg('<path d="m4 20 1-4L16 5l3 3L8 19l-4 1Z"/>')
  };
  // Public view: v2 course, progress queue, retry logic and fixed local whole-word voice.
  const C=window.PracticeCourse, P=window.PracticePath, timer=P.clock();
  const $=id=>document.getElementById(id);
  const root=$('practice');
  const fixedWords=Object.fromEntries([...Object.keys(C.words), ...Object.values(C.signs).map(x=>x.example)].map(w=>[w,true]));
  const voice=window.PracticeVoice.create(window,fixedWords);
  const button=(action,text,cls='quiet-button',value='')=>'<button type="button" data-do="'+action+'" data-value="'+value+'" class="'+cls+'">'+text+'</button>';
  const listen=word=>button('speak',icon.speaker+' Hear word','quiet-button speech',word);
  const track=word=>'<div class="word-track">'+[...word].map(letter=>'<span class="letter-cell">'+letter+'</span>').join('')+'</div>';
  const showVoice=()=>{ const hidden=!voice.available(); root.querySelectorAll('.speech').forEach(e=>e.hidden=hidden); };
  voice.onChange(showVoice);
  let b=P.fresh(), page='home', item=null, draft='', generation=0, lastEvent='', startTurn=0;
  function paint(name,title,body,focus='h1'){
    generation++;voice.stop();$('live').textContent='';
    page=name;
    const practicing=!['home','finish','catalog'].includes(page);
    $('pause').hidden=!practicing;
    root.className='card path-card '+page;
    const headline=practicing?'<div class="step-band"><span>'+C.units[item.lesson.unit].name+'</span><span>'+ (b.round?.pass?'Review':P.label(item.lesson.id))+'</span></div>':'';
    root.innerHTML=headline+'<h1 tabindex="-1">'+title+'</h1>'+body+'<p class="audio-note" role="status"></p>';
    showVoice();
    if (focus) {root.querySelector(focus)?.focus({preventScroll:true});window.scrollTo(0,0);}
  }
  function home(initial=false){
    const route=(kind,name,caption,image)=>button(kind,'<span class="path-symbol">'+image+'</span><span><strong>'+name+'</strong><small>'+caption+'</small></span>'+icon.next,'route');
    paint('home',b.started?'Ready to keep going?':'Where do you want to start?',
      '<p class="lead">About 10 minutes · Take your time.</p>'+
      (b.started?button('resume','<span><strong>Continue learning</strong><small>'+P.label(b.cursor)+'</small></span>'+icon.next,'continue-path'):'')+
      '<div class="routes">'+route('sound','Practice sounds','Match letter patterns to words.',icon.speaker)+route('word','Practice words','Look, hide and spell.',icon.pencil)+'</div>'+
      '<div class="path-foot">'+button('catalog','See all lessons','text-action')+'<span>'+ (b.started?b.finished.length+' of '+C.lessons.length+' lessons complete':C.units.length+' units · '+C.lessons.length+' lessons')+'</span></div>',initial?null:'h1');
  }
  function catalog(){
    paint('catalog','Choose a lesson',button('home','Back','text-action')+C.units.map((unit,i)=>{
      const list=C.lessons.filter(l=>l.unit===i);
      return '<details class="unit" '+(C.lessons[b.cursor].unit===i?'open':'')+'><summary>'+(i+1)+'. '+unit.name+' <small>'+list.filter(l=>b.finished.includes(l.id)).length+' / '+list.length+'</small></summary>'+
        list.map(l=>button('go','<span><strong>'+P.label(l.id)+'</strong><small>'+(l.kind==='sound'?'Sounds':l.items.join(' · '))+'</small></span>'+(b.finished.includes(l.id)?icon.check:icon.next),'lesson-link',l.id)).join('')+'</details>';
    }).join(''));
  }
  function start(id){ timer.reset();startTurn=b.turns;b=P.start(b,id);turn(); }
  function turn(){
    if(!b.round)b=P.start(b);
    item=P.current(b);draft='';
    if(item.lesson.kind==='sound')return b.round.introduced?match():examples();
    study();
  }
  const contrast={th:'path','th-the':'that',oo:'room','oo-book':'look'};
  function highlight({name,example}){
    const letters=name.split('_');
    return [...example].map((ch,i)=>{
      const special=letters.length>1?i===example.indexOf(letters[0])||i===example.length-1:i>=example.indexOf(name)&&i<example.indexOf(name)+name.length;
      return special?'<mark>'+ch+'</mark>':ch;
    }).join('');
  }
  function examples(){
    const cards=item.lesson.items.map(id=>{
      const s=C.signs[id];
      return '<div class="example"><strong>'+s.name.replace('_','…')+'</strong><span>'+highlight(s)+'</span>'+listen(s.example)+'</div>';
    }).join('');
    paint('examples','Say each word aloud.','<div class="tiles pair">'+cards+'</div><p class="guide-tip">'+item.lesson.tip+'</p>'+button('try','Try it '+icon.next,'primary-button'));
  }
  const wordFocus=word=>'<div class="word-focus"><strong>'+word+'</strong>'+listen(word)+'</div>';
  const support=()=>'<p id="feedback" class="notice" role="status"></p><div class="path-foot">'+button('help','Show me','text-action')+button('later','Review later','text-action')+'</div>';
  function match(){
    const same=new Set(item.lesson.items.map(id=>C.signs[id].name)).size===1;
    const target=item.model;
    const cue=same?contrast[item.target]:target.example;
    const choices=item.lesson.items.map(id=>button('pick',same?C.signs[id].example:C.signs[id].name.replace('_','…'),'tile sound-choice',id)).join('');
    const prompt=target.name.includes('_')?'Which pair makes the long vowel?':cue.startsWith(target.name)?'Which spelling starts this word?':cue.endsWith(target.name)?'Which spelling ends this word?':'Which spelling is in the middle?';
    paint('match',same?'Which word has the same '+(target.name==='th'?'th':'oo')+' sound?':prompt,wordFocus(cue)+'<div class="tiles pair">'+choices+'</div>'+support());
  }
  function study(){
    paint('study','Look, hide and spell.',track(item.target)+'<p class="guide-tip">'+item.lesson.tip+'</p><div class="path-actions">'+listen(item.target)+button('hide','Hide and try '+icon.next,'primary-button')+'</div>');
  }
  function count(){
    const total=item.model.parts.length, origin=Math.max(1,total-2);
    const options=[0,1,2,3].map(i=>button('count',origin+i,'tile count',origin+i)).join('');
    paint('count','How many sounds are in the word?', '<p class="guide-tip">Say it slowly. Tap once for each sound.</p>'+listen(item.target)+'<div class="tiles path-actions">'+options+'</div>'+support());
  }
  function spell(){
    const bank=P.bank(item.target,item.lesson.id);
    draft='';
    paint('spell','Spell the word.',track(' '.repeat(item.target.length))+
      '<p class="small-note">Tap the letters or type.</p><div class="tiles bank">'+bank.map(l=>button('add',l,'tile',l)).join('')+'</div>'+
      '<div class="path-actions">'+button('undo',icon.undo+' Undo')+listen(item.target)+button('check',icon.check+' Check','primary-button')+'</div>'+support());
    edit('');
  }
  function edit(k){
    if (k==='-')draft=draft.slice(0,-1);
    else if(/^[a-z]$/.test(k)&&draft.length<item.target.length)draft+=k;
    $('feedback').textContent='';
    root.querySelectorAll('.letter-cell').forEach((e,i)=>{
      e.textContent=draft[i]||' ';e.classList.toggle('next',i===draft.length);
    });
    root.querySelector('[data-do=check]').disabled=draft.length!==item.target.length;
    root.querySelector('[data-do=undo]').disabled=!draft;
    $('live').textContent=draft?draft.split('').join(', '):'Empty';
  }
  const end=()=>timer.due(b.minutes)||['end','rest'].includes(lastEvent);
  function complete(){
    const result=P.record(b,true);
    b=result.book;lastEvent=result.event;
    const label=lastEvent==='end'?'Finish practice':lastEvent==='rest'?'Take a break':timer.due(b.minutes)?'Finish practice':lastEvent==='retry'?'Review together':lastEvent==='step'?'Next lesson':'Next';
    const word=item.lesson.kind==='sound'?item.model.example:item.target;
    const note=lastEvent==='retry'?'Let’s give the tricky parts another try.':lastEvent==='step'?'Up next · '+P.label(b.cursor):'';
    paint('right','You got it.',wordFocus(word)+(note?'<p>'+note+'</p>':'')+button('next',label+' '+icon.next,'primary-button big'),'[data-do=next]');
  }
  function finish(paused=false){
    const turns=b.turns-startTurn;
    paint('finish',b.finished.length===C.lessons.length?'You finished the path.':paused?'Practice paused.':'All done for now.',
      '<p class="lead">You finished '+turns+' turn'+(turns===1?'':'s')+'. Progress lasts until you reload.</p>'+
      '<div class="path-actions">'+button('home','Finish','primary-button big')+button('resume','Keep going')+'</div>');
  }
  function miss(msg){b=P.help(b);$('feedback').textContent=msg;}
  function check(){
    if (draft===item.target)return complete();
    let i=0;while(draft[i]===item.target[i]&&i<draft.length)i++;
    draft=draft.slice(0,i);edit('');
    miss('Try letter '+(i+1)+' again.');
    root.querySelector('[data-do=add]').focus();
  }
  root.addEventListener('click',async event=>{
    const el=event.target.closest('button[data-do]');if(!el||el.disabled)return;
    timer.touch();
    const {do:action,value}=el.dataset;
    switch(action){
      case 'speak':{
        const local=generation;
        const note=root.querySelector('.audio-note');
        note.textContent='';const res=await voice.speak(value);
        if(local===generation&&!['ended','cancelled'].includes(res.status))note.textContent='Voice unavailable. You can still practice visually.';
        return;
      }
      case 'home': return home();
      case 'catalog':return catalog();
      case 'go':return start(Number(value));
      case 'resume':return start(b.cursor);
      case 'word':case 'sound':return start(C.lessons[b.cursor].kind===action?b.cursor:P.next(b,action));
      case 'try':b=P.introduced(b);return match();
      case 'pick':return value===item.target?complete():miss('Say the word slowly. Try the other spelling.');
      case 'hide':b=P.introduced(b);return item.model.memory?spell():count();
      case 'count':return Number(value)===item.model.parts.length?spell():miss('Tap the sounds, not the letters. Give it another try.');
      case 'help':b=P.help(b);return page==='match'?examples():study();
      case 'add':return edit(value);
      case 'undo':return edit('-');
      case 'check':return check();
      case 'next':return end()?finish():turn();
      case 'later':b=P.help(b);return finish(true);
    }
  });
  document.addEventListener('keydown',e=>{
    if(page!=='spell'||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    if(/^[A-Za-z]$/.test(e.key)||e.key==='Backspace'){
      e.preventDefault();timer.touch();edit(e.key==='Backspace'?'-':e.key.toLowerCase());
      if(draft.length===item.target.length)root.querySelector('[data-do=check]').focus();
    }
  });
  $('pause').addEventListener('click',()=>finish(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.stop();timer.hide();}else timer.touch();});
  window.addEventListener('pagehide',()=>{voice.stop();timer.hide();b=P.fresh();item=null;draft='';home(true);});
  home(true);
})();
