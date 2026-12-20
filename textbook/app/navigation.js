/* One header and the Director’s Notebook practice picker across the whole Playbook. */
(()=>{
 'use strict';
 const root=new URL('../',document.currentScript.src),url=s=>new URL(s,root).href;
 const mainName='Video Production Playbook';
 const here=location.pathname.slice(root.pathname.length),home=here===''||here==='index.html',book=here.startsWith('projects/');
 const query=new URLSearchParams(location.search);
 const routes=window.PlaybookContent.routes,reverse=window.PlaybookContent.reverse;
 const paths={
    "FastForward": "<path d=\"M12 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 12 18z\"/><path d=\"M2 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 2 18z\"/>",
    "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>",
    "ArrowLeft": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>",
    "ArrowUpRight": "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>",
    "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>",
    "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>",
    "ChevronLeft": "<path d=\"m15 18-6-6 6-6\"/>",
    "X": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
    "BookOpen": "<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>",
    "NotebookPen": "<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>",
    "Search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>",
    "CircleHelp": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>",
    "Clapperboard": "<path d=\"m12.296 3.464 3.02 3.956\"/><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m6.18 5.276 3.1 3.899\"/>",
    "CirclePlay": "<path d=\"M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>",
    "Pause": "<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>",
    "Play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>",
    "RotateCcw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>",
    "Grid3x3": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M3 15h18\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>",
    "Printer": "<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>",
    "Volume2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>",
    "CircleCheck": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>",
    "Check": "<path d=\"M20 6 9 17l-5-5\"/>",
    "Plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>",
    "Minus": "<path d=\"M5 12h14\"/>",
    "Monitor": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>",
    "Camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>",
    "Film": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 3v18\"/><path d=\"M3 7.5h4\"/><path d=\"M3 12h18\"/><path d=\"M3 16.5h4\"/><path d=\"M17 3v18\"/><path d=\"M17 7.5h4\"/><path d=\"M17 16.5h4\"/>",
    "SlidersHorizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>",
    "BookMarked": "<path d=\"M10 2v8l3-3 3 3V2\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>",
    "FileText": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>",
    "Undo2": "<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>"
  };
 const externalFrame=window.top!==window;
 const $=(q,n=document)=>n.querySelector(q);
 const $$=(q,n=document)=>[...n.querySelectorAll(q)];
 let uid=0,header,registeredStop;
 const T={url,uid:()=> 'vpp-tools-'+(++uid),stopPlayers:()=>{window.Textbook?.stopPlayers?.();registeredStop?.();for(const v of $$('audio,video'))if(!v.paused)v.pause()}};
   function el(tag, attrs) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'className') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'disabled' || k === 'hidden' || k === 'checked' || k === 'muted') n[k] = !!v;
      else n.setAttribute(k, v === true ? '' : String(v));
    });
    const add = c => { if (Array.isArray(c)) c.forEach(add); else if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); };
    Array.prototype.slice.call(arguments, 2).forEach(add);
    return n;
  }

   const icon = (name, size=20) => el('span', {className:'nb-icon', 'aria-hidden':'true',
    html:`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`});
  const box = (className,...children) => el('div',{className}, ...children);
  const button = (className, onclick, ...children) => el('button',{type:'button',className,onclick}, ...children);
  const link = (href, className, ...children) => el('a',{href,className}, ...children);
  const txt = (text, className) => el('span',{className,text});
  const toolNames = [
    ['Windows Desktop','desktop','Monitor','Move, name and organize files.'],
    ['Practice Editor','practice-editor','Film','Build a timeline with sample footage.'],
    ['Camera Simulator','cameras','Camera','Try a camera and record a take.'],
    ['Production Studio','production-studio','SlidersHorizontal','Set up the camera, lights and sound.']
  ];
  function modal(title, content, css='') {
    const prev=document.activeElement, name=T.uid();
    const close=button('nb-square',()=>dialog.close(),icon('X'));
    close.setAttribute('aria-label','Close');
    const header=el('header',{role:'presentation'},el('h2',{id:name,text:title}),close);
    const dialog=el('dialog',{className:'nb-dialog '+css,'aria-labelledby':name},header,content);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
      dialog.remove();
      if(prev?.isConnected && prev.getClientRects().length && [document.body,prev].includes(document.activeElement))prev.focus({preventScroll:true});
    },{once:true});
    dialog.addEventListener('click',e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))dialog.close();
    });
    T.stopPlayers();
    dialog.showModal();
    return dialog;
  }
  function tools(list) {
    const items=toolNames.map(([name,dir,glyph,prompt],i)=>{
      const a=list?.children[i] || link(T.url(dir+'/index.html'),'');
      a.className='nb-tool';
      a.replaceChildren(icon(glyph,26),box('',el('strong',{text:name}),el('p',{text:prompt})),icon('ArrowRight'));
      return a;
    });
    const menu=list || el('nav',{'aria-label':'Practice tools'});
    menu.className='nb-tools find-shortcuts';
    menu.replaceChildren(...items);
    return menu;
  }

 const quickList=['silent-film','stop-motion','video-profile','music-video','how-to-video','news-segment','psa','final-delivery'];
 const lookup={'silent-film':'silent-film','stop-motion':'stop-motion','video-profile':'video-profile','music-video':'music-video','how-to-video':'how-to-video','news-segment':'news-short',psa:'psa'};
 function decode(){
   const a=query.getAll('from');if(a.length!==1||a[0].length>100)return;
   const [id,...rest]=a[0].split('.'),r=Object.hasOwn(routes,id)&&routes[id];
   if(!r||!r.origins.includes(rest.join('.')))return;
   const phase={background:'Background & Theory',pre:'Pre-production',production:'Production',post:'Post-production'}[rest[0]];
   const label={vocabulary:'Vocabulary',concepts:'Concepts',history:'History',practice:'Technical practice',inspiration:'Inspiration',example:'Example plan'}[rest[1]]||phase;
   const dest='projects/#/'+id+'/'+rest.join('/');
   return {id,r,label,raw:a[0],dest};
 }
 const back=decode();
 const projectURL=id=>url('projects/#/'+id+'/'+routes[id].launch);
 const qname=query.get('project')==='stop-motion-race'?'stop-motion':query.get('project');
 const textIcon=(symbol,label)=>[icon(symbol,18),txt(label)];
 const anchor=(className,to,title)=>el('a',{className,href:to,text:title});
 function active(){
   if(!header)return;
   const section=book?'projects':here.startsWith('glossary/')?'glossary':home&&location.hash.startsWith('#contents')?'contents':home&&!location.hash.startsWith('#quick-skills')&&!location.hash.startsWith('#projects')&&!(location.hash===''&&quickList.includes(qname))?'home':here.match(/^(desktop|practice-editor|production-studio|cameras)\//)?'tools':'';
   header.dataset.section=section;
   for(const n of $$('[data-area]',header)){
     if(n.dataset.area===section)n.setAttribute('aria-current',n.tagName==='BUTTON'?'location':'page');
     else n.removeAttribute('aria-current')
   }
   if(book)$('[data-area=projects]',header).href=location.hash.startsWith('#/')&&location.hash.length>2?'#/':url('projects/');
   if(home)document.body.classList.toggle('vpp-cover',section==='home');
 }
 function showTools(){
   const dlg=modal('Practice Tools',tools(),'vpp-picker no-print');
   if(back)for(const a of $$('.nb-tool',dlg)){const u=new URL(a.href);u.searchParams.set('from',back.raw);a.href=u.href}
   if(book&&typeof window.PlaybookApp.toolLinks==='function')window.PlaybookApp.toolLinks(dlg);
   return dlg;
 }
 function mount(){
   if(externalFrame||header)return;
   const mark=el('a',{className:'vpp-home',href:url(''),'data-area':'home','aria-label':'Video Production Playbook · Home',title:'Home'},
     icon('FastForward',25),txt('Home','vpp-home-label'),txt(mainName,'vpp-name'));
   const contents=el('a',{'data-area':'contents',href:url('#contents')},...textIcon('BookOpen','Contents'));
   const picker=el('button',{'data-area':'tools',type:'button','aria-haspopup':'dialog',onclick:showTools},...textIcon('SlidersHorizontal','Practice Tools'));
   const projects=el('a',{'data-area':'projects',href:url('projects/')},...textIcon('Clapperboard','Projects'));
   const terms=el('a',{'data-area':'glossary',href:url('glossary/')},...textIcon('BookMarked','Glossary'));
   const nav=el('nav',{'aria-label':'Main',className:'vpp-nav'},mark,contents,picker,projects,terms);
   header=el('header',{className:'vpp-top no-print'},nav);
   const skip=$('body > .skip, #app > .skip-main, #app > a.skip, body > a.skip-main');
   if(skip)document.body.prepend(skip,header);else document.body.prepend(header);
   const toolNote=here.startsWith('practice-editor/');
   if(back&&!book){
     const returnAnchor=el('a',{className:'vp-return',href:url(back.dest),'aria-label':'Back to '+back.r.name+' · '+back.label},
       icon('ArrowLeft',17),el('strong',{text:back.r.name}),txt(back.label,'vp-phase'));
     const band=el('nav',{className:'vpp-context','aria-label':'Project return'},returnAnchor,
       toolNote?txt('Download your timeline before leaving.','vp-save'):null);
     header.append(band);
   }
   active();addEventListener('hashchange',active);addEventListener('pageshow',active);
   function measured(){document.documentElement.style.setProperty('--vpp-h',Math.ceil(header.getBoundingClientRect().height)+'px')}
   measured();new ResizeObserver(measured).observe(header);
 }
 // Source links and simulator drill-downs stay within one student tab.
 function wire(a){
   if(!a?.href||a.hasAttribute('download')||!a.href.startsWith(root.href))return;
   if(a.target==='_blank'||externalFrame)a.target=externalFrame?'_top':'_self';
   if(!back||book||a.classList.contains('vp-return')||a.closest('.vpp-nav')||a.dataset.noOrigin!==undefined)return;
   const u=new URL(a.href);
   if(u.pathname.startsWith(root.pathname+'projects/'))return;
   if(u.pathname===root.pathname||u.pathname===root.pathname+'index.html'){
     if(!u.searchParams.has('project'))return;
   }
   if(u.searchParams.get('from')!==back.raw){
     u.searchParams.set('from',back.raw);a.href=u.href;
   }
 }
 function addProjects(){
   if(!here.startsWith('topics/')||back||externalFrame)return;
   const id=window.Textbook?.page?.topic?.id;
   const apply=$('.nb-screen[data-route="apply"] #apply, #apply');
   const rows=reverse[id];
   if(!apply||!rows?.length||$('.vpp-use',apply))return;
   const ordered=rows.slice().sort(([a],[b])=>Number(routes[b].quick===qname)-Number(routes[a].quick===qname));
   const links=ordered.map(([pid,route])=>el('a',{href:url('projects/#/'+pid+'/'+route),className:'vp-use','data-project-id':pid},txt(routes[pid].name),icon('ArrowRight',17)));
   const list=el('nav',{className:'vpp-project-list','aria-label':'Projects using this skill'},links);
   const outer=links.length>3?el('details',{className:'vpp-use'},el('summary',{text:'Use this skill in a project ('+links.length+')'}),list):
     el('div',{className:'vpp-use'},el('h3',{text:'Use this skill in a project'}),list);
   apply.append(outer)
 }
 function guidePanel(){
   const choice=$('#route-choice'),sheet=$('.nb-guide-content');
   if(!choice||!sheet)return;
   const main=el('div',{className:'vpp-quick-action no-print'});
   $('[class~="route-steps"]',sheet).before(main);
   function refresh(){
     main.replaceChildren();
     const value=quickList[+choice.value],pid=lookup[value];
     if(pid){
       const id=back?.r.quick===value?back.id:value==='stop-motion'&&query.get('project')==='stop-motion-race'?'stop-motion-race':pid;
       const launch=el('a',{className:'vpp-launch',href:projectURL(id)},'Open '+routes[id].name,icon('ArrowRight',17));
       main.append(launch);
       if(routes[id].access)main.append(anchor('vpp-alt',projectURL(id)+'/alternate','Accessible Alternate'))
     }
     for(const a of $$('.route-steps a',sheet))wire(a);
   }
   if(qname==='stop-motion'&&choice.value!=='1'&&query.get('project')==='stop-motion-race'){choice.value='1';choice.dispatchEvent(new Event('change'))}
   choice.addEventListener('change',refresh);window.addEventListener('pageshow',refresh);refresh();
 }
 function brandTitle(){
   if(book)return;
   const previous=document.title.trim();
   if(previous.includes(mainName))return;
   const specific=previous.replace(/(?: · | \| )?Video Production(?: · Student textbook)?$/,'').trim();
   document.title=(specific?specific+' · ':'')+mainName;
 }
 function begin(){
   if(externalFrame)return;
   mount();
   if(home)guidePanel();
   addProjects();
   if(!book){
     brandTitle();new MutationObserver(brandTitle).observe($('title'),{childList:true});
     for(const a of $$('a[href]'))wire(a);
     if(back){
       // Newly drawn step links and simulator controls inherit the source phase only.
       new MutationObserver(rows=>{for(const change of rows)for(const n of change.addedNodes){
         if(n.nodeType!==1)continue;if(n.matches('a[href]'))wire(n);
         for(const a of $$('a[href]',n))wire(a)
       }}).observe(document.body,{childList:true,subtree:true});
     }
   }
 }
 // The editor normally captures the whole window for tutorial steps. Leave the common header usable.
 if(!externalFrame){
   if(here.startsWith('practice-editor/'))for(const type of ['pointerdown','pointerup','click','keydown','contextmenu','dblclick'])addEventListener(type,e=>{
     const n=e.target.closest?.('.vpp-top,.vpp-picker');
     if(!n)return;
     if(type==='click'&&e.target.closest('[data-area="tools"]')){e.preventDefault();showTools()}
     if(type==='click'&&e.target.closest('.vpp-picker .nb-square'))n.close();
     e.stopImmediatePropagation();
   },true);
 }
 document.addEventListener('click',e=>wire(e.target.closest?.('a[href]')),true);
 window.PlaybookApp={root,url,routes,back,mainName,stopWith:fn=>{registeredStop=fn},toolLinks:null,active,showTools};
 document.addEventListener(document.querySelector('script[type="text/textbook-script"]') ? 'textbook-ready' : 'DOMContentLoaded',begin,{once:true});
})();
