import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

describe('TravelMitra Frontend', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    globalThis.fetch = vi.fn((url) => {
      if (String(url).includes('/api/config/status')) {
        return Promise.resolve({
          ok: true,
          headers: new Headers(),
          json: () =>
            Promise.resolve({
              whisperConfigured: false,
              llmConfigured: false,
              ttsConfigured: false,
              transportApiConfigured: false,
              demoMode: true,
            }),
        });
      }
      if (String(url).includes('/api/session')) {
        return Promise.resolve({
          ok: true,
          headers: new Headers({ 'x-travelmitra-session': 'test-session-123' }),
          json: () =>
            Promise.resolve({
              sessionId: 'test-session-123',
              state: {
                language: 'en',
                departureCity: 'Vijayawada',
                departureCityId: 'vijayawada',
                destinationCity: 'Hyderabad',
                destinationCityId: 'hyderabad',
                destinationArea: 'Ameerpet',
                travelDate: '2026-11-30',
                transportType: 'train',
                myJourneys: [],
              },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        headers: new Headers(),
        json: () => Promise.resolve({}),
      });
    });
  });

  it('starts in English on the interactive website and allows switching among all 10 languages', async () => {
    render(<App />);
    // Starts directly on Home in English
    expect(await screen.findByText('Speak to TravelMitra')).toBeInTheDocument();
    expect(screen.getByText('Find a Train')).toBeInTheDocument();
    expect(screen.getByText('Find a Bus')).toBeInTheDocument();
    expect(screen.getByText('Find Nearby Stations')).toBeInTheDocument();

    // Open the 10-language selector screen
    fireEvent.click(screen.getByText('Choose Language'));
    expect(await screen.findByText('తెలుగు')).toBeInTheDocument();
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();
    expect(screen.getByText('தமிழ்')).toBeInTheDocument();
    expect(screen.getByText('ಕನ್ನಡ')).toBeInTheDocument();
    expect(screen.getByText('മലയാളം')).toBeInTheDocument();
    expect(screen.getByText('मराठी')).toBeInTheDocument();
    expect(screen.getByText('বাংলা')).toBeInTheDocument();
    expect(screen.getByText('ગુજરાતી')).toBeInTheDocument();
    expect(screen.getByText('ਪੰਜਾਬੀ')).toBeInTheDocument();

    // Switch to Telugu and continue back to Home
    fireEvent.click(screen.getByText('తెలుగు'));
    fireEvent.click(screen.getByText('కొనసాగించు'));

    expect(await screen.findByText('TravelMitra తో మాట్లాడండి')).toBeInTheDocument();

    // Switch to Tenglish via the top-bar script toggle
    fireEvent.click(screen.getByText('Tenglish'));
    expect(await screen.findByText('TravelMitra tho Matladandi')).toBeInTheDocument();
  });
});
