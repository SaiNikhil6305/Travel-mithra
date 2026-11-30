import React from 'react';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function VoiceQuickBar({ showDateAction = true, showDestinationAction = true }) {
  const { journey, navigate, goBack, repeatLast } = useTravel();
  const lang = journey.language;

  return (
    <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-sm flex flex-wrap gap-gutter-xs justify-center">
      <button
        type="button"
        onClick={repeatLast}
        className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-light-primary dark:text-dark-primary font-label text-label-sm inline-flex items-center gap-1"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          replay
        </span>
        <span>{t(lang, 'repeatResponse')}</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('voice')}
        className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-light-secondary dark:text-dark-secondary font-label text-label-sm inline-flex items-center gap-1"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          mic
        </span>
        <span>{t(lang, 'speakAgain')}</span>
      </button>

      {showDestinationAction && (
        <button
          type="button"
          onClick={() => navigate('destination-area')}
          className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm inline-flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            edit_location_alt
          </span>
          <span>{t(lang, 'changeDestination')}</span>
        </button>
      )}

      {showDateAction && (
        <button
          type="button"
          onClick={() => navigate('date-transport')}
          className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm inline-flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            calendar_month
          </span>
          <span>{t(lang, 'changeDate')}</span>
        </button>
      )}

      <button
        type="button"
        onClick={goBack}
        className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm inline-flex items-center gap-1"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        <span>{t(lang, 'goBack')}</span>
      </button>
    </div>
  );
}
