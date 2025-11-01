import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {}
});

export function ThemeProvider({ children, defaultTheme = 'light' }) {
  const [theme, setTheme] = useState(defaultTheme);

  // Load saved theme from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app-theme');
      if (saved === 'dark' || saved === 'light') setTheme(saved);
    } catch (e) {}
  }, []);

  // Apply theme to <html> and save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('app-theme', theme);
      const html = document.documentElement;
      if (theme === 'dark') html.classList.add('dark');
      else html.classList.remove('dark');
      window.__APP_THEME = theme;
    } catch (e) {}
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}