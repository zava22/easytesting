import express from 'express';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { DatabaseSync } from 'node:sqlite';
import { bands as starterBands, reading as readingParts, readingQuestions, readingLayouts } from './initial-data.js';
import { listeningParts, transcriptFor } from './content/listening.js';
import { legacy } from './legacy-fingerprints.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const isProd = process.env.NODE_ENV === 'production';
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = process.env.EASYTESTING_DATA_DIR ? path.resolve(process.env.EASYTESTING_DATA_DIR) : path.join(serverRoot, 'data');
const uploadsDir = process.env.EASYTESTING_UPLOADS_DIR ? path.resolve(process.env.EASYTESTING_UPLOADS_DIR) : path.join(serverRoot, 'uploads');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, 'easytesting.sqlite'));
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);');
const stateRow = db.prepare('SELECT json FROM app_state WHERE id = 1').get();
const databaseSecret = process.env.SESSION_SECRET || 'easytesting-local-session-secret';
const hash = value => crypto.createHmac('sha256', databaseSecret).update(value).digest('hex');
const uuid = () => crypto.randomUUID();
let store;

const STARTER_VERSION = 5;
const fingerprint = value => crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 16);
const audioDir = path.join(serverRoot, 'audio');
const starterAudioFor = order => {
  for (const [ext, mimeType] of [['mp3', 'audio/mpeg'], ['wav', 'audio/wav']]) {
    const filePath = path.join(audioDir, 'listening-part-' + String(order).padStart(2, '0') + '.' + ext);
    if (fs.existsSync(filePath)) return { fileName: 'Listening Part ' + order + '.' + ext, mimeType, filePath };
  }
  return null;
};
// Starter recordings are named listening-part-0N.(mp3|wav); administrator uploads are stored under random UUID names.
const isStarterAudio = audio => !audio || !audio.filePath || /^listening-part-0[1-4]\.(mp3|wav)$/.test(path.basename(audio.filePath)) || !fs.existsSync(audio.filePath);

// Warn at start-up when the recordings were made from an older script than the one now in the code.
function warnIfAudioOutdated() {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(audioDir, 'audio-manifest.json'), 'utf8'));
    const outdated = listeningParts.map((part, index) => (manifest[String(index + 1)] === crypto.createHash('sha256').update(part.script).digest('hex').slice(0, 16) ? 0 : index + 1)).filter(Boolean);
    if (outdated.length) console.warn(`\n!! Listening audio for Part ${outdated.join(', ')} does not match the current scripts. Run "npm run audio" to regenerate it.\n`);
  } catch {
    console.warn('\n!! The Listening recordings were made before the latest script changes. Run "npm run audio" to regenerate them.\n');
  }
}
warnIfAudioOutdated();

function buildListeningSections() {
  return listeningParts.map((part, index) => {
    const sectionQuestions = part.questions.map((item, questionIndex) => ({
      id: 'listening-q-' + (index * 10 + questionIndex + 1),
      number: index * 10 + questionIndex + 1,
      type: item.type,
      prompt: item.prompt,
      answerKey: item.answer,
      acceptedAnswers: item.accepted || [item.answer],
      options: item.options?.length ? item.options : null,
      explanation: {
        why: item.explanation,
        evidence: item.evidence,
        strategy: 'Read the question during the pause and predict the kind of answer. Listen for the final, confirmed detail, not the first one you hear.',
        synonyms: 'Listen for the idea, not only the exact words printed on the page.',
        distractors: item.trap || 'Speakers often mention a wrong detail first and then correct it. Wait for the final answer.'
      }
    }));
    for (const block of part.layout) {
      if (block.type !== 'matching') continue;
      for (const question of sectionQuestions) {
        if (question.number >= block.range[0] && question.number <= block.range[1]) question.options = block.options;
      }
    }
    return {
      id: 'listening-section-' + (index + 1),
      title: part.title,
      banner: part.banner,
      instructions: part.instructions,
      layout: part.layout,
      content: part.script,
      order: index + 1,
      audio: starterAudioFor(index + 1),
      questions: sectionQuestions
    };
  });
}

function buildReadingSections() {
  const readingStarts = [0, 13, 27];
  const readingCounts = [13, 14, 13];
  return readingParts.map((section, index) => ({
    id: 'reading-section-' + (index + 1),
    title: section.title,
    instructions: section.instructions || 'Read the passage and answer the questions.',
    content: section.content,
    layout: readingLayouts[index] || undefined,
    order: index + 1,
    audio: null,
    questions: readingQuestions.slice(readingStarts[index], readingStarts[index] + readingCounts[index]).map((item, questionIndex) => {
      const number = readingStarts[index] + questionIndex + 1;
      return {
        id: 'reading-q-' + number,
        number,
        type: item.type,
        prompt: item.prompt,
        answerKey: item.answer,
        acceptedAnswers: item.accepted || [item.answer],
        options: item.options || null,
        explanation: { why: item.explanation, evidence: item.evidence + ' (Passage ' + (index + 1) + ')', strategy: item.strategy, synonyms: 'Compare meaning and scope; IELTS items often paraphrase passage wording.', distractors: 'Reject options that add a claim, reverse a relationship, or mention details from another paragraph.' }
      };
    })
  }));
}

