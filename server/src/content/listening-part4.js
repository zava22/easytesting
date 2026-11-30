// Part 4 · Academic lecture: beavers as ecosystem engineers.
export const part4 = {
  title: 'Part 4 · Beavers and river landscapes',
  banner: 'Listen and answer questions 31–40.',
  instructions: 'You will hear part of a university lecture about beavers in Britain.',
  voices: { ANNOUNCER: 'af_bella', LECTURER: 'bm_lewis' },
  layout: [
    {
      type: 'notes', range: [31, 40], heading: 'Questions 31–40',
      instructions: ['Complete the notes below.', 'Write **ONE WORD AND/OR A NUMBER** for each answer.'],
      title: 'Beavers in Britain',
      lines: [
        { h: 'Background' },
        { li: 'Hunted to extinction in Britain, mainly for their [31]' },
        { li: 'Dams are built from branches, stones and [32]' },
        { h: 'Effects on rivers' },
        { li: 'Slower water spreads onto the [33]' },
        { li: 'Flood peaks are lower after heavy [34]' },
        { li: 'Ponds trap fine [35], which improves water quality' },
        { h: 'Effects on wildlife' },
        { li: 'Pond areas had up to [36] times as many insect species' },
        { li: 'Dams may delay migrating [37]' },
        { h: 'Challenges and management' },
        { li: 'Farmers worry about damage to their [38]' },
        { li: 'Wire can protect valuable [39]' },
        { li: 'The official trial was monitored for [40] years' }
      ]
    }
  ],
  script: `ANNOUNCER: [[chime]] Last one! Now let's turn to Part 4.
[[pause:3]]
ANNOUNCER: Part 4. You will hear part of a university lecture about beavers in Britain. First, you have thirty seconds to look at questions 31 to 40.
[[pause:30]]
ANNOUNCER: [[chime]] Now listen carefully, and answer questions 31 to 40.
[[pause:2]]
LECTURER: Good afternoon, everyone. In today's session I want to look at one animal that has changed our thinking about how rivers should be managed, and that animal is the beaver.
LECTURER: Let's begin with some background. Beavers were once common across Britain, but by about the sixteenth century they had been hunted to extinction. People wanted them for several things. They used a scented oil from the animal in medicines and perfumes, and they ate the meat, but the main reason was their fur, which was extremely valuable and was traded across Europe. So the loss of the beaver was largely driven by the demand for fur. For around four hundred years, our rivers simply had to manage without them.
LECTURER: Now, I'd like you to think of the beaver as what ecologists call an ecosystem engineer, meaning an animal that physically changes its surroundings in ways that affect many other species. And the clearest example is the dam. Beavers build dams across streams, using branches and stones, and they seal the gaps with mud. It's the mud that makes the structure watertight, and that's why a dam can last for many years, as the beavers repair it constantly.
LECTURER: What happens as a result? Well, the dam slows the movement of water. Instead of rushing along a narrow channel, the water backs up and spreads sideways across the floodplain, the flat, low-lying land next to the river. In the past, much of that land was drained for farming, and the river was straightened. But with beavers, the floodplain begins to behave as a natural sponge again.
LECTURER: This has an important effect on flooding. Researchers who have monitored beaver sites found that after heavy rainfall, the peak flow of water downstream was noticeably lower than at similar streams without dams. And the water was released more slowly, so the river stayed at a safer level for longer. I should say that the effect depends on the size of the catchment, and a few dams will not protect a town from a major flood. But as part of a wider strategy, beaver activity can certainly help.
LECTURER: The ponds behind the dams have other benefits. As the water slows down, the particles it carries sink to the bottom. We call this fine material sediment, and it includes soil that has washed off nearby fields, together with the fertilisers and other pollutants that attach to it. By trapping sediment, a beaver pond acts like a natural filter, and the water that flows out at the other end is considerably cleaner. That is good news for the communities who rely on the river downstream.
LECTURER: Now, what about wildlife? Here the evidence is very encouraging. A monitoring project on one river compared stretches with beaver ponds to stretches without them. The researchers found up to three times as many species of insect in the areas with ponds. That matters, because insects are food for fish, birds and bats, so a rise in insect life spreads right through the food chain. Amphibians such as frogs and newts also benefited, because the shallow pools are ideal for breeding.
LECTURER: But I don't want to give you a one-sided picture. Dams can also cause problems for some species. The most frequently mentioned is migrating salmon, which may be delayed on their way upstream to spawn. In practice, most fish find a way past, particularly when the water is high, and many dams are built with gaps. Still, it is something that fisheries managers keep a close eye on.
LECTURER: The people who feel the most pressure are often farmers. If a river floods a field, the farmer can lose the whole harvest, and I think we have to acknowledge that this is a genuine concern. Fields close to a river can become waterlogged, and the cost of replacing damaged crops can be considerable. So the farmers who live beside beaver sites need support, and in some regions they are compensated for any losses.
LECTURER: There are practical solutions, though. Beavers feed on bark and young shoots, and they sometimes cut down trees that a landowner would like to keep. A simple remedy is to wrap the trunks of valuable trees in wire mesh. This is cheap, and it works. Where a dam is causing flooding, managers can also fit a pipe through it to control the water level, without destroying the structure.
LECTURER: Finally, a word about how all of this has been studied. In England, the first official trial took place on a single river in the south-west. It was licensed by the government, and the ecologists, farmers and local residents were all involved. The animals were monitored for a period of five years, and during that time the researchers measured water levels, wildlife and the opinions of local people. The results of that trial are now guiding the policy for further releases across the country.
LECTURER: To sum up, the return of the beaver isn't a simple story of good or bad. It offers real benefits for flood management, water quality and biodiversity, but it needs careful planning, and it needs the cooperation of the people who live and work beside our rivers. In next week's session, we'll look at how similar ideas have been used with other reintroduced species. Thank you.
[[pause:2]]
ANNOUNCER: That is the end of Part 4, and the end of the recordings. Well done, you did it! You now have fifteen seconds to check your answers, and then the test will finish.
[[pause:15]]
[[chime]]
`,
  questions: [
    { type: 'Note completion', prompt: 'Hunted to extinction in Britain, mainly for their ___', answer: 'fur', accepted: ['fur'], explanation: 'The lecturer lists oil and meat as reasons, but says the main one was fur.', evidence: '“the main reason was their fur.”', trap: 'Oil and meat were secondary reasons.' },
    { type: 'Note completion', prompt: 'Dams are built from branches, stones and ___', answer: 'mud', accepted: ['mud'], explanation: 'Mud seals the gaps and makes the dam watertight.', evidence: '“they seal the gaps with mud.”' },
    { type: 'Note completion', prompt: 'Slower water spreads onto the ___', answer: 'floodplain', accepted: ['floodplain', 'flood plain', 'the floodplain'], explanation: 'Water backs up and spreads across the flat land beside the river.', evidence: '“spreads sideways across the floodplain.”' },
    { type: 'Note completion', prompt: 'Flood peaks are lower after heavy ___', answer: 'rainfall', accepted: ['rainfall', 'rain'], explanation: 'Monitoring found lower peak flows after heavy rainfall.', evidence: '“after heavy rainfall, the peak flow of water downstream was noticeably lower.”' },
    { type: 'Note completion', prompt: 'Ponds trap fine ___', answer: 'sediment', accepted: ['sediment'], explanation: 'Particles sink in slow water and are trapped by the pond, improving quality downstream.', evidence: '“By trapping sediment, a beaver pond acts like a natural filter.”' },
    { type: 'Note completion', prompt: 'Pond areas had up to ___ times as many insect species', answer: '3', accepted: ['3', 'three'], explanation: 'The monitoring project found up to three times as many insect species near ponds.', evidence: '“up to three times as many species of insect.”' },
    { type: 'Note completion', prompt: 'Dams may delay migrating ___', answer: 'salmon', accepted: ['salmon'], explanation: 'The lecturer says salmon heading upstream may be delayed by dams.', evidence: '“migrating salmon, which may be delayed.”' },
    { type: 'Note completion', prompt: 'Farmers worry about damage to their ___', answer: 'crops', accepted: ['crops', 'harvest'], explanation: 'Flooded fields can destroy a harvest, and replacing damaged crops is costly.', evidence: '“the cost of replacing damaged crops can be considerable.”' },
    { type: 'Note completion', prompt: 'Wire can protect valuable ___', answer: 'trees', accepted: ['trees', 'tree'], explanation: 'Wire mesh around trunks stops beavers from cutting valuable trees.', evidence: '“wrap the trunks of valuable trees in wire mesh.”' },
    { type: 'Note completion', prompt: 'The official trial was monitored for ___ years', answer: '5', accepted: ['5', 'five'], explanation: 'The trial lasted five years.', evidence: '“monitored for a period of five years.”' }
  ]
};
