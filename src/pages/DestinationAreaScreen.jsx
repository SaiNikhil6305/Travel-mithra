import React, { useEffect, useState } from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, t } from '../data/languages.js';

export default function DestinationAreaScreen() {
  const { journey, updateJourney, navigate, speak } = useTravel();
  const lang = journey.language;

  const [areas, setAreas] = useState(['Ameerpet', 'Secunderabad', 'Miyapur', 'Kukatpally']);
  const [selectedArea, setSelectedArea] = useState(journey.destinationArea || 'Ameerpet');
  const [customArea, setCustomArea] = useState(journey.destinationArea || '');
  const [listening, setListening] = useState(false);

  useEffect(() => {
    fetch('/api/cities')
      .then((r) => r.json())
      .then((d) => {
        const city = (d.cities || []).find(
          (c) => c.id === journey.destinationCityId || c.name.toLowerCase() === journey.destinationCity.toLowerCase(),
        );
        if (city?.areas?.length) {
          setAreas(city.areas);
          if (!journey.destinationArea) {
            setSelectedArea(city.areas[0]);
            setCustomArea(city.areas[0]);
          }
        }
      })
      .catch(() => {});
  }, [journey.destinationCity, journey.destinationCityId, journey.destinationArea]);

  function handleVoiceArea() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      speak(`${t(lang, 'whichAreaPrompt')} ${t(lang, 'areaHint')}`);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = getLangMeta(lang).bcp47;
      setListening(true);
      rec.onresult = (e) => {
        const spoken = e.results?.[0]?.[0]?.transcript || '';
        setListening(false);
        if (spoken) {
          setSelectedArea(spoken);
          setCustomArea(spoken);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  }

  async function handleContinue() {
    const areaToSave = customArea.trim() || selectedArea;
    await updateJourney({ destinationArea: areaToSave });
    navigate('arrival-stations');
  }

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader
        title="Destination Area"
        speakText={`In ${journey.destinationCity}, ${t(lang, 'whichAreaPrompt')}`}
        rightAction={
          <button
            type="button"
            onClick={handleVoiceArea}
            aria-label="Speak area name"
            className={`w-[44px] h-[44px] rounded-full flex items-center justify-center ${
              listening ? 'bg-light-error text-light-on-error animate-pulse' : 'bg-light-primary text-light-on-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              mic
            </span>
          </button>
        }
      />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div>
          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary block">
            Destination: {journey.destinationCity}
          </span>
          <h1 className="font-headline text-headline-lg">{t(lang, 'whichAreaPrompt')}</h1>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          {[...areas, 'Other Location'].map((area) => {
            const isSel = area === selectedArea;
            return (
              <button
                key={area}
                type="button"
                onClick={() => {
                  setSelectedArea(area);
                  if (area !== 'Other Location') setCustomArea(area);
                  else setCustomArea('');
                }}
                className={
                  isSel
                    ? 'min-h-[56px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-headline text-title-md text-left flex items-center justify-between'
                    : 'min-h-[56px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant font-headline text-title-md text-left flex items-center justify-between hover:border-light-primary'
                }
              >
                <span className="truncate">{area}</span>
                {isSel && (
                  <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleVoiceArea}
          className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-md p-gutter-sm flex items-center gap-gutter-sm text-left"
        >
          <span className="material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
            mic
          </span>
          <span className="font-body text-body-md">{listening ? t(lang, 'listening') : t(lang, 'areaHint')}</span>
        </button>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg">Enter your area or nearby landmark</span>
          <input
            type="text"
            value={customArea}
            onChange={(e) => setCustomArea(e.target.value)}
            placeholder="e.g., Ameerpet Metro, KPHB"
            className="min-h-[52px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant font-body text-body-lg focus:border-light-primary"
          />
        </label>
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
