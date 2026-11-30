import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { LANGUAGES, t } from '../data/languages.js';
import { checkBrowserTtsAvailability } from '../utils/voice.js';

export default function LanguagePreviewScreen() {
  const { journey, setLanguage, navigate, speak, apiStatus } = useTravel();

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader title="Preview 10 Languages" onBack={() => navigate('home')} />

      <main className="flex-1 flex flex-col gap-gutter-sm">
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Tap Listen to test TravelMitra&apos;s greeting in each Indian regional language, or tap Select to switch.
        </p>

        {LANGUAGES.map((l) => {
          const active = journey.language === l.code;
          const voiceCheck = checkBrowserTtsAvailability(l.code);
          return (
            <article
              key={l.code}
              className={`bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-xs ${
                active ? 'border-2 border-light-primary' : 'border border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-title-lg">
                    {l.native} ({l.en})
                  </h2>
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    {apiStatus.ttsConfigured
                      ? 'Backend TTS Ready'
                      : voiceCheck.available
                        ? 'Device Voice Ready'
                        : 'Text Fallback (No OS Voice Pack)'}
                  </span>
                </div>

                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => speak(t(l.code, 'homeGreeting'), l.code)}
                    aria-label={`Listen in ${l.en}`}
                    className="min-h-[44px] px-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      volume_up
                    </span>
                    <span>Listen</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLanguage(l.code);
                      navigate('home');
                    }}
                    className="min-h-[44px] px-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    {active ? 'Active' : 'Use'}
                  </button>
                </div>
              </div>
              <p className="font-body text-body-md">{t(l.code, 'homeGreeting')}</p>
            </article>
          );
        })}
      </main>
    </div>
  );
}
