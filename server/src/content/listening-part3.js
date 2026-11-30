// Part 3 · Student discussion: two students and a tutor plan a project on food waste.
export const part3 = {
  title: 'Part 3 · Planning a food-waste project',
  banner: 'Listen and answer questions 21–30.',
  instructions: 'You will hear two students, Amina and Jack, discussing a project on food waste with their tutor.',
  voices: { ANNOUNCER: 'af_bella', TUTOR: 'bm_george', AMINA: 'af_nicole', JACK: 'am_michael' },
  layout: [
    { type: 'questions', range: [21, 25], heading: 'Questions 21–25', instructions: ['Choose the correct letter, **A**, **B** or **C**.'], title: 'Food waste in the university canteen' },
    {
      type: 'matching', range: [26, 30], heading: 'Questions 26–30',
      instructions: ['Who will be responsible for each part of the project?', 'Choose **FIVE** answers from the box and write the correct letter, **A**, **B** or **C**, next to Questions 26–30.'],
      optionsTitle: 'Responsibility',
      options: ['A  Amina', 'B  Jack', 'C  both Amina and Jack'],
      listTitle: 'Parts of the project'
    }
  ],
  script: `ANNOUNCER: [[chime]] Great. Now let's turn to Part 3.
[[pause:3]]
ANNOUNCER: Part 3. You will hear two students, Amina and Jack, discussing a project on food waste with their tutor. First, you have twenty seconds to look at questions 21 to 25.
[[pause:20]]
ANNOUNCER: [[chime]] Now listen carefully, and answer questions 21 to 25.
[[pause:2]]
TUTOR: Come in, both of you. Right, I'd like to hear how the food-waste project is going. Remind me how you chose the topic.
AMINA: Well, our environmental studies lecture last term got us interested in the environment in general, but that wasn't really what decided it. What did it was the bins in the canteen. After lunch they're always overflowing, and we kept wondering how much of that food was actually still edible.
JACK: Yes. My first idea was to study recycling on campus, but Amina's point about the bins was more interesting. And nobody had really looked at it before.
TUTOR: Good. Original questions make the best projects. And I gather you've started collecting your data?
AMINA: Yes. The canteen manager was very helpful. She let us weigh the leftover food for two weeks.
JACK: But there was a catch. She only agreed to let us do it at lunchtime, because the kitchen is too busy in the evening. So we have no figures at all for the evening meals.
TUTOR: That's a limitation, but it's not a disaster. Just make sure you say so clearly in your presentation, and don't claim that your results cover the whole day. What about the survey?
JACK: I've drafted a questionnaire for students, asking what they leave on their plate and why. At the moment it has twenty-five questions.
TUTOR: Twenty-five? That's far too long. Honestly, people will give up halfway, and you'll end up with a lot of half-finished forms. I'd cut it down to eight or ten questions, and make sure every one of them is really necessary.
JACK: Well, I suppose I was hoping to cover everything. But you're right. Nobody wants to fill in a long form between lectures.
AMINA: We could keep the best ten and put the others in an appendix, in case anyone wants more detail.
TUTOR: That's sensible. Now, when you present the results, how will you show them?
AMINA: I was thinking of pie charts. They're easy for an audience to understand.
TUTOR: They are, but they're not ideal here. You want to compare waste on different days of the week, and with seven slices it's hard to see which is the biggest. Bar charts would show the differences much more clearly.
AMINA: Oh, yes, I see what you mean. Bar charts, then. I'll set those up.
TUTOR: And I should mention that the presentation is only twelve minutes long. What's your plan for fitting everything in?
JACK: Honestly, that's what worries me most. We have so much material, and I'm afraid we'll run out of time before we get to the recommendations. I don't mind speaking in front of the class. It's the amount of content that bothers me.
TUTOR: Then be ruthless. Choose three or four clear findings, and leave the rest out. Quality is better than quantity.
ANNOUNCER: Before you hear the rest of the discussion, you have twenty seconds to look at questions 26 to 30.
[[pause:20]]
ANNOUNCER: [[chime]] Now listen, and answer questions 26 to 30.
[[pause:2]]
TUTOR: So, let's talk about who is doing what. I'd like a clear plan, so I can see who is responsible for each part.
AMINA: Well, the first thing is the interview with the canteen manager. I'm going to do that one. She already knows me, because I was the one who asked for permission, and I've arranged to see her next Tuesday.
TUTOR: Fine. And the survey results, once you have them?
JACK: I'll analyse those. I'm quite good with spreadsheets, and I did a statistics module last year. I'll send Amina the summary tables.
AMINA: And I'll put those into the charts.
TUTOR: What about the introduction to the presentation?
AMINA: We thought we'd write that together. It only needs a few sentences, and we want it to sound as if one person is speaking, not two.
JACK: Yes, it's easier if we agree on the wording from the start.
TUTOR: Good idea. And the slides?
AMINA: I'll prepare those. I enjoy the design side, and I already have a template that looks quite clean. Jack, you can check them for mistakes before we send them to you, Dr Hughes.
JACK: Of course. I'm better at spotting spelling errors than at making things look pretty.
TUTOR: And finally, have you thought about how you'll rehearse?
JACK: We'll do the practice run together, in one of the study rooms. We'll time ourselves and take turns to listen.
AMINA: And if it goes over twelve minutes, we'll cut something.
TUTOR: Excellent. That sounds like a very sensible plan. Send me your slides by Friday, and I'll give you some feedback before the presentation.
AMINA: Thank you. We will.
JACK: Thanks, Dr Hughes.
[[pause:2]]
ANNOUNCER: That is the end of Part 3. Nicely done! You now have fifteen seconds to check your answers.
[[pause:15]]
[[chime]]
`,
  questions: [
    { type: 'Multiple choice', prompt: 'What finally made the students choose food waste as their topic?', options: ['A  a lecture on the environment', 'B  the state of the canteen bins at lunchtime', 'C  a suggestion from their tutor'], answer: 'B  the state of the canteen bins at lunchtime', accepted: ['B  the state of the canteen bins at lunchtime'], explanation: 'Amina says the lecture was not what decided it. The overflowing bins did.', evidence: '“What did it was the bins in the canteen.”', trap: 'The lecture raised general interest but “wasn’t really what decided it.”' },
    { type: 'Multiple choice', prompt: 'What problem did they have with collecting data?', options: ['A  The manager refused to give permission.', 'B  They could weigh food only at lunchtime.', 'C  The scales they used were inaccurate.'], answer: 'B  They could weigh food only at lunchtime.', accepted: ['B  They could weigh food only at lunchtime.'], explanation: 'The manager helped, but only agreed to lunchtime weighing.', evidence: '“She only agreed to let us do it at lunchtime.”', trap: 'The manager was “very helpful”, so A is wrong.' },
    { type: 'Multiple choice', prompt: 'What does the tutor advise about the questionnaire?', options: ['A  It should include more questions.', 'B  It should be made much shorter.', 'C  It should be given to staff as well.'], answer: 'B  It should be made much shorter.', accepted: ['B  It should be made much shorter.'], explanation: 'The tutor says twenty-five questions is too long and suggests eight to ten.', evidence: '“I’d cut it down to eight or ten questions.”' },
    { type: 'Multiple choice', prompt: 'Which type of chart will they use to show waste on different days?', options: ['A  pie charts', 'B  bar charts', 'C  maps'], answer: 'B  bar charts', accepted: ['B  bar charts'], explanation: 'Amina first suggests pie charts, but the tutor explains bar charts compare days more clearly and she agrees.', evidence: '“Bar charts would show the differences much more clearly.”', trap: 'Pie charts are Amina’s first idea, then rejected.' },
    { type: 'Multiple choice', prompt: 'What is Jack’s main worry about the presentation?', options: ['A  having too much material for the time', 'B  speaking in front of the class', 'C  problems with the slide software'], answer: 'A  having too much material for the time', accepted: ['A  having too much material for the time'], explanation: 'Jack says the amount of content worries him, not speaking to the class.', evidence: '“It’s the amount of content that bothers me.”', trap: 'He says he does not mind speaking in front of the class.' },
    { type: 'Matching', prompt: 'Interviewing the canteen manager', options: [], answer: 'A  Amina', accepted: ['A  Amina'], explanation: 'Amina says she will do the interview next Tuesday.', evidence: '“I’m going to do that one.”' },
    { type: 'Matching', prompt: 'Analysing the survey results', options: [], answer: 'B  Jack', accepted: ['B  Jack'], explanation: 'Jack offers to analyse them because he is good with spreadsheets.', evidence: '“I’ll analyse those.”' },
    { type: 'Matching', prompt: 'Writing the introduction', options: [], answer: 'C  both Amina and Jack', accepted: ['C  both Amina and Jack'], explanation: 'They agree to write it together so it sounds like one voice.', evidence: '“We thought we’d write that together.”' },
    { type: 'Matching', prompt: 'Preparing the slides', options: [], answer: 'A  Amina', accepted: ['A  Amina'], explanation: 'Amina takes the slides because she enjoys design. Jack will only proofread them.', evidence: '“I’ll prepare those.”', trap: 'Jack’s role is only to check for mistakes.' },
    { type: 'Matching', prompt: 'Rehearsing the presentation', options: [], answer: 'C  both Amina and Jack', accepted: ['C  both Amina and Jack'], explanation: 'They will do the practice run together and time themselves.', evidence: '“We’ll do the practice run together.”' }
  ]
};
