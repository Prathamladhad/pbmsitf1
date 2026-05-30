import { useState, useEffect, useCallback } from 'react';
import { StudentPrefs } from '../lib/types';
import { storage, DEFAULT_PREFS } from '../lib/storage';

export function useAccessibility() {
  const [prefs, setPrefs] = useState<StudentPrefs>(DEFAULT_PREFS);
  const [mounted, setMounted] = useState(false);

  // Load preferences on client mount
  useEffect(() => {
    const loadedPrefs = storage.getPrefs();
    setTimeout(() => {
      setPrefs(loadedPrefs);
      setMounted(true);
    }, 0);
  }, []);

  // Set CSS custom properties on document body
  const applyPrefsToDOM = useCallback((p: StudentPrefs) => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // Font mapping
    let fontFamily = "'OpenDyslexic', 'Comic Sans MS', sans-serif";
    if (p.font === 'lexend') {
      fontFamily = "'Lexend', sans-serif";
    } else if (p.font === 'system') {
      fontFamily = "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    }
    root.style.setProperty('--student-font-family', fontFamily);

    // Font Sizing & Spacing
    root.style.setProperty('--student-font-size', `${p.fontSize}px`);
    root.style.setProperty('--student-line-height', `${p.lineHeight}`);
    root.style.setProperty('--student-letter-spacing', `${p.letterSpacing}em`);
    root.style.setProperty('--student-word-spacing', `${p.letterSpacing * 2}em`);

    // Colors mapping
    let bgColor = '#FEF9F0'; // Default Cream
    let textColor = '#2C2416'; // Dark text on cream
    let cardBgColor = '#FEFAF0';
    let borderColor = '#DCD7BA';

    if (p.background === 'white') {
      bgColor = '#F9F9F6'; // Off-white (never use pure #FFFFFF as background)
      textColor = '#1A1A1A';
      cardBgColor = '#FFFFFF';
      borderColor = '#E2E2E0';
    } else if (p.background === 'blue') {
      bgColor = '#EFF6FF'; // Soft Blue
      textColor = '#0F172A';
      cardBgColor = '#F8FAFC';
      borderColor = '#CBD5E1';
    } else if (p.background === 'dark') {
      bgColor = '#1E1E1E'; // Dark mode
      textColor = '#FEF9F0'; // Soft text
      cardBgColor = '#2D2D2D';
      borderColor = '#4A4A4A';
    }

    root.style.setProperty('--student-bg-color', bgColor);
    root.style.setProperty('--student-text-color', textColor);
    root.style.setProperty('--student-card-bg-color', cardBgColor);
    root.style.setProperty('--student-border-color', borderColor);
  }, []);

  // Update a specific preference
  const updatePref = useCallback(<K extends keyof StudentPrefs>(key: K, value: StudentPrefs[K]) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: value };
      storage.setPrefs({ [key]: value });
      applyPrefsToDOM(updated);
      return updated;
    });
  }, [applyPrefsToDOM]);

  // Reset to default settings
  const resetPrefs = useCallback(() => {
    const fresh = storage.resetPrefs();
    setPrefs(fresh);
    applyPrefsToDOM(fresh);
  }, [applyPrefsToDOM]);

  // Apply initially once mounted
  useEffect(() => {
    if (mounted) {
      applyPrefsToDOM(prefs);
    }
  }, [mounted, prefs, applyPrefsToDOM]);

  return {
    prefs,
    updatePref,
    resetPrefs,
    mounted
  };
}
