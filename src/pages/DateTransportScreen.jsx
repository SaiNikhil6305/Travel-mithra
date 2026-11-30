import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function DateTransportScreen() {
  const { journey, updateJourney, navigate } = useTravel();
  const lang = journey.language;

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const isTrain = journey.transportType !== 'bus';

  function handleContinue() {
    navigate(isTrain ? 'train-results' : 'bus-results');
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Date & Transport"
        speakText={`${t(lang, 'whenTravel')} ${t(lang, 'howTravel')}`}
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary block">Route</span>
          <span className="font-headline text-title-md">
            {journey.departureStation?.name || journey.departureCity} →{' '}
            {journey.arrivalStation?.name || journey.destinationCity}
            {journey.destinationArea ? ` (${journey.destinationArea})` : ''}
          </span>
        </div>

        {/* Date Picker + Quick Elder-Friendly Chips */}
        <section className="flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-headline-md">{t(lang, 'whenTravel')}</h1>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => updateJourney({ travelDate: today })}
              className={`min-h-[48px] rounded-md font-label text-label-md border-2 ${
                journey.travelDate === today
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant'
              }`}
            >
              Today ({today})
            </button>
            <button
              type="button"
              onClick={() => updateJourney({ travelDate: tomorrow })}
              className={`min-h-[48px] rounded-md font-label text-label-md border-2 ${
                journey.travelDate === tomorrow
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant'
              }`}
            >
              Tomorrow ({tomorrow})
            </button>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Or choose another date</span>
            <input
              type="date"
              value={journey.travelDate}
              min={today}
              onChange={(e) => updateJourney({ travelDate: e.target.value })}
              className="w-full min-h-[56px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant font-mono text-mono-lg"
            />
          </label>
        </section>

        {/* Transport Selection */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">{t(lang, 'howTravel')}</h2>
          <div className="grid grid-cols-2 gap-gutter-md">
            <button
              type="button"
              onClick={() => updateJourney({ transportType: 'train' })}
              className={
                isTrain
                  ? 'p-gutter-lg rounded-lg bg-light-primary text-light-on-primary border-2 border-light-primary flex flex-col items-center text-center gap-gutter-sm'
                  : 'p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant flex flex-col items-center text-center gap-gutter-sm'
              }
            >
              <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                train
              </span>
              <span className="font-headline text-title-lg">{t(lang, 'trainLabel')}</span>
              <span
                className={`font-body text-label-sm ${
                  isTrain ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                }`}
              >
                Fast &amp; comfortable rail
              </span>
            </button>

            <button
              type="button"
              onClick={() => updateJourney({ transportType: 'bus' })}
              className={
                !isTrain
                  ? 'p-gutter-lg rounded-lg bg-light-secondary text-light-on-secondary border-2 border-light-secondary flex flex-col items-center text-center gap-gutter-sm'
                  : 'p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant flex flex-col items-center text-center gap-gutter-sm'
              }
            >
              <span
                className={`material-symbols-outlined text-[40px] ${!isTrain ? '' : 'text-light-secondary'}`}
                aria-hidden="true"
              >
                directions_bus
              </span>
              <span className="font-headline text-title-lg">{t(lang, 'busLabel')}</span>
              <span className="font-body text-label-sm opacity-90">Direct highway drop</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="pb-gutter-sm">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm"
        >
          <span>{t(lang, 'continueBtn')}</span>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}
