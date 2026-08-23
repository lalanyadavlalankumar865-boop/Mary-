// Speech synthesis and recognition utilities for Mary

let voicesCache: SpeechSynthesisVoice[] = [];

// Pre-populate and listen for voices
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      voicesCache = window.speechSynthesis.getVoices();
    } catch (e) {
      console.warn('Error loading voices', e);
    }
  };

  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

export function speakText(text: string, language: string = 'hinglish', onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    // Clean markdown syntax & emojis for clear speech
    const cleanText = text
      .replace(/[*_#`~>]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/₹/g, 'Rupees ')
      .replace(/([^\u0000-\u007F]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F]|\uD83D[\uDE80-\uDEFF])/g, '')
      .trim();

    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    // Limit length for smooth speech synthesis
    const trimmedSpeech = cleanText.length > 300 ? cleanText.substring(0, 300) + '...' : cleanText;
    const utterance = new SpeechSynthesisUtterance(trimmedSpeech);

    const voices = voicesCache.length > 0 ? voicesCache : window.speechSynthesis.getVoices();
    
    // Find best voice match (Hindi or Indian English or natural female voice)
    const hindiVoice = voices.find(v => v.lang.toLowerCase().includes('hi') || v.lang.toLowerCase().includes('hi-in'));
    const indianEnglishVoice = voices.find(v => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india'));
    const femaleVoice = voices.find(v => 
      (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('google')) && 
      v.lang.toLowerCase().startsWith('en')
    );
    const fallbackVoice = voices.find(v => v.lang.toLowerCase().startsWith('en')) || voices[0];

    if (language === 'hindi' && hindiVoice) {
      utterance.voice = hindiVoice;
      utterance.lang = 'hi-IN';
    } else if (language === 'hinglish') {
      utterance.voice = hindiVoice || indianEnglishVoice || femaleVoice || fallbackVoice;
      utterance.lang = hindiVoice ? 'hi-IN' : 'en-IN';
    } else {
      utterance.voice = indianEnglishVoice || femaleVoice || fallbackVoice;
      utterance.lang = 'en-IN';
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Failed to speak text:', err);
    if (onEnd) onEnd();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.warn(e);
    }
  }
}

export interface SpeechRecognitionResult {
  recognition: any;
  start: () => Promise<boolean>;
  stop: () => void;
}

export function createSpeechRecognizer(
  language: string,
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (error: string) => void,
  onEnd: () => void
) {
  if (typeof window === 'undefined') return null;

  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return null;
  }

  try {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Set correct language code
    if (language === 'hindi') {
      recognition.lang = 'hi-IN';
    } else if (language === 'english') {
      recognition.lang = 'en-IN';
    } else {
      recognition.lang = 'hi-IN'; // Works best for Hinglish in Webkit Speech
    }

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const activeTranscript = (finalTranscript || interimTranscript).trim();
      if (activeTranscript) {
        onResult(activeTranscript, !!finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('SpeechRecognition error event:', event.error);
      onError(event.error || 'Speech error');
    };

    recognition.onend = () => {
      onEnd();
    };

    return recognition;
  } catch (err) {
    console.error('Failed to create SpeechRecognition:', err);
    return null;
  }
}

