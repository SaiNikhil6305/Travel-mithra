import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function ArrivalStationsScreen() {
  const { journey, updateJourney, navigate } = useTravel();
  const lang = journey.language;

  const [stations, setStations] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      city: journey.destinationCityId || journey.destinationCity,
      area: journey.destinationArea || '',
    });
    fetch(`/api/stations/arrival?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setStations(d.stations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [journey.destinationCity, journey.destinationCityId, journey.destinationArea]);

  async function pickStation(st) {
    await updateJourney({ arrivalStation: st });
    navigate('departure-stations');
  }

  const visibleStations = showAll ? stations : stations.slice(0, 2);
  const speakSummary = `${t(lang, 'arrivalVoiceMsg')} ${visibleStations.map((s) => s.name).join(', ')}`;

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader title="Arrival Stations" speakText={speakSummary} />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div>
          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary block">
            Your destination: {journey.destinationArea ? `${journey.destinationArea}, ` : ''}
            {journey.destinationCity}
          </span>
          <h1 className="font-headline text-headline-md">{t(lang, 'recommendedArrival')}</h1>
        </div>

        <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
          <span className="material-symbols-outlined text-light-primary text-[22px] shrink-0" aria-hidden="true">
            record_voice_over
          </span>
          <p className="font-body text-body-md">{t(lang, 'arrivalVoiceMsg')}</p>
        </div>

        {loading ? (
          <div className="p-gutter-lg text-center font-body text-body-md">Loading recommended stations...</div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {visibleStations.map((st, idx) => {
              const isPrimary = idx === 0;
              return (
                <article
                  key={st.code}
                  className={`bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm ${
                    isPrimary ? 'border-2 border-light-primary' : 'border border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start gap-gutter-sm">
                    <span
                      className={`material-symbols-outlined text-[24px] ${
                        isPrimary ? 'text-light-primary' : 'text-light-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    <div>
                      <h2 className="font-headline text-title-lg">{st.name}</h2>
                      <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                        Code: {st.code} • {st.distanceHint}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {st.note}
                  </p>
                  <button
                    type="button"
                    onClick={() => pickStation(st)}
                    className={
                      isPrimary
                        ? 'w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                        : 'w-full min-h-[48px] rounded-full bg-light-surface-container-low text-light-primary border border-light-primary font-label text-label-lg'
                    }
                  >
                    Select
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {stations.length > 2 && !showAll && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="w-full min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg text-light-primary dark:text-dark-primary"
          >
            Show More Stations ({stations.length - 2} more)
          </button>
        )}
      </main>
    </div>
  );
}
