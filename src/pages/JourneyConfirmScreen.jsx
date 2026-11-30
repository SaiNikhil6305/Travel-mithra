import React, { useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function JourneyConfirmScreen() {
  const { journey, navigate, confirmAndSaveJourney, speak } = useTravel();
  const lang = journey.language;
  const opt = journey.selectedOption;
  const isTrain = journey.transportType === 'train';
  const [saving, setSaving] = useState(false);

  if (!opt) {
    return (
      <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
        <ScreenHeader title="Confirm Journey" />
        <p className="font-body text-body-lg">Please choose a train or bus first.</p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="min-h-[52px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const title = isTrain ? `${opt.trainName} (${opt.trainNumber})` : opt.operator;
  const fromLoc = isTrain ? opt.departureStation : opt.departureLocation;
  const toLoc = isTrain ? opt.arrivalStation : opt.arrivalLocation;
  const fromCode = opt.departureCode || journey.departureStation?.code || journey.departureCity;
  const toCode = opt.arrivalCode || journey.arrivalStation?.code || journey.destinationCity;
  const liveBookingUrl = isTrain
    ? `https://www.confirmtkt.com/rbooking-d/trains/from/${encodeURIComponent(fromCode)}/to/${encodeURIComponent(toCode)}/${encodeURIComponent(journey.travelDate)}`
    : 'https://www.apsrtconline.in/oprs-web/';

  async function handleConfirm() {
    window.open(liveBookingUrl, '_blank', 'noopener,noreferrer');
    setSaving(true);
    const saved = await confirmAndSaveJourney();
    setSaving(false);
    if (saved) {
      speak(`${t(lang, 'successTitle')} ${title}, ${journey.travelDate}, ${opt.departureTime} to ${opt.arrivalTime}.`);
      navigate('success');
    }
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Confirm Journey"
        speakText={`${t(lang, 'confirmJourneyTitle')} ${title}. ${fromLoc} to ${toLoc} on ${journey.travelDate}.`}
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-md">{t(lang, 'confirmJourneyTitle')}</h1>

        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
            Selected {isTrain ? 'Train' : 'Bus'}
          </span>
          <h2 className="font-headline text-title-lg">{title}</h2>

          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">From</span>
              <span className="font-body text-body-md">{fromLoc}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">To</span>
              <span className="font-body text-body-md">{toLoc}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">Date</span>
              <span className="font-mono text-mono-md">{journey.travelDate}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">Time &amp; Duration</span>
              <span className="font-mono text-mono-md">
                {opt.departureTime} → {opt.arrivalTime} ({opt.duration})
              </span>
            </div>
          </div>
        </section>

        <div className="bg-light-tertiary-container text-light-on-tertiary-container rounded-md p-gutter-md flex items-start gap-gutter-sm">
          <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-md">{t(lang, 'demoNotice')}</p>
        </div>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          disabled={saving}
          onClick={handleConfirm}
          className="w-full min-h-[56px] rounded-full bg-light-secondary text-light-on-secondary font-headline text-title-lg flex items-center justify-center gap-gutter-sm disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            check_circle
          </span>
          <span>{saving ? 'Saving...' : t(lang, 'confirmJourneyBtn')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate(isTrain ? 'train-results' : 'bus-results')}
          className="w-full min-h-[48px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg"
        >
          {t(lang, 'changeSelection')}
        </button>
      </footer>
    </div>
  );
}
