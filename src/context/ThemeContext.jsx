import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [customColor, setCustomColor] = useState(() => localStorage.getItem('themeColor') || 'default');
  const [sidebarOnly, setSidebarOnly] = useState(() => localStorage.getItem('sidebarOnly') === 'true');

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-sidebar-only', sidebarOnly ? 'true' : 'false');
    localStorage.setItem('theme', theme);
    localStorage.setItem('themeColor', customColor);
    localStorage.setItem('sidebarOnly', sidebarOnly ? 'true' : 'false');

    if (theme === 'dark') {
      const colors = {
        default: { bg: '#121212', card: '#1E1E1E', text: '#FFFFFF', border: 'rgba(255, 255, 255, 0.15)' },
        github: { bg: '#0d1117', card: '#161b22', text: '#FFFFFF', border: 'rgba(255, 255, 255, 0.15)' },
        charcoal: { bg: '#1b1e23', card: '#22272e', text: '#FFFFFF', border: 'rgba(255, 255, 255, 0.15)' },
        midnight: { bg: '#050505', card: '#0f0f0f', text: '#FFFFFF', border: 'rgba(255, 255, 255, 0.15)' },
        grey: { bg: '#2b2b2b', card: '#343434', text: '#FFFFFF', border: 'rgba(255, 255, 255, 0.15)' }
      }[customColor] || { bg: '#121212', card: '#1E1E1E', text: '#FFFFFF', border: 'rgba(255,255,255,0.08)' };

      // Sidebar y Navbar SIEMPRE en el color del subtema oscuro
      root.style.setProperty('--bg-sidebar', colors.card);
      root.style.setProperty('--text-sidebar', colors.text);

      if (sidebarOnly) {
        // Modo Solo Sidebar: El contenido de la página se queda en blanco (Light Mode)
        root.style.colorScheme = 'light';
        root.style.setProperty('--bg-primary', '#F8FAFC');
        root.style.setProperty('--bg-body', '#F8FAFC');
        root.style.setProperty('--laika-bg-canvas', '#F8FAFC');
        root.style.setProperty('--bg-card', '#FFFFFF');
        root.style.setProperty('--bg-secondary', '#FFFFFF');
        root.style.setProperty('--bg-tertiary', '#F1F5F9');
        root.style.setProperty('--text-primary', '#0F172A');
        root.style.setProperty('--text-secondary', '#475569');
        root.style.setProperty('--text-muted', '#64748B');
        root.style.setProperty('--border-color', '#E2E8F0');
        root.style.setProperty('--manager-card-bg', '#FFFFFF');
        root.style.setProperty('--manager-card-surface', '#F8FAFC');
        root.style.setProperty('--manager-card-hover', 'rgba(15, 23, 42, 0.04)');
        root.style.setProperty('--manager-text', '#0F172A');
        root.style.setProperty('--manager-text-secondary', '#475569');
        root.style.setProperty('--manager-text-muted', '#64748B');
        root.style.setProperty('--manager-border', '#E2E8F0');
        root.style.setProperty('--manager-border-subtle', 'rgba(15, 23, 42, 0.06)');
      } else {
        // Modo Oscuro Completo en Todo el Sistema
        root.style.colorScheme = 'dark';
        root.style.setProperty('--bg-primary', colors.bg);
        root.style.setProperty('--bg-body', colors.bg);
        root.style.setProperty('--laika-bg-canvas', colors.bg);
        root.style.setProperty('--bg-card', colors.card);
        root.style.setProperty('--bg-secondary', colors.card);
        root.style.setProperty('--bg-tertiary', '#18181b');
        root.style.setProperty('--text-primary', colors.text);
        root.style.setProperty('--text-secondary', '#CBD5E1');
        root.style.setProperty('--text-muted', '#94A3B8');
        root.style.setProperty('--border-color', colors.border);
        root.style.setProperty('--manager-card-bg', colors.card);
        root.style.setProperty('--manager-card-surface', 'rgba(255, 255, 255, 0.04)');
        root.style.setProperty('--manager-card-hover', 'rgba(255, 255, 255, 0.08)');
        root.style.setProperty('--manager-text', colors.text);
        root.style.setProperty('--manager-text-secondary', '#CBD5E1');
        root.style.setProperty('--manager-text-muted', '#94A3B8');
        root.style.setProperty('--manager-border', colors.border);
        root.style.setProperty('--manager-border-subtle', 'rgba(255, 255, 255, 0.07)');
      }
    } else {
      // Light Mode (Predeterminado - Alto contraste)
      root.style.colorScheme = 'light';
      root.style.setProperty('--bg-primary', '#F8FAFC');
      root.style.setProperty('--bg-body', '#F8FAFC');
      root.style.setProperty('--laika-bg-canvas', '#F8FAFC');
      root.style.setProperty('--bg-card', '#FFFFFF');
      root.style.setProperty('--bg-secondary', '#FFFFFF');
      root.style.setProperty('--bg-tertiary', '#F1F5F9');
      root.style.setProperty('--text-primary', '#0F172A');
      root.style.setProperty('--text-secondary', '#475569');
      root.style.setProperty('--text-muted', '#64748B');
      root.style.setProperty('--bg-sidebar', '#1A1A1A');
      root.style.setProperty('--text-sidebar', '#FFFFFF');
      root.style.setProperty('--border-color', '#E2E8F0');
      root.style.setProperty('--manager-card-bg', '#FFFFFF');
      root.style.setProperty('--manager-card-surface', '#F8FAFC');
      root.style.setProperty('--manager-card-hover', 'rgba(15, 23, 42, 0.04)');
      root.style.setProperty('--manager-text', '#0F172A');
      root.style.setProperty('--manager-text-secondary', '#475569');
      root.style.setProperty('--manager-text-muted', '#64748B');
      root.style.setProperty('--manager-border', '#E2E8F0');
      root.style.setProperty('--manager-border-subtle', 'rgba(15, 23, 42, 0.06)');
    }
  }, [theme, customColor, sidebarOnly]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const value = {
    theme,
    setTheme,
    customColor,
    setCustomColor,
    sidebarOnly,
    setSidebarOnly,
    toggleTheme,
    isDark: theme === 'dark'
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return context;
};

export default ThemeContext;
