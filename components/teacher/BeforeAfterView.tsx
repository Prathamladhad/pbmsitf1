import React, { useState, useEffect } from 'react';
import { ChunkObject } from '../../lib/types';

interface BeforeAfterViewProps {
  chunks: ChunkObject[];
  onSaveChunk: (chunkId: string, updatedText: string) => void;
}

export default function BeforeAfterView({ chunks, onSaveChunk }: BeforeAfterViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');

  const currentChunk = chunks[activeIndex];

  // Reset edit state when moving between chunks
  useEffect(() => {
    if (currentChunk) {
      const timer = setTimeout(() => {
        setEditText(currentChunk.simplified_text);
        setIsEditing(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [activeIndex, currentChunk]);

  if (!currentChunk) {
    return <p style={{ fontStyle: 'italic', textAlign: 'center' }}>No chunks available to review.</p>;
  }

  const handleSave = () => {
    onSaveChunk(currentChunk.chunk_id, editText);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(currentChunk.simplified_text);
    setIsEditing(false);
  };

  // Helper to render syllable splits in review panel
  const renderSyllables = (text: string, syllableMap: Record<string, string>) => {
    const words = text.split(/(\b[a-zA-Z0-9·\-]+\b)/g);
    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
      const syllable = syllableMap[clean];
      if (syllable) {
        return (
          <span key={idx} style={{ color: 'var(--color-blue)', fontWeight: 'bold' }}>
            {syllable.split('·').map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ opacity: 0.4, margin: '0 1px' }}>·</span>}
                {part}
              </React.Fragment>
            ))}
          </span>
        );
      }
      return <span key={idx}>{word}</span>;
    });
  };

  // Diff highlighting: underline words in original text that were modified or removed
  const renderOriginalWithDiffs = (original: string, simplified: string) => {
    const cleanSimplifiedWords = simplified.toLowerCase().split(/[^a-z0-9]+/);
    const originalTokens = original.split(/(\b[a-zA-Z0-9]+\b)/g);

    return originalTokens.map((token, idx) => {
      const isWord = /\b[a-zA-Z0-9]+\b/.test(token);
      if (!isWord) return <span key={idx}>{token}</span>;

      const clean = token.toLowerCase();
      const isChanged = !cleanSimplifiedWords.includes(clean);

      return (
        <span
          key={idx}
          style={{
            borderBottom: isChanged ? '2px solid var(--color-vermillion)' : 'none',
            backgroundColor: isChanged ? 'rgba(213, 94, 0, 0.08)' : 'transparent',
            padding: isChanged ? '1px 0' : '0',
          }}
          title={isChanged ? 'Changed or removed in simplified version' : undefined}
        >
          {token}
        </span>
      );
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* Side-by-side layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}
      >
        {/* Left Column: Original NCERT */}
        <div
          style={{
            backgroundColor: 'rgba(213, 94, 0, 0.04)',
            border: '2px solid var(--border-color)',
            borderLeft: '5px solid var(--color-vermillion)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            minHeight: '200px',
          }}
        >
          <h4 style={{ color: 'var(--color-vermillion)', borderBottom: '2px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>
            Original NCERT Prose
          </h4>
          <p style={{ lineHeight: '1.7', fontSize: '1rem', color: 'var(--text-primary)' }}>
            {renderOriginalWithDiffs(currentChunk.original_text, currentChunk.simplified_text)}
          </p>
        </div>

        {/* Right Column: NeuroAdapt output */}
        <div
          style={{
            backgroundColor: 'rgba(0, 158, 115, 0.04)',
            border: '2px solid var(--border-color)',
            borderLeft: '5px solid var(--color-teal)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            minHeight: '200px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>
            <h4 style={{ color: 'var(--color-teal)', margin: 0 }}>
              NeuroAdapt Output
            </h4>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  fontSize: '0.85rem',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--color-teal)',
                  color: 'var(--color-teal)',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ✏️ Edit Text
              </button>
            )}
          </div>

          <div style={{ flex: 1 }}>
            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>
                <textarea
                  rows={6}
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '2px solid var(--color-orange)',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    resize: 'vertical',
                  }}
                />
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={handleCancel}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--border-color)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    style={{
                      backgroundColor: 'var(--color-teal)',
                      color: '#FFFFFF',
                      padding: '6px 16px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                    }}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ lineHeight: '1.7', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '16px' }}>
                  {renderSyllables(currentChunk.simplified_text, currentChunk.syllable_map)}
                </p>

                {/* Facts and highlights preview */}
                {currentChunk.key_terms.length > 0 && (
                  <div style={{ fontSize: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold' }}>Keywords:</span>
                    {currentChunk.key_terms.map((term) => (
                      <span key={term} style={{ backgroundColor: '#FFF2A8', padding: '2px 6px', borderRadius: '4px', border: '1px solid #DCD7BA' }}>
                        {term}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chunk navigation dots */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Reviewing section {activeIndex + 1} of {chunks.length}
        </span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              opacity: activeIndex === 0 ? 0.5 : 1,
              fontWeight: 'bold',
            }}
          >
            ◀
          </button>
          {chunks.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: activeIndex === idx ? 'var(--color-blue)' : 'var(--border-color)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
              title={`Go to chunk ${idx + 1}`}
            />
          ))}
          <button
            onClick={() => setActiveIndex(Math.min(chunks.length - 1, activeIndex + 1))}
            disabled={activeIndex === chunks.length - 1}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              opacity: activeIndex === chunks.length - 1 ? 0.5 : 1,
              fontWeight: 'bold',
            }}
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
