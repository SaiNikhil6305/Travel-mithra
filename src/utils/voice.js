import { getLangMeta } from '../data/languages.js';

export function checkBrowserTtsAvailability(langCode) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { available: false, reason: 'Speech synthesis is not supported in this browser.' };
  }
  const meta = getLangMeta(langCode);
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) {
    // Some browsers populate voices asynchronously; still mark unknown rather than claiming unavailable before load
    return { available: true, voice: null, pendingVoices: true };
  }
  const exact = voices.find((v) => v.lang.toLowerCase() === meta.bcp47.toLowerCase());
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
  const matched = exact || prefix || null;

  if (!matched && langCode !== 'en') {
    return {
      available: false,
      reason: `No ${meta.en} (${meta.bcp47}) voice pack is installed on this browser/device.`,
    };
  }
  return { available: true, voice: matched, pendingVoices: false };
}

let activeAudio = null;

export async function speakText({ text, language = 'en', speed = 1.0, ttsConfigured = false }) {
  if (!text) return { ok: false, reason: 'Empty text' };

  stopSpeaking();
  const check = checkBrowserTtsAvailability(language);

  // Use backend TTS if OpenAI TTS is configured OR if browser lacks a voice pack for this language (e.g. te-IN on Windows)
  if (ttsConfigured || !check.available) {
    try {
      const res = await fetch('/api/speech/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language, speed }),
      });
      if (res.ok && res.headers.get('content-type')?.includes('audio/')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.playbackRate = Math.min(1.25, Math.max(0.75, speed));
        activeAudio = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (activeAudio === audio) activeAudio = null;
        };
        await audio.play();
        return { ok: true, engine: 'backend-tts' };
      }
    } catch {
      // Fall through to browser TTS check
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      ok: false,
      fallbackNotice: `Voice playback is unavailable on this browser. Showing ${getLangMeta(language).en} text on screen.`,
    };
  }

  if (!check.available) {
    // Requirement 3: Do NOT silently speak in the wrong language!
    return {
      ok: false,
      fallbackNotice: `${check.reason} Please read the ${getLangMeta(language).en} text on screen, or configure backend TTS in Settings.`,
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const meta = getLangMeta(language);
    utterance.lang = meta.bcp47;
    if (check.voice) utterance.voice = check.voice;
    utterance.rate = Math.min(1.25, Math.max(0.75, speed));
    window.speechSynthesis.speak(utterance);
    return { ok: true, engine: 'browser-tts' };
  } catch {
    return {
      ok: false,
      fallbackNotice: 'Unable to start voice playback on this device.',
    };
  }
}

export function stopSpeaking() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
