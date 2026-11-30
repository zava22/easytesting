import { part1 } from './listening-part1.js';
import { part2 } from './listening-part2.js';
import { part3 } from './listening-part3.js';
import { part4 } from './listening-part4.js';

export const listeningParts = [part1, part2, part3, part4];

// Text shown to candidates in practice mode (transcript): speaker labels kept, sound cues and pauses removed.
export function transcriptFor(script) {
  return script
    .split(/\r?\n/)
    .filter(line => line.trim() && !/^\[\[(pause:\d+|chime)\]\]$/.test(line.trim()))
    .map(line => line.replace(/\[\[chime\]\]\s*/g, '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1'))
    .join('\n');
}
