export interface WordRange {
  word: string;
  start: number;
  end: number;
}

export function getWordRanges(text: string): WordRange[] {
  const ranges: WordRange[] = [];
  const regex = /\s+/g;
  let match;
  let lastIndex = 0;

  // We split by whitespace, tracking word boundaries
  // Regular expression to match words and ignore whitespace
  const wordRegex = /[a-zA-Z0-9·\-]+/g;
  
  while ((match = wordRegex.exec(text)) !== null) {
    ranges.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return ranges;
}

export class TTSWrapper {
  private synth: SpeechSynthesis | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis;
    }
  }

  getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  speak({
    text,
    speed,
    voiceName,
    onWordBoundary,
    onEnd,
    onError,
  }: {
    text: string;
    speed: number;
    voiceName?: string;
    onWordBoundary: (wordIndex: number) => void;
    onEnd: () => void;
    onError: (err: any) => void;
  }) {
    this.cancel();

    if (!this.synth) {
      onError(new Error('Speech synthesis not supported.'));
      return;
    }

    // Process text to find word ranges
    const wordRanges = getWordRanges(text);

    this.utterance = new SpeechSynthesisUtterance(text);
    this.utterance.rate = speed;

    if (voiceName) {
      const voices = this.getVoices();
      const selectedVoice = voices.find(v => v.name === voiceName);
      if (selectedVoice) {
        this.utterance.voice = selectedVoice;
      }
    }

    this.utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIndex = event.charIndex;
        // Find which word range corresponds to the character index
        const index = wordRanges.findIndex(
          (range) => charIndex >= range.start && charIndex <= range.end
        );
        if (index !== -1) {
          onWordBoundary(index);
        }
      }
    };

    this.utterance.onend = () => {
      onEnd();
    };

    this.utterance.onerror = (event) => {
      // Ignore boundary/abort triggers when user pauses or cancels
      if (event.error !== 'interrupted') {
        onError(event);
      }
    };

    this.synth.speak(this.utterance);
  }

  pause() {
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
    }
  }

  resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  cancel() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }

  isPaused(): boolean {
    return this.synth ? this.synth.paused : false;
  }
}

export const tts = new TTSWrapper();
