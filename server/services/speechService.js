import { getConfig } from '../config.js';
import { detectLanguageFromText } from './nluService.js';

export async function transcribeAudioWithWhisper({ buffer, mimetype, filename, languageHint }) {
  const { openAiKey, groqApiKey } = getConfig();
  if (!groqApiKey && !openAiKey) {
    return {
      connected: false,
      status: 'not_configured',
      message:
        'No Whisper API key configured. Add a free GROQ_API_KEY (from console.groq.com) or OPENAI_API_KEY in .env to enable Whisper speech recognition.',
    };
  }

  const useGroq = Boolean(groqApiKey);
  const apiUrl = useGroq
    ? 'https://api.groq.com/openai/v1/audio/transcriptions'
    : 'https://api.openai.com/v1/audio/transcriptions';
  const apiKey = useGroq ? groqApiKey : openAiKey;
  const model = useGroq ? 'whisper-large-v3-turbo' : 'whisper-1';

  const formData = new FormData();
  const safeName = filename || 'recording.webm';
  const blob = new Blob([buffer], { type: mimetype || 'audio/webm' });
  formData.append('file', blob, safeName);
  formData.append('model', model);
  formData.append(
    'prompt',
    'TravelMitra Indian transit assistant. Telugu: నేను విజయవాడ నుండి హైదరాబాద్ వెళ్ళాలి అనుకుంటున్నాను. Hindi: मुझे विजयवाड़ा से हैदराबाद जाना है. Tamil: நான் சென்னையிலிருந்து மதுரை செல்ல வேண்டும். English: I want to travel from Vijayawada to Hyderabad, Guntur, Tirupati, Secunderabad, Ameerpet.',
  );
  if (languageHint && /^[a-z]{2}$/.test(languageHint)) {
    formData.append('language', languageHint);
  }

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Whisper API error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const text = (data.text || '').trim();
  const detectedLanguage = detectLanguageFromText(text, languageHint || 'en');

  return {
    connected: true,
    status: 'ok',
    text,
    detectedLanguage,
    engine: model,
  };
}

export async function synthesizeSpeech({ text, language = 'en', speed = 1.0 }) {
  const { openAiKey } = getConfig();
  if (openAiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text.slice(0, 1000),
          voice: 'alloy',
          speed: Math.min(1.25, Math.max(0.75, Number(speed) || 1.0)),
        }),
      });
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        return {
          connected: true,
          mode: 'audio_stream',
          audioBuffer: Buffer.from(arrayBuffer),
          contentType: 'audio/mpeg',
          language,
        };
      }
    } catch {
      // Fall through to free multilingual TTS
    }
  }

  // Free multilingual TTS fallback for Indian languages (te, hi, ta, kn, ml, mr, bn, gu, pa, en)
  try {
    const cleanText = text.trim().slice(0, 200);
    const tl = ['te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'en'].includes(language) ? language : 'en';
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(cleanText)}`;
    const res = await fetch(ttsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });
    if (res.ok && res.headers.get('content-type')?.includes('audio')) {
      const arrayBuffer = await res.arrayBuffer();
      return {
        connected: true,
        mode: 'audio_stream',
        audioBuffer: Buffer.from(arrayBuffer),
        contentType: 'audio/mpeg',
        language: tl,
      };
    }
  } catch {
    // Offline fallback below
  }

  return {
    connected: false,
    mode: 'browser_tts_fallback',
    message: 'Backend TTS unavailable; use browser multilingual speech synthesis with explicit voice availability check.',
  };
}
