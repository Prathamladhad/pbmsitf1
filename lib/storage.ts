import { StudentPrefs, ChapterData } from './types';

const PREFS_KEY = 'neuroadapt_student_prefs';
const PROGRESS_KEY_PREFIX = 'neuroadapt_progress_';
const CHAPTERS_KEY = 'neuroadapt_chapters';

export const DEFAULT_PREFS: StudentPrefs = {
  font: 'opendyslexic',
  fontSize: 20,
  lineHeight: 1.8,
  letterSpacing: 0.05,
  background: 'cream',
  showRuler: false,
  ttsSpeed: 1,
  ttsAutoPlay: false,
};

export const storage = {
  // Student preferences
  getPrefs(): StudentPrefs {
    if (typeof window === 'undefined') return DEFAULT_PREFS;
    try {
      const stored = localStorage.getItem(PREFS_KEY);
      if (stored) {
        return { ...DEFAULT_PREFS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Error reading preferences from storage', e);
    }
    return DEFAULT_PREFS;
  },

  setPrefs(prefs: Partial<StudentPrefs>) {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getPrefs();
      const updated = { ...current, ...prefs };
      localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Error writing preferences to storage', e);
    }
  },

  resetPrefs(): StudentPrefs {
    if (typeof window === 'undefined') return DEFAULT_PREFS;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(DEFAULT_PREFS));
    } catch (e) {
      console.error('Error resetting preferences in storage', e);
    }
    return DEFAULT_PREFS;
  },

  // Reading progress (chunks completed, active chunk)
  getProgress(chapterId: string): { completedChunks: number[]; currentChunkIndex: number } {
    const defaultProgress = { completedChunks: [], currentChunkIndex: 0 };
    if (typeof window === 'undefined') return defaultProgress;
    try {
      const stored = localStorage.getItem(`${PROGRESS_KEY_PREFIX}${chapterId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading reading progress', e);
    }
    return defaultProgress;
  },

  setProgress(chapterId: string, completedChunks: number[], currentChunkIndex: number) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        `${PROGRESS_KEY_PREFIX}${chapterId}`,
        JSON.stringify({ completedChunks, currentChunkIndex })
      );
    } catch (e) {
      console.error('Error saving reading progress', e);
    }
  },

  // Local Offline Chapters Database (to fallback when FastAPI backend is offline)
  getLocalChapters(): ChapterData[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(CHAPTERS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading local chapters list', e);
    }
    return [];
  },

  saveLocalChapter(chapter: ChapterData) {
    if (typeof window === 'undefined') return;
    try {
      const chapters = this.getLocalChapters();
      const index = chapters.findIndex((c) => c.chapter_id === chapter.chapter_id);
      if (index !== -1) {
        chapters[index] = chapter;
      } else {
        chapters.push(chapter);
      }
      localStorage.setItem(CHAPTERS_KEY, JSON.stringify(chapters));
    } catch (e) {
      console.error('Error saving local chapter', e);
    }
  },

  deleteLocalChapter(chapterId: string) {
    if (typeof window === 'undefined') return;
    try {
      const chapters = this.getLocalChapters().filter((c) => c.chapter_id !== chapterId);
      localStorage.setItem(CHAPTERS_KEY, JSON.stringify(chapters));
    } catch (e) {
      console.error('Error deleting local chapter', e);
    }
  },
};
