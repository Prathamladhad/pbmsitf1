import React, { useEffect, useState } from 'react';
import { tts } from '../../lib/tts';

interface TTSControlsProps {
  ttsActive: boolean;
  startTTS: () => void;
  pauseTTS: () => void;
  ttsSpeed: number;
  setTtsSpeed: (speed: number) => void;
  selectedVoiceName: string;
  setSelectedVoiceName: (voiceName: string) => void;
}

export default function TTSControls({
  ttsActive,
  startTTS,
  pauseTTS,
  ttsSpeed,
  setTtsSpeed,
  selectedVoiceName,
  setSelectedVoiceName,
}: TTSControlsProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Load available system voices
  useEffect(() => {
    const loadVoices = () => {
      const available = tts.getVoices();
      setVoices(available);
      
      // Select first English voice as default if none selected
      if (!selectedVoiceName && available.length > 0) {
        const defaultVoice = available.find(v => v.lang.startsWith('en')) || available[0];
        setSelectedVoiceName(defaultVoice.name);
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoiceName, setSelectedVoiceName]);

  const speeds = [0.5, 0.75, 1.0, 1.25, 1.5];

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'var(--student-card-bg-color)',
        borderTop: '3px solid var(--student-border-color)',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        zIndex: 100,
        boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.05)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      {/* Voice Selection */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 250px' }}>
        <label htmlFor="voice-select" style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--student-text-color)' }}>
          Voice:
        </label>
        <select
          id="voice-select"
          value={selectedVoiceName}
          onChange={(e) => setSelectedVoiceName(e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '2px solid var(--student-border-color)',
            backgroundColor: 'var(--student-bg-color)',
            color: 'var(--student-text-color)',
            cursor: 'pointer',
            fontSize: '0.9rem',
          }}
        >
          {voices.map((voice) => (
            <option key={voice.name} value={voice.name}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>
      </div>

      {/* Main Play/Pause Button */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {ttsActive ? (
          <button
            onClick={pauseTTS}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-orange)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
              border: 'none',
              fontSize: '1.2rem',
            }}
            aria-label="Pause speech"
          >
            ❚❚
          </button>
        ) : (
          <button
            onClick={startTTS}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
              border: 'none',
              fontSize: '1.2rem',
              paddingLeft: '4px', // Visual offset to center play triangle
            }}
            aria-label="Speak text"
          >
            ▶
          </button>
        )}
      </div>

      {/* Playback Speed Toggles */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--student-text-color)' }}>Speed:</span>
        <div style={{ display: 'flex', gap: '6px' }}>
          {speeds.map((speed) => {
            const isActive = ttsSpeed === speed;
            return (
              <button
                key={speed}
                onClick={() => setTtsSpeed(speed)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '2px solid var(--student-border-color)',
                  backgroundColor: isActive ? 'var(--color-blue)' : 'var(--student-bg-color)',
                  color: isActive ? '#FFFFFF' : 'var(--student-text-color)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  outline: isActive ? '3px solid var(--color-orange)' : 'none',
                }}
              >
                {speed}x
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
