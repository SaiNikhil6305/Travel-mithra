import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import VoiceQuickBar from '../components/VoiceQuickBar.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function TrainResultsScreen() {
  const { journey, updateJourney, navigate, speak, setErrorInfo } = useTravel();
  const lang = journey.language;

  const [results, setResults] = useState([]);
  const [dataLabel, setDataLabel] = useState(t(lang, 'sampleDataBadge'));
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('departure');
  const [depWindow, setDepWindow] = useState('all');
  const [arrWindow, setArrWindow] = useState('all');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      from: journey.departureCityId || journey.departureCity,
      to: journey.destinationCityId || journey.destinationCity,
      date: journey.travelDate,
      depWindow,
      arrWindow,
      sortBy,
    });
    fetch(`/api/search/trains?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setResults(d.results || []);
        setDataLabel(d.dataSourceLabel || t(lang, 'sampleDataBadge'));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [journey.departureCity, journey.departureCityId, journey.destinationCity, journey.destinationCityId, journey.travelDate, depWindow, arrWindow, sortBy, lang]);

  async function selectTrain(train) {
    await updateJourney({ transportType: 'train', selectedOption: train });
    speak(`${train.trainName}, ${train.trainNumber}. Departs ${train.departureTime}, arrives ${train.arrivalTime}.`);
    navigate('journey-details');
  }

  function testUnavailableState() {
    speak(t(lang, 'noTicketsMsg'));
    setErrorInfo({
      code: 'NO_TICKETS_AVAILABLE',
      message: t(lang, 'noTicketsMsg'),
      retryScreen: 'date-transport',
    });
    navigate('error-recovery');
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title={t(lang, 'trainResultsTitle')}
        speakText={
          results.length > 0
            ? `Found ${results.length} trains from ${journey.departureCity} to ${journey.destinationCity}. First option: ${results[0].trainName} at ${results[0].departureTime}.`
            : t(lang, 'noTicketsMsg')
        }
        rightAction={
          <button
            type="button"
            onClick={() => {
              updateJourney({ transportType: 'bus' });
              navigate('bus-results');
            }}
            className="min-h-[40px] px-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm flex items-center"
          >
            {t(lang, 'busLabel')}
          </button>
        }
      />

      {/* Route & Date Header */}
      <div className="bg-light-primary text-light-on-primary rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-headline text-title-md">
            {journey.departureCity} → {journey.destinationCity}
          </span>
          <span className="px-gutter-sm py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
            {dataLabel}
          </span>
        </div>
        <span className="font-mono text-mono-md text-light-on-primary-container">
          Travel Date: {journey.travelDate}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          {[
            { id: 'departure', label: 'Departure Time' },
            { id: 'arrival', label: 'Arrival Time' },
            { id: 'duration', label: 'Duration' },
            { id: 'availability', label: 'Availability' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSortBy(f.id)}
              className={`shrink-0 min-h-[38px] px-gutter-md rounded-full font-label text-label-sm ${
                sortBy === f.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-gutter-xs">
          <label className="text-label-sm font-label">
            <span className="sr-only">Departure time window</span>
            <select
              value={depWindow}
              onChange={(e) => setDepWindow(e.target.value)}
              className="w-full min-h-[40px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm text-label-sm"
            >
              <option value="all">Any Departure Time</option>
              <option value="morning">Morning (5am - 12pm)</option>
              <option value="afternoon">Afternoon (12pm - 5pm)</option>
              <option value="evening">Evening (5pm - 9pm)</option>
              <option value="night">Night (9pm - 5am)</option>
            </select>
          </label>

          <label className="text-label-sm font-label">
            <span className="sr-only">Arrival time window</span>
            <select
              value={arrWindow}
              onChange={(e) => setArrWindow(e.target.value)}
              className="w-full min-h-[40px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-sm text-label-sm"
            >
              <option value="all">Any Arrival Time</option>
              <option value="morning">Morning Arrival</option>
              <option value="afternoon">Afternoon Arrival</option>
              <option value="evening">Evening Arrival</option>
              <option value="night">Night Arrival</option>
            </select>
          </label>
        </div>
      </div>

      {/* Train Cards */}
      <main className="flex-1 flex flex-col gap-gutter-md">
        {loading ? (
          <div className="p-gutter-lg text-center font-body text-body-lg">Searching trains...</div>
        ) : results.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg text-center flex flex-col gap-gutter-md">
            <p className="font-headline text-title-lg">{t(lang, 'noTicketsMsg')}</p>
            <button
              type="button"
              onClick={() => {
                setDepWindow('all');
                setArrWindow('all');
              }}
              className="min-h-[48px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Reset Time Filters
            </button>
          </div>
        ) : (
          results.map((tr) => (
            <article
              key={tr.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-title-lg">{tr.trainName}</h2>
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                    {tr.trainNumber} • Classes: {tr.classes.join(', ')}
                  </span>
                </div>
                <span
                  className={`px-gutter-sm py-1 rounded-full font-label text-label-sm shrink-0 ${
                    tr.availabilityStatus === 'available'
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-tertiary-container text-light-on-tertiary-container'
                  }`}
                >
                  {tr.availability}
                </span>
              </div>

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container-high rounded p-gutter-sm grid grid-cols-3 text-center gap-1">
                <div>
                  <span className="font-mono text-mono-md block">{tr.departureTime}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{tr.departureCode}</span>
                </div>
                <div>
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary block">
                    {tr.duration}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{tr.sampleFare}</span>
                </div>
                <div>
                  <span className="font-mono text-mono-md block">{tr.arrivalTime}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{tr.arrivalCode}</span>
                </div>
              </div>

              <div className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {tr.departureStation} → {tr.arrivalStation}
              </div>

              <button
                type="button"
                onClick={() => selectTrain(tr)}
                className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                {t(lang, 'viewDetails')}
              </button>
            </article>
          ))
        )}

        <VoiceQuickBar />

        <button
          type="button"
          onClick={testUnavailableState}
          className="text-center font-label text-label-sm text-light-on-surface-variant underline py-1"
        >
          View &quot;No travel options found&quot; state
        </button>
      </main>
    </div>
  );
}
