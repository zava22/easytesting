import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock3, FileText, Headphones, LogOut, Pause, Play, RotateCcw, SkipBack, SkipForward, Square, StickyNote, Volume2, X } from 'lucide-react';
import { api, apiBase, attemptHeaders, OFFLINE_MESSAGE } from './api';
import QuestionSheet from './exam/Blocks';
import Passage, { HighlightRoot, HighlightSummary, upgradeHighlights } from './exam/Passage';
import { buildBlocks, clock, labelTime, optionParts } from './exam/text';

const readJson = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be full or blocked */ } };

const XTHEMES = [
  { id: 'light', label: 'White', dot: '#ffffff' },
  { id: 'cream', label: 'Cream', dot: '#f3e1b8' },
  { id: 'dark', label: 'Dark', dot: '#141920' },
  { id: 'contrast', label: 'High contrast', dot: '#fff35c' }
];
function ThemeDots({ value, onChange }) {
  return (
    <div className="xm-themes" role="group" aria-label="Exam screen colours">
      {XTHEMES.map(t => <button key={t.id} type="button" className="xm-theme-dot" style={{ '--dot': t.dot }} aria-pressed={value === t.id} aria-label={`${t.label} colours`} title={`${t.label} colours`} onClick={() => onChange(t.id)} />)}
    </div>
  );
}

function soundCheck() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.frequency.value = 660; gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.05); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 1.2);
    window.setTimeout(() => ctx.close(), 1500);
  } catch { /* no Web Audio */ }
}

