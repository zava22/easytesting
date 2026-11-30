import { CheckCircle2, X, XCircle } from 'lucide-react';
import { Inline, kindOf, optionParts } from './text';
import { HText } from './Passage';

// Stable numbers for highlightable text, so saved highlights find their text again after a reload.
const qUnit = (q, kind, j = 0) => q.number * 1000 + kind * 100 + j;
const bUnit = (block, kind, i = 0, j = 0) => block.range[0] * 100000 + kind * 10000 + i * 100 + j;
const keepSelection = event => { if (window.getSelection && !window.getSelection().isCollapsed) event.preventDefault(); };

function Blank({ q, ctx, wide = false }) {
  const check = ctx.checks[q.id];
  const value = ctx.answers[q.id] || '';
  const state = check ? (check.correct ? 'is-correct' : 'is-wrong') : value.trim() ? 'is-answered' : '';
  return (
    <input
      id={`q-${q.number}`} data-qnum={q.number}
      className={`xm-blank ${wide ? 'xm-blank-wide' : ''} ${state} ${ctx.activeQ === q.number ? 'is-active' : ''}`}
      value={value} placeholder={String(q.number)} aria-label={`Question ${q.number}`}
      autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={200}
      disabled={ctx.locked} onFocus={() => ctx.onFocusQ(q.number)}
      onChange={event => ctx.onAnswer(q, event.target.value)}
    />
  );
}

/** A line of a form/notes with [n] markers replaced by answer boxes. */
function Line({ text, byNumber, ctx, block, row }) {
  return text.split(/(\[\d+\])/g).map((part, index) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (!match) return part ? <HText key={index} unit={bUnit(block, 4, row, index)} text={part} /> : null;
    const q = byNumber.get(Number(match[1]));
    return q ? <Blank key={index} q={q} ctx={ctx} /> : <span key={index}>…</span>;
  });
}

function NotesForm({ block, ctx }) {
  const byNumber = new Map(block.questions.map(q => [q.number, q]));
  return (
    <div className="xm-notes">
      <h3 className="xm-notes-title"><HText unit={bUnit(block, 2)} text={block.title} /></h3>
      {block.example && <p className="xm-example"><em>Example</em><br /><HText unit={bUnit(block, 3, 0, 0)} text={`${block.example.label}: `} /><HText unit={bUnit(block, 3, 0, 1)} text={block.example.value} bold /></p>}
      <ul>
        {block.lines.map((line, index) => line.h
          ? <li key={index} className="xm-notes-heading"><HText unit={bUnit(block, 5, index)} text={line.h} /></li>
          : <li key={index} className="xm-notes-line"><Line text={line.li} byNumber={byNumber} ctx={ctx} block={block} row={index} /></li>)}
      </ul>
    </div>
  );
}

/** A small check box that crosses an answer out (to eliminate it) and brings it back again. */
function Eliminate({ id, label, ctx }) {
  if (ctx.locked) return null;
  const on = Boolean(ctx.struck?.[id]);
  return (
    <label className={`xm-elim ${on ? 'is-on' : ''}`} title={on ? 'Bring this answer back' : 'Cross out this answer'}>
      <input type="checkbox" checked={on} onChange={() => ctx.onStrike(id)} aria-label={`${on ? 'Bring back' : 'Cross out'} ${label}`} />
      <span className="xm-elim-box" aria-hidden="true"><X size={12} strokeWidth={3.6} /></span>
    </label>
  );
}

