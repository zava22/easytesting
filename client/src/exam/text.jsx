import { Fragment } from 'react';
import { HText } from './Passage';

/** Renders **bold** inside plain strings (used for instructions such as "Write **ONE WORD** for each answer"). */
export function Inline({ text, unit }) {
  return String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, index) => {
    const bold = part.startsWith('**');
    const value = bold ? part.slice(2, -2) : part;
    return unit === undefined
      ? (bold ? <strong key={index}>{value}</strong> : <Fragment key={index}>{value}</Fragment>)
      : <HText key={index} unit={unit + index} text={value} bold={bold} />;
  });
}

export const labelTime = seconds => {
  const safe = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};
export const clock = seconds => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

/** Options may arrive as "A  text" (Listening) or as plain text (Reading). Returns { letter, text }. */
export function optionParts(option, index) {
  const match = /^([A-H]|[ivx]{1,5})\s{2}(.*)$/s.exec(option); // A–H letters, or i–x roman numerals for lists of headings
  return match ? { letter: match[1], text: match[2] } : { letter: String.fromCharCode(65 + index), text: option };
}

const TFNG = /true\s*\/\s*false/i;
const YNNG = /yes\s*\/\s*no/i;
export const kindOf = question => {
  const type = question.type || '';
  if (YNNG.test(type)) return 'yesno';
  if (TFNG.test(type)) return 'truefalse';
  if (/matching information/i.test(type)) return 'paragraph';
  if (question.options?.length) return /matching$/i.test(type) && !/headings/i.test(type) ? 'select' : 'choice';
  return 'text';
};

const INSTRUCTIONS = {
  truefalse: ['Do the following statements agree with the information given in the passage?', 'Choose **TRUE** if the statement agrees with the information, **FALSE** if the statement contradicts the information, or **NOT GIVEN** if there is no information on this.'],
  yesno: ['Do the following statements agree with the views of the writer in the passage?', 'Choose **YES** if the statement agrees with the writer’s views, **NO** if it contradicts them, or **NOT GIVEN** if it is impossible to say what the writer thinks.'],
  choice: ['Choose the correct letter, **A**, **B** or **C**.'],
  paragraph: ['Which paragraph contains the following information?', 'Choose the correct letter from the paragraphs of the passage.'],
  select: ['Choose the correct answer from the list.'],
  text: ['Answer the questions below.', 'Write **NO MORE THAN TWO WORDS** for each answer.']
};
const chooseLine = count => {
  const letters = Array.from({ length: Math.min(Math.max(count || 3, 2), 8) }, (_, i) => String.fromCharCode(65 + i));
  return `Choose the correct letter, ${letters.slice(0, -1).map(l => `**${l}**`).join(', ')} or **${letters.at(-1)}**.`;
};
const TYPE_INSTRUCTIONS = [
  [/sentence completion/i, ['Complete the sentences below.', 'Write **ONE WORD ONLY** from the passage for each answer.']],
  [/summary completion/i, ['Complete the summary below.', 'Write **ONE WORD ONLY** from the passage for each answer.']],
  [/matching headings/i, ['Choose the best heading from the list.']],
  [/note completion|form completion/i, ['Complete the notes below.', 'Write **ONE WORD AND/OR A NUMBER** for each answer.']]
];

/**
 * Builds the blocks shown for one part: the section's own layout (forms, notes, matching boxes) where it has one, and
 * automatically grouped question runs (same type next to each other) for everything else.
 */
export function buildBlocks(section, questions) {
  const blocks = [];
  const covered = new Set();
  for (const block of section.layout || []) {
    blocks.push({ ...block, questions: questions.filter(q => q.number >= block.range[0] && q.number <= block.range[1]) });
    questions.forEach(q => { if (q.number >= block.range[0] && q.number <= block.range[1]) covered.add(q.id); });
  }
  const rest = questions.filter(q => !covered.has(q.id));
  let run = [];
  const flush = () => {
    if (!run.length) return;
    const first = run[0];
    const kind = kindOf(first);
    const byType = TYPE_INSTRUCTIONS.find(([pattern]) => pattern.test(first.type || ''));
    const range = run.length > 1 ? [run[0].number, run[run.length - 1].number] : [run[0].number, run[0].number];
    blocks.push({
      type: 'questions', range, auto: true, kind, questions: run,
      heading: range[0] === range[1] ? `Question ${range[0]}` : `Questions ${range[0]}–${range[1]}`,
      instructions: byType ? byType[1] : kind === 'choice' ? [chooseLine(first.options?.length)] : INSTRUCTIONS[kind] || INSTRUCTIONS.text
    });
    run = [];
  };
  for (const q of rest) {
    if (run.length && (q.type !== run[0].type || kindOf(q) !== kindOf(run[0]))) flush();
    run.push(q);
  }
  flush();
  return blocks.sort((a, b) => a.range[0] - b.range[0]);
}
