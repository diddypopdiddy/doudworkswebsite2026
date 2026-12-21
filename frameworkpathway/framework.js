'use strict';
const icon=(id)=>'<svg class="ic" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const plate=(id,tone='blue')=>'<span class="plate sm" style="--c:var(--'+tone+')">'+icon(id)+'</span>';
const head=(over,title,lede='',cls='')=>'<p class="kicker">'+over+'</p><h1 id="heading" class="'+cls+'" tabindex="-1">'+title+'</h1>'+(lede?'<p class="lede">'+lede+'</p>':'');
const explain=(id,text)=>'<button type="button" class="explain" data-ref="'+id+'">'+text+ico('forward',16)+'</button>';
function screen(id,title,draw,chapterId='lit',kind=''){lesson(id,title,'','',draw,{ch:chapterId,kind})}
const badgeImg=type=>'<img src="'+(type==='permit'?'assets/permit.svg':'assets/license.svg')+'" width="856" height="540" alt="'+(type==='permit'?'AI Permit':'AI Production License')+'">';
const cards=cls=>'<div class="'+cls+'">'+badgeImg('permit')+(cls.startsWith('pair')?'<span aria-hidden="true">→</span>':'')+badgeImg('license')+'</div>';
chapter('The big picture','How do I grow with AI?');
screen('welcome','Start the Tour',()=>'<div class="center">'+
 '<picture class="cover-logo"><source srcset="assets/logo-primary-cream.svg" media="(prefers-color-scheme: dark)"><img src="assets/logo-primary-red.svg" alt="AI Production Framework" width="150" height="235"></picture>'+
 head('AI Production Framework and Pathway','How can <mark>AI help me</mark>,<br> and when can I skip it?')+
 '<p class="forEveryone">For anyone using AI at home, at work or in school.</p><div class="begin"><a class="go" href="#framework">Start the tour</a><button class="ghost" data-panel="menu" aria-haspopup="dialog">Browse topics</button></div><p class="fine">Every activity is optional.</p></div>','start','cover');
// The same visual key returns with one worked example at the end of the Framework.
const frameworkParts=[
 ['cpu','AI Literacy','What can AI actually do?','literacy','blue'],
 ['scale','Core Competencies','How do I use it responsibly?','competencies','cp'],
 ['grid','AI Modes','What kind of help do I need?','modes-shape','feedback'],
 ['repeat','Production Spiral','How do I get from an idea to a result?','spiral','practice'],
 ['human','Human Roles','Which decisions stay mine?','roles','cv'],
 ['route','Classroom Pathway','How do I show I can do this on my own?','path','amber']
];
function partMap(answers){
 return '<ol class="partMap'+(answers?' appliedMap':' overviewMap')+'">'+frameworkParts.map(([ic,title,q,to,hue],j)=>{
  const text=plate(ic,hue)+'<span class="mapWords"><b>'+title+(j===5&&!answers?'<small>Optional</small>':'')+'</b><span>'+(answers?answers[j]:q)+'</span></span>';
  return '<li>'+(answers?'<div>'+text+'</div>':'<a class="overviewLink" href="#'+to+'">'+text+ico('forward',15)+'</a>')+'</li>';
 }).join('')+'</ol>';
}
screen('framework','The big picture',()=>'<div class="mapIntro">'+
 '<div>'+head('For everyone · The Framework','What is AI Production?','You decide what to make, where AI can help and how to tell if the result works.')+
 '<p class="mapHint">Start with your task, or choose a question to explore.</p>'+
 '<a class="go overviewLink" href="#goal">Start with my task</a></div>'+partMap()+'</div>','big');

const split=(copy,activity,cls='')=>'<div class="spread '+cls+'"><div>'+copy+'</div>'+activity+'</div>';
const side=(content,cls='')=>'<section class="card sample '+cls+'">'+content+'</section>';
const line=(symbol,copy)=>'<div class="oneLine">'+icon(symbol)+'<span>'+copy+'</span></div>';
const aside=t=>'<p class="quietNote">'+t+'</p>';
const focusNote=(k,t)=>'<div class="change"><b>'+k+'</b><p>'+t+'</p></div>';
const labLink=(id,t)=>'<a class="explain labTrigger" aria-haspopup="dialog" href="#'+id+'">'+icon('flask')+t+'</a>';
const rowset=(items,cls='')=>'<ul class="teachingRows '+cls+'">'+items.map(([symbol,title,copy,tone='blue'])=>'<li>'+plate(symbol,tone)+'<div><b>'+title+'</b><p>'+copy+'</p></div></li>').join('')+'</ul>';
const concepts=(items,cls='')=>'<ol class="habits '+cls+'">'+items.map(([ic,c,k,t])=>'<li class="card" style="--c:var(--'+c+')">'+plate(ic,c)+'<div><h2>'+k+'</h2><p>'+t+'</p></div></li>').join('')+'</ol>';
screen('goal','Start with your own thinking',()=>split(
 head('The Framework · Your first decision','Do I need AI for this?','Start with the task. What can you already do? What do you want to get better at?')+
 '<p class="strong">Weigh the help you’d get against the time to check it and the practice you’d miss.</p>',
 rowset([
  ['feedback','Use AI','I wrote an email. A second opinion could help me spot wording that sounds impatient.'],
  ['human','Do it myself','I’m practicing how to explain an idea. I’ll try it in my own words first.'],
  ['list','Use a simpler tool','I just need a list in alphabetical order. I’ll use Sort A to Z.']
 ],'opener')
),'lit','inv');

