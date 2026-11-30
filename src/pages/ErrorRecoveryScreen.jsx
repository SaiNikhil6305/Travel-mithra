import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function ErrorRecoveryScreen() {
  const { journey, errorInfo, navigate, goBack, speak } = useTravel();
  const lang = journey.language;

  const message =
    errorInfo?.message ||
    (errorInfo?.code === 'NO_TICKETS_AVAILABLE' ? t(lang, 'noTicketsMsg') : t(lang, 'unclearSpeechMsg'));

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Let's Try Another Way"
        titleColorClass="text-light-error dark:text-dark-error"
        speakText={message}
      />

      <main className="flex-1 flex flex-col items-center text-center justify-center gap-gutter-md py-gutter-md">
        <div className="w-[80px] h-[80px] rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[42px]" aria-hidden="true">
            error_outline
          </span>
        </div>

        <h1 className="font-headline text-headline-md">{message}</h1>

        {errorInfo?.recognizedText && (
          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md text-left">
            <span className="font-label text-label-sm text-light-on-surface-variant block">What was heard:</span>
            <span className="font-body text-body-lg">&quot;{errorInfo.recognizedText}&quot;</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => speak(message)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            volume_up
          </span>
          <span>{t(lang, 'repeatResponse')}</span>
        </button>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('voice')}
          className="w-full min-h-[54px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            mic
          </span>
          <span>{t(lang, 'speakAgain')}</span>
        </button>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('location-confirm')}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm"
          >
            {t(lang, 'selectManually')}
          </button>
          <button
            type="button"
            onClick={() => navigate('date-transport')}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm"
          >
            {t(lang, 'changeDate')}
          </button>
        </div>

        <button
          type="button"
          onClick={goBack}
          className="w-full min-h-[48px] rounded-full bg-light-surface-container-low font-label text-label-lg"
        >
          {t(lang, 'goBack')}
        </button>
      </footer>
    </div>
  );
}
