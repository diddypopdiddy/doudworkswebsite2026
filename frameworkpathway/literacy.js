'use strict';
chapter('How AI works','Optional labs','Learn how models predict, generate and make mistakes.');
Object.assign(refs,{
 tokenizer:['OpenAI tokenizer','https://developers.openai.com/api/docs/tokenizer'],
 decoding:['Hugging Face · Choosing the next token','https://huggingface.co/docs/transformers/generation_strategies'],
 tokenVocab:['OpenAI · tiktoken','https://github.com/openai/tiktoken'],
 definition:['OECD · How an AI system works','https://www.oecd.org/en/publications/2024/05/oecd-digital-economy-outlook-2024-volume-1_d30a04c9/full-report/component-5.html'],
 ml:['Google · What is machine learning?','https://developers.google.com/machine-learning/intro-to-ml/what-is-ml'],
 trees:['Google · Decision trees','https://developers.google.com/machine-learning/decision-forests/decision-trees'],
 test:['Google · Training and test data','https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets'],
 neural:['Google · Nodes and hidden layers','https://developers.google.com/machine-learning/crash-course/neural-networks/nodes-hidden-layers'],
 history:['Dartmouth · The 1956 summer project','https://ai.dartmouth.edu/founding-and-future-ai'],
 past:['OECD · A short history of AI','https://www.oecd.org/en/publications/artificial-intelligence-in-society_eedfee77-en/full-report/component-6.html'],
 trans:['Vaswani and colleagues · Attention Is All You Need','https://arxiv.org/abs/1706.03762'],
 language:['Google · How language models estimate probabilities','https://developers.google.com/machine-learning/crash-course/llm'],
 classifyLLM:['Google · How LLMs can classify text','https://developers.google.com/machine-learning/crash-course/llm/tuning'],
 context:['Google · Transformers and self-attention','https://developers.google.com/machine-learning/crash-course/llm/transformers'],
 synth:['Rombach and colleagues · Latent diffusion models','https://arxiv.org/abs/2112.10752'],
 falsehoods:['OpenAI · Why language models hallucinate','https://openai.com/index/why-language-models-hallucinate/'],
 retrieval:['IBM · Retrieval-augmented generation','https://www.ibm.com/think/topics/retrieval-augmented-generation'],
 rank:['Google · Scoring recommendations','https://developers.google.com/machine-learning/recommendation/dnn/scoring']
});
const paper='#faf7ef',navy='#182640',gold='#ffbc31',mint='#79dcca',red='#9b2017';
lesson('what-is-ai','What does <em>AI do?</em>','AI systems use information to produce different kinds of results.','8',()=>{
 const i=st.i??0;
 const jobs=[
 ['Classify','Pick a label.','The model labels this round shape “Circle.”','<circle cx="130" cy="72" r="50" fill="'+gold+'"/>'+lbl(250,86,'→',40,paper)+lbl(370,83,'Circle',37,mint)],
 ['Predict','Estimate a value.','If the pattern is “add two,” the next number is eight.',[2,4,6,'8?'].map((n,j)=>lbl(70+120*j,91,String(n),47,j===3?gold:paper)).join('')],
 ['Rank','Put options in order.','A travel app can predict trip times and show the fastest route first.',lbl(250,52,'1. Train · 18 min',31,gold)+lbl(250,107,'2. Bus · 25 min',31,paper)],
 ['Generate','Make something new.','The model can suggest either ending. It hasn’t seen the door.',lbl(250,55,'The door is …',32,paper)+lbl(250,110,'open     /     shut',32,gold)]
 ];
 return block(pick(jobs.map(t=>t[0]),'i',i,'','Change the job')+diagram('500 150',['A circle given the label Circle','The sequence two, four, six with a guess of eight','The 18-minute train trip ranks ahead of the 25-minute bus trip','The door is, followed by open or shut'][i],jobs[i][3])+h2(jobs[i][1])+'<p>'+jobs[i][2]+'</p>','ink')
},{short:'What AI does',tip:'Select a job to see the kind of answer it gives.',more:para('A model is a mathematical representation that turns inputs into outputs. In machine learning, it learns patterns from data. One product can use several models.','These are illustrated outputs. A visible result by itself rarely tells you how it was produced. Ask which operations the system actually performed.'),refs:['definition','ml','rank']});
lesson('rules','Who makes <em>the rule?</em>','Is a dot 52 units wide small or large? It depends on who sets the cutoff.','8',()=>choices('Classify the same dot',[
 ['Written rule','Large','A person sets the cutoff at 50. Our dot is 52, so it counts as large.'],
 ['Learned pattern','Small','The model learns a cutoff of 53 from labeled examples. Our dot is still 52, so it counts as small.']
]),{short:'Rules and learning',tip:'Switch to Learned pattern. Watch the label change.',more:para('Automation alone does not establish that something uses AI. A simple fixed rule can run automatically. Some AI systems reason over human-written knowledge. Others learn from examples. A product can combine these approaches.','An algorithm is a procedure. People choose the data, the goal and the training algorithm. Decisions about what counts as success affect what a model learns.'),refs:['ml','past']});
function fitSize(sample){
 const d=[[15,0],[25,0],[40,0],[66,1],[78,1],[88,1]];
 if(sample)d.push([56,sample===1?0:1]);d.sort((a,b)=>a[0]-b[0]);
 const choices=d.slice(1).map(([x],n)=>(x+d[n][0])/2);
 const score=cut=>d.filter(([v,label])=>Number(v>=cut)===label).length;
 const cut=choices.reduce((a,b)=>score(b)>score(a)?b:a);
 return {d,cut};
}
lesson('train','Train a <em>tiny model.</em>','The model learns where to draw the line between small and large.','8',()=>{
 const k=st.label??0,m=fitSize(k),x=v=>18+v*4.60,n=st.probe??58,answer=n>=m.cut?'Large':'Small';
 const dots=m.d.map(([v,y])=>'<circle cx="'+x(v)+'" cy="91" r="'+(v/7+4)+'" fill="'+(y?gold:mint)+'"/>'+lbl(x(v),63,v+'',19,y?gold:mint)).join('');
 return block(kicker('Training labels · dot size')+
 pick(['Original','56 is small','56 is large'],'label',k,'','Change the training examples')+
 diagram('500 178','Learned cutoff '+m.cut+'. Test size '+n+'.',lbl(18,23,'Small',20,mint,'start')+lbl(481,23,'Large',20,gold,'end')+'<path stroke="#62738c" stroke-width="2" d="M18 91H480"/>'+dots+'<path stroke="#ffffff" stroke-dasharray="5 4" stroke-width="2.5" d="M'+x(m.cut)+' 30v85"/>'+lbl(x(m.cut),22,'Cutoff '+m.cut,20,paper)+'<path d="M'+x(n)+' 112l10 16h-20Z" fill="white"/>'+lbl(x(n),156,n+'',21,paper))+
 '<div class="topline"><span class="modeloutput"><span class="cap">Test size '+n+'</span><b>'+answer+'</b></span>'+pick(['38','58','74'],'probe',[38,58,74].indexOf(n),'mini','Try a different size',i=>select('probe',[38,58,74][i]))+'</div>'+
 '<p class="small">The model calls sizes '+m.cut+' and up “large.” '+(k===0?'Try adding size 56.':'The cutoff moved from 53 to '+m.cut+'.')+'</p>','ink train')
},{short:'Train a tiny model',tip:'Select “56 is small.” Watch the cutoff move and the prediction for 58 change.',more:para('Training sets the cutoff. Using that cutoff to classify a new dot is called inference. This classifier uses size as its only input. A label is the category supplied with an example. The drawing represents the order of sizes. The numbers drive the model.','The code tests the midpoint between each neighboring pair of training sizes. It keeps the cutoff with the most correct predictions, taking the first in a tie. The original gap is between 40 and 66. Halfway is 53.','Label 56 as small and the cutoff becomes 61. The same test size of 58 now falls below it. Changing a test size alone leaves the learned cutoff unchanged.'),refs:['ml','trees']});
lesson('test-data','Will it work on <em>new data?</em>','Every training circle was dark. Every training square was light. The model learned to use color.','8–9',()=>{
 const i=st.i??0,points=i?[[0,0],[1,0],[0,1],[1,1]]:[[0,0],[0,0],[1,1],[1,1]];
 return block(pick(['Training data','New data'])+'<div class="shapeTest">'+points.map(([a,b],n)=>'<div><i role="img" aria-label="'+(b?'Light ':'Dark ')+(a?'square':'circle')+'" style="border-radius:'+(a?0:50)+'%;background:'+(b?'#fad785':navy)+';width:'+(n%2?2.7:2.1)+'em"></i><span>'+(b?'Square':'Circle')+'</span><strong class="'+(a===b?'hit':'miss')+'">'+(a===b?'Right':'Wrong')+'</strong></div>').join('')+'</div>'+note(i?'2 of 4 correct.':'4 of 4 correct.',i?'The dark square and light circle fooled it.':'The shortcut works on these training examples.',i?'amber':'ok'))
},{short:'Testing new data',tip:'Select New data. Compare each shape with the model’s guess below it.',more:para('Generalization means doing well on examples beyond the training set. A useful test includes conditions that reveal weaknesses. Include light and dark shapes in each group, then check again on new examples.','If you use test results to improve the model, reserve other examples for an independent check. Four shapes illustrate a problem. They cannot establish how often a real system will fail.','When one group faces more errors, the result can be unfair. Look at which cases were missed and how affected people could correct the record.'),refs:['test','ml']});
function markPattern(x0,y0,kind=0){
 return Array.from({length:49},(_,n)=>{
 const x=n%7-3-x0, y=Math.floor(n/7)-3-y0;
 return Number(Math.max(Math.abs(x),Math.abs(y))<=3&&(kind===0?x*y===0:Math.abs(x)===Math.abs(y)))
 });
}
function nearestMark(pic,more){
 const samples=[[markPattern(0,0),0],[markPattern(0,0,1),1]];
 if(more)samples.push(more);
 const dist=samples.map(([bits,v])=>bits.filter((b,k)=>b!==pic[k]).length);
 const closest=Math.min(...dist);
 const wins=samples.filter((s,i)=>dist[i]===closest).map(s=>s[1]);
 const label=wins.every(v=>v===wins[0])?['Plus','X'][wins[0]]:'Tie';
 return {samples,dist,closest,label};
}
function pixelInfo(){
 const {label,dist,closest,samples}=nearestMark(st.bits,st.example);
 const cards=samples.map(([a,k],i)=>'<div class="miniMark '+(dist[i]===closest?'closest':'')+'"><div aria-hidden="true">'+a.map(b=>'<i class="'+(b?'active':'')+'"></i>').join('')+'</div><span>'+(i===2?'Added ':'')+(k?'X':'Plus')+'<br><b>'+dist[i]+' different</b></span></div>').join('');
 return '<div>'+kicker('Training examples')+'<div class="templates">'+cards+'</div></div><div class="markresult">'+kicker('Prediction')+'<b>'+label+'</b></div>'
}
lesson('pixel-lab','Can you <em>fool a classifier?</em>','The model compares squares in the same positions. Moving a plus sign can make it look more like an X to the model.','8',()=>{
 // Use the same grid for rendering, editing and saving, including the first draw after Reset.
 if(!st.bits)st.bits=markPattern(1,1);
 const bits=st.bits,empty=bits.every(v=>!v);
 return block('<div class="topline">'+kicker('Draw on the grid')+resetButton('Reset')+'</div>'+
 '<div class="pixelarea"><div class="pixelpad" role="group" aria-label="Pixel drawing. Select a square or use arrow keys and space.">'+bits.map((b,k)=>'<button class="'+(b?'active':'')+'" tabindex="'+(k===(st.focusCell??0)?0:-1)+'" data-cell="'+k+'" aria-label="Row '+(1+Math.floor(k/7))+', column '+(1+k%7)+'" aria-pressed="'+!!b+'"></button>').join('')+'</div><div id="pixelinfo">'+pixelInfo()+'</div></div>'+
 '<div class="pixcontrols">'+act(ico('plus',16)+'Add as Plus',()=>{st.example=[st.bits.slice(),0]},'action',empty?'disabled':'','addEx')+
 act('New test',()=>{st.bits=markPattern(2,1)},'plain','','tryEx')+
 act('Clear grid',()=>{st.bits=Array(49).fill(0)},'plain','','clearGrid')+'</div>'+
 '<p id="pixelhint" class="small weak">'+pixelHint()+'</p>','pixelboard');
},{tip:'Select Add as Plus, then New test. Does it recognize the next plus sign?',short:'Drawing lab',tags:'drawing grid nearest neighbor machine learning supervised classification errors pattern shape',more:'<p>This is a working nearest-neighbor classifier. A 7 × 7 drawing becomes 49 on/off values. The distance to an example is the number of different values. Smaller wins. Equal distances across labels produce a tie.</p><p>The first drawing differs from the centered plus in 20 squares and the centered X in 18. The algorithm can compare square positions. It cannot tell what you meant to draw. Add this drawing with its label, then choose New test. The new plus differs from the added example in 11 squares, so the prediction changes.</p><p>This learning method stores an example instead of adjusting weights. It always compares against the two original patterns and at most one added example, which you can replace. Try giving it a bad label. It can still be confidently wrong on unfamiliar drawings. Reset restores the two originals. Nothing leaves this page.</p>',refs:['ml','test'],related:'train test-data networks'});
function pixelHint(){
 const bits=st.bits;
 if(!bits.some(v=>v))return 'Even a blank grid gets a prediction. Tap squares to draw.';
 if(st.example&&bits.join('')===st.example[0].join(''))return 'The model has seen this exact drawing. Select New test to try another one.';
 if(st.example&&bits.join('')===markPattern(2,1).join('')&&st.example[0].join('')===markPattern(1,1).join(''))return 'One training example changed the prediction for a new drawing.';
 if(st.example)return 'Draw a new shape to test it against all three examples.';
 return 'The closest match has the fewest squares that differ.';
}
function pixelInput(el){
 const k=+el.dataset.cell;
 st.bits[k]=1-st.bits[k];st.focusCell=k;
 el.classList.toggle('active',!!st.bits[k]);el.setAttribute('aria-pressed',!!st.bits[k]);
 qs('#pixelinfo').innerHTML=pixelInfo();qs('#pixelhint').textContent=pixelHint();
 (qs('.labAnnounce')||qs('#announce')).textContent='New prediction. '+qs('#pixelinfo').innerText;
 qs('.pixcontrols .action').disabled=!st.bits.some(v=>v);
}
function focusPixel(k){
 const target=qs('[data-cell="'+k+'"]');if(!target)return;
 st.focusCell=k;qa('[data-cell]').forEach(el=>el.tabIndex=el===target?0:-1);target.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-cell]');if(!b)return;
 focusPixel(+b.dataset.cell);pixelInput(b);
});
document.addEventListener('keydown',e=>{
 let el=e.target.closest('[data-cell]');if(!el||!e.key.startsWith('Arrow'))return;
 const k=+el.dataset.cell,d={ArrowRight:k%7<6?1:0,ArrowLeft:k%7?-1:0,ArrowUp:-7,ArrowDown:7}[e.key];
 e.preventDefault();if(d)focusPixel(k+d);
});
lesson('networks','What does a <em>neural network</em> learn?','A neural network learns how strongly to weigh each clue. Here, Input A can count for one point or two.','8',()=>{
 const a=st.inputA??1,b=st.inputB??0,w=st.weight??2,sum=a*w+b,pass=sum>=2;
 const wire=(y,y2,strength,on)=>'<path d="M120 '+y+'L232 '+y2+'" stroke="'+(on?gold:'#75829b')+'" stroke-width="'+(strength===2?6:3)+'"/>';
 return block(kicker('One unit · Two inputs')+
 diagram('500 182','Input A contributes '+a*w+'. Input B contributes '+b+'. Total '+sum+'. '+(pass?'On':'Off')+'.',wire(47,87,w,a)+wire(135,95,1,b)+
 '<path d="M300 91h75" stroke="'+(pass?mint:'#75829b')+'" stroke-width="5"/><circle cx="264" cy="91" r="38" fill="'+gold+'"/>'+
 lbl(264,101,sum,32,navy)+lbl(264,157,'Total',17,paper)+lbl(4,37,'Input A',18,paper,'start')+lbl(4,65,a?'On · 1':'Off · 0',16,mint,'start')+lbl(4,126,'Input B',18,paper,'start')+lbl(4,153,b?'On · 1':'Off · 0',16,mint,'start')+lbl(178,41,'× '+w,20,gold)+lbl(178,155,'× 1',20,gold)+lbl(439,88,pass?'On':'Off',20,mint)+lbl(439,114,'2 or more?',15,paper))+
 '<div class="netctrl">'+act('Input A '+(a?'on':'off'),()=>st.inputA=1-a,a?'action':'plain','aria-pressed="'+!!a+'"','inputA')+act('Input B '+(b?'on':'off'),()=>st.inputB=1-b,b?'action':'plain','aria-pressed="'+!!b+'"','inputB')+act('Weight A ×'+w,()=>st.weight=3-w,'plain','','weight')+'</div>'+
 '<p class="small">'+a+' × '+w+' + '+b+' × 1 = <b>'+sum+'</b>. '+(pass?'This unit fires.':'This unit stays off.')+'</p>','ink')
},{short:'Neural networks',tip:'Change Weight A, then turn on Input B. The unit turns on at 2 points.',more:'<p>This diagram lets you set a weight by hand. The threshold of two is part of the example. In a trained network an algorithm compares predictions with a target, measures error and adjusts many weights. Training repeats across examples.</p><p>A unit combines weighted values and applies a function to the result. Here that function gives one above a threshold and zero below it. Many real networks use smoother functions or pass through a range of positive values. Outputs from one layer feed other units. A deep network has multiple layers that can combine simple patterns into more complex ones.</p><p>The example starts with two clues we supplied. A model with many layers can learn useful features from its training data.</p>',tags:'deep learning algorithm loss training weights parameters layers nodes',refs:['neural','ml']});
lesson('history','How do systems <em>learn?</em>','Compare four approaches from AI history. They can work together in one system.','8',()=>block(trail([
 ['1950s · Rules and reasoning','The 1956 Dartmouth project helped name the field. Researchers explored how computers could reason with rules.'],
 ['1959 · Machine learning','Arthur Samuel described how a checkers program learned from past games. The same idea lets a filter learn from labeled messages.'],
 ['2012 · Deep learning','AlexNet used many layers to learn which combinations of visual clues help identify an image.'],
 ['2017 · Transformers','Transformers connect clues across a passage. Many language models use them to generate text.']
 ])),{short:'Four approaches to AI',tip:'Open each item to see what the approach made possible.',more:para('These are overlapping developments. Generative methods existed before Transformers, and learning research began early. A system may apply human rules to the output of a trained model. Its capability on one task gives limited evidence of its ability to handle another.'),refs:['history','past','trans']});
