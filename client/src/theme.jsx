import { useEffect, useState } from 'react';
import { Moon, Sparkles, Sun } from 'lucide-react';

export const THEMES = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'gold', label: 'Golden brown', Icon: Sparkles }
];
const STORAGE_KEY = 'easytesting-theme';
const META_COLORS = { light: '#f5f7f4', dark: '#101310', gold: '#17130e' };
export const isTheme = value => THEMES.some(item => item.id === value);

export function readTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch { /* storage can be blocked */ }
  return 'dark';
}
export function applyTheme(theme) {
  const safe = isTheme(theme) ? theme : 'dark';
  const root = document.documentElement;
  root.dataset.theme = safe;
  root.style.colorScheme = safe === 'light' ? 'light' : 'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[safe]);
  try { localStorage.setItem(STORAGE_KEY, safe); } catch { /* ignore */ }
  return safe;
}

/** One place owns the theme: the site and the admin area share it and stay in sync across tabs. */
export function useTheme() {
  const [theme, setThemeState] = useState(readTheme);
  useEffect(() => { applyTheme(theme); }, [theme]);
  useEffect(() => {
    const onStorage = event => { if (event.key === STORAGE_KEY && isTheme(event.newValue)) setThemeState(event.newValue); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return [theme, value => setThemeState(isTheme(value) ? value : 'dark')];
}

export function ThemeSwitch({ theme, onTheme, className = '' }) {
  return (
    <div className={`theme-switch ${className}`} role="group" aria-label="Colour theme">
      {THEMES.map(({ id, label, Icon }) => (
        <button key={id} type="button" className={theme === id ? 'active' : ''} aria-pressed={theme === id} title={label + ' theme'} onClick={() => onTheme(id)}>
          <Icon size={14} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
