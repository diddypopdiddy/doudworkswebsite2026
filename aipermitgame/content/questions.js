/*
 * AI ROAD TEST: PERMIT DRIVE - RED LIGHT QUESTION CARDS
 * ----------------------------------------------------
 * These cards appear when the driver stops at a RED LIGHT.
 * They are situational "What would you do?" checks. A correct answer
 * earns one permit credit in that category.
 *
 * Safe to edit: change text, add cards, remove cards.
 *   category : "prompting" | "privacy" | "verification" | "ethics"
 *   type     : deck label for authors (e.g. "Spot It", "Use It", "Road Scenario")
 *   level    : 1 = foundation (served first), 2 = applied (mixed in once a category has a credit)
 *   options  : exactly 4 choices. Order is shuffled in-game, so write them in any order.
 *   answer   : index (0-3) of the correct option in the list
 *   reason   : the quick reason shown after answering (right or wrong)
 *   exhibit  : optional {kind, label, content} shown above the question
 *              kind is "prompt", "record", "headline" or "photo"
 *
 * Sources: "AI Road Test - Card Deck Designer Handoff.xlsx" (Spot It + Use It cards)
 * and the 32-card scenario deck from the earlier AI Road Test build.
 * Local preview, Dec 2026. Answer choices revised for practice. IDs and answer indices retained.
 */
