import React from 'react';
import { tts } from '../../lib/tts';

interface WordTooltipProps {
  word: string;
  definition: string | null;
  phonetic: string | null;
  onClose: () => void;
  onOpenGlossary: () => void;
}

export default function WordTooltip({
  word,
  definition,
  phonetic,
  onClose,
  onOpenGlossary,
}: WordTooltipProps) {
  if (!word) return null;

  const speakWord = () => {
    tts.speak({
      text: word,
      speed: 0.8, // Speak individual words slightly slower for clarity
      onWordBoundary: () => {},
      onEnd: () => {},
      onError: () => {},
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn 0.15s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--student-card-bg-color)',
          border: '3px solid var(--color-orange)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          maxWidth: '400px',
          width: '100%',
          boxShadow: 'var(--shadow-lg)',
          fontFamily: 'var(--student-font-family)',
          color: 'var(--student-text-color)',
          animation: 'scaleUp 0.15s ease-out',
        }}
        onClick={(e) => e.stopPropagation()} // Prevent close on popover click
      >
        {/* Word and phonetic pronunciation info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.6rem',
                fontFamily: "'OpenDyslexic', sans-serif",
                color: 'var(--color-blue)',
                textTransform: 'capitalize',
              }}
            >
              {word}
            </h3>
            {phonetic && (
              <span
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--color-orange)',
                  fontStyle: 'italic',
                  marginTop: '4px',
                  display: 'block',
                }}
              >
                Sounds like: /{phonetic}/
              </span>
            )}
          </div>
          {/* Audio Pronunciation Button */}
          <button
            onClick={speakWord}
            style={{
              backgroundColor: 'rgba(0, 114, 178, 0.1)',
              border: '2px solid var(--color-blue)',
              color: 'var(--color-blue)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Hear word sound"
          >
            🔊 Say
          </button>
        </div>

        {/* Word Definition */}
        <div style={{ marginBottom: '20px' }}>
          {definition ? (
            <p style={{ margin: 0, fontSize: '1rem', lineHeight: '1.6' }}>{definition}</p>
          ) : (
            <p style={{ margin: 0, fontSize: '0.95rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
              No definition found for this term. Tap &quot;Glossary&quot; below to look up other terms.
            </p>
          )}
        </div>

        {/* Control Buttons */}
        <div style={{ display: 'flex', gap: '10px', borderTop: '2px solid var(--student-border-color)', paddingTop: '16px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              border: '2px solid var(--student-border-color)',
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              backgroundColor: 'var(--student-bg-color)',
              color: 'var(--student-text-color)',
              fontSize: '0.95rem',
              fontWeight: 'bold',
            }}
          >
            Close
          </button>
          <button
            onClick={() => {
              onOpenGlossary();
              onClose();
            }}
            style={{
              flex: 1,
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              border: 'none',
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontSize: '0.95rem',
              fontWeight: 'bold',
            }}
          >
            View Book
          </button>
        </div>
      </div>
    </div>
  );
}
