import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import VoiceQuickBar from '../components/VoiceQuickBar.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function JourneyDetailsScreen() {
  const { journey, navigate, goBack } = useTravel();
  const lang = journey.language;
  const opt = journey.selectedOption;
  const isTrain = journey.transportType === 'train';

  if (!opt) {
    return (
      <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
        <ScreenHeader title="Journey Details" />
        <div className="p-gutter-lg text-center flex flex-col gap-gutter-md">
          <p className="font-body text-body-lg">No travel option selected yet.</p>
          <button
            type="button"
            onClick={() => navigate('train-results')}
            className="min-h-[52px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Browse Trains
          </button>
        </div>
      </div>
    );
  }

  const title = isTrain ? opt.trainName : opt.operator;
  const subLabel = isTrain ? `Train ${opt.trainNumber}` : opt.busType;
  const fromLoc = isTrain ? opt.departureStation : opt.departureLocation;
  const toLoc = isTrain ? opt.arrivalStation : opt.arrivalLocation;

  const voiceSummary = `${title}. Departs ${fromLoc} at ${opt.departureTime} on ${journey.travelDate}, arrives ${toLoc} at ${opt.arrivalTime}. Estimated duration ${opt.duration}.`;

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader title="Journey Details" speakText={voiceSummary} />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase block">
                {subLabel}
              </span>
              <h1 className="font-headline text-headline-md">{title}</h1>
            </div>
            <span className="px-gutter-sm py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
              Sample: {opt.availability}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md pl-gutter-md border-l-2 border-light-primary ml-gutter-sm">
            <div>
              <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary block">
                {opt.departureTime} • {journey.travelDate}
              </span>
              <span className="font-headline text-title-md block">{fromLoc}</span>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-high rounded p-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Estimated Duration: {opt.duration} • Sample Fare: {opt.sampleFare}
              </span>
            </div>

            <div>
              <span className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary block">
                {opt.arrivalTime} • {journey.travelDate}
              </span>
              <span className="font-headline text-title-md block">
                {toLoc}
                {journey.destinationArea ? ` (Near ${journey.destinationArea})` : ''}
              </span>
            </div>
          </div>
        </section>

        <VoiceQuickBar />
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('journey-confirm')}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm"
        >
          <span>{t(lang, 'selectJourney')}</span>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
        <button
          type="button"
          onClick={goBack}
          className="w-full min-h-[48px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg"
        >
          {t(lang, 'goBack')}
        </button>
      </footer>
    </div>
  );
}
