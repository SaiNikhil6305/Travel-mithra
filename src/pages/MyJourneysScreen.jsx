import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function MyJourneysScreen() {
  const { journey, myJourneys, deleteSavedJourney, navigate, speak } = useTravel();
  const lang = journey.language;

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title={t(lang, 'navJourneys')}
        onBack={() => navigate('home')}
        speakText={`You have ${myJourneys.length} saved demonstration journeys.`}
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        {myJourneys.length === 0 ? (
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md my-auto">
            <span className="w-[64px] h-[64px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
                luggage
              </span>
            </span>
            <h1 className="font-headline text-title-lg">No saved journeys yet</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Search for a train or bus and confirm a demonstration journey to save it here.
            </p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[52px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Start Planning
            </button>
          </div>
        ) : (
          myJourneys.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-[12px]">
                    Demo Summary • {item.id}
                  </span>
                  <h2 className="font-headline text-title-lg mt-1">{item.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speak(`${item.title}. From ${item.from} to ${item.to} on ${item.date}. Departs ${item.departureTime}.`)
                  }
                  aria-label="Read journey aloud"
                  className="w-[44px] h-[44px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    volume_up
                  </span>
                </button>
              </div>

              <p className="font-body text-body-md">
                {item.from} → {item.to}
              </p>
              <p className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                {item.date} • {item.departureTime} → {item.arrivalTime} ({item.duration})
              </p>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => deleteSavedJourney(item.id)}
                  className="min-h-[40px] px-gutter-md rounded-full border border-light-error text-light-error font-label text-label-sm"
                >
                  Remove
                </button>
              </div>
            </article>
          ))
        )}
      </main>
    </div>
  );
}