chapter('AI Literacy','What can this system do?');
// One fixed message. Each example shows a model configured for a different job.
const listingModels=[
 {name:'Classifier',job:'Pick a category',output:'Bicycles',why:'It recognizes “mountain bike” as a type of bicycle.'},
 {name:'Regression model',job:'Estimate a price',output:'$180',why:'It estimates a price from past sales of similar bikes.'},
 {name:'Recommendation model',job:'Suggest a related item',output:'Bike helmet',why:'People who bought similar bikes often bought helmets too.'},
 {name:'Large language model (LLM)',job:'Write a listing title',output:'Red Mountain Bike for Sale',why:'It uses your description to write a title for buyers.'}
];
function listingReply(index){
 const {job,output,why}=listingModels[index];
 return '<span class="replyAvatar">AI</span><div class="chatLine">'+
  '<div class="listingJob"><span>Job</span><b>'+esc(job)+'</b></div>'+
  '<div class="listingAnswer"><span>Output</span><h2>'+esc(output)+'</h2></div>'+
  '<p class="listingWhy">'+esc(why)+'</p></div>';
}
function updateListingModel(index){
 // Preserve the original attachment and the selected button while the reply changes.
 for(const [j,button] of qa('#literacy .jobButtons button').entries()){
  button.classList.toggle('on',j===index);
  button.setAttribute('aria-pressed',String(j===index));
 }
 qs('#jobResult').innerHTML=listingReply(index);
}
screen('literacy','What is AI?',()=>{
 const index=st.model??0;
 return split(
  head('AI Literacy · Models','What is AI?','Artificial intelligence (AI) can spot patterns, make predictions and create content.')+
  '<p class="modelDefinition">A <b>model</b> learns patterns from examples. Its training shapes what it can do.</p>'+
  aside('You send AI the same bike listing. <b>Change the model</b> to compare jobs and outputs.')+
  '<button class="explain modelMore" data-panel="modelTypes">What other models are there? '+ico('forward',16)+'</button>',
  '<section class="modeChat card competencyChat modelDemo" aria-label="Bike listing example">'+
  '<div class="chatBar"><b>Bike listing</b><span>Fictional chat</span></div>'+
  '<div class="chatLog"><div class="myLine modelInput"><div class="chatLine">'+
   '<img src="assets/bike-listing.jpg" alt="Attached photo of a red mountain bike against a wooden fence" width="660" height="440" class="bike">'+
   '<div class="inputCopy"><strong>Your input</strong><p>Red mountain bike. Lightly used.</p></div></div></div>'+
  '<div class="listingSwitch"><h2 class="modelPick">Change the model</h2>'+
   pick(listingModels.map(m=>m.name),'model',index,'jobButtons','Change the model for the same bike listing')+'</div>'+
  '<div class="assistantLine change jobResult" id="jobResult">'+listingReply(index)+'</div></div></section>','modelLesson');
});
extras.modelTypes=()=>panel('What other models are there?',
 '<p>One app can use several models. Here’s how three of them could use the bike listing.</p>'+
 rowset([
  ['shuffle','Decision tree','Follows a series of questions about the bike’s type and condition to estimate a price.'],
  ['pen','Large language model (LLM)','Uses patterns in language to write a title or pick a category like “Bicycles.”'],
  ['image','Diffusion model','Can turn random noise into an image of a red bike. The image might look different from the real bike.']
 ],'modelTypesList')+
 '<p><b>Can an LLM be a classifier?</b> Yes. A classifier picks a label. A decision tree or an LLM can do that job.</p>'+
 '<p><b>Does every model see the photo?</b> The app can pass along the description, the image or details it extracts from either. The four replies are examples. The price is fictional.</p>'+
 '<p><b>What’s generative AI?</b> AI that creates new content. Writing a title and drawing a bike both count.</p>'+
 '<p class="modelNote">The app also controls which information and tools a model can use. You can’t always identify the model from the result alone.</p>'+
 '<details class="modelSources"><summary>Sources '+ico('down',16)+'</summary>'+cites(['ml','trees','language','classifyLLM','synth','rank'])+'</details>', 'modelGuide');
