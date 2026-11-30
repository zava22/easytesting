// Part 1 · Everyday conversation: booking a pottery course.
// Script markup:  SPEAKER: line   |  [[pause:N]] silent seconds  |  [[chime]] soft tone  |  {shown|spoken} different transcript / audio wording
export const part1 = {
  title: 'Part 1 · Booking a pottery course',
  banner: 'Listen and answer questions 1–10.',
  instructions: 'You will hear a friendly telephone call between a customer and the manager of a pottery studio.',
  voices: { ANNOUNCER: 'af_bella', PRIYA: 'af_sky', TOM: 'am_michael' },
  layout: [
    {
      type: 'notes', range: [1, 10], heading: 'Questions 1–10',
      instructions: ['Complete the notes below.', 'Write **ONE WORD AND/OR A NUMBER** for each answer.'],
      title: 'Clayfield Studio: autumn pottery course',
      example: { label: 'Name of course', value: 'Wheel Throwing for Beginners' },
      lines: [
        { h: 'Booking details' },
        { li: 'Customer’s surname: [1]' },
        { li: 'Mobile number: [2]' },
        { li: 'First class on Saturday [3] October' },
        { li: 'Class starts at [4] a.m.' },
        { h: 'The course' },
        { li: 'Number of weekly sessions: [5]' },
        { li: 'Fee for local residents: £[6]' },
        { li: 'In the final session, students make a [7]' },
        { li: 'The studio is on the first floor, above a [8]' },
        { li: 'Free parking is available behind the [9]' },
        { h: 'Payment' },
        { li: 'Deposit: £[10], paid by card' }
      ]
    }
  ],
  script: `ANNOUNCER: [[chime]] Hello there, and a big, warm welcome to your easytesting IELTS Listening test! We're so happy you're here. Sit comfortably, take a nice deep breath, and smile. You are going to do wonderfully.
ANNOUNCER: You will hear four short recordings, and answer questions about each one. Before each part, you will have a little time to look at the questions. Each recording is played once only, so listen carefully. After each part, you will have fifteen seconds to check your answers.
ANNOUNCER: Now, let's look at Part 1.
[[pause:4]]
ANNOUNCER: Part 1. You will hear a friendly phone call between a customer and the manager of a pottery studio. First, you have twenty seconds to look at questions 1 to 5.
[[pause:20]]
ANNOUNCER: [[chime]] Now listen carefully, and answer questions 1 to 5.
[[pause:2]]
PRIYA: Good morning, Clayfield Studio. Priya speaking. How can I help you?
TOM: Oh, hello! I'd like to book a place on your pottery course, please. The one for beginners.
PRIYA: Wonderful! Yes, we still have a few places. Can I take your name?
TOM: Yes, it's Tom Baker.
PRIYA: Could you spell your surname for me?
TOM: Sure. It's B-A-K-E-R.
PRIYA: B-A-K-E-R. Thank you, Tom. And what's your mobile number?
TOM: It's {07911 264 538|oh seven nine one one, two six four, five three eight}.
PRIYA: Lovely, {07911 264 538|oh seven nine one one, two six four, five three eight}. Thank you. Now, the first class is on Saturday the twelfth of October.
TOM: The twelfth. That's perfect.
PRIYA: And it starts at ten o'clock in the morning.
TOM: Ten o'clock. Great. How many weeks is the course?
PRIYA: It's six weekly sessions. So, six Saturdays in a row.
TOM: Six. That sounds just right for me.
PRIYA: Wonderful! I'm sure you will love it.
ANNOUNCER: Now you have fifteen seconds to look at questions 6 to 10.
[[pause:15]]
ANNOUNCER: [[chime]] Now listen, and answer questions 6 to 10.
[[pause:2]]
TOM: How much does the course cost, Priya?
PRIYA: The normal price is a hundred and fifty pounds. But you live nearby, so you can have the community price, which is a hundred and thirty-five pounds.
TOM: Oh, that's very kind. Thank you!
PRIYA: You're welcome. And you'll enjoy it. You'll make a bowl, then some cups, and in the last session you'll make a teapot.
TOM: A teapot! That sounds like fun.
PRIYA: It is! Now, we're at number fourteen, Mill Lane. We're on the first floor, above the bakery.
TOM: Above the bakery. Lovely. And where can I park my car?
PRIYA: There's a free car park behind the library. It's only a two-minute walk.
TOM: The library. Perfect. And how do I keep my place?
PRIYA: You just pay a small deposit. The deposit is twenty-five pounds, and you can pay it now by card.
TOM: Okay, here are my card details.
PRIYA: Thank you, Tom! We look forward to seeing you on the twelfth.
TOM: Thank you so much, Priya. Goodbye!
PRIYA: Goodbye, Tom!
[[pause:2]]
ANNOUNCER: That is the end of Part 1. Well done! You now have fifteen seconds to check your answers.
[[pause:15]]
[[chime]]
`,
  questions: [
    { type: 'Note completion', prompt: 'Customer’s surname', answer: 'Baker', accepted: ['Baker'], explanation: 'Tom spells his surname letter by letter.', evidence: '“It’s B-A-K-E-R.”' },
    { type: 'Note completion', prompt: 'Mobile number', answer: '07911 264 538', accepted: ['07911 264 538', '07911264538', '07911 264538'], explanation: 'Tom gives the number in groups and Priya reads it back.', evidence: '“oh seven nine one one, two six four, five three eight.”' },
    { type: 'Note completion', prompt: 'First class on Saturday ___ October', answer: '12', accepted: ['12', '12th', 'twelve', 'twelfth'], explanation: 'Priya gives the date of the first class.', evidence: '“The first class is on Saturday the twelfth of October.”' },
    { type: 'Note completion', prompt: 'Class starts at ___ a.m.', answer: '10', accepted: ['10', '10.00', '10:00', 'ten', 'ten o\'clock', 'ten o’clock'], explanation: 'The class starts at ten o’clock in the morning.', evidence: '“It starts at ten o’clock in the morning.”' },
    { type: 'Note completion', prompt: 'Number of weekly sessions', answer: '6', accepted: ['6', 'six'], explanation: 'The course lasts six weeks, with one session each week.', evidence: '“It’s six weekly sessions.”' },
    { type: 'Note completion', prompt: 'Fee for local residents (£)', answer: '135', accepted: ['135', '£135', 'one hundred and thirty-five', 'a hundred and thirty-five'], explanation: 'Local residents get the lower community price.', evidence: '“you can have the community price, which is a hundred and thirty-five pounds.”', trap: 'A hundred and fifty pounds is the normal price, not the local price.' },
    { type: 'Note completion', prompt: 'In the final session, students make a ___', answer: 'teapot', accepted: ['teapot', 'tea pot', 'a teapot'], explanation: 'The last thing students make is a teapot.', evidence: '“in the last session you’ll make a teapot.”' },
    { type: 'Note completion', prompt: 'The studio is above a ___', answer: 'bakery', accepted: ['bakery', 'a bakery', 'baker', 'bakers', 'baker’s'], explanation: 'Priya says the studio is on the first floor above the bakery.', evidence: '“above the bakery.”' },
    { type: 'Note completion', prompt: 'Free parking behind the ___', answer: 'library', accepted: ['library', 'the library'], explanation: 'The free car park is behind the library.', evidence: '“a free car park behind the library.”' },
    { type: 'Note completion', prompt: 'Deposit (£)', answer: '25', accepted: ['25', '£25', 'twenty-five', 'twenty five'], explanation: 'The deposit for this course is twenty-five pounds.', evidence: '“the deposit is twenty-five pounds.”' }
  ]
};
