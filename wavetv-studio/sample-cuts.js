const cuts={
 'fall-market':['One morning at the makers’ market','Final cut · 2:34',['Wide: Doors open on the market.','Close-up: A price tag lands next to the first piece.','Interview: The maker explains why they started.','Reaction: The first customer walks away with a piece.']],
 'fall-sound':['The sound behind the show','Final cut · 2:16',['Open on the sound alone. The image stays black.','Reveal: Hands make the effect on the Foley table.','Interview: Why this sound works better than the real one.','Payoff: Play the scene with the finished sound.']],
 'fall-vox':['One thing I’m looking forward to','Final cut · 0:58',['Show the question, then cut to the shortest answer.','Build the mood with two contrasting answers.','Let one person explain the reason behind their answer.','End on the most surprising response.']],
 'fall-ad':['Come make something','Final cut · 0:30',['A blank sheet slides into frame.','Quick cuts pass the page through three artists.','Reveal the finished poster.','Hold the club details and call to action.']],
 'winter-library':['Library after the bell','Rough cut · 0:31',['Close-up: The document is blank.','Match cut: A book title appears on screen and on the shelf.','The librarian explains how to narrow the search.','End card: After-school hours and where to go.']],
 'winter-ice':['Pause before you post','Review cut · 0:43',['An anonymous preview fills the frame.','Watch a staged screenshot travel from phone to phone.','A hand pauses above the share button.','End card: Ask before you share.']],
};
const shot=cuts[location.hash.slice(1)];
if(shot){document.querySelector('#title').textContent=shot[0];document.querySelector('#detail').textContent=shot[1]+' · Illustrated as a shot sequence; no student footage.';for(const item of shot[2]){const li=document.createElement('li');li.textContent=item;document.querySelector('#story').append(li);}}
