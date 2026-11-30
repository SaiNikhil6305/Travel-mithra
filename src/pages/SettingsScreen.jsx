import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { getLangMeta, t } from '../data/languages.js';

export default function SettingsScreen() {
  const { journey, apiStatus, prefs, setPrefs, navigate, speak } = useTravel();
  const lang = journey.language;
  const langMeta = getLangMeta(lang);

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader title={t(lang, 'navSettings')} onBack={() => navigate('home')} />

      <main className="flex-1 flex flex-col gap-gutter-md">
        {/* Language Setting */}
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Selected Language</span>
            <span className="font-headline text-title-lg">
              {langMeta.native} ({langMeta.en})
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('language')}
            className="min-h-[44px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
          >
            Change
          </button>
        </section>

        {/* Elderly Accessibility Controls */}
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg">Accessibility &amp; Voice</h2>

          <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div>
              <span className="font-headline text-title-md block">Extra Large Text Mode</span>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Increases all font sizes for easier reading
              </span>
            </div>
            <input
              type="checkbox"
              checked={prefs.largeText}
              onChange={(e) => setPrefs((p) => ({ ...p, largeText: e.target.checked }))}
              className="w-6 h-6 rounded text-light-primary"
            />
          </label>

          <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div>
              <span className="font-headline text-title-md block">High Contrast Dark Mode</span>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Dark background for low-glare reading
              </span>
            </div>
            <input
              type="checkbox"
              checked={prefs.darkMode}
              onChange={(e) => setPrefs((p) => ({ ...p, darkMode: e.target.checked }))}
              className="w-6 h-6 rounded text-light-primary"
            />
          </label>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex justify-between">
              <span className="font-headline text-title-md">Voice Speaking Speed</span>
              <span className="font-mono text-mono-md">{prefs.speechRate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.75"
              max="1.2"
              step="0.05"
              value={prefs.speechRate}
              onChange={(e) => setPrefs((p) => ({ ...p, speechRate: Number(e.target.value) }))}
              className="w-full"
            />
            <button
              type="button"
              onClick={() => speak(t(lang, 'homeGreeting'))}
              className="self-start min-h-[40px] px-gutter-md rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
            >
              Test Voice Speed
            </button>
          </div>
        </section>

        {/* Backend API Configuration Status (Secure: keys never stored or exposed in browser) */}
        <section className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-title-lg">Backend Service Status</h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            API keys are kept strictly on the backend server via <code>.env</code> and are never exposed to the browser.
          </p>

          <ul className="flex flex-col gap-gutter-xs font-body text-body-md">
            <li className="flex justify-between">
              <span>OpenAI Whisper STT:</span>
              <span className="font-label text-label-sm">
                {apiStatus.whisperConfigured ? 'Connected' : 'Not Configured (Browser Speech Fallback)'}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Multilingual AI NLU:</span>
              <span className="font-label text-label-sm">
                {apiStatus.llmConfigured ? 'OpenAI + Local NLU' : 'Built-in 10-Language Local NLU'}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Multilingual TTS:</span>
              <span className="font-label text-label-sm">
                {apiStatus.ttsConfigured ? 'OpenAI TTS' : 'Device SpeechSynthesis + Visual Fallback'}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Transport Data Source:</span>
              <span className="font-label text-label-sm">
                {apiStatus.transportApiConfigured ? 'Live API Connected' : 'Demonstration / Sample Data'}
              </span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
