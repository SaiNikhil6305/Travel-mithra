import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function DepartureStationsScreen() {
  const { journey, updateJourney, navigate } = useTravel();
  const lang = journey.language;

  const [stations, setStations] = useState([]);
  const [locSource, setLocSource] = useState('city_default');
  const [locNotice, setLocNotice] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [manualCity, setManualCity] = useState(journey.departureCity || '');
  const [cities, setCities] = useState([]);

  useEffect(() => {
    fetch(`/api/stations/nearby?city=${encodeURIComponent(journey.departureCityId || journey.departureCity)}`)
      .then((r) => r.json())
      .then((d) => {
        setStations(d.stations || []);
        setLocSource(d.source || 'city_default');
      })
      .catch(() => {});

    fetch('/api/cities')
      .then((r) => r.json())
      .then((d) => setCities(d.cities || []))
      .catch(() => {});
  }, [journey.departureCity, journey.departureCityId]);

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocNotice('Location access is not supported on this browser. Please select or type your departure city below.');
      setShowManual(true);
      return;
    }

    setLocNotice('Checking your location for nearby railway stations...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`/api/stations/nearby?lat=${latitude}&lng=${longitude}`);
          const data = await res.json();
          setStations(data.stations || []);
          setLocSource('gps');
          if (data.stations?.[0]) {
            setLocNotice(
              `Found stations near your location. Nearest: ${data.stations[0].name} (~${data.stations[0].distanceKm} km).`,
            );
          }
        } catch {
          setLocNotice('Could not look up nearby stations. Please select manually.');
          setShowManual(true);
        }
      },
      () => {
        setLocNotice('Location permission was denied. No problem — you can enter your departure city manually below.');
        setShowManual(true);
      },
      { timeout: 8000 },
    );
  }

  async function handleSelectStation(st) {
    await updateJourney({
      departureCity: st.cityName || journey.departureCity,
      departureCityId: st.cityId || journey.departureCityId,
      departureStation: st,
    });
    navigate('date-transport');
  }

  async function handleManualCitySelect(c) {
    setManualCity(c.name);
    await updateJourney({ departureCity: c.name, departureCityId: c.id });
    setShowManual(false);
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Departure Station"
        speakText={`${t(lang, 'nearbyStationsTitle')}. ${stations
          .slice(0, 2)
          .map((s) => `${s.name}, about ${s.distanceKm} kilometers away`)
          .join('. ')}`}
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex items-center gap-gutter-md">
          <span className="w-[56px] h-[56px] rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[30px]" aria-hidden="true">
              map
            </span>
          </span>
          <div>
            <h1 className="font-headline text-headline-md">{t(lang, 'nearbyStationsTitle')}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Allow location access or choose your departure city.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-gutter-sm">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="w-full min-h-[52px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              my_location
            </span>
            <span>{t(lang, 'useCurrentLocation')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="w-full min-h-[48px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-lg"
          >
            {t(lang, 'enterLocationManually')}
          </button>
        </div>

        {locNotice && (
          <div role="status" className="rounded-md p-gutter-sm bg-light-tertiary-container text-light-on-tertiary-container font-body text-body-md">
            {locNotice}
          </div>
        )}

        {showManual && (
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-md p-gutter-sm flex flex-col gap-gutter-xs">
            <input
              type="text"
              value={manualCity}
              onChange={(e) => setManualCity(e.target.value)}
              placeholder="Enter departure city (e.g., Vijayawada, Chennai)"
              className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant font-body text-body-md"
            />
            <div className="flex flex-wrap gap-1">
              {cities
                .filter((c) => c.name.toLowerCase().includes(manualCity.trim().toLowerCase()))
                .slice(0, 6)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleManualCitySelect(c)}
                    className="px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    {c.name}
                  </button>
                ))}
            </div>
          </div>
        )}

        <section className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {locSource === 'gps' ? 'Nearest stations to your GPS location:' : `Stations near ${journey.departureCity}:`}
          </span>

          {stations.slice(0, 4).map((st, idx) => (
            <article
              key={`${st.code}-${idx}`}
              className={`bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm ${
                idx === 0 ? 'border-2 border-light-primary' : 'border border-light-outline-variant'
              }`}
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-light-primary text-[24px]" aria-hidden="true">
                  location_on
                </span>
                <div>
                  <h2 className="font-headline text-title-md">
                    {st.name} ({st.code})
                  </h2>
                  <span className="font-mono text-mono-md text-light-secondary">
                    {st.distanceKm ? `Approx. ${st.distanceKm} km away` : st.cityName}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSelectStation(st)}
                className={
                  idx === 0
                    ? 'min-h-[44px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shrink-0'
                    : 'min-h-[44px] px-gutter-md rounded-full bg-light-surface-container-low text-light-primary border border-light-primary font-label text-label-sm shrink-0'
                }
              >
                Select
              </button>
            </article>
          ))}
        </section>
      </main>

      <footer className="pb-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('date-transport')}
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
