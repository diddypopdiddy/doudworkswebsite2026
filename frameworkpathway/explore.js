'use strict';
// AI Literacy. These product examples illustrate capabilities. They do not set school policy.
const checkedOn='Dec. 19, 2026',plansChecked='Dec. 20, 2026';
// Each date has one main idea. The illustrations are identified separately from archival photographs.
const historyEvents=[
 ['1950','Turing','help','Could you tell who was typing?','Alan Turing proposed a test. A judge chats by text with a person and a machine.','Could the judge tell them apart from their replies alone?','The Turing test','https://plato.stanford.edu/entries/turing-test/'],
 ['1956','Dartmouth','users','A field gets a name','In 1955, four researchers proposed a summer study of “artificial intelligence.” They met at Dartmouth the following year.','Could a machine learn to use language and solve problems?','The original proposal','https://www-formal.stanford.edu/jmc/history/dartmouth.pdf'],
 ['1959','Checkers','learning','Learning from games','Arthur Samuel described a checkers program that learned from experience, including games it played against itself.','People wrote the rules. Playing helped the program learn which positions were promising.','IBM history','https://www.ibm.com/history/early-games'],
 ['1966','ELIZA','feedback','A chatbot follows a script','Joseph Weizenbaum’s ELIZA matched words in a message to rules for replying.','Here a script turns “I need” into a question and repeats the words “some help.”','Read the 1966 paper','https://courses.cs.umbc.edu/331/papers/eliza.january1966.html'],
 ['1997','Deep Blue','grid','A chess champion loses a match','IBM’s Deep Blue defeated world chess champion Garry Kasparov. It searched through millions of possible moves.','It was built for one job. A winning chess strategy didn’t help it carry on a conversation.','IBM history','https://www.ibm.com/history/deep-blue'],
 ['2012','AlexNet','eye','Learning to recognize images','A deep neural network called AlexNet learned from over a million labeled images. It made far fewer mistakes than earlier systems.','The network learned visual patterns that help it assign a label to a new picture.','AlexNet paper','https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],
 ['2016','AlphaGo','practice','AlphaGo beats Lee Sedol','In Seoul, AlphaGo won four of five games against Go champion Lee Sedol. It studied expert games, played itself and searched ahead.','In game two, AlphaGo played a stone where few experts expected it. That choice helped it win.','Google DeepMind','https://deepmind.google/research/alphago/'],
 ['2017','Transformer','net','Connecting words in context','Researchers introduced the Transformer. It uses a technique called attention to weigh which other words matter.','In these sentences, “river” and “cash” change how you read the same word.','Attention Is All You Need','https://research.google/pubs/attention-is-all-you-need/'],
 ['2022','ChatGPT','pen','A conversation with a language model','OpenAI released ChatGPT. People could ask a question, then refine the answer in the same conversation.','The model uses the earlier messages to work out what “it” refers to.','Introducing ChatGPT','https://openai.com/index/chatgpt/'],
 ['2024','Multimodal','layers','Seeing, reading and listening','OpenAI introduced GPT-4o, one model that could work with text, images and audio. Combining formats is called multimodal AI.','You can show the model a chart and ask a question out loud about what it shows.','Introducing GPT-4o','https://openai.com/index/hello-gpt-4o/']
];
function aiLink(t,url,cls='learnLink'){
 return '<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+url+'">'+esc(t)+ico('link',15)+'</a>';
}
function checkerDrawing(){
 const cells=Array.from({length:64},(_,n)=>'<rect x="'+n%8*20+'" y="'+Math.floor(n/8)*20+'" width="20" height="20" fill="'+((Math.floor(n/8)+n)%2?'#875441':'#f1dcad')+'"/>').join('');
 return '<svg viewBox="0 0 160 160" role="img" aria-label="Illustration of a red checker jumping a black checker.">'+cells+
 [[1,0],[3,0],[0,1],[4,1],[3,4],[7,2],[1,6],[2,5],[7,6],[4,7],[6,5]].map(([c,r],i)=>'<circle cx="'+(c*20+10)+'" cy="'+(r*20+10)+'" r="8.3" fill="'+(i<6?'#20242a':'#a9211b')+'" stroke="'+(i<6?'#4b505a':'#e25f50')+'" stroke-width="1.2"/>').join('')+
 '<path d="M50 110L90 70M80 70H90V80" fill="none" stroke="#ffe887" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
// Game 2, March 10, 2016. SGF coordinates in move order, including captures.
function move37(before=false){
 const moves='pd dp cd qp op oq nq pq cn fq mp qn ic dj po qo cp cq bq co bp bo do bn dq ep dr cm jp cg ed qf qe pf nd pi oj'.split(' '),grid=new Map();
 function neighbors(cell){
  const x=cell%19,y=Math.floor(cell/19);
  return [x>0?cell-1:-1,x<18?cell+1:-1,y>0?cell-19:-1,y<18?cell+19:-1].filter(n=>n>=0);
 }
 moves.slice(0,before?36:37).forEach((m,i)=>{
  const cell=m.charCodeAt(0)-97+19*(m.charCodeAt(1)-97),color=i%2;
  grid.set(cell,color);
  for(const near of neighbors(cell)){
   if(grid.get(near)!==1-color)continue;
   const group=new Set([near]);let space=false;
   for(const point of group)for(const next of neighbors(point)){
    if(!grid.has(next))space=true;
    else if(grid.get(next)===1-color)group.add(next);
   }
   if(!space)for(const point of group)grid.delete(point);
  }
 });
 return '<svg viewBox="-10 -10 200 200" role="img" aria-label="'+(before?'Game two just before AlphaGo’s 37th move.':'Game two after 37 moves. AlphaGo played the black stone circled on the right, five lines in from the edge.')+'"><rect x="-10" y="-10" width="200" height="200" fill="#e9b96f"/>'+
 Array.from({length:19},(_,n)=>'<path d="M0 '+n*10+'h180 M'+n*10+' 0v180" fill="none" stroke="#58381a" stroke-width=".6"/>').join('')+
 [30,90,150].map(x=>[30,90,150].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="1.45" fill="#41270f"/>').join('')).join('')+
 [...grid].map(([pos,color])=>'<circle cx="'+(pos%19*10)+'" cy="'+(Math.floor(pos/19)*10)+'" r="4.65" fill="'+(color?'#fffdf7':'#171614')+'" stroke="#37261a" stroke-width=".55"/>').join('')+
 (before?'':'<circle class="stone37" cx="140" cy="90" r="7.8" fill="none" stroke="#ad1111" stroke-width="2.3"/><circle cx="140" cy="90" r="2.4" fill="#ffe990"/>')+'</svg>';
}
function eraView(year){
 const credit=(label,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
 const figure=(cls,pic,cap)=>'<figure class="eraFigure '+cls+'"><div class="eraPicture">'+pic+'</div><figcaption>'+cap+'</figcaption></figure>';
 const photo=(src,desc)=>'<img src="'+src+'" alt="'+desc+'">';
 switch(year){
  case '1950':return figure('portrait',photo('assets/history/turing.jpg','School portrait of Alan Turing, age 16.'),credit('Alan Turing at 16 · Turing Digital Archive','https://commons.wikimedia.org/wiki/File:Alan_Turing_Aged_16_%28cropped%29.jpg'));
  case '1956':return figure('proposal','<div><small>August 31, 1955</small>A proposal for the<br>Dartmouth Summer<br>Research Project on<br><b>Artificial Intelligence</b></div>','Title of the 1955 proposal, retyped');
  case '1959':return figure('checkers',checkerDrawing(),'Example move · Jump one piece');
  case '1966':return figure('eliza','<div><b>Person</b>I need <strong>some help</strong>, that much seems certain.<b>ELIZA</b>WHAT WOULD IT MEAN TO YOU IF YOU GOT <strong>SOME HELP</strong></div>','Excerpt from Weizenbaum’s 1966 transcript');
  case '1997':return figure('computer',photo('assets/history/deepblue.jpg','A Deep Blue exhibit at the Computer History Museum in 2007.'),credit('Deep Blue','https://commons.wikimedia.org/wiki/File:Deep_Blue.jpg')+' · James the photographer · 2007 · '+credit('CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'));
  case '2012':return figure('classify',photo('assets/history/tabby.jpg','An orange tabby cat looking at the camera.')+'<span>Tabby cat</span>','Sample label · '+credit('Photo by Whtwtr','https://commons.wikimedia.org/wiki/File:Orange_Tabby,_Staring.jpg'));
  case '2016':return figure('goboard',move37(st.before37),credit(st.before37?'Game two · Before Move 37':'Game two · Move 37 in red','https://www.goodfrom.com/2016/03/09-sgf-alphago-versus-lee-sedol.html'));
  case '2017':return figure('wordContext','<div><p>We sat on the <b>river</b> <strong>bank</strong>.</p><p>I got <b>cash</b> at the <strong>bank</strong>.</p></div>','Same word, different clues');
  case '2022':return figure('followup','<div><span>Write an invitation to a picnic.</span><p>Join us for a picnic in the park!</p><span>Make <b>it</b> a question.</span><p>Want to join us for a picnic in the park?</p></div>','Illustrative chat');
  case '2024':return figure('formats','<div><div class="visitBars" role="img" aria-label="Visitors on Monday, 3. Tuesday, 7. Wednesday, 5."><span>Mon<i></i>3</span><span>Tue<i></i>7</span><span>Wed<i></i>5</span></div><strong>'+ico('speaker',19)+'Which day was busiest?</strong></div>','Example · A chart and a spoken question');
 }
}
function historyScreen(){
 const requested=new URLSearchParams(location.search).get('year');
 const i=st.year??Math.max(0,historyEvents.findIndex(item=>item[0]===requested)),[year,label,,title,detail,example,ref,url]=historyEvents[i];
 const shortNames=['Turing','AI','Games','ELIZA','Chess','AlexNet','Go','Words','ChatGPT','GPT-4o'];
 const extra=year==='2016'?'<div class="goExtra">'+act(st.before37?'Play Move 37':'Before Move 37',()=>st.before37=!st.before37,'show37','aria-controls="historyView"','board37')+aiLink('Watch the film','https://www.youtube.com/watch?v=WXuK6gekU1Y')+'</div>':'';
 return head('AI Literacy · History','How AI developed','Choose a year to see what changed.')+
 '<div class="epochs" role="group" aria-label="Ten milestones in AI history">'+historyEvents.map(([when,what,ic],j)=>act('<b>'+when+'</b><span>'+icon(ic)+'</span><strong>'+what+'</strong><strong class="shortEra">'+shortNames[j]+'</strong>',()=>st.year=j,'epoch','aria-label="'+when+' · '+what+'" aria-pressed="'+(j===i)+'" aria-controls="eventCard"','year-'+j)).join('')+'</div>'+
 '<section id="eventCard" tabindex="-1" class="card era change"><div class="eraCopy">'+kicker(year+' · '+label)+'<h2>'+title+'</h2><p>'+detail+'</p><p>'+example+'</p>'+extra+'</div><section id="historyView" aria-label="Milestone visual">'+eraView(year)+'</section></section>'+
 '<div class="studyFoot">'+labLink('train','Train a tiny model')+aiLink(ref,url)+'</div>';
}
const companyRows=[
 ['OpenAI','GPT','ChatGPT','https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt'],
 ['Google DeepMind','Gemini','Gemini','https://deepmind.google/models/gemini/'],
 ['Anthropic','Claude','Claude','https://www.anthropic.com/claude/sonnet'],
 ['Meta','Muse Spark','Meta AI','https://about.fb.com/news/2026/04/introducing-muse-spark-meta-superintelligence-labs/'],
 ['SpaceX Super Intelligence (formerly xAI)','Grok','Grok','https://spacexsi.com/'],
 ['DeepSeek','DeepSeek','DeepSeek','https://www.deepseek.com/en/'],
 ['Mistral AI','Mistral','Mistral Vibe','https://mistral.ai/products/vibe/'],
 ['Alibaba','Qwen','Qwen','https://home.alibabagroup.com/en-US/about-alibaba-businesses-1951035128754995200']
];
function companyPanel(){
 panel('Who makes the AI?','<p>A <b>large language model (LLM)</b> learns patterns from large amounts of text. It can generate a reply, translate or summarize. The <b>app</b> is where you use it.</p>'+
 '<div class="modelKey"><span>Company<b>OpenAI</b></span>'+ico('right')+'<span>Model family<b>GPT</b></span>'+ico('right')+'<span>App<b>ChatGPT</b></span></div>'+
 '<p>Some companies use the same name for a model and an app. One app can also offer several models.</p>'+
 '<table class="makers"><caption>Major developers and examples</caption><thead><tr><th>Developer</th><th>Model or family</th><th>App</th></tr></thead><tbody>'+
 companyRows.map(([who,model,app,url])=>'<tr><th scope="row">'+who+'</th><td>'+model+'</td><td>'+aiLink(app,url)+'</td></tr>').join('')+'</tbody></table>'+
 '<p class="makerNote"><b>Where does Microsoft fit?</b> '+aiLink('Copilot in Excel','https://support.microsoft.com/en-us/excel/copilot/frequently-asked-questions-about-copilot-in-excel')+' can use OpenAI’s GPT or Anthropic’s Claude, depending on your account and settings.</p>'+
 '<p class="cite">Examples checked '+checkedOn+'. App names can change. These links open the companies’ own pages.</p>', 'menu exploration');
}
extras.makers=companyPanel;
const brandFiles={netflix:['assets/logos/netflix.svg','#d61224'],spotify:['assets/logos/spotify.svg','#15994b'],youtube:['assets/logos/youtube.svg','#e31922'],tiktok:['assets/logos/tiktok.svg','#151419'],gmail:['assets/logos/gmail.svg','#d54134'],photos:['assets/logos/googlephotos.svg','#2874ec'],maps:['assets/logos/googlemaps.svg','#008064'],roomba:['assets/logos/irobot.svg','#468b35']};
const everyday=[
 {title:'Recommendations',label:'Netflix suggests a show.',mark:['netflix','spotify','tiktok'],color:'--idea',job:'Uses clues about your interests to choose what you see first.',ask:'What might be left out?',items:[
 ['Netflix','Suggests shows using what you watch and rate.','https://help.netflix.com/en/node/100639'],
 ['Spotify','Uses what you play, save or skip to suggest music.','https://www.spotify.com/us/safetyandprivacy/understanding-recommendations'],
 ['YouTube','Uses the current video to suggest what to watch next.','https://support.google.com/youtube/answer/16089387?hl=en'],
 ['TikTok','Uses signals such as watch time to order your For You feed.','https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you'],
 ['Shopping','Ranks products using items you viewed.'],
 ['News','Sorts headlines by predicted interest.'],
 ['Search','Ranks pages by how well they match a question.'],
 ['Learning apps','Suggest a review topic based on past mistakes.'],
 ['Online ads','Choose an ad based on likely interest.'],
 ['Podcasts','Recommend episodes related to shows you follow.']]},
 {title:'Classification',label:'Gmail filters spam.',mark:['gmail'],color:'--tool',job:'Sorts an input into a category or flags something unusual.',ask:'What if a real message gets flagged?',items:[
 ['Gmail','Detects patterns in suspicious emails and filters spam.','https://blog.google/products-and-platforms/products/gmail/gmail-holidays-2024-spam-scam/'],
 ['Visa','Scores possible card fraud to help the bank review a payment.','https://www.visa.com/en-us/products/visa-risk-models-cards'],
 ['Phone calls','Flag a likely scam before you answer.'],
 ['Account security','Flags a sign-in that looks unusual.'],
 ['Customer service','Routes a request to billing or support.'],
 ['Content moderation','Flags a post for human review.'],
 ['Documents','Sort scanned pages into forms, invoices or receipts.'],
 ['Surveys','Group similar comments by topic.'],
 ['Network monitoring','Flags unusual activity for a team to investigate.'],
 ['Banking apps','Label transactions as groceries, travel or bills.']]},
 {title:'Prediction',label:'Google Maps estimates arrival.',mark:['maps'],color:'--cd',job:'Uses patterns in past and current data to estimate what may happen.',ask:'What recent change could make this estimate wrong?',items:[
 ['Google Maps','Combines traffic patterns with live conditions to predict travel time.','https://blog.google/products-and-platforms/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/'],
 ['Weather','Estimates where a storm may move.'],
 ['Deliveries','Predict when a package might arrive.'],
 ['Transit','Estimates how late a bus will be.'],
 ['Retail','Forecasts how many items a store might sell.'],
 ['Energy','Estimates electricity demand on a hot day.'],
 ['Maintenance','Flags equipment likely to need repairs soon.'],
 ['Agriculture','Estimates a crop yield using weather and field data.'],
 ['Hospitals','Estimate the number of beds they may need.'],
 ['Airlines','Predict the risk of a flight delay.']]},
 {title:'Computer vision',label:'Google Photos finds a dog.',mark:['photos'],color:'--cp',job:'Finds objects, text or patterns in images and video.',ask:'Would it work as well in low light?',items:[
 ['Google Photos','Finds pictures of dogs when you search for “dog.”','https://support.google.com/photos/answer/6220402?hl=en'],
 ['Phone unlock','Compares a face with an enrolled face.'],
 ['Scanners','Read printed words from a page.'],
 ['Sports','Track players or a ball on the field.'],
 ['Camera apps','Find a face to focus on.'],
 ['Medical imaging','Flags areas of a scan for a clinician to review.'],
 ['Manufacturing','Spots possible defects in products.'],
 ['Wildlife cameras','Identify species in outdoor images.'],
 ['Road safety','Detects a pedestrian in front of a vehicle.'],
 ['Accessibility','Identifies objects in a phone camera view.']]},
 {title:'Speech & sound',label:'YouTube adds captions.',mark:['youtube'],color:'--cv',job:'Finds patterns in sound, recognizes speech or produces a voice.',ask:'Which names or words did it mishear?',items:[
 ['YouTube captions','Turn speech into on-screen text. Noise can cause mistakes.','https://support.google.com/youtube/answer/6373554'],
 ['Android Live Transcribe','Shows spoken words on a phone as someone talks.','https://www.android.com/accessibility/audio/'],
 ['Dictation','Turns a spoken sentence into a message.'],
 ['Voice assistants','Listen for a wake word.'],
 ['Video calls','Reduce background noise around a voice.'],
 ['Voicemail','Turns recorded speech into a written message.'],
 ['Read aloud','Creates natural speech from text.'],
 ['Meeting tools','Separate speakers in a transcript.'],
 ['Audio alerts','Identify a sound such as a doorbell.'],
 ['Language practice','Compares your pronunciation with a target sound.']]},
 {title:'Language',label:'Google Translate reads a sign.',mark:'globe',color:'--feedback',job:'Uses context to work with the meaning of words and sentences.',ask:'Did it keep the original meaning?',items:[
 ['Google Translate','Translates a sign through a phone camera. Vision helps read the text first.','https://support.google.com/translate/answer/6142483?hl=en'],
 ['Phone keyboards','Predict the next word in a message.'],
 ['Spell check','Suggests the spelling that fits the sentence.'],
 ['Grammar tools','Flag a possible verb agreement error.'],
 ['Search engines','Match your question to pages with different wording.'],
 ['Chat support','Recognizes that you want to return an item.'],
 ['Document tools','Find dates, names or places in text.'],
 ['Review analysis','Estimates whether a comment sounds positive or negative.'],
 ['Email replies','Suggest short responses to a message.'],
 ['Subtitles','Translate captions into a different language.']]},
 {title:'Generative AI',label:'ChatGPT drafts a reply.',mark:'spark',color:'--learning',job:'Generates new content from a request and the context it receives.',ask:'Which parts can you verify, and which decisions are yours?',items:[
 ['ChatGPT','Uses a language model to draft or revise text.','https://openai.com/index/chatgpt/'],
 ['Claude','Explains a passage or suggests revisions.','https://www.anthropic.com/claude/sonnet'],
 ['Gemini','Helps develop a rough idea into an outline.','https://deepmind.google/models/gemini/'],
 ['Study tools','Generate practice questions from notes.'],
 ['Image generators','Create a picture from a description.'],
 ['Photo editing','Fills in a selected part of a picture.'],
 ['Audio tools','Create a short sound effect.'],
 ['Music tools','Generate a melody from a description.'],
 ['Video tools','Generate a short scene from a prompt.'],
 ['Coding assistants','Suggest code or draft a test.']]},
 {title:'Robotics & planning',label:'Some Roombas avoid cords.',mark:['roomba'],color:'--practice',job:'Uses information about a situation to plan or take an action.',ask:'What should make it stop and ask a person?',items:[
 ['Roomba','Models with PrecisionVision can spot a cord and steer around it.','https://homesupport.irobot.com/articles/en_US/Knowledge/31161'],
 ['Warehouse robots','Plan a path around shelves and people.'],
 ['Robot arms','Adjust a grip to pick up a new object.'],
 ['Farm robots','Use a camera to locate weeds and guide a tool.'],
 ['Drones','Adjust a flight path to avoid an obstacle.'],
 ['Driver assistance','Uses lane markings to help steer a vehicle.'],
 ['Delivery robots','Choose a path around an obstacle.'],
 ['Game opponents','Choose a move by comparing possible outcomes.'],
 ['Traffic signals','Adapt timing to changing traffic.'],
 ['AI agents','Use approved tools to complete steps such as finding an open time and drafting an invite.']]}
];
const exampleTotal=everyday.reduce((sum,c)=>sum+c.items.length,0);
function marks(a){
 return '<span class="emblems" aria-hidden="true">'+(typeof a.mark==='string'?'<i style="color:var('+a.color+')">'+icon(a.mark)+'</i>':a.mark.map(key=>'<i><span style="--brand:'+brandFiles[key][1]+';--mark:url('+brandFiles[key][0]+')"></span></i>').join(''))+'</span>';
}
function whereScreen(){
 const tiles='<div class="aiJobs">'+everyday.map((a,i)=>'<button type="button" class="jobTile" data-panel="type'+i+'" aria-haspopup="dialog">'+marks(a)+'<b>'+esc(a.title)+'</b><span class="jobWhat">'+esc(a.label)+'</span>'+ico('forward',17)+'</button>').join('')+'</div>';
 const bar='<div class="exploreBar"><button data-panel="examples" aria-haspopup="dialog">'+ico('search',18)+'Search '+exampleTotal+' examples</button>'+
  '<button data-panel="makers" aria-haspopup="dialog">'+icon('cpu')+'AI companies &amp; models'+ico('forward',16)+'</button>'+
  '<button data-panel="subscriptions" aria-haspopup="dialog">'+icon('tag')+'Compare ChatGPT plans'+ico('forward',16)+'</button></div>';
 return head('AI Literacy · Everyday uses','Where AI shows up','Choose a type to see what it does. One app can use several types of AI.')+(window.matchMedia('(max-width:860px)').matches?bar+tiles:tiles+bar);
}
function renderUses(i,query=''){
 const norm=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const find=norm(query).split(' ');
 const synonyms={ChatGPT:'OpenAI GPT LLM large language model',Claude:'Anthropic LLM large language model',Gemini:'Google DeepMind LLM large language model','Study tools':'education homework school teaching','Learning apps':'education homework school teaching','Google Photos':'picture object recognition pictures',Roomba:'robot vacuum iRobot','Audio alerts':'sound accessibility','Google Translate':'translation','Google Maps':'GPS directions','Visa':'payments banking','TikTok':'social media feed','Generative AI':'generation','Gmail':'spam filter email'};
 const models=allCompanies=>allCompanies.filter(row=>find.every(word=>norm(row.slice(0,3).join(' ')+' LLM large language model').includes(word)));
 let count=0;
 const result=everyday.map((a,j)=>{
  if(i!==-1&&i!==j)return '';
  const items=a.items.filter(row=>find.every(word=>norm([a.title,row[0],row[1],synonyms[row[0]]||'',synonyms[a.title]||''].join(' ')).includes(word)));
  if(!items.length)return '';
  count+=items.length;
  return '<section class="useSection">'+(i===-1?'<h3>'+esc(a.title)+'</h3>':'')+'<ul>'+items.map(([title,detail,url])=>'<li><b>'+(url?aiLink(title,url):esc(title))+'</b><span>'+esc(detail)+'</span></li>').join('')+'</ul></section>';
 }).join('');
 qs('#useResults').innerHTML=result;
 const related=qs('#companyMatch');
 const matches=related&&norm(query)&&models([...companyRows,['Microsoft','Copilot','Excel']]).length>0;
 if(related)related.hidden=!matches;
 qs('#useCount').textContent=count?count+(count===1?' example':' examples'):matches?'See the company guide above.':'No matches. Try a shorter term like “photo” or “voice”.';
}
function examplesPanel(i=-1){
 const a=everyday[i],all=i===-1;
 panel(all?'Search everyday AI':a.title,(all?'<p>Look up a feature, app or type of AI. These are common uses. Features vary by device, version and settings.</p><label class="searchbox">'+ico('search')+'<input id="usesQuery" type="search" placeholder="Try music, Maps or voice" aria-label="Search all AI examples" autocomplete="off"></label><button id="companyMatch" class="feedLaunch" data-panel="makers" hidden>See AI companies and their models '+ico('forward',16)+'</button>':
 '<p>'+esc(a.job)+' <b>'+esc(a.ask)+'</b></p>'+
 (i===0?'<button class="feedLaunch" data-panel="demo">Try changing the order of a feed '+ico('forward',16)+'</button>':i===6?'<button class="feedLaunch" data-panel="makers">Compare AI companies and models '+ico('forward',16)+'</button>':''))+
 '<p role="status" id="useCount"></p><div id="useResults"></div><div class="useFoot">'+(all?'':'<button data-panel="examples">'+ico('search',16)+'Search all '+exampleTotal+'</button>')+aiLink('Machine learning basics','https://developers.google.com/machine-learning/intro-to-ml/what-is-ml')+aiLink('More uses of AI','https://www.ibm.com/think/topics/artificial-intelligence-business')+'</div>', 'exploration uses',all?'#usesQuery':'.x');
 renderUses(i);
 if(all)qs('#usesQuery').oninput=e=>renderUses(-1,e.target.value);
}
everyday.forEach((a,j)=>extras['type'+j]=()=>examplesPanel(j));
extras.examples=()=>examplesPanel();
extras.demo=()=>{
 panel('Why is this post first?','<p>You often like cat photos. Switch the order to see which post you might miss.</p><div class="feedOptions" role="group" aria-label="Feed order"><button aria-pressed="true">For you</button><button aria-pressed="false">Newest first</button></div><div id="sampleFeed" class="feed" aria-live="polite"></div>','exploration');
 const posts=['<li>'+catIcon+'<div><b>Meet my new kitten</b><small>2 hours ago</small></div></li>','<li><span class="timeIcon">'+icon('clock')+'</span><div><b>Today’s meeting moved to 4</b><small>5 minutes ago</small></div></li>'];
 const setFeed=i=>{qa('.feedOptions button').forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i));qs('#sampleFeed').innerHTML='<ol>'+posts[i]+posts[1-i]+'</ol><p>'+(i?'The meeting update is newer, so it comes first.':'AI predicts you’ll like the cat photo, so it comes first even though it’s older.')+'</p>'};
 qa('.feedOptions button').forEach((btn,i)=>btn.onclick=()=>setFeed(i));setFeed(0);
};
// One plan at a time. Limits are qualitative unless OpenAI states a number.
// The project grid uses one document per file. Other drawings are illustrations.
const prices=[['Free','$0'],['Plus','$20'],['Pro','From $100']];
const projectFiles=[5,25,40];
const planFeatures=[
 ['images','Image generation',['Limited image creation','More images and detail','Faster image creation'],[
   'Generate a limited number of images.','Try more variations and give more detailed instructions.','Generate images faster. Each one draws on your weekly allowance.']],
 ['files','Project files',projectFiles.map(n=>'Up to '+n+' files'),[
   'Keep up to 5 files in one project. Free also has a daily upload limit.','Keep up to 25 files in one project. That’s 5 times as many as Free.','Keep up to 40 files in one project. That’s 8 times as many as Free.']],
 ['models','AI models',['Limited model choice','Advanced reasoning','Includes Pro models'],[
   'Ask everyday questions. Instant can take about 12 pages of text at once.','Choose advanced reasoning for more complex tasks. Instant can take about 40 pages.','Use a Pro model for demanding tasks. Instant can take about 250 pages.']],
 ['voice','Voice',['Limited voice chats','More voice and live video','Larger voice allowance'],[
   'Talk to ChatGPT with a usage limit.','Talk for longer and share live video on supported devices.','Use the same voice and video tools. Voice draws on your larger weekly allowance.']],
 ['research','Deep research',['Limited reports','More reports','Highest allowance'],[
   'Try gathering information across sources in a report.','Run more research tasks and compare results.','Run frequent investigations with the largest research allowance.']],
 ['agents','App agents',['You do the steps','AI can act across apps','More actions each week'],[
   'Ask for a plan. You carry out the steps in your apps.','An agent can do tasks for you, like organizing files in a connected app. You choose what it can access.','Run more tasks across apps with a larger weekly allowance. You control access.']],
 ['code','Codex coding agent',['Limited desktop use','Desktop, web and mobile','Longer coding sessions'],[
   'Try Codex on desktop to work with code.','Use Codex more often on desktop, web and mobile.','Work through longer tasks. ChatGPT and Codex share a weekly allowance.']],
 ['saved','Saved chats',['Included','Included','Included'],[
   'Sign in to save and reopen regular chats.','Keep your chat history just as on Free.','Keep your chat history just as on Free.']]
];
function planDrawing(key,i){
 const ink='#1c2748',blue='#4778d7',sky='#9bc8f6',paper='#fffdf7',green='#15917c',gold='#f8b344',red='#ed735a';
 const series=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
 const box=(x,y,w,h,r,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
 const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const line=(d,stroke,w=2)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
 let art='';
 if(key==='images'){
  const cols=[3,4,6][i],nr=[2,3,4][i],w=132/cols,h=64/nr;
  art=series(cols*nr,k=>{
   const x=10+(k%cols)*w,y=Math.floor(k/cols)*h;
   const [bg,light,far,near]=[[sky,paper,blue,ink],['#ffe0ab',red,'#e3905e','#9d453b'],['#aee6d6',gold,green,'#145750'],['#8c9bd8','#f8d678','#5361ac',ink],['#fac3ba',paper,red,'#a9374f'],['#fcdf8d',paper,'#c59558','#486b49']][k%6];
   return '<svg x="'+x+'" y="'+y+'" width="'+(w-3)+'" height="'+(h-3)+'" viewBox="0 0 42 30" preserveAspectRatio="none">'+
    (!i&&k>2?'<rect x="1" y="1" width="40" height="28" rx="4" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="3 2"/><path d="M17 11l8 8m0-8-8 8" stroke="currentColor" stroke-opacity=".6" stroke-linecap="round" stroke-width="2"/>':
     box(0,0,42,30,4,bg)+dot(k%2?12:30,9,5,light)+'<path fill="'+far+'" d="'+(k%2?'M0 23Q16 19 27 10L42 20V26H0Z':'M0 20L12 9 26 21 35 14 42 21V27H0Z')+'"/><path fill="'+near+'" d="M0 20Q9 24 22 20T42 18V26Q42 30 38 30H4Q0 30 0 26Z"/>')+'</svg>';
  });
 }else if(key==='files'){
  art=series(40,k=>{
   const x=18+Math.floor(k/5)*15,y=12.8*(k%5);
   return '<g transform="translate('+x+' '+y+')"'+(k<projectFiles[i]?'':' opacity=".17"')+'><path d="M0 0h6l3 3v8H0Z" fill="'+(k<projectFiles[i]?blue:'currentColor')+'"/><path d="M6 0v3h3" fill="'+sky+'"/>'+line('M2 5.5h5M2 8h3.5',paper,1)+'</g>';
  });
 }else if(key==='models'){
  const cols=[3,4,5][i],rows=[2,3,4][i],x=c=>76+(c-(cols-1)/2)*26,y=(c,r)=>32+(r-(rows-1)/2)*15+((c%2)*4-2);
  art=series(cols-1,c=>series(rows,r=>series(rows,p=>line('M'+x(c)+' '+y(c,r)+'L'+x(c+1)+' '+y(c+1,p),'#92a3c7',1.35))))+
      series(cols,c=>series(rows,r=>dot(x(c),y(c,r),4.5,c===0?blue:c===cols-1?red:green)));
 }else if(key==='voice'){
  art=series(23,k=>{
   const h=[6,14,21,15,36,49,30,15,27,34,48,57,35,24,15,37,47,26,15,24,14,8,4][k];
   return '<g opacity="'+(!i&&(k<7||k>15)?'.18':'1')+'">'+box(8+k*6,32-h/2,3.8,h,2,k<12?green:blue)+'</g>';
  });
 }else if(key==='research'){
  const n=[1,3,5][i];
  art=series(n,k=>'<g transform="translate('+(47+(k-(n-1)/2)*14)+' '+(10+(k%2)*2)+')">'+box(0,0,35,46,4,[blue,green,red,blue,green][k])+box(3,3,29,40,2,paper)+line('M9 12H26M9 19H23M9 26H26M9 33H18',sky,3)+'</g>')+
  '<circle cx="88" cy="32" r="16" fill="#ffebae" fill-opacity=".86" stroke="'+ink+'" stroke-width="4"/>'+line('M100 44l13 13',ink,7)+line('M80 31q0-5 6-7',paper,3);
 }else if(key==='agents'){
  art='<g opacity="'+(i?1:.38)+'">'+line('M37 32H115','currentColor',2)+
    box(16,16,32,32,7,blue)+box(22,23,20,18,3,paper)+line('M24 27l8 6 8-6',blue)+
    box(104,16,32,32,7,red)+box(111,23,18,18,2,paper)+line('M112 28h16M115 21v4m10-4v4',red,2.5)+
    dot(76,32,19,i?green:'currentColor')+(i?line('M68 32l6 6 11-12',paper,3.7):line('M70 26l12 12m0-12L70 38',paper,3.7))+'</g>';
 }else if(key==='code'){
  const n=[1,2,3][i];
  art=series(n,k=>'<g transform="translate('+(40+(k-(n-1)/2)*17)+' '+(8+(k-(n-1)/2)*6)+')">'+box(0,0,72,48,6,k===n-1?ink:k===0?sky:blue)+dot(9,8,2.5,red)+dot(17,8,2.5,gold)+dot(25,8,2.5,green)+line('M26 21l-8 7 8 7m20-14 8 7-8 7M39 18l-6 20','#ddea79',3)+'</g>');
 }else if(key==='saved'){
  art='<path d="M48 16v-4q0-7 7-7h46q7 0 7 7v32L98 36H55q-7 0-7-7Z" fill="'+sky+'"/><path d="M39 57V24q0-7 7-7h40q7 0 7 7v18q0 7-7 7H51Z" fill="'+blue+'"/>'+line('M50 29h30M50 37h18',paper,3)+dot(101,43,16,green)+line('M94 43l5 5 9-10',paper,3);
 }
 return '<svg class="planArt" viewBox="0 0 152 64" aria-hidden="true" focusable="false">'+art+'</svg>';
}
function planTiles(i){
 return planFeatures.map(([key,label,values])=>'<li class="planFeature" data-feature="'+key+'">'+planDrawing(key,i)+
  '<b>'+label+'</b><span>'+values[i]+(key==='files'&&i?' <strong>'+projectFiles[i]/projectFiles[0]+'× as many as Free</strong>':'')+'</span></li>').join('');
}
const planValue=i=>prices[i].join(', ')+' per month';
function planMarkup(i){
 return '<div id="subscriptions"><div class="planTop"><div><h3>Free, Plus or Pro?</h3>'+
  '<p id="planPrompt">Drag or tap to compare monthly plans.</p></div>'+
  '<div class="planSwitch" style="--plan:'+i+'" role="group" aria-label="ChatGPT monthly plans in U.S. dollars"><div class="planStops">'+
  prices.map(([name,price],j)=>'<button type="button" data-plan="'+j+'" aria-pressed="'+(i===j)+'" aria-controls="tierBody"><b>'+name+'</b><span>'+price+'<small> / mo</small></span></button>').join('')+'</div>'+
  '<div class="planRail"><span class="planLine" aria-hidden="true"><i></i><i></i><i></i></span>'+
  '<input id="planSlider" type="range" min="0" max="2" step="1" value="'+i+'" aria-label="ChatGPT plan" aria-valuetext="'+planValue(i)+'" aria-describedby="planPrompt" aria-controls="tierBody"></div></div></div>'+
  '<ul id="tierBody" data-tier="'+i+'" aria-label="ChatGPT '+prices[i][0]+' features">'+planTiles(i)+'</ul>'+
  '<p class="planLegend">File counts show the limit per project. Other pictures illustrate how access changes.</p>'+
  '<div class="studyFoot"><button class="explain" data-panel="plans">Compare all three plans '+ico('forward',15)+'</button><span>U.S. prices · '+plansChecked+' &ensp;'+aiLink('Current plans','https://chatgpt.com/pricing/')+'</span></div></div>';
}
extras.subscriptions=()=>{
 const saved=states.subscriptions ??= {plan:0};
 panel('ChatGPT plans',planMarkup(saved.plan),'planDialog');
 const controls=qs('.planSwitch',inside),slider=qs('#planSlider',controls),stops=qa('[data-plan]',controls),body=qs('#tierBody',inside);
 const choose=i=>{
  if(body.dataset.tier===String(i))return;
  saved.plan=i;
  slider.value=i;
  slider.setAttribute('aria-valuetext',planValue(i));
  controls.style.setProperty('--plan',i);
  stops.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  body.dataset.tier=i;
  body.setAttribute('aria-label','ChatGPT '+prices[i][0]+' features');
  body.innerHTML=planTiles(i);
 };
 slider.addEventListener('input',()=>choose(Number(slider.value)));
 slider.addEventListener('change',()=>choose(Number(slider.value)));
 stops.forEach((el,j)=>el.addEventListener('click',()=>choose(j)));
};
extras.plans=()=>panel('ChatGPT plans compared','<p><b>Free</b> covers everyday tasks. <b>Plus</b> adds advanced tools and higher limits. <b>Pro</b> adds a Pro model and more weekly usage.</p>'+
 '<p>U.S. web prices are $0 a month for Free and $20 for Plus. Pro tiers cost $100, $200 or $500 a month. OpenAI also offers Go at $8 a month.</p>'+
 '<div class="planDetails">'+planFeatures.map(([,label,,rows])=>'<section><h3>'+label+'</h3><dl>'+rows.map((value,i)=>'<div><dt>'+prices[i][0]+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></section>').join('')+'</div>'+
 '<p>Instant is ChatGPT’s everyday text setting. Page counts estimate how much text you can send at once. Project file counts are storage limits. Upload rates and file sizes have separate limits.</p>'+
 '<p>Paying for access doesn’t grant permission. Check the rules for your task and verify important answers.</p>'+
 '<p class="cite">U.S. individual plans checked '+plansChecked+'. Prices and features can vary by account, platform and region. You can take this Tour for free.</p>'+
 '<div class="useFoot">'+aiLink('Prices and models','https://chatgpt.com/pricing/')+aiLink('Project files','https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt')+aiLink('Voice','https://help.openai.com/en/articles/20001274-chatgpt-voice')+aiLink('Agent tools','https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt')+aiLink('Codex','https://developers.openai.com/codex/pricing/')+aiLink('Pro tiers','https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers')+'</div>','exploration');
