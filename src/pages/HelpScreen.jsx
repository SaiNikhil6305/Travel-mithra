import React from 'react';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { useTravel } from '../context/TravelContext.jsx';
import { t } from '../data/languages.js';

export default function HelpScreen() {
  const { journey, navigate, startDemoJourney, speak } = useTravel();
  const lang = journey.language;

  const steps = [
    {
      icon: 'mic',
      title: '1. Tap the Big Blue Microphone',
      desc: 'Speak naturally in Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, or English.',
    },
    {
      icon: 'location_on',
      title: '2. Confirm Your Area & Station',
      desc: 'Tell TravelMitra which area you want to reach (like Ameerpet) and it will suggest the best railway stations.',
    },
    {
      icon: 'train',
      title: '3. Choose Train or Bus',
      desc: 'Tap a large train or bus card to hear the timings read aloud clearly in your language.',
    },
  ];

  const helpSpeech = steps.map((s) => `${s.title}. ${s.desc}`).join(' ');

  return (
    <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md">
      <ScreenHeader title={t(lang, 'helpTitle')} onBack={() => navigate('home')} speakText={helpSpeech} />

      <main className="flex-1 flex flex-col gap-gutter-md">
        <div className="bg-light-secondary-container text-light-on-secondary-container rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-title-lg">Simple Guide for Everyone</h1>
            <p className="font-body text-body-md">No complicated forms. You can speak or tap big buttons.</p>
          </div>
          <button
            type="button"
            onClick={() => speak(helpSpeech)}
            aria-label="Listen to guide"
            className="w-[48px] h-[48px] rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              volume_up
            </span>
          </button>
        </div>

        <section className="flex flex-col gap-gutter-sm">
          {steps.map((s) => (
            <div
              key={s.title}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant rounded-lg p-gutter-md flex items-start gap-gutter-md"
            >
              <span className="w-[44px] h-[44px] rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  {s.icon}
                </span>
              </span>
              <div>
                <h2 className="font-headline text-title-md">{s.title}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Interactive End-to-End Sample Demonstration Journey */}
        <section className="bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-primary rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
            Try Sample Demonstration Journey
          </h2>
          <p className="font-body text-body-md">
            Walk through the Vijayawada → Hyderabad (Ameerpet) journey step-by-step:
          </p>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => startDemoJourney('te')}
              className="min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
            >
              తెలుగు (Telugu Demo)
            </button>
            <button
              type="button"
              onClick={() => startDemoJourney('hi')}
              className="min-h-[48px] rounded-md bg-light-secondary text-light-on-secondary font-label text-label-md"
            >
              हिन्दी (Hindi Demo)
            </button>
            <button
              type="button"
              onClick={() => startDemoJourney('ta')}
              className="min-h-[48px] rounded-md bg-light-surface-container-lowest border border-light-primary text-light-primary font-label text-label-md"
            >
              தமிழ் (Tamil Demo)
            </button>
            <button
              type="button"
              onClick={() => startDemoJourney('en')}
              className="min-h-[48px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md"
            >
              English Demo
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
