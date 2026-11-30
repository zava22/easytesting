// Part 2 · Public-information talk: welcome talk at a nature reserve.
export const part2 = {
  title: 'Part 2 · Marsh Lane Nature Reserve',
  banner: 'Listen and answer questions 11–20.',
  instructions: 'You will hear a warden giving a welcome talk to visitors at a nature reserve.',
  voices: { ANNOUNCER: 'af_bella', GRACE: 'bf_isabella' },
  layout: [
    { type: 'questions', range: [11, 15], heading: 'Questions 11–15', instructions: ['Choose the correct letter, **A**, **B** or **C**.'], title: 'Marsh Lane Nature Reserve' },
    {
      type: 'matching', range: [16, 20], heading: 'Questions 16–20',
      instructions: ['What activity takes place at each place in the reserve?', 'Choose **FIVE** answers from the box and write the correct letter, **A–F**, next to Questions 16–20.'],
      optionsTitle: 'Activities',
      options: ['A  pond dipping for families', 'B  evening bat walks', 'C  butterfly counts', 'D  photography workshops', 'E  bird-ringing demonstrations', 'F  a wild-plant sale'],
      listTitle: 'Places in the reserve'
    }
  ],
  script: `ANNOUNCER: [[chime]] Lovely. Now let's turn to Part 2.
[[pause:3]]
ANNOUNCER: Part 2. You will hear a warden giving a welcome talk to visitors at a nature reserve. First, you have twenty seconds to look at questions 11 to 15.
[[pause:20]]
ANNOUNCER: [[chime]] Now listen carefully, and answer questions 11 to 15. You can do it!
[[pause:2]]
GRACE: Good morning, everyone, and thank you for coming along to our open day at Marsh Lane Nature Reserve. My name's Grace, and I'm the head warden here. Before we set off on the walk, I'd like to tell you a little about the place, and a few practical things you need to know.
GRACE: Most of you probably know that this land used to be a gravel pit. The company stopped digging about twenty years ago, and the council's first plan was to build houses on it. But a group of local residents didn't want that. They collected signatures, they wrote to the newspapers, and they raised enough money to buy part of the site. So the reserve really exists because ordinary local people fought for it. People sometimes assume the gravel company gave the land away, or that it was set aside to control flooding, but neither of those is true.
GRACE: Now, you might think the best time to visit is the summer, when the paths are lined with flowers and the butterflies are out. And it is lovely then. But our busiest season is actually the winter. From November onwards, thousands of ducks and geese arrive from the north to spend the cold months on the lakes, and that's when we get the biggest crowds. If you can come back in January, on a frosty morning, I promise you'll be amazed.
GRACE: A word about refreshments. Our café in the visitor centre is closed at the moment, because the kitchen is being rebuilt. We expect it to reopen next month. In the meantime, there's a refreshment van parked beside the main car park, and it sells hot drinks, sandwiches and homemade cakes. So if you're feeling cold after the walk, that's where to go. The boathouse by the lake doesn't serve food at all, I'm afraid, though you're welcome to use the picnic tables outside it.
GRACE: Now, on to the entrance fee. For members, entry is always free. For everyone else, adults pay six pounds. That used to be four pounds, but we had to raise it last spring to pay for the repairs to the footpaths. Children under sixteen come in free, whether or not they're members. And if you think you'll come back more than a couple of times a year, it's worth joining, because the annual membership pays for itself very quickly.
GRACE: Lastly, a word about dogs. We're very happy for you to bring them, and the main loop around the lakes is fine for dogs, as long as they're kept on a lead. What we ask is that you don't take them onto the boardwalk, or into the area around the hides, because the birds there are easily disturbed. There's a sign at the start of the boardwalk, and a dog-walking route marked in blue on your maps. Please don't let dogs off the lead anywhere on the reserve, even in the car park.
ANNOUNCER: Before you hear the rest of the talk, you have twenty seconds to look at questions 16 to 20.
[[pause:20]]
ANNOUNCER: [[chime]] Now listen, and answer questions 16 to 20.
[[pause:2]]
GRACE: Right. Let me tell you what's happening around the reserve today, and how to find each activity on your map. We'll begin at the north end and work our way round.
GRACE: First, the East Meadow, which you'll see just beyond the visitor centre. In July and August, our volunteers use the meadow for the butterfly counts, and anyone can join in. That's finished for this year, but there's a display about it by the gate. Today, the meadow is being used for something completely different. We have a small stall selling wild-plant seeds, and local honey, and that's all the East Meadow has this morning.
GRACE: Moving on to the Old Quarry, which is the deep hollow in the south-east corner. It's a very peaceful place, and it's home to a colony of bats that roost in the old stone walls. We run walks there on summer evenings, when you can watch the bats come out at dusk, and you can borrow a detector from the volunteers to listen to their calls. Those are the walks I'd recommend most to families with older children.
GRACE: Then there's Willow Pond, in the middle of the reserve. The children love this one. We provide nets, trays and magnifying glasses, and the volunteers show you how to find the tiny creatures that live in the water. It's open all day, it's free, and you can't really go wrong. Wellington boots are a good idea, though, as the ground is rather wet.
GRACE: Next, the Reed Hide, which overlooks the largest lake. It's one of the best places to see kingfishers, and in the winter you can sometimes see otters. Our resident photographer, Hamid, runs workshops there on the first Sunday of every month. He'll teach you how to take sharp pictures of birds in poor light. Do book in advance if you'd like to come, because they fill up quickly.
GRACE: And finally, the Heron Walk, along the western side of the lake. A team from the national bird trust visits twice a year to catch, measure and ring the birds before releasing them, and visitors can watch them work. It's fascinating to see the birds up close, and the team explain what they're doing as they go. Today's demonstration starts at eleven, so if you'd like to see it, I'd suggest heading there after the talk.
GRACE: So that's everything from me. If you have any questions, please ask me or any of the volunteers in the green jackets. Thank you very much, and enjoy your day.
[[pause:2]]
ANNOUNCER: That is the end of Part 2. Well done! You now have fifteen seconds to check your answers.
[[pause:15]]
[[chime]]
`,
  questions: [
    { type: 'Multiple choice', prompt: 'The reserve was created because', options: ['A  the gravel company gave the land to the town.', 'B  local residents campaigned to save the site.', 'C  the council needed an area to control flooding.'], answer: 'B  local residents campaigned to save the site.', accepted: ['B  local residents campaigned to save the site.'], explanation: 'Grace says residents collected signatures and raised money. She rejects the other two ideas.', evidence: '“the reserve really exists because ordinary local people fought for it.”', trap: 'Option A and C are rejected: “neither of those is true.”' },
    { type: 'Multiple choice', prompt: 'The reserve is busiest in', options: ['A  summer.', 'B  winter.', 'C  spring.'], answer: 'B  winter.', accepted: ['B  winter.'], explanation: 'Summer is lovely, but the biggest crowds come when the ducks and geese arrive.', evidence: '“our busiest season is actually the winter.”', trap: 'Summer is what visitors might expect.' },
    { type: 'Multiple choice', prompt: 'Visitors who want a hot drink should go to', options: ['A  the café in the visitor centre.', 'B  the refreshment van near the car park.', 'C  the boathouse by the lake.'], answer: 'B  the refreshment van near the car park.', accepted: ['B  the refreshment van near the car park.'], explanation: 'The café is closed for rebuilding, and the boathouse serves no food.', evidence: '“there’s a refreshment van parked beside the main car park.”', trap: 'The café is closed; the boathouse has only picnic tables.' },
    { type: 'Multiple choice', prompt: 'How much do adult non-members pay to enter?', options: ['A  £4', 'B  £6', 'C  £16'], answer: 'B  £6', accepted: ['B  £6'], explanation: 'Non-member adults pay six pounds. Four pounds was the old price.', evidence: '“adults pay six pounds. That used to be four pounds.”', trap: 'Four pounds was the price before it was raised.' },
    { type: 'Multiple choice', prompt: 'Where are dogs not allowed?', options: ['A  on the main loop around the lakes', 'B  on the boardwalk', 'C  in the car park'], answer: 'B  on the boardwalk', accepted: ['B  on the boardwalk'], explanation: 'Dogs can use the main loop on a lead but must stay off the boardwalk and away from the hides.', evidence: '“you don’t take them onto the boardwalk, or into the area around the hides.”' },
    { type: 'Matching', prompt: 'East Meadow', options: [], answer: 'F  a wild-plant sale', accepted: ['F  a wild-plant sale'], explanation: 'The butterfly counts are over for the year. Today the meadow has a stall selling seeds and honey.', evidence: '“a small stall selling wild-plant seeds, and local honey.”', trap: 'Butterfly counts (C) happen in July and August, not today.' },
    { type: 'Matching', prompt: 'Old Quarry', options: [], answer: 'B  evening bat walks', accepted: ['B  evening bat walks'], explanation: 'Bats roost in the quarry walls and walks run on summer evenings.', evidence: '“We run walks there on summer evenings, when you can watch the bats come out.”' },
    { type: 'Matching', prompt: 'Willow Pond', options: [], answer: 'A  pond dipping for families', accepted: ['A  pond dipping for families'], explanation: 'Children use nets and trays to find small creatures in the water.', evidence: '“the volunteers show you how to find the tiny creatures that live in the water.”' },
    { type: 'Matching', prompt: 'Reed Hide', options: [], answer: 'D  photography workshops', accepted: ['D  photography workshops'], explanation: 'A resident photographer runs monthly workshops in the hide.', evidence: '“Hamid, runs workshops there on the first Sunday of every month.”' },
    { type: 'Matching', prompt: 'Heron Walk', options: [], answer: 'E  bird-ringing demonstrations', accepted: ['E  bird-ringing demonstrations'], explanation: 'A team catches, measures and rings birds while visitors watch.', evidence: '“catch, measure and ring the birds before releasing them, and visitors can watch.”' }
  ]
};