const LISTENING_DESCRIPTION = 'Four original parts, 40 questions and about 25 minutes of recorded audio with a 40-minute test window.';
function listeningExam(id, title) {
  return { id, kind: 'listening', title, description: LISTENING_DESCRIPTION, durationMinutes: 40, readingType: 'academic', published: true, createdAt: new Date().toISOString(), sections: buildListeningSections() };
}
function buildStarterExams() {
  const now = new Date().toISOString();
  return [
    listeningExam('seed-listening-001', 'IELTS Listening Test 001 · Original Examination'),
    { id: 'seed-reading-001', kind: 'reading', title: 'IELTS Academic Reading Test 001 · Original Examination', description: 'Three original passages and 40 questions across a range of IELTS-style tasks.', durationMinutes: 60, readingType: 'academic', published: true, createdAt: now, sections: buildReadingSections() }
  ];
}

function starterBandRows() {
  return Object.entries(starterBands).flatMap(([kind, ranges]) =>
    ranges.map(([minScore, maxScore, band]) => ({ id: kind + '-' + minScore, kind, minScore, maxScore, band }))
  );
}

let persistTimer = null;
function persist() {
  if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; }
  db.prepare('INSERT INTO app_state (id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(store));
}
// Frequent autosaves (answers, notes, highlights) are batched into one write; everything else saves immediately.
function persistSoon() {
  if (!persistTimer) persistTimer = setTimeout(() => { persistTimer = null; try { persist(); } catch (error) { console.error('Could not save to SQLite.', error); } }, 250);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { try { if (store) persist(); } catch {} process.exit(0); });

/**
 * Upgrades an existing database in place WITHOUT deleting anything.
 *  - Starter content that still matches an earlier shipped version is replaced by the new starter content.
 *  - If an administrator edited a Listening section or uploaded their own recording, that examination is left exactly as it is
 *    and the new starter examination is added beside it.
 */
function upgradeStore() {
  let changed = false;
  if (!Array.isArray(store.sessions)) { store.sessions = []; changed = true; }
  store.meta ||= {};
  const before = store.sessions.length;
  store.sessions = store.sessions.filter(item => item.expiresAt > Date.now());
  if (store.sessions.length !== before) changed = true;
  if ((store.meta.starterVersion || 0) >= STARTER_VERSION) return changed;

  const oldListening = store.exams.find(exam => exam.id === 'seed-listening-001');
  if (oldListening) {
    const sections = [...oldListening.sections].sort((a, b) => a.order - b.order);
    const untouched = sections.length === 4 && sections.every((section, index) => {
      const textOk = legacy.listeningContents[index].includes(fingerprint(section.content));
      const questionsOk = legacy.listeningQuestions[index].includes(fingerprint(JSON.stringify(section.questions.map(question => [question.prompt, question.answerKey]))));
      return textOk && questionsOk && isStarterAudio(section.audio);
    });
    if (untouched) {
      const fresh = buildListeningSections();
      oldListening.sections = fresh;
      oldListening.description = LISTENING_DESCRIPTION;
      if (oldListening.durationMinutes < 40) oldListening.durationMinutes = 40;
      console.log('Upgraded the starter Listening examination to the new neural-voice version.');
    } else if (!store.exams.some(exam => exam.id === 'seed-listening-002')) {
      store.exams.push(listeningExam('seed-listening-002', 'IELTS Listening Test 002 · Original Examination (new starter)'));
      console.log('Your edited Listening examination was kept unchanged. The new starter Listening test was added beside it.');
    }
  }

  // Reading: the starter test now uses different task types per passage. An unedited starter test is replaced; an edited one
  // is left exactly as it is and the new starter test is added beside it.
  const oldReading = store.exams.find(exam => exam.id === 'seed-reading-001');
  if (oldReading) {
    const allQuestions = oldReading.sections.flatMap(section => section.questions || []).sort((a, b) => a.number - b.number);
    const untouched = oldReading.sections.length === 3 && legacy.readingExams.includes(fingerprint(JSON.stringify(allQuestions.map(question => [question.prompt, question.answerKey]))));
    if (untouched) {
      oldReading.sections = buildReadingSections();
      console.log('Upgraded the starter Reading examination to the new mix of question types.');
    } else if (!store.exams.some(exam => exam.id === 'seed-reading-002')) {
      store.exams.push({ id: 'seed-reading-002', kind: 'reading', title: 'IELTS Academic Reading Test 002 · Original Examination (new starter)', description: 'Three original passages and 40 questions across a range of IELTS-style tasks.', durationMinutes: 60, readingType: 'academic', published: true, createdAt: new Date().toISOString(), sections: buildReadingSections() });
      console.log('Your edited Reading examination was kept unchanged. The new starter Reading test was added beside it.');
    }
  }
  store.meta.starterVersion = STARTER_VERSION;
  return true;
}

async function initialise() {
  if (stateRow?.json) {
    store = JSON.parse(stateRow.json);
    if (upgradeStore()) persist();
    return;
  }
  store = {
    meta: { starterVersion: STARTER_VERSION },
    settings: {
      siteName: 'easytesting',
      entrancePasswordHash: await bcrypt.hash(process.env.SITE_PASSWORD || '1234', 10),
      allowResults: false,
      geolocationEnabled: false,
      retentionDays: 365
    },
    sessions: [],
    admins: [{
      id: 'admin-' + uuid(),
      username: process.env.ADMIN_USERNAME || 'admin',
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10)
    }],
    exams: buildStarterExams(),
    candidates: [],
    attempts: [],
    bands: starterBandRows()
  };
  persist();
}

