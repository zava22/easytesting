// Exports the Listening scripts (and voice casting) as JSON for the audio generators.
import fs from 'node:fs';
import { listeningParts } from '../server/src/content/listening.js';

const outputPath = process.argv[2];
if (!outputPath) throw new Error('Pass a file path for the temporary script export.');
fs.writeFileSync(outputPath, JSON.stringify({ parts: listeningParts.map(part => ({ title: part.title, script: part.script, voices: part.voices })) }), 'utf8');
