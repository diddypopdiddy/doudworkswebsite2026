(function(root, factory) {
  if(typeof module==='object' && module.exports) module.exports=factory(require('./course.js'));
  else root.PracticePath=factory(root.PracticeCourse);
})(typeof globalThis!=='undefined'?globalThis:this, function(C) {
  'use strict';
  const {lessons,words,signs}=C;
  const valid = id => Number.isInteger(id) && id>=0 && id<lessons.length;
  const fresh=()=>({version:2,minutes:10,cursor:0,finished:[],started:false,round:null,review:[],turns:0,visual:0});
  const unique=a=>[...new Set(a)];
  function shuffle(input,rng=Math.random) {
    const list=[...input];
    for(let j=list.length-1;j>0;j--) {
      const i=Math.floor(rng()*(j+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function queue(id,rng=Math.random) {
    const l=lessons[id];
    return l.kind==='sound' ? shuffle([0,1,0,1],rng) : l.items.map((_,i)=>i);
  }
  function start(b,id=b.cursor,rng=Math.random) {
    if(!valid(id)) throw Error('Choose a lesson on the path.');
    if(b.round && b.cursor===id) return b;
    return {...b,started:true,cursor:id,round:{todo:queue(id,rng),introduced:false,pass:0,
      // A first try matters more than getting to the end with the model visible.
      retry:[],assisted:false}};
  }
  function current(b) {
    const lesson=lessons[b.cursor], index=b.round?.todo[0]??0;
    const target=lesson.items[index];
    return {lesson,index,target,model:lesson.kind==='word'?words[target]:signs[target]};
  }
  function next(b,kind,after=b.cursor) {
    // Prefer the next unfinished lesson. Wrap if someone chose a later start.
    const order=lessons.slice(after).concat(lessons.slice(0,after));
    const eligible=order.filter(l=>!kind||l.kind===kind);
    return (eligible.find(l=>!b.finished.includes(l.id))||eligible[0]).id;
  }
  function help(b) {return {...b,round:{...b.round,assisted:true}};}
  function introduced(b) {return {...b,round:{...b.round,introduced:true}};}
  function record(b,visual=false) {
    const {lesson,index}=current(b), r=b.round;
    const todo=r.todo.slice(1);
    const retry=r.assisted?unique([...r.retry,index]):r.retry;
    const tag=b.cursor+'-'+index;
    let review=b.review.filter(entry=>entry!==tag);
    if(r.assisted) review=[tag,...review].slice(0,10);
    const updated={...b,review,visual:Math.min(99999,b.visual+Number(visual)),turns:Math.min(99999,b.turns+1)};
    if(todo.length) return {book:{...updated,round:{...r,todo,retry,assisted:false}},event:'turn'};
    if(retry.length) {
      // Bring only difficult items back. One guided revisit, then a low-pressure break.
      const pass=r.pass+1;
      return {book:{...updated,round:{todo:retry,retry:[],assisted:false,pass:Math.min(2,pass),introduced:false}},
        event:pass>1?'rest':'retry'};
    }
    const finished=unique([...b.finished,lesson.id]);
    const book={...updated,finished,round:null};
    book.cursor=next(book,null,b.cursor+1);
    return {book,event:finished.length===lessons.length?'end':'step'};
  }
  function required(id) {
    const lesson=lessons[id];
    return unique(lesson.items.flatMap(w=>lesson.kind==='sound'?signs[w].keys:
      ['word-'+w,...words[w].parts.map(p=>p.key)]));
  }
  function label(id) {
    const l=lessons[id];
    if(l.kind==='sound' && signs[l.items[0]].name===signs[l.items[1]].name)
      return signs[l.items[0]].name+' in '+l.items.map(k=>signs[k].example).join(' and ');
    return l.title.replaceAll('_','…');
  }
  function bank(word,id) {
    const keys=unique([...word]);
    const pool=id<=3?'smat':id<=6?'smatpn':id<=9?'smatpni':'aeioutsnrlpcmbdfghjkvwxyzq';
    for(const letter of pool) if(!keys.includes(letter)&&keys.length<Math.max(4,Math.min(9,unique([...word]).length+2))) keys.push(letter);
    return keys.sort();
  }
  function clock(now=()=>Date.now()) {
    let previous=null,total=0;
    return {
      reset(){total=0;previous=now();},
      touch(){const t=now(); if(previous!==null)total+=Math.min(60000,Math.max(0,t-previous));previous=t;return total;},
      hide(){this.touch();previous=null;},
      due(minutes){return total>=minutes*60000;}
    };
  }
  return {fresh,start,record,current,next,help,introduced,clock,label,bank,shuffle};
});
