import React from 'react';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function SplashScreen() {
  const { navigate, journey } = useTravel();
  const lang = journey.language;

  return (
    <div className="flex-1 flex flex-col justify-between p-gutter-lg min-h-[760px]">
      <div className="flex items-center justify-between">
        <span className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
          Civic Transit Assistant
        </span>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-label text-label-sm text-light-primary dark:text-dark-primary px-gutter-sm py-1"
        >
          Skip
        </button>
      </div>

      <main className="flex flex-col items-center text-center gap-gutter-lg my-auto py-gutter-xl">
        {/* TravelMitra Logo: Location Pin + Train Symbol */}
        <div className="w-[104px] h-[104px] rounded-xl bg-light-primary flex items-center justify-center shadow-sm">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path
              d="M32 8C21.5 8 13 16.5 13 27C13 40.5 32 56 32 56C32 56 51 40.5 51 27C51 16.5 42.5 8 32 8Z"
              fill="#FFFFFF"
            />
            <rect x="23" y="18" width="18" height="16" rx="4" fill="#004D99" />
            <rect x="26" y="21" width="12" height="6" rx="1.5" fill="#A0F399" />
            <circle cx="27" cy="31" r="1.5" fill="#FFFFFF" />
            <circle cx="37" cy="31" r="1.5" fill="#FFFFFF" />
          </svg>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile text-light-primary dark:text-dark-primary">
            TravelMitra
          </h1>
          <p className="font-headline text-title-lg text-light-secondary dark:text-dark-secondary">
            {t(lang, 'tagline')}
          </p>
        </div>

        {/* Simple Train, Bus, and Location Pin Illustration Row */}
        <div className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-around gap-gutter-sm">
          <div className="flex flex-col items-center gap-gutter-xs">
            <span className="w-[48px] h-[48px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                train
              </span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Trains
            </span>
          </div>
          <div className="flex flex-col items-center gap-gutter-xs">
            <span className="w-[48px] h-[48px] rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                directions_bus
              </span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Buses
            </span>
          </div>
          <div className="flex flex-col items-center gap-gutter-xs">
            <span className="w-[48px] h-[48px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                location_on
              </span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Stations
            </span>
          </div>
        </div>

        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
          Voice-first train and bus search designed for simplicity and comfort.
        </p>
      </main>

      <footer className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('language')}
          className="w-full min-h-[56px] rounded-full bg-light-primary text-light-on-primary font-headline text-title-lg flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container"
        >
          <span>Get Started</span>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}