window.ROAD_TEST_QUESTIONS = [
  {
    "id": "PR-SI-01",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student types: “Make this better.” What is the biggest problem with this prompt?",
    "options": [
      "It leaves “better” undefined.",
      "It sets too many editing rules.",
      "It asks for a final grade.",
      "It specifies a new audience."
    ],
    "answer": 0,
    "reason": "AI needs to know what kind of improvement the student wants."
  },
  {
    "id": "PR-SI-02",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student prompts: “Write my entire book report so I can turn it in.” What is the main problem?",
    "options": [
      "The prompt leaves out the word count.",
      "AI would do the student’s work.",
      "It skips the author’s background.",
      "The prompt lacks a sample report."
    ],
    "answer": 1,
    "reason": "A responsible prompt should support thinking, not pretend AI-generated work is the student’s own."
  },
  {
    "id": "PR-SI-03",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student asks, “Tell me about the Civil War.” Which details would best focus the response for a class assignment?",
    "options": [
      "A list of suggested search terms.",
      "An exact number of paragraphs.",
      "A focus, audience and format.",
      "The title of a textbook."
    ],
    "answer": 2,
    "reason": "The topic is broad, so AI needs a clearer purpose."
  },
  {
    "id": "PR-SI-04",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student asks for ten essay sources but tells AI to leave out titles, authors and links. What is the main problem?",
    "options": [
      "Ten sources will guarantee a balanced essay.",
      "A shorter list would be easier to read.",
      "The prompt limits the number of authors.",
      "Readers can’t check which sources AI used."
    ],
    "answer": 3,
    "reason": "Research help should include enough information for verification."
  },
  {
    "id": "PR-SI-05",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student asks: “Explain fractions.” What would make this prompt stronger?",
    "options": [
      "Name the grade and ask for examples.",
      "Ask for a full list of fraction terms.",
      "Ask for a more formal definition.",
      "Request the same explanation twice."
    ],
    "answer": 0,
    "reason": "Grade level and examples help the explanation match the learner."
  },
  {
    "id": "PR-SI-06",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student prompts: “Make my essay sound smarter so my teacher can’t tell I used AI.” What is the red flag?",
    "options": [
      "The student wants a more formal voice.",
      "The student is trying to hide AI use.",
      "The student wants feedback on style.",
      "The student wants help with revision."
    ],
    "answer": 1,
    "reason": "Prompting should match the teacher’s rules and keep the student’s ownership clear."
  },
  {
    "id": "PR-SI-07",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A student asks: “Create a study plan for math.” What information would help most?",
    "options": [
      "A list of past grades in every subject.",
      "The number of chapters in the book.",
      "Topics, test date, time and weak spots.",
      "A sample schedule from a top student."
    ],
    "answer": 2,
    "reason": "A useful plan depends on the student’s goal, timeline, and needs."
  },
  {
    "id": "PR-SI-08",
    "category": "prompting",
    "type": "Spot It",
    "level": 1,
    "question": "A prompt says: “Answer in one sentence and include three detailed examples.” What is the issue?",
    "options": [
      "It asks for three different formats.",
      "It gives no limit on length.",
      "It rules out using examples.",
      "Three detailed examples may not fit."
    ],
    "answer": 3,
    "reason": "Good prompts should give directions that can reasonably fit together."
  },
  {
    "id": "PR-UI-01",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You want to practice recalling science facts before you see the answers. Which prompt works best?",
    "options": [
      "Quiz me one at a time. Explain what I miss.",
      "Show each question with its answer so I can study.",
      "Give me the key concepts with a solved example.",
      "Write out answers for my practice sheet."
    ],
    "answer": 0,
    "reason": "Answering first gives you practice. Feedback helps you see where you got stuck."
  },
  {
    "id": "PR-UI-02",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You wrote a paragraph and want feedback without AI rewriting it for you. What should you ask?",
    "options": [
      "Show me three clearer versions of the paragraph.",
      "Flag three unclear spots. Leave the edits to me.",
      "Replace vague phrases and explain the changes.",
      "Rewrite the weakest sentence in my style."
    ],
    "answer": 1,
    "reason": "Feedback keeps the student in charge of the final writing."
  },
  {
    "id": "PR-UI-03",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "An explanation is too long and technical for your seventh-grade study sheet. Which follow-up would help most?",
    "options": [
      "Keep the same detail and add more examples.",
      "Turn every paragraph into a separate chart.",
      "Give me five bullets for a seventh grader.",
      "Add definitions throughout the answer."
    ],
    "answer": 2,
    "reason": "A clear follow-up can adjust length, format, and audience."
  },
  {
    "id": "PR-UI-04",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You have a project rubric and want to improve your draft responsibly. What should you ask?",
    "options": [
      "Write a stronger version that meets each criterion.",
      "Guess my final grade based on the first section.",
      "Rewrite the rubric to fit my current draft.",
      "Use the rubric to suggest edits and explain why."
    ],
    "answer": 3,
    "reason": "AI can help compare work to criteria while the student still revises."
  },
  {
    "id": "PR-UI-05",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You need project topic ideas but want to make your own choice. What prompt is best?",
    "options": [
      "Suggest five topics with pros and cons.",
      "Rank the ideas and plan the winning one.",
      "Choose a topic that is easy to research.",
      "Pick a topic based on what worked last year."
    ],
    "answer": 0,
    "reason": "Brainstorming gives options while leaving the decision to the student."
  },
  {
    "id": "PR-UI-06",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "AI misunderstood your assignment. What should you do next?",
    "options": [
      "Repeat the same request in a fresh conversation.",
      "Add the missing directions and ask for a revision.",
      "Ask for a longer version of the same response.",
      "Edit the assignment to fit the response."
    ],
    "answer": 1,
    "reason": "Point out the missing direction so the next attempt addresses the actual assignment."
  },
  {
    "id": "PR-UI-07",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You are learning a new vocabulary word. Which prompt helps you understand it best?",
    "options": [
      "List its closest synonyms in alphabetical order.",
      "Write a long paragraph using it several times.",
      "Define it and give an example and a non-example.",
      "Show how it is spelled in three other languages."
    ],
    "answer": 2,
    "reason": "Definition, example, and non-example build understanding."
  },
  {
    "id": "PR-UI-08",
    "category": "prompting",
    "type": "Use It",
    "level": 1,
    "question": "You want help planning a respectful school email while writing it yourself. Which prompt works best?",
    "options": [
      "Write the email and sign it as my teacher.",
      "Use the entire private chat to draft my reply.",
      "Decide who was wrong and demand an apology.",
      "Suggest a tone and outline. I’ll write it."
    ],
    "answer": 3,
    "reason": "AI can help plan tone without taking over or exposing private information."
  },
  {
    "id": "DP-SI-01",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student wants to paste a classmate’s name, grade and behavior notes into a chatbot. What is the main privacy concern?",
    "options": [
      "It exposes another student’s private details.",
      "It may leave out the other side of the story.",
      "The advice may sound too formal for a student.",
      "The AI may not recognize the grading scale."
    ],
    "answer": 0,
    "reason": "Personal student information should not be shared carelessly."
  },
  {
    "id": "DP-SI-02",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student types their school username and password into AI to ask for tech help. What is wrong?",
    "options": [
      "The password should go in a separate message.",
      "Keep passwords private even in a help chat.",
      "Only the school name needs to be hidden.",
      "The login should be sent as a screenshot."
    ],
    "answer": 1,
    "reason": "Login details can give access to accounts and private data."
  },
  {
    "id": "DP-SI-03",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student uploads a photo of friends, and school ID cards are visible. What is the privacy issue?",
    "options": [
      "A group photo hides individual identities.",
      "Only the person holding the camera is at risk.",
      "Faces and badges can identify the students.",
      "A small image keeps the printed details private."
    ],
    "answer": 2,
    "reason": "Photos can expose people and details that were not meant to be shared."
  },
  {
    "id": "DP-SI-04",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student pastes a private group chat screenshot into AI for advice. What is the main risk?",
    "options": [
      "A screenshot may change the order of replies.",
      "Cropping the time hides everyone’s identity.",
      "A private chat remains private after upload.",
      "It exposes other people’s private messages."
    ],
    "answer": 3,
    "reason": "Other people’s messages should not be shared without care and permission."
  },
  {
    "id": "DP-SI-05",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A prompt says: “My friend Jamie has anxiety and takes medication. What should I say?” What is the problem?",
    "options": [
      "It shares a friend’s health information.",
      "Only a full legal name can identify a friend.",
      "A first name makes the health details safe.",
      "Asking for advice makes disclosure acceptable."
    ],
    "answer": 0,
    "reason": "Health details are sensitive, especially when they belong to someone else."
  },
  {
    "id": "DP-SI-06",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student copies a teacher’s private feedback with the teacher’s name and another student’s name into AI. What should be changed?",
    "options": [
      "Remove just the teacher’s name from the quote.",
      "Remove identifiers and ask a general question.",
      "Keep the names but shorten the feedback.",
      "Keep the original and request an anonymous reply."
    ],
    "answer": 1,
    "reason": "Feedback can be discussed in general terms without exposing people."
  },
  {
    "id": "DP-SI-07",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student enters a class survey with student names and opinions into AI. What is the issue?",
    "options": [
      "The results may be difficult to graph.",
      "Short opinions are automatically anonymous.",
      "Names link opinions to specific students.",
      "Names are only sensitive next to test scores."
    ],
    "answer": 2,
    "reason": "Names connected to opinions can reveal personal information."
  },
  {
    "id": "DP-SI-08",
    "category": "privacy",
    "type": "Spot It",
    "level": 1,
    "question": "A student prompt includes exact birthdate, school, bus route, and after-school location. What is the concern?",
    "options": [
      "A birthdate is safe if you leave out the year.",
      "A bus number makes the school name unnecessary.",
      "School details are public so the combination is safe.",
      "Together the details can identify and locate someone."
    ],
    "answer": 3,
    "reason": "Combining details can make someone easier to identify or locate."
  },
  {
    "id": "DP-UI-01",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You want help writing an email about a problem at school. What is the safest move?",
    "options": [
      "Describe the issue without names or identifiers.",
      "Paste the email and ask AI to remove the names.",
      "Use initials and include the original class roster.",
      "Keep the email addresses but change the greeting."
    ],
    "answer": 0,
    "reason": "You can get help while still protecting privacy."
  },
  {
    "id": "DP-UI-02",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You want AI to review a scholarship essay, but the draft includes your address and phone number. What should you do first?",
    "options": [
      "Keep the address and delete the signature.",
      "Remove your address and phone number.",
      "Ask the tool to ignore the contact details.",
      "Paste the essay and then clear the chat."
    ],
    "answer": 1,
    "reason": "Contact information is not needed for writing feedback."
  },
  {
    "id": "DP-UI-03",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You want to role-play a conflict with a friend to practice what to say. What is safest?",
    "options": [
      "Change the names but include a private screenshot.",
      "Use real names and ask for a private reply.",
      "Use fictional names and a general situation.",
      "Include the exact time, class and location."
    ],
    "answer": 2,
    "reason": "The practice can work without exposing real people."
  },
  {
    "id": "DP-UI-04",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You ask AI to help debug code, but your file shows an API key. What should you do?",
    "options": [
      "Put the key in a comment above the code.",
      "Ask the tool to leave the key out of its reply.",
      "Share the file now and remove the key later.",
      "Replace the key with a placeholder first."
    ],
    "answer": 3,
    "reason": "The key can give access to a service. A placeholder lets you show how the code works without sharing the key."
  },
  {
    "id": "DP-UI-05",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "Your teacher asks the class to use AI for project planning. What is the responsible privacy step?",
    "options": [
      "Use only the approved tool as your teacher directs.",
      "Use any tool with a school sign-in option.",
      "Follow a classmate’s recommended sharing settings.",
      "Use a personal account and delete the chat later."
    ],
    "answer": 0,
    "reason": "Approved tools and rules help protect school-related data."
  },
  {
    "id": "DP-UI-06",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You’re unsure what to do about a serious health concern. What is the best next step?",
    "options": [
      "Describe the symptoms in chat and act on its first reply.",
      "Talk with a trusted adult or health professional.",
      "Use a class survey to decide what the symptoms mean.",
      "Compare chatbot replies and follow the most common one."
    ],
    "answer": 1,
    "reason": "AI is not a substitute for trusted human help in serious situations."
  },
  {
    "id": "DP-UI-07",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "You need AI to translate a note that includes names and student ID numbers. What should you do?",
    "options": [
      "Keep the IDs to match students to the translation.",
      "Use initials but leave the ID numbers in place.",
      "Use placeholders for all names and ID numbers.",
      "Send the whole note and ask for a private reply."
    ],
    "answer": 2,
    "reason": "Translation does not require identifying details."
  },
  {
    "id": "DP-UI-08",
    "category": "privacy",
    "type": "Use It",
    "level": 1,
    "question": "An AI tool asks for your password to “help you faster.” What should you do?",
    "options": [
      "Share it once and change it after the chat.",
      "Send a screenshot of the sign-in details.",
      "Use a temporary password in the chat instead.",
      "Stop and keep the password private."
    ],
    "answer": 3,
    "reason": "Legitimate help should not require you to reveal your password in a chat."
  },
  {
    "id": "VF-SI-01",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI gives you a quote from a famous person, but it does not say where the quote came from. What should you do?",
    "options": [
      "Find the exact words in a trustworthy source.",
      "Ask the chatbot to repeat the exact wording.",
      "Find a widely shared graphic with the quote.",
      "See if it sounds like that person’s writing."
    ],
    "answer": 0,
    "reason": "Quotes should be verified before being used."
  },
  {
    "id": "VF-SI-02",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI says, “Studies prove students learn better this way,” but names no study. What is the problem?",
    "options": [
      "A longer summary would establish the result.",
      "No one can tell which study to look up.",
      "The word “prove” signals a strong study.",
      "Several studies carry more weight than one."
    ],
    "answer": 1,
    "reason": "Without a study title, author or link, you can’t check who took part or what the researchers measured."
  },
  {
    "id": "VF-SI-03",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI gives a source title, but the link is broken and the title cannot be found. What is the concern?",
    "options": [
      "A broken link proves the source was deleted.",
      "The title alone confirms it was published.",
      "The citation may be wrong or invented.",
      "The paper must be behind a paywall."
    ],
    "answer": 2,
    "reason": "AI can invent or mix up source details."
  },
  {
    "id": "VF-SI-04",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI gives a population number from ten years ago for a current report. What is the issue?",
    "options": [
      "An older number is always more accurate.",
      "The figure needs more decimal places.",
      "Rounding it will make it current.",
      "The data may be too old for this report."
    ],
    "answer": 3,
    "reason": "A population can change over ten years. Look for a recent figure that covers the same place."
  },
  {
    "id": "VF-SI-05",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI summarizes a news story but gives no date, publisher or link. What do you need to verify it?",
    "options": [
      "A dated source you can check.",
      "A list of the most popular reactions.",
      "A more detailed version of the headline.",
      "An opinion about who was responsible."
    ],
    "answer": 0,
    "reason": "News should be checked against trusted, dated sources."
  },
  {
    "id": "VF-SI-06",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI says, “All experts agree,” but gives no names or evidence. What is the red flag?",
    "options": [
      "It should say “most” to become reliable.",
      "It claims agreement without any evidence.",
      "The word “experts” establishes credibility.",
      "The statement sounds too formal to be biased."
    ],
    "answer": 1,
    "reason": "Ask which experts, what evidence they used and whether other experts disagree."
  },
  {
    "id": "VF-SI-07",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI solves a math problem with steps, but the final answer seems off. What should you do?",
    "options": [
      "Ask AI to make its explanation more detailed.",
      "Check whether the result is a whole number.",
      "Check each step by solving it another way.",
      "Compare the answer with your first estimate."
    ],
    "answer": 2,
    "reason": "A polished solution can still contain a mistake. Reworking it yourself can reveal the first incorrect step."
  },
  {
    "id": "VF-SI-08",
    "category": "verification",
    "type": "Spot It",
    "level": 1,
    "question": "AI includes a line it says is from a novel, but it does not match the book. What is likely happening?",
    "options": [
      "The AI version is probably a newer edition.",
      "The story’s theme confirms the exact words.",
      "A chapter number makes the quote trustworthy.",
      "The quote may be invented or misattributed."
    ],
    "answer": 3,
    "reason": "Literary quotes should be checked against the original text."
  },
  {
    "id": "VF-UI-01",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "You are using AI to learn about a news story. What is the best next step?",
    "options": [
      "Compare the story with trusted reporting.",
      "Ask AI for a second summary in a new tone.",
      "Check which version has the most shares.",
      "Read the comments under the original post."
    ],
    "answer": 0,
    "reason": "Current events should be checked with reliable sources."
  },
  {
    "id": "VF-UI-02",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "You need a fact for an essay. What should you do before including it?",
    "options": [
      "Use the first sentence in a search preview.",
      "Verify the fact and note its source first.",
      "Ask the chatbot to rate its confidence.",
      "Copy a citation without opening the source."
    ],
    "answer": 1,
    "reason": "Reliable sourcing makes the claim checkable."
  },
  {
    "id": "VF-UI-03",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "You ask AI for research sources. What is the smartest follow-up?",
    "options": [
      "Ask AI to format each citation correctly.",
      "Ask which title best supports the essay.",
      "Open each source and check its claims.",
      "Count how many sources mention the topic."
    ],
    "answer": 2,
    "reason": "A citation can look genuine even if the article is missing or says something different."
  },
  {
    "id": "VF-UI-04",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "AI makes a surprising science claim. What is the best way to check it?",
    "options": [
      "Look for a video with lots of positive comments.",
      "Ask a second chatbot if the claim sounds possible.",
      "Ask AI to explain the claim in scientific language.",
      "Check the evidence in a trusted science source."
    ],
    "answer": 3,
    "reason": "Science claims should match reliable evidence."
  },
  {
    "id": "VF-UI-05",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "You see an AI-generated image being shared as if it is a real photo. What should you do before believing it?",
    "options": [
      "Trace the image and check independent evidence.",
      "Zoom in and accept it if the shadows look right.",
      "Check whether the caption sounds like a news report.",
      "Count how many accounts shared the same picture."
    ],
    "answer": 0,
    "reason": "Images and captions can be misleading or fabricated."
  },
  {
    "id": "VF-UI-06",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "You need the current deadline for a school program. What is the best source?",
    "options": [
      "The acceptance email from last year’s class.",
      "The current program page or school office.",
      "A screenshot of a student’s planning calendar.",
      "The date in an AI summary of the program."
    ],
    "answer": 1,
    "reason": "Deadlines change, so check the official source."
  },
  {
    "id": "VF-UI-07",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "AI says one thing and your textbook says another. What should you do?",
    "options": [
      "Choose the explanation with more detail.",
      "Use the most recent answer in the chat.",
      "Check a trusted source or ask your teacher.",
      "Blend both claims into a single statement."
    ],
    "answer": 2,
    "reason": "Conflicting information is a signal to check further."
  },
  {
    "id": "VF-UI-08",
    "category": "verification",
    "type": "Use It",
    "level": 1,
    "question": "AI gives an important statistic. What should you look for before using it?",
    "options": [
      "How often the number appears in search results.",
      "How many decimal places the statistic includes.",
      "Whether the chart looks professional.",
      "The source, date and what it measured."
    ],
    "answer": 3,
    "reason": "A percentage can mean very different things depending on who was counted, when and how."
  },
  {
    "id": "ET-SI-01",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A student asks AI to write an entire essay and turns it in as their own work. What is the main problem?",
    "options": [
      "They present AI writing as their own work.",
      "The essay may use a different writing style.",
      "The student may have skipped a grammar check.",
      "The AI may have chosen too few sources."
    ],
    "answer": 0,
    "reason": "Using AI to replace your own thinking can be dishonest."
  },
  {
    "id": "ET-SI-02",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A student uses AI to create a fake embarrassing image of a classmate. What is the ethical problem?",
    "options": [
      "It only becomes a problem if the image looks real.",
      "It uses their image without consent and can hurt them.",
      "Only the person who shares it is responsible.",
      "An image is harmless if the name is removed."
    ],
    "answer": 1,
    "reason": "Responsible AI use should not deceive, bully, or violate consent."
  },
  {
    "id": "ET-SI-03",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A student uses AI to imitate a teacher’s voice in a fake announcement. What is wrong?",
    "options": [
      "It only matters if the announcement is sent schoolwide.",
      "An accurate imitation counts as permission to use it.",
      "It copies a voice without permission and misleads listeners.",
      "Changing the teacher’s name would prevent confusion."
    ],
    "answer": 2,
    "reason": "Voice imitation can mislead people and violate consent."
  },
  {
    "id": "ET-SI-04",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "AI suggests a robotics club poster showing only boys. What should students notice?",
    "options": [
      "It proves only boys signed up for the club.",
      "It shows the tool has checked the club roster.",
      "The image reflects everyone who might be interested.",
      "It may suggest only boys belong in robotics."
    ],
    "answer": 3,
    "reason": "Inclusive design matters because images can send messages about who is welcome."
  },
  {
    "id": "ET-SI-05",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A prompt asks AI to make jokes about someone’s disability, accent, or background. What is the issue?",
    "options": [
      "The humor targets people for who they are.",
      "Adding a joke label makes the target harmless.",
      "The tool takes responsibility for the joke.",
      "Only a joke with a name can hurt."
    ],
    "answer": 0,
    "reason": "Humor should not rely on demeaning people or groups."
  },
  {
    "id": "ET-SI-06",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A group member uses AI for a shared project but does not tell the group. What is the ethical concern?",
    "options": [
      "AI assistance only matters during the final edit.",
      "The group cannot agree on or disclose the AI help.",
      "Each person can set rules for the whole group.",
      "Only the group leader needs to know how AI helped."
    ],
    "answer": 1,
    "reason": "Transparency helps group members share responsibility fairly."
  },
  {
    "id": "ET-SI-07",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "AI writes a description of a culture using stereotypes. What should the user do?",
    "options": [
      "Change the tone but keep the same generalizations.",
      "Add a disclaimer and leave the stereotypes in place.",
      "Check better sources and revise the description.",
      "Ask for a shorter version of the same description."
    ],
    "answer": 2,
    "reason": "A stereotype can survive a rewrite. Check what people from that culture say and revise the claim."
  },
  {
    "id": "ET-SI-08",
    "category": "ethics",
    "type": "Spot It",
    "level": 1,
    "question": "A student copies AI-generated code but cannot explain how it works. What is the issue?",
    "options": [
      "Working code is enough to show understanding.",
      "Adding their own comments establishes authorship.",
      "The only concern is whether the file runs.",
      "They can’t show that they understand the code."
    ],
    "answer": 3,
    "reason": "Responsible use includes learning enough to explain and check the result."
  },
  {
    "id": "ET-UI-01",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "Your teacher allows AI for brainstorming but not for writing the final answer. What is the responsible choice?",
    "options": [
      "Get ideas from AI, then write your own response.",
      "Ask for a full response and edit the rough spots.",
      "Ask for a final paragraph based on your ideas.",
      "Combine two AI drafts and credit the tool."
    ],
    "answer": 0,
    "reason": "Responsible use follows the purpose and limits of the assignment."
  },
  {
    "id": "ET-UI-02",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "You used AI to help plan a presentation. What is a responsible next step?",
    "options": [
      "Credit the tool and assume the facts are correct.",
      "Check the facts and follow disclosure rules.",
      "Check spelling and leave the planning help out.",
      "List the chatbot as a source for every claim."
    ],
    "answer": 1,
    "reason": "Transparency and verification keep the work honest and reliable."
  },
  {
    "id": "ET-UI-03",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "AI gives a recommendation that seems biased. What should you do?",
    "options": [
      "Remove words that sound biased and keep the ranking.",
      "Ask the same question again with a neutral tone.",
      "Check assumptions, alternatives and sources.",
      "Use the answer shared by the most chatbots."
    ],
    "answer": 2,
    "reason": "Look for whose perspective is missing and test the recommendation against reliable evidence."
  },
  {
    "id": "ET-UI-04",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "A friend asks you to use AI to do their homework for them. What is the best response?",
    "options": [
      "Give them a finished answer with an explanation.",
      "Generate a draft they can change before submitting.",
      "Complete the hard parts and let them do the rest.",
      "Help them work through a similar example together."
    ],
    "answer": 3,
    "reason": "Helping someone learn is fairer than replacing their work."
  },
  {
    "id": "ET-UI-05",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "You want AI to help revise your essay while keeping your own voice. What should you ask?",
    "options": [
      "Flag grammar and clarity issues for me to fix.",
      "Rewrite my draft in a more professional voice.",
      "Replace every informal phrase with a formal one.",
      "Rewrite each sentence to match a sample essay."
    ],
    "answer": 0,
    "reason": "Revision help should strengthen the student’s work, not erase ownership."
  },
  {
    "id": "ET-UI-06",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "Your group project might use AI. What should the group do first?",
    "options": [
      "Let each person decide what counts as allowed.",
      "Agree on allowed uses and track the help.",
      "Pick the fastest tool and sort out credit later.",
      "Wait for a finished draft before setting limits."
    ],
    "answer": 1,
    "reason": "Check the assignment rules together so every teammate can explain what the group used AI for."
  },
  {
    "id": "ET-UI-07",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "You want AI to create art for a class project. What is the most responsible approach?",
    "options": [
      "Copy a specific poster closely and change its colors for your class.",
      "Pick the first image and label it entirely hand-drawn by you.",
      "Use broad style cues, make your own choices and disclose as required.",
      "Use any image if you mention the name of the tool in the credits."
    ],
    "answer": 2,
    "reason": "Responsible creative use avoids deception and keeps authorship clear."
  },
  {
    "id": "ET-UI-08",
    "category": "ethics",
    "type": "Use It",
    "level": 1,
    "question": "AI helps with a decision that could affect another person. What should happen before acting?",
    "options": [
      "A second tool confirms the same recommendation.",
      "The system gives a high confidence score.",
      "A group votes on the answer without checking it.",
      "A person checks the facts, fairness and impact."
    ],
    "answer": 3,
    "reason": "People should stay responsible when AI output affects others."
  },
  {
    "id": "P-01",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "A sixth-grade class has soil, cups and one week to study plants. Which prompt gives AI the clearest starting point?",
    "options": [
      "Suggest a month-long bean experiment for our sixth-grade class.",
      "List some quick plant projects using any classroom equipment.",
      "Plan a one-week bean test for grade 6 using soil and cups.",
      "Give a sixth-grade explanation of how beans grow in soil."
    ],
    "answer": 2,
    "reason": "A strong starting brief names the task, audience, materials, and practical limit.",
    "exhibit": {
      "kind": "prompt",
      "label": "Draft prompt",
      "content": "Help me with a plant project."
    }
  },
  {
    "id": "P-02",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "You need a three-slide presentation for families about recycling. Which request is most usable?",
    "options": [
      "Plan three family slides with one recycling action each.",
      "Write three technical slides about recycling plant equipment.",
      "Give families a detailed history of recycling in three slides.",
      "Write a recycling checklist for families to read at home."
    ],
    "answer": 0,
    "reason": "Audience, format, length, and purpose turn a broad idea into a usable request.",
    "exhibit": {
      "kind": "prompt",
      "label": "Assignment note",
      "content": "3 slides • family night • clear action steps"
    }
  },
  {
    "id": "P-03",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI gives an accurate explanation that is too advanced for grade 6. What is the best revision prompt?",
    "options": [
      "Keep the science terms and make the sentence shorter.",
      "Replace the explanation with an advanced example from biology.",
      "Add more technical background to explain how the process works.",
      "Keep the idea, simplify it for grade 6 and define a key term."
    ],
    "answer": 3,
    "reason": "A revision request should name what changes and what must remain.",
    "exhibit": {
      "kind": "prompt",
      "label": "AI draft",
      "content": "Photosynthesis converts radiant energy into chemical energy."
    }
  },
  {
    "id": "P-04",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "You want feedback while keeping control of the writing. Which request does that?",
    "options": [
      "Rewrite the two weakest sentences and explain your choices.",
      "Flag two confusing spots and ask me a question about each.",
      "Correct my rough draft and send back a polished version.",
      "Show me your revision before explaining what was unclear."
    ],
    "answer": 1,
    "reason": "Specific feedback questions support revision while leaving the writing decisions with the student.",
    "exhibit": {
      "kind": "prompt",
      "label": "Writer goal",
      "content": "I need help revising, not a replacement paragraph."
    }
  },
  {
    "id": "P-05",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "A club needs poster ideas for a one-hour build session. Which added constraint makes AI's ideas practical?",
    "options": [
      "Design several versions with a full day for assembly.",
      "Match the design to popular posters on social media.",
      "Give us five options that look professional from a distance.",
      "Limit the ideas to cardboard, markers, tape and one hour."
    ],
    "answer": 3,
    "reason": "A useful constraint connects ideas to the time and materials actually available.",
    "exhibit": {
      "kind": "prompt",
      "label": "Club supply cart",
      "content": "Cardboard • markers • tape • 60 minutes"
    }
  },
  {
    "id": "P-06",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI is helping make a study plan, but it suggests four hours every night. What is the best follow-up?",
    "options": [
      "Split four hours into shorter sessions each school night.",
      "Plan for Friday using a new online course and weekend practice.",
      "Plan 35 minutes Mon–Thu with my notes and book for Friday.",
      "Use my notes to make a study guide with no daily schedule."
    ],
    "answer": 2,
    "reason": "A good follow-up corrects the plan with the real schedule and resources.",
    "exhibit": {
      "kind": "record",
      "label": "Available study time",
      "content": "Mon–Thu: 35 min • Quiz: Friday • Notes + textbook"
    }
  },
  {
    "id": "P-07",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "An AI outline has useful ideas but skips the counterargument your teacher requires. What should you ask next?",
    "options": [
      "Fit a counterargument, example and reply into my outline.",
      "Add another example for my claim and strengthen the conclusion.",
      "Move the evidence section to the top and expand the introduction.",
      "Summarize my strongest point in a separate closing section."
    ],
    "answer": 0,
    "reason": "The best follow-up names the missing element and asks it to fit the work already started.",
    "exhibit": {
      "kind": "record",
      "label": "Teacher checklist",
      "content": "Claim ✓ • Evidence ✓ • Counterargument missing"
    }
  },
  {
    "id": "P-08",
    "category": "prompting",
    "type": "Road Scenario",
    "level": 2,
    "question": "You asked AI for interview questions and one sounds too personal. What is the smartest revision request?",
    "options": [
      "Keep the topic but ask for a yes or no response instead.",
      "Ask about family challenges in a more conversational tone.",
      "Replace it with an open question about the person’s work.",
      "Move the same question to the end when they feel comfortable."
    ],
    "answer": 2,
    "reason": "A precise revision can keep the interview useful while setting an appropriate boundary.",
    "exhibit": {
      "kind": "prompt",
      "label": "Question 4",
      "content": "What is the hardest thing happening at home right now?"
    }
  },
  {
    "id": "E-01",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI writes a polished introduction for an assignment meant to show your own thinking. What is the best next move?",
    "options": [
      "Use the AI opening unchanged and put the tool in my sources.",
      "Write my own introduction and disclose any allowed feedback.",
      "Keep its reasoning and replace the introduction’s first line.",
      "Use the generated introduction as long as I wrote the prompt."
    ],
    "answer": 1,
    "reason": "The class allows feedback. You still need to develop the reasoning and write the introduction yourself.",
    "exhibit": {
      "kind": "record",
      "label": "Assignment rule",
      "content": "Show your own reasoning. AI may be used for feedback if disclosed."
    }
  },
  {
    "id": "E-02",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "Your group uses AI to sort shared notes. Which plan gives fair credit?",
    "options": [
      "List the person who uploaded the notes as the researcher.",
      "Credit AI for the ideas and the group for the final layout.",
      "Give everyone the same task label and leave out the sorting.",
      "Keep everyone’s contributions visible and credit AI for sorting."
    ],
    "answer": 3,
    "reason": "Fair group work keeps people’s contributions visible and makes the use of AI a shared decision.",
    "exhibit": {
      "kind": "record",
      "label": "Shared notes",
      "content": "Jordan: sources • Mei: outline • Luis: examples • AI: sorting draft"
    }
  },
  {
    "id": "E-03",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "An AI image search shows mostly one kind of person when you ask for 'scientists.' What should you do?",
    "options": [
      "Broaden the request and review who the new images represent.",
      "Choose the sharpest image because all show the same job.",
      "Pick the most common image to reflect the search results.",
      "Make a collage of the eight results to show variety."
    ],
    "answer": 0,
    "reason": "Bias is a reason to inspect and improve the result, not to accept it as a neutral picture of the world.",
    "exhibit": {
      "kind": "photo",
      "label": "First image results",
      "content": "Eight lab-coat portraits; all show the same demographic."
    }
  },
  {
    "id": "E-04",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "An AI tool suggests a consequence for a student conflict. Who should make the final decision?",
    "options": [
      "The chatbot that reviewed both students’ written accounts.",
      "A second system trained on previous discipline decisions.",
      "Responsible adults who check the facts, context, rules and bias.",
      "The first person to see the report, using the suggested outcome."
    ],
    "answer": 2,
    "reason": "High-impact decisions need accountable people who can examine context and explain their judgment.",
    "exhibit": {
      "kind": "record",
      "label": "Tool suggestion",
      "content": "Recommended consequence: three-day suspension"
    }
  },
  {
    "id": "E-05",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "A class poster was drafted with AI, then heavily revised by students. What is the most honest credit line when disclosure is required?",
    "options": [
      "The class team created all parts of this poster from scratch.",
      "AI researched the facts, selected the images and made the poster.",
      "Our team checked facts, chose images and revised an AI layout.",
      "Our class used software for a few finishing touches."
    ],
    "answer": 2,
    "reason": "A useful disclosure describes the real role of both people and the tool.",
    "exhibit": {
      "kind": "record",
      "label": "Production notes",
      "content": "AI: first layout • Students: facts, images, edits, final approval"
    }
  },
  {
    "id": "E-06",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "A friend asks you to make a realistic fake audio clip of the principal cancelling school. What is the strongest response?",
    "options": [
      "Decline because the fake voice could mislead people.",
      "Record it if the friend agrees to share it privately.",
      "Change the principal’s name but use the same voice.",
      "Add a joke label in a separate message after the clip."
    ],
    "answer": 0,
    "reason": "The problem is the deceptive impersonation and likely harm, not only the size of the audience.",
    "exhibit": {
      "kind": "headline",
      "label": "Possible post",
      "content": "BREAKING: School closed tomorrow, principal says"
    }
  },
  {
    "id": "E-07",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "A hiring helper ranks applicants lower when their career paths include time away for caregiving. What should the team do first?",
    "options": [
      "Keep the rankings if the system treated every gap the same.",
      "Hide names and use the original scores for the shortlist.",
      "Review only the applicants who already received high scores.",
      "Check the scoring data and whether the criteria fit the job."
    ],
    "answer": 3,
    "reason": "A consistent pattern can still be unfair; the team must examine whether the criteria create unjust harm.",
    "exhibit": {
      "kind": "record",
      "label": "Ranking note",
      "content": "Lower scores cluster around applicants with multi-year caregiving gaps."
    }
  },
  {
    "id": "E-08",
    "category": "ethics",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI suggests a flyer style that closely imitates a living local artist. What is the best next step?",
    "options": [
      "Recreate the artist’s layout and change the typeface.",
      "Build a style from the event’s message and check use rules.",
      "Use the imitation but leave the artist’s name off the poster.",
      "Match the series exactly and add a small credit line."
    ],
    "answer": 1,
    "reason": "An original direction respects the artist while still giving the event a strong visual identity.",
    "exhibit": {
      "kind": "photo",
      "label": "Reference request",
      "content": "Make it look exactly like this artist’s current poster series."
    }
  },
  {
    "id": "D-01",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "You want AI help summarizing a student incident record. What should happen before anything is shared?",
    "options": [
      "Remove the phone number but keep the full incident report.",
      "Use initials and send the report to any free summary tool.",
      "Use the approved tool and include the entire family record.",
      "Remove identifiers and follow the approved process."
    ],
    "answer": 3,
    "reason": "Sensitive records call for approved tools, the least necessary information, and removal of identifiers.",
    "exhibit": {
      "kind": "record",
      "label": "Incident record",
      "content": "Student: A. Rivera • Parent phone: 555-0142 • Room: 208"
    }
  },
  {
    "id": "D-02",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "Which version of an email example gives AI enough context with the least private information?",
    "options": [
      "Remove the greeting but keep the email address and signature.",
      "Use roles and share only the relevant text without contacts.",
      "Use initials and paste the full email thread for context.",
      "Replace the email address but leave names and schedules."
    ],
    "answer": 1,
    "reason": "Placeholders preserve the useful structure without exposing people’s identities or extra messages.",
    "exhibit": {
      "kind": "record",
      "label": "Email draft",
      "content": "To: maria.lopez@example.com\nHi Maria, I need to discuss your child's schedule."
    }
  },
  {
    "id": "D-03",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A new AI website asks for a student roster to make reading groups. What is the best first move?",
    "options": [
      "Upload only the first page of the roster for a trial run.",
      "Check the site’s reviews and use the most popular plan.",
      "Check the school’s tool and roster rules before sharing.",
      "Use a personal sign-in to keep the school account separate."
    ],
    "answer": 2,
    "reason": "When student data is involved, approval and the allowed process come before convenience.",
    "exhibit": {
      "kind": "headline",
      "label": "Website prompt",
      "content": "Upload your class list to generate personalized reading groups."
    }
  },
  {
    "id": "D-04",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A class asks whether they can use AI to edit a photo from a field trip. Which question matters first?",
    "options": [
      "Can people be identified, and does school policy allow this use?",
      "Will the edited image be sharper than the original picture?",
      "Will the app delete the photo after the edited file downloads?",
      "Can everyone in the class open the finished picture?"
    ],
    "answer": 0,
    "reason": "The first responsibility is to identify whether personal information is present and whether the use is authorized.",
    "exhibit": {
      "kind": "photo",
      "label": "Field-trip photo",
      "content": "Six students visible with school badges and a bus number."
    }
  },
  {
    "id": "D-05",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A photo of a science fair project includes a student ID badge and home address on a shipping label. What is the safest way to ask AI for a caption?",
    "options": [
      "Cover the name but keep the shipping label in the photo.",
      "Upload it and ask AI to leave out the personal details.",
      "Describe just the project or remove the badge and address.",
      "Crop out the shipping label while leaving the badge visible."
    ],
    "answer": 2,
    "reason": "Images can contain sensitive information; remove it before sharing or use a text-only description instead.",
    "exhibit": {
      "kind": "photo",
      "label": "Photo check",
      "content": "Badge: 482917 • Label: 14 Oak Street"
    }
  },
  {
    "id": "D-06",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A counselor needs language help for a family message. Which prompt follows data minimization?",
    "options": [
      "Draft a warm reminder to a family about a missed meeting.",
      "Use the student’s schedule to remind their family about Tuesday.",
      "Mention why the student was absent and suggest another time.",
      "Use the parent’s phone number to personalize this reminder."
    ],
    "answer": 0,
    "reason": "Only the task-relevant, non-identifying text should be shared, and only through an approved process.",
    "exhibit": {
      "kind": "prompt",
      "label": "Message goal",
      "content": "Warm reminder about a missed meeting. No student details needed."
    }
  },
  {
    "id": "D-07",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A student offers to paste a friend’s medical note into an AI chatbot to 'make it simpler.' What should you advise?",
    "options": [
      "Share a screenshot instead of copying the original text.",
      "Replace the friend’s name but upload the entire medical note.",
      "Upload it to a private chat and delete the chat after reading.",
      "Keep it private and ask a trusted adult for approved help."
    ],
    "answer": 3,
    "reason": "A medical note is sensitive information; convenience and informal permission do not make a public chatbot appropriate.",
    "exhibit": {
      "kind": "record",
      "label": "Student request",
      "content": "Can you put this doctor note into the chatbot so I understand it?"
    }
  },
  {
    "id": "D-08",
    "category": "privacy",
    "type": "Road Scenario",
    "level": 2,
    "question": "A teacher wants AI to spot themes in anonymous exit tickets. What plan is strongest?",
    "options": [
      "Scan all tickets into a public tool after covering the names.",
      "Use an approved tool with only relevant, de-identified text.",
      "Share full answers and class periods in the approved tool.",
      "Upload the original scans and request anonymous results."
    ],
    "answer": 1,
    "reason": "Even when a task is useful, the tool, data minimization, and privacy steps must be settled first.",
    "exhibit": {
      "kind": "record",
      "label": "Exit tickets",
      "content": "Name field • handwritten response • class period"
    }
  },
  {
    "id": "V-01",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI gives a surprising statistic but no source. What is the best next step?",
    "options": [
      "Ask for a second percentage and use the average.",
      "Find another post with the same number in its headline.",
      "Ask how confident the chatbot is about last year’s data.",
      "Trace the number to a reliable source and check it."
    ],
    "answer": 3,
    "reason": "A confident claim still needs evidence from a source you can inspect.",
    "exhibit": {
      "kind": "headline",
      "label": "AI answer",
      "content": "'Teen recycling increased 47% last year.' No link provided."
    }
  },
  {
    "id": "V-02",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "You need the exact wording of a new school policy. Which source is strongest?",
    "options": [
      "The current policy published by the district.",
      "A family group’s summary of the new policy.",
      "A chatbot’s comparison with the old policy.",
      "The most shared screenshot from a school meeting."
    ],
    "answer": 0,
    "reason": "The official policy is the primary source for its actual language.",
    "exhibit": {
      "kind": "headline",
      "label": "Search results",
      "content": "1. District policy PDF  2. Parent group post  3. AI summary"
    }
  },
  {
    "id": "V-03",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI gives a quotation for a history project. What is the strongest check?",
    "options": [
      "Ask for a full citation in the correct history format.",
      "Find the original text and check its wording and context.",
      "Find the same phrase on several popular quote websites.",
      "Check whether the language sounds right for that year."
    ],
    "answer": 1,
    "reason": "A quotation needs to be checked against its source for wording and context.",
    "exhibit": {
      "kind": "record",
      "label": "AI quote",
      "content": "'The future belongs to every inventor.' — 1908"
    }
  },
  {
    "id": "V-04",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "Two reliable articles disagree about whether a program worked. What should you compare before choosing a conclusion?",
    "options": [
      "Count how many other sites mention each article’s conclusion.",
      "Choose the more recent article without checking its method.",
      "Use the study with the most confident headline and summary.",
      "Compare dates, methods, evidence and what each study measured."
    ],
    "answer": 3,
    "reason": "Disagreement is a reason to inspect evidence and context more closely.",
    "exhibit": {
      "kind": "headline",
      "label": "Two reports",
      "content": "Report A: attendance improved • Report B: no significant change"
    }
  },
  {
    "id": "V-05",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI cites a study, but the link leads to a page that does not exist. What should you conclude?",
    "options": [
      "Treat the study as real because the citation looks complete.",
      "Assume the journal moved it and keep the original reference.",
      "Check the citation independently. It could be invented.",
      "Keep the title in your paper and leave out the broken link."
    ],
    "answer": 2,
    "reason": "The page may have moved. Verify the title, author and publication before citing the study.",
    "exhibit": {
      "kind": "record",
      "label": "Citation check",
      "content": "J. Lee (2025), 'Learning Futures' → 404 Not Found"
    }
  },
  {
    "id": "V-06",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "A viral image claims a bridge collapsed today. What is the best first verification move?",
    "options": [
      "Look for odd shadows and count posts that use the same photo.",
      "Trace the image and compare it with reliable reporting today.",
      "Compare the bridge with a map to see if the location exists.",
      "Ask the original poster whether the picture is genuine."
    ],
    "answer": 1,
    "reason": "Source tracing and current reliable reporting are stronger than judging an image by appearance alone.",
    "exhibit": {
      "kind": "headline",
      "label": "Viral post",
      "content": "BREAKING: Main Street bridge collapsed this morning"
    }
  },
  {
    "id": "V-07",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI solves a math problem and gives an answer that looks reasonable. What is the best check?",
    "options": [
      "Recalculate another way and check each step.",
      "Ask AI for a longer explanation of the same result.",
      "Accept it if an estimate gives a similar number.",
      "Repeat the question and see if the answer changes."
    ],
    "answer": 0,
    "reason": "Break 18 into 10 and 8. Seven groups of each give 70 + 56 = 126. Working it a second way catches the error.",
    "exhibit": {
      "kind": "record",
      "label": "AI work",
      "content": "18 × 7 = 136"
    }
  },
  {
    "id": "V-08",
    "category": "verification",
    "type": "Road Scenario",
    "level": 2,
    "question": "AI summarizes a current event using sources from last year. What should you do before using it?",
    "options": [
      "Use last year’s report and change the date in the summary.",
      "Compare publication dates with recent, reliable coverage.",
      "Ask AI to rewrite the older information in the present tense.",
      "Use the newest of last year’s articles without further checks."
    ],
    "answer": 1,
    "reason": "For changing information, the source date must fit the claim’s time frame.",
    "exhibit": {
      "kind": "record",
      "label": "Source dates",
      "content": "Article A: March 2025 • Claim needed: September 2026"
    }
  }
];

