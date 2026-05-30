'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

// Components & Hooks
import AccessibilityBar from '@/components/student/AccessibilityBar';
import ReadingRuler from '@/components/student/ReadingRuler';
import ChunkReveal from '@/components/student/ChunkReveal';
import TTSControls from '@/components/student/TTSControls';
import GlossaryPanel from '@/components/student/GlossaryPanel';
import WordTooltip from '@/components/student/WordTooltip';
import ProgressRing from '@/components/shared/ProgressRing';
import Toast from '@/components/shared/Toast';

import { useAccessibility } from '@/hooks/useAccessibility';
import { useChapter } from '@/hooks/useChapter';
import { useReading } from '@/hooks/useReading';

interface StudentPageProps {
  params: Promise<{ chapterId: string }>;
}

export default function StudentReaderPage({ params }: StudentPageProps) {
  const { chapterId } = React.use(params);

  // Custom accessibility settings hook
  const { prefs, updatePref, resetPrefs, mounted: isAccessibilityMounted } = useAccessibility();

  // Load chapter details
  const { chapter, loading, error } = useChapter(chapterId);

  // States
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Word tooltip states
  const [tooltipWord, setTooltipWord] = useState<string | null>(null);
  const [tooltipDef, setTooltipDef] = useState<string | null>(null);
  const [tooltipPhonetic, setTooltipPhonetic] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Chapter chunks list
  const chunks = chapter?.chunks || [];

  // Manage reading traversal and speech triggers
  const {
    currentChunkIndex,
    completedChunks,
    ttsActive,
    activeWordIndex,
    selectedVoiceName,
    setSelectedVoiceName,
    nextChunk,
    prevChunk,
    markComplete,
    startTTS,
    pauseTTS,
    setCurrentChunkIndex,
  } = useReading(chapterId, chunks, prefs.ttsSpeed);

  const activeChunk = chunks[currentChunkIndex];

  // Auto-play TTS on chunk transitions if enabled
  useEffect(() => {
    if (prefs.ttsAutoPlay && currentChunkIndex > 0 && chunks.length > 0) {
      // Trigger speaking the new chunk automatically
      startTTS();
    }
  }, [currentChunkIndex, prefs.ttsAutoPlay, chunks.length, startTTS]);

  // Handle clicking a word (opens tooltip if it is a glossary term)
  const handleWordClick = (word: string) => {
    if (!activeChunk) return;
    
    const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isGlossaryTerm = activeChunk.key_terms.map(k => k.toLowerCase()).includes(cleanWord);

    if (isGlossaryTerm) {
      const definition = activeChunk.glossary[cleanWord] || null;
      const phonetic = activeChunk.phonetic_map[cleanWord] || null;
      
      setTooltipWord(word);
      setTooltipDef(definition);
      setTooltipPhonetic(phonetic);
      setSearchTerm(cleanWord); // Prepare word search term for slide-in panel
    } else {
      // Let standard browser click pass, or show informative toast
      setToastMessage(`"${word}" is a standard word. Tap dashed underline words for glossary help.`);
    }
  };

  const handleNextSection = () => {
    if (currentChunkIndex === chunks.length - 1) {
      // Mark final chunk complete
      markComplete(currentChunkIndex);
      setToastMessage('Congratulations! You completed the entire chapter! 🎉');
    } else {
      markComplete(currentChunkIndex);
      nextChunk();
    }
  };

  const handlePrevSection = () => {
    prevChunk();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '16px', backgroundColor: '#FEF9F0', color: '#2C2416', fontFamily: "'OpenDyslexic', sans-serif" }}>
        <div style={{ fontSize: '2rem' }}>📖</div>
        <h2>Preparing Dyslexia-Optimized Text...</h2>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', backgroundColor: '#FEF9F0', color: '#2C2416', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: "'OpenDyslexic', sans-serif" }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚠️</div>
        <h2>Could Not Open Chapter</h2>
        <p style={{ margin: '12px 0 24px 0', maxWidth: '400px' }}>
          {error || 'Make sure the 6-character chapter code you entered is correct.'}
        </p>
        <Link href="/" style={{ textDecoration: 'none', backgroundColor: 'var(--color-blue)', color: '#FFFFFF', padding: '14px 28px', borderRadius: 'var(--radius-md)', fontWeight: 'bold' }}>
          Back to Code Input
        </Link>
      </div>
    );
  }

  const completionPercentage = chunks.length > 0 ? Math.round((completedChunks.length / chunks.length) * 100) : 0;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--student-bg-color, #FEF9F0)',
        color: 'var(--student-text-color, #2C2416)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--student-font-family, OpenDyslexic, sans-serif)',
        paddingBottom: '120px', // Spacing for bottom floating bar
        transition: 'background-color 0.2s ease, color 0.2s ease',
      }}
    >
      {/* Dynamic Reading Ruler Overlay */}
      <ReadingRuler visible={prefs.showRuler} />

      {/* Accessible Setting Banner at Top */}
      <AccessibilityBar prefs={prefs} updatePref={updatePref} resetPrefs={resetPrefs} />

      {/* Main Chapter Header */}
      <header
        style={{
          padding: '24px 24px 12px 24px',
          maxWidth: '65ch',
          margin: '0 auto',
          width: '100%',
          boxSizing: 'border-box',
          borderBottom: '2px dashed var(--student-border-color)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span
              style={{
                backgroundColor: 'var(--student-card-bg-color)',
                border: '1.5px solid var(--student-text-color)',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
              }}
            >
              Class {chapter.class_level} — {chapter.subject}
            </span>
            <h1
              style={{
                fontSize: '1.75rem',
                marginTop: '8px',
                marginBottom: '4px',
                color: 'var(--student-text-color)',
                textTransform: 'none', // Dyslexia-friendly: Sentence case/never uppercase
              }}
            >
              {chapter.title}
            </h1>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Source: {chapter.board} Textbook Chapter
            </span>
          </div>

          {/* Progress Ring and Text */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'block' }}>Progress</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {completedChunks.length} of {chunks.length} sections
              </span>
            </div>
            <ProgressRing progress={completionPercentage} size={40} strokeWidth={4} />
          </div>
        </div>
      </header>

      {/* Main Reading Canvas */}
      <main style={{ flex: 1, display: 'flex', justifyContent: 'center', width: '100%' }}>
        <div style={{ maxWidth: '65ch', width: '100%', boxSizing: 'border-box' }}>
          
          {/* Sentence by Sentence Chunk Revealer */}
          {activeChunk && (
            <ChunkReveal
              chunk={activeChunk}
              isLast={currentChunkIndex === chunks.length - 1}
              onNext={handleNextSection}
              onPrev={handlePrevSection}
              onWordClick={handleWordClick}
              activeWordIndex={activeWordIndex}
            />
          )}

          {/* Floating book dictionary trigger */}
          <button
            onClick={() => setIsGlossaryOpen(true)}
            style={{
              position: 'fixed',
              right: '24px',
              bottom: '100px',
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '50%',
              width: '56px',
              height: '56px',
              fontSize: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 90,
              transition: 'transform 0.1s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            title="Open word book dictionary"
            aria-label="Open glossary word book"
          >
            📖
          </button>
        </div>
      </main>

      {/* Synced Audio Speech Synthesis Bottom tray */}
      <TTSControls
        ttsActive={ttsActive}
        startTTS={startTTS}
        pauseTTS={pauseTTS}
        ttsSpeed={prefs.ttsSpeed}
        setTtsSpeed={(val) => updatePref('ttsSpeed', val)}
        selectedVoiceName={selectedVoiceName}
        setSelectedVoiceName={setSelectedVoiceName}
      />

      {/* Slide-out Glossary Panel */}
      {chapter && (
        <GlossaryPanel
          isOpen={isGlossaryOpen}
          onClose={() => {
            setIsGlossaryOpen(false);
            setSearchTerm(''); // reset search keyword on close
          }}
          glossary={chunks.reduce((acc, chunk) => ({ ...acc, ...chunk.glossary }), {})}
          phoneticMap={chunks.reduce((acc, chunk) => ({ ...acc, ...chunk.phonetic_map }), {})}
          searchTerm={searchTerm}
        />
      )}

      {/* Keyword Definition Tooltip Popover */}
      {tooltipWord && (
        <WordTooltip
          word={tooltipWord}
          definition={tooltipDef}
          phonetic={tooltipPhonetic}
          onClose={() => {
            setTooltipWord(null);
            setTooltipDef(null);
            setTooltipPhonetic(null);
          }}
          onOpenGlossary={() => {
            setIsGlossaryOpen(true);
          }}
        />
      )}

      {/* Feedback Toast Alerts */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="info"
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
