'use strict';
chapter('The Pathway','Demonstrate the same judgment with less guidance.');
screen('path','From Permit to License',()=>'<div class="spread"><div>'+
 head('In school · The AI Production License Pathway','From Permit to License','You can use the Framework anywhere. In a classroom, the Pathway gives you a way to demonstrate those skills.','xl')+
 '<p class="strong">Practice with guidance. Then work independently with AI, without it and when you get to choose.</p><div class="pathLinks"><button data-panel="resources">Classroom resources</button><a href="#finish">Skip to the takeaway</a></div></div>'+cards('stackcards')+'</div>','path','inv');
const stops=[
 ['Build foundations','AI Curious','Explain how AI works. Show all four habits on your own. Pass the privacy and assignment checks and make a plan.'],
 ['Check access','Before live use','Before you use AI, the school must confirm the tool, account, permissions, supervision and a private way to submit work.'],
 ['Guided practice','Earn the AI Permit','Practice with guidance. Your teacher checks your plan, foundations and three distinct successes per Mode.'],
 ['Show independence','License Track','Rehearse, then lead a project using all five Modes. Pass the verification challenge during the project. Then pass three fresh tasks.'],
 ['Independent use','Within approved limits','The teacher awards the License for a specific class or domain and approved setup. Assignment limits still apply.']
];
function routeMap(){
 const i=st.stop??0;
 return '<div class="map"><div class="zone zp"><span class="zname">'+badgeImg('permit')+'Permit Track</span></div><div class="zone zl"><span class="zname">'+badgeImg('license')+'License Track</span></div><div class="roadwrap" aria-hidden="true">'+roadDrawing+'</div><span class="gate"><b>Teacher<br>decides</b></span>'+
 stops.map(([title],j)=>act('<b>'+(j+1)+'</b>',()=>st.stop=j,'pin'+(j>2?' l':''),'style="--x:'+(10+20*j)+';--y:'+(j%2?64:36)+'" aria-label="'+title+'" aria-pressed="'+(j===i)+'" tabindex="-1"','pin'+j)).join('')+'</div>'+
 '<div class="stopTabs" role="group" aria-label="Pathway checkpoints">'+stops.map(([name,subtitle],j)=>act('<i>'+(j+1)+'</i><b>'+name+'</b><small>'+subtitle+'</small>',()=>st.stop=j,'stopBtn','aria-pressed="'+(j===i)+'"','route'+j)).join('')+'</div>'+
 '<div class="mapReadout" tabindex="-1"><b>'+(i+1)+'</b><p>'+stops[i][2]+'</p></div>';
}
screen('path-route','Follow the road',()=>head('The Pathway · Overview','The road to independence','Start on paper without an AI account. Choose a stop to see what’s required.')+routeMap(),'path');
screen('foundations','Before guided practice',()=>split(
 head('AI Curious · Before guided practice','Build the foundations','Start with a new case you can work through on your own. No AI account needed.')+
 aside('If access is missing, the school needs to provide another opportunity.')+explain('foundations','What the teacher checks'),
 rowset([
 ['cpu','Show AI Literacy','Explain how the system works, a likely limit and an effect on someone.'],
 ['scale','Use all four competencies independently','Frame a request, choose safe inputs, own the thinking and check a claim.'],
 ['shield','Pass both checks','The privacy gate protects information. The assignment gate keeps help within the rules and leaves the thinking to you.'],
 ['flag','Make a plan','Name the goal, audience, allowed help and check. Draft a request and explain the Mode.']
 ])),'path');
