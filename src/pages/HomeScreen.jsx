import React, { useState } from 'react';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function HomeScreen() {
  const { journey, navigate, speak, analyzeUtterance, updateJourney } = useTravel();
  const lang = journey.language;
  const [typedQuery, setTypedQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleTypedSubmit(e) {
    e.preventDefault();
    if (!typedQuery.trim()) return;
    setSubmitting(true);
    await analyzeUtterance(typedQuery.trim());
    setSubmitting(false);
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Bar */}
      <header className="px-gutter-md pt-gutter-lg pb-gutter-sm flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-[44px] h-[44px] rounded-xl bg-light-primary flex items-center justify-center text-light-on-primary font-headline text-label-lg shrink-0">
            TM
          </div>
          <div>
            <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary block leading-tight">
              TravelMitra
            </span>
            <button
              type="button"
              onClick={() => navigate('departure-stations')}
              className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                location_on
              </span>
              <span>{journey.departureCity}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => navigate('language')}
            aria-label="Change language"
            className="min-h-[44px] px-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center gap-1 font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
              translate
            </span>
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={() => speak(t(lang, 'homeGreeting'))}
            aria-label="Read greeting aloud"
            className="w-[44px] h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              volume_up
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('help')}
            aria-label="Help for elderly users"
            className="w-[44px] h-[44px] rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              help
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-gutter-md flex flex-col gap-gutter-md pb-gutter-sm">
        {/* Friendly Greeting in Selected Language */}
        <section className="pt-gutter-xs">
          <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary mb-1">
            {t(lang, 'tagline')}
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t(lang, 'homeGreeting')}
          </h1>
        </section>

        {/* Prominent Central Microphone Card */}
        <section className="bg-light-primary text-light-on-primary rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              speak(t(lang, 'voiceAskWhere'));
              navigate('voice');
            }}
            aria-label={t(lang, 'speakButtonTitle')}
            className="w-[100px] h-[100px] rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center border-4 border-light-secondary-container hover:scale-105 transition-transform"
          >
            <span className="material-symbols-outlined text-[50px]" aria-hidden="true">
              mic
            </span>
          </button>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-light-on-primary">
              {t(lang, 'speakButtonTitle')}
            </span>
            <span className="font-body text-body-md text-light-on-primary-container">
              {t(lang, 'speakButtonSub')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('language-preview')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary font-label text-label-sm min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              volume_up
            </span>
            <span>Preview Voice Languages</span>
          </button>
        </section>

        {/* Accessible Manual Text Input Option right on Home */}
        <form onSubmit={handleTypedSubmit} className="flex gap-gutter-xs items-stretch">
          <label htmlFor="homeTextQuery" className="sr-only">
            {t(lang, 'typeInsteadPlaceholder')}
          </label>
          <input
            id="homeTextQuery"
            type="text"
            value={typedQuery}
            onChange={(e) => setTypedQuery(e.target.value)}
            placeholder={t(lang, 'typeInsteadPlaceholder')}
            className="flex-1 min-h-[52px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-light-primary"
          />
          <button
            type="submit"
            disabled={submitting || !typedQuery.trim()}
            className="min-h-[52px] px-gutter-md rounded-md bg-light-secondary text-light-on-secondary font-label text-label-lg disabled:opacity-50"
          >
            {submitting ? '...' : t(lang, 'typeSubmitBtn')}
          </button>
        </form>

        {/* Interactive Quick-Try Examples (Auto Language Detection) */}
        <section aria-label="Try interactive voice examples" className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Try an example (auto-detects Telugu, Hindi, Tamil &amp; more):
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => analyzeUtterance('Vijayawada nunchi Hyderabad vellali')}
              className="px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:opacity-90"
            >
              &quot;Vijayawada nunchi Hyderabad vellali&quot; (Telugu)
            </button>
            <button
              type="button"
              onClick={() => analyzeUtterance('मुझे विजयवाड़ा से हैदराबाद जाना है')}
              className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm hover:border-light-primary"
            >
              &quot;विजयवाड़ा से हैदराबाद जाना है&quot; (Hindi)
            </button>
            <button
              type="button"
              onClick={() => analyzeUtterance('I want to go to Guntur')}
              className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm hover:border-light-primary"
            >
              &quot;I want to go to Guntur&quot; (Disambiguation)
            </button>
          </div>
        </section>

        {/* Action Cards Grid (responsive 2-col on tablet/desktop, 1-col on mobile) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm" aria-label="Quick actions">
          <button
            type="button"
            onClick={() => {
              updateJourney({ transportType: 'train' });
              navigate('train-results');
            }}
            className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md">
              <span className="w-[48px] h-[48px] rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                  train
                </span>
              </span>
              <div>
                <span className="font-headline text-title-lg block">{t(lang, 'findTrain')}</span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  {t(lang, 'findTrainSub')}
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-outline" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              updateJourney({ transportType: 'bus' });
              navigate('bus-results');
            }}
            className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary rounded-md p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md">
              <span className="w-[48px] h-[48px] rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                  directions_bus
                </span>
              </span>
              <div>
                <span className="font-headline text-title-lg block">{t(lang, 'findBus')}</span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  {t(lang, 'findBusSub')}
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-outline" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('departure-stations')}
            className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md">
              <span className="w-[48px] h-[48px] rounded-md bg-light-surface-container-low text-light-tertiary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                  my_location
                </span>
              </span>
              <div>
                <span className="font-headline text-title-lg block">{t(lang, 'findNearby')}</span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  {t(lang, 'findNearbySub')}
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-outline" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('language')}
            className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md">
              <span className="w-[48px] h-[48px] rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                  translate
                </span>
              </span>
              <div>
                <span className="font-headline text-title-lg block">Choose Language</span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Switch among 10 Indian languages
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-outline" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>
      </main>
    </div>
  );
}
