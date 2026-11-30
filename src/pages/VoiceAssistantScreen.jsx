import React, { useEffect, useRef, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, t } from '../data/languages.js';

export default function VoiceAssistantScreen() {
  const { journey, navigate, speak, apiStatus, analyzeUtterance, setErrorInfo } = useTravel();
  const lang = journey.language;
  const langMeta = getLangMeta(lang);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [statusMsg, setStatusMsg] = useState(t(lang, 'tapToSpeak'));
  const [processing, setProcessing] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [micListenLang, setMicListenLang] = useState('auto');
  const [silencePrompt, setSilencePrompt] = useState(false);

  const LISTEN_MODES = [
    { code: 'auto', label: 'Auto-Detect (EN + Indian)', bcp47: 'en-IN' },
    { code: 'te', label: 'తెలుగు', bcp47: 'te-IN' },
    { code: 'hi', label: 'हिन्दी', bcp47: 'hi-IN' },
    { code: 'ta', label: 'தமிழ்', bcp47: 'ta-IN' },
    { code: 'kn', label: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  ];

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const audioCtxRef = useRef(null);
  const vadTimerRef = useRef(null);
  const liveTimerRef = useRef(null);
  const isLiveBusyRef = useRef(false);
  const hasSpokenRef = useRef(false);
  const lastSpokeAtRef = useRef(0);
  const lastSentChunkCountRef = useRef(0);

  function cleanupAudioMonitors() {
    if (vadTimerRef.current) {
      clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    if (liveTimerRef.current) {
      clearInterval(liveTimerRef.current);
      liveTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      cleanupAudioMonitors();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  async function startWhisperRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatusMsg('Audio recording not supported in this browser. Switching to browser speech or manual input.');
      startBrowserSpeech();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        cleanupAudioMonitors();
        setSilencePrompt(false);
        stream.getTracks().forEach((tr) => tr.stop());
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        setListening(false);
        if (blob.size < 100) {
          setStatusMsg('No audio was captured. Please hold/speak for 1–2 seconds before tapping Stop.');
          return;
        }
        setProcessing(true);
        setStatusMsg('Finalizing speech recognition...');
        try {
          const form = new FormData();
          form.append('audio', blob, 'speech.webm');
          if (micListenLang !== 'auto') {
            form.append('language', micListenLang);
          }
          const res = await fetch('/api/speech/transcribe', {
            method: 'POST',
            body: form,
          });
          const data = await res.json();
          setProcessing(false);
          if (res.ok && data.connected && data.text) {
            setTranscript(data.text);
            setStatusMsg(`Recognized (${data.detectedLanguage?.toUpperCase() || 'AUTO'}): "${data.text}"`);
            await analyzeUtterance(data.text);
          } else {
            setStatusMsg(data.error || data.message || 'Could not transcribe speech. Please try again or type below.');
            setShowManualInput(true);
          }
        } catch {
          setProcessing(false);
          setStatusMsg('Could not reach transcription server. Please try again or type below.');
          setShowManualInput(true);
        }
      };

      // 1-second timeslices allow live progressive Whisper transcription from complete WebM blobs
      recorder.start(1000);
      setTranscript('');
      setSilencePrompt(false);
      hasSpokenRef.current = false;
      lastSpokeAtRef.current = Date.now();
      lastSentChunkCountRef.current = 0;
      setListening(true);
      setStatusMsg('Start speaking now...');

      // Web Audio API Voice Activity & Silence Detection
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          vadTimerRef.current = setInterval(() => {
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i += 1) {
              const v = (dataArray[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            if (rms > 0.025) {
              hasSpokenRef.current = true;
              lastSpokeAtRef.current = Date.now();
              setSilencePrompt(false);
            } else if (hasSpokenRef.current && Date.now() - lastSpokeAtRef.current > 2500) {
              setSilencePrompt(true);
            }
          }, 250);
        }
      } catch {
        // Ignore if AudioContext is unavailable
      }

      // Live Whisper progressive updates every 2.5 seconds while speaking
      liveTimerRef.current = setInterval(async () => {
        if (isLiveBusyRef.current || !hasSpokenRef.current) return;
        if (chunksRef.current.length <= lastSentChunkCountRef.current) return;
        isLiveBusyRef.current = true;
        lastSentChunkCountRef.current = chunksRef.current.length;
        try {
          const mime = recorder.mimeType || 'audio/webm';
          const liveBlob = new Blob(chunksRef.current, { type: mime });
          if (liveBlob.size < 400) return;
          const form = new FormData();
          form.append('audio', liveBlob, 'live.webm');
          if (micListenLang !== 'auto') {
            form.append('language', micListenLang);
          }
          const res = await fetch('/api/speech/transcribe', {
            method: 'POST',
            body: form,
          });
          if (res.ok) {
            const data = await res.json();
            if (data.connected && data.text) {
              setTranscript(data.text);
            }
          }
        } catch {
          // Ignore transient live errors; final onstop will retry
        } finally {
          isLiveBusyRef.current = false;
        }
      }, 2500);

      // Optional live interim preview via browser SpeechRecognition if available (silently ignored on error)
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          recognitionRef.current = rec;
          const activeMode = LISTEN_MODES.find((m) => m.code === micListenLang);
          rec.lang = micListenLang === 'auto' ? (lang === 'en' ? 'en-IN' : langMeta.bcp47) : (activeMode?.bcp47 || langMeta.bcp47);
          rec.interimResults = true;
          rec.continuous = true;
          rec.onresult = (e) => {
            const live = Array.from(e.results)
              .map((r) => r[0].transcript)
              .join(' ')
              .trim();
            if (live) setTranscript(live);
          };
          rec.onerror = () => {
            // Silently ignore; Whisper MediaRecorder handles final transcription
          };
          rec.start();
        } catch {
          // ignore
        }
      }
    } catch {
      setListening(false);
      setStatusMsg('Microphone permission denied. Please type your journey or tap a sample phrase below.');
      setShowManualInput(true);
    }
  }

  function startBrowserSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setStatusMsg(
        apiStatus.whisperConfigured
          ? 'Browser speech unavailable.'
          : 'Whisper API key is not configured and browser SpeechRecognition is unavailable. Please type your request or try a sample phrase below.',
      );
      setShowManualInput(true);
      return;
    }

    try {
      const rec = new SpeechRec();
      recognitionRef.current = rec;
      const activeMode = LISTEN_MODES.find((m) => m.code === micListenLang);
      rec.lang = micListenLang === 'auto' ? (lang === 'en' ? 'en-IN' : langMeta.bcp47) : (activeMode?.bcp47 || langMeta.bcp47);
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setTranscript('');
        setListening(true);
        setStatusMsg('Start speaking now...');
      };
      rec.onresult = (e) => {
        const current = Array.from(e.results)
          .map((r) => r[0].transcript)
          .join(' ');
        setTranscript(current);
      };
      rec.onerror = (e) => {
        setListening(false);
        if (e.error === 'no-speech' || e.error === 'audio-capture') {
          setErrorInfo({
            code: 'UNCLEAR_SPEECH',
            recognizedText: transcript,
            message: t(lang, 'unclearSpeechMsg'),
            retryScreen: 'voice',
          });
          navigate('error-recovery');
        } else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setStatusMsg('Microphone permission was blocked. Allow mic access in your browser site settings, or type below.');
          setShowManualInput(true);
        } else if (e.error === 'network') {
          setStatusMsg('Browser speech recognition needs internet access (or add OPENAI_API_KEY in .env for Whisper).');
          setShowManualInput(true);
        } else {
          setStatusMsg(`Microphone unavailable (${e.error || 'unsupported'}). Please type your journey below.`);
          setShowManualInput(true);
        }
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } catch {
      setListening(false);
      setShowManualInput(true);
    }
  }

  function handleMicTap() {
    if (listening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setListening(false);
      return;
    }

    if (apiStatus.whisperConfigured) {
      startWhisperRecording();
    } else {
      startBrowserSpeech();
    }
  }

  async function handleContinue() {
    const textToAnalyze = transcript.trim() || langMeta.sampleRomanized;
    setProcessing(true);
    await analyzeUtterance(textToAnalyze);
    setProcessing(false);
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Voice Assistant"
        onBack={() => navigate('home')}
        speakText={t(lang, 'voiceAskWhere')}
      />

      <main className="flex-1 flex flex-col items-center justify-between gap-gutter-md py-gutter-xs text-center">
        {/* Whisper Connection Transparency Banner */}
        <div className="w-full rounded-md px-gutter-sm py-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant flex items-center justify-between text-label-sm">
          <span className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {apiStatus.whisperConfigured
              ? 'Whisper STT: Connected (Backend)'
              : 'Whisper API: Not Configured (Browser Speech / Typing Active)'}
          </span>
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="font-label text-light-primary dark:text-dark-primary underline"
          >
            Configure
          </button>
        </div>

        {/* Friendly AI Assistant Prompt */}
        <div className="flex flex-col items-center gap-gutter-sm">
          <div className="w-[68px] h-[68px] rounded-full bg-light-surface-container flex items-center justify-center border-2 border-light-primary">
            <span className="material-symbols-outlined text-[34px] text-light-primary" aria-hidden="true">
              support_agent
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {t(lang, 'voiceAskWhere')}
          </h1>
        </div>

        {/* Large Central Microphone Button */}
        <div className="flex flex-col items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleMicTap}
            aria-label={listening ? 'Stop listening' : 'Tap to speak'}
            className={`w-[120px] h-[120px] rounded-full flex items-center justify-center border-8 transition-transform active:scale-95 ${
              listening
                ? 'bg-light-error text-light-on-error border-light-error-container animate-pulse'
                : 'bg-light-primary text-light-on-primary border-light-secondary-container hover:bg-light-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-[54px]" aria-hidden="true">
              {listening ? 'stop' : 'mic'}
            </span>
          </button>

          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              graphic_eq
            </span>
            <span>{statusMsg}</span>
          </span>

          {/* Friendly Silence Completion Prompt */}
          {listening && silencePrompt && (
            <div
              role="alertdialog"
              aria-label="Have you finished speaking?"
              className="w-full max-w-md rounded-lg border-2 border-light-primary bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm shadow-sm"
            >
              <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Have you finished speaking?
              </p>
              <div className="flex flex-wrap justify-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={handleMicTap}
                  className="min-h-[44px] px-4 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md"
                >
                  Yes, Stop &amp; Continue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSilencePrompt(false);
                    lastSpokeAtRef.current = Date.now();
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant font-label text-label-md"
                >
                  No, Keep Listening
                </button>
              </div>
            </div>
          )}

          {/* Mic Language Auto-Detect / Native Script Selector */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1" role="group" aria-label="Microphone language mode">
            {LISTEN_MODES.map((m) => (
              <button
                key={m.code}
                type="button"
                onClick={() => setMicListenLang(m.code)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                  micListenLang === m.code
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Speak in English, Telugu, Hindi, or any supported language — TravelMitra automatically detects your spoken language and responds in the same language.
          </p>
        </div>

        {/* Recognized Speech Box + Manual Edit */}
        <section className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md text-left flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
              {t(lang, 'recognizedSpeech')} ({langMeta.native})
            </span>
            <button
              type="button"
              onClick={() => setShowManualInput((v) => !v)}
              className="font-label text-label-sm text-light-secondary underline"
            >
              {showManualInput ? 'Hide Typing' : t(lang, 'editText')}
            </button>
          </div>

          {showManualInput ? (
            <textarea
              rows={2}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Type your travel request here..."
              className="w-full rounded-md border-2 border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-sm font-body text-body-lg"
            />
          ) : transcript ? (
            <p className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              &quot;{transcript}&quot;
            </p>
          ) : (
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
              {listening
                ? 'Start speaking now... Your recognized speech will appear here.'
                : 'Tap the microphone button and start speaking.'}
            </p>
          )}

          {/* Quick Sample Phrases for easy elderly / device-without-mic testing */}
          <div className="pt-gutter-xs flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTranscript(langMeta.sampleUtterance)}
              className="px-gutter-sm py-1.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm"
            >
              Try: {langMeta.sampleRomanized}
            </button>
            <button
              type="button"
              onClick={() => setTranscript('విజయవాడ నుండి హైదరాబాద్ వెళ్ళాలి')}
              className="px-gutter-sm py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
            >
              Auto-Detect Telugu: &quot;విజయవాడ నుండి హైదరాబాద్ వెళ్ళాలి&quot;
            </button>
            <button
              type="button"
              onClick={() => setTranscript('I want to go to Guntur')}
              className="px-gutter-sm py-1.5 rounded-full bg-light-surface-container-low text-light-secondary font-label text-label-sm"
            >
              Try Disambiguation: &quot;Guntur&quot;
            </button>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-gutter-sm">
          <button
            type="button"
            disabled={processing}
            onClick={handleContinue}
            className="w-full min-h-[54px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm disabled:opacity-60"
          >
            <span>{processing ? 'Understanding...' : t(lang, 'continueBtn')}</span>
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          <div className="grid grid-cols-3 gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setTranscript('');
                handleMicTap();
              }}
              className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm text-light-primary dark:text-dark-primary"
            >
              {t(lang, 'speakAgain')}
            </button>
            <button
              type="button"
              onClick={() => setShowManualInput(true)}
              className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm"
            >
              {t(lang, 'typeInstead')}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm text-light-error"
            >
              {t(lang, 'cancel')}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
