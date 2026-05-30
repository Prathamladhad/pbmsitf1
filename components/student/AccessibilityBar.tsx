import React, { useState } from 'react';
import { StudentPrefs } from '../../lib/types';

interface AccessibilityBarProps {
  prefs: StudentPrefs;
  updatePref: <K extends keyof StudentPrefs>(key: K, value: StudentPrefs[K]) => void;
  resetPrefs: () => void;
}

export default function AccessibilityBar({
  prefs,
  updatePref,
  resetPrefs,
}: AccessibilityBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };

  const bgSwatches: { id: StudentPrefs['background']; label: string; bg: string; text: string; border: string }[] = [
    { id: 'cream', label: 'Cream', bg: '#FEF9F0', text: '#2C2416', border: '#DCD7BA' },
    { id: 'white', label: 'White', bg: '#F9F9F6', text: '#1A1A1A', border: '#E2E2E0' },
    { id: 'blue', label: 'Blue', bg: '#EFF6FF', text: '#0F172A', border: '#CBD5E1' },
    { id: 'dark', label: 'Dark', bg: '#1E1E1E', text: '#FEF9F0', border: '#4A4A4A' },
  ];

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        backgroundColor: 'var(--student-card-bg-color)',
        borderBottom: '3px solid var(--student-border-color)',
        boxShadow: 'var(--shadow-sm)',
        fontFamily: 'var(--student-font-family)',
        color: 'var(--student-text-color)',
        transition: 'all 0.25s ease-in-out',
      }}
    >
      {/* Bar Header (Always Visible) */}
      <div
        style={{
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.25rem' }}>⚙️</span>
          <span style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>Reading Helpers</span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={resetPrefs}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--student-border-color)',
              backgroundColor: 'var(--student-bg-color)',
              color: 'var(--student-text-color)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 'bold',
            }}
          >
            Reset
          </button>
          <button
            onClick={toggleOpen}
            style={{
              padding: '6px 16px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              border: 'none',
              outline: 'none',
            }}
          >
            {isOpen ? 'Close Settings ▲' : 'Open Settings ▼'}
          </button>
        </div>
      </div>

      {/* Settings Grid Panel (Collapsible) */}
      {isOpen && (
        <div
          style={{
            padding: '24px',
            borderTop: '2px dashed var(--student-border-color)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            animation: 'slideDown 0.2s ease-out',
          }}
        >
          {/* Font Toggle */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Font Choice</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {(['opendyslexic', 'lexend', 'system'] as const).map((font) => {
                const isActive = prefs.font === font;
                let previewName = 'Dyslexic';
                let fontStyle: React.CSSProperties = { fontFamily: "'OpenDyslexic', sans-serif" };
                
                if (font === 'lexend') {
                  previewName = 'Lexend';
                  fontStyle = { fontFamily: "'Lexend', sans-serif" };
                } else if (font === 'system') {
                  previewName = 'System';
                  fontStyle = { fontFamily: 'system-ui' };
                }

                return (
                  <button
                    key={font}
                    onClick={() => updatePref('font', font)}
                    style={{
                      flex: 1,
                      padding: '10px 6px',
                      borderRadius: 'var(--radius-sm)',
                      border: '2px solid var(--student-border-color)',
                      backgroundColor: isActive ? 'var(--color-blue)' : 'var(--student-bg-color)',
                      color: isActive ? '#FFFFFF' : 'var(--student-text-color)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      outline: isActive ? '3px solid var(--color-orange)' : 'none',
                      ...fontStyle,
                    }}
                  >
                    {previewName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background Colors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Page Background</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {bgSwatches.map((swatch) => {
                const isActive = prefs.background === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    onClick={() => updatePref('background', swatch.id)}
                    style={{
                      flex: 1,
                      padding: '12px 6px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: swatch.bg,
                      color: swatch.text,
                      border: isActive ? '3px solid var(--color-orange)' : `2px solid ${swatch.border}`,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Slider */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.95rem' }}>
              <span>Text Size</span>
              <span>{prefs.fontSize}px</span>
            </div>
            <input
              type="range"
              min="16"
              max="28"
              step="1"
              value={prefs.fontSize}
              onChange={(e) => updatePref('fontSize', parseInt(e.target.value))}
              style={{
                height: '8px',
                accentColor: 'var(--color-blue)',
                cursor: 'pointer',
                width: '100%',
              }}
            />
          </div>

          {/* Line Height Slider */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.95rem' }}>
              <span>Line Spacing</span>
              <span>{prefs.lineHeight}x</span>
            </div>
            <input
              type="range"
              min="1.4"
              max="2.4"
              step="0.1"
              value={prefs.lineHeight}
              onChange={(e) => updatePref('lineHeight', parseFloat(e.target.value))}
              style={{
                height: '8px',
                accentColor: 'var(--color-blue)',
                cursor: 'pointer',
                width: '100%',
              }}
            />
          </div>

          {/* Reading Ruler & TTS Autoplay Toggles */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', gridColumn: '1 / -1', flexWrap: 'wrap' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
              <input
                type="checkbox"
                checked={prefs.showRuler}
                onChange={(e) => updatePref('showRuler', e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: 'var(--color-blue)',
                  cursor: 'pointer',
                }}
              />
              Show Reading Ruler (Highlight Line)
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
              <input
                type="checkbox"
                checked={prefs.ttsAutoPlay}
                onChange={(e) => updatePref('ttsAutoPlay', e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: 'var(--color-blue)',
                  cursor: 'pointer',
                }}
              />
              Autoplay Audio for Next Chunks
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
