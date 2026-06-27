import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

const ACCENT_VARS = {
  blue:   { '--accent': '#2563eb', '--accent-light': '#3b82f6', '--accent-glow': 'rgba(37,99,235,0.25)' },
  purple: { '--accent': '#7c3aed', '--accent-light': '#8b5cf6', '--accent-glow': 'rgba(124,58,237,0.25)' },
  green:  { '--accent': '#059669', '--accent-light': '#10b981', '--accent-glow': 'rgba(5,150,105,0.25)' },
  amber:  { '--accent': '#d97706', '--accent-light': '#f59e0b', '--accent-glow': 'rgba(217,119,6,0.25)' },
  rose:   { '--accent': '#e11d48', '--accent-light': '#f43f5e', '--accent-glow': 'rgba(225,29,72,0.25)' },
};

export const THEMES = [
  { key: 'dark',     label: 'Dark',     bg: '#0f172a', card: '#1e293b', text: '#f1f5f9' },
  { key: 'light',    label: 'Light',    bg: '#f8fafc', card: '#ffffff', text: '#0f172a' },
  { key: 'midnight', label: 'Midnight', bg: '#000000', card: '#0f0f0f', text: '#f1f5f9' },
  { key: 'dim',      label: 'Dim',      bg: '#141923', card: '#1c2436', text: '#e2e8f0' },
];

export const ACCENTS = [
  { key: 'blue',   label: 'Blue',   color: '#2563eb' },
  { key: 'purple', label: 'Purple', color: '#7c3aed' },
  { key: 'green',  label: 'Green',  color: '#059669' },
  { key: 'amber',  label: 'Amber',  color: '#d97706' },
  { key: 'rose',   label: 'Rose',   color: '#e11d48' },
];

const applyVars = (theme, accent) => {
  const el = document.documentElement;
  el.setAttribute('data-theme', theme);
  const vars = ACCENT_VARS[accent] || ACCENT_VARS.blue;
  Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
};

export const ThemeProvider = ({ children }) => {
  const [theme,  setThemeState]  = useState(() => localStorage.getItem('sc_theme')  || 'dark');
  const [accent, setAccentState] = useState(() => localStorage.getItem('sc_accent') || 'blue');

  useEffect(() => { applyVars(theme, accent); }, []);

  const setTheme = (t) => {
    setThemeState(t);
    localStorage.setItem('sc_theme', t);
    applyVars(t, accent);
  };

  const setAccent = (a) => {
    setAccentState(a);
    localStorage.setItem('sc_accent', a);
    applyVars(theme, a);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, accent, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
};

export default ThemeContext;
