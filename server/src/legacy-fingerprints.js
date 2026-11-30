// SHA-256 fingerprints (first 16 hex chars) of the starter content shipped in earlier versions.
// The upgrade in index.js only replaces starter content that still matches these fingerprints, so any
// administrator edit to a question, script or recording is detected and preserved.
export const legacy = {
  // per part: question fingerprints of every earlier starter version
  listeningQuestions: [
    ['d5a589359c6cc2dc', '35dd1c9e28b444fe', '088b3daea614ba57'],
    ['a06223beb8840ead', 'fd96b94c5569b111'],
    ['d028ffa53452efd0', '5c56fe40b1f197db'],
    ['d38e49380f979a0f', '60dfe3a874947be2']
  ],
  listeningContents: [
    ['7505104a2f14efb2', '1e3b7f0bcca43581', 'e68a4a96315cdb51', '3ae9506bd7f5a0b9'],
    ['d950269d12cdc9aa', '9614bb05e803554d', 'a0d4adaaed33e6bf'],
    ['0bafa43bb0c8b6d0', 'a9277f7f5273e0b7', 'b054f937ddad8777'],
    ['f625b96b428c3fe5', '623d9165749a09ea', 'f7e764f6bed3ca2d']
  ],
  // all 40 reading questions (prompt + answer) of the previous starter test
  readingExams: ['0bb8a65a22dae859', '18f464683dddba23'],
  readingContents: [
    ['14495aaec2158a26', '61e6b1d9dcfc6391'],
    ['0cd50e75425abb1e', '928c291e24506f14'],
    ['c7534811390d2b9a', 'bf580a5d18c30377']
  ],
  // reading question number -> [prompt fingerprint, answer fingerprint] of the original wording
  readingQuestions: {
    5: ['e97fec7d68be6f0a', '737bf6e9bbebc223'],
    10: ['aec61852769b2525', '6b23c0d5f35d1b11'],
    32: ['30ba9f605af6da21', '1ea442a134b2a184'],
    38: ['0d484b486bb3b882', 'f2cf6566979eb5e6'],
    40: ['4e5d8a81d1eb3214', '50972bb8166e18a8']
  }
};