// An intentionally small conditional frequency model. The comparisons below
// are computed from these examples, not measurements from a hosted LLM.
const writingSamples=[
 {verb:'open',endings:['door','door','door','book']},
 {verb:'read',endings:['book','book','book','book']}
];
function writingExample(i){
 const {verb,endings}=writingSamples[i],start='Please '+verb+' the';
 const choices=['door','book'].map(word=>{
  const count=endings.filter(ending=>ending===word).length;
  return {word,count,total:endings.length,percent:100*count/endings.length};
 });
 const best=choices.reduce((a,b)=>a.count>b.count?a:b);
 return {start,verb,choices,best,sentence:start+' '+best.word+'.'};
}
screen('lit-works','How an LLM writes',()=>{
 const i=st.context??0,ids=st.encoding??0;
 const {start,verb,choices,best,sentence}=writingExample(i);
 const sequence=ids?tourTokenizer.encode(sentence):[];
 const labels=writingSamples.map(s=>ids?String(tourTokenizer.encode(' '+s.verb)[0]):s.verb[0].toUpperCase()+s.verb.slice(1));
 const result=ids?sequence[3]:best.word;
 const context=ids?sequence.slice(1,3).join(' '):'“'+verb+' the”';
 const prompt=ids?sequence.map((n,j)=>'<span class="'+(j===1?'verb':j===3?'predicted':'')+'" data-token-id="'+n+'">'+n+'</span>').join(' '):
  'Please <span class="verb">'+verb+'</span> the <span class="predicted">'+best.word+'</span>.';
 const scores=choices.map(choice=>{
  const value=ids?tourTokenizer.encode(start+' '+choice.word).at(-1):choice.word;
  return '<li class="llmRow'+(choice===best?' winner':'')+'"><b'+(ids?' data-token-id="'+value+'"':'')+'>'+value+'</b>'+
   '<span class="llmTrack" aria-hidden="true"><span style="width:'+choice.percent+'%"></span></span>'+
   '<span class="llmMath">'+choice.count+' / '+choice.total+' = <strong>'+choice.percent+'%</strong></span></li>';
 }).join('');
 return split(head('AI Literacy · Generative AI','How does an LLM write?',ids?
  'Each number identifies a <b>token</b>. Even the period has its own ID.':
  'A large language model (LLM) writes one piece of text, or <b>token</b>, at a time.')+
  '<dl class="llmSteps"><div><dt>Training</dt><dd>The model learns which tokens often go together.</dd></div>'+
  '<div><dt>Inference</dt><dd>It estimates each token’s odds and can pick a less likely one.</dd></div></dl>'+
  labLink('tokens','Try your own text'),
  side('<div class="llmTop">'+kicker('Simple example')+pick(['Text','Token IDs'],'encoding',ids,'llmView','View the same example as text or token IDs')+'</div>'+
   '<div class="llmPrompt">'+prompt+'</div>'+
   '<div class="change"><h2>Which '+(ids?'token':'word')+' came next?</h2>'+
   '<p class="llmBasis">Share of four sample sentences</p>'+
   '<ul class="llmEnds">'+scores+'</ul>'+
   '<p class="llmReason">'+(ids?'':'“')+'<b class="predicted">'+result+'</b>'+(ids?'':'”')+' followed <b>'+context+'</b> in '+(best.count===best.total?'all four':'three of four')+' sentences.</p></div>'+
   '<div class="llmVerb"><span>Change the verb</span>'+pick(labels,'context',i,'','Change the verb')+'</div>',
   'llmExample'+(ids?' withIDs':'')),'llmLesson');
});
screen('lit-developed','How AI developed',historyScreen);
const catIcon='<svg viewBox="0 0 64 64" aria-hidden="true" class="pet"><path fill="#e5b269" d="M0 0h64v64H0z"/><circle cx="45" cy="15" r="20" fill="#efc787"/><path fill="#fff4df" d="M10 64q2-16 12-21h20q10 5 12 21"/><path fill="#ffefd6" d="M11 31L10 10q9 2 15 10 8-2 14 0 6-8 15-10l-1 21q5 22-21 22T11 31"/><path fill="#d9886c" d="m14 16 8 7-7 4zm36 0-8 7 7 4z"/><path fill="#b06a3a" d="M27 20h4l-2 8zm7 0h4l-2 8z"/><g fill="none" stroke="#49312a" stroke-linecap="round" stroke-width="2"><path d="M20 35q3-4 6 0m12 0q3-4 6 0M28 42q2 2 4-1 2 3 4 1m-4-1v-2m-13 1L7 38m12 5L8 45m37-5 12-2m-12 5 11 2"/></g><path fill="#ae5b53" d="M29 38h6l-3 3z"/></svg>';
screen('lit-appears','Where AI shows up',whereScreen);
screen('lit-limits','What can I trust?',()=>split(
 head('AI Literacy · Limits','What can I trust?','AI can sound sure and still be wrong.')+aside('Match your check to the claim.')+explain('literacy','How AI can mislead'),
 rowset([
 ['pen','A factual claim','Check the original record.'],
 ['search','A link','Does the source back up the claim?'],
 ['folder','“I saved it.”','Open the file and check the change.']
 ],'trustRows')
));

chapter('Core Competencies','How do I direct AI responsibly?');
const skills=[
 ['pen','cp','Prompting','What help do I want?'],
 ['lock','cd','Data &amp; Privacy','What can I safely share?'],
 ['scale','ce','Ethics','Should I use AI here?'],
 ['verify','cv','Verification','How can I check the result?']
];
screen('competencies','Four habits, used together',()=>head('AI Core Competencies · Use judgment','Four habits, used together','Ask these four questions whenever you direct AI.')+
 concepts(skills)+line('repeat','<b>Use all four habits</b> no matter what kind of help you ask for.'),'comp');
