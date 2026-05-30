import { useState, useEffect, useCallback } from 'react';
import { storage } from '../lib/storage';
import { tts } from '../lib/tts';

export function useReading(chapterId: string, chunks: { simplified_text: string }[], ttsSpeed: number) {
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const [completedChunks, setCompletedChunks] = useState<number[]>([]);
  const [ttsActive, setTtsActive] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');

  // Load progress from localStorage on mount
  useEffect(() => {
    if (!chapterId) return;
    const progress = storage.getProgress(chapterId);
    setTimeout(() => {
      setCompletedChunks(progress.completedChunks || []);
      setCurrentChunkIndex(progress.currentChunkIndex || 0);
    }, 0);
  }, [chapterId]);

  // Save progress when completedChunks or currentChunkIndex changes
  const saveProgress = useCallback((completed: number[], index: number) => {
    if (!chapterId) return;
    storage.setProgress(chapterId, completed, index);
  }, [chapterId]);

  // Actions
  const nextChunk = useCallback(() => {
    if (currentChunkIndex < chunks.length - 1) {
      const nextIndex = currentChunkIndex + 1;
      setCurrentChunkIndex(nextIndex);
      saveProgress(completedChunks, nextIndex);
      // Cancel speech on chunk navigation
      tts.cancel();
      setTtsActive(false);
      setActiveWordIndex(-1);
    }
  }, [currentChunkIndex, chunks.length, completedChunks, saveProgress]);

  const prevChunk = useCallback(() => {
    if (currentChunkIndex > 0) {
      const prevIndex = currentChunkIndex - 1;
      setCurrentChunkIndex(prevIndex);
      saveProgress(completedChunks, prevIndex);
      // Cancel speech on chunk navigation
      tts.cancel();
      setTtsActive(false);
      setActiveWordIndex(-1);
    }
  }, [currentChunkIndex, completedChunks, saveProgress]);

  const markComplete = useCallback((chunkIndex: number) => {
    setCompletedChunks((prev) => {
      if (prev.includes(chunkIndex)) return prev;
      const next = [...prev, chunkIndex];
      saveProgress(next, currentChunkIndex);
      return next;
    });
  }, [currentChunkIndex, saveProgress]);

  const startTTS = useCallback((voiceName?: string) => {
    const activeVoice = voiceName || selectedVoiceName;
    if (chunks.length === 0 || currentChunkIndex >= chunks.length) return;
    
    setTtsActive(true);
    setActiveWordIndex(-1);

    tts.speak({
      text: chunks[currentChunkIndex].simplified_text,
      speed: ttsSpeed,
      voiceName: activeVoice,
      onWordBoundary: (wordIndex) => {
        setActiveWordIndex(wordIndex);
      },
      onEnd: () => {
        setTtsActive(false);
        setActiveWordIndex(-1);
        markComplete(currentChunkIndex);
        
        // Auto play next chunk if enabled (handled in parent or trigger)
      },
      onError: (err) => {
        console.error('Speech synthesis error:', err);
        setTtsActive(false);
        setActiveWordIndex(-1);
      },
    });
  }, [chunks, currentChunkIndex, ttsSpeed, selectedVoiceName, markComplete]);

  const pauseTTS = useCallback(() => {
    tts.cancel();
    setTtsActive(false);
    setActiveWordIndex(-1);
  }, []);

  // Sync speech settings if speed changes mid-speech
  useEffect(() => {
    if (ttsActive) {
      // Re-trigger speak to apply new speed
      const timer = setTimeout(() => {
        startTTS();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [ttsSpeed, ttsActive, startTTS]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      tts.cancel();
    };
  }, []);

  return {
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
    setCurrentChunkIndex: (index: number) => {
      setCurrentChunkIndex(index);
      saveProgress(completedChunks, index);
    }
  };
}
