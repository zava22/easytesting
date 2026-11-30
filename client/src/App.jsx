import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, BookOpen, Check, ChevronDown, GraduationCap, Headphones, KeyRound, Lightbulb, LockKeyhole, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { api, postJson, OFFLINE_MESSAGE } from './api';
import { ThemeSwitch, useTheme } from './theme';
import ExamPage from './ExamPage';
import AdminApp from './AdminApp';
function Logo({ light = false, siteName = 'easytesting' }) { return <Link to="/" className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><GraduationCap size={21}/></span><span><strong>{siteName}</strong><small>Private IELTS examination platform</small></span></Link>; }
function AccessPage({ onEntered, siteName, expired = false }) {
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const enter = async (event) => { event.preventDefault(); setBusy(true); setError(''); try {
        await postJson('/api/access', { password });
        onEntered();
    }
    catch (e) {
        setError(e.message);
    }
    finally {
        setBusy(false);
    } };
    return <main className="access-screen"><div className="access-glow"/><motion.section className="access-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
    <div className="access-top"><Logo siteName={siteName}/><span className="secure-pill"><LockKeyhole size={13}/> Private access</span></div>
    <div className="access-copy"><span className="eyebrow">A quiet place to make progress</span><h1>Prepare with<br /><em>purpose.</em></h1><p>Enter the private access password to continue to your IELTS practice space.</p></div>
    <form onSubmit={enter} className="access-form"><label htmlFor="site-pass">Website password</label><div className="password-wrap"><KeyRound size={17}/><input id="site-pass" autoFocus type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter access password"/><button type="button" className="text-button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>
      {error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary button-wide" disabled={busy || !password}>{busy ? 'Checking access…' : 'Enter website'}<ArrowRight size={17}/></button>
      {expired && <p className="form-notice" role="status">Your session has ended, so we need the website password again. Enter it to continue where you were; answers already saved stay with your attempt.</p>}
    </form><div className="access-foot"><ShieldCheck size={15}/> Private preparation space · Candidate accounts are not required</div>
  </motion.section><div className="access-bottom">{siteName || 'easytesting'} <span>·</span> IELTS Academic Reading & Listening</div></main>;
}
function Header({ theme, onTheme, siteName, resultsEnabled }) {
    const [menu, setMenu] = useState(false);
    const links = [['Home', '/'], ['Mock exams', '/exams'], ['Practice', '/practice'], ...(resultsEnabled ? [['Results', '/results']] : []), ['About', '/about']];
    return <header className="site-header"><div className="header-inner"><Logo siteName={siteName}/><button className="mobile-menu button-icon" onClick={() => setMenu(!menu)} aria-label="Toggle navigation">{menu ? <X /> : <Menu />}</button>
    <nav className={menu ? 'nav-links nav-open' : 'nav-links'}>{links.map(([label, url]) => <NavLink key={url} to={url} onClick={() => setMenu(false)} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}
      <ThemeSwitch theme={theme} onTheme={onTheme}/>
      <Link className="admin-link" to="/admin/login"><ShieldCheck size={15}/> Admin</Link>
    </nav>
  </div><div className="header-rule"/></header>;
}
function Footer({ siteName }) { return <footer className="site-footer"><div className="footer-main"><div><Logo /><p className="footer-desc">A private space for focused IELTS preparation. Practice thoughtfully, learn from every answer.</p></div><div className="footer-col"><strong>Explore</strong><Link to="/exams">Mock exams</Link><Link to="/practice">Practice</Link><Link to="/learning">Learning strategies</Link></div><div className="footer-col"><strong>Information</strong><Link to="/about">About</Link><a href="mailto:hello@easytesting.example">Contact placeholder</a><a href="#privacy">Privacy policy</a><a href="#terms">Terms &amp; conditions</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {siteName}. For private practice use.</span><span className="created-by">Created by <strong>Easywalker</strong></span></div></footer>; }
function Shell({ children, theme, onTheme, siteName, resultsEnabled }) {
    const inExam = useLocation().pathname.startsWith('/exam/');
    if (inExam) return <div className="app-shell exam-shell">{children}</div>;
    return <div className="app-shell"><Header theme={theme} onTheme={onTheme} siteName={siteName} resultsEnabled={resultsEnabled}/>{children}<Footer siteName={siteName}/></div>;
}
function OfflineScreen({ onRetry, busy }) {
    return <main className="access-screen"><section className="access-card offline-card" role="alert"><span className="eyebrow">SERVER NOT RUNNING</span><h1 style={{ fontSize: 30 }}>Start the easytesting server</h1><p>{OFFLINE_MESSAGE}</p><ol className="offline-steps"><li>Open the project folder in VS Code and choose <b>Terminal → New Terminal</b>.</li><li>Run <code>npm install</code> once, then <code>npm run dev</code>.</li><li>Wait for <code>easytesting API listening on http://localhost:4000</code>.</li><li>Press the button below.</li></ol><button className="button button-primary button-wide" onClick={onRetry} disabled={busy}>{busy ? 'Checking…' : 'Try again'}</button></section></main>;
}
function Home({ exams, onStart, loading }) {
    const listening = exams.find(e => e.kind === 'listening');
    const reading = exams.find(e => e.kind === 'reading');
    return <main><section className="hero wrap"><div className="hero-copy"><span className="eyebrow"><span className="status-dot"/> PRIVATE IELTS PRACTICE</span><h1>Make every<br />answer <em>count.</em></h1><p>A calm, considered space to practise IELTS Listening and Academic Reading — with clear feedback and progress you can build on.</p><div className="hero-actions"><Link to="/exams" className="button button-primary">Explore mock exams <ArrowRight size={17}/></Link><Link to="/learning" className="button button-quiet">How practice works <ArrowDown size={16}/></Link></div><div className="hero-meta"><span><Check size={14}/> Original practice material</span><span><Check size={14}/> Estimated band feedback</span></div></div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-sheet"><div className="sheet-top"><span className="mini-mark">e.</span><span>EXAMINATION · 001</span><span className="live-dot"/></div><div className="sheet-line wide"/><div className="sheet-line"/><div className="sheet-question"><span>01</span><i /><b /></div><div className="sheet-question"><span>02</span><i /><b /></div><div className="sheet-question"><span>03</span><i /><b /></div><div className="sheet-footer"><span>LISTENING</span><span>40 QUESTIONS</span></div></div><div className="floating-score"><span className="score-ring">7.5</span><span><b>Build confidence</b><small>one practice at a time</small></span></div><div className="hero-spark">✳</div></div></section>
    <section className="wrap section-block"><div className="section-heading"><div><span className="eyebrow">CHOOSE YOUR NEXT STEP</span><h2>Study with intention.</h2></div><Link to="/exams" className="inline-link">View all exams <ArrowRight size={15}/></Link></div>
      <div className="category-grid">
        <CategoryCard icon={<Headphones />} number="01" title="IELTS Listening" desc="Four sections, original scripts and useful feedback for every question." badge={loading ? '…' : `${listening?.questionCount || 0} questions`} action="Start listening" onClick={() => listening && onStart(listening, 'mock')} disabled={!listening}/>
        <CategoryCard icon={<BookOpen />} number="02" title="IELTS Reading" desc="Academic passages with a range of question types and clear evidence." badge={loading ? '…' : `${reading?.questionCount || 0} questions`} action="Start reading" onClick={() => reading && onStart(reading, 'mock')} disabled={!reading}/>
        <CategoryCard icon={<ShieldCheck />} number="03" title="Mock examination" desc="Take a focused timed section and review your estimated IELTS band." badge="2 sections available" action="Choose a section" to="/exams"/>
        <CategoryCard icon={<Lightbulb />} number="04" title="Learning & strategies" desc="Build practical habits for listening, scanning and understanding evidence." badge="Study guide" action="Explore strategies" to="/learning"/>
      </div>
    </section>
    <section className="wrap feature-band"><div className="feature-icon"><ShieldCheck size={24}/></div><div><span className="eyebrow">A MORE USEFUL WAY TO PRACTISE</span><h3>Focused practice. Honest feedback.</h3><p>Each mock is marked on the server, with answers kept private until you submit. Practice mode then gives you explanations, evidence and strategies to carry forward.</p></div><Link to="/practice" className="button button-outline">Explore practice <ArrowRight size={16}/></Link></section>
  </main>;
}
function CategoryCard({ icon, number, title, desc, badge, action, onClick, to, disabled = false }) {
    return <motion.article className="category-card" whileHover={{ y: -4 }} transition={{ duration: .2 }}><div className="category-top"><span className="category-icon">{icon}</span><span className="category-number">{number}</span></div><div className="category-content"><span className="category-badge">{badge}</span><h3>{title}</h3><p>{desc}</p></div>{to ? <Link to={to} className="category-action">{action}<ArrowRight size={16}/></Link> : <button className="category-action" onClick={onClick} disabled={disabled}>{action}<ArrowRight size={16}/></button>}</motion.article>;
}
function ExamList({ exams, onStart, mode }) {
    const [filter, setFilter] = useState('all');
    const shown = useMemo(() => exams.filter(e => filter === 'all' || e.kind === filter), [exams, filter]);
    return <main className="wrap page-content"><div className="page-intro"><span className="eyebrow">{mode === 'mock' ? 'EXAM LIBRARY' : 'PRACTICE ROOM'}</span><h1>{mode === 'mock' ? 'Mock examinations' : 'Practice at your pace.'}</h1><p>{mode === 'mock' ? 'Choose an available section. You can review every answer before submitting.' : 'Work through original IELTS-style questions and open the explanations after each attempt.'}</p></div><div className="filter-row">{['all', 'listening', 'reading'].map(f => <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'filter-chip active' : 'filter-chip'}>{f === 'all' ? 'All sections' : f === 'listening' ? 'Listening' : 'Academic Reading'}</button>)}</div>
    <div className="exam-list">{shown.map((exam, i) => <motion.article className="exam-row" key={exam.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}><div className="exam-row-icon">{exam.kind === 'listening' ? <Headphones /> : <BookOpen />}</div><div className="exam-row-main"><span className="eyebrow">IELTS {exam.kind.toUpperCase()} · {exam.kind === 'reading' ? 'ACADEMIC' : 'SECTION MOCK'}</span><h3>{exam.title}</h3><p>{exam.description}</p><div className="exam-meta"><span>{exam.questionCount} questions</span><span>·</span><span>{exam.durationMinutes} minutes</span></div></div><div className="exam-row-actions"><button className="button button-quiet" onClick={() => onStart(exam, 'practice')}>Practice <ArrowRight size={15}/></button><button className="button button-primary" onClick={() => onStart(exam, 'mock')}>Start mock <ArrowRight size={15}/></button></div></motion.article>)}{shown.length === 0 && <div className="empty-state">No examination is available in this section yet.</div>}</div><div className="notice-box"><ShieldCheck size={19}/><p><strong>About your result</strong><br />The score shown after submission is an estimated practice band. It is not an official IELTS result or certificate.</p></div></main>;
}
function Learning() { return <main className="wrap page-content"><div className="page-intro"><span className="eyebrow">LEARNING &amp; STRATEGIES</span><h1>Build a better<br /><em>practice habit.</em></h1><p>Small, repeatable approaches help you focus on meaning, evidence and the way each question is written.</p></div><div className="strategy-grid"><article className="strategy-card"><span className="strategy-count">01</span><Headphones /><h3>Listen for meaning</h3><p>Read the question before the audio starts. Predict whether the answer is likely a name, place, time or number. Listen for paraphrases and pay attention when a speaker corrects themselves.</p><div className="strategy-tag">LISTENING</div></article><article className="strategy-card"><span className="strategy-count">02</span><BookOpen /><h3>Read with a purpose</h3><p>Preview the question, mark its key idea, then scan for a synonym in the passage. Return to the full sentence to check meaning and avoid relying on one matching word.</p><div className="strategy-tag">READING</div></article><article className="strategy-card"><span className="strategy-count">03</span><Lightbulb /><h3>Separate fact from inference</h3><p>For True, False and Not Given, compare the complete claim with the passage. A contradiction is False; missing information is Not Given. Avoid using outside knowledge.</p><div className="strategy-tag">QUESTION SKILLS</div></article></div><div className="guide-row"><div><span className="eyebrow">AFTER EACH PRACTICE</span><h2>Review the reason,<br />not just the score.</h2></div><p>Practice explanations show the supporting evidence, likely distractors and a strategy for the next similar question. Use them to identify a habit you can improve on your next attempt.</p></div></main>; }
function About() { return <main className="wrap page-content"><div className="page-intro"><span className="eyebrow">ABOUT EASYTESTING</span><h1>Private practice,<br /><em>made personal.</em></h1><p>easytesting is a private IELTS preparation space for Listening and Academic Reading practice.</p></div><div className="about-grid"><div><h2>Designed for focus</h2><p>Work through original practice material, record your own attempts, and use detailed explanations to guide your next study session.</p></div><div><h2>Transparent results</h2><p>Practice scores use configurable conversion tables and are clearly labelled as estimated bands. They are not official IELTS results.</p></div><div><h2>Private by design</h2><p>Examination answers are checked on the server. Candidate names and attempt records are visible only in the private administrator area.</p></div></div><div className="about-credit">Made with care. <strong>Created by Easywalker.</strong></div></main>; }
function Results() {
    const [items, setItems] = useState([]);
    useEffect(() => { const found = []; for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i) || '';
        if (key.startsWith('easytesting-result-')) {
            try {
                found.push(JSON.parse(localStorage.getItem(key) || ''));
            }
            catch { }
        }
    } setItems(found.sort((a, b) => b.date.localeCompare(a.date))); }, []);
    return <main className="wrap page-content"><div className="page-intro"><span className="eyebrow">YOUR PRACTICE HISTORY</span><h1>Keep track of<br /><em>your progress.</em></h1><p>Results saved in this browser are shown here. Your administrator can see submitted and incomplete attempts in the private dashboard.</p></div>{items.length ? <div className="result-history">{items.map((item, i) => <div className="history-card" key={i}><div><span className="eyebrow">{item.kind === 'listening' ? 'LISTENING' : 'ACADEMIC READING'}</span><h3>{item.title}</h3><small>{item.date}</small></div><div className="history-score"><strong>{item.score}/{item.maxScore}</strong><span>Estimated band {item.band.toFixed(1)}</span></div></div>)}</div> : <div className="empty-state"><BookOpen size={23}/><h3>No saved results yet</h3><p>Complete a mock examination to see a result in this browser.</p><Link to="/exams" className="button button-primary">Choose an exam <ArrowRight size={15}/></Link></div>}</main>;
}
function CandidateModal({ exam, mode, onClose, geolocationEnabled }) {
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    const start = async (e) => { e.preventDefault(); setError(''); if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
    } setBusy(true); try {
        const result = await postJson('/api/attempts', { examinationId: exam.id, fullName: name.trim(), mode });
        const meta = { id: result.id, attemptKey: result.attemptKey, examinationId: exam.id, mode, candidateName: name.trim(), kind: exam.kind };
        localStorage.setItem(`easytesting-attempt-${result.id}`, JSON.stringify(meta));
        onClose();
        navigate(`/exam/${result.id}`);
    }
    catch (err) {
        setError(err.message);
    }
    finally {
        setBusy(false);
    } };
    const isListening = exam.kind === 'listening';
    const duration = mode === 'mock' ? (isListening ? '40 minutes' : '60 minutes') : 'Untimed practice';
    const instruction = mode === 'practice'
      ? (isListening ? 'Pause, replay, and review the transcript after you attempt a question.' : 'Use the passage highlighter, notes, and answer explanations as you practise.')
      : (isListening ? 'Four parts, 40 questions. Each recording plays once; after 30 minutes of audio, use the remaining 10 minutes to check your answers.' : 'Three passages, 40 questions, and 60 minutes. You can highlight text and move between questions.')
    return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget)
        onClose(); }}><motion.div className="modal-card" initial={{ opacity: 0, scale: .97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}><button className="modal-close button-icon" onClick={onClose} aria-label="Close"><X /></button><span className="eyebrow">BEFORE YOU BEGIN</span><h2>Candidate information</h2><p>Enter your name for this {mode === 'mock' ? 'examination' : 'practice'} attempt. You can focus on the questions after you start.</p><div className="exam-briefing"><div><span>FORMAT</span><strong>{isListening ? 'Listening · 4 parts' : 'Academic Reading · 3 passages'}</strong></div><div><span>QUESTIONS</span><strong>40 questions</strong></div><div><span>TIME</span><strong>{duration}</strong></div><p>{instruction}</p></div><form onSubmit={start}><label htmlFor="candidate-name">Candidate full name</label><input id="candidate-name" autoFocus maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"/>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary button-wide" disabled={busy || name.trim().length < 2}>{busy ? 'Preparing your attempt…' : mode === 'mock' ? 'Start examination' : 'Start practice'}<ArrowRight size={16}/></button></form><small className="modal-privacy"><LockKeyhole size={13}/> Your name is saved with this attempt.</small>{geolocationEnabled && <small className="modal-privacy"><ShieldCheck size={13}/> Approximate country/region may be recorded for this attempt.</small>}</motion.div></div>;
}
function MainApp({ theme, onTheme, siteName, resultsEnabled, geolocationEnabled }) {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [launch, setLaunch] = useState(null);
    useEffect(() => { api('/api/exams').then(setExams).catch(() => setExams([])).finally(() => setLoading(false)); }, []);
    const start = (exam, mode) => setLaunch({ exam, mode });
    const { pathname } = useLocation();
    useEffect(() => { setLaunch(null); }, [pathname]); // a dialog never survives a page change
    return <Shell theme={theme} onTheme={onTheme} siteName={siteName} resultsEnabled={resultsEnabled}><Routes><Route path="/" element={<Home exams={exams} onStart={start} loading={loading}/>}/><Route path="/exams" element={<ExamList exams={exams} onStart={start} mode="mock"/>}/><Route path="/practice" element={<ExamList exams={exams} onStart={start} mode="practice"/>}/><Route path="/learning" element={<Learning />}/><Route path="/about" element={<About />}/><Route path="/results" element={resultsEnabled ? <Results /> : <Home exams={exams} onStart={start} loading={loading}/>}/><Route path="/exam/:attemptId" element={<ExamPage />}/><Route path="*" element={<Home exams={exams} onStart={start} loading={loading}/>}/></Routes>{launch && <CandidateModal exam={launch.exam} mode={launch.mode} geolocationEnabled={geolocationEnabled} onClose={() => setLaunch(null)}/>}</Shell>;
}
export default function App() {
    const [theme, setTheme] = useTheme();
    const [allowed, setAllowed] = useState(null);
    const [offline, setOffline] = useState(false);
    const [checking, setChecking] = useState(false);
    const [siteName, setSiteName] = useState('easytesting');
    const [resultsEnabled, setResultsEnabled] = useState(false);
    const [geolocationEnabled, setGeolocationEnabled] = useState(false);
    const [accessExpired, setAccessExpired] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const isAdmin = location.pathname.startsWith('/admin');
    const loadAccess = () => { setChecking(true); return api('/api/access').then(d => { setOffline(false); setAllowed(d.allowed); setSiteName(d.siteName); setResultsEnabled(d.allowResults); setGeolocationEnabled(d.geolocationEnabled); }).catch(e => { if (e.code === 'OFFLINE') setOffline(true); else setAllowed(false); }).finally(() => setChecking(false)); };
    useEffect(() => { loadAccess(); }, []);
    useEffect(() => {
        const handleExpired = () => { setAccessExpired(true); setAllowed(false); };
        window.addEventListener('easytesting:access-expired', handleExpired);
        return () => window.removeEventListener('easytesting:access-expired', handleExpired);
    }, []);
    if (isAdmin) return <AdminApp theme={theme} onTheme={setTheme}/>;
    if (offline) return <OfflineScreen onRetry={loadAccess} busy={checking}/>;
    if (allowed === null) return <div className="boot-screen"><span className="loader"/>Loading easytesting</div>;
    // The URL is kept while the password page is shown, so the candidate returns to the same page after entering it.
    if (!allowed) return <AccessPage siteName={siteName} expired={accessExpired} onEntered={() => { setAccessExpired(false); loadAccess(); }}/>;
    return <MainApp theme={theme} onTheme={setTheme} siteName={siteName} resultsEnabled={resultsEnabled} geolocationEnabled={geolocationEnabled}/>;
}
