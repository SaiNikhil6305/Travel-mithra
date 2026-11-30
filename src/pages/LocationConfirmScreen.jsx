import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function LocationConfirmScreen() {
  const { journey, updateJourney, speechState, setSpeechState, navigate, speak } = useTravel();
  const lang = journey.language;

  const [cities, setCities] = useState([]);
  const [editingTarget, setEditingTarget] = useState(null); // 'departure' | 'destination' | null
  const [searchCity, setSearchCity] = useState('');

  const disambig = speechState.disambiguation;

  useEffect(() => {
    fetch('/api/cities')
      .then((r) => r.json())
      .then((d) => setCities(d.cities || []))
      .catch(() => {});
  }, []);

  async function selectCity(target, cityObj) {
    if (target === 'departure') {
      await updateJourney({ departureCity: cityObj.name, departureCityId: cityObj.id });
    } else {
      await updateJourney({
        destinationCity: cityObj.name,
        destinationCityId: cityObj.id,
        destinationArea: cityObj.areas?.[0] || '',
      });
    }
    setSpeechState((prev) => ({ ...prev, disambiguation: null }));
    setEditingTarget(null);
    setSearchCity('');
  }

  function triggerSampleDisambiguation() {
    const gunturMsg = 'Did you mean Guntur in Andhra Pradesh?';
    speak(gunturMsg);
    setSpeechState((prev) => ({
      ...prev,
      disambiguation: {
        target: 'destination',
        query: 'Guntur',
        candidates: [
          { id: 'guntur', name: 'Guntur', state: 'Andhra Pradesh', areas: ['Brodipet'] },
          { id: 'guntakal', name: 'Guntakal', state: 'Andhra Pradesh', areas: ['Railway Colony'] },
        ],
      },
    }));
  }

  const filteredCities = cities.filter((c) =>
    c.name.toLowerCase().includes(searchCity.trim().toLowerCase()) ||
    c.state.toLowerCase().includes(searchCity.trim().toLowerCase()),
  );

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Confirm Locations"
        speakText={`Departure ${journey.departureCity}. Destination ${journey.destinationCity}. ${t(lang, 'areLocationsCorrect')}`}
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-lg">{t(lang, 'areLocationsCorrect')}</h1>

        {/* Departure Card */}
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <span className="w-[48px] h-[48px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                trip_origin
              </span>
            </span>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block">
                {t(lang, 'departureLabel')}
              </span>
              <span className="font-headline text-headline-md block">{journey.departureCity}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingTarget(editingTarget === 'departure' ? null : 'departure')}
            className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm"
          >
            Edit
          </button>
        </section>

        {/* Destination Card */}
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <span className="w-[48px] h-[48px] rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                location_on
              </span>
            </span>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase block">
                {t(lang, 'destinationLabel')}
              </span>
              <span className="font-headline text-headline-md block">{journey.destinationCity}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingTarget(editingTarget === 'destination' ? null : 'destination')}
            className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm"
          >
            Edit
          </button>
        </section>

        {/* Smart City Disambiguation Card (never silently selects uncertain city!) */}
        {disambig && (
          <section
            role="alert"
            className="bg-light-tertiary-container text-light-on-tertiary-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm border-2 border-light-primary"
          >
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                help
              </span>
              <span className="font-headline text-title-md">
                Did you mean {disambig.candidates[0]?.name} in {disambig.candidates[0]?.state}? Please choose:
              </span>
            </div>
            <div className="grid grid-cols-1 gap-gutter-xs">
              {disambig.candidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => selectCity(disambig.target || 'destination', cand)}
                  className="min-h-[52px] px-gutter-md rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary font-headline text-title-md text-left flex items-center justify-between"
                >
                  <span>
                    {cand.name}, {cand.state}
                  </span>
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Inline City Selector when changing Departure or Destination */}
        {editingTarget && (
          <section className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm border border-light-outline-variant">
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
              Select {editingTarget === 'departure' ? 'Departure' : 'Destination'} City
            </span>
            <input
              type="text"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              placeholder="Type city name (e.g., Vijayawada, Guntur, Chennai)"
              className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant font-body text-body-md"
            />
            <div className="grid grid-cols-2 gap-gutter-xs max-h-[200px] overflow-y-auto">
              {filteredCities.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCity(editingTarget, c)}
                  className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant text-left font-label text-label-sm hover:border-light-primary"
                >
                  {c.name}
                  <span className="block text-[12px] text-light-on-surface-variant font-normal">{c.state}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {!disambig && (
          <button
            type="button"
            onClick={triggerSampleDisambiguation}
            className="self-start font-label text-label-sm text-light-primary dark:text-dark-primary underline"
          >
            Test unclear city clarification (e.g., Guntur)
          </button>
        )}
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          disabled={Boolean(disambig)}
          onClick={() => navigate('destination-area')}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            check_circle
          </span>
          <span>{t(lang, 'yesContinue')}</span>
        </button>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => setEditingTarget('departure')}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm"
          >
            {t(lang, 'changeDeparture')}
          </button>
          <button
            type="button"
            onClick={() => setEditingTarget('destination')}
            className="min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm"
          >
            {t(lang, 'changeDestination')}
          </button>
        </div>
      </footer>
    </div>
  );
}