export default function ExamPage() {
  const { attemptId = '' } = useParams();
  const navigate = useNavigate();
  const meta = useMemo(() => readJson(`easytesting-attempt-${attemptId}`, null), [attemptId]);
  const headers = useMemo(() => (meta ? attemptHeaders(meta.attemptKey) : {}), [meta]);
  const [xtheme, setXthemeState] = useState(() => { try { const t = localStorage.getItem('easytesting-exam-theme'); return XTHEMES.some(x => x.id === t) ? t : 'light'; } catch { return 'light'; } });
  const setXtheme = value => { setXthemeState(value); try { localStorage.setItem('easytesting-exam-theme', value); } catch { /* ignore */ } };
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(meta ? '' : 'missing');
  const [loadTick, setLoadTick] = useState(0);
  const [answers, setAnswers] = useState(() => readJson(`easytesting-answers-${attemptId}`, {}));
  const [notes, setNotes] = useState(() => localStorage.getItem(`easytesting-notes-${attemptId}`) || '');
  const [highlights, setHighlights] = useState([]);
  const [checks, setChecks] = useState({});
  const [struck, setStruck] = useState(() => readJson(`easytesting-struck-${attemptId}`, {})); // crossed-out answers
  useEffect(() => { writeJson(`easytesting-struck-${attemptId}`, struck); }, [struck, attemptId]);
  const onStrike = (id, force) => setStruck(old => {
    const next = { ...old }; const on = force === undefined ? !old[id] : force;
    if (on) next[id] = true; else delete next[id];
    return next;
  });
  const [result, setResult] = useState(null);
  const [review, setReview] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [offset, setOffset] = useState(0);
  const [remaining, setRemaining] = useState(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [activeQ, setActiveQ] = useState(1);
  const [pane, setPane] = useState('questions');
  const [noteOpen, setNoteOpen] = useState(false);
  const [dialog, setDialog] = useState(null); // 'submit' | 'exit' | 'review'
  const [saveState, setSaveState] = useState('saved');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [played, setPlayed] = useState([]);
  const [audioIdx, setAudioIdx] = useState(-1);
  const [audioState, setAudioState] = useState('idle'); // idle | playing | finished | blocked
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [speed, setSpeed] = useState(1);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const audioRef = useRef(null);
  const submitting = useRef(false);

  // ---- load ------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!meta) return undefined;
    let live = true;
    api(`/api/attempts/${attemptId}/content`, { headers }).then(payload => {
      if (!live) return;
      setLoadError('');
      setOffset(payload.attempt.serverNow - Date.now());
      setExpiresAt(payload.attempt.expiresAt);
      setAnswers(old => ({ ...payload.attempt.answers, ...old }));
      setNotes(old => old || payload.attempt.note || '');
      const saved = payload.attempt.highlights?.length ? payload.attempt.highlights : readJson(`easytesting-highlights-${attemptId}`, []);
      setHighlights(upgradeHighlights(saved, payload.exam.sections));
      setPlayed(payload.attempt.played || []);
      setData(payload);
      if (payload.attempt.result) { setResult(payload.attempt.result); api(`/api/attempts/${attemptId}/review`, { headers }).then(r => setReview(r.review)).catch(() => {}); }
    }).catch(error => { if (live) setLoadError(error.code === 'OFFLINE' ? 'offline' : error.status === 404 ? 'missing' : error.message); });
    return () => { live = false; };
  }, [attemptId, headers, meta, loadTick]);

  const exam = data?.exam;
  const attempt = data?.attempt;
  const mock = attempt?.mode === 'mock';
  const practice = attempt?.mode === 'practice';
  const listening = exam?.kind === 'listening';
  const sections = exam?.sections || [];
  const section = sections[sectionIdx];
  const questions = exam?.questions || [];
  const begun = !mock || Boolean(expiresAt);
  const timeUp = mock && remaining !== null && remaining <= 0;
  const locked = Boolean(result) || timeUp || !begun;
  const sectionQuestions = useCallback(s => questions.filter(q => q.sectionId === s.id), [questions]);
  const answered = q => Boolean((answers[q.id] || '').trim());
  const answeredCount = questions.filter(answered).length;
  const total = questions.length;

  // ---- timer -------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!mock || !expiresAt || result) return undefined;
    const tick = () => setRemaining(Math.ceil((expiresAt - (Date.now() + offset)) / 1000));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [mock, expiresAt, offset, result]);

  // ---- saving ------------------------------------------------------------------------------------------------
  useEffect(() => { writeJson(`easytesting-answers-${attemptId}`, answers); }, [answers, attemptId]);
  useEffect(() => { try { localStorage.setItem(`easytesting-notes-${attemptId}`, notes); } catch { /* ignore */ } }, [notes, attemptId]);
  useEffect(() => { writeJson(`easytesting-highlights-${attemptId}`, highlights); }, [highlights, attemptId]);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!data || result || !Object.keys(answers).length) return undefined;
    setSaveState('saving');
    const timer = window.setTimeout(() => {
      api(`/api/attempts/${attemptId}/answers`, { method: 'PUT', headers, body: JSON.stringify({ answers }) })
        .then(() => setSaveState('saved'))
        .catch(error => { if (error.status === 409) setSaveState('saved'); else { setSaveState('offline'); window.setTimeout(() => setRetry(n => n + 1), 5000); } });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [answers, data, result, attemptId, headers, retry]);
  useEffect(() => {
    if (!data || result) return undefined;
    const timer = window.setTimeout(() => api(`/api/attempts/${attemptId}/note`, { method: 'PUT', headers, body: JSON.stringify({ content: notes }) }).catch(() => {}), 700);
    return () => window.clearTimeout(timer);
  }, [notes, data, result, attemptId, headers]);
  useEffect(() => {
    if (!data || result) return undefined;
    const timer = window.setTimeout(() => api(`/api/attempts/${attemptId}/highlights`, { method: 'PUT', headers, body: JSON.stringify({ highlights }) }).catch(() => {}), 500);
    return () => window.clearTimeout(timer);
  }, [highlights, data, result, attemptId, headers]);

  // ---- submit ------------------------------------------------------------------------------------------------
  const submit = useCallback(async automatic => {
    if (submitting.current || result || !data) return;
    submitting.current = true; setBusy(true); setNotice(automatic ? 'Time is up. Saving and marking your answers…' : '');
    audioRef.current?.pause();
    try {
      const saved = await api(`/api/attempts/${attemptId}/submit`, { method: 'POST', headers, body: JSON.stringify({ answers }) });
      setResult(saved); setReview(saved.review); setDialog(null); setNotice('');
      writeJson(`easytesting-result-${attemptId}`, { ...saved, review: undefined, title: exam.title, kind: exam.kind, date: new Date(saved.submittedAt).toLocaleString(), candidateName: meta.candidateName });
    } catch (error) {
      setNotice((error.code === 'OFFLINE' ? OFFLINE_MESSAGE : error.message) + (automatic ? ' Retrying…' : ''));
      if (automatic) window.setTimeout(() => { submitting.current = false; setRetry(n => n + 1); }, 4000);
    } finally { setBusy(false); if (!automatic || !submitting.current) submitting.current = false; }
  }, [answers, attemptId, data, exam, headers, meta, result]);
  useEffect(() => { if (timeUp && !result && data) submit(true); }, [timeUp, result, data, retry, submit]);

  useEffect(() => {
    if (!mock || result) return undefined;
    const warn = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [mock, result]);

  // ---- audio -------------------------------------------------------------------------------------------------
  const audioSrc = s => `${apiBase}${s.audioUrl}?attempt=${attemptId}&key=${encodeURIComponent(meta.attemptKey)}`;
  const markPlayed = sectionId => { setPlayed(old => [...new Set([...old, sectionId])]); api(`/api/attempts/${attemptId}/played`, { method: 'PUT', headers, body: JSON.stringify({ sectionId }) }).catch(() => {}); };
  const startRecording = useCallback(idx => {
    const audio = audioRef.current; const s = sections[idx];
    if (!audio || !s?.audioUrl) { setAudioState('finished'); return Promise.resolve(false); }
    audio.src = audioSrc(s); audio.volume = volume; audio.playbackRate = 1;
    setAudioIdx(idx); setSectionIdx(idx); setActiveQ(sectionQuestions(s)[0]?.number || 1); setAudioTime(0); setAudioDuration(0);
    return audio.play().then(() => { setAudioState('playing'); markPlayed(s.id); return true; }).catch(() => { setAudioState('blocked'); return false; });
  }, [sections, volume, sectionQuestions]); // eslint-disable-line react-hooks/exhaustive-deps
  const onEnded = () => {
    if (!mock) { setAudioState('idle'); return; }
    const next = sections.findIndex((s, i) => i > audioIdx && s.audioUrl);
    if (next >= 0) startRecording(next); else setAudioState('finished');
  };
  const nextUnplayed = () => { const i = sections.findIndex(s => s.audioUrl && !played.includes(s.id)); return i < 0 ? -1 : i; };
  const beginTest = async () => {
    setNotice('');
    let started = null;
    if (listening) started = startRecording(0); // must run inside the click so the browser allows sound
    try {
      const r = await api(`/api/attempts/${attemptId}/begin`, { method: 'POST', headers });
      setOffset(r.serverNow - Date.now()); setExpiresAt(r.expiresAt);
      if (started) await started;
    } catch (error) { audioRef.current?.pause(); setAudioState('idle'); setNotice(error.message); }
  };
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);
  useEffect(() => () => audioRef.current?.pause(), []);
  const stopPractice = () => {
    const audio = audioRef.current; if (!audio) return;
    audio.pause(); try { audio.currentTime = 0; } catch { /* not loaded yet */ }
    setAudioTime(0); setAudioState('idle');
  };
  const skipPractice = seconds => {
    const audio = audioRef.current; if (!audio || audioIdx !== sectionIdx) return;
    audio.currentTime = Math.min(Math.max(0, audio.currentTime + seconds), audio.duration || audio.currentTime + seconds);
  };
  // A practice recording belongs to its part: moving to another part stops it.
  useEffect(() => {
    if (!practice || audioIdx < 0 || audioIdx === sectionIdx) return;
    audioRef.current?.pause(); setAudioState('idle');
  }, [practice, audioIdx, sectionIdx]);
  const togglePractice = () => {
    const audio = audioRef.current; if (!audio || !section?.audioUrl) return;
    if (!audio.src || audioIdx !== sectionIdx) { audio.src = audioSrc(section); audio.load(); setAudioIdx(sectionIdx); setAudioTime(0); }
    audio.playbackRate = speed;
    if (audio.paused) audio.play().then(() => setAudioState('playing')).catch(() => setNotice('The recording could not be played.')); else { audio.pause(); setAudioState('idle'); }
  };

  // ---- navigation --------------------------------------------------------------------------------------------
  const maxPlayed = Math.max(audioIdx, ...sections.map((s, i) => (played.includes(s.id) ? i : -1)));
  const reachable = idx => !mock || !listening || sections[idx]?.audioUrl == null || idx <= maxPlayed;
  const goTo = number => {
    const q = questions.find(item => item.number === number); if (!q) return;
    const idx = sections.findIndex(s => s.id === q.sectionId);
    if (idx < 0 || !reachable(idx)) return;
    setSectionIdx(idx); setActiveQ(number); setPane('questions'); setTranscriptOpen(false);
    window.setTimeout(() => {
      const el = document.getElementById(`q-${number}`) || document.getElementById(`qwrap-${number}`);
      el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      (el?.matches('input,select') ? el : el?.querySelector('input,select'))?.focus({ preventScroll: true });
    }, 60);
  };
  const step = delta => { const i = questions.findIndex(q => q.number === activeQ); const next = questions[Math.min(questions.length - 1, Math.max(0, i + delta))]; if (next) goTo(next.number); };
  const changeSection = idx => { if (!reachable(idx)) return; setSectionIdx(idx); setActiveQ(sectionQuestions(sections[idx])[0]?.number || 1); setPane('questions'); window.scrollTo({ top: 0 }); };
  const onAnswer = (q, value) => {
    if (locked) return;
    setAnswers(old => ({ ...old, [q.id]: value }));
    setChecks(old => { const next = { ...old }; delete next[q.id]; return next; });
  };
  const onCheck = async qs => {
    const rows = qs.filter(answered);
    const results = await Promise.all(rows.map(q => api(`/api/attempts/${attemptId}/check`, { method: 'POST', headers, body: JSON.stringify({ questionId: q.id, value: answers[q.id] }) }).then(r => [q.id, r]).catch(() => null)));
    setChecks(old => ({ ...old, ...Object.fromEntries(results.filter(Boolean)) }));
  };

  // ---- early returns -----------------------------------------------------------------------------------------
  if (loadError === 'offline') return <main className="xm-center" data-xtheme={xtheme}><div className="xm-card" role="alert"><h1>Server not running</h1><p>{OFFLINE_MESSAGE}</p><button className="xm-btn xm-btn-primary" onClick={() => { setLoadError(''); setLoadTick(n => n + 1); }}>Try again</button></div></main>;
  if (loadError) return <main className="xm-center" data-xtheme={xtheme}><div className="xm-card" role="alert"><h1>Attempt unavailable</h1><p>{loadError === 'missing' ? 'This attempt is not saved in this browser. Start a new examination to continue.' : loadError}</p><Link to="/exams" className="xm-btn xm-btn-primary">Back to examinations</Link></div></main>;
  if (!data) return <main className="xm-center" data-xtheme={xtheme}><span className="loader" />Preparing your examination…</main>;

  const blocks = buildBlocks(section, sectionQuestions(section));
  const paragraphCount = (section.content || '').split(/\n\n+/).filter(Boolean).length;
  const ctx = { answers, checks, activeQ, locked, practice, paragraphCount, struck, onStrike, onAnswer, onFocusQ: setActiveQ, onCheck };
  const first = sectionQuestions(section)[0]?.number; const last = sectionQuestions(section).at(-1)?.number;
  const label = listening ? 'Part' : 'Passage';
  const banner = section.banner || (listening ? `Listen and answer questions ${first}–${last}.` : `Read the text and answer questions ${first}–${last}.`);
  const audioAvailable = Boolean(section.audioUrl);
  const playingHere = audioState === 'playing' && audioIdx === sectionIdx;
  const mockAudioMissing = mock && listening && !sections.some(s => s.audioUrl);
  const idle = nextUnplayed();
  const unanswered = total - answeredCount;
  const lowTime = remaining !== null && remaining <= 300;

  // ---- intro (mock only, before the timer starts) --------------------------------------------------------------
  // One <audio> element for the whole exam. It must outlive the intro screen, otherwise the recording started by
  // "Start test" would be destroyed when the intro is replaced by the exam.
  const audioEl = (
    <audio ref={audioRef} preload="auto" onEnded={onEnded}
      onTimeUpdate={e => setAudioTime(e.currentTarget.currentTime)} onLoadedMetadata={e => setAudioDuration(e.currentTarget.duration || 0)}
      onPlay={() => { if (practice) setAudioState('playing'); }}
      onPause={e => { if (mock && !result && !e.currentTarget.ended && audioState === 'playing') e.currentTarget.play().catch(() => setAudioState('blocked')); else if (practice) setAudioState('idle'); }} />
  );
  const introView = (
      <main className="xm-center" data-xtheme={xtheme}>
        <div className="xm-card xm-intro">
          <p className="xm-eyebrow">easytesting · {listening ? 'IELTS Listening' : 'IELTS Academic Reading'} · Mock examination</p>
          <h1>{exam.title}</h1>
          <p>Candidate: <strong>{meta.candidateName}</strong> &nbsp;·&nbsp; ID {attemptId.slice(0, 8).toUpperCase()}</p>
          <ul>
            <li>{total} questions, {sections.length} {listening ? 'parts' : 'passages'}. You have <strong>{attempt.durationMinutes} minutes</strong>.</li>
            {listening
              ? <><li>Each recording plays <strong>once</strong>. You cannot pause, replay or skip, and the next part starts by itself. You get a short time to read the questions before each part, and <strong>15 seconds</strong> to check your answers after each part.</li><li>Put on headphones, then test your sound. The timer starts when you press <em>Start test</em>.</li></>
              : <li>Select text in a passage to highlight it in four colours. Click a highlight to change or remove it. Notes are private. The timer starts when you press <em>Start test</em>.</li>}
            <li>When time ends, your answers are saved and marked automatically. Blank answers count as incorrect.</li>
          </ul>
          {notice && <p className="xm-error" role="alert">{notice}</p>}
          <div className="xm-themes-row">Screen colours <ThemeDots value={xtheme} onChange={setXtheme} /></div>
          <div className="xm-actions">
            {listening && <button className="xm-btn" onClick={soundCheck}><Volume2 size={16} /> Test sound</button>}
            <button className="xm-btn xm-btn-primary" onClick={beginTest}>Start test</button>
            <Link to="/exams" className="xm-btn xm-btn-quiet">Cancel</Link>
          </div>
        </div>
      </main>
  );

  const progressPct = audioDuration ? Math.min(100, (audioTime / audioDuration) * 100) : 0;
  const mainView = (
    <div className={`xm ${listening ? 'xm-listening' : 'xm-reading'}`} data-xtheme={xtheme}>
      <header className="xm-header">
        <div className="xm-brand"><span className="xm-logo">e.</span><strong>easytesting</strong></div>
        <div className="xm-type">{listening ? <Headphones size={15} aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />}{listening ? 'Listening' : 'Academic Reading'} · {mock ? 'Mock Examination' : 'Practice Test'}</div>
        {mock && remaining !== null && <div className={`xm-timer ${lowTime ? 'is-low' : ''}`} role="timer" aria-label="Time remaining"><Clock3 size={15} aria-hidden="true" /><span>{labelTime(remaining)}</span></div>}
        <div className="xm-spacer" />
        <ThemeDots value={xtheme} onChange={setXtheme} />
        <span className={`xm-save is-${saveState}`} role="status">{saveState === 'saved' ? 'Saved' : saveState === 'saving' ? 'Saving…' : 'Offline — retrying'}</span>
        <div className="xm-candidate">Candidate: <strong>{meta.candidateName}</strong> <span>ID {attemptId.slice(0, 8).toUpperCase()}</span></div>
        <button className="xm-btn xm-btn-danger xm-btn-small" onClick={() => (result || practice ? navigate('/') : setDialog('exit'))}><LogOut size={14} aria-hidden="true" /> {result || practice ? 'Exit' : 'Logout'}</button>
      </header>

      {listening && (
        <div className="xm-audio-wrap">
          {mock ? (
            <div className="xm-audio" aria-label="Recording player">
              {audioState === 'blocked' || (audioState === 'idle' && idle >= 0)
                ? <button className="xm-btn xm-btn-primary xm-audio-continue" onClick={() => startRecording(audioState === 'blocked' && audioIdx >= 0 ? audioIdx : idle)}><Play size={16} aria-hidden="true" /> {audioState === 'blocked' ? 'Press to continue the recording' : `Continue recording (Part ${idle + 1})`}</button>
                : <>
                    <span className={`xm-audio-badge ${audioState === 'playing' ? 'is-live' : ''}`}><Headphones size={18} aria-hidden="true" /></span>
                    <div className="xm-audio-main">
                      <div className="xm-audio-title">Part {(audioIdx >= 0 ? audioIdx : sectionIdx) + 1} recording · plays once<span>{audioState === 'finished' ? 'Recording ended' : `${clock(audioTime)} / ${clock(audioDuration)}`}</span></div>
                      <div className="xm-bar" role="progressbar" aria-label="Recording progress (cannot be changed in a mock test)" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progressPct)}><span style={{ width: `${progressPct}%` }} /></div>
                    </div>
                    <div className="xm-audio-side"><Volume2 size={16} aria-hidden="true" /><input className="xm-volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={e => setVolume(Number(e.target.value))} aria-label="Volume" /></div>
                  </>}
            </div>
          ) : audioAvailable ? (
            <div className="xm-audio xm-audio-practice">
              <div className="xm-audio-controls" role="group" aria-label="Recording controls">
                <button className="xm-btn xm-btn-primary xm-btn-small" onClick={togglePractice}>{playingHere ? <><Pause size={15} aria-hidden="true" /> Pause</> : <><Play size={15} aria-hidden="true" /> Play</>}</button>
                <button className="xm-btn xm-btn-small" onClick={stopPractice} disabled={!playingHere && !(audioIdx === sectionIdx && audioTime > 0)}><Square size={13} aria-hidden="true" /> Stop</button>
                <button className="xm-icon-btn" onClick={() => skipPractice(-10)} aria-label="Back 10 seconds" title="Back 10 seconds"><SkipBack size={15} /></button>
                <button className="xm-icon-btn" onClick={() => skipPractice(10)} aria-label="Forward 10 seconds" title="Forward 10 seconds"><SkipForward size={15} /></button>
              </div>
              <div className="xm-audio-main">
                <div className="xm-audio-title">Part {sectionIdx + 1} recording<span>{clock(audioIdx === sectionIdx ? audioTime : 0)} / {audioIdx === sectionIdx ? clock(audioDuration) : '--:--'}</span></div>
                <input className="xm-seek" type="range" min="0" max={audioDuration || 0} step="1" value={audioIdx === sectionIdx ? audioTime : 0} aria-label="Seek" onChange={e => { if (audioRef.current && audioIdx === sectionIdx) audioRef.current.currentTime = Number(e.target.value); }} />
              </div>
              <div className="xm-audio-side">
                <button className="xm-icon-btn" onClick={() => { const audio = audioRef.current; if (!audio) return; if (audioIdx !== sectionIdx) togglePractice(); else { audio.currentTime = 0; audio.play().catch(() => {}); } }} aria-label="Replay from the start" title="Replay from the start"><RotateCcw size={15} /></button>
                <select className="xm-speed" value={speed} aria-label="Playback speed" onChange={e => { setSpeed(Number(e.target.value)); if (audioRef.current) audioRef.current.playbackRate = Number(e.target.value); }}>{[0.75, 1, 1.25, 1.5].map(v => <option key={v} value={v}>{v}×</option>)}</select>
                <Volume2 size={16} aria-hidden="true" /><input className="xm-volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={e => setVolume(Number(e.target.value))} aria-label="Volume" />
              </div>
            </div>
          ) : <div className="xm-audio"><Volume2 size={16} /> No recording has been uploaded for this part yet.</div>}
        </div>
      )}

      <div className="xm-banner"><div><strong>{label} {sectionIdx + 1}</strong><span>{banner}</span></div>
        <div className="xm-banner-tools"><span className="xm-hint">Select text to highlight it</span><HighlightSummary section={section} highlights={highlights} onChange={setHighlights} />
          <button className="xm-btn xm-btn-small" onClick={() => setNoteOpen(v => !v)} aria-expanded={noteOpen}><StickyNote size={14} aria-hidden="true" /> Notes</button></div></div>
      {mockAudioMissing && <p className="xm-error xm-pad" role="alert">No recordings are attached to this examination. An administrator can upload audio for each part.</p>}
      {timeUp && !result && <p className="xm-error xm-pad" role="alert">Time is up. {notice || 'Saving and marking your answers…'}</p>}
      {!timeUp && notice && <p className="xm-error xm-pad" role="alert">{notice}</p>}

      {noteOpen && <aside className="xm-notes-panel" aria-label="Private notes"><div><strong>Private notes</strong><button className="xm-icon-btn" onClick={() => setNoteOpen(false)} aria-label="Close notes"><X size={14} /></button></div>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={15000} placeholder="Notes are private and are never marked." aria-label="Notes" /></aside>}

      {!listening && <div className="xm-pane-tabs" role="tablist">{['passage', 'questions'].map(p => <button key={p} role="tab" aria-selected={pane === p} className={pane === p ? 'active' : ''} onClick={() => setPane(p)}>{p === 'passage' ? 'Passage' : 'Questions'}</button>)}</div>}
      <main className={`xm-main ${listening ? '' : `xm-split pane-${pane}`}`} id="exam-main">
        {!listening && <section className="xm-passage-pane" aria-label="Reading passage"><Passage key={section.id} section={section} highlights={highlights} onChange={setHighlights} readOnly={Boolean(result)} /></section>}
        <section className="xm-questions-pane" aria-label="Questions">
          {listening && practice && section.transcript && <div className="xm-transcript"><button className="xm-btn xm-btn-small" onClick={() => setTranscriptOpen(v => !v)} aria-expanded={transcriptOpen}><FileText size={14} /> {transcriptOpen ? 'Hide transcript' : 'Show transcript'}</button>{transcriptOpen && <pre>{section.transcript}</pre>}</div>}
          {listening && mock && !reachable(sectionIdx)
            ? <p className="xm-pad">This part has not been played yet.</p>
            : listening
              ? <HighlightRoot sectionId={section.id} highlights={highlights} onChange={setHighlights} readOnly={Boolean(result)}><QuestionSheet blocks={blocks} ctx={ctx} /></HighlightRoot>
              : <QuestionSheet blocks={blocks} ctx={ctx} />}
        </section>
      </main>

      <nav className="xm-footer" aria-label="Question navigation">
        <div className="xm-parts">
          {sections.map((s, i) => {
            const qs = sectionQuestions(s); const done = qs.filter(answered).length;
            return i === sectionIdx
              ? <div className="xm-part is-current" key={s.id}><span className="xm-part-name">{label} {i + 1}</span><div className="xm-nums">{qs.map(q => <button key={q.id} onClick={() => goTo(q.number)} className={`xm-num ${answered(q) ? 'is-answered' : ''} ${activeQ === q.number ? 'is-active' : ''}`} aria-label={`Question ${q.number}, ${answered(q) ? 'answered' : 'not answered'}`} aria-current={activeQ === q.number}>{q.number}</button>)}</div></div>
              : <button className="xm-part" key={s.id} onClick={() => changeSection(i)} disabled={!reachable(i)} aria-label={`${label} ${i + 1}, ${done} of ${qs.length} answered`}><span className="xm-part-name">{label} {i + 1}</span><small>{done} of {qs.length}</small></button>;
          })}
        </div>
        <div className="xm-arrows"><button className="xm-arrow" onClick={() => step(-1)} aria-label="Previous question" disabled={activeQ <= 1}><ChevronLeft size={18} /></button><button className="xm-arrow is-dark" onClick={() => step(1)} aria-label="Next question" disabled={activeQ >= total}><ChevronRight size={18} /></button></div>
        <div className="xm-submit">
          <span className="xm-count" aria-live="polite">{answeredCount} of {total} answered</span>
          {result || answeredCount === total
            ? <button className="xm-btn xm-btn-danger" onClick={() => setDialog('submit')} disabled={Boolean(result) || busy}>{practice ? 'Finish' : 'Submit Answers'}</button>
            : <span className="xm-submit-hint">Answer all {total} questions to finish</span>}
        </div>
      </nav>

      {dialog === 'submit' && !result && <div className="xm-modal" role="dialog" aria-modal="true" aria-labelledby="dlg-title"><div className="xm-card">
        <h2 id="dlg-title">Submit your answers?</h2>
        <p>{unanswered ? <><strong>{unanswered}</strong> question{unanswered === 1 ? ' is' : 's are'} still unanswered and will be marked incorrect.</> : 'All questions are answered.'} You cannot change your answers after submitting.</p>
        <div className="xm-actions"><button className="xm-btn" onClick={() => setDialog(null)} autoFocus>Keep working</button><button className="xm-btn xm-btn-danger" onClick={() => submit(false)} disabled={busy}>{busy ? 'Submitting…' : 'Submit now'}</button></div></div></div>}
      {dialog === 'exit' && !result && <div className="xm-modal" role="dialog" aria-modal="true" aria-labelledby="dlg-title"><div className="xm-card">
        <h2 id="dlg-title">Leave the examination?</h2>
        <p>Your answers so far will be submitted and marked now. {unanswered} unanswered question{unanswered === 1 ? '' : 's'} will count as incorrect.</p>
        <div className="xm-actions"><button className="xm-btn" onClick={() => setDialog(null)} autoFocus>Stay in the test</button><button className="xm-btn xm-btn-danger" onClick={() => submit(false)} disabled={busy}>Submit and leave</button></div></div></div>}

      {result && <div className="xm-modal" role="dialog" aria-modal="true" aria-labelledby="res-title"><div className="xm-card xm-result">
        <CheckCircle2 size={28} className="ok" aria-hidden="true" />
        <h2 id="res-title">{result.autoSubmitted ? 'Time is up — your answers were saved 💛' : result.score / result.maxScore >= 0.7 ? 'Wonderful work! 🎉' : 'Well done for finishing! 🌱'}</h2>
        <p className="xm-score"><strong>{result.score}</strong> / {result.maxScore} correct &nbsp;·&nbsp; Estimated band <strong>{Number(result.band).toFixed(1)}</strong></p>
        <p className="xm-small">This is a practice estimate, not an official IELTS result.</p>
        {dialog === 'review' && review && <div className="xm-review xm-friendly">{review.map(r => (
          <div key={r.id} className={`xm-fb ${r.correct ? 'is-right' : 'is-oops'}`}>
            <span className="xm-fb-num">{r.number}</span>
            <div>
              <p className="xm-fb-title">{r.correct ? 'Correct 🌟' : 'Nearly there 💛'}</p>
              <p className="xm-fb-answer">You wrote: <b>{r.yourAnswer || '—'}</b>{!r.correct && <> · Correct: <b className="ok">{r.answer}</b></>}</p>
              {!r.correct && r.explanation?.why && <p className="xm-fb-why">{String(r.explanation.why).split(/(?<=[.!?])\s/)[0]}</p>}
            </div>
          </div>))}</div>}
        <div className="xm-actions"><button className="xm-btn" onClick={() => setDialog(dialog === 'review' ? null : 'review')} disabled={!review}>{dialog === 'review' ? 'Hide review' : 'Review answers'}</button><Link to="/results" className="xm-btn">Saved results</Link><Link to="/" className="xm-btn xm-btn-primary">Return home</Link></div>
      </div></div>}
    </div>
  );
  return <>{audioEl}{mock && !begun && !result ? introView : mainView}</>;
}