// The same ordinary-text vocabulary powers the example and the free-form input.
const spaceMark='<span class="spaceMark" aria-label="space">·</span>';
const tokenNumber=id=>'<span class="tokenNumber" data-token-id="'+id+'"><span class="sr">Token ID </span>'+id+'</span>';
function tokenSamples(){
 return {word:'unbelievable',sentence:writingExample(states['lit-works']?.context??0).sentence,clear:''};
}
function tokenizeForDisplay(text){
 const ids=tourTokenizer.encode(text);
 const chunks=ids.map(id=>tourTokenizer.bytes(id)),groups=[];
 const decoder=new TextDecoder('utf-8',{ignoreBOM:true});
 // Some characters span multiple byte tokens. Keep their IDs together under
 // the complete character so an emoji never becomes replacement characters.
 for(let i=0,start=0;i<chunks.length;i++){
  if(i+1<chunks.length&&(chunks[i+1][0]&0xc0)===0x80)continue;
  const bytes=i===start?chunks[i]:Uint8Array.from(chunks.slice(start,i+1).flatMap(part=>[...part]));
  const piece=esc(decoder.decode(bytes)).replaceAll(' ',spaceMark).replaceAll('\n','<span aria-label="line break">↵</span>').replaceAll('\t','<span aria-label="tab">⇥</span>');
  groups.push('<span class="tokenPair"><bdi>'+piece+'</bdi><span class="tokenNumbers">'+ids.slice(start,i+1).map(tokenNumber).join(' ')+'</span></span>');
  start=i+1;
 }
 return {count:ids.length,html:groups.join('')||'<span class="tokenEmpty">Type above to see the pieces.</span>',multi:groups.length!==ids.length};
}
function tokenCountText(n){return n===1?'1 token':n+' tokens'}
function tokenLegend(text,multi){
 const keys=[];
 if(text.includes(' '))keys.push(spaceMark+' marks a space');
 if(text.includes('\n'))keys.push('↵ marks a line break');
 if(text.includes('\t'))keys.push('⇥ marks a tab');
 if(multi)keys.push('Some characters need more than one token');
 return keys.join('. ')+(keys.length?'.':'');
}
function tokenActivity(){
 const sample=tokenSamples().word,{count,html,multi}=tokenizeForDisplay(sample);
 return '<div class="tokenEditor"><div class="tokenField"><label for="tokenInput">Type a word or sentence</label><span id="tokenLimit">'+sample.length+' / 500</span></div>'+
 '<textarea id="tokenInput" rows="2" maxlength="500" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" dir="auto" placeholder="Enter your text here">'+esc(sample)+'</textarea>'+
 '<div class="tokenSamples"><button type="button" data-sample="word" aria-pressed="true">Word</button><button type="button" data-sample="sentence" aria-pressed="false">Sentence</button><button type="button" data-sample="clear">Clear</button></div>'+
 '<div class="tokenStats"><strong id="tokenCount" role="status" aria-atomic="true">'+tokenCountText(count)+'</strong><span id="tokenLegend">'+tokenLegend(sample,multi)+'</span></div>'+
 '<div id="tokenOutput" aria-label="Token pieces and IDs">'+html+'</div></div>';
}
function refreshTokens(input){
 const {count,html,multi}=tokenizeForDisplay(input.value);
 qs('#tokenCount').textContent=tokenCountText(count);
 qs('#tokenLimit').textContent=input.value.length+' / 500';
 const samples=tokenSamples();
 for(const button of qa('.tokenSamples [aria-pressed]'))button.setAttribute('aria-pressed',String(input.value===samples[button.dataset.sample]));
 qs('#tokenOutput').innerHTML=html;
 qs('#tokenLegend').innerHTML=tokenLegend(input.value,multi);
}
document.addEventListener('input',e=>{
 if(e.target.id==='tokenInput')refreshTokens(e.target);
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('.tokenSamples [data-sample]');
 if(!btn)return;
 const input=qs('#tokenInput');
 input.value=tokenSamples()[btn.dataset.sample];refreshTokens(input);
 if(!input.value)input.focus();
});
lesson('tokens','See your tokens','Each piece of text has a number called a token ID.','8',tokenActivity,{
 short:'Try the tokenizer',tags:'tokenizer LLM embedding number subword prompt context next token prediction generation',
 more:'<p>A tokenizer turns text into a sequence of IDs. Each ID points to a learned list of numbers called an <b>embedding</b>. The model uses those representations in context to estimate which token might come next. The size of an ID says nothing about its likelihood.</p>'+
 '<p>The Tour uses four invented sentences per verb. It divides the number of times each ending appears by four and picks the higher percentage. These percentages apply only to this example.</p><p>During training, an LLM adjusts its internal weights to learn patterns. During inference, it uses those weights and the current context to estimate probabilities across its vocabulary. It can choose the most likely token or sample from several possibilities. The period is a separate prediction.</p>'+
 '<p>This tool uses OpenAI’s <b>o200k_base</b> vocabulary on this device. Other tokenizers can split the same text differently. Spaces count too. A dot marks a space, ↵ a line break and ⇥ a tab.</p>',
 refs:['tokenizer','tokenVocab','language','context','decoding']
});
lesson('attention','How does <em>context</em> help?','A model can use words elsewhere in a sentence to work out what “light” means.','8',()=>{
 const i=st.i??0;
 return block(pick(['No clue','Add “carry”','Add “see”'])+'<div class="phrase context">'+['It was <b>light</b>.','The bag was <b>light</b> enough to <span class="used">carry</span>.','It was <b>light</b> enough to <span class="used">see</span>.'][i]+'</div><p>'+['Does “light” refer to weight or brightness?','“Carry” suggests the bag weighs very little.','“See” points to brightness. The same word now has a different meaning.'][i]+'</p>','ink')
},{short:'Context and attention',tip:'Add “carry” or “see.” How does the meaning change?',more:para('These highlights illustrate clues a person can notice. They do not report a model’s internal attention scores.','Self-attention calculates how much information to draw from other token positions. Many layers can combine these signals. The context window limits how much information a model can use in a request. Earlier turns may be left out.'),refs:['trans','context']});
lesson('training-or-chat','Did my correction <em>train it?</em>','You tell a chatbot, “Keep answers short.” Why might it answer more briefly next time?','8',()=>choices('What changed?',[
 ['This chat','It can see the request.','The app can include your request when it asks the model for the next reply.'],
 ['Later chats','The app might remember.','Some apps can save your preference and include it in future requests.'],
 ['Training','Training changes the model.','Training adjusts model weights using examples. A shorter reply alone doesn’t show that training happened.']
]),{short:'Context and training',tip:'Compare what can change in a chat, across chats and during training.',more:para('In language model training, a model can predict the next token from earlier text. Comparing the prediction with the actual next piece provides a signal for adjusting weights. The text supplies many targets.','A familiar answer alone cannot tell you what the product retained or used in training. Check settings and school approval before entering any information.'),refs:['language','context']});
lesson('images','How can AI <em>make an image?</em>','A diffusion model starts with noise. The prompt guides it as it removes noise in small steps.','8, 10',()=>{
 let t=st.i??0,cells='',seed=21;
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let y=0;y<24;y++)for(let x=0;x<56;x++){
  const v=(x-27.5)**2+(y-11.5)**2<80?gold:'#365588',noise=[navy,gold,paper,'#365588'][Math.floor(random()*4)];
  cells+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+(random()<[1,.34,0][t]?noise:v)+'"/>';
 }
 return block(kicker('Prompt · A yellow circle on blue')+diagram('56 24',['Random colored squares','A yellow circle among noisy squares','A yellow circle on blue'][t],cells,'pixelstudy')+pick(['Noise','Refine','Result'],'i',t,'','Illustrated stages of diffusion')+'<p>'+['Random values provide the starting point.','The rough shape of a circle begins to emerge.','Does the result match the requested shape and colors?'][t]+'</p>','ink')
},{short:'Image generation',tip:'Select Refine, then Result. This illustration uses a fixed drawing.',more:para('During training, noise is added to examples and a model learns how to estimate and remove noise. A latent diffusion system works on a compact numerical representation and then decodes it into an image. In actual generation there is no finished target picture hidden in the noise.','A multimodal system can work with different types of input, such as images and text. Generated material should never be presented as evidence of a real event.'),refs:['synth','ml']});
lesson('product','Model or <em>app?</em>','A model writes a reply. The app can also search, calculate or change a file.','8, 14, 15',()=>block(trail([
 ['Generate a reply','Check important claims against independent evidence.'],
 ['Retrieve a source','Open the original. Does the passage support the summary?'],
 ['Run a calculation','Check the numbers and the operation the app sent to the calculator.'],
 ['Take an action','Set limits in advance. Open the file and inspect the change.']
 ])),{short:'Model and product',tip:'Open an action to see what to check.',more:para('A product can combine instructions, retrieved documents, prior messages and saved information. It may act on an output using a connected tool, then repeat the process.','Limit access, keep a copy and set a stopping point. A report that something changed is a reason to inspect the result. Stop and report unauthorized actions.'),refs:['retrieval','language']});