const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const SESSION_DAYS = 30;
const cookieOptions = (maxAge = SESSION_DAYS * 24 * 60 * 60 * 1000) => ({ httpOnly: true, sameSite: 'lax', secure: isProd, maxAge, path: '/' });
const getParam = (req, key = 'id') => String(req.params[key] || '');
const findExam = id => store.exams.find(exam => exam.id === id);
const findQuestion = (exam, id) => exam?.sections.flatMap(section => section.questions).find(question => question.id === id);
const allQuestions = exam => exam.sections.flatMap(section => section.questions).sort((a, b) => a.number - b.number);
const safeQuestion = question => ({ id: question.id, number: question.number, type: question.type, prompt: question.prompt, options: question.options || null });
const publicSettings = () => ({ siteName: store.settings.siteName, allowResults: store.settings.allowResults, geolocationEnabled: store.settings.geolocationEnabled, retentionDays: store.settings.retentionDays });
const candidateFor = attempt => store.candidates.find(candidate => candidate.id === attempt.candidateId) || { id: '', fullName: 'Unknown candidate' };
const examFor = attempt => findExam(attempt.examinationId) || { id: '', title: 'Deleted examination', kind: 'reading' };
const joinedAttempt = attempt => ({ ...attempt, ownerKeyHash: undefined, candidate: candidateFor(attempt), examination: examFor(attempt) });
const ACCESS_REQUIRED = { error: 'Your session has ended. Enter the website password to continue.', code: 'ACCESS_REQUIRED' };

function sessionFor(req) {
  const token = req.cookies?.sid;
  const tokenHash = token && hash(token);
  const session = tokenHash && store.sessions?.find(item => item.tokenHash === tokenHash);
  if (!session || session.expiresAt <= Date.now()) return null;
  // Sliding expiry for candidate sessions: an active candidate is not signed out in the middle of a month of practice.
  if (session.role === 'site' && session.expiresAt - Date.now() < (SESSION_DAYS - 1) * 24 * 60 * 60 * 1000) {
    session.expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
    persistSoon();
  }
  return session;
}
function createSession(res, role, adminId = null, hours = 24 * SESSION_DAYS) {
  const token = crypto.randomBytes(32).toString('base64url');
  store.sessions = (store.sessions || []).filter(item => item.expiresAt > Date.now());
  store.sessions.push({ tokenHash: hash(token), role, adminId, expiresAt: Date.now() + hours * 60 * 60 * 1000 });
  persist();
  res.cookie('sid', token, cookieOptions(hours * 60 * 60 * 1000));
}
const requireAccess = (req, res, next) => {
  const session = sessionFor(req);
  if (!session || !['site', 'admin'].includes(session.role)) return res.status(401).json(ACCESS_REQUIRED);
  req.authSession = session;
  next();
};
const requireAdmin = (req, res, next) => {
  const session = sessionFor(req);
  if (!session || session.role !== 'admin' || !session.adminId) return res.status(401).json({ error: 'Administrator sign-in required.', code: 'ADMIN_REQUIRED' });
  req.authSession = session;
  next();
};
// An attempt is proven by its private key (kept in this browser), so a running exam never depends on the website session.
function attemptByKey(id, key) {
  const attempt = store.attempts.find(item => item.id === id);
  if (!key || String(key).length > 128 || !attempt || attempt.ownerKeyHash !== hash(String(key))) return null;
  return attempt;
}
function ownedAttempt(req, res) {
  const attempt = attemptByKey(getParam(req), req.header('x-attempt-key') || '');
  if (!attempt) { res.status(404).json({ error: 'This attempt was not found in this browser.', code: 'ATTEMPT_NOT_FOUND' }); return null; }
  return attempt;
}
const attemptStart = attempt => (Object.hasOwn(attempt, 'beganAt') ? attempt.beganAt : attempt.startedAt);
const attemptExpiry = attempt => {
  const begun = attemptStart(attempt);
  if (attempt.mode !== 'mock' || !begun) return null;
  return new Date(begun).getTime() + attempt.durationMinutes * 60_000;
};
const GRACE_MS = 45_000; // allows the final autosave/submit that is in flight when the timer reaches zero

const accessLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many attempts. Please wait a few minutes and try again.' } });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many sign-in attempts. Please wait and try again.' } });
app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  if (req.path.startsWith('/api/') && !req.path.startsWith('/api/audio/')) res.setHeader('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/access', (req, res) => {
  const session = sessionFor(req);
  res.json({ allowed: Boolean(session && ['site', 'admin'].includes(session.role)), siteName: store.settings.siteName, allowResults: store.settings.allowResults, geolocationEnabled: store.settings.geolocationEnabled });
});
app.post('/api/access', accessLimiter, asyncRoute(async (req, res) => {
  const password = String(req.body?.password || '');
  if (!password || password.length > 200) return res.status(400).json({ error: 'Enter the website password.' });
  if (!(await bcrypt.compare(password, store.settings.entrancePasswordHash))) return res.status(401).json({ error: 'That password did not match. Try again.' });
  createSession(res, 'site');
  res.json({ allowed: true, siteName: store.settings.siteName, allowResults: store.settings.allowResults, geolocationEnabled: store.settings.geolocationEnabled });
}));
app.post('/api/admin/login', loginLimiter, asyncRoute(async (req, res) => {
  const username = String(req.body?.username || '');
  const password = String(req.body?.password || '');
  const admin = store.admins.find(item => item.username === username);
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return res.status(401).json({ error: 'Administrator username or password is incorrect.' });
  createSession(res, 'admin', admin.id, 8);
  res.json({ ok: true });
}));
app.post('/api/admin/logout', requireAdmin, (req, res) => {
  const tokenHash = hash(req.cookies?.sid || '');
  store.sessions = store.sessions.filter(item => item.tokenHash !== tokenHash);
  persist();
  res.clearCookie('sid', cookieOptions(0));
  res.json({ ok: true });
});
app.get('/api/admin/me', requireAdmin, (_req, res) => res.json({ authenticated: true }));

app.get('/api/exams', requireAccess, (_req, res) => {
  res.json(store.exams.filter(exam => exam.published).map(exam => ({
    id: exam.id, kind: exam.kind, title: exam.title, description: exam.description, durationMinutes: exam.durationMinutes,
    readingType: exam.readingType, questionCount: allQuestions(exam).length, published: exam.published
  })));
});

// ---- Attempts -------------------------------------------------------------------------------------------------
app.post('/api/attempts', requireAccess, (req, res) => {
  const exam = findExam(String(req.body?.examinationId || ''));
  const fullName = String(req.body?.fullName || '').trim();
  const mode = req.body?.mode;
  if (!exam || !exam.published) return res.status(404).json({ error: 'Examination not found.' });
  if (fullName.length < 2 || fullName.length > 100) return res.status(400).json({ error: 'Enter your full name to begin.' });
  if (!['mock', 'practice'].includes(mode)) return res.status(400).json({ error: 'Choose mock or practice mode.' });
  const candidate = { id: uuid(), fullName, createdAt: new Date().toISOString() };
  const attemptKey = crypto.randomBytes(32).toString('base64url');
  const attempt = {
    id: uuid(), candidateId: candidate.id, examinationId: exam.id, mode, status: 'in_progress',
    ownerKeyHash: hash(attemptKey), startedAt: new Date().toISOString(), beganAt: null, durationMinutes: exam.durationMinutes, submittedAt: null,
    score: null, band: null, answers: [], note: '', highlights: [], played: [], locationInfo: null
  };
  store.candidates.push(candidate);
  store.attempts.push(attempt);
  persist();
  res.status(201).json({ id: attempt.id, attemptKey, startedAt: attempt.startedAt, kind: exam.kind, mode, durationMinutes: attempt.durationMinutes });
});

