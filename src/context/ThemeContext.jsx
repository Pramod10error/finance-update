import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({});

const ACCENT_COLORS = {
  indigo: '#6366f1',
  violet: '#8b5cf6',
  cyan:   '#06b6d4',
  rose:   '#f43f5e',
  emerald:'#10b981',
  amber:  '#f59e0b',
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || 'dark'
  );
  
  const [accentColor, setAccentColor] = useState(
    () => localStorage.getItem('accentColor') || 'indigo'
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    const hex = ACCENT_COLORS[accentColor] || ACCENT_COLORS.indigo;
    root.style.setProperty('--primary-color', hex);
    
    // Add a slightly darker version for hover states if possible, or just use opacity
    localStorage.setItem('accentColor', accentColor);
  }, [accentColor]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const changeAccentColor = (color) => {
    if (ACCENT_COLORS[color]) {
      setAccentColor(color);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accentColor, changeAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
