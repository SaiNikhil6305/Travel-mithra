import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function SuccessSummaryScreen() {
  const { journey, latestConfirmation, navigate, speak } = useTravel();
  const lang = journey.language;

  const summary = latestConfirmation || {
    id: 'TM-DEMO01',
    title: journey.selectedOption?.trainName || journey.selectedOption?.operator || 'Satavahana Express',
    from: journey.departureCity,
    to: journey.destinationCity,
    date: journey.travelDate,
    departureTime: journey.selectedOption?.departureTime || '06:10',
    arrivalTime: journey.selectedOption?.arrivalTime || '11:45',
    duration: journey.selectedOption?.duration || '5h 35m',
  };

  const isTrain = journey.transportType === 'train';
  const fromCode = journey.selectedOption?.departureCode || journey.departureStation?.code || journey.departureCity;
  const toCode = journey.selectedOption?.arrivalCode || journey.arrivalStation?.code || journey.destinationCity;
  const liveBookingUrl = isTrain
    ? `https://www.confirmtkt.com/rbooking-d/trains/from/${encodeURIComponent(fromCode)}/to/${encodeURIComponent(toCode)}/${encodeURIComponent(summary.date)}`
    : 'https://www.apsrtconline.in/oprs-web/';

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Journey Confirmed"
        onBack={() => navigate('home')}
        speakText={`${t(lang, 'successTitle')} ${summary.title} from ${summary.from} to ${summary.to} on ${summary.date}.`}
      />

      <main className="flex-1 flex flex-col items-center text-center gap-gutter-md py-gutter-md">
        <div className="w-[88px] h-[88px] rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[48px]" aria-hidden="true">
            check_circle
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="px-gutter-md py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm self-center">
            Demonstration Confirmation • ID: {summary.id}
          </span>
          <h1 className="font-headline text-headline-lg text-light-secondary dark:text-dark-secondary">
            {t(lang, 'successTitle')}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t(lang, 'successSub')}
          </p>
        </div>

        <section className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-title-lg">{summary.title}</h2>
          <p className="font-body text-body-md">
            <strong>From:</strong> {summary.from}
          </p>
          <p className="font-body text-body-md">
            <strong>To:</strong> {summary.to}
          </p>
          <p className="font-mono text-mono-md">
            <strong>Date:</strong> {summary.date} • {summary.departureTime} → {summary.arrivalTime} ({summary.duration})
          </p>
          <p className="font-body text-label-sm text-light-on-surface-variant pt-gutter-xs border-t border-light-outline-variant">
            Note: This is a prototype demonstration summary. No real ticket was purchased or payment collected.
          </p>
        </section>

        <button
          type="button"
          onClick={() =>
            speak(
              `${t(lang, 'successTitle')} ${summary.title}. Departs ${summary.from} at ${summary.departureTime}, arrives ${summary.to} at ${summary.arrivalTime}.`,
            )
          }
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            volume_up
          </span>
          <span>{t(lang, 'repeatResponse')}</span>
        </button>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <a
          href={liveBookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[54px] rounded-full bg-light-secondary text-light-on-secondary font-headline text-title-lg flex items-center justify-center gap-gutter-xs"
        >
          <span>{isTrain ? 'Book Live on ConfirmTkt' : 'Book Live on APSRTC'}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            open_in_new
          </span>
        </a>
        <button
          type="button"
          onClick={() => navigate('my-journeys')}
          className="w-full min-h-[54px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg"
        >
          View {t(lang, 'navJourneys')}
        </button>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full min-h-[48px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg"
        >
          {t(lang, 'planAnother')}
        </button>
      </footer>
    </div>
  );
}