screen('permit','Earn the AI Permit',()=>{
 const i=st.permitCase??-1,missing=i!==1,m='Learning';
 return '<div class="spread"><div>'+head('Permit Track · Guided practice','What earns the AI Permit?','Meet the foundations, make a plan and show three distinct successes in each Mode during guided practice.')+
 '<p class="quietNote">Use safe inputs and permitted help. Show what you checked and why you made each choice.</p>'+explain('permit','What counts as a distinct decision?')+'</div>'+
 '<section class="card countboard"><div class="boardHead"><span>Sample record</span><strong>'+(missing?14:15)+' of 15</strong></div>'+
 modes.map(([name,job])=>'<div class="countRow" style="--hue:var(--'+name.toLowerCase()+')"><b>'+icon(name.toLowerCase())+'<span>'+name+'<small>'+job+'</small></span></b>'+[1,2,3].map(k=>'<span class="'+(missing&&m===name&&k===3?'open':'done')+'">'+(missing&&m===name&&k===3?'2 of 3':icon('check')+'<span class="sr">Success</span>')+'</span>').join('')+'</div>').join('')+
 '<div class="countChoice"><b>Which earns the last Learning check?</b>'+
 pick(['Repeat the prompt','Apply it on a new task'],'permitCase',i,'','Which earns the last Learning check?')+
 '<p class="countMessage">'+(i<0?'Choose an action to see what the teacher counts.':missing?'<b>Still 14.</b> Asking again on the same task adds no new decision.':'<b>15 of 15.</b> Your teacher confirmed that you applied the idea on a new task and explained your own decision and check.')+'</p></div></section></div>';
},'path');
screen('project','Rehearse, then work independently',()=>{
 return head('License Track · After the AI Permit','Rehearse first. Then lead.','Complete all five rehearsal steps before starting your License project.')+
 '<div class="cols c2 below projects"><section class="card c-amber"><span class="part">01 · With guidance</span><h2>Rehearse</h2><ol class="rehearsalSteps">'+
 '<li>Complete the full Production Spiral.</li>'+
 '<li>Demonstrate one AI Mode live.</li>'+
 '<li>Find and explain a key decision in your record.</li>'+
 '<li>Show a fix you made after feedback or a check.</li>'+
 '<li>Submit your evidence privately as directed.</li>'+
 '</ol></section>'+
 '<section class="card c-blue"><span class="part">02 · Independently</span><h2>Start your License project</h2><p>Take on a new, open-ended task. Write your own prompts. Only this project requires all five AI Modes together. Give each a real purpose. Explain what you checked, kept or rejected.</p>'+explain('verification-challenge','How the challenge works')+'</section></div>'+
 '<div class="oneLine">'+icon('verify')+'<span><b>Verification challenge.</b> During the project, check an unfamiliar AI reply against a new source without AI or hints. Keep what the source supports. Correct or leave out errors, explain your choices and check again.</span></div>';
},'path');
screen('submit','What to submit',()=>head('License Track · Formal project','Make the decisions visible','Use the approved private route. Show your work and the choices behind it.')+
 concepts([
  ['folder','blue','The work','Include a starting point, final work, subject evidence, sources and checks.'],
  ['list','blue','Full task record','Include the dedicated conversation and any relevant tool instructions, actions and results.'],
  ['tag','blue','Evidence Log','Index each Mode. Explain your goal, contribution, accuracy and ethics checks, decision and reasons.'],
  ['repeat','blue','Reflection','Name a limit, what AI added and one decision you would change next time.']
 ],'submitItems')+line('lock','Your log points to the complete task record. Keep other chats and account details private.'),'path');
