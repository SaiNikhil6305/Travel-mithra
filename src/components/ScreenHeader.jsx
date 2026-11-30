import React from 'react';
import { useTravel } from '../context/TravelContext.jsx';

export default function ScreenHeader({
  title,
  onBack,
  speakText,
  rightAction,
  titleColorClass = 'text-light-primary dark:text-dark-primary',
}) {
  const { goBack, speak, repeatLast } = useTravel();

  const handleBack = onBack || goBack;

  return (
    <header className="flex items-center justify-between px-gutter-md pt-gutter-md pb-gutter-xs gap-gutter-sm">
      <button
        type="button"
        onClick={handleBack}
        aria-label="Go back"
        className="w-[44px] h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0"
      >
        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
          arrow_back
        </span>
      </button>

      <span className={`font-headline text-title-lg truncate ${titleColorClass}`}>{title}</span>

      {rightAction ? (
        rightAction
      ) : (
        <button
          type="button"
          onClick={() => (speakText ? speak(speakText) : repeatLast())}
          aria-label="Read aloud"
          className="w-[44px] h-[44px] rounded-full bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            volume_up
          </span>
        </button>
      )}
    </header>
  );
}
