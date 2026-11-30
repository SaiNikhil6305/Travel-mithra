import React, { useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, t } from '../data/languages.js';

export default function SpeechDetectionScreen() {
  const { journey, speechState, navigate, analyzeUtterance, speak } = useTravel();
  const lang = journey.language;
  const detectedMeta = getLangMeta(speechState.detectedLanguage || lang);

  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState(speechState.recognizedText || detectedMeta.sampleUtterance);

  async function handleConfirm() {
    if (editing && editedText.trim() !== speechState.recognizedText) {
      await analyzeUtterance(editedText.trim());
      setEditing(false);
      return;
    }
    navigate('location-confirm');
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Understanding Speech"
        speakText={`${detectedMeta.en}. ${speechState.interpretedMeaning}`}
        rightAction={
          <button
            type="button"
            onClick={() => navigate('error-recovery')}
            aria-label="Report unclear speech"
            className="w-[44px] h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              help
            </span>
          </button>
        }
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex items-center gap-gutter-md">
          <div className="w-[52px] h-[52px] rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              translate
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary block">
              Automatic Language Detection ({speechState.engine})
            </span>
            <span className="font-headline text-title-lg block">
              Detected Language: {detectedMeta.native} ({detectedMeta.en})
            </span>
          </div>
        </div>

        {/* Recognized Speech Card */}
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
            {t(lang, 'recognizedSpeech')}
          </span>
          {editing ? (
            <input
              type="text"
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="w-full min-h-[48px] px-gutter-sm rounded-md border-2 border-light-primary bg-light-surface-container-low font-headline text-title-lg"
            />
          ) : (
            <p className="font-headline text-headline-md">{editedText}</p>
          )}
        </section>

        {/* Interpreted Meaning Card */}
        <section className="bg-light-secondary-container text-light-on-secondary-container rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-sm uppercase">{t(lang, 'interpretedMeaning')}</span>
            </div>
            <button
              type="button"
              onClick={() => speak(speechState.interpretedMeaning || `${journey.departureCity} to ${journey.destinationCity}`)}
              aria-label="Speak interpreted meaning"
              className="p-1 rounded-full"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                volume_up
              </span>
            </button>
          </div>
          <p className="font-headline text-headline-md">
            {speechState.interpretedMeaning || `From ${journey.departureCity} to ${journey.destinationCity}.`}
          </p>
        </section>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            check
          </span>
          <span>{t(lang, 'confirm')}</span>
        </button>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg"
          >
            {editing ? 'Done Editing' : t(lang, 'editText')}
          </button>
          <button
            type="button"
            onClick={() => navigate('voice')}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg text-light-primary dark:text-dark-primary"
          >
            {t(lang, 'speakAgain')}
          </button>
        </div>
      </footer>
    </div>
  );
}