screen('fresh','Three fresh tasks',()=>{
 const i=st.choice??-1;
 return head('License Track · After the project','Can you do it on new work?','Pass three fresh tasks after the project. The earlier verification challenge counts separately.')+
 '<div class="fresh"><ol class="tasks">'+[
 ['Without AI','Judge an AI decision','Decide what help fits a new situation and defend your choice.'],
 ['Without AI','Perform the skill','Meet the same subject standard on unfamiliar work.'],
 ['Genuine choice','Choose how to work','Choose first. Both approved AI and a realistic alternative must be available.']
 ].map(([k,a,b],j)=>'<li><span>'+(j+1)+'</span><div><small>'+k+'</small><h2>'+a+'</h2><p>'+b+'</p></div></li>').join('')+'</ol>'+
 '<section class="card choices3"><small>Task 3 · Try a choice</small><h2>Would you use AI?</h2>'+
 '<p class="choiceTask">Group 25 public questions by topic. Keep the original wording.</p>'+
 pick(['Use AI','Work without AI'],'choice',i,'','Choose how to group the questions')+
 '<div class="showchoice">'+(i<0?'Try either approach to see what a learner checked and fixed.':i===0?'“AI sorted faster. I checked all 25 against the originals, replaced a duplicate with the missing question and saved the full task record.”':'“I sorted by hand to keep similar topics apart. I checked all 25 against the originals and moved a bus fare question from Routes to Costs.”')+'</div>'+
 '<p class="standard"><b>Either choice can pass.</b> Explain the tradeoff, do the work and check it.</p></section></div>';
},'path');
screen('decision','The teacher’s decision',()=>{
 const i=st.review??0;
 const criteria=[
 ['Permit, rehearsal, eligibility and approved access confirmed','Approved access is missing for the choice task'],
 ['Complete project evidence and the subject goal met'],
 ['Nine Independent ratings across five Modes and four competencies, including the verification challenge','Verification needs a fresh independent attempt'],
 ['Privacy and assignment gates both passed'],
 ['Three fresh tasks passed separately','Two passes. Genuine choice is still unobserved']
 ];
 const tally=criteria.map(([yes,open],j)=>{
  const gap=i===1&&j===2||i===2&&(j===0||j===4);
  return '<li class="'+(gap?'needs':'met')+'">'+icon(gap?'pause':'check')+'<span><span class="sr">'+(gap?'Open. ':'Met. ')+'</span>'+(gap?open:yes)+'</span></li>';
 }).join('');
 return '<div class="spread"><div>'+head('License Track · Teacher review','What earns the License?','The teacher checks every requirement. Each one must be met.')+
 '<ul class="reviewList">'+tally+'</ul>'+explain('decision','See the nine criteria and retry rules')+'</div>'+
 '<section class="card reviewBox">'+kicker('Choose what happened')+pick(['All met','Hint gave the answer','No AI access'],'review',i,'','Change the evidence')+
 '<h2>'+['Ready','Needs another attempt','Pause'][i]+'</h2><p>'+['The teacher awards the License and records where it applies, the approved setup, the evidence and the review date.','The hint supplied the judgment being tested. Keep the valid work. Retry verification on a new case.','Without AI access, there was no real choice. Record “Not observed” and offer the task again with both options.'][i]+'</p></section></div>';
},'path');
screen('scope','Using the License',()=>split(
 head('Independent use · Within approved limits','What changes with a License?','You can work more independently in the setting your teacher assessed. Each assignment sets its own limits.')+
 aside('In a new subject, show what you know and how you make decisions there. Wait for approval before using a new tool feature.')+explain('finish','Scope, review and earlier evidence'),
 rowset([
 ['check','Teacher allows AI','Follow the stated actions, timing and input limits. Choose less help when the task allows it.','ok'],
 ['pause','Pulled over','Pause and explain a decision, what you checked and why. A routine check is a chance to show your thinking.','warn'],
 ['ban','Road closed','Complete the specified work without prohibited AI help. Keep approved access supports that preserve the assessed skill.','amber']
 ])),'path');
screen('finish','Your next decision',()=>'<div class="center narrow">'+
 head('Take it with you','What will I do myself, where could AI help, and how will I check the result?')+
 '<section class="takeExample"><h2>One example · Writing instructions</h2><ol>'+
 [['pen','My part','I write the steps in my own words.'],['cpu','AI’s part','I ask AI to flag steps a reader might find confusing.'],['users','My check','I watch someone try the steps, then fix what didn’t work.']].map(([id,label,body])=>'<li><b>'+icon(id)+label+'</b><p>'+body+'</p></li>').join('')+
 '</ol></section>'+
 '<p class="licenseMeaning">In the assessed class and approved setup, the AI Production License establishes that a learner can work independently <mark>with AI</mark>, independently <mark>without AI</mark>, and independently <mark>decide between the two</mark>.</p>'+
 '<div class="finishLinks"><a href="#together">Revisit the Framework</a><button data-panel="resources">Classroom resources</button></div></div>','wrap');