function habit(j,id,meaning,doThis,activity){
 const [symbol,tone,name]=skills[j];
 const conversation=id==='privacy'||id==='verify';
 screen(id,plain(name),()=>'<div class="habitLesson" style="--hue:var(--'+tone+')">'+split(
 '<div class="partId">'+plate(symbol,tone)+'<b>Core Competency '+(j+1)+' of 4</b></div><h1 id="heading" tabindex="-1">'+name+'</h1><p class="lede">'+meaning+'</p>'+aside(doThis),
 side(activity(),'teachingCard'+(conversation?' chatActivity':'')),conversation?'chatHabit':'')+'</div>','comp');
}
// These are static chat excerpts. Only the comparison and checking controls
// change the lesson. The interactive message annotations belong to AI Modes.
function competencyChat(topic,prompt,reply){
 const answer=esc(reply).replace(/(\d+ p\.m\.)/g,'<span class="chatTime">$1</span>');
 return '<section class="modeChat card competencyChat" aria-label="'+esc(topic)+' · Fictional chat">'+
 '<div class="chatBar"><b>'+esc(topic)+'</b><span>Fictional chat</span></div>'+
 '<ol class="chatLog"><li class="myLine"><div class="chatLine"><span class="sender sr">You</span><span class="chatText">'+prompt+'</span></div></li>'+
 '<li class="assistantLine"><span class="replyAvatar">AI</span><div class="chatLine"><span class="chatText">'+answer+'</span></div></li></ol></section>';
}
habit(0,'prompt','Tell AI what you want, what it needs to know and where to stop.',
 'Build it in steps or try a brain dump.',()=>{
 const i=st.prompt??0;
 const pieces=['Help me explain my idea.','I’m speaking to someone new to it.','Ask me one question at a time. Leave the explanation to me.'];
 const brain='Okay, I’ve got a minute to explain my idea to someone who’s never heard it. I keep jumping into details before I say why it matters. Can I talk it through with you? Ask me one question at a time so I can find my own words.';
 const quote=i===3?brain:pieces.slice(0,i+1).map((part,j)=>j===i&&j?'<mark>'+part+'</mark>':part).join(' ');
 return kicker('Build a prompt')+pick(['Goal','Add context','Set a limit','Brain dump'],'prompt',i,'promptSteps','Choose a version of the request')+
 '<div class="change"><p class="sampleQuote'+(i===3?' freestyle':'')+'">“'+quote+'”</p>'+
 '<p>'+['The goal is clear. Who’s listening?','Now AI knows the audience. Who should do the explaining?','AI asks questions. You practice the explanation.','Even in your own words, you told AI who’s listening, what’s hard and how to help.'][i]+'</p></div>';
});
habit(1,'privacy','Give AI only the information it needs and you’re allowed to share.',
 'Can you get the same help without identifying anyone?',()=>{
 const i=st.data??0;
 const recipient=i?'':'<span class="sensitive">Ms. Chen</span>,<br>';
 const signature=i?'':'<span class="signature"><span class="sensitive">Alex Reed</span> · <span class="sensitive">Student ID 48317</span><br><span class="sensitive">alex.reed@example.com</span></span>';
 const prompt='<span class="sampleQuote personal">Make this request more polite.<span class="mailText">'+recipient+'I need two extra days to finish my assignment.'+signature+'</span></span>';
 return pick(['With personal info','Without personal info'],'data',i,'privacyTabs','Compare what the prompt shares')+
 '<div class="change">'+competencyChat('Assignment extension',prompt,'Could I please have two extra days to finish my assignment?')+
 '<p>'+(i?'<b>Same request, no personal details.</b> Add the names and signature in your email app.':'The highlighted details can identify someone. That’s <b>personally identifiable information (PII)</b>.')+'</p></div>';
});
habit(2,'ethics','<strong>Should I use AI for this?</strong>',
 'What’s at stake? Who could be affected? Who should decide?',()=>{
 const i=st.boundary??0;
 return kicker('Compare two uses')+pick(['Sort a list','Hiring decision'],'boundary',i,'ethicsTabs','Choose a use of AI')+
 '<div class="change"><p class="sampleQuote">“'+(i?'Read these applications and pick who gets the job.':'Put these 60 book titles in alphabetical order for my reading list.')+'”</p>'+
 '<div class="verdict '+(i?'caution':'allow')+'">'+icon(i?'pause':'check')+'<b>'+(i?'No. People should decide.':'Yes. But do you need AI?')+'</b></div>'+
 '<p>'+(i?'Bias could cost someone a job. The hiring team needs to review the evidence and own the decision.':'The titles are public and the risk is low. <b>Sort A to Z is simpler.</b> Either way, check the order and count all 60.')+'</p></div>';
});
habit(3,'verify','How would you check this AI answer?',
 'Check today’s notice. Regular hours can change.',()=>{
 const i=st.finding??-1;
 const choices=[
 ['A starting point','AI links to an old schedule. Open the source and check the date.'],
 ['Check the website','Google shows regular hours. Open the library’s site and look for changes today.'],
 ['Ask someone who knows','Calling takes time. The librarian confirms the library closes at 6 p.m. tonight.'],
 ['Check today’s official notice','“Closing early today at 6 p.m.” Plan for 6 p.m. The regular hours don’t apply tonight.']
 ];
 return competencyChat('Library hours','What time does the library close tonight?','The library closes at 8 p.m. tonight.')+
 pick(['Ask AI for sources','Search Google','Ask a librarian','Check official hours'],'finding',i,'verifyGrid','How would you check the closing time?')+
 (i<0?'<div class="change waiting">Try a method. Can it confirm tonight’s hours?</div>':focusNote(...choices[i]));
});

