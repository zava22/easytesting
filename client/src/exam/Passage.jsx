import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, Highlighter, Trash2 } from 'lucide-react';

export const HIGHLIGHT_COLORS = [
  { color: '#ffe066', name: 'Yellow' },
  { color: '#8de0b0', name: 'Green' },
  { color: '#ffb3d1', name: 'Pink' },
  { color: '#9ccbff', name: 'Blue' }
];
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

/** Applies a highlight to one text unit; the new highlight replaces whatever it overlaps (trimming or splitting older ones). */
export function addHighlight(list, { sectionId, paragraph, start, end, text, color }) {
  const next = [];
  for (const item of list) {
    if (item.sectionId !== sectionId || item.paragraph !== paragraph || item.end <= start || item.start >= end) { next.push(item); continue; }
    if (item.start < start) next.push({ ...item, id: newId(), end: start, text: item.text.slice(0, start - item.start) });
    if (item.end > end) next.push({ ...item, id: newId(), start: end, text: item.text.slice(end - item.start) });
  }
  next.push({ id: newId(), sectionId, paragraph, start, end, text: text.slice(0, 1000), color });
  return next.slice(-300);
}

/** Converts highlights saved by an older version (text only) into ranges. */
export function upgradeHighlights(list, sections) {
  const out = [];
  for (const item of list || []) {
    if (Number.isInteger(item.start) && Number.isInteger(item.end) && item.id) { out.push(item); continue; }
    const section = sections.find(s => s.id === item.sectionId);
    const paragraphs = (section?.content || '').split(/\n\n+/).filter(Boolean);
    const at = paragraphs.findIndex(p => p.includes(item.text));
    if (at >= 0) { const start = paragraphs[at].indexOf(item.text); out.push({ id: newId(), sectionId: item.sectionId, paragraph: at, start, end: start + item.text.length, text: item.text, color: item.color }); }
  }
  return out;
}

function offsetWithin(root, node, offset) {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEnd(node, offset);
  return range.toString().length;
}

const HighlightContext = createContext(null);

/**
 * Text that can be highlighted. `unit` is a stable number for this piece of text on the page, so saved highlights
 * find their way back after a reload.
 */
export function HText({ unit, text, bold = false }) {
  const ctx = useContext(HighlightContext);
  const mine = useMemo(() => (ctx ? ctx.highlights.filter(h => h.paragraph === unit) : []), [ctx, unit]);
  const pieces = useMemo(() => {
    const out = [];
    let cursor = 0;
    for (const item of [...mine].sort((a, b) => a.start - b.start)) {
      const start = Math.max(cursor, Math.min(item.start, text.length));
      const end = Math.min(item.end, text.length);
      if (end <= start) continue;
      if (start > cursor) out.push({ text: text.slice(cursor, start) });
      out.push({ text: text.slice(start, end), item });
      cursor = end;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor) });
    return out;
  }, [text, mine]);
  const inner = (
    <span className="xm-unit" data-para={ctx ? unit : undefined}>
      {pieces.map((piece, i) => piece.item
        ? <mark key={piece.item.id} className="xm-mark" style={{ '--mark': piece.item.color }} tabIndex={0}
            title="Highlighted. Click to change or remove it."
            onClick={event => { event.preventDefault(); event.stopPropagation(); ctx.onMarkClick(piece.item, event.currentTarget); }}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); ctx.onMarkClick(piece.item, event.currentTarget); } }}>{piece.text}</mark>
        : <span key={i}>{piece.text}</span>)}
    </span>
  );
  return bold ? <strong>{inner}</strong> : inner;
}

/**
 * Wraps any area whose <HText> pieces can be highlighted. Select text and a small toolbar appears: pick a colour.
 * Click a highlight to change its colour or remove it. Alt+1…4 highlights the current selection.
 */
