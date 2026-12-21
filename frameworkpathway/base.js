'use strict';
const qs=(s,d=document)=>d.querySelector(s), qa=(s,d=document)=>[...d.querySelectorAll(s)];
const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const plain=t=>t.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&nbsp;',' ');
const pad=n=>String(n).padStart(2,'0');
const drawings={
 home:'<path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/>',
 grid:'<path d="M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v5H3zM14 15h7v5h-7z"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6"/>',
 book:'<path d="M12 6Q6 3 2 4v14q5-1 10 2 5-3 10-2V4q-4-1-10 2v14"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>', more:'<g fill="currentColor"><circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/></g>',
 full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
 small:'<path d="M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6"/>',
 right:'<path d="M3 12h17M13 5l7 7-7 7"/>',left:'<path d="M21 12H4m7 7-7-7 7-7"/>',
 up:'<path d="m5 13 7-7 7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',forward:'<path d="m9 6 6 6-6 6"/>',
 yes:'<path d="m4 12 5 5 11-11"/>', edit:'<path d="M4 16 17 3l4 4-13 13H4Zm10-10 4 4"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 focus:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="4"/>',
 chat:'<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-6 4V5a1 1 0 0 1 1-1ZM7 9h10M7 13h6"/>',
 folder:'<path d="M2 6a1 1 0 0 1 1-1h6l2 2h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM2 10h20"/>',
 retry:'<path d="M3 5v6h6M3 11a9 9 0 1 1 1 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.1"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 link:'<path d="m8 16 8-8m-5-2 2-2a5 5 0 1 1 7 7l-2 2m-5 5-2 2a5 5 0 1 1-7-7l2-2"/>',
 speaker:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
 play:'<path d="m6 4 13 8-13 8z"/>',flag:'<path d="M5 21V4q3-2 7 0t7 0v10q-3 2-7 0t-7 0"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 stamp:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7"/>',
 eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 scale:'<path d="M3 6h18M12 3v17M7 20h10M5 6l-3 8q3 3 6 0ZM19 6l-3 8q3 3 6 0Z"/>',
 spark:'<path d="m12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
 dots:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><circle cx="5" cy="19" r="2"/><path d="M7 5h10M7 19h10M5 7v10M19 7v10"/>',
 pen:'<path d="m4 20 4-12 9-3 2 2-3 9-12 4zm0 0 7-7M16 4l4 4"/><circle cx="12" cy="12" r="1.4"/>'
};
const ico=(key,size=20)=>'<svg class="ico" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+drawings[key]+'</svg>';
const chapters=[],lessons=[],dict={},refs={},extras={};
let current=0,st={},states={},acts={},actionKey=0;
function chapter(name,aim,topics){
 chapters.push({name,aim,topics,start:lessons.length,number:chapters.length+1,pages:[]});
}
function lesson(id,title,lead,source,draw,opt={}){
 const c=chapters.at(-1);
 const l={id,title,lead,source,draw,c,n:lessons.length,pos:c.pages.length+1,...opt};
 lessons.push(l);c.pages.push(l);
}
function act(label,fn,cls='',attr='',key=''){
 const id=key||'u'+(++actionKey);
 acts[id]=fn;return '<button type="button" class="'+cls+'" data-act="'+id+'" '+attr+'>'+label+'</button>';
}
function select(key,val){st[key]=val}
function pick(labels,key='i',cur=st[key]??0,cls='',group='Compare options',onset=null){
 return '<div class="switch '+cls+'" role="group" aria-label="'+esc(group)+'">'+labels.map((x,i)=>act(x,()=>{if(onset)onset(i);else select(key,i)},cur===i?'on':'','aria-pressed="'+(cur===i)+'"',key+'-'+i)).join('')+'</div>';
}
function note(title,body,tone=''){
 return '<div class="note '+tone+'">'+(title?'<b>'+title+'</b> ':'')+body+'</div>';
}
function kicker(t){return '<div class="cap">'+t+'</div>'}
function block(html,cls=''){return '<section class="board '+cls+'">'+html+'</section>'}
function h2(t){return '<h2>'+t+'</h2>'}
function detail(label,html,cls=''){return '<details class="detail '+cls+'"><summary>'+label+ico('down',18)+'</summary><div>'+html+'</div></details>'}
function nextLink(id,txt){return '<a class="textlink" href="#'+id+'">'+txt+ico('right',17)+'</a>'}
function peek(which,label){return '<button class="textlink" data-panel="'+which+'">'+label+ico('forward',16)+'</button>'}
function rows(pairs,cls=''){return '<dl class="lines '+cls+'">'+pairs.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>'}
function steps(items,cls=''){return '<ol class="steps '+cls+'">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ol>'}
function trail(pairs,key='i',cls=''){
 const i=st[key]??0;
 return '<div class="trail '+cls+'">'+pairs.map(([name,body,caption],n)=>'<div class="stop '+(n===i?'active':'')+'">'+act('<span class="ordinal">'+pad(n+1)+'</span><span>'+name+'</span>'+ico(n===i?'minus':'plus',17),()=>select(key,n===i?-1:n),'','aria-expanded="'+(n===i)+'"',key+'-p'+n)+(n===i?'<div class="stopbody">'+body+(caption?'<p class="ital">'+caption+'</p>':'')+'</div>':'')+'</div>').join('')+'</div>';
}
function quote(t,label=''){return '<blockquote>'+(label?kicker(label):'')+'“'+t+'”</blockquote>'}
function resetButton(label='Reset example'){return act(ico('retry',16)+label,()=>{for(let key of Object.keys(st))delete st[key]},'quiet','','reset')}
function diagram(view,title,body,cls=''){return '<svg class="drawing '+cls+'" role="img" aria-label="'+esc(title)+'" viewBox="0 0 '+view+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'}
function lbl(x,y,t,size=17,color='currentColor',anchor='middle',weight=650){return '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'">'+esc(t)+'</text>'}


drawings.lock='<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>';
drawings.check='<path d="M20 12a9 9 0 1 1-6-8.5M8.5 11l3.5 4L22 4"/>';
