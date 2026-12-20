/* Director’s Notebook. Shared student navigation and task layouts.
   Loaded as a classic script so a local file works without a web server. */
(() => {
  'use strict';
  const T = window.Textbook, { el } = T;
  const N = T.notebook = {};
  const parts = T.toc.parts;
  // Lucide paths. License in shared/vendor/lucide.LICENSE.txt.
  const paths = {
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
  const $ = (scope, query) => scope.querySelector(query);
  const $$ = (scope, query) => Array.from(scope.querySelectorAll(query));
  const icon = (name, size=20) => el('span', {className:'nb-icon', 'aria-hidden':'true',
    html:`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`});
  const box = (className,...children) => el('div',{className}, ...children);
  const button = (className, onclick, ...children) => el('button',{type:'button',className,onclick}, ...children);
  const link = (href, className, ...children) => el('a',{href,className}, ...children);
  const txt = (text, className) => el('span',{className,text});
  const next = (url, text) => link(url,'button primary nb-action',text,icon('ArrowRight'));
  const home = (hash='') => T.url('index.html'+hash);
  const indexURL = (p, t) => home('#contents'+(p?'/'+p.number:'')+(t?'/'+t.id:''));
  const otherPage = (p,file) => T.url('parts/'+p.slug+'/'+file+'.html');
  const notesURL = (p,t) => T.url('notes/index.html?'+(t?'t='+t.slug:'part='+p.slug));
  const mark = text => txt(text,'nb-mark');
  const digits = n => String(n).padStart(2,'0');
  const current = (node,on,kind='page') => on ? node.setAttribute('aria-current',kind) : node.removeAttribute('aria-current');
  const allTopics = parts.flatMap(p=>p.topics);
  const brand = (withTitle=true) => el('a',{className:'nb-brand',href:home(),'aria-label':'Video Production Playbook · Home'},
    icon('FastForward',withTitle?26:30),withTitle?txt('Video Production Playbook'):null);
  const toolNames = [
    ['Windows Desktop','desktop','Monitor','Move, name and organize files.'],
    ['Practice Editor','practice-editor','Film','Build a timeline with sample footage.'],
    ['Camera Simulator','cameras','Camera','Try a camera and record a take.'],
    ['Production Studio','production-studio','SlidersHorizontal','Set up the camera, lights and sound.']
  ];
  function identify(type) {
    document.body.classList.add('nb');
    document.body.dataset.view=type;
  }
  function focusAtTop(node) {
    window.scrollTo({top:0,left:0,behavior:'instant'});
    if(node) {
      node.tabIndex=-1;
      node.focus({preventScroll:true});
    }
  }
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
  function openTools() { modal('Practice tools', tools()); }
  const contentsLink = p => link(indexURL(p),'nb-link',icon('BookOpen'),txt('Contents'));
  const guidesLink = () => link(T.url('projects/'),'nb-link',icon('Clapperboard'),txt('Projects'));
  const toolButton = (label='Tools', onClick=openTools) => button('nb-link',onClick,icon('SlidersHorizontal'),txt(label));
  const glossaryLink = () => link(T.url('glossary/index.html'),'nb-link',icon('BookMarked'),txt('Glossary'));
  function utility(...items){return el('nav',{className:'nb-utilities','aria-label':'Book links'},items)}
  function bookBar(...items) {
    return el('header',{className:'nb-bookbar no-print'},brand(),utility(...items));
  }
  function decorateFinder(search,compact=false) {
    const {wrap, input, hits, reset}=search;
    wrap.setAttribute('role','search');
    wrap.classList.add('nb-search');
    const narrow=matchMedia('(max-width:960px)');
    const size=()=>{input.placeholder=compact?'Find a lesson':narrow.matches?'Search by topic or number':'Search by topic, number or question'};
    narrow.addEventListener('change',size);size();
    const go=button('nb-go',()=>{
      const first=$(hits,'li a, .find-empty + a');
      if(first) first.click();
      else input.focus();
    },icon('ArrowRight'));
    go.setAttribute('aria-label','Open first result');
    $(wrap,'.find-box').append(go);
    reset.replaceChildren(icon('X',18));reset.setAttribute('aria-label','Clear search');
    const hide=()=>{hits.hidden=true};
    function show(){
      if(input.value.trim()&&hits.childElementCount) {
        hits.hidden=false;
      }else hide();
    }
    hits.id=T.uid();input.setAttribute('aria-controls',hits.id);
    hits.setAttribute('role','region');
    hits.setAttribute('aria-label','Search results');
    hide();
    input.addEventListener('input',show);
    input.addEventListener('focus',show);
    input.addEventListener('click',show);
    reset.addEventListener('click',hide);
    wrap.addEventListener('keydown',e=>{
      if(e.key==='Escape'){input.focus();hide()}
      if(e.key==='ArrowUp' && e.target!==input){e.preventDefault();input.focus()}
    });
    wrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget))hide()});
    document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))hide()});
    return wrap;
  }

  // One contents pattern for home, lesson navigation and part overviews.
  function partLinks(p, includeOverview=true) {
    return el('nav',{className:'nb-part-links','aria-label':'Part '+p.number+' resources'},
      includeOverview?link(T.partURL(p),'nb-link',icon('BookOpen',18),'Overview'):null,
      link(otherPage(p,'project'),'nb-link',icon('Clapperboard',18),'Project'),
      link(notesURL(p),'nb-link',icon('NotebookPen',18),'Guided notes'),
      link(otherPage(p,'review'),'nb-link',icon('Check',18),'Review'),
      link(T.testURL(p),'nb-link',icon('FileText',18),'Print test'));
  }
  function lessonLinks(p,active) {
    const links=p.topics.filter(t=>t.built).map(t=>{
      const a=link(T.topicURL(t),'nb-lesson-link',txt(t.id,'nb-number'),txt(t.title),icon('ArrowRight',17));
      current(a,t.id===active);
      if(t.optional)a.title='Optional primer';
      return a;
    });
    const half=links.length>8?Math.ceil(links.length/2):links.length;
    return el('nav',{className:'nb-topic-list topic-list'+(half===links.length?' nb-brief-list':''),'aria-label':p.title+' topics'},
      box('',...links.slice(0,half)),half===links.length?null:box('',...links.slice(half)));
  }
  function bookIndex(fromPart,fromTopic,select) {
    const rail=el('nav',{className:'nb-index-list','aria-label':'All parts'});
    const label=el('h1',{text:'Contents'});
    const switcher=el('select',{'aria-label':'Choose a part',onchange:e=>{
      const p=parts.find(x=>String(x.number)===e.target.value);
      if(p)select?select(p):show(p);
    }},parts.map(p=>el('option',{value:p.number,text:digits(p.number)+'  '+p.title})));
    const mobile=box('nb-choose-part',switcher,icon('ChevronDown',18));
    const col=box('nb-parts',label,rail,mobile);
    const pane=el('section',{className:'nb-index-body','aria-label':'Topics in this part'});
    const sheet=box('nb-index',col,pane);
    const tabs=parts.map(p=>{
      const choose=button('nb-part-choice',()=>select?select(p):show(p),txt(digits(p.number)),txt(p.title));
      choose.setAttribute('aria-controls',pane.id ||= T.uid());
      return choose;
    });
    rail.append(...tabs);
    function show(p,active=fromTopic?.id) {
      if(!p)p=parts[0];
      const selected=tabs[parts.indexOf(p)];
      switcher.value=p.number;
      tabs.forEach(b=>current(b,b===selected));
      const heading=link(T.partURL(p),'nb-part-title',p.title);
      heading.title='Open Part '+p.number+' overview';
      pane.replaceChildren(el('h2',{},heading),lessonLinks(p,active),partLinks(p));

    }
    show(fromPart);
    return {sheet,show,rail,label,switcher};
  }
  function openIndex(p,t) {
    const list=bookIndex(p,t);
    list.label.remove();
    const panel=modal('Contents',list.sheet,'nb-index-dialog');
    list.show(p);
    const first=list.switcher.offsetWidth?list.switcher:panel.querySelector('.nb-part-choice[aria-current]');
    first?.focus({preventScroll:true});
    if(t)panel.addEventListener('click',e=>{
      if(e.target.closest('.nb-lesson-link[aria-current]')){e.preventDefault();panel.close()}
    });
  }
  N.home=(page,search)=>{
    identify('home');
    page.className='nb-land';
    const hero=el('a',{className:'nb-camera',href:T.url('cameras/index.html'),'aria-label':'Try the camera simulator'},
      txt('','nb-camera-grid'),el('img',{src:T.mediaURL(T.mediaRecord('cam-g97-hero')),alt:'G97 camera with a zoom lens',fetchpriority:'high'}),
      el('span',{className:'nb-camera-note'},'Try the camera',icon('ArrowUpRight',18)));
    // The shared header owns the original practice picker.
    const projects=$(page,'.route-panel');
    const featured=[
      ['3.05',{id:'interview-a',crop:[877,427,914],alt:'Interview subject framed on the thirds'},''],
      ['7.02','p7-note-insert','#example'],
      ['8.06','still-hall-mid','#practice']
    ].map(([id,m,stage])=>{
      const t=allTopics.find(q=>q.id===id);
      return link(T.topicURL(t)+stage,'nb-tile',
        box('nb-tile-photo',T.media(m)),box('nb-tile-label',txt(id,'nb-number'),el('strong',{text:t.title}),icon('ArrowUpRight')));
    });
    const lead=box('nb-home-lead',el('h1',{id:'home-heading'},txt('Video Production','vpp-first'),mark('Playbook')),decorateFinder(search),
      box('nb-home-actions',next('#contents','Browse all '+parts.length+' parts'),link(T.url('projects/'),'nb-link',icon('Clapperboard'),'Start a project')));
    try {
      const recent=T.findTopic(localStorage.getItem('textbook:last'))?.topic;
      if(recent?.built) lead.append(link(T.topicURL(recent),'nb-link nb-resume','Last opened · '+recent.id+' '+recent.title));
    } catch {}
    const heroPanel=box('nb-home-field',
      box('nb-home-center',lead,hero));
    $(lead,'h1').setAttribute('aria-label','Video Production Playbook');
    const cover=box('nb-cover',heroPanel,el('section',{className:'nb-samples'},el('h2',{text:'Try a lesson'}),box('nb-tiles',...featured)));
    const index=bookIndex(parts[0],null,p=>{
      const here=location.hash.split('/')[2]||'';
      history.replaceState(null,'','#contents/'+p.number+(here?'/'+here:''));
      index.show(p,here);
    });
    const toc=box('nb-browse',box('nb-bookbar vpp-index-tools no-print',decorateFinder(T.finder(false),true),link('#quick-skills','nb-link',icon('Clapperboard'),'Quick Skill Paths')),index.sheet);
    const project=box('nb-guides',
      box('nb-guide-content',el('h1',{},'Quick Skill ',mark('Paths')),projects));
    page.replaceChildren(cover,toc,project);
    function route(initial=false) {
      const [tab,n,lesson]=location.hash.slice(1).split('/');
      if(tab==='main')return;
      const feature=new URLSearchParams(location.search).get('project'),aliases=['silent-film','stop-motion-race','stop-motion','video-profile','music-video','how-to-video','news-segment','psa','final-delivery'];
      if(tab==='projects'&&!aliases.includes(feature)){location.replace(T.url('projects/'));return}
      const browse=tab==='contents',guide=tab==='quick-skills'||tab==='projects'||(!tab&&aliases.includes(feature));
      cover.hidden=browse||guide;toc.hidden=!browse;project.hidden=!guide;
      if(browse)index.show(parts[Number(n)-1],lesson);
      const current=browse?toc:guide?project:cover;
      document.title=(browse?'Contents · ':guide?'Quick Skill Paths · ':'')+'Video Production Playbook';
      if(!initial)focusAtTop($(current,'h1'));
    }
    addEventListener('hashchange',()=>route());
    route(true);
  };


  // Mark the part of each real prompt to notice. The second value places the
  // first hands-on section, counting from one. Slugs survive any reordering.
  const lessonPlan = {
    // Getting Started
    'select-open-and-close': ['contents', 2],
    'right-click-and-drag': ['label', 2],
    'file-explorer-navigation': ['folders', 2],
    'create-and-find-folders': ['next editor', 2],
    'copy-versus-move': ['USB original', 2],
    'storage-locations': ['saved files', 3],
    'organize-source-project-and-export-files': ['finished cut', 3],
    // Start a Project
    'audience-purpose-and-project-type': ['younger students', 3],
    'examples-and-requirements': ['keep watching', 4],
    'concept-treatment-and-script': ['page', 3],
    'teamwork-and-individual-understanding': ['task', 3],
    // Camera Framing and Composition
    'camera-readiness': ['wrong', 4],
    'record-and-verify-a-take': ['keep', 3],
    'shot-sizes': ['carefully', 2],
    'common-shot-types': ['Whose eyes', 3],
    'rule-of-thirds': ['higher', 2],
    'headroom': ['share', 3],
    'lead-room': ['wall', 2],
    'camera-height-and-angles': ['stronger', 3],
    'focus': ['first', 2],
    'depth-of-field': ['different', 3],
    'layered-composition-and-deep-focus': ['clearly', 3],
    'apparent-motion-and-optical-devices': ['flip', 2],
    'motion-photography-and-muybridge': ['cameras', 3],
    'frame-rate-and-shutter-speed': ['streak', 3],
    'locked-shot-pan-and-tilt': ['view', 4],
    'early-cinema': ['happens', 3],
    'zoom-versus-camera-movement': ['bigger', 3],
    'shot-purpose': ['notice', 3],
    'camera-judgment': ['throw', 2],
    // Lighting, Color and Visual Design
    'exposure': ['detail', 2],
    'light-direction': ['deeper shadow', 3],
    'lotte-reiniger-and-silhouette-animation': ['moved', 2],
    'hard-and-soft-light': ['gradually', 2],
    'fill-shadows-and-contrast': ['shaded cheek', 3],
    'three-point-lighting': ['head', 2],
    'white-balance-and-color-temperature': ['orange', 3],
    'color-consistency-between-shots': ['continuous', 3],
    'color-and-mood': ['happy memory', 3],
    'backgrounds': ['grow', 3],
    'visual-contrast-and-balance': ['heavier', 3],
    'emphasis-and-visual-hierarchy': ['first', 2],
    'build-a-frame-for-a-purpose': ['two issues', 2],
    // Recording Sound
    'sound-layers': ['behind', 2],
    'sound-and-synchronization-history': ['musical cues', 2],
    'microphone-placement': ['closer', 2],
    'gain-levels-and-headphone-monitoring': ['ceiling', 2],
    'sound-clarity': ['gaps', 2],
    // Continuity and Coverage
    'establishing-shots-and-locations': ['place', 3],
    'screen-direction': ['between', 2],
    '180-degree-rule': ['changed', 2],
    'exits-and-entrances': ['wrong', 2],
    'eyeline-matching': ['looking at', 3],
    'early-cuts-and-connected-spaces': ['cuts', 3],
    'match-action': ['strange', 2],
    'action-coverage': ['see well', 2],
    'stop-motion-and-constructed-action': ['go', 2],
    'continuity-check': ['changed', 2],
    // Plan and Shoot
    'storyboard-and-shot-list': ['detail', 3],
    'plan-sound-and-music': ['music', 3],
    'roles-locations-props-and-equipment': ['noise', 3],
    'alice-guy-blach-and-production-work': ['directed', 3],
    'schedule-rehearse-and-prepare': ['recording', 3],
    'check-picture-and-sound': ['check', 3],
    'record-coverage-and-takes': ['fourteen clips', 3],
    'interview-setup': ['look', 3],
    'portable-video-and-access': ['pocket', 3],
    'continuity-notes-pickups-and-handoff': ['flag', 3],
    // Editing Tools
    'file-types-and-relationships': ['sound only', 2],
    'file-properties': ['4K UHD', 2],
    'ingest-and-verify-media': ['complete', 2],
    'editor-layout': ['in order', 2],
    'tape-workflows-and-nonlinear-editing': ['physical cut', 2],
    'import-and-place-clips': ['first', 2],
    'playback-scrubbing-and-frame-stepping': ['clap', 2],
    'timeline-zoom-and-sizing': ['one frame', 2],
    'move-and-reorder-clips': ['cause', 2],
    'trim-beginnings-and-endings': ['skip', 2],
    'split-remove-and-close-gaps': ['both parts', 2],
    'ripple-trimming': ['earlier', 2],
    'insert-versus-overwrite': ['longer', 2],
    'linked-video-and-audio': ['first', 2],
    'layers-and-b-roll-tracks': ['picture', 2],
    'opacity-picture-fades-and-keyframes': ['black', 2],
    'restore-and-relink-media': ['first', 2],
    // Sound in the Edit
    'reading-waveforms': ['sharp clap', 3],
    'music-and-voice-balance': ['hear', 2],
    'volume-between-clips': ['loudness', 2],
    'audio-fades-and-crossfades': ['abruptly', 2],
    'music-choice': ['highlight', 3],
    'performance-synchronization': ['right', 2],
    'mute-unwanted-performance-audio': ['street noise', 2],
    'sound-judgment': ['changes', 2],
    // Editing Choices and Story
    'shot-order-and-meaning': ['reacting', 3],
    'kuleshov-effect': ['hungry', 3],
    'montage-and-context': ['together', 2],
    'j-cuts': ['before', 3],
    'l-cuts': ['continue', 3],
    'cuts-dissolves-and-effects': ['blend', 3],
    'shot-length-and-new-information': ['cut', 2],
    'pace-and-rhythm': ['less time', 3],
    'editing-on-the-beat': ['accents', 2],
    'performance-a-b-editing': ['gesture', 3],
    'b-roll-relevance': ['image', 2],
    'openings-and-endings': ['question', 3],
    'performance-story-and-conceptual-balance': ['separation', 3],
    'edit-judgment': ['mismatch', 3],
    // Words, Graphics and Captions
    'add-and-edit-titles': ['spelling', 3],
    'position-and-resize-graphics': ['edge', 2],
    'stack-text-and-track-order': ['overlap', 2],
    'opening-titles-lower-thirds-and-credits': ['graphic', 2],
    'title-timing': ['finish', 3],
    'text-size-and-readability': ['larger', 2],
    'text-contrast': ['visible', 3],
    'text-placement': ['hide', 2],
    'information-on-screen': ['useful', 3],
    'caption-accuracy-and-timing': ['spoken line', 2],
    'graphics-judgment': ['two problems', 2],
    // Finish and Share
    'assemble-refine-and-finish': ['rough cut', 3],
    'feedback-revision-and-final-checks': ['revision', 3],
    'rights-privacy-and-representation': ['public upload', 2],
    'accessibility-and-audience-access': ['muted', 3],
    'export-and-watch-back': ['150 MB', 3],
    'sharing-and-approvals': ['publish', 2],
    'backup-and-handoff': ['lost', 3],
    'reflect-and-archive': ['next editor', 3],
  };

  // Dense labels in a file list or a drawn timeline need to stay legible
  // even at a phone width. Keep the controls outside the original artwork.
  function diagramControl(svg) {
    if(!svg?.matches?.('svg.illus')||svg.querySelector('a,[tabindex]'))return null;
    const labels=$$(svg,'text');
    if(labels.length<4 && labels.map(t=>t.textContent).join('').length<38)return null;
    const trigger=button('nb-question-tool nb-enlarge no-print',expand,icon('Search',17),'Enlarge');
    trigger.setAttribute('aria-haspopup','dialog');
    if(svg.getAttribute('aria-label'))trigger.setAttribute('aria-description',svg.getAttribute('aria-label'));
    svg.classList.add('nb-readable');
    svg.addEventListener('click',()=>{trigger.focus({preventScroll:true});expand()});
    function expand() {
      const copy=svg.cloneNode(true);
      copy.classList.remove('nb-readable');
      // Each drawing keeps its own gradient, crop and label references.
      const ids=new Map();
      for(const element of [copy,...$$(copy,'[id]')]){
        if(!element.id)continue;
        const id=T.uid();
        ids.set(element.id,id);
        element.id=id;
      }
      if(ids.size)for(const n of [copy,...$$(copy,'*')])for(const a of [...n.attributes]){
        if(a.name==='aria-labelledby'||a.name==='aria-describedby')
          a.value=a.value.split(' ').map(id=>ids.get(id)||id).join(' ');
        else if(a.value.includes('#'))
          a.value=a.value.replace(/#([\w-]+)/g,(value,id)=>ids.has(id)?'#'+ids.get(id):value);
      }
      const view=el('div',{className:'nb-zoom-view',tabindex:'0',role:'region',
        'aria-label':'Diagram. Scroll or use the arrow keys to move around.'},copy);
      const dialog=modal('Diagram',view,'nb-zoom no-print');
      const header=$(dialog,'header');
      const level=el('span',{className:'nb-scale',role:'status'});
      const minus=button('nb-square',()=>scale(zoom-.5),icon('Minus'));
      const plus=button('nb-square',()=>scale(zoom+.5),icon('Plus'));
      const fit=button('nb-small',()=>scale(1),'Fit');
      minus.setAttribute('aria-label','Zoom out');
      plus.setAttribute('aria-label','Zoom in');
      fit.setAttribute('aria-label','Fit diagram to width');
      header.lastElementChild.before(box('nb-zoom-tools',minus,level,plus,fit));
      let zoom=1;
      function scale(value,initial=false) {
        const centerX=(view.scrollLeft+view.clientWidth/2)/zoom;
        const centerY=(view.scrollTop+view.clientHeight/2)/zoom;
        zoom=Math.max(1,Math.min(4,value));
        copy.style.width=zoom*100+'%';
        level.textContent=Math.round(zoom*100)+'%';
        minus.disabled=zoom===1;
        plus.disabled=zoom===4;
        if(!initial) {
          view.scrollLeft=centerX*zoom-view.clientWidth/2;
          view.scrollTop=centerY*zoom-view.clientHeight/2;
        }
      }
      scale(view.clientWidth<520?2.5:view.clientWidth<800?1.5:1,true);
      view.focus({preventScroll:true});
    }
    return trigger;
  }
  N.readableDiagram = svg => {
    const tool=diagramControl(svg);
    return tool?box('nb-diagram',svg,tool):svg;
  };

  // Build the question around the actual comparison, recording, film or diagram.
  const heading = (prompt,focus,tag='h1')=>{
    const i=focus?prompt.toLowerCase().lastIndexOf(focus.toLowerCase()):-1;
    return el(tag,{},i<0?prompt:[prompt.slice(0,i),mark(prompt.slice(i,i+focus.length)),prompt.slice(i+focus.length)]);
  };
  function question(prompt,focus,tool=null) {
    const title=heading(prompt,focus);
    const k=prompt.length;
    const head=box('nb-question',title,tool);
    head.dataset.length=k>100?'long':k>58?'medium':'short';
    return head;
  }
  function tip(text) {return el('p',{className:'nb-tip',html:T.rich(text)})}
  const grid=()=>el('span',{className:'nb-grid','aria-hidden':'true'},...[1,2,3,4].map(()=>el('i')));
  const primary=(action,label)=>button('button primary nb-action',action,txt(label),icon('ArrowRight'));
  function playable(h) {
    if(h.sequence)return T.sequence(h.sequence,{label:h.playLabel||'▶ Play'}).el;
    if(h.id)return T.media(h);
    if(h.svg||h.media||h.pair)return T.stemMedia(h);
    return null;
  }
  function recordSet(h,choices) {
    // sound.js manages native playback for this entire page. Registering each
    // audio twice would stop the same track as soon as it starts.
    const recordings=h.audioExamples.map((example,i)=>{
      const rec=T.mediaRecord(example.media);
      T.mediaUsed.add(example.media);
      const audio=el('audio',{controls:true,preload:'metadata',src:T.mediaURL(rec),'aria-label':example.label});
      const name=choices?'Clip '+h.options[i]:example.label.replace(' · Simulation','');
      const simulated=example.label.includes(' · Simulation');
      const figure=el('figure',{className:'nb-record'},
        el('figcaption',{},name,simulated?txt('Simulation','nb-sim-label'):null),audio,
        rec.transcript?el('details',{className:'nb-script'},el('summary',{text:'Transcript'}),el('p',{text:rec.transcript})):null);
      if(!choices)return figure;
      const choose=choices[i],label='Choose '+h.options[i];
      $(choose,'.nb-option span:last-child').textContent=label;
      choose.setAttribute('aria-label',label);
      audio.setAttribute('aria-label','Play '+name+(simulated?', simulation':''));
      return box('nb-compare-row',figure,choose);
    });
    if(choices)return el('div',{className:'nb-compare-sound nb-records',role:'group','aria-label':'Listen and choose'},recordings);
    const visual=playable(h);
    return box('nb-record-set'+(visual?' with-art':''),visual,box('nb-records',...recordings));
  }
  function opening(data,topic,focus) {
    const h=data.hook, third=topic.slug==='rule-of-thirds', edit=topic.slug==='import-and-place-clips';
    const prompt=third?'Which shot puts his eyes higher?':h.question;
    const direct=third || (h.pair && h.pair.length===h.options.length && h.pair.every((m,i)=>
      m.caption===h.options[i]||m.caption?.startsWith(h.options[i]+' · ')));
    const labels=third?['Shot A','Shot B']:h.options;
    const first=h.audioExamples?'Listen':h.sequence?'Watch':h.pair?'Compare':'Look';
    const pane=el('section',{className:'nb-opening','aria-label':first});
    const message=el('div',{className:'nb-hint',role:'status'});
    const reason=el('span',{html:T.rich(h.reveal)});
    const reveal=el('div',{className:'nb-result',hidden:true,'aria-live':'polite'},reason);
    let selected=-1;
    const action=primary(confirm,labels.length===2?'Check my choice':'Check my answer');
    function confirm(){
      if(selected===-1) {
        message.textContent=third||edit?'Choose a shot first.':'Choose an answer first.';
        buttons[0].focus({preventScroll:true});
        return;
      }
      if(!reveal.hidden){location.hash='example';return}
      if(third||edit){
        if(selected!==h.answer) {
          message.textContent=third?'Compare the space above his head.':'Which shot gets the student to the room?';
          return;
        }
        location.hash='example';
        return;
      }
      const right=h.answer==null||selected===h.answer;
      const verdict=h.answer==null?'':right?'That’s right. ':h.audioExamples?'Listen again. ':'Look again. ';
      reveal.classList.toggle('nb-retry',!right);
      reveal.replaceChildren(el('strong',{text:verdict}),reason);
      reveal.hidden=false;
      action.firstElementChild.textContent='See why';
      if(action.getBoundingClientRect().bottom>innerHeight-6) action.scrollIntoView({block:'end'});
    }
    const buttons=labels.map((label,i)=>{
      const b=button('nb-pick',()=>{
        selected=i;message.textContent='';reveal.hidden=true;
        action.firstElementChild.textContent=labels.length===2?'Check my choice':'Check my answer';
        buttons.forEach((node,j)=>node.setAttribute('aria-pressed',String(j===i)));
      });
      b.setAttribute('aria-pressed','false');
      b.setAttribute('aria-label',label);
      const caption=direct&&h.pair[i].caption?.startsWith(label+' · ')?h.pair[i].caption:label;
      if(direct) {
        const m=h.pair[i];
        b.classList.add('nb-shot-choice');
        b.append(box('nb-frame',m.svg?T.svg(m.svg,'illus',m.alt):T.media(m.media||m),third?grid():null));
        b.setAttribute('aria-label',caption);
        const alt=m.alt||m.media?.alt;
        if(alt)b.setAttribute('aria-description',alt);
      }
      b.append(el('span',{className:'nb-option'},txt('','nb-radio'),txt(caption)));
      return b;
    });
    const group=el('div',{className:'nb-options',role:'group','aria-label':'Choose an answer'},buttons);
    group.style.setProperty('--choice-count',labels.length);
    const gridTool=third?button('nb-question-tool',()=>{
      const on=pane.classList.toggle('nb-show-grid');
      gridTool.lastElementChild.textContent=on?'Hide grid':'Show grid';
      gridTool.setAttribute('aria-pressed',String(on));
    },icon('Grid3x3',19),txt('Show grid')):null;
    if(gridTool)gridTool.setAttribute('aria-pressed','false');
    pane.append(question(prompt,focus,gridTool));
    if(topic.slug==='plan-sound-and-music'){
      pane.classList.add('nb-cue-opening');
      const audio=soundStudy(data,true);
      pane.replaceChildren(...audio.children);
      pane.querySelector('.nb-legend').replaceWith(box('nb-choose-cue',el('strong',{text:'My cue'}),group));
    } else if(h.audioExamples?.length===2 && !h.svg && !h.media && labels.length===2 &&
              labels.every((name,i)=>name===['A','B'][i] && h.audioExamples[i].label.startsWith(name+' '))) {
      // Let students make a choice beside the clip they just heard. Do not
      // reveal the answer with a waveform in these listening assessments.
      pane.classList.add('nb-hear');
      pane.append(recordSet(h,buttons));
    } else if(direct) {
      pane.classList.add('nb-direct');
      pane.append(group);
    } else if(h.pair){
      const media=playable(h);
      media.style.setProperty('--pictures',h.pair.length);
      pane.classList.add('nb-pairs');
      pane.append(media,group);
    } else {
      const audio=!!h.audioExamples;
      pane.classList.add(audio?'nb-hear':'nb-read');
      if(h.sequence)pane.classList.add('nb-watch');
      const study=audio?recordSet(h):playable(h);
      pane.append(box('nb-opening-split',box('nb-main-media',study),group));
    }
    if(h.svg && !pane.querySelector('.nb-question-tool')){
      const zoom=diagramControl($(pane,'.nb-main-media svg.illus'));
      if(zoom)$(pane,'.nb-question').append(zoom);
    }
    pane.append(reveal);
    return {node:pane,first,controls:[message,action]};
  }
  // Two states of the same authored crop. The annotation tracks its actual eye position.
  function thirds(data) {
    const framed=box('nb-annotated nb-show-grid');
    const copy=box('nb-explanation');
    const selector=el('div',{className:'nb-switch',role:'group','aria-label':'Frame to explain'});
    const stage=el('section',{className:'nb-demonstration'},question('Look where his eyes land.','eyes land',selector),box('nb-study',framed,box('nb-study-copy',copy)));
    function display(i) {
      const after=!!i;
      $$(selector,'button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
      const xy=after?[36,33.33]:[50,50];
      framed.replaceChildren(T.media(data.hook.pair[i]),grid());
      framed.style.setProperty('--target-x',xy[0]+'%');
      framed.style.setProperty('--target-y',xy[1]+'%');
      framed.append(txt('','nb-eye'),el('div',{className:'nb-eye-label','aria-hidden':'true'},
        txt(after?'Upper third':'Center'),el('span',{html:'<svg viewBox="0 0 88 55" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M86 3Q29 3 8 48M3 28L7 50 27 37"/></svg>'})));
      copy.replaceChildren(el('h2',{text:after?'Rule of thirds':'In the center'}),
        el('p',{text:after?'His eyes sit on the upper grid line. There’s room in front of him to show where he’s looking.':'His eyes are halfway down the frame. Notice how much room is above his head.'}),
        tip(after?'The spots where grid lines cross are called [[power points|power-point]].':'Switch to After and watch where his eyes move.'));
    }
    selector.append(button('',()=>display(0),'Before'),button('',()=>display(1),'After'));
    display(1);
    return stage;
  }

  // 96 RMS samples per six-second practice recording, normalized by track.
  const soundLevels = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,100,66,42,25,20,16,11,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,55,89,84,76,67,58,52,46,40,35,31,27,24,21,19,17,15,13,12,10,9,8,7,6,100,96,84,74,66,58,51,45,40,35,31,27,24,21,19,17,15,13,11,10,9,8,7,6,100,96,84,74,66,58,51,45,40,35,31,23,16,10,5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,41,27,17,10,8,7,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,37,86,84,74,66,58,51,45,40,35,31,27,24,21,19,17,15,13,12,10,9,8,7,6,100,96,84,74,66,58,51,45,40,35,31,27,24,21,19,17,15,13,11,9,6,4,2,1]
  ];
  function soundStudy(data,choose=false) {
    const examples=data.hook.audioExamples;
    const names=['No music','With the paper','With the words'];
    const details=['Paper and room sound','Music starts at 1 s','Music starts at 3 s'];
    function describe(){
      modal('Sound descriptions',box('nb-descriptions',playable(data.hook),...examples.map((ex,i)=>
        box('',el('h3',{text:names[i]}),el('p',{text:T.mediaRecord(ex.media).transcript||ex.label})))));
    }
    const moments=box('nb-moments',...['p7-note-insert','p3-note-pov'].map((id,i)=>
      el('figure',{},T.media(id),el('figcaption',{},el('b',{text:i?'3 s':'1 s'}),i?'Words appear':'Paper falls'))));
    const status=el('div',{role:'status',className:'nb-hint'});
    const sounds=box('nb-tracks',...examples.map(({media},i)=>{
      T.mediaUsed.add(media);
      const audio=el('audio',{preload:'metadata',src:T.mediaURL(T.mediaRecord(media))});
      const series=soundLevels[i], wave=el('span',{className:'nb-wave','aria-hidden':'true'});
      wave.append(...series.map((amp,n)=>el('i',{style:'height:'+Math.max(3,amp)+'%',className:(i===1&&n>=16||i===2&&n>=48)?'nb-music':''})));
      const glyph=txt('','nb-play');
      const time=txt('6 s','nb-time');
      const play=button('nb-audio-play',async()=>{
        if(!audio.paused){audio.pause();return}
        T.stopPlayers();
        status.textContent='';
        try{await audio.play()}catch(e){if(e.name!=='AbortError')status.textContent='Reopen this lesson with the full media folder to hear the recording.'}
      },glyph,el('span',{className:'nb-cue-name'},el('strong',{text:names[i]}),txt(details[i])),wave,time);
      function sync(){
        const running=!audio.paused;
        play.classList.toggle('is-playing',running);
        glyph.replaceChildren(icon(running?'Pause':'Play',18));
        play.setAttribute('aria-label',(running?'Pause ':'Play ')+names[i]+'. '+details[i]+'.');
      }
      function timecode(){
        const position=audio.ended?0:audio.currentTime;
        wave.style.setProperty('--playhead',Math.min(100,100*position/6)+'%');
        time.textContent=Math.ceil(6-position)+' s';
      }
      ['pause','play','ended'].forEach(name=>audio.addEventListener(name,sync));
      ['timeupdate','ended'].forEach(name=>audio.addEventListener(name,timecode));
      sync();timecode();
      return box('nb-track',play,audio);
    }));
    return el('section',{className:'nb-sound-study'},
      question(choose?'When should the music start?':'What does the music emphasize?',choose?'music':'emphasize',button('nb-question-tool',describe,icon('FileText',18),'Sound descriptions')),
      el('p',{className:'nb-intro',text:choose?'Listen to the same six seconds three ways. Which cue makes the discovery feel important?':'Start at 1 second to highlight the fall. Start at 3 seconds to highlight the message.'}),
      box('nb-sound-grid',moments,sounds),
      box('nb-legend',txt('Music playing'),txt('Listen for the first note in each version.')),status);
  }
  // A short sequencing warm-up leads into the full, independent editor assignment.
  function sequenceStarter() {
    const clips=[
      ['Hall','Wide','still-hall-mid','p8-note-hall',2.3,'The student crosses the hall.'],
      ['Table','Medium','still-medium-seated','p8-note-medium',3.04,'The student sits down.'],
      ['Book','Detail','still-book-close','p8-note-detail',3.04,'Hands lift the book.']
    ];
    let cut=[],dragging;
    const history=[];
    const bin=box('nb-media-tray');
    const track=box('nb-timeline');
    const status=el('div',{className:'nb-hint',role:'status'});
    const undo=button('nb-link',()=>{if(history.length){cut=history.pop();draw()}},icon('Undo2',18),'Undo');
    const play=button('nb-link',()=>preview(cut),icon('Play',18),'Play cut');
    const reset=button('nb-question-tool',()=>set([]),icon('RotateCcw',17),'Start over');
    let checked=false;
    const action=primary(()=>{
      if(checked){location.hash='practice-editor';return}
      if(cut.length<3){status.textContent='Add all three shots first.';return}
      if(cut[0]!==0){status.textContent='How does the student get to the room?';return}
      if(cut[1]!==1){status.textContent='What happens before the student opens the book?';return}
      status.textContent='That order tells the story.';
      action.firstElementChild.textContent='Open the editor';
      checked=true;
    },'Check order');
    function preview(indices){
      const video=el('video',{playsinline:true,preload:'auto',muted:true});
      const caption=el('p',{role:'status'});
      const again=button('nb-link',()=>load(0),icon('RotateCcw',18),'Replay');
      const toggle=button('nb-link',()=>{
        if(done)load(0);
        else if(video.paused)run(); else video.pause();
      },'Pause');
      const dlg=modal(indices.length===1?clips[indices[0]][0]:'Your cut',box('nb-preview',video,box('',caption,toggle,again)),'nb-cut-dialog');
      let n=0,done=false,end=0;
      const run=()=>video.play().catch(e=>{if(e.name!=='AbortError')caption.textContent='Could not play this clip. Check the media folder.'});
      function load(i){
        n=i;done=false;
        const [name,,,id,start,description]=clips[indices[i]];
        caption.textContent=`${i+1} of ${indices.length} · ${description}`;
        video.setAttribute('aria-label',name);
        video.muted=true;video.src=T.mediaURL(T.mediaRecord(id));
        end=start+2;
        video.onloadedmetadata=()=>{video.currentTime=start;run()};
      }
      function advance(){
        if(done || !dlg.open)return;
        if(n+1<indices.length)load(n+1);
        else {done=true;video.pause();toggle.textContent='Play again';again.hidden=true}
      }
      video.addEventListener('timeupdate',()=>{if(video.currentTime>=end)advance()});
      video.addEventListener('ended',advance);
      video.addEventListener('play',()=>{toggle.textContent='Pause';again.hidden=false});
      video.addEventListener('pause',()=>{if(!done)toggle.textContent='Play'});
      dlg.addEventListener('close',()=>{done=true;video.pause();video.removeAttribute('src');video.load()},{once:true});
      load(0);
    }
    function set(value){
      history.push(cut.slice());
      cut=value;
      draw();
    }
    function drag(node,id){
      node.draggable=true;
      node.addEventListener('dragstart',e=>{dragging=id;e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'});
      node.addEventListener('dragend',()=>{dragging=null});
    }
    function insert(id,i){
      const value=cut.filter(k=>k!==id);
      value.splice(i,0,id);set(value);
    }
    function draw(){
      checked=false;action.firstElementChild.textContent='Check order';
      bin.replaceChildren(...[2,0,1].map(id=>{
        const [label,kind,media]=clips[id],slot=cut.indexOf(id);
        const add=button('nb-clip',()=>{
          insert(id,cut.length);
          (bin.querySelector('.nb-clip:enabled')||action).focus({preventScroll:true});
        },T.media(media),box('nb-clip-caption',el('strong',{text:label}),txt(kind),slot<0?icon('Plus'):txt('Shot '+(slot+1))));
        add.disabled=slot>=0;
        add.setAttribute('aria-label',slot<0?'Add '+label+' to timeline':label+' is shot '+(slot+1));
        if(slot<0)drag(add,id);
        const show=button('nb-preview-button',()=>preview([id]),icon('Play',17));
        show.setAttribute('aria-label','Preview '+label);
        return box('nb-clip-box',add,show);
      }));
      track.replaceChildren(...[0,1,2].map(i=>{
        const id=cut[i],clip=clips[id];
        let slot;
        if(clip){
          slot=button('nb-slot has-clip',()=>{
            set(cut.filter(k=>k!==id));bin.querySelector('.nb-clip:enabled').focus({preventScroll:true});
          },T.media(clip[2]),box('',el('b',{text:String(i+1)}),clip[0]),icon('X',18));
          slot.setAttribute('aria-label','Remove '+clip[0]+' from position '+(i+1));drag(slot,id);
        }else slot=box('nb-slot',txt(i+1),i===cut.length?'Add a shot':'');
        slot.addEventListener('dragover',e=>{if(dragging!=null){e.preventDefault();slot.classList.add('is-over')}});
        slot.addEventListener('dragleave',()=>slot.classList.remove('is-over'));
        slot.addEventListener('drop',e=>{e.preventDefault();if(dragging!=null)insert(dragging,i);dragging=null});
        return slot;
      }));
      undo.disabled=!history.length;play.disabled=!cut.length;reset.disabled=!cut.length;
      status.textContent=cut.length+' of 3 shots';
    }
    draw();
    const node=el('section',{className:'nb-assembly'},
      question('Put three shots in story order.','story order',reset),
      el('p',{className:'nb-intro',text:'Select a shot or drag it to the timeline. How does the student get to the book?'}),
      box('nb-assembly-main',bin,box('nb-timeline-head',el('h2',{},'Timeline ',txt('V1')),undo,play),track));
    return {node,controls:[status,action]};
  }

  // Screens stay mounted. Moving between steps must not restart the student's
  // timeline, camera, answers or drawings. Fragment URLs also work from file:.
  function pathBar(labels,part,topic,onStep) {
    const contents=button('nb-link nb-contents',()=>openIndex(part,topic),icon('BookOpen'),txt('Part '+part.number));
    contents.setAttribute('aria-label','Part '+part.number+' contents');contents.title='Part '+part.number+' contents';
    contents.setAttribute('aria-haspopup','dialog');
    const nav=el('nav',{className:'nb-path','aria-label':'Lesson steps'});
    const tabs=labels.map((s,i)=>{
      const b=button('nb-step',()=>onStep(i+1),txt(String(i+1),'nb-count'),txt(s));
      b.setAttribute('aria-label',`Step ${i+1} of ${labels.length}, ${s}`);
      b.setAttribute('aria-controls','main');
      return b;
    });
    nav.append(...tabs);
    const notes=link(notesURL(part,topic),'nb-link nb-notes',icon('NotebookPen'),txt('Notes'));
    notes.setAttribute('aria-label','Guided notes');
    notes.title='Guided notes';
    const help=T.helpButton();
    help.replaceChildren(icon('CircleHelp'));
    help.className='nb-square find-launch';
    help.setAttribute('aria-label','Quick help');help.title='Quick help';
    const row=el('header',{role:'presentation',className:'nb-pathbar no-print'},contents,nav,box('nb-edge',notes,help));
    const small=el('footer',{className:'nb-phone-tools no-print'});
    const narrow=matchMedia('(max-width:760px)');
    function position(){
      if(narrow.matches)small.append(contents,notes,help);
      else {row.prepend(contents);$(row,'.nb-edge').append(notes,help)}
    }
    narrow.addEventListener('change',position);
    position();
    return {row, small, tabs, setStep:n=>tabs.forEach((b,i)=>current(b,n===i+1,'step'))};
  }
  function locationMenu(p,t,details) {
    const b=button('nb-location',()=>{
      const here=lessonLinks(p,t.id);
      const content=box('nb-local-menu',link(T.partURL(p),'nb-link',icon('BookOpen'),'Part '+p.number+' overview'),
        button('nb-link',()=>{dialog.close();details()},icon('NotebookPen'),'Words and goals'),here,partLinks(p,false));
      const dialog=modal(p.title,content,'nb-local');
      $(here,'[aria-current]').addEventListener('click',e=>{e.preventDefault();dialog.close()});
    },txt(t.id),txt(t.title),icon('ChevronDown',16));
    b.setAttribute('aria-label',t.id+' '+t.title+'. Open Part '+p.number+' topics');
    b.setAttribute('aria-haspopup','dialog');
    return box('nb-location-group',b);
  }
  function routeTo(hash,redraw) {
    if(location.hash==='#'+hash)redraw();
    else location.hash=hash;
  }
  function stageLabel(node) {
    return $(node,'.section-head h2,h1,h2')?.textContent.trim().replace(/^Practice:\s*/i,'') || '';
  }
  function selectableStage(group,active,go) {
    const select=el('select',{'aria-label':'Activities in this step',onchange:e=>go(e.target.value)},
      group.map((item,i)=>el('option',{value:item.id,text:`${i+1}. ${item.name}`})));
    select.value=active.id;
    return el('label',{className:'nb-progress'},txt(`${group.indexOf(active)+1} of ${group.length}`),icon('ChevronDown',15),select);
  }
  function leaveScreen(root) {
    T.stopPlayers();
    $$(root,'audio,video').forEach(m=>{if(!m.paused)m.pause()});
    // A Production Studio activity may be in an embedded student frame.
    for(const editor of $$(root,'.editor-exercise'))editor.dispatchEvent(new Event('textbook-pause'));
    for(const f of $$(root,'iframe[src]')) {
      try{f.contentWindow?.postMessage({type:'textbook-pause'},location.protocol==='file:'?'*':location.origin)}catch{}
    }
  }
  function openRoom(frame) {
    // Never replace the working iframe on a return trip to this step.
    if(frame.hasAttribute('src'))return;
    const label=txt('Opening the studio…');
    label.setAttribute('role','status');
    const basic=button('nb-small',()=>{
      const url=new URL(frame.dataset.studioSrc);
      url.searchParams.set('view','basic');
      frame.src=url.href;
      label.textContent='Opening the photo view…';
      basic.disabled=true;
    },'Use photo view');
    const waiting=box('nb-room-wait',label,basic);
    frame.before(waiting);
    frame.setAttribute('aria-busy','true');
    frame.addEventListener('studio-ready',()=>{
      if(waiting.contains(document.activeElement))frame.focus({preventScroll:true});
      waiting.remove();
      frame.removeAttribute('aria-busy');
    },{once:true});
    frame.src=frame.dataset.studioSrc;
  }
  function showScreen(item,items,moveFocus=true) {
    const old=items.find(i=>i.screen.classList.contains('nb-current'));
    if(old && old!==item)leaveScreen(old.screen);
    for(const x of items){
      const visible=x===item;
      x.screen.classList.toggle('nb-current',visible);
      x.screen.toggleAttribute('inert',!visible);
    }
    for(const frame of $$(item.screen,'iframe[data-studio-src]')){
      openRoom(frame);
    }
    for(const editor of $$(item.screen,'.editor-exercise'))editor.dispatchEvent(new Event('textbook-open'));
    if(moveFocus)focusAtTop($(item.screen,'h1,h2')||item.screen);
    // Size any editor or measuring widget that was mounted on another step.
    requestAnimationFrame(()=>{
      window.dispatchEvent(new Event('resize'));
      if(item.screen.querySelector('.pe-editor')) {
        for(const editor of window.PracticeEditor?.instances||[]) {
          if(!editor.root?.getClientRects().length)continue;
          editor.source?.layout?.();editor._layoutViewer?.();editor.renderTimeline?.();
        }
      }
    });
  }
  function useWork(data,topic,ending) {
    const task=$(ending,'#apply');
    const heading=$(task,'h1,h2');
    heading.replaceChildren('Use it in ',mark('your work'));
    const idea=$(ending,'.remember');
    const visual=data.hook.pair?.filter(m=>!m.svg && (m.media||m.id)) || [];
    const small=visual.length>0 ? box('nb-reference',...visual.slice(0,2).map(m=>T.media(m.media||m))) : null;
    if(small)idea.prepend(small);
    ending.classList.add('nb-use');
    return ending;
  }
  function guidance(p,t,header,prep,step) {
    $(header,'h1').remove();
    const guide=box('nb-words',header,prep);
    if(step?.crumb)guide.prepend(step.crumb.cloneNode(true));
    const dlg=el('dialog',{className:'nb-dialog nb-vocab no-print','aria-label':'Words and goals'},
      el('header',{role:'presentation'},el('h2',{text:t.id+'  '+t.title}),button('nb-square',()=>dlg.close(),icon('X'))),guide);
    $(dlg,'.nb-square').setAttribute('aria-label','Close');
    dlg.addEventListener('click',e=>{if(e.target===dlg && e.clientX<dlg.getBoundingClientRect().left)dlg.close()});
    document.body.append(dlg);
    return ()=>{if(!dlg.open){T.stopPlayers();dlg.showModal();dlg.scrollTop=0}};
  }
  N.lesson=({page,part,topic,data,sections,check,step})=>{
    identify('lesson');
    page.className='page wide-page nb-lesson';
    const [focus,practiceFrom]=lessonPlan[topic.slug]||['',Math.max(2,sections.length)];
    const info=guidance(part,topic,$(page,'.topic-header'),$(page,'.lesson-start'),step);
    const start=opening(data,topic,focus);
    // Each active screen has one page heading. Use a highlight only for a
    // term that the author actually introduces in this lesson.
    const terms=(data.vocab||[]).map(id=>window.TEXTBOOK_GLOSSARY.find(g=>g.id===id)?.term)
      .filter(Boolean).sort((a,b)=>b.length-a.length);
    for(const section of sections){
      for(const art of $$(section,'.fig>svg.illus,.fig-row>figure>svg.illus')){
        if(art.closest('.interactive,button,a'))continue;
        const tool=diagramControl(art);
        if(tool)art.after(tool);
      }
      const title=$(section,'.section-head h1');
      // The original chapter had an H2 above its activity cards. Give each
      // standalone screen the same heading sequence for screen readers.
      for(const h of $$(section,'.section-body h3')){
        if(!h.closest('.nle,.editor-exercise')&&!$(section,'.section-body h2'))h.setAttribute('aria-level','2');
      }
      if(!title||title.childElementCount)continue;
      const name=title.textContent.toLowerCase();
      const term=terms.find(label=>{
        const at=name.lastIndexOf(label.toLowerCase());
        return at>=0 && !/[a-z0-9]/i.test(name[at-1]||'') && !/[a-z0-9]/i.test(name[at+label.length]||'');
      });
      if(term)makePageTitle(title,term);
    }
    makePageTitle($(check,'h1'),'yourself');
    if(topic.slug==='exposure'){
      $(sections[0],'.section-head .intro')?.append(' ',el('span',{
        html:T.rich('Raising [[ISO]] can brighten the picture and add grain.')
      }));
    }
    const stages=[];
    const add=(n,node,name,id,controls)=>{
      const count=stages.filter(x=>x.n===n).length;
      const key=['','compare','example','practice','check','apply'][n];
      const route=id||key+(count?'-'+(count+1):'');
      const area=el('div',{className:'nb-screen','data-step':n,'data-route':route},node);
      // Include the editor shortcut above an assignment when opening its bookmark.
      if(!node.id&&!node.querySelector('[id="'+route+'"]'))area.id=route;
      stages.push({n,screen:area,node,name:name||stageLabel(node),id:route,controls});
    };
    add(1,start.node,start.first,'compare',start.controls);
    const third=topic.slug==='rule-of-thirds';
    const music=topic.slug==='plan-sound-and-music';
    const edit=topic.slug==='import-and-place-clips';
    if(third)add(2,thirds(data));
    if(music)add(2,soundStudy(data));
    sections.forEach((s,i)=>{
      const n=third||i+1>=practiceFrom?3:2;
      const authored=data.sections[i].id || ($(s,'.st-lesson-frame')?'studio-practice':undefined);
      if(edit && n===3 && !stages.some(x=>x.n===3)){
        const exercise=sequenceStarter();
        add(3,exercise.node,'Put three shots in order','practice',exercise.controls);
      }
      if(s.id==='example'&&!authored)s.removeAttribute('id');
      if(s.querySelector('.editor-exercise'))s.classList.add('nb-editor-work');
      if(s.querySelector('.w11-wrap,.camera-sim,iframe,.st-lesson-room,.sim-shell'))s.classList.add('nb-lab');
      add(n,s,null,authored);
    });
    add(4,check,'Check yourself');
    // The original framing and editing observations stay available in the
    // explanation step, after the opening question has been attempted.
    if(edit||third){
      const original=el('details',{className:'nb-observation'},
        el('summary',{text:third?'What makes it look like an interview?':'Why does the hall shot go first?'}),
        el('p',{html:T.rich(third?data.hook.reveal.replace('Shot 2','Shot B').replace('Shot 1','Shot A'):data.hook.reveal)}));
      const explanation=stages.find(x=>x.n===2);
      if(third)$(explanation.node,'.nb-study-copy').append(original);
      else $(explanation.node,'.section-body').append(original);
    }
    const destination=$(page,'.next-nav');
    const ref=$(destination,'a');
    ref.href=indexURL(part,topic);
    const nextStep=$(destination,'.button:last-child');
    if(nextStep)nextStep.classList.add('primary');
    add(5,useWork(data,topic,$(page,'.lesson-end')),'Use it','apply',[...destination.children]);
    destination.remove();

    const labels=[start.first,'See why','Try it','Check','Use it'];
    const groups=labels.map((_,i)=>stages.filter(x=>x.n===i+1));
    const last={};
    const go=id=>routeTo(id,()=>draw(false));
    const bar=pathBar(labels,part,topic,n=>go((last[n]||groups[n-1][0]).id));
    const parent=page.parentNode;
    page.before(bar.row);
    page.after(bar.small);
    const debug=$(page,'.debug-panel');
    // Keep the title, key words and objectives on paper as well as in the
    // lesson menu. A print-only copy does not open or close any dialogs.
    const printIntro=box('nb-print-intro print-only',el('h1',{text:topic.id+'  '+topic.title}),
      el('p',{text:'Part '+part.number+' · '+part.title}),$(document,'.nb-vocab .nb-words').cloneNode(true));
    $$(printIntro,'[id]').forEach(n=>n.removeAttribute('id'));
    $$(printIntro,'[aria-labelledby]').forEach(n=>n.removeAttribute('aria-labelledby'));
    $$(printIntro,'.guide-back,.eyebrow,.meta').forEach(n=>n.remove());
    page.replaceChildren(printIntro,...stages.map(x=>x.screen));
    if(debug)page.append(debug);
    const foot=el('footer',{className:'nb-foot no-print'});
    const identity=locationMenu(part,topic,info);
    const reference=button('nb-link nb-open-words',info,icon('BookOpen',18),'Words and goals');
    const back=button('nb-link nb-back',()=>{
      const i=stages.findIndex(x=>x.screen.classList.contains('nb-current'));
      if(i>0)go(stages[i-1].id);
    },icon('ChevronLeft',18),'Back');
    const showEditor=()=>go('practice-editor');
    const editorLink=button('nb-link nb-editor-link',showEditor,icon('Film',18),'Practice Editor');
    editorLink.hidden=true;
    page.append(foot);
    const changes=el('div',{className:'sr-only',role:'status','aria-live':'polite'});
    parent.append(changes);
    let active,editorItem;
    function footer(x) {
      const n=x.n, members=groups[n-1],nextItem=stages[stages.indexOf(x)+1];
      const tools=box('nb-foot-tools');
      if(step?.crumb)tools.append(step.crumb);
      if(n===2)tools.append(reference);
      if(n===3&&x!==editorItem)tools.append(editorLink);
      const actions=box('nb-foot-actions');
      if(x.controls)actions.append(...x.controls);
      else if(n!==4) {
        actions.append(back);
        if(members.length>1)actions.append(selectableStage(members,x,go));
        const label=nextItem.n===n?(nextItem.node.classList.contains('nb-editor-work')?'Open editor':'Next'):
          n===2?'Try it yourself':'Check yourself';
        actions.append(primary(()=>go(nextItem.id),label));
      } else {
        actions.append(back, reference);
      }
      // Keep returning actions reachable from every exercise and project route.
      foot.replaceChildren(identity,tools,actions);
    }
    function find(id) {
      if(id==='practice-editor')return editorItem || stages.find(x=>$(x.screen,'.editor-exercise')) || groups[2][0];
      const direct=stages.find(x=>x.id===id);
      if(direct)return direct;
      if(['example','practice','check','apply','compare'].includes(id))return groups[['compare','example','practice','check','apply'].indexOf(id)][0];
      const node=id&&document.getElementById(id);
      if(node)return stages.find(x=>x.screen.contains(node));
    }
    function draw(initial=false){
      const key=location.hash.slice(1);
      if(key==='main' && active){focusAtTop(page);return}
      const words=key==='words-to-know';
      const item=(words?groups[1][0]:find(key))||stages[0];
      active=item;
      last[item.n]=item;
      if(key==='main')page.focus({preventScroll:true});
      bar.setStep(item.n);
      page.dataset.step=item.n;
      footer(item);
      showScreen(item,stages,!initial);
      if(!initial)changes.textContent=`Step ${item.n} of 5. ${labels[item.n-1]}. ${item.name}`;
      if(words)info();
      if(key==='practice-editor' && editorItem)requestAnimationFrame(()=>$(page,'.lesson-editor-practice')?.scrollIntoView({block:'start'}));
    }
    N.attachEditor=(card,inline)=>{
      editorItem=(inline&&stages.find(x=>x.node.contains(inline)))||groups[2].at(-1);
      editorItem.screen.prepend(card);
      editorLink.hidden=false;
      if(location.hash==='#practice-editor')draw(true);
      else if(active?.n===3)footer(active);
    };
    window.addEventListener('hashchange',()=>draw(false));
    page.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]');
      if(a?.hash && find(a.hash.slice(1))) {
        e.preventDefault();go(a.hash.slice(1));
      }
    });
    document.querySelector('.skip-main').addEventListener('click',e=>{e.preventDefault();focusAtTop(page)});
    draw(true);
  };
  N.placeEditor=(page,type,card,inline)=>{
    if(type==='topics')N.attachEditor(card,inline);
    else if(type==='projects'&&N.attachProjectEditor)N.attachProjectEditor(card,inline);
    else if(inline)inline.before(card);
    else if(type==='parts')$(page,'.part-tools').after(card);
    else page.append(card);
    if(type!=='topics'&&location.hash==='#practice-editor')requestAnimationFrame(()=>card.scrollIntoView({block:'start'}));
  };

  const partArt=['storage-1','lunch-1',{id:'interview-a',crop:[877,427,914],alt:'Subject looking into the open side of the frame.'},
    'p4-dir-side','storage-4','still-hall-mid','board-3','p7-note-insert','clap-2','music-3','mural-4','reel-4'];
  function chapterHead(p,here) {
    const items=[
      ['Overview',T.partURL(p)],['Project',otherPage(p,'project')],['Review',otherPage(p,'review')],
      ['Notes',notesURL(p)],['Test',T.testURL(p)]
    ];
    const path=el('nav',{className:'nb-path','aria-label':'Part '+p.number},items.map(([title,url])=>{
      const a=link(url,'nb-step',title);
      current(a,title===here);return a;
    }));
    const bar=el('header',{role:'presentation',className:'nb-pathbar nb-partbar no-print'},link(indexURL(p),'nb-link',icon('BookOpen'),txt('Part '+p.number)),path,box('nb-edge',T.helpButton()));
    return bar;
  }
  function makePageTitle(node,last) {
    if(!node || !last)return;
    const value=node.textContent, at=value.toLowerCase().lastIndexOf(last.toLowerCase());
    if(at>=0)node.replaceChildren(value.slice(0,at),mark(value.slice(at,at+last.length)),value.slice(at+last.length));
  }
  function chapterTitle(p){
    const title=el('h1',{text:p.title});
    makePageTitle(title,p.title.split(' ').at(-1));return title;
  }
  N.overview=(page,p)=>{
    identify('part');
    page.before(chapterHead(p,'Overview'));
    page.classList.add('nb-overview');
    const first=p.topics.find(t=>t.built);
    const story=$(page,'.part-story');
    const words=$(page,'.part-words');
    const more=$(page,'.part-tools');
    const original=$(page,'.topic-header');
    const lead=box('nb-part-lead',txt('Part '+p.number,'nb-number'),chapterTitle(p),$(original,'.part-intro'),
      next(T.topicURL(first),'Start with '+first.id),box('nb-part-art',T.media(partArt[p.number-1])));
    const list=box('nb-part-schedule',el('h2',{text:'Topics'}),lessonLinks(p),partLinks(p,false));
    const tools=el('section',{className:'nb-part-extra'},story,
      words?el('details',{className:'nb-vocabulary'},el('summary',{text:'Words in this part'}),$(words,'dl')):null);
    more.className='part-tools nb-resources';
    more.replaceChildren(...tools.children);
    page.replaceChildren(box('nb-part-grid',lead,list),more);
  };
  N.review=(page,p)=>{
    identify('review');
    page.before(chapterHead(p,'Review'));
    page.classList.add('nb-review');
    const head=$(page,'.topic-header');
    $(head,'.eyebrow').textContent='Part '+p.number+' · '+p.title;
    $(head,'h1').replaceChildren(mark('Review'),' before the test');
    const nav=$(page,'.next-nav');
    const main=nav.lastElementChild;
    main.classList.add('primary');
    nav.insertBefore(glossaryLink(),main);
  };
  function countRegion(container,label) {
    const count=el('span',{className:'nb-count-label',role:'status'});
    const update=()=>{count.textContent=container.childElementCount+' '+label};
    update();new MutationObserver(update).observe(container,{childList:true});
    return count;
  }
  N.glossary=(page,input,list)=>{
    identify('glossary');
    page.className='nb-glossary';
    input.placeholder='Search terms and definitions';
    const clear=button('nb-square',()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus()},icon('X',18));
    clear.setAttribute('aria-label','Clear search');clear.hidden=true;
    const empty=el('p',{className:'nb-empty',text:'No matching terms. Try a shorter word.',hidden:true});
    input.addEventListener('input',()=>{clear.hidden=!input.value;empty.hidden=list.childElementCount>0});
    page.replaceChildren(box('nb-glossary-title',el('h1',{},mark('Glossary')),box('nb-filter',icon('Search',22),input,clear),
      countRegion(list,'terms')),empty,list);
  };
  function printTools(wrapper,p,heading,partsOfBar,extra) {
    const back=link(T.partURL(p),'nb-link',icon('ChevronLeft',19),'Part '+p.number);
    const print=$(wrapper,'button.primary');
    if(print){
      print.replaceChildren(icon('Printer',18),'Print');
      print.setAttribute('aria-label','Print '+heading.toLowerCase());
    }
    wrapper.className='test-tools nb-paper-tools no-print';
    wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label','Page and print controls');
    wrapper.replaceChildren(back,el('strong',{text:heading}),box('nb-print-actions',...partsOfBar,print),extra||'');
  }
  N.notes=(app,topics,wholePart)=>{
    identify('notes');
    if(!topics.length){
      document.title='Guided notes · Video Production';
      const main=$(app,'main');
      app.replaceChildren(main);
      main.className='nb-notes-index';
      main.append(el('h1',{},'Guided ',mark('notes')),el('p',{text:'Open a part to print one page per lesson.'}),
        ...parts.map(p=>link(notesURL(p),'nb-lesson-link',txt(digits(p.number),'nb-number'),p.title,icon('ArrowRight'))));
      return;
    }
    const t=topics[0],p=T.findTopic(t.slug).part;
    const tools=$(app,'.test-tools');
    const back=wholePart?link(otherPage(p,'review'),'nb-link',icon('BookOpen',18),'Review'):
      link(T.topicURL(t),'nb-link',icon('BookOpen',18),'Back to '+t.id);
    const print=$(tools,'button.primary');
    printTools(tools,p,'Guided notes',[back]);
    print.disabled=true;
    const status=el('span',{className:'sr-only',role:'status',text:'Preparing notes…'});
    tools.append(status);
    const observer=new MutationObserver(()=>{
      if($$(app,'.notes-sheet').length===topics.length){
        print.disabled=false;
        status.textContent='Ready to print. One page per topic on US Letter.';
        observer.disconnect();
      }
    });
    observer.observe($(app,'#notes'),{childList:true});
  };
  N.test=(app,page,p,version)=>{
    identify('test');
    const tools=$(app,'.test-tools');
    const forms=$$(tools,'a').slice(1);
    forms.forEach(a=>{current(a,a.textContent==='Version '+version);a.className='nb-form'});
    const tabs=el('nav',{className:'nb-forms','aria-label':'Test version'},forms);
    const hint=$(tools,'.muted');
    printTools(tools,p,'Part test',[tabs]);
    if(hint){hint.className='nb-print-hint no-print';hint.removeAttribute('style');page.prepend(hint)}
    const title=$(page,'.test-head h1');
    makePageTitle(title,p.title.split(' ').at(-1));
  };

  // Project navigation operates on the existing printable sections. These
  // anchors never unmount a student's work or change the printed handout.
  N.project=(app,page,p,data)=>{
    identify('project');
    const tools=$(app,'.test-tools'), header=$(page,'.test-head');
    const extra=$(tools,'.project-download');
    const example=$(page,'.project-example');
    const exercise=$(app,'#project-editor,#project-files');
    const choices=$$(page,':scope > .test-section');
    const checklist=choices.at(-3),rubric=choices.at(-2),reflect=choices.at(-1);
    const name=header.querySelector('h1');
    const print=$(tools,'button.primary');
    print.replaceChildren(icon('Printer',18),'Print');
    print.title='Print all project pages';
    const part=link(T.partURL(p),'nb-link',icon('ChevronLeft',16),'Part '+p.number);
    const sections=[['Brief','brief',header],['Plan','plan',choices[2]],
      ...(exercise?[['Practice',exercise.id,exercise]]:[]),['Check','project-check',checklist],['Rubric','rubric',rubric],['Reflect','reflect',reflect]];
    const path=el('nav',{className:'nb-path','aria-label':'Project sections'});
    path.style.setProperty('--steps',sections.length);
    const links=sections.map(([title,id,node])=>{
      node.id=id;
      const a=link('#'+id,'nb-step',title);path.append(a);return a;
    });
    tools.className='nb-pathbar nb-project-bar no-print';
    tools.setAttribute('role','group');tools.setAttribute('aria-label','Chapter project controls');
    tools.replaceChildren(part,path,box('nb-edge',T.helpButton(),print));
    const skip=link('#brief','skip-main no-print','Skip to project');
    tools.before(skip);
    page.id='main';
    if(extra)choices[0].append(extra);
    if(exercise){
      const nextLink=link('#'+exercise.id,'nb-link no-print',icon('ArrowRight'),data.desktop?'Open the practice drives':'Open the exercise');
      choices[1].append(nextLink);
      checklist.before(exercise);
    }
    for(const table of $$(page,'table.plan-table')){
      const scroll=box('nb-table-scroll');
      const name=table.closest('section')?.querySelector('h2')?.textContent || 'Project table';
      scroll.setAttribute('role','region');scroll.setAttribute('aria-label',table.previousElementSibling?.textContent?.trim()||name);
      table.before(scroll);scroll.append(table);
      const size=()=>{scroll.tabIndex=scroll.scrollWidth>scroll.clientWidth ? 0 : -1};
      new ResizeObserver(size).observe(scroll);
    }
    const suffix=name.textContent.trim().split(' ').at(-1);
    if(suffix.length<20)makePageTitle(name,suffix);
    const lead=box('nb-project-brief',box('nb-project-copy',choices[0],choices[1]));
    header.after(lead);
    const exampleMedia=box('nb-project-art no-print',T.media(partArt[p.number-1]),example);
    lead.append(exampleMedia);
    for(const c of [choices[1],checklist]){
      $$(c,'.check-list li').forEach(li=>{
        const original=li.firstElementChild;
        const tick=el('input',{type:'checkbox','aria-label':li.textContent.trim()});
        original.append(tick);
        const label=el('label',{className:'nb-task-check'},Array.from(li.childNodes));
        li.append(label);
      });
    }
    page.after(el('footer',{className:'nb-project-end no-print'},link(T.partURL(p),'nb-link','Back to Part '+p.number),next(otherPage(p,'review'),'Review this part')));
    function highlight(){
      const y=tools.getBoundingClientRect().bottom+100;
      let i=sections.findLastIndex(([,id,node])=>node.getBoundingClientRect().top<=y);
      if(scrollY+innerHeight>=document.documentElement.scrollHeight-2){
        const target=links.findIndex(a=>a.hash===location.hash);
        i=target>=0 && sections[target][2].getBoundingClientRect().top>=tools.getBoundingClientRect().bottom-5 ? target : links.length-1;
      }
      links.forEach((l,k)=>current(l,k===Math.max(i,0),'location'));
    }
    let pending=false;
    addEventListener('scroll',()=>{
      if(!pending){pending=true;requestAnimationFrame(()=>{highlight();pending=false})}
    },{passive:true});
    addEventListener('resize',highlight);
    addEventListener('hashchange',()=>requestAnimationFrame(highlight));
    N.attachProjectEditor=(card,inline)=>{
      if(inline)inline.before(card);else lead.after(card);
      highlight();
    };
    if(exercise&&location.hash==='#'+exercise.id)requestAnimationFrame(()=>exercise.scrollIntoView({block:'start'}));
    highlight();
  };

})();