function Choice({ q, ctx }) {
  const value = ctx.answers[q.id] || '';
  const check = ctx.checks[q.id];
  return (
    <fieldset className="xm-choice" id={`q-${q.number}`} tabIndex={-1}>
      <legend><span className="xm-qnum">{q.number}</span><HText unit={qUnit(q, 7)} text={q.prompt} /></legend>
      <div className="xm-options">
        {q.options.map((option, index) => {
          const { letter, text } = optionParts(option, index);
          const selected = value === option;
          const sid = `${q.id}|${option}`;
          const struck = Boolean(ctx.struck?.[sid]);
          const mark = check && selected ? (check.correct ? 'is-correct' : 'is-wrong') : '';
          return (
            <div key={option} className={`xm-option-row ${struck ? 'is-struck' : ''}`}>
              <Eliminate id={sid} label={`option ${letter}`} ctx={ctx} />
              <label className={`xm-option ${selected ? 'is-selected' : ''} ${mark}`} onClick={keepSelection}>
                <input type="radio" name={`q-${q.number}`} checked={selected} disabled={ctx.locked}
                  onFocus={() => ctx.onFocusQ(q.number)} onChange={() => { ctx.onAnswer(q, option); if (struck) ctx.onStrike(sid, false); }} />
                <span className="xm-radio" aria-hidden="true" />
                <span className="xm-letter">{letter}</span>
                <HText unit={qUnit(q, 8, index)} text={text} />
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function TrueFalse({ q, ctx, kind }) {
  const labels = kind === 'yesno' ? ['Yes', 'No', 'Not Given'] : ['True', 'False', 'Not Given'];
  const value = (ctx.answers[q.id] || '').toLowerCase();
  const check = ctx.checks[q.id];
  return (
    <fieldset className="xm-choice xm-tf" id={`q-${q.number}`} tabIndex={-1}>
      <legend><span className="xm-qnum">{q.number}</span><HText unit={qUnit(q, 7)} text={q.prompt} /></legend>
      <div className="xm-options xm-options-row">
        {labels.map(label => {
          const selected = value === label.toLowerCase();
          const sid = `${q.id}|${label}`;
          const struck = Boolean(ctx.struck?.[sid]);
          const mark = check && selected ? (check.correct ? 'is-correct' : 'is-wrong') : '';
          return (
            <div key={label} className={`xm-option-row xm-pill-row ${struck ? 'is-struck' : ''}`}>
              <Eliminate id={sid} label={label} ctx={ctx} />
              <label className={`xm-option xm-pill ${selected ? 'is-selected' : ''} ${mark}`}>
                <input type="radio" name={`q-${q.number}`} checked={selected} disabled={ctx.locked}
                  onFocus={() => ctx.onFocusQ(q.number)} onChange={() => { ctx.onAnswer(q, label); if (struck) ctx.onStrike(sid, false); }} />
                <span>{label.toUpperCase()}</span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function SelectQuestion({ q, ctx, options, listed, boxKey }) {
  const value = ctx.answers[q.id] || '';
  const check = ctx.checks[q.id];
  return (
    <div className="xm-select-row" id={`q-${q.number}`}>
      <label htmlFor={`sel-${q.number}`}><span className="xm-qnum">{q.number}</span><HText unit={qUnit(q, 7)} text={q.prompt} /></label>
      <select id={`sel-${q.number}`} data-qnum={q.number} value={value} disabled={ctx.locked}
        className={check ? (check.correct ? 'is-correct' : 'is-wrong') : value ? 'is-answered' : ''}
        onFocus={() => ctx.onFocusQ(q.number)} onChange={event => ctx.onAnswer(q, event.target.value)}>
        <option value="">{q.number}</option>
        {options.map((option, index) => {
          const { letter } = optionParts(option, index);
          const crossed = boxKey !== undefined && ctx.struck?.[`box-${boxKey}|${option}`];
          return <option key={option} value={option}>{crossed ? '✕ ' : ''}{listed ? letter : option}</option>;
        })}
      </select>
    </div>
  );
}

function TextQuestion({ q, ctx }) {
  const parts = /_{3,}/.test(q.prompt) ? q.prompt.split(/_{3,}/) : null;
  return (
    <div className="xm-text-q" id={`qwrap-${q.number}`}>
      <span className="xm-qnum">{q.number}</span>
      {parts ? <p><HText unit={qUnit(q, 9, 0)} text={parts[0]} /><Blank q={q} ctx={ctx} />{parts.slice(1).join('') && <HText unit={qUnit(q, 9, 1)} text={parts.slice(1).join('')} />}</p> : <><p><HText unit={qUnit(q, 7)} text={q.prompt} /></p><Blank q={q} ctx={ctx} wide /></>}
    </div>
  );
}

function renderQuestion(q, ctx, block) {
  const kind = block.kind || kindOf(q);
  if (kind === 'truefalse' || kind === 'yesno') return <TrueFalse key={q.id} q={q} ctx={ctx} kind={kind} />;
  if (kind === 'paragraph') {
    const letters = Array.from({ length: ctx.paragraphCount }, (_, i) => `${String.fromCharCode(65 + i)}`);
    return <SelectQuestion key={q.id} q={q} ctx={ctx} options={letters} />;
  }
  if (kind === 'select') return <SelectQuestion key={q.id} q={q} ctx={ctx} options={q.options} listed boxKey={block.range?.[0]} />;
  if (kind === 'choice') return <Choice key={q.id} q={q} ctx={ctx} />;
  return <TextQuestion key={q.id} q={q} ctx={ctx} />;
}

const shortWhy = text => { const first = String(text || '').split(/(?<=[.!?])\s/)[0]; return first.length > 160 ? first.slice(0, 157) + '…' : first; };

function Feedback({ block, ctx }) {
  const rows = block.questions.filter(q => ctx.checks[q.id]);
  if (!rows.length) return null;
  return (
    <div className="xm-feedback xm-friendly" aria-live="polite">
      {rows.map(q => {
        const c = ctx.checks[q.id];
        const p = optionParts(c.answer, 0);
        const answer = p.text === c.answer ? c.answer : `${p.letter}  ${p.text}`;
        return (
          <div key={q.id} className={`xm-fb ${c.correct ? 'is-right' : 'is-oops'}`}>
            <span className="xm-fb-icon" aria-hidden="true">{c.correct ? <CheckCircle2 size={20} /> : <XCircle size={20} />}</span>
            <div>
              <p className="xm-fb-title"><strong>Question {q.number}</strong> · {c.correct ? 'Lovely, that’s correct! 🌟' : 'Nearly there! 💛'}</p>
              {!c.correct && <p className="xm-fb-answer">Correct answer: <b>{answer}</b></p>}
              <p className="xm-fb-why">{shortWhy(c.explanation?.why)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function QuestionSheet({ blocks, ctx }) {
  return (
    <div className="xm-sheet">
      {blocks.map(block => {
        const kind = block.kind || (block.type === 'questions' ? kindOf(block.questions[0] || {}) : block.type);
        return (
          <section key={block.range.join('-')} className="xm-block" aria-labelledby={`h-${block.range[0]}`}>
            <h2 id={`h-${block.range[0]}`} className="xm-block-heading"><HText unit={bUnit(block, 0)} text={block.heading} /></h2>
            {block.instructions?.map((line, index) => <p key={index} className="xm-instruction"><Inline text={line} unit={bUnit(block, 1, index)} /></p>)}
            {block.type === 'notes' && <NotesForm block={block} ctx={ctx} />}
            {block.type === 'matching' && (
              <>
                <div className="xm-matching-box">
                  <strong><HText unit={bUnit(block, 6, 0)} text={block.optionsTitle} /></strong>
                  <ul>{block.options.map((option, index) => { const p = optionParts(option, 0); const sid = `box-${block.range[0]}|${option}`; return <li key={option} className={ctx.struck?.[sid] ? 'is-struck' : ''}><Eliminate id={sid} label={`choice ${p.letter}`} ctx={ctx} /><span className="xm-box-text"><b>{p.letter}</b><HText unit={bUnit(block, 6, index + 1)} text={p.text} /></span></li>; })}</ul>
                </div>
                <h3 className="xm-list-title"><HText unit={bUnit(block, 6, 99)} text={block.listTitle} /></h3>
                <div className="xm-select-list">{block.questions.map(q => renderQuestion(q, ctx, { kind: 'select', range: block.range }))}</div>
              </>
            )}
            {block.type === 'questions' && (
              <div className={kind === 'text' ? 'xm-question-list xm-gaps' : 'xm-question-list'}>
                {block.title && <h3 className="xm-form-title"><HText unit={bUnit(block, 2)} text={block.title} /></h3>}
                {block.questions.map(q => renderQuestion(q, ctx, block))}
              </div>
            )}
            {ctx.practice && (
              <div className="xm-check-row">
                <button type="button" className="xm-btn" onClick={() => ctx.onCheck(block.questions)} disabled={!block.questions.some(q => (ctx.answers[q.id] || '').trim())}>
                  Check answers {block.range[0]}–{block.range[1]}
                </button>
              </div>
            )}
            {ctx.practice && <Feedback block={block} ctx={ctx} />}
          </section>
        );
      })}
    </div>
  );
}
