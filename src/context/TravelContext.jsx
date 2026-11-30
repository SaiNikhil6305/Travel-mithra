import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setRomanizedScriptMode, t } from '../data/languages.js';
import { speakText, stopSpeaking } from '../utils/voice.js';

const TravelContext = createContext(null);

const DEFAULT_DATE = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export function TravelProvider({ children }) {
  const [screen, setScreen] = useState('home');
  const [history, setHistory] = useState([]);
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() => {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch {
      return false;
    }
  });
  const [sessionId, setSessionId] = useState(() => {
    try {
      return sessionStorage.getItem('tm_session_id') || '';
    } catch {
      return '';
    }
  });

  const [journey, setJourney] = useState({
    language: 'en',
    departureCity: 'Vijayawada',
    departureCityId: 'vijayawada',
    departureStation: { code: 'BZA', name: 'Vijayawada Junction', distanceKm: 2.4 },
    destinationCity: 'Hyderabad',
    destinationCityId: 'hyderabad',
    destinationArea: 'Ameerpet',
    arrivalStation: { code: 'SC', name: 'Secunderabad Junction' },
    travelDate: DEFAULT_DATE,
    transportType: 'train',
    selectedOption: null,
  });

  const [speechState, setSpeechState] = useState({
    recognizedText: '',
    detectedLanguage: 'en',
    interpretedMeaning: '',
    disambiguation: null,
    engine: 'multilingual-local-nlu',
  });

  const [myJourneys, setMyJourneys] = useState([]);
  const [latestConfirmation, setLatestConfirmation] = useState(null);
  const [apiStatus, setApiStatus] = useState({
    whisperConfigured: false,
    llmConfigured: false,
    ttsConfigured: false,
    transportApiConfigured: false,
    demoMode: true,
  });

  const [prefs, setPrefs] = useState({
    largeText: false,
    darkMode: false,
    speechRate: 0.95,
    autoSpeak: true,
    romanizedScript: false,
  });

  // Sync Romanized (-ish) script mode synchronously before children render
  setRomanizedScriptMode(prefs.romanizedScript);

  const [lastSpoken, setLastSpoken] = useState('');
  const [ttsNotice, setTtsNotice] = useState('');
  const [errorInfo, setErrorInfo] = useState(null);

  const apiFetch = useCallback(
    async (url, options = {}) => {
      const headers = {
        ...(options.headers || {}),
      };
      if (sessionId) {
        headers['x-travelmitra-session'] = sessionId;
      }
      const res = await fetch(url, { ...options, headers });
      const returnedSid = res.headers.get('x-travelmitra-session');
      if (returnedSid && returnedSid !== sessionId) {
        setSessionId(returnedSid);
        try {
          sessionStorage.setItem('tm_session_id', returnedSid);
        } catch {
          // ignore
        }
      }
      return res;
    },
    [sessionId],
  );

  // Sync dark mode and large text classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');

    if (prefs.largeText) root.classList.add('tm-large-text');
    else root.classList.remove('tm-large-text');
  }, [prefs.darkMode, prefs.largeText]);

  // Listen for PWA install prompt (beforeinstallprompt)
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    const onAppInstalled = () => {
      setInstallPromptEvent(null);
      setIsStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const triggerInstallApp = useCallback(async () => {
    if (!installPromptEvent) return { prompted: false };
    installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;
    if (choice?.outcome === 'accepted') {
      setInstallPromptEvent(null);
    }
    return { prompted: true, outcome: choice?.outcome };
  }, [installPromptEvent]);

  // Initial status and session load
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [statusRes, sessRes] = await Promise.all([
          fetch('/api/config/status'),
          apiFetch('/api/session'),
        ]);
        if (!active) return;
        if (statusRes.ok) {
          const st = await statusRes.json();
          setApiStatus(st);
        }
        if (sessRes.ok) {
          const data = await sessRes.json();
          if (data.state) {
            setJourney((prev) => ({
              ...prev,
              language: data.state.language || prev.language,
              departureCity: data.state.departureCity || prev.departureCity,
              departureCityId: data.state.departureCityId || prev.departureCityId,
              destinationCity: data.state.destinationCity || prev.destinationCity,
              destinationCityId: data.state.destinationCityId || prev.destinationCityId,
              destinationArea: data.state.destinationArea || prev.destinationArea,
              travelDate: data.state.travelDate || prev.travelDate,
              transportType: data.state.transportType || prev.transportType,
            }));
            setMyJourneys(data.state.myJourneys || []);
          }
        }
      } catch {
        // Offline / server unavailable graceful handling
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = useCallback(
    (nextScreen, { pushHistory = true } = {}) => {
      stopSpeaking();
      setTtsNotice('');
      if (pushHistory && nextScreen !== screen) {
        setHistory((prev) => [...prev.slice(-15), screen]);
      }
      setScreen(nextScreen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [screen],
  );

  const goBack = useCallback(() => {
    stopSpeaking();
    setTtsNotice('');
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setScreen(prev);
    } else {
      setScreen('home');
    }
  }, [history]);

  const updateJourney = useCallback(
    async (patch) => {
      setJourney((prev) => ({ ...prev, ...patch }));
      try {
        await apiFetch('/api/session', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
      } catch {
        // Keep local state resilient
      }
    },
    [apiFetch],
  );

  const setLanguage = useCallback(
    (langCode) => {
      updateJourney({ language: langCode });
    },
    [updateJourney],
  );

  const speak = useCallback(
    async (text, overrideLang) => {
      const targetLang = overrideLang || journey.language;
      setLastSpoken(text);
      const result = await speakText({
        text,
        language: targetLang,
        speed: prefs.speechRate,
        ttsConfigured: apiStatus.ttsConfigured,
      });
      if (!result.ok && result.fallbackNotice) {
        setTtsNotice(result.fallbackNotice);
      } else {
        setTtsNotice('');
      }
      return result;
    },
    [apiStatus.ttsConfigured, journey.language, prefs.speechRate],
  );

  const repeatLast = useCallback(() => {
    const fallbackText = t(journey.language, 'homeGreeting');
    speak(lastSpoken || fallbackText);
  }, [journey.language, lastSpoken, speak]);

  const analyzeUtterance = useCallback(
    async (rawText) => {
      try {
        const res = await apiFetch('/api/assistant/understand', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: rawText,
            currentLanguage: journey.language,
          }),
        });
        if (!res.ok) {
          throw new Error('Understanding service returned an error.');
        }
        const data = await res.json();
        if (!data.understood) {
          setErrorInfo({
            code: data.errorCode || 'UNCLEAR_SPEECH',
            recognizedText: rawText,
            message: t(journey.language, 'unclearSpeechMsg'),
            retryScreen: 'voice',
          });
          navigate('error-recovery');
          return data;
        }

        const dep = data.departureCity || journey.departureCity;
        const dest = data.destinationCity || journey.destinationCity;
        const meaning =
          data.departureCity && data.destinationCity
            ? `${dep} → ${dest}`
            : data.destinationCity
              ? `To ${dest}`
              : data.destinationArea
                ? `Area: ${data.destinationArea}`
                : rawText;

        setSpeechState({
          recognizedText: data.recognizedText,
          detectedLanguage: data.detectedLanguage || journey.language,
          interpretedMeaning: meaning,
          disambiguation: data.disambiguation || null,
          engine: data.engine,
        });

        const patch = {};
        if (data.detectedLanguage) patch.language = data.detectedLanguage;
        if (data.departureCity) {
          patch.departureCity = data.departureCity;
          patch.departureCityId = data.departureCityId;
        }
        if (data.destinationCity) {
          patch.destinationCity = data.destinationCity;
          patch.destinationCityId = data.destinationCityId;
        }
        if (data.destinationArea) patch.destinationArea = data.destinationArea;
        if (data.transportType) patch.transportType = data.transportType;
        if (data.travelDate) patch.travelDate = data.travelDate;
        await updateJourney(patch);

        navigate('speech-detection');
        return data;
      } catch {
        setErrorInfo({
          code: 'NETWORK_ERROR',
          recognizedText: rawText,
          message: 'Connection issue while understanding your request. Please check your internet or use manual selection.',
          retryScreen: 'home',
        });
        navigate('error-recovery');
        return null;
      }
    },
    [apiFetch, journey.departureCity, journey.destinationCity, journey.language, navigate, updateJourney],
  );

  const confirmAndSaveJourney = useCallback(async () => {
    const opt = journey.selectedOption;
    if (!opt) return null;
    const isTrain = journey.transportType === 'train';
    const payload = {
      transportType: journey.transportType,
      title: isTrain ? `${opt.trainName} (${opt.trainNumber})` : opt.operator,
      subtitle: isTrain ? `Classes: ${(opt.classes || []).join(', ')}` : opt.busType,
      from: isTrain ? opt.departureStation : opt.departureLocation,
      to: isTrain ? opt.arrivalStation : opt.arrivalLocation,
      date: journey.travelDate,
      departureTime: opt.departureTime,
      arrivalTime: opt.arrivalTime,
      duration: opt.duration,
      fare: opt.sampleFare,
      language: journey.language,
    };

    try {
      const res = await apiFetch('/api/journeys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setLatestConfirmation(data.journey);
        setMyJourneys((prev) => [data.journey, ...prev.filter((j) => j.id !== data.journey.id)]);
        return data.journey;
      }
    } catch {
      // fallback local entry
    }
    const localEntry = {
      ...payload,
      id: `TM-${Math.floor(100000 + Math.random() * 900000)}`,
      savedAt: new Date().toISOString(),
      isDemonstration: true,
    };
    setLatestConfirmation(localEntry);
    setMyJourneys((prev) => [localEntry, ...prev]);
    return localEntry;
  }, [apiFetch, journey]);

  const deleteSavedJourney = useCallback(
    async (id) => {
      setMyJourneys((prev) => prev.filter((j) => j.id !== id));
      try {
        await apiFetch(`/api/journeys/${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch {
        // ignore
      }
    },
    [apiFetch],
  );

  const startDemoJourney = useCallback(
    async (langCode = 'te') => {
      await updateJourney({
        language: langCode,
        departureCity: 'Vijayawada',
        departureCityId: 'vijayawada',
        departureStation: { code: 'BZA', name: 'Vijayawada Junction', distanceKm: 2.4 },
        destinationCity: 'Hyderabad',
        destinationCityId: 'hyderabad',
        destinationArea: 'Ameerpet',
        arrivalStation: { code: 'SC', name: 'Secunderabad Junction' },
        travelDate: DEFAULT_DATE,
        transportType: 'train',
      });
      const sampleUtterance =
        langCode === 'te'
          ? 'విజయవాడ నుండి హైదరాబాద్ వెళ్ళాలి'
          : langCode === 'hi'
            ? 'विजयवाड़ा से हैदराबाद जाना है'
            : langCode === 'ta'
              ? 'விஜயவாடா இருந்து ஹைதராபாத் போகணும்'
              : 'I want to travel from Vijayawada to Hyderabad';
      setSpeechState({
        recognizedText: sampleUtterance,
        detectedLanguage: langCode,
        interpretedMeaning: 'Vijayawada → Hyderabad',
        disambiguation: null,
        engine: 'demonstration-guided',
      });
      navigate('speech-detection');
    },
    [navigate, updateJourney],
  );

  const value = {
    screen,
    navigate,
    goBack,
    journey,
    updateJourney,
    setLanguage,
    speechState,
    setSpeechState,
    myJourneys,
    latestConfirmation,
    confirmAndSaveJourney,
    deleteSavedJourney,
    apiStatus,
    prefs,
    setPrefs,
    speak,
    repeatLast,
    stopSpeaking,
    ttsNotice,
    setTtsNotice,
    errorInfo,
    setErrorInfo,
    analyzeUtterance,
    startDemoJourney,
    apiFetch,
    canInstallApp: Boolean(installPromptEvent),
    isStandalone,
    triggerInstallApp,
  };

  return <TravelContext.Provider value={value}>{children}</TravelContext.Provider>;
}

export function useTravel() {
  const ctx = useContext(TravelContext);
  if (!ctx) throw new Error('useTravel must be used inside TravelProvider');
  return ctx;
}
