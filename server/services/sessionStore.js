import crypto from 'node:crypto';

const sessions = new Map();
const MAX_SESSIONS = 5000;

function evictOldestIfNeeded() {
  if (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (oldestKey) sessions.delete(oldestKey);
  }
}

function defaultState() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return {
    language: 'en',
    departureCity: 'Vijayawada',
    departureCityId: 'vijayawada',
    departureStation: null,
    destinationCity: 'Hyderabad',
    destinationCityId: 'hyderabad',
    destinationArea: 'Ameerpet',
    arrivalStation: null,
    travelDate: tomorrow,
    transportType: 'train',
    selectedOption: null,
    conversationHistory: [],
    myJourneys: [],
    updatedAt: new Date().toISOString(),
  };
}

export function getOrCreateSession(sessionId) {
  if (typeof sessionId === 'string' && sessions.has(sessionId)) {
    return { sessionId, state: sessions.get(sessionId) };
  }
  evictOldestIfNeeded();
  const newId = crypto.randomUUID();
  const state = defaultState();
  sessions.set(newId, state);
  return { sessionId: newId, state };
}

export function updateSession(sessionId, patch) {
  const { sessionId: id, state } = getOrCreateSession(sessionId);
  const allowedFields = [
    'language',
    'departureCity',
    'departureCityId',
    'departureStation',
    'destinationCity',
    'destinationCityId',
    'destinationArea',
    'arrivalStation',
    'travelDate',
    'transportType',
    'selectedOption',
  ];
  for (const key of allowedFields) {
    if (patch[key] !== undefined) {
      state[key] = patch[key];
    }
  }
  state.updatedAt = new Date().toISOString();
  sessions.set(id, state);
  return { sessionId: id, state };
}

export function resetSessionJourney(sessionId) {
  const { sessionId: id, state } = getOrCreateSession(sessionId);
  const preservedLang = state.language;
  const preservedJourneys = state.myJourneys;
  const fresh = defaultState();
  fresh.language = preservedLang;
  fresh.myJourneys = preservedJourneys;
  sessions.set(id, fresh);
  return { sessionId: id, state: fresh };
}

export function addSavedJourney(sessionId, journey) {
  const { sessionId: id, state } = getOrCreateSession(sessionId);
  const entry = {
    ...journey,
    id: journey.id || `TM-${Math.floor(100000 + Math.random() * 900000)}`,
    savedAt: new Date().toISOString(),
    isDemonstration: true,
  };
  state.myJourneys = [entry, ...state.myJourneys.filter((j) => j.id !== entry.id)].slice(0, 25);
  state.updatedAt = new Date().toISOString();
  sessions.set(id, state);
  return entry;
}

export function removeSavedJourney(sessionId, journeyId) {
  const { sessionId: id, state } = getOrCreateSession(sessionId);
  const before = state.myJourneys.length;
  state.myJourneys = state.myJourneys.filter((j) => j.id !== journeyId);
  sessions.set(id, state);
  return state.myJourneys.length < before;
}
