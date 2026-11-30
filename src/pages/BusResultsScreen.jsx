import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import VoiceQuickBar from '../components/VoiceQuickBar.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function BusResultsScreen() {
  const { journey, updateJourney, navigate, speak } = useTravel();
  const lang = journey.language;

  const [results, setResults] = useState([]);
  const [dataLabel, setDataLabel] = useState(t(lang, 'sampleDataBadge'));
  const [loading, setLoading] = useState(true);
  const [busType, setBusType] = useState('all');
  const [sortBy, setSortBy] = useState('departure');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      from: journey.departureCityId || journey.departureCity,
      to: journey.destinationCityId || journey.destinationCity,
      date: journey.travelDate,
      busType,
      sortBy,
    });
    fetch(`/api/search/buses?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setResults(d.results || []);
        setDataLabel(d.dataSourceLabel || t(lang, 'sampleDataBadge'));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [journey.departureCity, journey.departureCityId, journey.destinationCity, journey.destinationCityId, journey.travelDate, busType, sortBy, lang]);

  async function selectBus(bus) {
    await updateJourney({ transportType: 'bus', selectedOption: bus });
    speak(`${bus.operator}. ${bus.busType}. Departs ${bus.departureTime}, arrives ${bus.arrivalTime}.`);
    navigate('journey-details');
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title={t(lang, 'busResultsTitle')}
        titleColorClass="text-light-secondary dark:text-dark-secondary"
        speakText={
          results.length > 0
            ? `Found ${results.length} buses from ${journey.departureCity} to ${journey.destinationCity}. First option: ${results[0].operator} at ${results[0].departureTime}.`
            : t(lang, 'noTicketsMsg')
        }
        rightAction={
          <button
            type="button"
            onClick={() => {
              updateJourney({ transportType: 'train' });
              navigate('train-results');
            }}
            className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm flex items-center"
          >
            {t(lang, 'trainLabel')}
          </button>
        }
      />

      <div className="bg-light-secondary text-light-on-secondary rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-headline text-title-md">
            {journey.departureCity} → {journey.destinationArea ? `${journey.destinationArea}, ` : ''}
            {journey.destinationCity}
          </span>
          <span className="px-gutter-sm py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
            {dataLabel}
          </span>
        </div>
        <span className="font-mono text-mono-md">Travel Date: {journey.travelDate}</span>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Buses' },
          { id: 'ac', label: 'AC Buses' },
          { id: 'non-ac', label: 'Non-AC' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setBusType(f.id)}
            className={`shrink-0 min-h-[38px] px-gutter-md rounded-full font-label text-label-sm ${
              busType === f.id
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant'
            }`}
          >
            {f.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSortBy(sortBy === 'fare' ? 'departure' : 'fare')}
          className={`shrink-0 min-h-[38px] px-gutter-md rounded-full font-label text-label-sm ${
            sortBy === 'fare'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant'
          }`}
        >
          Sort: {sortBy === 'fare' ? 'Lowest Fare' : 'Departure Time'}
        </button>
      </div>

      <main className="flex-1 flex flex-col gap-gutter-md">
        {loading ? (
          <div className="p-gutter-lg text-center font-body text-body-lg">Searching buses...</div>
        ) : results.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg text-center flex flex-col gap-gutter-md">
            <p className="font-headline text-title-lg">{t(lang, 'noTicketsMsg')}</p>
            <button
              type="button"
              onClick={() => setBusType('all')}
              className="min-h-[48px] px-gutter-md rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg"
            >
              Show All Bus Types
            </button>
          </div>
        ) : (
          results.map((b) => (
            <article
              key={b.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-title-lg">{b.operator}</h2>
                  <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                    {b.busType} • Sample Fare {b.sampleFare}
                  </span>
                </div>
                <span className="px-gutter-sm py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
                  {b.availability}
                </span>
              </div>

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container-high rounded p-gutter-sm grid grid-cols-3 text-center gap-1">
                <div>
                  <span className="font-mono text-mono-md block">{b.departureTime}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">Depart</span>
                </div>
                <div>
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary block">
                    {b.duration}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">Highway</span>
                </div>
                <div>
                  <span className="font-mono text-mono-md block">{b.arrivalTime}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">Arrive</span>
                </div>
              </div>

              <div className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {b.departureLocation} → {b.arrivalLocation}
              </div>

              <button
                type="button"
                onClick={() => selectBus(b)}
                className="w-full min-h-[48px] rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg"
              >
                {t(lang, 'viewDetails')}
              </button>
            </article>
          ))
        )}

        <VoiceQuickBar />
      </main>
    </div>
  );
}
