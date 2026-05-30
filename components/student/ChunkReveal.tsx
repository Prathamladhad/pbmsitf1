import React, { useEffect, useRef } from 'react';
import { ChunkObject } from '../../lib/types';

interface ChunkRevealProps {
  chunk: ChunkObject;
  isLast: boolean;
  onNext: () => void;
  onPrev: () => void;
  onWordClick: (word: string) => void;
  activeWordIndex: number;
}

export default function ChunkReveal({
  chunk,
  isLast,
  onNext,
  onPrev,
  onWordClick,
  activeWordIndex,
}: ChunkRevealProps) {
  const touchStartX = useRef<number | null>(null);

  // Split text into sentences for separate line rendering
  const sentences = chunk.simplified_text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev]);

  // Touch handlers for swipe gesture
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    
    // Swipe left (diffX < -50) or Swipe right (diffX > 50)
    // To support "Swipe right advances chunk" as requested, we handle diffX > 50
    if (diffX > 50) {
      onNext();
    } else if (diffX < -50) {
      onPrev();
    }
    touchStartX.current = null;
  };

  // Helper to render syllable splits
  const renderSyllableText = (word: string, syllableMap: Record<string, string>) => {
    const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    const syllableStr = syllableMap[cleanWord];
    if (!syllableStr) return word;

    const parts = syllableStr.split('·');
    return parts.map((part, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span style={{ color: 'var(--text-secondary)', opacity: 0.5, margin: '0 1px' }}>·</span>}
        {part}
      </React.Fragment>
    ));
  };

  // Render a sentence with highlighted terms, syllables, and word highlights for TTS
  const renderSentence = (sentence: string, sentenceIdx: number) => {
    // Regex matches words (with middle-dot or hyphens) and separates spaces/punctuation
    const tokens = sentence.split(/(\b[a-zA-Z0-9·\-]+\b)/g);
    
    // Track overall word index across the chunk for TTS highlight synchronization
    let wordCounter = 0;

    return (
      <p
        key={sentenceIdx}
        style={{
          marginBottom: '1.2em',
          fontSize: 'var(--student-font-size, 20px)',
          lineHeight: 'var(--student-line-height, 1.8)',
          letterSpacing: 'var(--student-letter-spacing, 0.05em)',
          wordSpacing: 'var(--student-word-spacing, 0.1em)',
          textAlign: 'left',
          maxWidth: '65ch',
        }}
      >
        {tokens.map((token, tokenIdx) => {
          const isWord = /\b[a-zA-Z0-9·\-]+\b/.test(token);
          if (!isWord) return <span key={tokenIdx}>{token}</span>;

          const currentWordIdx = wordCounter++;
          const cleanWord = token.toLowerCase().replace(/[^a-z0-9]/g, '');
          const isKeyTerm = chunk.key_terms.map(k => k.toLowerCase()).includes(cleanWord);
          const isSyllableMapped = !!chunk.syllable_map[cleanWord];
          const isSpeaking = activeWordIndex === currentWordIdx;

          return (
            <span
              key={tokenIdx}
              onClick={() => onWordClick(cleanWord)}
              style={{
                backgroundColor: isSpeaking 
                  ? '#FFF2A8' // TTS active word highlight
                  : isKeyTerm 
                    ? 'rgba(230, 159, 0, 0.2)' // Subtle highlight background for glossary terms
                    : 'transparent',
                borderBottom: isKeyTerm ? '2px dashed var(--color-orange)' : 'none',
                padding: '2px 4px',
                margin: '0 -2px',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 100ms ease',
                display: 'inline-block',
              }}
              title={isKeyTerm ? 'Tap to view definition' : undefined}
            >
              {isSyllableMapped ? renderSyllableText(token, chunk.syllable_map) : token}
            </span>
          );
        })}
      </p>
    );
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        padding: '24px',
        animation: 'slideUpFade 200ms ease-out',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Sentences display area */}
      <div style={{ flex: 1 }}>
        {sentences.map((sentence, idx) => renderSentence(sentence, idx))}
      </div>

      {/* End-of-chunk summary in a teal info box */}
      {chunk.core_facts && chunk.core_facts.length > 0 && (
        <div
          style={{
            borderLeft: '5px solid var(--color-teal)',
            backgroundColor: 'rgba(0, 158, 115, 0.08)',
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            marginTop: '16px',
            maxWidth: '65ch',
          }}
        >
          <h4 style={{ color: 'var(--color-teal)', margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 'bold' }}>
            In short:
          </h4>
          <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--student-text-color)' }}>
            {chunk.core_facts.map((fact, idx) => (
              <li key={idx} style={{ marginBottom: '6px', fontSize: '0.95rem' }}>{fact}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer controls for advancing chunks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', maxWidth: '65ch' }}>
        <button
          onClick={onPrev}
          style={{
            border: '2px solid var(--student-border-color)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            backgroundColor: 'var(--student-card-bg-color)',
            color: 'var(--student-text-color)',
            fontSize: '1rem',
            fontWeight: 'bold',
          }}
        >
          ← Previous
        </button>
        <button
          onClick={onNext}
          style={{
            backgroundColor: 'var(--color-blue)',
            color: '#FFFFFF',
            padding: '10px 24px',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            fontSize: '1.05rem',
            fontWeight: 'bold',
          }}
        >
          {isLast ? 'Complete Chapter ✓' : 'Next section →'}
        </button>
      </div>
    </div>
  );
}
