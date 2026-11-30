import React from 'react';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, LANGUAGES, ROMANIZED_NAMES, t } from '../data/languages.js';

export default function AppShell({ children, showBottomNav = false }) {
  const {
    screen,
    navigate,
    journey,
    setLanguage,
    updateJourney,
    prefs,
    setPrefs,
    ttsNotice,
    setTtsNotice,
  } = useTravel();

  const lang = journey.language;
  const langMeta = getLangMeta(lang);
  const romanLabel = ROMANIZED_NAMES[lang] || 'English Script';

  const navItems = [
    { id: 'home', icon: 'home', label: t(lang, 'navHome') },
    { id: 'my-journeys', icon: 'luggage', label: t(lang, 'navJourneys') },
    { id: 'help', icon: 'help', label: t(lang, 'navHelp') },
    { id: 'settings', icon: 'settings', label: t(lang, 'navSettings') },
  ];

  return (
    <div className="min-h-screen bg-light-surface-container-low dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Top Website Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 backdrop-blur border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-sm sm:px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-gutter-sm text-left focus:outline-none min-w-0"
          >
            <div className="w-[40px] h-[40px] rounded-xl bg-light-primary flex items-center justify-center shrink-0 shadow-sm">
              <svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path
                  d="M32 8C21.5 8 13 16.5 13 27C13 40.5 32 56 32 56C32 56 51 40.5 51 27C51 16.5 42.5 8 32 8Z"
                  fill="#FFFFFF"
                />
                <rect x="23" y="18" width="18" height="16" rx="4" fill="#004D99" />
                <rect x="26" y="21" width="12" height="6" rx="1.5" fill="#A0F399" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary block leading-tight truncate">
                TravelMitra
              </span>
              <span className="hidden sm:block font-label text-label-sm text-light-secondary dark:text-dark-secondary leading-tight truncate">
                {t(lang, 'tagline')}
              </span>
            </div>
          </button>

          {/* Desktop Website Navigation */}
          <nav aria-label="Primary website navigation" className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'home'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              {t(lang, 'navHome')}
            </button>
            <button
              type="button"
              onClick={() => navigate('voice')}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'voice'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              Voice
            </button>
            <button
              type="button"
              onClick={() => {
                updateJourney({ transportType: 'train' });
                navigate('train-results');
              }}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'train-results'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              Trains
            </button>
            <button
              type="button"
              onClick={() => {
                updateJourney({ transportType: 'bus' });
                navigate('bus-results');
              }}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'bus-results'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              Buses
            </button>
            <button
              type="button"
              onClick={() => navigate('my-journeys')}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'my-journeys'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              {t(lang, 'navJourneys')}
            </button>
            <button
              type="button"
              onClick={() => navigate('help')}
              className={`px-3 py-2 rounded-full font-label text-label-sm transition-colors ${
                screen === 'help'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              {t(lang, 'navHelp')}
            </button>
          </nav>

          {/* Language Switcher + Native/Tanglish/Tenglish Script Toggle */}
          <div className="flex items-center gap-gutter-xs shrink-0">
            {lang !== 'en' && (
              <div
                role="group"
                aria-label="Script style toggle"
                className="inline-flex items-center rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, romanizedScript: false }))}
                  aria-pressed={!prefs.romanizedScript}
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors ${
                    !prefs.romanizedScript
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {langMeta.native}
                </button>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, romanizedScript: true }))}
                  aria-pressed={prefs.romanizedScript}
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors ${
                    prefs.romanizedScript
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {romanLabel}
                </button>
              </div>
            )}

            <label htmlFor="headerLangSelect" className="sr-only">
              Select website language
            </label>
            <select
              id="headerLangSelect"
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Website language"
              className="min-h-[40px] max-w-[136px] sm:max-w-none px-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer truncate"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.en})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Responsive Website Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-0 sm:px-gutter-md py-0 sm:py-gutter-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        {/* Main Interactive Content Column */}
        <div className="lg:col-span-8 w-full min-h-[calc(100vh-65px)] sm:min-h-[680px] sm:rounded-xl sm:border sm:border-light-outline-variant sm:dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex flex-col justify-between shadow-sm overflow-hidden">
          {ttsNotice && (
            <div
              role="status"
              className="mx-gutter-md mt-gutter-sm p-gutter-sm rounded-md bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container flex items-start justify-between gap-gutter-sm text-body-md"
            >
              <div className="flex items-start gap-gutter-xs">
                <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                  info
                </span>
                <span>{ttsNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setTtsNotice('')}
                aria-label="Dismiss voice notice"
                className="p-1 font-label text-label-sm underline shrink-0"
              >
                OK
              </button>
            </div>
          )}

          <div className="flex-1 flex flex-col">{children}</div>

          {showBottomNav && (
            <nav
              aria-label="Bottom navigation"
              className="md:hidden mx-gutter-md my-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full p-gutter-xs flex items-center justify-between"
            >
              {navItems.map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={
                      active
                        ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm min-h-[44px]'
                        : 'inline-flex flex-col items-center justify-center px-gutter-sm py-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary min-h-[44px]'
                    }
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-sm leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Desktop Interactive Sidebar (hidden on mobile/tablet to keep mobile clean) */}
        <aside className="hidden lg:flex lg:col-span-4 w-full flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Current Trip Memory
                </h2>
                <p className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                  Active Language: {langMeta.native} ({langMeta.en})
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('language')}
                className="px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant font-label text-label-sm text-light-primary dark:text-dark-primary"
              >
                All 10
              </button>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-high rounded-md p-gutter-md flex flex-col gap-gutter-xs text-body-md">
              <div>
                <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">From: </span>
                <span>{journey.departureCity}</span>
                {journey.departureStation?.code && (
                  <span className="font-mono text-label-sm"> ({journey.departureStation.code})</span>
                )}
              </div>
              <div>
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">To: </span>
                <span>
                  {journey.destinationArea ? `${journey.destinationArea}, ` : ''}
                  {journey.destinationCity}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Date: </span>
                <span className="font-mono">{journey.travelDate}</span>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Mode: </span>
                <span className="capitalize">{journey.transportType}</span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('help')}
                className="min-h-[44px] px-gutter-md rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm flex items-center justify-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  play_circle
                </span>
                <span>Guided Telugu / Hindi Demo</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('language-preview')}
                className="min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-label text-label-sm flex items-center justify-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  volume_up
                </span>
                <span>Preview 10 Languages</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm flex items-center justify-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  settings
                </span>
                <span>Accessibility &amp; Dark Mode</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