export function HighlightRoot({ sectionId, highlights, onChange, readOnly = false, className = '', children }) {
  const rootRef = useRef(null);
  const [bar, setBar] = useState(null);
  const mine = useMemo(() => highlights.filter(h => h.sectionId === sectionId), [highlights, sectionId]);

  const readSelection = useCallback(() => {
    const selection = window.getSelection();
    const root = rootRef.current;
    if (!root || !selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer)) return null;
    const ranges = [];
    root.querySelectorAll('[data-para]').forEach(el => {
      if (!range.intersectsNode(el)) return;
      let start = el.contains(range.startContainer) ? offsetWithin(el, range.startContainer, range.startOffset) : 0;
      let end = el.contains(range.endContainer) ? offsetWithin(el, range.endContainer, range.endOffset) : el.textContent.length;
      const text = el.textContent;
      while (start < end && /\s/.test(text[start])) start++;
      while (end > start && /\s/.test(text[end - 1])) end--;
      if (end > start) ranges.push({ paragraph: Number(el.dataset.para), start, end, text: text.slice(start, end) });
    });
    if (!ranges.length) return null;
    const rect = range.getBoundingClientRect?.() || { left: 0, width: 0, bottom: 0 };
    return { ranges, x: rect.left + rect.width / 2, y: rect.bottom };
  }, []);

  useEffect(() => {
    if (readOnly) return undefined;
    let timer;
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const found = readSelection();
        setBar(found ? { x: found.x, y: found.y, ranges: found.ranges } : current => (current?.target ? current : null));
      }, 120);
    };
    document.addEventListener('selectionchange', update);
    return () => { document.removeEventListener('selectionchange', update); window.clearTimeout(timer); };
  }, [readSelection, readOnly]);

  const applyColor = useCallback((color, ranges) => {
    let next = highlights;
    for (const r of ranges) next = addHighlight(next, { sectionId, ...r, color });
    onChange(next);
    window.getSelection()?.removeAllRanges();
    setBar(null);
  }, [highlights, onChange, sectionId]);

  useEffect(() => {
    if (readOnly) return undefined;
    const onKey = event => {
      if (event.key === 'Escape') { setBar(null); return; }
      if (!event.altKey || !/^[1-4]$/.test(event.key)) return;
      const found = readSelection();
      if (!found) return;
      event.preventDefault();
      applyColor(HIGHLIGHT_COLORS[Number(event.key) - 1].color, found.ranges);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [applyColor, readSelection, readOnly]);

  const recolour = (item, color) => { onChange(highlights.map(h => (h.id === item.id ? { ...h, color } : h))); setBar(null); };
  const remove = item => { onChange(highlights.filter(h => h.id !== item.id)); setBar(null); };
  const onMarkClick = useCallback((item, element) => {
    if (readOnly || !window.getSelection()?.isCollapsed) return;
    const rect = element.getBoundingClientRect();
    setBar({ x: rect.left + rect.width / 2, y: rect.bottom, target: item });
  }, [readOnly]);
  const value = useMemo(() => ({ highlights: mine, onMarkClick }), [mine, onMarkClick]);

  const left = bar ? Math.min(Math.max(bar.x, 140), window.innerWidth - 140) : 0;
  const top = bar ? Math.min(bar.y + 8, window.innerHeight - 120) : 0;
  return (
    <HighlightContext.Provider value={value}>
      <div ref={rootRef} className={className}>
        {children}
        {bar && (
          <div className="xm-hl-bar" role="toolbar" aria-label="Highlight options" style={{ left, top }} onMouseDown={event => event.preventDefault()}>
            <Highlighter size={14} aria-hidden="true" />
            {HIGHLIGHT_COLORS.map(({ color, name }, i) => (
              <button key={color} type="button" className="xm-swatch" style={{ '--sw': color }} aria-label={`${bar.target ? 'Change to' : 'Highlight'} ${name.toLowerCase()}`} title={`${name} (Alt+${i + 1})`}
                onClick={() => (bar.target ? recolour(bar.target, color) : applyColor(color, bar.ranges))} />
            ))}
            {bar.target && <button type="button" className="xm-hl-remove" onClick={() => remove(bar.target)}><Eraser size={14} aria-hidden="true" /> Remove</button>}
          </div>
        )}
      </div>
    </HighlightContext.Provider>
  );
}

/** The reading passage. */
export default function Passage({ section, highlights, onChange, readOnly }) {
  const paragraphs = useMemo(() => (section.content || '').split(/\n\n+/).filter(Boolean), [section.content]);
  return (
    <HighlightRoot sectionId={section.id} highlights={highlights} onChange={onChange} readOnly={readOnly} className="xm-passage">
      <h2 className="xm-passage-title">{section.title.replace(/^Passage \d+\s*·\s*/, '')}</h2>
      {paragraphs.map((text, index) => (
        <p className="xm-para" key={index}>
          <b className="xm-para-letter" aria-label={`Paragraph ${String.fromCharCode(65 + index)}`}>{String.fromCharCode(65 + index)}</b>
          <HText unit={index} text={text} />
        </p>
      ))}
    </HighlightRoot>
  );
}

export function HighlightSummary({ section, highlights, onChange }) {
  const mine = highlights.filter(h => h.sectionId === section.id);
  if (!mine.length) return null;
  return (
    <button type="button" className="xm-btn xm-btn-small" onClick={() => onChange(highlights.filter(h => h.sectionId !== section.id))} title="Remove every highlight on this page">
      <Trash2 size={14} aria-hidden="true" /> Clear {mine.length} highlight{mine.length === 1 ? '' : 's'}
    </button>
  );
}
