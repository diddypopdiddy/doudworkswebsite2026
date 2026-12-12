(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(false);
  else root.PracticeCourse = factory(root.PracticeStarter === true);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (starter) {
  'use strict';
  // This is an authored US-English practice sequence. Only listed words can be used.
  // A dotted spelling gives the letter groups explicitly. Untagged entries are
  // individually selected one-letter mappings. No spelling rules are run on user input.
  const patterns = {
    c:['k'], ck:['k'], qu:['k','w'], x:['k','s'], sh:['sh'], ch:['ch'], th:['th'],
    ng:['ng'], ee:['ee'], ea:['ee'], ai:['ay'], ay:['ay'], oa:['oa'], igh:['igh'],
    oo:['oo'], ow:['ow'], ou:['ow'], oi:['oi'], oy:['oi'], ar:['ar'], or:['or'], er:['er'],
    ss:['s'], ll:['l'], ff:['f'], zz:['z'], ir:['er'], ur:['er']
  };
  const soundFiles='s m a t p n i ee ay e u o oo book oa igh ow oi b d k g f v th the z sh h ch j ng l r w y er ar or'.split(' ');
  const units=[], lessons=[], words={}, signs={};
  const split = s => s.split(/\s+/).filter(Boolean);
  const soundKeys = id => id.split('+').map(k=>'sound-'+k);
  function chapter(name) { units.push({name, start:lessons.length}); }
  function add(kind,title,items,tip) {
    const id=lessons.length;
    lessons.push({id,unit:units.length-1,kind,title,items,tip});
  }
  function sounds(entries, tip) {
    const ids=split(entries).map(entry=>{
      const [name,example,variant]=entry.split(':');
      const id=variant ? name+'-'+variant : name;
      const keys=variant ? soundKeys(variant) : (patterns[name]||[name]).map(k=>'sound-'+k);
      signs[id]={name,example,keys};
      return id;
    });
    add('sound',ids.map(id=>signs[id].name).join(' and '),ids,tip);
  }
  function authored(form, style) {
    if(style==='remember') return {word:form,parts:[],memory:true};
    const letters=form.includes('.') ? form.split('.') : [...form];
    const word=letters.join(''), parts=[];
    let offset=0;
    for (const group of letters) {
      const start=offset;
      offset+=group.length;
      if(style==='silent' && start===word.length-1) continue;
      const indices=Array.from({length:group.length},(_,j)=>start+j);
      let keys=patterns[group]||[group];
      if(style==='silent' && 'aio'.includes(group) && group.length===1) {
        keys=[{a:'ay',i:'igh',o:'oa'}[group]];
        indices.push(word.length-1);
      }
      if(style==='voiced' && group==='th') keys=['the'];
      if(style==='shortoo' && group==='oo') keys=['book'];
      if(style==='school' && group==='ch') keys=['k'];
      if(style==='friend' && group==='ie') keys=['e'];
      keys.forEach((key,j)=>{
        if(!soundFiles.includes(key)) throw Error('Unknown sound in '+word+': '+key);
        const at=keys.length===group.length && keys.length>1 ? [start+j] : indices;
        parts.push({key:'sound-'+key,at});
      });
    }
    return {word,parts,memory:false};
  }
  function spell(title,list,tip,style) {
    const ids=split(list).map(form=>{
      const model=authored(form,style);
      if(words[model.word]) throw Error('Duplicate target '+model.word);
      words[model.word]=model;
      return model.word;
    });
    for(let i=0;i<ids.length;i+=4) add('word',title+(ids.length>4?' · '+(1+i/4):''),ids.slice(i,i+4),tip);
  }

  chapter('First sounds');
  sounds('s:sat m:man','Let air hiss for s. Close your lips and hum for m.');
  sounds('a:sat t:tap','Listen for short a in sat. Tap your tongue for t.');
  spell('Two sounds','am at','Tap once for each sound. Then put the letters in order.');
  spell('Add a first sound','sat','Start with at. Put s in front to make sat.');
  chapter('Short a');
  sounds('p:pan n:nap','Feel your lips open for p. Your tongue stays up for n.');
  spell('Change the first sound','map tap pan man','Listen for what changes at the start.');
  spell('Change the last sound','pat','Compare pan and pat. Listen to the last sound.');
  chapter('Short i');
  sounds('i:sit a:sat','Listen to the middle of sit and sat.');
  spell('Short i','in sit pin tip pit','Keep the middle sound short. Listen for the ending.');
  chapter('More beginning sounds');
  sounds('d:dog b:bat','Notice your tongue for d and your lips for b.');
  spell('Start with b or d','bat bad bin bit dip did bid dab','Keep the vowel short.');
  sounds('c:cat g:gap','Here c makes the first sound in cat. Use hard g as in gap.');
  spell('Hard c and g','cat cap can cab gap gas dig pig','Try the first sound, then listen for the rest.');
  chapter('Short o');
  sounds('o:pot i:pit','Listen to pot and pit. Change just the middle.');
  spell('Short o','pot top pop dot dog got mop nod','Listen for the vowel in the middle.');
  sounds('h:hat f:fan','Breathe out for h. Touch your lower lip with your top teeth for f.');
  spell('First and last sounds','hat hot hop hit fan fit fin fog','Listen closely to the first sound.');
  chapter('Short e');
  sounds('e:pen i:pin','Compare the middle of pen and pin.');
  spell('Short e','bed pen pet ten men get net hen','Find the vowel before you spell.');
  sounds('l:lip r:red','Listen for the beginning of lip and red.');
  spell('Add l and r','lip log lap let rat red rip ran','Change the first letter. Keep the other sounds in order.');
  chapter('Short u');
  sounds('u:sun o:hot','Use the vowel in sun. Compare it with the vowel in hot.');
  spell('Short u','sun run cup bus mud tub bug gum','Listen for the vowel in sun.');
  sounds('j:jam v:van','Notice the first sound in jam and van.');
  spell('Add j and v','jam jet job jug van vet vat vim','Build from left to right.');
  chapter('Finish the alphabet');
  sounds('k:kid w:wet','K can make the same sound as c in cat. Listen for w in wet.');
  spell('K and w','kid kit kin keg wet win web wig','Say each sound quietly if it helps.');
  sounds('y:yes z:zip','Use the first sound of yes. Buzz for z.');
  spell('Y and z','yes yet yam zip zap zig zag','Listen for the first sound.');
  sounds('x:box qu:quit','These each play two sounds. In quit, q is followed by u.');
  spell('One letter, two sounds','box fox six mix fix wax','The x at the end stands for two sounds.');
  spell('Q beside u','qu.i.t qu.i.z','Use q and u together for the first two sounds.');
  chapter('Beginning blends');
  spell('Two sounds at the start','stop spin spot stem step skip skin snug','Keep both sounds. Listen for the one after s.');
  spell('Blends with l','clap clip club clam flag flat flip plan','Keep the l after the first sound.');
  spell('Blends with r','drip drop drum trip trap grab grin frog','Keep the r after the first sound.');
  chapter('Ending blends');
  spell('Two sounds at the end','lamp camp hand sand tent nest sent bent','Listen past the vowel to the last two sounds.');
  spell('Keep the last sound','fast last desk best list mist lift soft','Tap through the end of the word.');
  chapter('Two letters, one sound');
  sounds('sh:ship ch:chip','Each pair makes one sound. Compare ship and chip.');
  spell('Sh or ch','sh.i.p ch.i.p sh.o.p ch.o.p sh.u.t ch.i.n f.i.sh r.i.ch','Two letters can share a sound.');
  sounds('th:thin th:this:the','The letters stay the same. Feel the buzz in this.');
  spell('Quiet th','th.i.n th.u.d p.a.th m.a.th','Keep the tip of your tongue near your teeth.');
  spell('Voiced th','th.i.s th.a.t th.e.m th.e.n','Listen for the buzz at the start.','voiced');
  sounds('ng:ring ck:back','These pairs often come at the end of a short word.');
  spell('End with ng','r.i.ng s.i.ng k.i.ng w.i.ng s.o.ng l.o.ng h.u.ng s.u.ng','Listen for one humming sound at the end.');
  spell('End with ck','b.a.ck d.u.ck k.i.ck s.o.ck l.o.ck p.a.ck n.e.ck d.e.ck','Write c and k together after the short vowel.');
  spell('Double letters','b.e.ll h.i.ll k.i.ss m.i.ss p.u.ff b.u.zz f.i.ll w.e.ll','One sound can use two of the same letter.');
  chapter('A quiet final e');
  sounds('a_e:cake:ay i_e:bike:igh','The last e is quiet. It changes the earlier vowel.');
  spell('Long a','cake make late name gate tape game same','The a and final e work together.','silent');
  spell('Long i','bike ride time kite pine line five side','The i and final e work together.','silent');
  sounds('o_e:home:oa o:hop','Compare hop and hope. Listen for the change.');
  spell('Long o','home note hope rope bone cone code pole','The o and final e work together.','silent');
  chapter('Vowel teams');
  sounds('ee:feet ai:rain','Listen to the vowel teams in feet and rain.');
  spell('Long e','s.ee f.ee.t m.ee.t s.ee.d t.r.ee g.r.ee.n s.l.ee.p w.ee.k','Use ee for the long vowel.');
  spell('Long a in the middle','r.ai.n m.ai.l t.ai.l p.ai.n t.r.ai.n w.ai.t p.ai.n.t g.ai.n','Use ai inside these words.');
  sounds('oa:boat ay:day','Compare the vowel in boat with the vowel in day.');
  spell('O and a','b.oa.t c.oa.t g.oa.t r.oa.d s.oa.p t.oa.d','Use oa inside these words.');
  spell('A and y','d.ay p.l.ay s.ay w.ay s.t.ay r.ay','Use ay at the end.');
  sounds('oo:moon oo:book:book','The same two letters can make different sounds.');
  spell('Oo in moon','m.oo.n f.oo.d r.oo.m s.p.oo.n p.oo.l t.oo.l','Use the longer vowel in moon.');
  spell('Oo in book','b.oo.k l.oo.k c.oo.k t.oo.k f.oo.t g.oo.d','Use the vowel in book.','shortoo');
  chapter('More vowel patterns');
  sounds('ow:cow oi:coin','Listen to the vowel in cow and coin.');
  spell('Ow and ou','c.ow n.ow t.ow.n b.r.ow.n ou.t l.ou.d s.ou.n.d r.ou.n.d','Use ow or ou to spell the vowel in cow.');
  spell('Oi and oy','c.oi.n j.oi.n p.oi.n.t b.oi.l b.oy t.oy j.oy','Look for oy at the end of these words.');
  sounds('igh:light ee:week','Three letters can make the middle sound in light.');
  spell('Long i with igh','l.igh.t n.igh.t r.igh.t h.igh s.igh.t f.igh.t','Say the vowel once. Write i, g and h.');
  chapter('Vowels with r');
  sounds('ar:car or:fork','Listen to the difference in car and fork.');
  spell('Ar and or','c.ar p.ar.k s.t.ar f.ar.m f.or.k s.p.or.t sh.or.t c.or.n','Here we tap the vowel and r together.');
  sounds('er:her ar:star','Compare the sound in her and star.');
  spell('Er, ir and ur','h.er b.ir.d g.ir.l d.ir.t t.ur.n b.ur.n h.ur.t f.ir.s.t','Three spellings can share this sound.');
  chapter('Longer words');
  spell('Put two parts together','sunset catnip bedbug pigpen b.a.ck.p.a.ck l.u.n.ch.b.o.x s.u.n.f.i.sh','Find the two short words inside each one.');
  spell('Two syllables','n.a.p.k.i.n p.i.c.n.i.c s.u.n.l.igh.t','Say each part. Then put the parts together.');
  chapter('Everyday spelling');
  spell('School and friends','s.ch.oo.l','Here ch makes the sound at the start of kit.','school');
  spell('An unusual vowel','f.r.ie.n.d','Here ie makes the vowel sound in bed.','friend');
  spell('Words to remember','said have come some one two they what','Look, listen, hide and spell. Notice the surprising letters.','remember');
  spell('Useful words','could would should because people today again where','Study the word as a whole. Then try it from memory.','remember');
  spell('Around the studio','camera video audio edit scene tripod picture music','Break a long word into parts you recognize.','remember');
  if(starter) {
    lessons.splice(units[3].start);
    units.splice(3);
    const keep=new Set(lessons.flatMap(l=>l.items));
    for(const id of Object.keys(words)) if(!keep.has(id))delete words[id];
    for(const id of Object.keys(signs)) if(!keep.has(id))delete signs[id];
    soundFiles.splice(0,soundFiles.length,...split('s m a t p n i'));
  }
  const assetKeys = [...soundFiles.map(k=>'sound-'+k), ...Object.keys(words).map(w=>'word-'+w)];
  return {starter,units,lessons,words,signs,soundFiles,assetKeys};
});