chapter('AI Modes','What kind of help fits the goal?');
const modeLessons=[
 {name:'Idea',aim:'Explore possibilities',what:'Ask for options. Compare them and decide what works for you.',topic:'Getting everyone involved',
  turns:[
   ['We’ve got 12 people and 10 minutes. |What are two ways to get an idea from everyone?|','You open up the options','You set two limits and ask for more than one way to reach the goal.'],
   ['|Go around the room| and give each person 45 seconds. Or |have everyone write one idea| on a card at the same time.','AI gives you alternatives','One approach gives everyone a turn to speak. The other lets everyone contribute at once.'],
   ['Going around would take 9 minutes. |Let’s do the cards, then use the rest of the time to group similar ideas.|','You compare and choose','You check the timing and add your own next step. That’s why the cards fit better.']
  ]},
 {name:'Learning',aim:'Build understanding',what:'Ask for an explanation. Try it on a different example and check your thinking.',topic:'Your or you’re?',
  turns:[
   ['I keep mixing up “your” and “you’re.” |How can I tell which one to use?|','You name the gap','You want a way to decide for yourself next time.'],
   ['Try replacing the word with |“you are.”| If that works, use “you’re.” Use “your” for something that belongs to someone, like “your phone.”','AI gives you a test','You can try the substitution on a sentence of your own.'],
   ['So it’s |“You’re going to miss your bus.”| I can say “you are going,” but |“you are bus” doesn’t work.|','You test it yourself','You wrote a new sentence and checked both words with the same rule.']
  ]},
 {name:'Feedback',aim:'Improve a draft',what:'Ask about one part of your work. Revise it yourself, then check whether the change helped.',topic:'Tone of an email',
  turns:[
   ['|Don’t rewrite this for me.| Does it sound impatient?\n“You still haven’t sent the file. I need it by 3.”','You set the boundary','You want a second opinion on tone. You keep the writing.'],
   ['Yes. |“You still haven’t” can sound like blame.| Lead with what you need and keep the deadline.','AI points to the problem','You can check that phrase in your draft and decide if it sounds fair.'],
   ['|What about this?|\n“Could you send the file by 3 so I can finish the report? Thanks!”','You try your own revision','You cut the blame, keep the deadline and give a reason. Now you ask for another read.'],
   ['That sounds polite and direct. |Is “by 3” clear enough?| The reader might wonder which day.','AI checks the revision','The tone works. You still have to judge whether the deadline is clear.'],
   ['We haven’t agreed on a day. |I’ll say “by 3 p.m. today.”|','You make the final call','You know what the reader needs. That’s why you make the deadline more specific.']
  ]},
 {name:'Tool',aim:'Direct a task',what:'Tell AI exactly what to make. Compare the result with your instructions and ask for any changes.',topic:'After-school Art Club',
  turns:[
   ['Make a wide banner for our after-school art club. |Stack “ART CLUB” in big navy letters on the left.| On the right, put a yellow brush painting a coral wave. Use cut-paper shapes on cream. Leave space below for the time. No other text.','You direct the design','The idea, colors, layout, wording and space for the time all come from you.'],
   ['|How does this look?|','AI makes a first draft','Compare the image with the request. The lettering and colors match. Is there enough room for the time?'],
   ['The colors and layout work. |Shrink the lettering and brush a little| so I can fit the meeting time underneath.','You decide what to change','You keep the look and ask for more space. Check the next version with the actual meeting time before using it.']
  ],
  artwork:'assets/art-club.jpg',
  alt:'Wide cream banner with stacked navy ART CLUB lettering on the left. A yellow brush paints a coral wave on the right. The strip of space below is narrow.'
  },
 {name:'Practice',aim:'Rehearse a skill',what:'Set up a realistic challenge. Try it yourself, then use feedback to try again.',topic:'Job interview practice',
  turns:[
   ['I’ve got an interview at a bookstore. |Ask me five questions, one at a time.| Save your feedback until I’ve answered all five. Ready? Go.','You set the ground rules','You choose the job, the number of questions and when you want feedback.'],
   ['1 of 5 · |Tell me about a time you helped someone find what they needed.|','AI plays the interviewer','It asks one realistic question and waits for your answer.'],
   ['At the library, a kid wanted a book about space. |I showed him where the space books were.|','You take the first shot','This is your own answer. After five questions, you’ll get a chance to improve it.']
  ],
  followUp:[
   '2 of 5 · What would you do if a customer wanted a book we didn’t have?',
   'I’d check when we could order it and ask if they wanted a similar book in the meantime.',
   '3 of 5 · You’re shelving books and a line forms at the register. What do you do?',
   'I’d put the cart out of the way and see if the cashier needed help.',
   '4 of 5 · How would you recommend a book you haven’t read?',
   'I’d be honest about that. I’d ask what they like and check the staff picks with them.',
   '5 of 5 · Why do you want to work here?',
   'Your weekend story hours got my little sister into reading. I’d love to help other families find books they enjoy.',
   'Your story about your sister makes your last answer personal. In the first answer, you told me what you did, but I’m still wondering how it turned out. Did the kid find a book he liked?',
   'He did. Let me try that one again. “A kid at the library wanted a space book. I asked what he liked about space. He said rockets, so we found a book about the first moon landing. He checked it out that day.”'
  ]}
];
// The same excerpts also appear in the overview of how the parts work together.
const modeProofs={
 idea:{
  turn:2,quote:'Let’s do the cards, then use the rest of the time to group similar ideas.',
  takeaway:'You choose cards because speaking in turn would take nine of your ten minutes.',
  steps:[
   ['Your goal','Get one idea from each of 12 people in 10 minutes.'],
   ['AI’s options','Give each person 45 seconds to speak or have everyone write at once.'],
   ['Your check','Twelve turns at 45 seconds each would leave just one minute to sort the ideas.'],
   ['Your plan',null]
  ],
  evidence:'Keep both options, your timing check and the plan. Afterward, check whether everyone got to contribute.'
 },
 learning:{
  turn:2,quote:'You’re going to miss your bus.',
  takeaway:'You test both words in your own sentence and explain why only one means “you are.”',
  steps:[
   ['Your question','How do you tell “your” and “you’re” apart?'],
   ['AI’s tip','Try replacing each word with “you are.”'],
   ['Your example',null],
   ['Your check','“You are going” works. “You are bus” doesn’t. “Your” tells us whose bus it is.']
  ],
  evidence:'Keep the sentence and your explanation. To check what you’ve learned, try a new sentence on your own.'
 },
 feedback:{
  turn:2,quote:'Could you send the file by 3 so I can finish the report? Thanks!',
  takeaway:'You rewrite the request yourself and make the deadline clear with “by 3 p.m. today.”',
  steps:[
   ['Your draft','“You still haven’t sent the file. I need it by 3.” You ask AI to check the tone.'],
   ['AI’s feedback','“You still haven’t” can sound like blame.'],
   ['Your rewrite',null],
   ['Your decision','AI questions “by 3.” You haven’t agreed on a day, so you choose “by 3 p.m. today.”']
  ],
  evidence:'Compare the drafts. You replaced blame with a request, added a reason and chose a precise deadline. Check that the final email includes it.'
 },
 practice:{
  turn:2,quote:'I showed him where the space books were.',
  takeaway:'After five questions, you try the first answer again and explain how the search ended.',
  steps:[
   ['Your first try',null],
   ['AI’s feedback','After five rounds, AI asks, “Did the kid find a book he liked?”'],
   ['Your decision','Your first answer left out the ending. You try it again.'],
   ['Your second try','You describe finding a book about the first moon landing. “He checked it out that day.”']
  ],
  evidence:'Compare both answers. The first stops at the shelf. The second shows how you helped the child find a book.'
 },
 tool:{
  turn:2,quote:'Shrink the lettering and brush a little so I can fit the meeting time underneath.',
  takeaway:'You ask for more space and still need to check the meeting time on the revised banner.',
  steps:[
   ['Your design','Put “ART CLUB” on the left and a yellow brush on the right. “Leave space below for the time.”'],
   ['AI’s draft','The first banner has the navy letters, yellow brush and coral wave.'],
   ['Your check','The colors and layout work. The narrow strip below may be too small for the time.'],
   ['Your request',null]
  ],
  evidence:'The chat ends with your request. Keep the first banner and compare it with the next one. Add the real meeting time and check that it’s easy to read.'
 }
};
for(const m of modeLessons){
 const key=m.name.toLowerCase(),proof=modeProofs[key];
 proof.panel='proof-'+key;
 extras[proof.panel]=()=>panel(m.name+' Mode',
  '<section class="modeProof" style="--hue:var(--'+key+')">'+
   '<h3>'+plate(key,key)+esc(m.topic)+'</h3>'+
   '<dl class="proofSteps">'+proof.steps.map(([label,detail])=>
    '<div><dt>'+esc(label)+'</dt><dd>'+(detail===null?'<q>'+esc(proof.quote)+'</q>':esc(detail))+'</dd></div>'
   ).join('')+'</dl>'+
   '<div class="proofEvidence"><b>'+ico('search',17)+'What to look for</b><p>'+esc(proof.evidence)+'</p>'+
    (m.followUp?peek('interview','Read all five rounds and feedback'):'')+'</div>'+
   '<p class="proofLimit">Keep the full task record. A chat alone can’t show what you can do independently.</p>'+
  '</section>','modeProofPanel');
}
// The short example and full interview share the same opening exchange.
extras.interview=()=>{
 const lesson=modeLessons.find(m=>m.followUp);
 const lines=[...lesson.turns.map(t=>t[0].replaceAll('|','')),...lesson.followUp];
 panel('Five interview questions','<div class="modeChat card"><ol class="chatLog interviewLog">'+lines.map((text,i)=>{
  const who=i%2?'AI':'You',label=i===lines.length-2?'Feedback after five answers':i===lines.length-1?'Your second try':'';
  return '<li class="'+(i%2?'assistantLine':'myLine')+'">'+(label?'<strong class="roundLabel">'+label+'</strong>':'')+
   '<span class="sr">'+who+'</span><span class="exampleSpeech">'+esc(text)+'</span></li>';
 }).join('')+'</ol></div>','interviewPanel');
};
function chatLine(text){
 return text.split('|').map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('');
}
function messageNote(t){
 return '<b>'+esc(t[1])+'</b><span>'+esc(t[2])+'</span>';
}
function chatExample(m,selected){
 return '<section class="modeChat card" aria-label="'+m.name+' Mode example">'+
  '<div class="chatBar"><b>'+esc(m.topic)+'</b><span class="chatHint"><span>Hover or tap</span><span>Tap</span> a message</span></div>'+
  '<ol class="chatLog">'+m.turns.map((turn,i)=>{
   const ai=i%2===1;
   return '<li class="'+(ai?'assistantLine':'myLine')+(i===selected?' noted':'')+'">'+
    '<button class="chatLine" type="button" data-turn="'+i+'" aria-pressed="'+(i===selected)+'" aria-describedby="reason-'+i+'">'+
    '<span class="sender sr">'+(ai?'AI':'You')+'</span>'+
    (ai&&m.artwork?'<img class="chatArtwork" width="1152" height="576" src="'+esc(m.artwork)+'" alt="'+esc(m.alt)+'">':'')+
    '<span class="chatText">'+chatLine(turn[0])+'</span></button>'+
    '<div class="chatNote inlineNote" id="reason-'+i+'">'+messageNote(turn)+'</div></li>';
  }).join('')+'</ol>'+
   '<div class="chatActions">'+
    (m.followUp?'<div class="readInterview"><button class="explain" data-panel="interview">Read all five rounds and feedback '+ico('forward',15)+'</button></div>':'')+
    peek(modeProofs[m.name.toLowerCase()].panel,'What does this chat show?')+
   '</div></section>';
}
screen('modes-shape','How to use any Mode',()=>head('AI Modes · A shared process','How to use any Mode','An AI Mode names the kind of help you ask for. Whatever you ask, you decide what to do with the answer.')+
 concepts([
  ['flag','blue','1. Set up','Name the goal, the permitted help and the part you need to do yourself.'],
  ['help','blue','2. Ask','Give AI a specific job. Share only information you are allowed to use.'],
  ['scale','blue','3. Think it through','Compare what came back with your goal, evidence and alternatives.'],
  ['human','blue','4. Act','Choose, adapt, reject or try again. Be ready to explain why.']
 ],'beats4')+line('grid','Use <b>all four AI Core Competencies</b> in every Mode.'),'modes');
