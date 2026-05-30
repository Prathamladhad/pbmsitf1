import { useState, useEffect, useCallback } from 'react';
import { ChapterData } from '../lib/types';
import { api } from '../lib/api';

const CACHE_PREFIX = 'neuroadapt_cache_chapter_';

export function useChapter(chapterId: string) {
  const [chapter, setChapter] = useState<ChapterData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChapter = useCallback(async (forceUpdate = false) => {
    if (!chapterId) return;
    setLoading(true);
    setError(null);

    // Try reading cache unless forceUpdate is set
    if (!forceUpdate) {
      try {
        const cached = sessionStorage.getItem(`${CACHE_PREFIX}${chapterId}`);
        if (cached) {
          setChapter(JSON.parse(cached));
          setLoading(false);
          return;
        }
      } catch (e) {
        console.warn('sessionStorage cache retrieval failed:', e);
      }
    }

    try {
      const data = await api.getChapter(chapterId);
      setChapter(data);
      
      // Save cache
      try {
        sessionStorage.setItem(`${CACHE_PREFIX}${chapterId}`, JSON.stringify(data));
      } catch (e) {
        console.warn('Failed to cache chapter in sessionStorage:', e);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading chapter data.');
      setChapter(null);
    } finally {
      setLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchChapter();
    }, 0);
    return () => clearTimeout(timer);
  }, [chapterId, fetchChapter]);

  const updateChapterLocally = useCallback((updated: ChapterData) => {
    setChapter(updated);
    try {
      sessionStorage.setItem(`${CACHE_PREFIX}${chapterId}`, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to cache updated chapter in sessionStorage:', e);
    }
  }, [chapterId]);

  return {
    chapter,
    loading,
    error,
    refetch: () => fetchChapter(true),
    updateChapterLocally
  };
}
