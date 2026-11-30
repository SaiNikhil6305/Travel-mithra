import React, { useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, LANGUAGES, t } from '../data/languages.js';

export default function WelcomeLanguageScreen() {
  const { journey, setLanguage, navigate, speak } = useTravel();
  const [detectStatus, setDetectStatus] = useState('');
  const [listeningDetect, setListeningDetect] = useState(false);

  const selected = journey.language;
  const introText = `${t(selected, 'welcomeHeadline')} ${t(selected, 'welcomeSub')}`;

  function handleDetectLanguage() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setDetectStatus(
        'Microphone auto-detection is unavailable on this browser. Selected Telugu (తెలుగు) — tap any language card below to switch.',
      );
      setLanguage('te');
      return;
    }

    setListeningDetect(true);
    setDetectStatus('Listening... Say a few words in your language (e.g., "Vijayawada nunchi Hyderabad").');
    try {
      const rec = new SpeechRec();
      rec.lang = getLangMeta(selected).bcp47;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = async (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        setListeningDetect(false);
        if (!transcript) {
          setDetectStatus('Could not hear clearly. Please tap your language below.');
          return;
        }
        try {
          const res = await fetch('/api/assistant/understand', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: transcript, currentLanguage: selected }),
          });
          const data = await res.json();
          const code = data.detectedLanguage || selected;
          const meta = getLangMeta(code);
          setLanguage(code);
          setDetectStatus(`Heard "${transcript}" → Detected ${meta.native} (${meta.en}).`);
        } catch {
          setDetectStatus(`Heard "${transcript}". Tap any language card below to confirm.`);
        }
      };
      rec.onerror = () => {
        setListeningDetect(false);
        setDetectStatus('Microphone permission denied or unavailable. Please tap your language card below.');
      };
      rec.start();
    } catch {
      setListeningDetect(false);
      setDetectStatus('Unable to start microphone. Please tap your language card below.');
    }
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="TravelMitra"
        onBack={() => navigate('splash')}
        speakText={introText}
      />

      <main className="flex-1 flex flex-col gap-gutter-md px-gutter-xs">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t(selected, 'welcomeHeadline')}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t(selected, 'welcomeSub')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDetectLanguage}
          className="w-full min-h-[52px] rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg flex items-center justify-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {listeningDetect ? 'graphic_eq' : 'mic'}
          </span>
          <span>{listeningDetect ? 'Listening...' : t(selected, 'detectMyLang')}</span>
        </button>

        {detectStatus && (
          <div
            role="status"
            className="rounded-md p-gutter-sm bg-light-tertiary-container text-light-on-tertiary-container font-body text-body-md"
          >
            {detectStatus}
          </div>
        )}

        <section className="grid grid-cols-2 gap-gutter-sm" aria-label="Choose your language">
          {LANGUAGES.map((l) => {
            const active = l.code === selected;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  setLanguage(l.code);
                  speak(t(l.code, 'welcomeHeadline'), l.code);
                }}
                aria-pressed={active}
                className={
                  active
                    ? 'p-gutter-md rounded-md bg-light-primary text-light-on-primary border-2 border-light-primary text-left flex flex-col gap-gutter-xs min-h-[82px]'
                    : 'p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline-variant dark:border-dark-outline-variant text-left flex flex-col gap-gutter-xs hover:border-light-primary min-h-[82px]'
                }
              >
                <span className="font-headline text-title-lg">{l.native}</span>
                <span
                  className={`font-label text-label-sm ${
                    active ? 'text-light-on-primary-container' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {l.en}
                </span>
              </button>
            );
          })}
        </section>
      </main>

      <footer className="pt-gutter-sm pb-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container"
        >
          <span>{t(selected, 'continueBtn')}</span>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}
