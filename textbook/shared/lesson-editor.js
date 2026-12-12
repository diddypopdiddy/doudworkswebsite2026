/* One workspace per page. A lesson keeps its actual timeline and rubric.
   Pages without an assigned edit mount the sample only when requested. */
(() => {
  'use strict';
  const T = window.Textbook, { el } = T;
  let pending, session;
  const small = () => matchMedia('(max-width: 600px) and (pointer: coarse) and (any-hover: none)').matches;
  function addPractice(page, type, practice) {
    const inline = page.querySelector('.editor-exercise');
    const row = el('div',{className:'lesson-editor-actions'});
    const message = el('span',{role:'status',hidden:true});
    const card = el('section',{id:'practice-editor',className:'lesson-editor-practice no-print','aria-label':'Practice Editor'},
      el('div',{},el('strong',{},'Practice Editor'),el('p',{},practice.prompt)),row,message);
    function launch(id, mode, label) {
      if (!id) return;
      const b = el('button',{type:'button','data-launch':id},el('span',{},mode),label);
      row.append(b);
      b.addEventListener('click',async () => {
        if (small()) { message.hidden=false;message.textContent='Open this activity on a computer to use the editor.';return; }
        if (session) { session.launch(id,b);return; }
        pending = {id,b};
        message.hidden=false;message.textContent='Opening the editor…';
        try {
          await T.editorAssets();
          if (!inline && !session && !card.dataset.started) {
            card.dataset.started='true';
            const block=T.blocks['editor-exercise']({
              freePractice:true, lessonWorkspace:true, level:3, media:PracticeLab.practiceMedia,
              timeline:{video:1,audio:1},project:'editing-tools/the-note',download:'Practice timeline.json'
            });
            block.el.hidden=true;
            card.after(block.el);
          }
        } catch {
          message.textContent='The editor could not load. Open the complete textbook folder and reload this page.';
        }
      });
    }
    launch('explore','Explore',inline?'Open this edit':'Open sample cut');
    launch(practice.tutorial,'Tutorial',window.editTutorials.items.find(i=>i.id===practice.tutorial)?.name);
    launch(practice.problem,'Troubleshoot',window.editProblems.items.find(i=>i.id===practice.problem)?.name);
    if (inline) inline.before(card);
    else if (type==='parts') page.querySelector('.part-tools').after(card);
    else if (type==='projects') page.querySelector('.test-section').after(card);
    else page.querySelector('#check').before(card);
    const links=page.querySelector('.lesson-jumps');
    if (links) links.querySelector('a[href="#check"]').before(el('a',{href:'#practice-editor',text:'Practice Editor'}));
    if (location.hash==='#practice-editor') card.scrollIntoView();
  }
  function mount(editor,work,block) {
    const app=document.getElementById('app'), inline=!!block.task;
    const board=el('div',{className:'practice-cut pe-lesson editor-work'});
    const anchor=el('div',{className:'pe-lesson-slot'});
    const keyboard=work.querySelector('.editor-keyboard');
    editor.root.before(anchor);
    anchor.append(board);
    board.append(work.querySelector('.practice-bar'),editor.root,keyboard);
    const title=inline ? (T.page?.topic?.id || 'Project') : 'The Note';
    const toggle=el('button',{type:'button',className:'pe-lesson-toggle'});
    let origin, scroll, editorUI;
    const expanded=()=>board.classList.contains('pe-expanded');
    function resize() {
      if (!board.getClientRects().length) return;
      editor.source.layout(); editor._layoutViewer(); editor.renderTimeline();
    }
    function expand(from) {
      if (expanded()) return;
      T.stopPlayers();
      origin=from || document.activeElement;
      scroll=window.scrollY;
      if (inline) anchor.style.height=board.offsetHeight+'px';
      document.body.append(board);
      board.classList.add('pe-expanded');
      board.setAttribute('role','dialog');board.setAttribute('aria-modal','true');
      board.setAttribute('aria-label','Practice Editor');
      app.inert=true;
      document.documentElement.classList.add('lesson-editor-open');
      toggle.textContent='‹ Back to '+(T.page?.topic?.id || (window.TEXTBOOK_PROJECT?'project':'part'));
      resize();
    }
    function close() {
      if (!expanded()) return;
      editorUI.leave();
      board.classList.remove('pe-expanded');
      board.removeAttribute('role');board.removeAttribute('aria-modal');board.removeAttribute('aria-label');
      app.inert=false;
      document.documentElement.classList.remove('lesson-editor-open');
      anchor.append(board);
      anchor.style.removeProperty('height');
      toggle.textContent='Expand editor';
      resize();
      window.scrollTo({top:scroll,behavior:'instant'});
      if (origin?.isConnected && origin.getClientRects().length) origin.focus({preventScroll:true});
    }
    toggle.textContent='Expand editor';
    toggle.onclick=()=>{if(expanded())close();else{expand(toggle);editor.root.focus({preventScroll:true});}};
    editorUI=PracticeLab.start(editor,board,{title,inline,expand,expanded,close,toggle,keyboardHome:anchor});
    // Load a sample as an ordinary edit so File > New Timeline still starts blank.
    if (!inline) editorUI.open('sample');
    if (inline) {
      anchor.after(keyboard);
      keyboard.hidden=false;
      if (block.project==='editing-tools/the-note') {
        anchor.before(el('p',{className:'caption'},'Download your timeline before leaving. Use File > Open timeline to continue your edit here or in the Practice Editor.'));
      }
    }
    session={
      launch(id,from) {
        expand(from);
        editorUI.open(id);
      }
    };
    const message=document.querySelector('.lesson-editor-practice [role=status]');
    if (message) message.hidden=true;
    if (pending) {const {id,b}=pending;pending=null;session.launch(id,b);}
  }
  T.lessonEditor={ mount, addPractice };
})();