function resultOf(attempt, exam) {
  return { score: attempt.score, maxScore: 40, band: attempt.band, kind: exam.kind, submittedAt: attempt.submittedAt, estimated: true, autoSubmitted: Boolean(attempt.autoSubmitted) };
}
function sectionPayload(exam, section, attempt) {
  const practice = attempt.mode === 'practice';
  return {
    id: section.id, title: section.title, banner: section.banner || null, instructions: section.instructions, order: section.order,
    layout: section.layout || null,
    content: exam.kind === 'reading' ? section.content : undefined,
    transcript: exam.kind === 'listening' && (practice || attempt.status === 'completed') ? transcriptFor(section.content || '') : undefined,
    audioReady: Boolean(section.audio && fs.existsSync(section.audio.filePath || '')),
    audioUrl: section.audio ? '/api/audio/' + section.id : null
  };
}
// Everything the exam screen needs. Answer keys are never included.
app.get('/api/attempts/:id/content', (req, res) => {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return;
  const exam = findExam(attempt.examinationId);
  if (!exam) return res.status(404).json({ error: 'This examination is no longer available.' });
  const begun = attemptStart(attempt);
  res.json({
    attempt: {
      id: attempt.id, mode: attempt.mode, status: attempt.status, startedAt: attempt.startedAt, beganAt: begun || null,
      durationMinutes: attempt.durationMinutes, expiresAt: attemptExpiry(attempt), serverNow: Date.now(),
      candidateName: candidateFor(attempt).fullName,
      answers: Object.fromEntries(attempt.answers.map(item => [item.questionId, item.value])),
      note: attempt.note || '', highlights: attempt.highlights || [], played: attempt.played || [],
      result: attempt.status === 'completed' ? resultOf(attempt, exam) : null
    },
    exam: {
      id: exam.id, kind: exam.kind, title: exam.title, readingType: exam.readingType,
      sections: [...exam.sections].sort((a, b) => a.order - b.order).map(section => sectionPayload(exam, section, attempt)),
      questions: exam.sections.flatMap(section => section.questions.map(question => ({ ...safeQuestion(question), sectionId: section.id }))).sort((a, b) => a.number - b.number)
    }
  });
});
app.post('/api/attempts/:id/begin', (req, res) => {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return;
  if (attempt.status !== 'in_progress') return res.status(409).json({ error: 'This attempt is locked.' });
  if (!attemptStart(attempt)) { attempt.beganAt = new Date().toISOString(); attempt.startedAt = attempt.beganAt; persist(); }
  res.json({ beganAt: attemptStart(attempt), startedAt: attempt.startedAt, expiresAt: attemptExpiry(attempt), serverNow: Date.now() });
});
function writableAttempt(req, res) {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return null;
  if (attempt.status !== 'in_progress') { res.status(409).json({ error: 'This attempt is locked.', code: 'LOCKED' }); return null; }
  const expiry = attemptExpiry(attempt);
  if (expiry && Date.now() > expiry + GRACE_MS) { res.status(409).json({ error: 'Time is up for this attempt.', code: 'TIME_UP' }); return null; }
  return attempt;
}
function setAnswer(attempt, exam, questionId, value) {
  const question = findQuestion(exam, questionId);
  if (!question || typeof value !== 'string' || value.length > 2000) return false;
  const existing = attempt.answers.find(answer => answer.questionId === questionId);
  if (existing) { existing.value = value; delete existing.correct; }
  else attempt.answers.push({ questionId, value });
  return true;
}
app.post('/api/attempts/:id/answer', (req, res) => {
  const attempt = writableAttempt(req, res);
  if (!attempt) return;
  if (!setAnswer(attempt, findExam(attempt.examinationId), String(req.body?.questionId || ''), String(req.body?.value ?? ''))) return res.status(400).json({ error: 'Invalid answer.' });
  persistSoon();
  res.json({ saved: true });
});
app.put('/api/attempts/:id/answers', (req, res) => {
  const attempt = writableAttempt(req, res);
  if (!attempt) return;
  const items = req.body?.answers;
  if (!items || typeof items !== 'object' || Array.isArray(items) || Object.keys(items).length > 100) return res.status(400).json({ error: 'Invalid answers.' });
  const exam = findExam(attempt.examinationId);
  for (const [questionId, value] of Object.entries(items)) setAnswer(attempt, exam, questionId, String(value ?? ''));
  persistSoon();
  res.json({ saved: true });
});
app.put('/api/attempts/:id/note', (req, res) => {
  const attempt = writableAttempt(req, res);
  if (!attempt) return;
  const content = String(req.body?.content || '');
  if (content.length > 15000) return res.status(400).json({ error: 'Notes are too long.' });
  attempt.note = content;
  persistSoon();
  res.json({ saved: true });
});
const HIGHLIGHT_COLOR = /^#[0-9a-fA-F]{6}$/;
app.put('/api/attempts/:id/highlights', (req, res) => {
  const attempt = writableAttempt(req, res);
  if (!attempt) return;
  const highlights = req.body?.highlights;
  const exam = findExam(attempt.examinationId);
  const sectionIds = new Set(exam.sections.map(section => section.id));
  const valid = item => item && sectionIds.has(item.sectionId) && typeof item.text === 'string' && item.text.length > 0 && item.text.length <= 1000 &&
    HIGHLIGHT_COLOR.test(item.color) && Number.isInteger(item.paragraph) && item.paragraph >= 0 && item.paragraph < 10_000_000 &&
    Number.isInteger(item.start) && Number.isInteger(item.end) && item.start >= 0 && item.end > item.start && item.end < 20000 &&
    typeof item.id === 'string' && item.id.length <= 64;
  if (!Array.isArray(highlights) || highlights.length > 300 || !highlights.every(valid)) return res.status(400).json({ error: 'Invalid highlights.' });
  attempt.highlights = highlights.map(({ id, sectionId, paragraph, start, end, text, color }) => ({ id, sectionId, paragraph, start, end, text, color }));
  persistSoon();
  res.json({ saved: true });
});
app.put('/api/attempts/:id/played', (req, res) => {
  const attempt = writableAttempt(req, res);
  if (!attempt) return;
  const sectionId = String(req.body?.sectionId || '');
  const exam = findExam(attempt.examinationId);
  if (!exam.sections.some(section => section.id === sectionId)) return res.status(400).json({ error: 'Unknown section.' });
  attempt.played = [...new Set([...(attempt.played || []), sectionId])];
  persistSoon();
  res.json({ saved: true });
});

