'use strict';
const main=qs('#main'),drawer=qs('#drawer'),inside=qs('#inside'),dock=qs('#dock');
const groups=chapters.slice(0,-1),route=groups.flatMap(c=>c.pages),labs=chapters.at(-1).pages;
// Each route has its own progress count. Stable lesson IDs still power links and history.
const pathwayGroup=groups.at(-1),frameworkGroups=groups.slice(0,-1);
const frameworkLength=route.indexOf(pathwayGroup.pages[0])-1;
const stepNumber=l=>l.c===pathwayGroup?l.pos:l.n;
const lookup=new Map(lessons.map(l=>[l.id,l]));
const aliases={'next-token':'tokens',takeaway:'finish',start:'welcome',skill:'goal','big-two':'framework','big-goal':'goal','fw-three':'framework','lit-foundation':'literacy',check:'lit-works','comp-intro':'competencies','comp-p':'prompt','comp-d':'privacy','comp-e':'ethics','comp-v':'verify','modes-intro':'modes-shape','modes-recap':'choose','modes-remember':'choose','fw-lesson':'together',record:'evidence',log:'evidence','permit-count':'permit',rehearsal:'project',formal:'project','verification-challenge':'project',choice:'fresh',rubric:'decision',mentor:'finish','path-intro':'path','path-loop':'decision','path-1':'path-route','path-2':'foundations','path-3':'permit','path-keep':'permit','path-4':'project','path-submit':'submit','path-criteria':'decision','path-decision':'decision','path-5':'scope','path-cards':'path','ai-jobs':'what-is-ai',trace:'lit-works','source-check':'plausible',end:'finish'};
const byId=id=>lookup.get(id)||lookup.get(aliases[id]||id.replace(/-talk$/,''));
const label=l=>l.short||plain(l.title);
const labPage=l=>labs.includes(l);
const seen=new Set();
const positions={welcome:['framework'],framework:['framework','path'],goal:['skill','framework'],spiral:['spiral','roles','evidence'],roles:['roles'],evidence:['evidence','decision'],together:['framework','spiral','roles','evidence'],path:['path'],'path-route':['path','foundations'],foundations:['foundations'],permit:['permit'],project:['rehearsal','verification-challenge'],submit:['rehearsal','evidence'],fresh:['fresh'],decision:['decision'],scope:['skill','finish'],finish:['finish']};
for(const [index,topics] of [[1,['literacy']],[2,['competencies']],[3,['modes','skill']]])for(const l of groups[index].pages)positions[l.id]=topics;
// Only the main tour owns a location. Optional views share a single dismissible dialog.
const legacyViews={
 subscriptions:['lit-appears','subscriptions'],
 mentor:['finish','ref:finish'],
 'school-before':['foundations','schoolBefore'],'school-access':['foundations','schoolBefore'],
 'school-run':['path-route','schoolRun'],'school-safe':['foundations','schoolSafe'],
 'school-record':['evidence','schoolRecord'],kit:['path','resources'],
 'wrap-nine':['decision','ref:decision'],'wrap-you':['finish','resources']
};
const allPanels=[],topContext={};
let routeID='',layer='',focusReturn=null,labID='',pendingClose=false;
const status=qs('#announce');
const safeFocus=b=>{if(b&&b.isConnected)b.focus({preventScroll:true})};
const statesOfControls=()=>({st,acts,actionKey});
function loadControls(snapshot){st=snapshot.st;acts=snapshot.acts;actionKey=snapshot.actionKey}
function startControls(l){st=states[l.id]||(states[l.id]={});acts={};actionKey=0}
function navigation(l){
 const atTakeaway=location.hash==='#takeaway',i=route.indexOf(l),prev=atTakeaway?byId('together'):route[i-1],next=route[i+1];
 const fork=l.id==='together';
 dock.classList.toggle('atFork',fork);
 const onPath=l.c===pathwayGroup&&!atTakeaway;
 const section=atTakeaway?'Framework':l.id==='finish'?'Takeaway':fork?'Framework complete':l.c.name;
 const progress=atTakeaway?'Takeaway':stepNumber(l)+' of '+(onPath?pathwayGroup.pages.length:frameworkLength);
 const bars=(onPath?[pathwayGroup]:frameworkGroups).map(c=>c.pages.filter(x=>x.id!=='welcome'));
 const steps=bars.map(g=>'<i data-ch="'+(onPath?'path':'lit')+'" style="flex:'+g.length+'"><span style="width:'+(100*g.filter(x=>x.n<=l.n).length/g.length)+'%"></span></i>').join('');
 dock.innerHTML=(prev?'<a id="prev" class="ghost" href="#'+prev.id+'">← Previous</a>':'')+
 '<div class="prog"><div class="prog-l"><b>'+section+'</b><span>'+progress+'</span></div><div class="segs" aria-hidden="true">'+steps+'</div><button id="seeMore" hidden type="button" aria-controls="main"></button></div>'+
 (fork?'<div class="routeChoice"><a class="go" id="next" href="#takeaway">My takeaway</a><a class="ghost" href="#path"><span>Explore the </span>Classroom Pathway '+ico('forward',15)+'</a></div>':
 '<a class="go" id="next" href="#'+(next?next.id:'welcome')+'">'+(next?'Next':'Start over')+'</a>');
}
const discoverables=['.countChoice','.choices3','.reviewBox','.modeLesson .modeChat','.modeDirectory','.teachingCard','.epochs','.stageTabs','.momentBar','.optionResult','.stopTabs','.jobTile','.modelDemo','.sample .switch','.finishLinks'];
function firstActivity(){
 for(const sel of discoverables){const part=qs(sel,main);if(part)return sel==='.optionResult'?qs('.modePick',main):part}
 return null;
}
// Keep specific activity shortcuts when a control is out of sight. Else reveal
// remaining content in place, without opening a panel or changing the step.
let cueFrame=0;
function readingCue(body,edge){
 if(qs('.modelDemo',body))return qs('.jobButtons',body).getBoundingClientRect().bottom>edge.bottom?'See models':'See reply';
 const chat=qs('.modeLesson .modeChat',body);
 if(chat){
  const last=qs('.chatLog li:last-child',chat);
  if(last.getBoundingClientRect().bottom<=edge.bottom-8)return 'See evidence';
  if(qs('.chatLog li',chat).getBoundingClientRect().top>edge.bottom-28)return 'See chat';
  return {'mode-idea':'See choice','mode-learning':'See example','mode-feedback':'See revision','mode-tool':'See the edit','mode-practice':'See answer'}[routeID]||'See reply';
 }
 if(qs('.workedMap',body)){
  return qs('.clipThread',body).getBoundingClientRect().bottom>edge.bottom?'See reply':'See connections';
 }
 return 'Read on';
}
function nextCue(){
 const body=qs('.in',main);
 if(!body||!main.clientHeight||main.scrollHeight<=main.clientHeight+6)return null;
 const el=firstActivity(),edge=main.getBoundingClientRect();
 const interview=qs('.readInterview [data-panel="interview"]',body);
 if(interview&&interview.getBoundingClientRect().bottom>edge.bottom&&
    qs('.modeChat .chatLog li:last-child',body).getBoundingClientRect().bottom<=edge.bottom-8){
  return {label:'Full interview',panel:'interview'};
 }
 if(el&&!el.matches('.modeLesson .modeChat,.modeDirectory')){
  const target=el.matches('a,button')?el:qs('button,a',el)||el;
  // On smaller phones, reveal intervening text before offering an activity jump.
  const dy=Math.max(el.getBoundingClientRect().top-edge.top-18,target.getBoundingClientRect().bottom-edge.bottom+18);
  if(target.getBoundingClientRect().top>edge.bottom-43&&Math.min(dy,main.scrollHeight-main.clientHeight-main.scrollTop)<=main.clientHeight*.89){
   return {el,target,label:el.matches('.modelDemo')?'See models':el.matches('.finishLinks')?(qs('.takeHome',body)?'See links':'Resources'):el.matches('.choices3')?'Try a choice':'See options'};
  }
 }
 return body.getBoundingClientRect().bottom>edge.bottom+8?{el:body,label:readingCue(body,edge)}:null;
}
function checkCue(){
 cancelAnimationFrame(cueFrame);
 cueFrame=requestAnimationFrame(()=>{
  const cue=qs('#seeMore');
  if(!cue)return;
  const next=nextCue();
  cue.hidden=!next;
  if(next&&cue.dataset.label!==next.label){
   cue.dataset.label=next.label;
   cue.innerHTML=next.label+' '+ico(next.panel?'forward':'down',14);
   cue.setAttribute('aria-controls',next.panel?'drawer':'main');
   if(next.panel)cue.setAttribute('aria-haspopup','dialog');
   else cue.removeAttribute('aria-haspopup');
  }
  cue.parentElement.classList.toggle('cueOn',!!next);
 });
}
function focusActivity(){
 const next=nextCue();if(!next)return;
 if(next.panel){openLayer(next.panel);return}
 const {el,target}=next,edge=main.getBoundingClientRect();
 if(target){
  const start=el.getBoundingClientRect().top-edge.top-18;
  const reveal=target.getBoundingClientRect().bottom-edge.bottom+18;
  main.scrollTop+=Math.max(start,reveal);
  safeFocus(target);checkCue();return;
 }
 const bottom=edge.bottom-12;
 const firstUnseen=qa('.partMap li,.tasks li,.chatLog li,.chatActions>*,.clipThread p,.clipAction,.modeKey li,.half,.projects .card,.oneLine,.mapReadout,.habits>li,.teachingRows>li,.captionline,.studyFoot,.pathLinks,.finishLinks',el)
  .find(row=>row.getBoundingClientRect().bottom>bottom);
 const y=firstUnseen?firstUnseen.getBoundingClientRect().top-edge.top-10:0;
 const amount=y>main.clientHeight*.31?Math.min(y,main.clientHeight*.84):main.clientHeight*.78;
 main.scrollTop+=amount;
 if(firstUnseen&&firstUnseen.getBoundingClientRect().top<bottom){
  firstUnseen.tabIndex=-1;safeFocus(firstUnseen);
 }else safeFocus(main);
 checkCue();
}
main.addEventListener('scroll',checkCue,{passive:true});
addEventListener('resize',checkCue,{passive:true});
document.fonts?.ready.then(checkCue);
// Hover previews a turn without changing the saved selection. Touch, click and keyboard work independently.
function bindModeChat(){
 const chat=qs('.modeLesson .modeChat',main);
 if(!chat)return;
 const buttons=qa('[data-turn]',chat),caption=qs('.sideNote',main),saved=st;
 const stacked=matchMedia('(max-width:860px)');
 let pinned=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
 const show=(b,commit=false,reveal=false)=>{
  const row=b.parentElement,oldY=b.getBoundingClientRect().top;
  if(commit){pinned=b;saved.turn=Number(b.dataset.turn)}
  for(const el of buttons){
   el.parentElement.classList.toggle('noted',el===b);
   el.setAttribute('aria-pressed',String(el===pinned));
  }
  caption.innerHTML=qs('.inlineNote',row).innerHTML;
  if(stacked.matches&&reveal){
   main.scrollTop+=b.getBoundingClientRect().top-oldY;
   const edge=main.getBoundingClientRect(),box=row.getBoundingClientRect();
   // On a short screen a picture and its explanation may not fit together.
   const target=box.height>edge.height-22?qs('.inlineNote',row).getBoundingClientRect():box;
   if(target.bottom>edge.bottom-12)main.scrollTop+=target.bottom-edge.bottom+12;
   else if(target.top<edge.top+10)main.scrollTop+=target.top-edge.top-10;
   checkCue();
  }
 };
 for(const b of buttons){
  b.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse'&&!stacked.matches)show(b);
  });
  b.addEventListener('click',()=>show(b,true,true));
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))show(b,true,true)});
 }
 chat.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!stacked.matches)show(pinned)});
}
function drawMain(l,update=false){
 if(!update)status.textContent='';
 startControls(l);
 main.innerHTML='<article id="'+l.id+'" data-lesson="'+l.id+'" data-ch="'+(l.ch||'lit')+'" class="slide on '+(seen.has(l.id)?'seen ':'')+(update?'changing ':'')+(l.kind||'')+'"><div class="fit"><div class="in">'+(location.hash==='#takeaway'?personalTakeaway():l.draw())+'</div></div></article>';
 bindModeChat();
 qa('[data-panel],[data-ref]',main).forEach(b=>b.setAttribute('aria-haspopup','dialog'));
 if(!update){
  main.style.setProperty('--dir',current>l.n?-1:1);
  current=l.n;document.body.className=l.kind||'';document.body.dataset.ch=l.ch||'lit';
  document.title=label(l)+' · AI Production Framework and Pathway';
  seen.add(l.id);navigation(l);main.scrollTop=0;
  if(routeID)safeFocus(qs('#heading'));routeID=l.id;
 }
 checkCue();
}
function showLesson(){
 if(drawer.open)closeNow();
 const hash=location.hash.slice(1);
 let l=byId(hash)||route[0],extra='';
 if(labPage(l)){
  extra='lab:'+l.id;
  l=byId(['history','train','test-data','rules'].includes(l.id)?'lit-developed':['ranking','challenge-system','product'].includes(l.id)?'lit-appears':'lit-works');
 }else if(legacyViews[hash]){
  const [base,layerKey]=legacyViews[hash];l=byId(base);extra=layerKey;
 }
 if(extra)history.replaceState(null,'','#'+l.id);
 if(hash.endsWith('-talk')&&states[l.id])delete states[l.id].turn;
 drawMain(l);
 if(extra)openLayer(extra);
}
function interact(b){
 const k=b.dataset.act,handler=acts[k];if(!handler)return;
 const inLab=drawer.open&&labID;
 const root=inLab?qs('.lab',inside):main,scroller=inLab?drawer:main;
 const oldY=b.getBoundingClientRect().top,pre=root.innerText,y=scroller.scrollTop;
 handler();
 if(inLab)redrawLab();
 else if(routeID==='literacy'&&b.closest('.jobButtons')){
  updateListingModel(st.model);checkCue();
 }else drawMain(lessons[current],true);
 const exact=qs('[data-act="'+k+'"]',root),after=exact||qs(inLab?'#drawerTitle':'#heading');
 safeFocus(after);scroller.scrollTop=y;
 if(exact&&!b.classList.contains("retryProduction"))scroller.scrollTop+=after.getBoundingClientRect().top-oldY;
 const result=qs('.synthesis,.change,.move:not([hidden]),.joined,.mapReadout,.countMessage,.reviewBox>p:last-child,.showchoice,.answer,.stopbody,.markresult,.shapeTest+.note',root);
 const edge=scroller.getBoundingClientRect().bottom-12,top=(inLab?qs('.dhead').getBoundingClientRect().bottom:main.getBoundingClientRect().top)+12;
 if(result){
  const r=result.getBoundingClientRect();
  if(r.bottom>edge&&r.top>top)scroller.scrollTop+=Math.min(r.bottom-edge,r.top-top);
  if(r.bottom<top)scroller.scrollTop+=r.top-top;
 }
 // On a short screen a pin and its explanation can be more than a screen
 // apart. Preserve the selected answer instead of snapping back to the pin.
 if(result?.matches('.mapReadout')&&after?.getBoundingClientRect().top<top){
  safeFocus(result);
 }else if(after){
  const r=after.getBoundingClientRect();
  if(r.top<top)scroller.scrollTop+=r.top-top;
  else if(r.bottom>edge)scroller.scrollTop+=r.bottom-edge;
 }
 // Keep the selected picture in view on small screens.
 if(result?.id==='eventCard'&&matchMedia('(max-width:860px)').matches){
  const pic=qs('.eraPicture',result),frame=pic.getBoundingClientRect(),room=edge-top;
  if(frame.top<top||frame.bottom>edge){
   scroller.scrollTop+=frame.height>room||frame.top<top?frame.top-top:frame.bottom-edge;
   if(after.getBoundingClientRect().top<top||after.getBoundingClientRect().bottom>edge){
    pic.tabIndex=-1;safeFocus(pic);
   }
  }
 }
 const changed=root.innerText.split('\n').filter(line=>!pre.split('\n').includes(line)).join(' ').slice(0,640);
 (inLab?qs('.labAnnounce',root):status).textContent=changed;
}
function rememberPanel(){
 return {layer,labID,cls:drawer.className,controls:statesOfControls(),y:drawer.scrollTop,focus:document.activeElement,dom:inside.firstElementChild};
}
function restorePanel(view){
 layer=view.layer;labID=view.labID;loadControls(view.controls);
 drawer.className=view.cls;inside.replaceChildren(view.dom);
 drawer.scrollTop=view.y;safeFocus(view.focus);measureHead();
}
addEventListener('resize',()=>{if(drawer.open)measureHead()},{passive:true});
function measureHead(){
 const h=qs('.dhead',inside);if(!h)return;
 drawer.style.scrollPaddingTop=(h.offsetHeight+12)+'px';
}
function panel(title,body,cls='',focus=''){
 const last=allPanels.at(-1)?.dom.querySelector('#drawerTitle')?.textContent;
 const back=allPanels.length?'<button class="ghost backLayer" data-previous aria-label="Back to '+esc(last||'previous panel')+'">'+ico('left',17)+'<span>Back</span></button>':'';
 drawer.className=cls;inside.innerHTML='<div class="panelView"><div class="dhead">'+back+'<h2 id="drawerTitle" tabindex="-1">'+title+'</h2><button class="ghost x" data-close aria-label="Close and return to the tour">Close '+ico('close',15)+'</button></div><div class="dbody">'+body+'</div></div>';
 qa('[data-panel],[data-ref]',inside).forEach(b=>b.setAttribute('aria-haspopup','dialog'));
 if(!drawer.open)drawer.showModal();
 drawer.scrollTop=0;measureHead();safeFocus(qs(focus||'.x',drawer));
}
function closeNow(){
 if(!drawer.open)return;
 const y=topContext.y;
 drawer.close();allPanels.length=0;inside.replaceChildren();
 loadControls(topContext.controls);labID=layer='';
 safeFocus(focusReturn);focusReturn=null;main.scrollTop=y;
 checkCue();
}
function dismiss(){
 if(!drawer.open)return;
 closeNow();
 if(history.state?.tourPopup){pendingClose=true;history.back()}
}
function previousPanel(){
 if(allPanels.length)restorePanel(allPanels.pop());
 else dismiss();
}
function openLayer(key,fromHistory=false){
 if(!key||pendingClose)return;
 if(drawer.open){
  if(layer===key)return;
  const existing=allPanels.findIndex(v=>v.layer===key);
  if(existing!==-1){const view=allPanels[existing];allPanels.length=existing;restorePanel(view);return}
  allPanels.push(rememberPanel());
 }else{
  focusReturn=document.activeElement;
  topContext.controls=statesOfControls();topContext.y=main.scrollTop;
  if(!fromHistory){
   // Give browser Back the same meaning as dismissing the overlay.
   try{history.pushState({tourPopup:key,lesson:routeID},'',location.href)}catch{}
  }
 }
 layer=key;
 if(key.startsWith('lab:'))openLab(byId(key.slice(4)));
 else if(key.startsWith('ref:'))showRef(key.slice(4));
 else showPanel(key);
}
function labMarkup(l){
 if(l.id==='tokens' && !allPanels.some(view=>view.layer==='labs')){
  return '<div class="lab" data-lesson="tokens"><div class="labIntro"><p class="lede">'+l.lead+'</p></div>'+
   '<div class="activity">'+l.draw()+'</div><div class="labFoot">'+peek('notes','How IDs work')+cites(['tokenizer'])+'</div></div>';
 }
 return '<div class="lab" data-lesson="'+l.id+'"><div class="spread"><div class="labIntro">'+kicker('Optional lab · '+l.pos+' of '+labs.length)+'<p class="lede">'+l.lead+'</p>'+(l.tip?'<p class="quietNote">'+l.tip+'</p>':'')+'</div><div class="activity">'+l.draw()+'</div></div>'+
 '<div class="labFoot">'+peek('labs','All labs')+peek('notes','Lab notes')+(['pixel-lab','tokens'].includes(l.id)?'':'<button class="textlink" data-reset>'+ico('retry',16)+'Reset</button>')+'</div><span class="sr labAnnounce" role="status"></span></div>';
}
function openLab(l){
 labID=l.id;startControls(l);panel(plain(l.title),labMarkup(l),l.id==='tokens'?'labDialog tokenDialog':'labDialog');
}
function redrawLab(){
 const l=byId(labID);startControls(l);
 qs('.activity',inside).innerHTML=l.draw();
}
function indexOfScreens(list){
 return list.map(l=>'<a href="#'+l.id+'" class="dl" '+(l.n===current&&location.hash!=='#takeaway'?'aria-current="page"':'')+(labPage(l)?'aria-haspopup="dialog"':'')+'><small>'+(l.id==='welcome'?ico('home',15):pad(labPage(l)?l.pos:stepNumber(l)))+'</small><span>'+(l.id==='finish'?'Classroom takeaway':label(l))+'</span></a>').join('');
}
function showMenu(){
 const personal=location.hash==='#takeaway',section=personal?byId('together').c:lessons[current].c;
 const takeaway='<a href="#takeaway" class="dl"'+(personal?' aria-current="page"':'')+'><small>'+ico('forward',15)+'</small><span>My takeaway</span></a>';
 const nav=groups.map(c=>{
  const range=c===groups[0]?'Start · 1–2':(c===pathwayGroup?'Optional · ':'')+stepNumber(c.pages[0])+'–'+stepNumber(c.pages.at(-1));
  return '<details name="sections" class="sectionLink"'+(c===section?' open':'')+'><summary><span>'+(c===pathwayGroup?'Classroom Pathway':c.name)+'</span><small>'+range+'</small>'+ico('down',17)+'</summary>'+indexOfScreens(c.pages)+(c===byId('together').c?takeaway:'')+'</details>';
 }).join('');
 panel('Contents','<div class="guideMenu"><section>'+kicker('Tour · Go to any step')+nav+'</section><section>'+kicker('Explore')+peek('labs','How AI works · '+labs.length+' labs')+peek('subscriptions','Compare ChatGPT plans')+peek('guide','Framework reference')+peek('glossary','Glossary')+peek('notes','About this screen')+peek('resources','Classroom resources')+peek('sources','About the Tour')+'</section></div>','contents');
 for(const item of qa('.sectionLink'))item.addEventListener('toggle',()=>{if(item.open&&drawer.open&&item.isConnected&&item.contains(document.activeElement)){const y=qs('summary',item).getBoundingClientRect().top-qs('.dhead').getBoundingClientRect().bottom;if(y<0||y>drawer.clientHeight-170)drawer.scrollTop+=y-12}});
}
function refList(list){return list.map(id=>explain(id,guide[id][0])).join('')}
function refBody(id){
 const obj=guide[id];
 if(id==='modes')return '<p>A Mode names the kind of help you ask for. Switch or combine Modes as needed. You can also work without AI.</p><ul class="modeList">'+modes.map(([name,purpose,keep,prompt])=>'<li>'+plate(name.toLowerCase(),name.toLowerCase())+'<div><b>'+name+' Mode</b> · '+purpose+'<p>'+prompt+'</p><p>'+keep+'</p></div></li>').join('')+'</ul>';
 return obj[1];
}
function showRef(id){
 if(!guide[id])return;
 panel(guide[id][0],refBody(id)+'<p class="cite">AI Production Framework and Pathway · v2.0 · '+(guide[id][2].match(/^\d+$/)?'p. ':'pp. ')+guide[id][2]+'</p>'+peek('guide','All topics'),'ref');
}
function cites(keys){
 return keys.filter(k=>refs[k]).map(k=>'<a href="'+refs[k][1]+'" target="_blank" rel="noopener noreferrer" class="citation">'+refs[k][0]+ico('link',16)+'</a>').join('');
}
const dictionaryLabels={
 'AI Mode':['AI Modes','Modes','types of help'],
 'AI Core Competencies':['Core competencies','competencies','four habits'],
 'Data & Privacy':['Data and privacy','Data privacy'],
 'Production Spiral':['Production stages','plan make check share reflect','spiral'],
 'Large language model (LLM)':['LLMs','LLM','Large language models'],
 'Classifier':['data classifier','classification model','classifiers'],
 'Personally identifiable information (PII)':['PII','personal info','personal information','identifying details'],
 'Regression model':['regression','price prediction'],
 'Recommendation model':['recommender','recommendation system'],
 'Diffusion':['diffusion model','image generation'],
 'AI Production License (AI License)':['AI License','license'],
 'AI Permit':['permit'],
 'Privacy gate':['gates','both gates','safety gates'],
 'Assignment gate':['gates','both gates','safety gates'],
 'Genuine choice':['choice','third task','task 3']
};
function showGlossary(){
 panel('Glossary','<label class="searchbox">'+ico('search')+'<input type="search" id="query" autocomplete="off" placeholder="Find a term" aria-label="Find a term"></label><p id="resultCount" role="status"></p><div id="results"></div>','ref','#query');
 const norm=s=>s.normalize('NFKD').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
 const search=()=>{
  const q=norm(qs('#query').value);
  const sorted=Object.keys(dict).map(k=>{
   const names=[k,...(dictionaryLabels[k]||[])].map(norm);
   const desc=norm(dict[k][0]);
   const rank=!q?0:names[0]===q?0:names.includes(q)?1:names.some(n=>n.startsWith(q))?2:names.some(n=>n.includes(q)||n+'s'===q)?3:desc.includes(q)?4:5;
   return {rank,k};
  }).filter(r=>r.rank<5).sort((a,b)=>a.rank-b.rank||a.k.localeCompare(b.k));
  qs('#resultCount').textContent=sorted.length?sorted.length+(sorted.length===1?' term':' terms'):'No matches. Try a shorter term.';
  qs('#results').innerHTML=sorted.map(({k})=>'<section class="word"><h3>'+k+'</h3><p>'+dict[k][0]+'</p></section>').join('');
  drawer.scrollTop=0;
 };
 qs('#query').oninput=search;search();
}
function showPanel(key){
 const l=labID?byId(labID):lessons[current];
 if(key==='menu')return showMenu();
 if(key==='glossary')return showGlossary();
 if(key==='labs')return panel('How AI works','<p>Try any lab. Close it to return to the same place in the tour.</p><div class="labIndex">'+indexOfScreens(labs)+'</div>','menu');
 if(key==='guide')return panel('Framework reference','<div class="topicList">'+refList(Object.keys(guide))+'</div>','menu');
 if(key==='notes'){
  if(location.hash==='#takeaway'&&!labID)return panel('Your next decision',refList(['framework','skill','evidence']),'ref');
  const extra=labID?l.more+'<p class="cite">AI Production Framework and Pathway · v2.0 · '+l.source+'</p>'+cites(l.refs||[]):refList(positions[l.id]);
  return panel(label(l),extra+(!labID&&qs('[data-act]',main)?'<button data-reset class="textlink">Reset this example '+ico('retry',16)+'</button>':''),'ref');
 }
 if(key==='sources')return panel('About the Tour',kicker('Vince Doud · Version 2.0')+para('Based on the AI Production Framework and Pathway, v2.0, effective December 14, 2026. The examples and opening question are adaptations.','Anyone can use the Framework. The classroom Pathway is optional. No activity in this tour earns a credential.','Examples and records are fictional. The Tour sends no prompts to an AI service. Choices stay on this page until you reload or start over.','Use Next and Previous, swipe, or press the arrow keys. C opens Contents, G opens the glossary and N opens notes. Press Escape or click outside a panel to return.','Barlow Condensed, Geist and Fraunces are distributed under the SIL Open Font License.'),'ref');
 if(extras[key])return extras[key]();
}
const classFiles=[
 ['Teacher Playbook','Choose a lesson or plan guided practice.','../aiplaybook/index.html','teacher'],
 ['Student Workbook','Practice with quizzes, stations and short decisions.','../aiworkbook/index.html','books'],
 ['License assessment','See the project, three fresh tasks and the decision criteria.','#project','verify']
];
extras.resources=()=>panel('Classroom resources','<p>The Playbook describes an earlier pilot. Use the License assessment below for all three v2.0 tasks.</p><div class="classLinks">'+classFiles.map(([name,desc,url,ic])=>'<a href="'+url+'">'+plate(ic)+'<span><b>'+name+'</b><small>'+desc+'</small></span>'+ico('forward',17)+'</a>').join('')+'</div>'+peek('schoolBefore','Before students use AI')+peek('schoolRun','Planning a school pilot')+peek('schoolSafe','Privacy and permission')+peek('schoolRecord','What the teacher records'),'ref');
const schoolViews={
 schoolBefore:['Before live use',[
 ['Confirm access','Check the service, student account eligibility, allowed features, supervision and required permissions. Teacher access alone does not authorize student access.'],
 ['Test privacy','Try a fictional record. Confirm only approved reviewers can open it. Decide where it goes, how long it stays and who handles a problem.'],
 ['Protect the skill','Name the decisions the learner must make and any access supports they can use. Check individual foundations and a plan before guided live work.'],
 ['Keep a safe option','Pause affected use if access or privacy fails. Continue with paper or a teacher demonstration. Arrange a new opportunity for required live evidence.']
 ]],
 schoolRun:['Planning a school pilot',[
 ['Start small','Choose one class, an existing learning goal, an assessing teacher and an approved setup. Agree on the work learners must do independently.'],
 ['Observe the work','Compare the starting attempt, work with help and a fresh performance. Record which choices the learner made, what needed coaching and what took time.'],
 ['Review the evidence','Check access gaps, learner feedback and teacher effort. Agree on a review date and who can change the plan. Preserve earlier awards and evidence under their original version.'],
 ['Use the v2.0 standard','A short pilot can supply evidence. Award a credential only when every requirement is met. Two earlier independent passes still leave the genuine choice task to demonstrate.']
 ]],
 schoolSafe:['Privacy and permission',[
 ['Before sharing','Use approved material only. Remove identifiers and unnecessary context. If permission is unclear, stop and ask.'],
 ['While working','State which actions the person may delegate and which decisions stay theirs. Check the actual files or actions a tool changes.'],
 ['If something goes wrong','Stop the affected action. Follow school procedures and protect the record. Continue safe learning while the issue is resolved.']
 ]],
 schoolRecord:['What the teacher records',[
 ['Keep each finding separate','Record the learner code, date, class or domain, approved setup, assessor, evidence locations, supports, exact cues and next review.'],
 ['Protect the record','Use only the approved private route. Keep full task-only records with the work. An Evidence Log points to the relevant decisions. Never request unrelated chat history or account access.'],
 ['Check readiness','Keep the project challenge separate from the three fresh tasks. Mark missing evidence Not observed, preserve valid findings and arrange a new opportunity. Only the assessing teacher awards the credential.']
 ]]
};
Object.entries(schoolViews).forEach(([key,[title,items]])=>extras[key]=()=>panel(title,'<ol class="refSteps">'+items.map(([h,t])=>'<li><b>'+h+'</b><p>'+t+'</p></li>').join('')+'</ol>'+peek('resources','Classroom resources'),'ref'));
function goToLesson(id){
 const l=byId(id);
 if(!l)return;
 if(labPage(l)){openLayer('lab:'+l.id);return}
 if(drawer.open){
  const samePage=location.hash==='#'+id;
  closeNow();
  history.replaceState(null,'','#'+id);
  if(samePage&&l.id===routeID){main.scrollTop=0;safeFocus(qs('#heading'));return}
  showLesson();return;
 }
 if(location.hash==='#'+id){main.scrollTop=0;safeFocus(qs('#heading'));return}
 location.hash=id;
}
function move(dir){
 if(routeID==='together'&&dir>0){goToLesson('takeaway');return}
 if(location.hash==='#takeaway'&&dir<0){goToLesson('together');return}
 const l=route[route.indexOf(lessons[current])+dir];if(l)goToLesson(l.id)
}
let outsideStart=false;
function isOutside(e){
 const r=drawer.getBoundingClientRect();
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
}
drawer.addEventListener('pointerdown',e=>{outsideStart=e.target===drawer&&isOutside(e)});
drawer.addEventListener('click',e=>{if(e.target===drawer&&outsideStart&&isOutside(e))dismiss();outsideStart=false});
drawer.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
drawer.addEventListener('focusin',e=>{
 const b=e.target;if(b.closest('.dhead'))return;
 requestAnimationFrame(()=>{
  if(!drawer.open||!b.isConnected||document.activeElement!==b)return;
  const t=qs('.dhead').getBoundingClientRect().bottom+9,r=b.getBoundingClientRect(),edge=drawer.getBoundingClientRect().bottom-12;
  if(r.top<t)drawer.scrollTop+=r.top-t;
  else if(r.bottom>edge)drawer.scrollTop+=r.bottom-edge;
 });
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.classList.contains('skip')){e.preventDefault();main.focus();return}
 if(b.id==='seeMore'){focusActivity();return}
 if(b.id==='chapters'){openLayer('menu');return}
 if(b.hasAttribute('data-close')){dismiss();return}
 if(b.hasAttribute('data-previous')){previousPanel();return}
 if(b.hasAttribute('data-reset')){
   if(labID){delete states[labID];redrawLab();drawer.scrollTop=0;safeFocus(qs('.x',drawer))}
   else{dismiss();delete states[routeID];drawMain(lessons[current],true);safeFocus(qs('#heading'));main.scrollTop=0}
   return;
 }
 if(b.dataset.act){interact(b);return}
 if(b.dataset.panel){openLayer(b.dataset.panel);return}
 if(b.dataset.ref){openLayer('ref:'+b.dataset.ref);return}
 const href=b.getAttribute('href')||'';
 if(href.startsWith('#')&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&byId(href.slice(1))){
  e.preventDefault();
  if(b.id==='next'&&routeID==='finish'){states={};seen.clear()}
  goToLesson(href.slice(1));
 }
});
function restoreFromHistory(){
 const entry=history.state;
 if(entry?.tourPopup&&entry.lesson===routeID&&!drawer.open)openLayer(entry.tourPopup,true);
}
window.addEventListener('popstate',()=>{
 const trigger=pendingClose?document.activeElement:drawer.open?focusReturn:null;
 pendingClose=false;
 if(drawer.open)closeNow();
 if(byId(location.hash.slice(1))?.id===routeID||(!location.hash&&routeID==='welcome'))restoreFromHistory();
 // A first history traversal can clear focus after the native dialog closes.
 if(trigger)requestAnimationFrame(()=>{
  if(trigger.isConnected&&!drawer.open&&document.activeElement===document.body)safeFocus(trigger);
 });
});
window.addEventListener('hashchange',()=>{showLesson();restoreFromHistory()});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.defaultPrevented)return;
 const k=e.key.toLowerCase();
 if(drawer.open){if(k==='n'&&labID&&layer!=='notes'){e.preventDefault();openLayer('notes')}return}
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();move(k==='arrowright'?1:-1)}
 else if(k==='pageup'||k==='pagedown'){
  const dir=k==='pagedown'?1:-1;
  e.preventDefault();
  if((dir===1&&main.scrollTop+main.clientHeight<main.scrollHeight-2)||(dir===-1&&main.scrollTop>2))main.scrollBy(0,dir*main.clientHeight*.82);
  else move(dir);
 }else if(k==='c')openLayer('menu');else if(k==='n')openLayer('notes');
 else if(k==='g'||k==='/'){e.preventDefault();openLayer('glossary')}
 else if(k==='home'||k==='end'){e.preventDefault();goToLesson(route[k==='home'?0:route.length-1].id)}
});
let touch=null;
main.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest('button,a,input,.planSwitch,.pixelpad')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
main.addEventListener('touchend',e=>{if(touch&&!drawer.open){const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*2)move(dx<0?1:-1)}touch=null},{passive:true});
showLesson();restoreFromHistory();
