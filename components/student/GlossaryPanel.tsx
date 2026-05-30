import React, { useState } from 'react';

interface GlossaryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  glossary: Record<string, string>;
  phoneticMap: Record<string, string>;
  searchTerm?: string;
}

export default function GlossaryPanel({
  isOpen,
  onClose,
  glossary,
  phoneticMap,
  searchTerm = '',
}: GlossaryPanelProps) {
  const [filterQuery, setFilterQuery] = useState('');

  const handleClear = () => {
    setFilterQuery('');
  };

  // Merge the external search term (e.g. from tapping a word) with local filter state
  const activeQuery = (filterQuery || searchTerm).toLowerCase();

  const entries = Object.entries(glossary).filter(([term, definition]) => {
    return (
      term.toLowerCase().includes(activeQuery) ||
      definition.toLowerCase().includes(activeQuery)
    );
  });

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            zIndex: 499,
            animation: 'fadeIn 0.2s ease-out',
          }}
        />
      )}

      {/* Drawer */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '320px',
          maxWidth: '85vw',
          backgroundColor: 'var(--student-card-bg-color)',
          borderLeft: '3px solid var(--student-border-color)',
          zIndex: 500,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
          fontFamily: 'var(--student-font-family)',
          color: 'var(--student-text-color)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '2px solid var(--student-border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--student-text-color)' }}>
            Word Book (Glossary)
          </h2>
          <button
            onClick={onClose}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--student-border-color)',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              backgroundColor: 'var(--student-bg-color)',
              color: 'var(--student-text-color)',
            }}
            aria-label="Close glossary panel"
          >
            Close
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--student-border-color)' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search words..."
              value={filterQuery || searchTerm}
              onChange={(e) => setFilterQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '2px solid var(--student-border-color)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--student-bg-color)',
                color: 'var(--student-text-color)',
                fontSize: '0.95rem',
              }}
            />
            {(filterQuery || searchTerm) && (
              <button
                onClick={handleClear}
                style={{
                  position: 'absolute',
                  right: '10px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  color: 'var(--text-secondary)',
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* List of Entries */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {entries.length === 0 ? (
            <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', textAlign: 'center' }}>
              No glossary terms match your search.
            </p>
          ) : (
            entries.map(([term, definition]) => {
              const phonetic = phoneticMap[term.toLowerCase()];
              return (
                <div
                  key={term}
                  style={{
                    marginBottom: '20px',
                    paddingBottom: '16px',
                    borderBottom: '2px dotted var(--student-border-color)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'OpenDyslexic', sans-serif",
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      color: 'var(--color-blue)',
                      marginBottom: '4px',
                      textTransform: 'capitalize',
                    }}
                  >
                    {term}
                  </div>
                  {phonetic && (
                    <div
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--color-orange)',
                        fontStyle: 'italic',
                        marginBottom: '8px',
                      }}
                    >
                      Sounds like: /{phonetic}/
                    </div>
                  )}
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>
                    {definition}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