screen('modes','Five kinds of help',()=>split(
 head('AI Modes · Five kinds of help','What kind of help fits?','You can switch Modes in the same chat. Ask for ideas, then ask for feedback on your draft. No special setting needed.')+
 aside('In each example, look at what the person does after AI replies.'),
 '<div class="modeDirectory"><p>Choose a Mode to see it in a chat.</p><ol class="modeKey">'+modeLessons.map(x=>'<li style="--hue:var(--'+x.name.toLowerCase()+')"><a href="#mode-'+x.name.toLowerCase()+'">'+plate(x.name.toLowerCase(),x.name.toLowerCase())+'<span class="modeName">'+x.name+'</span><span class="modeAim">'+x.aim+'</span>'+ico('forward',17)+'</a></li>').join('')+'</ol></div>'
),'modes');
modeLessons.forEach((m,j)=>{
 const key=m.name.toLowerCase();
 screen('mode-'+key,m.name+' Mode',()=>{
  const selected=st.turn??m.turns.length-1;
  return '<div class="modeLesson" style="--hue:var(--'+key+')">'+split(
   '<div class="partId">'+plate(key,key)+'<b>AI Mode '+(j+1)+' of 5</b><a href="#modes">All five chats</a></div>'+
   '<h1 id="heading" tabindex="-1">'+m.name+' Mode</h1><h2 class="mottoTitle">'+m.aim+'</h2><p class="lede">'+m.what+'</p>'+
   '<div class="chatNote sideNote" aria-hidden="true">'+messageNote(m.turns[selected])+'</div>',
   chatExample(m,selected),'chatSpread')+'</div>';
 },'modes');
});
screen('choose','Choosing the right Mode',()=>{
 const needs={
  Idea:['Options','Start with a direction, compare alternatives and explain which fits.'],
  Learning:['Understanding','Ask for an explanation, then apply the idea to a new case.'],
  Feedback:['A critique','Give criteria, test the critique and make your own revision.'],
  Tool:['A specific task','Describe the result you want. Check what AI makes against your instructions.'],
  Practice:['Rehearsal','Ask for a challenge and respond before getting help.'],
  'Without AI':['My own first draft','Make the first attempt independently. Decide later if any permitted help adds value.']
 };
 const names=[...modeLessons.map(m=>m.name),'Without AI'];
 const i=st.need??0,name=names[i],solo=name==='Without AI',hue=solo?'blue':name.toLowerCase();
 return split(head('AI Modes · Choose for a reason','Start with the need','Pick what you need. See which Mode could help, or when to work on your own.')+
 aside('Choose the help your task allows. Use one Mode, switch Modes or work without AI.'),
 side(kicker('What do you need right now?')+pick(names.map(n=>needs[n][0]),'need',i,'modePick','Choose a need')+
 '<div class="change optionResult" style="--hue:var(--'+hue+')"><div class="roleTitle">'+plate(solo?'human':hue,hue)+'<h2>'+name+(solo?'':' Mode')+'</h2></div><p>'+needs[name][1]+'</p></div>'));
},'modes');