lesson('plausible','Can it sound right <em>and be wrong?</em>','A single reply can mix facts, mistakes and guesses.','8, 15',()=>{
 const i=st.i??0;
 return block(kicker('Sample AI reply')+quote('There are four circles. All are blue. They were drawn yesterday.')+pick(['See original','Check claims','Correct reply'])+
 (i===0?diagram('400 88','Four circles. Three blue and one orange. No date.',[0,1,2,3].map(n=>'<circle cx="'+(62+n*92)+'" cy="44" r="31" fill="'+(n===2?'#d96a13':'#2964c4')+'"/>').join('')):i===1?rows([['Supported','Four circles.'],['Contradicted','“All are blue.” One is orange.'],['Unknown','There is no date.']],'compact'):note('Checked.','There are four circles. Three are blue and one is orange. The date is unknown.','ok')))
},{short:'Checking an answer',tip:'Compare the reply with the picture. Select Check claims, then Correct reply.',more:para('Predicting likely text and verifying facts are different operations. A plausible invented or unsupported detail is often called a hallucination. Even a link may be invented or misread.','Open the original. Keep the supported parts, correct errors and leave unknowns open. Test the revised answer against the source once more.'),refs:['falsehoods','language']});
lesson('ranking','Which trip <em>comes first?</em>','A travel app predicts trip times. How it ranks the trips depends on what matters to the rider.','8–9',()=>{
 const i=st.i??0,trips=[['Train',18,10],['Bus',25,2]].sort((a,b)=>a[i+1]-b[i+1]);
 return block(kicker('Two sample trips · Sort by')+
 pick(['Fastest','Least walking'],'i',i,'','Choose how to rank the trips')+
 steps(trips.map(([name,total,walk])=>'<span><b>'+name+'</b> · '+total+' min total<br>'+walk+' min walking</span>'))+
 '<p>'+(i?'The bus saves 8 minutes of walking. You arrive 7 minutes later.':'The train saves 7 minutes overall. You walk 8 minutes longer.')+'</p>','ink')
},{short:'Ranking and bias',tip:'Select Least walking. Which trip moves up? Who might prefer it?',more:para('These are made-up travel times. The total includes walking. The sorting rule here is simple. A real app may combine several predictions and preferences.','A rider who finds walking difficult could miss the better option if the app showed only the fastest trip. To check for bias, look for repeated patterns across trips and ask who gets left out.'),refs:['rank','test']});
lesson('challenge-system','Who can <em>change it?</em>','A filter keeps sending real messages to spam. What can you do about it?','9–10',()=>choices('Choose your role',[
 ['I received it','Check the filter.','Look in spam. If you confirm the message belongs in your inbox, mark it as “Not spam.”'],
 ['I sent it','Ask for a review.','Tell the person who manages the filter which messages went missing and when.'],
 ['I manage the filter','Test a change.','Try a revised rule on fresh examples. Check whether it lets real messages through and still catches spam.']
]),{short:'Challenging a result',tip:'Switch roles to see who can spot the problem, report it or test a fix.',more:para('A useful correction names the problem, the people affected, the evidence and a person with authority to act. Check that a change helps in more than one situation. Set a point at which a person must take over.')});