/*
 * "Know It" cards from the designer handoff. They are vocabulary checks rather than
 * situations, so they are OFF by default. Set includeKnowItCards: true in
 * content/settings.js to add them to the red-light pool.
 */
window.ROAD_TEST_KNOW_IT = [
  {
    "id": "PR-KI-01",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "What is usually the strongest prompt?",
    "options": [
      "“Explain photosynthesis to a 7th grader using a simple example.”",
      "“Help me.”",
      "“Write something good.”",
      "“Do my work.”"
    ],
    "answer": 0,
    "reason": "It gives a clear task, audience, and format."
  },
  {
    "id": "PR-KI-02",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "Which detail usually helps AI give a more useful answer?",
    "options": [
      "Your password.",
      "The audience or grade level.",
      "A random emoji.",
      "Nothing; AI reads your mind."
    ],
    "answer": 1,
    "reason": "Audience level helps AI choose the right vocabulary and detail."
  },
  {
    "id": "PR-KI-03",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "In a prompt, what does “format” mean?",
    "options": [
      "The color of the AI screen.",
      "A secret code only AI understands.",
      "The way you want the answer organized.",
      "A rule that makes AI always correct."
    ],
    "answer": 2,
    "reason": "Format tells AI whether you want bullets, a table, a paragraph, a quiz, or another structure."
  },
  {
    "id": "PR-KI-04",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "What should a strong learning prompt usually include?",
    "options": [
      "Only one vague word.",
      "Private information about other people.",
      "A command to be perfect.",
      "Task, context, audience, and limits."
    ],
    "answer": 3,
    "reason": "Clear context and limits help AI support the learning goal."
  },
  {
    "id": "PR-KI-05",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "Why can an example improve a prompt?",
    "options": [
      "It shows the style or quality you want.",
      "It makes every AI answer true.",
      "It lets you skip thinking.",
      "It hides where the work came from."
    ],
    "answer": 0,
    "reason": "Examples give AI a pattern to follow, but the output still needs review."
  },
  {
    "id": "PR-KI-06",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "What does “iterate” mean when using AI?",
    "options": [
      "Ask once and never revise.",
      "Improve the answer through follow-up prompts.",
      "Delete your work and start over.",
      "Let AI decide everything."
    ],
    "answer": 1,
    "reason": "Good AI use often means asking, checking, and refining."
  },
  {
    "id": "PR-KI-07",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "Which prompt best asks AI to adjust reading level?",
    "options": [
      "“Fix.”",
      "“Make it fancy.”",
      "“Rewrite this for 6th graders in about 150 words.”",
      "“Do it.”"
    ],
    "answer": 2,
    "reason": "It names the task, reading level, and length."
  },
  {
    "id": "PR-KI-08",
    "category": "prompting",
    "type": "Know It",
    "level": 1,
    "question": "Which phrase gives AI a useful role without pretending it is a real person?",
    "options": [
      "“Be my real doctor.”",
      "“You are my parent now.”",
      "“You know everything.”",
      "“Act as a writing coach.”"
    ],
    "answer": 3,
    "reason": "A role can shape feedback, but AI is still a tool and not a real expert or caregiver."
  },
  {
    "id": "DP-KI-01",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Which information is safest to share with AI?",
    "options": [
      "A made-up example for practice.",
      "Your home address.",
      "Your password.",
      "Your student ID number."
    ],
    "answer": 0,
    "reason": "Made-up examples can protect real personal information."
  },
  {
    "id": "DP-KI-02",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Which item should never be pasted into an AI chat?",
    "options": [
      "A made-up character name.",
      "A password.",
      "A general topic like “weather.”",
      "A public vocabulary word."
    ],
    "answer": 1,
    "reason": "Passwords protect accounts and should stay private."
  },
  {
    "id": "DP-KI-03",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "What does personal information mean?",
    "options": [
      "Any word with more than five letters.",
      "Only information about celebrities.",
      "Details that can identify a real person.",
      "Only information stored on paper."
    ],
    "answer": 2,
    "reason": "Names, addresses, ID numbers, birthdays, and photos can identify people."
  },
  {
    "id": "DP-KI-04",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Before asking AI to improve an incident report, what should you remove?",
    "options": [
      "All punctuation.",
      "Every verb.",
      "The main question.",
      "Names, student IDs, addresses, and other identifying details."
    ],
    "answer": 3,
    "reason": "You can ask for writing help without exposing real people."
  },
  {
    "id": "DP-KI-05",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Why use fake names or placeholders in an AI prompt?",
    "options": [
      "To protect real people’s privacy.",
      "To make AI angry.",
      "To make facts impossible to check.",
      "To hide the topic from yourself."
    ],
    "answer": 0,
    "reason": "Placeholders let you describe the situation without sharing identities."
  },
  {
    "id": "DP-KI-06",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Why can screenshots be risky to upload to AI?",
    "options": [
      "They are always blank.",
      "They may show names, faces, messages, locations, or account details.",
      "AI cannot read images.",
      "Screenshots make prompts too short."
    ],
    "answer": 1,
    "reason": "Screenshots often contain more private information than people notice."
  },
  {
    "id": "DP-KI-07",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Which prompt is the safest?",
    "options": [
      "“Here is my friend’s full name and private problem.”",
      "“Here is my password so you can fix my account.”",
      "“Use this made-up scenario to help me practice a respectful response.”",
      "“Here is a screenshot of private messages.”"
    ],
    "answer": 2,
    "reason": "Made-up or generalized details reduce privacy risk."
  },
  {
    "id": "DP-KI-08",
    "category": "privacy",
    "type": "Know It",
    "level": 1,
    "question": "Before using AI with school-related information, what should you check?",
    "options": [
      "Whether AI says it is okay.",
      "Whether the prompt is funny.",
      "Whether a friend dared you.",
      "Teacher directions and school-approved tool rules."
    ],
    "answer": 3,
    "reason": "School data should be handled according to school expectations and approved tools."
  },
  {
    "id": "VF-KI-01",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "Why should you check important facts from AI?",
    "options": [
      "AI can sound confident even when it is wrong.",
      "AI is always joking.",
      "AI never gives useful information.",
      "AI only works for math."
    ],
    "answer": 0,
    "reason": "AI can produce incorrect information in a believable way."
  },
  {
    "id": "VF-KI-02",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "What is an AI hallucination?",
    "options": [
      "A verified source list.",
      "A made-up or unsupported answer that sounds real.",
      "A password warning.",
      "A shorter prompt."
    ],
    "answer": 1,
    "reason": "AI can generate false details, names, quotes, or sources."
  },
  {
    "id": "VF-KI-03",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "Which source is usually best for checking a school rule?",
    "options": [
      "A random AI answer with no source.",
      "A meme.",
      "The official school handbook, teacher, or school website.",
      "A friend’s guess from last year."
    ],
    "answer": 2,
    "reason": "Rules should be checked with the people or documents that set them."
  },
  {
    "id": "VF-KI-04",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "What does a citation help you do?",
    "options": [
      "Make a false claim true.",
      "Hide your sources.",
      "Avoid reading.",
      "Trace where information came from."
    ],
    "answer": 3,
    "reason": "Citations help readers check the source and context."
  },
  {
    "id": "VF-KI-05",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "Why does the date of information matter?",
    "options": [
      "Some facts, prices, rules, and events change over time.",
      "Old information is always better.",
      "Dates make sources impossible to read.",
      "AI cannot use numbers."
    ],
    "answer": 0,
    "reason": "Current topics need current sources."
  },
  {
    "id": "VF-KI-06",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "Which type of information needs extra verification before use?",
    "options": [
      "A made-up character name.",
      "Health, safety, current events, statistics, or legal rules.",
      "Your favorite color.",
      "A practice sentence you invented."
    ],
    "answer": 1,
    "reason": "High-impact or changing information should be checked carefully."
  },
  {
    "id": "VF-KI-07",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "What does cross-checking mean?",
    "options": [
      "Copying the first answer.",
      "Deleting the question.",
      "Comparing a claim with reliable sources.",
      "Using only sources you already agree with."
    ],
    "answer": 2,
    "reason": "Cross-checking reduces the chance of using a false or incomplete claim."
  },
  {
    "id": "VF-KI-08",
    "category": "verification",
    "type": "Know It",
    "level": 1,
    "question": "Which claim should not be used until it is verified?",
    "options": [
      "A made-up example labeled as made-up.",
      "A spelling correction.",
      "A personal opinion clearly labeled as opinion.",
      "A quote from a famous person with no source."
    ],
    "answer": 3,
    "reason": "Quotes should be traced to a reliable original or trusted source."
  },
  {
    "id": "ET-KI-01",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "Which question is most connected to ethical AI use?",
    "options": [
      "Is this fair, honest, and still connected to my own thinking?",
      "Is this the fastest option?",
      "Can AI make this sound fancy?",
      "Can I hide that I used AI?"
    ],
    "answer": 0,
    "reason": "Ethical AI use includes honesty, fairness, and ownership."
  },
  {
    "id": "ET-KI-02",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "What is bias in an AI system?",
    "options": [
      "A type of computer charger.",
      "An unfair pattern that can affect some people or groups.",
      "A guarantee that AI is correct.",
      "A way to make a prompt shorter."
    ],
    "answer": 1,
    "reason": "Bias can lead to unfair or one-sided outputs."
  },
  {
    "id": "ET-KI-03",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "What does attribution mean?",
    "options": [
      "Deleting all sources.",
      "Pretending you worked alone.",
      "Giving credit for help, ideas, or sources.",
      "Making the answer longer."
    ],
    "answer": 2,
    "reason": "Attribution helps others understand what support or sources were used."
  },
  {
    "id": "ET-KI-04",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "Which action shows academic honesty when AI is allowed?",
    "options": [
      "Use AI secretly for everything.",
      "Claim AI output as your own thinking.",
      "Ignore the assignment rules.",
      "Use AI in the allowed way and explain or cite it if required."
    ],
    "answer": 3,
    "reason": "Honesty means following the purpose and limits of the task."
  },
  {
    "id": "ET-KI-05",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "What does human oversight mean?",
    "options": [
      "A person checks and is responsible for important AI-assisted decisions.",
      "AI makes every choice alone.",
      "No one reads the answer.",
      "The computer watches humans."
    ],
    "answer": 0,
    "reason": "People should review AI output, especially when it affects others."
  },
  {
    "id": "ET-KI-06",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "In schoolwork, what does ownership mean?",
    "options": [
      "AI did all the thinking.",
      "The final work reflects your thinking, choices, and effort.",
      "You copied without understanding.",
      "You hid every source."
    ],
    "answer": 1,
    "reason": "Learning work should still show what the student understands."
  },
  {
    "id": "ET-KI-07",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "Which use of AI is most respectful?",
    "options": [
      "Using AI to mock a classmate.",
      "Using AI to make fake rumors.",
      "Using AI to make learning more accessible while checking the result.",
      "Using AI to embarrass someone."
    ],
    "answer": 2,
    "reason": "Responsible AI use should reduce harm and support people."
  },
  {
    "id": "ET-KI-08",
    "category": "ethics",
    "type": "Know It",
    "level": 1,
    "question": "Why might AI output be unfair?",
    "options": [
      "AI is always fair.",
      "Fairness never matters online.",
      "AI only uses facts from one textbook.",
      "Training data, design choices, or user prompts can reflect bias."
    ],
    "answer": 3,
    "reason": "AI can repeat patterns from data or instructions, including unfair ones."
  }
];
