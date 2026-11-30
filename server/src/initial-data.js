import { readingExtensions } from './reading-extensions.js';

const q = (type, prompt, answer, explanation, evidence, options, accepted) => ({ type, prompt, answer, explanation, evidence, strategy: 'Predict the answer form first, then listen or scan for a paraphrase. Check the final confirmed information and the word limit.', options, accepted });
const reading = [
    {
        title: 'Passage 1 · Repair cafés and the circular economy',
        instructions: 'Read the passage and answer questions 1–13. For True/False/Not Given, assess only what the passage states.',
        content: `A repair café is a community event where people bring broken household objects and learn how to fix them with volunteer help. The idea began in Amsterdam in 2009, when environmental campaigner Martine Postma organized a gathering to challenge the assumption that a damaged object should automatically be thrown away. Similar events now operate in libraries, schools and community halls in many countries.\n\nThe events are usually free, although visitors may be asked to donate towards tools or refreshments. Volunteers commonly help with small electrical items, clothing, bicycles and furniture. A repair café is not a commercial repair shop: its purpose is to share skills, and visitors are encouraged to work alongside the volunteer rather than leave an item and return later. Some objects cannot be repaired safely, and organizers may decline work if a device is too dangerous or specialist.\n\nThe environmental case is straightforward. Manufacturing a replacement requires raw materials, energy and transport. Extending the life of an existing object can delay those costs. Yet measuring the effect is difficult. Organizers can count repaired items, but they cannot know with certainty whether each visitor would otherwise have purchased a replacement. A repaired lamp might be used for years; another may be discarded the following month.\n\nResearchers also point to a social benefit. People who attend can learn practical skills and meet neighbours they might not otherwise encounter. In a survey of six events in northern England, visitors valued the opportunity to understand how objects worked, even when a repair was unsuccessful. The survey did not show that participants became more likely to buy second-hand goods, so that claim remains untested.\n\nRepair groups have started to record the kinds of faults they encounter. A list showing repeated problems with a loose plug or a worn bicycle brake can help volunteers prepare tools before the next event. It can also reveal where short workshops might be useful. These records are practical, but they do not prove that a particular replacement purchase was prevented. The object’s age, repair history and likely future use are rarely known well enough to calculate a precise environmental saving.\n\nAccess is another concern. Events held only during weekday working hours may exclude people with long shifts or caring responsibilities. Some groups now offer occasional evening sessions and invite schools to bring simple items for supervised repairs. Organizers still need to make clear that safety comes first: a volunteer can refuse a repair when a device contains a dangerous electrical fault or requires specialist equipment.\n\nSome events now cooperate across a city. A central group can publish a calendar, share safety guidance and direct people with specialist repair needs to a suitable volunteer. This saves each small group from repeating the same administrative work. It also makes clear that a repair café is not a universal solution: a cracked phone screen, for example, may require a part and skill that a volunteer group does not have. Knowing when to refer an item elsewhere is part of responsible repair.\n\nFor a repair café to last, it needs dependable volunteers and a suitable venue. Tools can be donated, but organizers still need money for insurance and replacement parts. Several groups have partnered with public libraries, which provide accessible rooms and help advertise events. The most successful partnerships, however, are those where librarians and repair volunteers plan the schedule together rather than treating the café as a one-off booking.`
    },
    {
        title: 'Passage 2 · The quiet science of urban wetlands',
        instructions: 'Read the passage and answer questions 14–27. First match headings to paragraphs, then decide whether each statement agrees with the writer.',
        content: `Urban wetlands are areas where water remains at or near the surface for at least part of the year. They may be natural marshes, restored river edges or constructed basins designed to hold stormwater. Although they can look untidy beside carefully mown parks, these places perform several useful functions.\n\nDuring heavy rain, a wetland slows water and gives it space to spread. Plants and uneven ground reduce the speed of runoff, while shallow depressions temporarily store it. This can ease pressure on drains, though no wetland can eliminate flood risk during every extreme storm. Some cities therefore combine wetlands with conventional pipes and barriers rather than treating nature as a complete substitute for engineering.\n\nWetland soils and plant roots also trap sediment. Certain pollutants attach to soil particles and are removed as water moves slowly through the site. Microorganisms in saturated soils can transform some nutrients, including nitrate, into forms that are less likely to enter waterways. The process depends on temperature, oxygen and how long water remains in the wetland; it is not a universal filter for every contaminant.\n\nBiodiversity is another benefit, but the species that thrive depend on design. A mosaic of shallow pools, deeper water and dry margins offers more habitats than a uniform basin. In a five-year project in Leeds, bird counts increased after native plants were introduced, while the number of recorded amphibian species remained stable. The team cautioned that observations alone could not prove the wetland caused the changes.\n\nPublic acceptance matters. Some residents initially object to standing water because they associate it with mosquitoes or poor maintenance. Regular paths, clear signs and seasonal information can help people understand why water levels change. Designers must also plan for litter removal and safe access.\n\nThe shape of the surrounding streets affects whether a basin receives water gradually or all at once. Engineers may use shallow channels and planted edges to guide runoff, while keeping a clear route for water during unusually heavy storms. In this way, a wetland is part of a larger drainage network rather than a feature that can be judged in isolation.\n\nMaintenance changes with the seasons. A patch of reeds may need to be cut back to prevent a channel from becoming blocked, while fallen leaves can provide shelter for insects in another part of the site. Removing every untidy plant would make the landscape look controlled but could reduce habitat variety. Managers therefore balance public access, water movement and wildlife needs instead of applying one maintenance rule everywhere.\n\nUrban wetland projects are often built in stages. A city may begin with one basin, collect information about how water moves through it, and then adjust the design of nearby streets or parks. This approach can be less disruptive than replacing an entire drainage network at once. It also requires residents to understand that the landscape may look different from year to year as plants become established and water levels change.\n\nA wetland's performance should be evaluated over time. A single inspection after construction says little about how it will function through droughts, storms and changing vegetation. Monitoring water levels, plant cover and water quality across several seasons gives managers a more realistic picture and helps them adjust the site gradually.`
    },
    {
        title: 'Passage 3 · How libraries learned to lend more than books',
        instructions: 'Read the passage and answer questions 28–40. The questions use different task types, so read each set of instructions carefully.',
        content: `For much of the twentieth century, the public library was identified with printed books and quiet reading rooms. That image was never complete: libraries also offered newspapers, reference help and public meeting space. But digital technology and changing community needs have encouraged many institutions to rethink what a lending service can provide.\n\nSome libraries now lend tools, musical instruments, seeds or household equipment. These collections are sometimes called “libraries of things”. The principle is simple: a resident can borrow an item that is useful occasionally, without buying and storing it. A drill, for example, may be needed for one afternoon, whereas a book is often used repeatedly over a longer period.\n\nThe practical work is less simple. Tools need inspection, clear instructions and a system for reporting damage. A library in Bristol found that its most popular items were not necessarily the most expensive: sewing machines and energy meters were borrowed frequently because residents could use them at home and return them easily. The library partnered with a local repair group to check equipment each month.\n\nLibraries are also lending access to technology. Computer rooms and digital-skills sessions help people complete online forms, search for jobs or communicate with public services. This support became particularly visible when several services moved online. Librarians often help users navigate information, but they do not make decisions on behalf of government agencies or provide specialist legal advice.\n\nA broader role can create tensions. Staff may face new training needs, and storage space is limited. Some visitors worry that expanding services will distract from books. In a study of eight libraries, however, managers reported that lending practical items brought new visitors through the door; they did not report a fall in book borrowing during the study period. The sample was small, so it cannot establish what happens in every library.\n\nBorrowing an object also creates a different kind of work for staff. They must explain safe use, check that equipment is returned and decide what to do when a part is missing. A clear loan period helps, but it cannot remove every delay: a sewing machine may be returned late because its borrower is still finishing a project. Libraries often respond with reminders and simple checklists rather than charging large penalties that might discourage participation.\n\nDigital lending brings its own questions. A library that lends a tablet needs a way to erase personal information between users and to explain which applications are available. Staff can help a visitor learn basic functions, but they cannot always provide ongoing technical support. For this reason, some programmes partner with community groups that already teach digital skills.\n\nEvaluation should look beyond the number of objects loaned. A programme with many loans may still be difficult to use if its opening hours are narrow or the collection is stored in a room that some visitors cannot reach. Libraries can compare borrowing records with short surveys and comments from users, while protecting the personal details attached to membership accounts. These measures do not provide a perfect picture, but they help staff identify practical barriers and decide what to improve next.\n\nThe strongest programmes tend to be planned with local residents. A library may have room for a seed collection but little demand for sports equipment, or the reverse. Asking people what they would borrow helps avoid purchasing items that remain unused. In this sense, the modern library is less a fixed collection than a shared civic service—one that changes as a neighbourhood changes.`
    }
];
reading.forEach((passage, index) => { passage.content += `\n\n${readingExtensions[index]}`; });
const STRATEGIES = {
    'True / False / Not Given': 'Find the sentence that deals with the same idea. TRUE means the passage says the same thing, FALSE means it says the opposite, and NOT GIVEN means the passage does not say.',
    'Yes / No / Not Given': 'These ask about the writer’s views or claims. YES agrees with the writer, NO contradicts the writer, and NOT GIVEN means the writer says nothing about it.',
    'Sentence completion': 'Read the words before and after the gap, decide what kind of word is missing, then scan the passage for the exact word. Check the word limit.',
    'Matching headings': 'Read each paragraph and decide its main idea before you look at the headings. Reject headings that match only a detail.',
    'Matching information': 'Scan for the idea, not the exact words. The information is paraphrased and appears in only one paragraph.',
    'Sentence endings': 'Decide which ending is grammatically possible, then check its meaning against the passage. There are more endings than sentences.',
    'Short answer': 'Underline the question word, find the matching part of the passage, and copy the answer exactly. Check the word limit.',
    'Multiple choice': 'Find the part of the passage the question is about, then test each option. Reject options that are only partly true.'
};
const rq = (type, prompt, answer, explanation, evidence, options, accepted) => ({ type, prompt, answer, explanation, evidence, strategy: STRATEGIES[type], options, accepted });
const TFNG = 'True / False / Not Given';
const YNNG = 'Yes / No / Not Given';
const HEADINGS = [
    'i  Wildlife benefits and the limits of the evidence',
    'ii  Judging success across several seasons',
    'iii  The history of marshland drainage',
    'iv  Slowing storm water, but not replacing pipes',
    'v  Winning over local residents',
    'vi  Choosing the cheapest materials for basins',
    'vii  Building a project step by step',
    'viii  Cleaning water as it moves through the soil',
    'ix  Balancing tidiness, access and habitat through the year',
    'x  Training volunteers to count birds'
];
const UNUSED_ENDINGS = [
    'A  checked every month.',
    'B  brought new visitors through the door.',
    'C  reduced the number of books on the shelves.',
    'D  erase personal information.',
    'E  reminders and simple checklists.',
    'F  heavy fines for every late item.'
];
const readingQuestions = [
    // ---- Passage 1 · questions 1–13: True / False / Not Given, then gap filling ------------------------------------
    rq(TFNG, 'Repair cafés began in Amsterdam.', 'True', 'Paragraph A names Amsterdam as the starting point.', '“The idea began in Amsterdam in 2009.”'),
    rq(TFNG, 'Visitors usually pay a fixed fee for every repair.', 'False', 'Paragraph B says the events are usually free; visitors may be asked for a donation.', '“The events are usually free, although visitors may be asked to donate.”'),
    rq(TFNG, 'A volunteer may refuse to repair a device that is unsafe.', 'True', 'Paragraphs B and F both say a volunteer can refuse dangerous or specialist work.', '“a volunteer can refuse a repair when a device contains a dangerous electrical fault.”'),
    rq(TFNG, 'Most visitors to repair cafés are over sixty years old.', 'Not Given', 'The passage never says how old the visitors are.', 'No sentence mentions the age of visitors.'),
    rq(TFNG, 'Organizers can calculate exactly how many replacement purchases were avoided.', 'False', 'Paragraph C says organizers cannot know this with certainty.', '“they cannot know with certainty whether each visitor would otherwise have purchased a replacement.”'),
    rq(TFNG, 'Some repair groups have added evening sessions.', 'True', 'Paragraph F says some groups now offer occasional evening sessions.', '“Some groups now offer occasional evening sessions.”'),
    rq(TFNG, 'Repair cafés in libraries attract more visitors than repair cafés in schools.', 'Not Given', 'The passage says cafés operate in both places but does not compare their visitor numbers.', 'No comparison of visitor numbers is made.'),
    rq('Sentence completion', 'The first repair café was organized by the campaigner Martine ___ .', 'Postma', 'Paragraph A names the campaigner.', '“environmental campaigner Martine Postma organized a gathering.”', undefined, ['Postma']),
    rq('Sentence completion', 'Visitors are encouraged to work ___ the volunteer instead of leaving an item.', 'alongside', 'Paragraph B says visitors work alongside the volunteer.', '“encouraged to work alongside the volunteer.”', undefined, ['alongside']),
    rq('Sentence completion', 'Organizers still need money for ___ and replacement parts.', 'insurance', 'Paragraph H lists insurance and replacement parts as costs.', '“money for insurance and replacement parts.”', undefined, ['insurance']),
    rq('Sentence completion', 'A central group in a city can publish a ___ and share safety guidance.', 'calendar', 'Paragraph G says a central group can publish a calendar.', '“A central group can publish a calendar, share safety guidance.”', undefined, ['calendar']),
    rq('Sentence completion', 'A list of repeated faults helps volunteers prepare ___ before the next event.', 'tools', 'Paragraph E says the list helps volunteers prepare tools.', '“can help volunteers prepare tools before the next event.”', undefined, ['tools']),
    rq('Sentence completion', 'Several groups have partnered with public ___ , which provide accessible rooms.', 'libraries', 'Paragraph H names public libraries as partners.', '“partnered with public libraries, which provide accessible rooms.”', undefined, ['libraries']),

    // ---- Passage 2 · questions 14–27: matching headings, then Yes / No / Not Given ---------------------------------
    rq('Matching headings', 'Paragraph B', HEADINGS[3], 'Paragraph B is about slowing water during storms and combining wetlands with pipes and barriers.', '“Some cities therefore combine wetlands with conventional pipes and barriers.”', HEADINGS),
    rq('Matching headings', 'Paragraph C', HEADINGS[7], 'Paragraph C explains how soils, roots and microorganisms clean the water.', '“Wetland soils and plant roots also trap sediment.”', HEADINGS),
    rq('Matching headings', 'Paragraph D', HEADINGS[0], 'Paragraph D reports benefits for birds but cautions that the observations cannot prove the cause.', '“observations alone could not prove the wetland caused the changes.”', HEADINGS),
    rq('Matching headings', 'Paragraph E', HEADINGS[4], 'Paragraph E is about residents’ concerns and how signs and paths can help.', '“Some residents initially object to standing water.”', HEADINGS),
    rq('Matching headings', 'Paragraph G', HEADINGS[8], 'Paragraph G describes how managers balance public access, water movement and wildlife through the seasons.', '“Managers therefore balance public access, water movement and wildlife needs.”', HEADINGS),
    rq('Matching headings', 'Paragraph H', HEADINGS[6], 'Paragraph H explains that projects are built in stages.', '“Urban wetland projects are often built in stages.”', HEADINGS),
    rq('Matching headings', 'Paragraph I', HEADINGS[1], 'Paragraph I says performance must be monitored over several seasons.', '“Monitoring water levels, plant cover and water quality across several seasons.”', HEADINGS),
    rq(YNNG, 'The writer believes a wetland can remove flood risk completely.', 'No', 'Paragraph B says no wetland can eliminate flood risk in every extreme storm.', '“no wetland can eliminate flood risk during every extreme storm.”'),
    rq(YNNG, 'The writer suggests that the wildlife a wetland supports depends on its design.', 'Yes', 'Paragraph D says the species that thrive depend on design.', '“the species that thrive depend on design.”'),
    rq(YNNG, 'The writer states that the Leeds project proved the wetland caused the rise in birds.', 'No', 'The team cautioned that observations alone could not prove the cause.', '“could not prove the wetland caused the changes.”'),
    rq(YNNG, 'The writer thinks residents may need to accept that a wetland looks different from year to year.', 'Yes', 'Paragraph H says residents need to understand that the landscape may look different from year to year.', '“the landscape may look different from year to year.”'),
    rq(YNNG, 'The writer claims that wetlands cost less to build than concrete drains.', 'Not Given', 'The passage never compares building costs.', 'No sentence compares costs.'),
    rq(YNNG, 'The writer believes one inspection after construction is enough to judge a wetland.', 'No', 'Paragraph I says a single inspection says little about how the wetland will function.', '“A single inspection after construction says little.”'),
    rq(YNNG, 'The writer argues that a wetland should be built in every city park.', 'Not Given', 'The passage does not say where wetlands should or should not be built.', 'No sentence discusses city parks.'),

    // ---- Passage 3 · questions 28–40: matching information, sentence endings, short answer, multiple choice ----------
    rq('Note completion', 'Popular items in Bristol included sewing machines and ___ meters.', 'energy', 'Paragraph C names sewing machines and energy meters.', '“sewing machines and energy meters were borrowed frequently.”', undefined, ['energy']),
    rq('Note completion', 'A local ___ group checked the Bristol equipment each month.', 'repair', 'Paragraph C says the library partnered with a local repair group.', '“partnered with a local repair group to check equipment each month.”', undefined, ['repair']),
    rq('Note completion', 'Staff must explain safe use and check that equipment is ___ .', 'returned', 'Paragraph F lists explaining safe use and checking that equipment is returned.', '“check that equipment is returned.”', undefined, ['returned']),
    rq('Note completion', 'Libraries use reminders and simple checklists instead of large ___ .', 'penalties', 'Paragraph F says libraries avoid charging large penalties.', '“rather than charging large penalties.”', undefined, ['penalties', 'fines']),
    rq('Note completion', 'The strongest programmes are planned with local ___ .', 'residents', 'Paragraph I says the strongest programmes are planned with local residents.', '“planned with local residents.”', undefined, ['residents']),
    rq('Note completion', 'Asking people what they would ___ helps avoid buying unused items.', 'borrow', 'Paragraph I says asking people what they would borrow avoids unused purchases.', '“Asking people what they would borrow.”', undefined, ['borrow']),
    rq('Note completion', 'A meeting held during working ___ may attract only a narrow group.', 'hours', 'Paragraph J says a meeting during working hours may attract a narrow group.', '“A meeting held during working hours may attract a narrow group.”', undefined, ['hours']),
    rq('Note completion', 'Libraries can offer a short paper ___ as one way to contribute.', 'form', 'Paragraph J lists a short paper form as one way to contribute.', '“a short paper form.”', undefined, ['form']),
    rq('Short answer', 'What do some visitors worry that expanding services will distract from?', 'books', 'Paragraph E says some visitors worry that expanding services will distract from books.', '“expanding services will distract from books.”', undefined, ['books', 'book']),
    rq('Short answer', 'Which tool is given as an example of an item needed for one afternoon?', 'drill', 'Paragraph B uses a drill as the example.', '“A drill, for example, may be needed for one afternoon.”', undefined, ['drill', 'a drill']),
    rq('Short answer', 'What do staff compare with borrowing records and the space available?', 'suggestions', 'Paragraph J says staff compare suggestions with borrowing records and the space available.', '“compare suggestions with borrowing records and the space available.”', undefined, ['suggestions', 'resident suggestions', 'residents’ suggestions']),
    rq('Multiple choice', 'What does the writer say about the number of objects loaned?', 'It does not show whether a programme is easy to use.', 'Paragraph H says a programme with many loans may still be difficult to use.', '“A programme with many loans may still be difficult to use.”', ['It is the only fair way to judge a programme.', 'It does not show whether a programme is easy to use.', 'It always rises when opening hours are longer.', 'It is lower when surveys are used.']),
    rq('Multiple choice', 'What does the writer say about consulting residents?', 'Offering several ways to contribute helps include people who might be missed.', 'Paragraph J suggests a paper form, a conversation at the desk or a group meeting, so more people can take part.', '“Libraries can offer several ways to contribute.”', ['Meetings during working hours are the best way to hear from everyone.', 'Offering several ways to contribute helps include people who might be missed.', 'Online surveys should replace paper forms.', 'Residents’ ideas should be used without checking any records.'])
];
const readingLayouts = [
    null,
    [{
        type: 'matching', range: [14, 20], heading: 'Questions 14–20',
        instructions: ['Reading Passage 2 has ten paragraphs, **A–J**.', 'Choose the correct heading for each paragraph from the list of headings below.', 'Write the correct number, **i–x**, next to Questions 14–20.', 'There are more headings than paragraphs, so you will not use all of them.'],
        optionsTitle: 'List of Headings', options: HEADINGS, listTitle: 'Paragraphs'
    }],
    [
        {
            type: 'notes', range: [28, 31], heading: 'Questions 28–31',
            instructions: ['Complete the notes below.', 'Write **ONE WORD ONLY** from the passage for each answer.'],
            title: 'Lending at the Bristol library',
            lines: [
                { h: 'Popular items' },
                { li: 'Sewing machines and [28] meters' },
                { h: 'Looking after equipment' },
                { li: 'A local [29] group checked it each month' },
                { li: 'Staff check that equipment is [30]' },
                { li: 'Reminders and checklists are used instead of large [31]' }
            ]
        },
        {
            type: 'notes', range: [32, 35], heading: 'Questions 32–35',
            instructions: ['Complete the notes below.', 'Write **ONE WORD ONLY** from the passage for each answer.'],
            title: 'Planning with residents',
            lines: [
                { li: 'The strongest programmes are planned with local [32]' },
                { li: 'Ask people what they would [33]' },
                { li: 'A meeting during working [34] may reach only a few people' },
                { li: 'A short paper [35] is one way to contribute' }
            ]
        }
    ]
];
const bands = {
    listening: [[0, 1, 1], [2, 3, 2], [4, 5, 2.5], [6, 7, 3], [8, 10, 3.5], [11, 12, 4], [13, 15, 4.5], [16, 17, 5], [18, 22, 5.5], [23, 25, 6], [26, 29, 6.5], [30, 31, 7], [32, 34, 7.5], [35, 36, 8], [37, 38, 8.5], [39, 40, 9]],
    reading_academic: [[0, 2, 1], [3, 3, 2], [4, 5, 2.5], [6, 7, 3], [8, 9, 3.5], [10, 12, 4], [13, 14, 4.5], [15, 18, 5], [19, 22, 5.5], [23, 26, 6], [27, 29, 6.5], [30, 32, 7], [33, 34, 7.5], [35, 36, 8], [37, 38, 8.5], [39, 40, 9]],
    reading_general: [[0, 3, 1], [4, 5, 2], [6, 8, 2.5], [9, 11, 3], [12, 14, 3.5], [15, 18, 4], [19, 22, 4.5], [23, 26, 5], [27, 29, 5.5], [30, 31, 6], [32, 33, 6.5], [34, 35, 7], [36, 36, 7.5], [37, 38, 8], [39, 39, 8.5], [40, 40, 9]]
};
export { reading, readingQuestions, readingLayouts, bands };