chapter('In practice','How do the parts work together?');
const production=[
 ['Check what’s allowed. Plan the steps, decide where to use AI and choose a way to test the result.','Your plan and what success looks like.','What’s the task? How can AI help?'],
 ['Tell AI what to make. Give it context and point it to the right sources. Review the result and refine your prompt.','Your drafts, the chat and why you made changes.','How do I get the output I want from AI?'],
 ['Verify the details and run your test. If something falls short, <button type="button" class="retryProduction" data-act="stage1" aria-controls="stageDetail">return to Production</button> to revise and test again.','What you checked, what you fixed and the final result.','Did it meet my needs? What needs another pass?'],
 ['Keep it private, share it internally or make it public. Before sharing, check permissions and explain how AI helped.','The final work and a note on AI use and limits.','What should I do with the result?'],
 ['Compare the result with your goal. Try one step again without AI to see what you’ve learned.','One thing you can do now and one to practice next.','What can I do on my own now?']
];
screen('spiral','The Production Spiral',()=>{
 const i=st.stage??0,[action,proof,question]=production[i];
 return head('In practice · Five stages','The Production Spiral','Plan where AI fits. Direct the work, test it and decide what happens next.')+
 '<p class="choiceLabel" id="stagePrompt">Choose a stage</p>'+
 '<div class="stageTabs" role="group" aria-labelledby="stagePrompt">'+stages.map((name,j)=>act('<b>'+name+'</b>',()=>st.stage=j,'stage','aria-pressed="'+(i===j)+'" aria-controls="stageDetail"','stage'+j)).join('')+'</div>'+
 '<div id="stageDetail" class="card joined"><div class="taskRole">'+plate(['flag','pen','verify','folder','repeat'][i])+'<h2>'+question+'</h2></div><div><small>What you do</small><p>'+action+'</p></div><div><small>What you keep</small><p>'+proof+'</p></div></div>'+
 '<div class="captionline"><p>'+icon('repeat')+'Reflect at any point. Revisit any stage as needed.</p>'+explain('spiral','How the stages work together')+'</div>';
});
screen('roles','The four human Roles',()=>head('In practice · Who owns each decision?','The four human Roles','A Mode names the help you ask for. A Role names a responsibility you keep. You can take all four yourself.')+
 concepts([
  ['pen','blue','Prompt Designer','What should AI do and where should it stop?'],
  ['users','blue','Project Manager','Who does what, and who can approve it?'],
  ['verify','blue','Evaluator','What evidence would show it works?'],
  ['shield','blue','Red-Teamer','What could go wrong? Who might be left out?']
 ],'humanRoles')+line('human','<b>Try them together.</b> In Tool Mode, AI can organize information. The Evaluator still checks the result and decides whether to use it.'));
screen('evidence','What evidence shows',()=>split(
 head('In practice · Evidence','How can I show what I learned?','The work, the record and a new task each tell you something different.')+
 aside('<b>For class</b><br>If you use AI on an assignment, submit the full task conversation and relevant tool actions through the approved private channel. Leave out other chats and account details.')+explain('evidence','What belongs in an Evidence Log?'),
 rowset([
 ['folder','The work · What did I make?','Compare the result with the goal.'],
 ['list','The record · What did I decide?','Show what you checked, kept or changed, and why.'],
 ['human','A new task · What can I do now?','Use the skill again without anyone deciding for you.']
 ])));