function normalize(value) {
  return String(value).toLocaleLowerCase().normalize('NFKC')
    .replace(/[’‘`]/g, "'").replace(/(\d):(\d)/g, '$1.$2')
    .replace(/[^\p{L}\p{N}.' ]/gu, ' ').replace(/\s+/g, ' ').replace(/\.+$/, '').trim();
}
const isCorrect = (question, value) => {
  const accepted = Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length ? question.acceptedAnswers : [question.answerKey];
  const given = normalize(value);
  return Boolean(given) && [question.answerKey, ...accepted].some(item => normalize(item) === given);
};
function reviewFor(attempt, exam) {
  const answers = new Map(attempt.answers.map(answer => [answer.questionId, answer]));
  return allQuestions(exam).map(question => ({
    ...safeQuestion(question), yourAnswer: answers.get(question.id)?.value || '', correct: Boolean(answers.get(question.id)?.correct),
    answer: question.answerKey, explanation: question.explanation || {}
  }));
}
// Marks every question (unanswered = incorrect) and locks the attempt. Used for a normal submit and for time expiry.
function finalizeAttempt(attempt, { automatic = false } = {}) {
  const exam = findExam(attempt.examinationId);
  const questions = allQuestions(exam);
  const answers = new Map(attempt.answers.map(answer => [answer.questionId, answer]));
  let score = 0;
  for (const question of questions) {
    const answer = answers.get(question.id) || { questionId: question.id, value: '' };
    answer.correct = isCorrect(question, answer.value);
    if (answer.correct) score++;
    answers.set(question.id, answer);
  }
  attempt.answers = questions.map(question => answers.get(question.id));
  const bandKind = exam.kind === 'reading' ? 'reading_' + exam.readingType : 'listening';
  const conversion = store.bands.find(row => row.kind === bandKind && row.minScore <= score && row.maxScore >= score);
  attempt.status = 'completed';
  attempt.score = score;
  attempt.band = conversion?.band ?? 0;
  attempt.submittedAt = new Date().toISOString();
  if (automatic) attempt.autoSubmitted = true;
  persist();
  return resultOf(attempt, exam);
}
app.post('/api/attempts/:id/submit', (req, res) => {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return;
  const exam = findExam(attempt.examinationId);
  if (attempt.status === 'completed') return res.json({ ...resultOf(attempt, exam), alreadySubmitted: true, review: reviewFor(attempt, exam) });
  // Candidates may finish at any time. Answers still blank when they submit, or when time runs out, are marked incorrect.
  const incoming = req.body?.answers;
  if (incoming && typeof incoming === 'object' && !Array.isArray(incoming) && Object.keys(incoming).length <= 100) {
    for (const [questionId, value] of Object.entries(incoming)) setAnswer(attempt, exam, questionId, String(value ?? ''));
  }
  const expiry = attemptExpiry(attempt);
  const result = finalizeAttempt(attempt, { automatic: Boolean(expiry && Date.now() >= expiry) });
  res.json({ ...result, review: reviewFor(attempt, exam) });
});
app.get('/api/attempts/:id/review', (req, res) => {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return;
  if (attempt.status !== 'completed') return res.status(403).json({ error: 'Explanations are shown after you submit.' });
  const exam = findExam(attempt.examinationId);
  res.json({ ...resultOf(attempt, exam), review: reviewFor(attempt, exam) });
});
// Practice mode only: check one answer and read its explanation.
app.post('/api/attempts/:id/check', (req, res) => {
  const attempt = ownedAttempt(req, res);
  if (!attempt) return;
  if (attempt.mode !== 'practice' && attempt.status !== 'completed') return res.status(403).json({ error: 'Answers are hidden during a mock examination.' });
  const exam = findExam(attempt.examinationId);
  const question = findQuestion(exam, String(req.body?.questionId || ''));
  if (!question) return res.status(400).json({ error: 'Unknown question.' });
  const value = req.body?.value !== undefined ? String(req.body.value) : String(attempt.answers.find(answer => answer.questionId === question.id)?.value || '');
  res.json({ correct: isCorrect(question, value), answer: question.answerKey, explanation: question.explanation || {} });
});

// Recordings: a signed-in candidate, or the owner of an attempt on that examination, may stream the audio (with Range support).
app.get('/api/audio/:sectionId', (req, res) => {
  const found = findSection(getParam(req, 'sectionId'));
  const attempt = req.query.attempt ? attemptByKey(String(req.query.attempt), String(req.query.key || '')) : null;
  const session = sessionFor(req);
  const allowed = (attempt && found && attempt.examinationId === found.exam.id) || (session && ['site', 'admin'].includes(session.role));
  if (!allowed) return res.status(401).json(ACCESS_REQUIRED);
  const section = found?.section;
  if (!section?.audio || !fs.existsSync(section.audio.filePath)) return res.status(404).json({ error: 'Recording has not been uploaded yet.' });
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.type(section.audio.mimeType).sendFile(section.audio.filePath);
});
function findSection(sectionId) {
  for (const exam of store.exams) {
    const section = exam.sections.find(item => item.id === sectionId);
    if (section) return { exam, section };
  }
  return null;
}

// Timed attempts that were never submitted (browser closed, laptop asleep) are saved and marked once time has expired.
function sweepExpiredAttempts() {
  let count = 0;
  for (const attempt of store.attempts) {
    if (attempt.status !== 'in_progress') continue;
    const expiry = attemptExpiry(attempt);
    if (expiry && Date.now() > expiry + GRACE_MS * 2 && findExam(attempt.examinationId)) { finalizeAttempt(attempt, { automatic: true }); count++; }
  }
  if (count) console.log('Saved and marked ' + count + ' timed attempt(s) whose time had expired.');
}

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const completed = store.attempts.filter(attempt => attempt.status === 'completed');
  const average = kind => {
    const rows = completed.filter(attempt => examFor(attempt).kind === kind);
    return { avgScore: rows.length ? rows.reduce((sum, row) => sum + row.score, 0) / rows.length : 0, avgBand: rows.length ? rows.reduce((sum, row) => sum + row.band, 0) / rows.length : 0 };
  };
  const recent = [...store.attempts].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 8).map(joinedAttempt);
  res.json({ candidates: store.candidates.length, attempts: store.attempts.length, completed: completed.length, incomplete: store.attempts.length - completed.length, listening: average('listening'), reading: average('reading'), recent });
});
app.get('/api/admin/attempts', requireAdmin, (req, res) => {
  const search = String(req.query.search || '').toLocaleLowerCase();
  const kind = ['reading', 'listening'].includes(req.query.kind) ? req.query.kind : '';
  const rows = [...store.attempts].filter(attempt => {
    const matchesName = !search || candidateFor(attempt).fullName.toLocaleLowerCase().includes(search);
    const matchesKind = !kind || examFor(attempt).kind === kind;
    return matchesName && matchesKind;
  }).sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 500).map(joinedAttempt);
  res.json(rows);
});
app.get('/api/admin/attempts/:id', requireAdmin, (req, res) => {
  const attempt = store.attempts.find(item => item.id === getParam(req));
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
  const exam = examFor(attempt);
  const answers = attempt.answers.map(answer => ({ ...answer, question: findQuestion(exam, answer.questionId) })).filter(answer => answer.question).sort((a, b) => a.question.number - b.question.number);
  res.json({ ...joinedAttempt(attempt), answers, highlights: attempt.highlights || [], note: attempt.note || '' });
});
app.delete('/api/admin/attempts/:id', requireAdmin, (req, res) => {
  const index = store.attempts.findIndex(item => item.id === getParam(req));
  if (index < 0) return res.status(404).json({ error: 'Attempt not found.' });
  const [removed] = store.attempts.splice(index, 1);
  if (!store.attempts.some(item => item.candidateId === removed.candidateId)) store.candidates = store.candidates.filter(candidate => candidate.id !== removed.candidateId);
  persist();
  res.json({ deleted: true });
});
app.get('/api/admin/exams', requireAdmin, (_req, res) => {
  res.json(store.exams.map(exam => ({
    ...exam,
    sections: exam.sections.map(section => ({
      ...section,
      audio: section.audio ? { fileName: section.audio.fileName, mimeType: section.audio.mimeType, uploadedAt: section.audio.uploadedAt } : null,
      questions: section.questions.map(question => ({ ...question }))
    })),
    questions: allQuestions(exam),
    _count: { questions: allQuestions(exam).length }
  })));
});
app.post('/api/admin/exams', requireAdmin, (req, res) => {
  const kind = req.body?.kind;
  const title = String(req.body?.title || '').trim();
  if (!['listening', 'reading'].includes(kind) || title.length < 3 || title.length > 160) return res.status(400).json({ error: 'Check the examination details.' });
  const exam = { id: uuid(), kind, title, description: String(req.body?.description || '').slice(0, 500), durationMinutes: Number(req.body?.durationMinutes) || (kind === 'listening' ? 40 : 60), readingType: req.body?.readingType === 'general' ? 'general' : 'academic', published: false, createdAt: new Date().toISOString(), sections: [] };
  store.exams.push(exam);
  persist();
  res.status(201).json(exam);
});
app.patch('/api/admin/exams/:id', requireAdmin, (req, res) => {
  const exam = findExam(getParam(req));
  if (!exam) return res.status(404).json({ error: 'Examination not found.' });
  if (req.body?.title !== undefined) exam.title = String(req.body.title).trim().slice(0, 160);
  if (req.body?.description !== undefined) exam.description = String(req.body.description).slice(0, 500);
  if (req.body?.durationMinutes !== undefined) exam.durationMinutes = Number(req.body.durationMinutes);
  if (req.body?.published !== undefined) {
    if (req.body.published && allQuestions(exam).length !== 40) return res.status(409).json({ error: 'An examination needs exactly 40 questions before it can be published.' });
    exam.published = Boolean(req.body.published);
  }
  persist();
  res.json(exam);
});
app.post('/api/admin/exams/:id/sections', requireAdmin, (req, res) => {
  const exam = findExam(getParam(req));
  const title = String(req.body?.title || '').trim();
  if (!exam) return res.status(404).json({ error: 'Examination not found.' });
  if (title.length < 2 || title.length > 120) return res.status(400).json({ error: 'Invalid section.' });
  const section = { id: uuid(), title, instructions: String(req.body?.instructions || '').slice(0, 1000), content: String(req.body?.content || '').slice(0, 60000), order: Number(req.body?.order) || exam.sections.length + 1, audio: null, questions: [] };
  exam.sections.push(section);
  persist();
  res.status(201).json(section);
});
app.patch('/api/admin/sections/:id', requireAdmin, (req, res) => {
  const found = findSection(getParam(req));
  if (!found) return res.status(404).json({ error: 'Section not found.' });
  for (const key of ['title', 'banner', 'instructions', 'content']) if (req.body?.[key] !== undefined) found.section[key] = String(req.body[key]).slice(0, key === 'content' ? 60000 : key === 'title' ? 120 : 1000);
  persist();
  res.json(found.section);
});
app.post('/api/admin/sections/:id/questions', requireAdmin, (req, res) => {
  const found = findSection(getParam(req));
  if (!found) return res.status(404).json({ error: 'Section not found.' });
  const number = Number(req.body?.number);
  const prompt = String(req.body?.prompt || '').trim();
  const answerKey = String(req.body?.answerKey || '').trim();
  if (!Number.isInteger(number) || number < 1 || number > 100 || prompt.length < 2 || !answerKey) return res.status(400).json({ error: 'Invalid question details.' });
  if (allQuestions(found.exam).some(question => question.number === number)) return res.status(409).json({ error: 'That question number is already used in this examination.' });
  const question = {
    id: uuid(), number, type: String(req.body?.type || 'Short answer').slice(0, 60), prompt: prompt.slice(0, 2000), answerKey: answerKey.slice(0, 500),
    acceptedAnswers: Array.isArray(req.body?.acceptedAnswers) ? req.body.acceptedAnswers : [answerKey],
    options: Array.isArray(req.body?.options) && req.body.options.length ? req.body.options : null,
    explanation: req.body?.explanation || {}
  };
  found.section.questions.push(question);
  persist();
  res.status(201).json(question);
});
app.patch('/api/admin/questions/:id', requireAdmin, (req, res) => {
  let question = null;
  for (const exam of store.exams) for (const section of exam.sections) question ||= section.questions.find(item => item.id === getParam(req));
  if (!question) return res.status(404).json({ error: 'Question not found.' });
  for (const key of ['prompt', 'answerKey', 'acceptedAnswers', 'options', 'explanation']) if (req.body?.[key] !== undefined) question[key] = req.body[key];
  persist();
  res.json(question);
});

const audioStorage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadsDir),
  filename: (_req, file, callback) => callback(null, uuid() + path.extname(file.originalname).toLowerCase())
});
const audioUpload = multer({
  storage: audioStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, ['.mp3', '.wav', '.m4a'].includes(path.extname(file.originalname).toLowerCase()))
});
app.post('/api/admin/sections/:id/audio', requireAdmin, audioUpload.single('audio'), (req, res) => {
  const found = findSection(getParam(req));
  if (!found) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(404).json({ error: 'Section not found.' });
  }
  if (!req.file) return res.status(400).json({ error: 'Choose an MP3, WAV or M4A recording under 100 MB.' });
  found.section.audio = { fileName: req.file.originalname, mimeType: req.file.mimetype || 'application/octet-stream', filePath: req.file.path, uploadedAt: new Date().toISOString() };
  persist();
  res.status(201).json({ id: found.section.id, fileName: found.section.audio.fileName });
});
app.get('/api/admin/settings', requireAdmin, (_req, res) => res.json(publicSettings()));
app.patch('/api/admin/settings', requireAdmin, asyncRoute(async (req, res) => {
  if (req.body?.siteName !== undefined) store.settings.siteName = String(req.body.siteName).trim().slice(0, 80);
  if (req.body?.allowResults !== undefined) store.settings.allowResults = Boolean(req.body.allowResults);
  if (req.body?.geolocationEnabled !== undefined) store.settings.geolocationEnabled = Boolean(req.body.geolocationEnabled);
  if (req.body?.retentionDays !== undefined) store.settings.retentionDays = Number(req.body.retentionDays);
  if (req.body?.entrancePassword) {
    if (String(req.body.entrancePassword).length < 4) return res.status(400).json({ error: 'Website password must contain at least four characters.' });
    store.settings.entrancePasswordHash = await bcrypt.hash(String(req.body.entrancePassword), 10);
  }
  persist();
  res.json(publicSettings());
}));
app.patch('/api/admin/password', requireAdmin, asyncRoute(async (req, res) => {
  const admin = store.admins.find(item => item.id === req.authSession.adminId);
  if (!admin || !(await bcrypt.compare(String(req.body?.currentPassword || ''), admin.passwordHash))) return res.status(401).json({ error: 'Current password is incorrect.' });
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 10) return res.status(400).json({ error: 'Use a new administrator password with at least 10 characters.' });
  admin.passwordHash = await bcrypt.hash(newPassword, 10);
  persist();
  res.json({ updated: true });
}));
app.get('/api/admin/bands', requireAdmin, (_req, res) => res.json(store.bands));
app.put('/api/admin/bands', requireAdmin, (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows) || !rows.length || rows.some(row => !['listening', 'reading_academic', 'reading_general'].includes(row.kind) || Number(row.minScore) < 0 || Number(row.maxScore) > 40 || Number(row.maxScore) < Number(row.minScore) || Number(row.band) < 0 || Number(row.band) > 9)) return res.status(400).json({ error: 'Invalid band conversion rows.' });
  store.bands = rows.map(row => ({ id: uuid(), kind: row.kind, minScore: Number(row.minScore), maxScore: Number(row.maxScore), band: Number(row.band) }));
  persist();
  res.json({ saved: true });
});

if (isProd) {
  const clientDist = path.resolve(serverRoot, '../client/dist');
  app.use(express.static(clientDist, { index: false }));
  app.get('*', (_req, res, next) => {
    const indexFile = path.join(clientDist, 'index.html');
    if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
    next();
  });
}
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Recording exceeds the 100 MB limit.' : 'The recording could not be uploaded.' });
  res.status(500).json({ error: 'The server could not complete that request.' });
});

initialise().then(() => {
  sweepExpiredAttempts();
  setInterval(() => { try { sweepExpiredAttempts(); } catch (error) { console.error(error); } }, 60_000).unref();
  app.listen(port, () => console.log('easytesting API listening on http://localhost:' + port));
}).catch(error => {
  console.error('Could not open the local easytesting database.', error);
  process.exit(1);
});