// Pair the original exchange with the same six questions from the opening.
const connectedExamples=[
 ['Compare ideas','idea',[
  'AI can suggest activities. It can’t see who joins in.',
  'Give the time limit. Check that everyone gets a turn.',
  '<b>Idea.</b> Compare taking turns with writing on cards.',
  '<b>Pre-Production.</b> Plan the ten minutes.',
  '<b>Project Manager.</b> Allow time to group the ideas.',
  'Show how you checked the timing. Could you plan for a larger group on your own?'
 ]],
 ['Learn a rule','learning',[
  'A fluent explanation can still be wrong.',
  'Ask for a rule. Test it in a sentence of your own.',
  '<b>Learning.</b> Find out when to use “you’re.”',
  '<b>Production.</b> Write a new sentence and try the rule.',
  '<b>Evaluator.</b> Check where “you are” makes sense.',
  'Explain both choices. Can you use “your” and “you’re” in a new sentence on your own?'
 ]],
 ['Revise an email','feedback',[
  'AI can spot vague wording. You know when the file is due.',
  'Ask about tone. Omit names. Keep the writing yours.',
  '<b>Feedback.</b> Get a critique of your own draft.',
  '<b>Post-Production.</b> Check the revised request.',
  '<b>Evaluator.</b> Can the reader tell which day and time?',
  'Show both drafts and explain why you added “today.” Can you spot a vague deadline on your own in a new email?'
 ]],
 ['Design a banner','tool',[
  'AI can draw the banner and still leave too little space.',
  'Give the exact wording. Check space for the meeting time.',
  '<b>Tool.</b> Direct the colors, lettering and layout.',
  '<b>Post-Production.</b> Request a change, then retest.',
  '<b>Evaluator.</b> Can you read the time at the final size?',
  'Show that the time is easy to read. Could you check a new layout on your own?'
 ]],
 ['Rehearse an interview','practice',[
  'AI can play the interviewer. Only you know what happened.',
  'Use a real experience. Keep the child’s identity private.',
  '<b>Practice.</b> Answer five questions before feedback.',
  '<b>Production.</b> Try the first answer again.',
  '<b>Evaluator.</b> Does the answer say how the story ended?',
  'Compare both answers. Can you explain the outcome in a new answer without a hint?'
 ]]
];
// Three turns from each chat. Keep the original wording and the learner’s decision together.
function chatExcerpt(m,key){
 const t=m.turns,proof=modeProofs[key],plainTurn=i=>t[i][0].replaceAll('|','');
 let first=plainTurn(0),reply=plainTurn(1),last=t.at(-1)[0],timing='';
 if(key==='learning'){
  reply='Try replacing the word with “you are.” If that works, use “you’re.”';
 }else if(key==='feedback'){
  first=proof.quote;
  reply=plainTurn(3);
 }else if(key==='tool'){
  first='Stack “ART CLUB” in big navy letters on the left. … Leave space below for the time.';
  last=last.slice(last.indexOf('|'));
 }else if(key==='practice'){
  first=plainTurn(2);
  timing='<small class="clipTiming">After five answers</small><br>';
  reply='Did the kid find a book he liked?';
  last='I asked what he liked about space. He said rockets, so we found a book about the first moon landing. |He checked it out that day.|';
 }
 const art=m.artwork?'<img src="'+esc(m.artwork)+'" width="1152" height="576" alt="'+esc(m.alt)+'">':'';
 return '<div class="clip13" style="--hue:var(--'+key+')">'+
 '<div class="clipHead">'+plate(key,key)+'<b>'+esc(m.topic)+'</b></div>'+
 '<div class="clipThread"><p class="fromMe"><span class="sr">You</span>'+esc(first)+'</p>'+
 '<p class="fromAI">'+timing+'<span class="sr">AI</span>'+art+esc(reply)+'</p>'+
 '<p class="fromMe"><span class="sr">You</span>'+chatLine(last)+'</p></div>'+
 '<div class="clipAction">'+peek(proof.panel,'See the evidence')+'</div></div>';
}
screen('together','How it all fits together',()=>{
 const requested=new URLSearchParams(location.search).get('example');
 const initial=connectedExamples.findIndex(([,key])=>key===requested);
 const i=st.moment??(initial<0?2:initial),[,key,answers]=connectedExamples[i];
 const m=modeLessons.find(x=>x.name.toLowerCase()===key);
 return head('The Framework · Bringing it together','How the parts work together')+
 '<div class="momentBar">'+pick(connectedExamples.map(x=>x[0]),'moment',i,'','Choose a chat to see how the Framework fits')+'</div>'+
 '<div class="synthesis workedMap" data-example="'+key+'">'+chatExcerpt(m,key)+partMap(answers)+'</div>';
});
// A direct, general-purpose ending. The classroom route retains its License statement.
function personalTakeaway(){
 return '<div class="center narrow takeHome">'+head('Take it with you','What will I do myself, where could AI help, and how will I check the result?')+
 '<section class="takeExample"><h2>One example · Writing instructions</h2><ol>'+
 [['pen','My part','I write the steps in my own words.'],['cpu','Where AI could help','I could ask it to flag confusing steps.'],['users','My check','I watch someone try the steps, then fix anything that trips them up.']].map(([id,label,body])=>'<li><b>'+icon(id)+label+'</b><p>'+body+'</p></li>').join('')+
 '</ol></section><p class="skipAI"><b>When can I skip AI?</b> If I can ask a reader to try the steps now, I can go straight to that test.</p>'+
 '<div class="finishLinks"><a href="#together">Revisit the Framework</a><a href="#path">Classroom Pathway</a></div></div>';
}
