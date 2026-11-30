import express from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { getPublicStatus } from '../config.js';
import { CITIES } from '../data/transitData.js';
import {
  findCityByIdOrName,
  findNearestStations,
  recommendArrivalStations,
  resolveCityCandidates,
} from '../services/geoService.js';
import { understandTravelUtterance } from '../services/nluService.js';
import { searchBuses, searchTrains } from '../services/searchService.js';
import {
  addSavedJourney,
  getOrCreateSession,
  removeSavedJourney,
  resetSessionJourney,
  updateSession,
} from '../services/sessionStore.js';
import { synthesizeSpeech, transcribeAudioWithWhisper } from '../services/speechService.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max audio clip
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('audio/') || file.mimetype === 'application/octet-stream') {
      cb(null, true);
    } else {
      const err = new Error('Only audio files are accepted for speech transcription.');
      err.statusCode = 400;
      cb(err);
    }
  },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many voice or AI requests. Please wait a moment and try again.' },
});

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many search requests. Please wait a moment.' },
});

function getSessionIdFromReq(req) {
  return req.headers['x-travelmitra-session'] || req.query.sessionId || null;
}

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'TravelMitra API', timestamp: new Date().toISOString() });
});

router.get('/config/status', (_req, res) => {
  res.json(getPublicStatus());
});

router.get('/session', (req, res) => {
  const { sessionId, state } = getOrCreateSession(getSessionIdFromReq(req));
  res.setHeader('x-travelmitra-session', sessionId);
  res.json({ sessionId, state });
});

const stationRefSchema = z.object({
  code: z.string().max(16).optional(),
  name: z.string().max(160),
  distanceKm: z.number().min(0).max(5000).optional(),
  reason: z.string().max(240).optional(),
}).nullable();

const sessionPatchSchema = z.object({
  language: z.enum(['te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'en']).optional(),
  departureCity: z.string().max(120).optional(),
  departureCityId: z.string().max(64).optional(),
  departureStation: stationRefSchema.optional(),
  destinationCity: z.string().max(120).optional(),
  destinationCityId: z.string().max(64).optional(),
  destinationArea: z.string().max(120).optional(),
  arrivalStation: stationRefSchema.optional(),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  transportType: z.enum(['train', 'bus']).optional(),
  selectedOption: z.record(z.unknown()).nullable().optional(),
});

router.patch('/session', (req, res) => {
  const parsed = sessionPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid session update payload.' });
  }
  const { sessionId, state } = updateSession(getSessionIdFromReq(req), parsed.data);
  res.setHeader('x-travelmitra-session', sessionId);
  return res.json({ sessionId, state });
});

router.post('/session/reset', (req, res) => {
  const { sessionId, state } = resetSessionJourney(getSessionIdFromReq(req));
  res.setHeader('x-travelmitra-session', sessionId);
  return res.json({ sessionId, state });
});

router.post('/speech/transcribe', aiLimiter, upload.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded.' });
    }
    const languageHint = typeof req.body?.language === 'string' ? req.body.language : undefined;
    const result = await transcribeAudioWithWhisper({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      filename: req.file.originalname,
      languageHint,
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

const synthesizeSchema = z.object({
  text: z.string().min(1).max(1000),
  language: z.enum(['te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'en']).optional(),
  speed: z.number().min(0.75).max(1.25).optional(),
});

router.post('/speech/synthesize', aiLimiter, async (req, res, next) => {
  try {
    const parsed = synthesizeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid speech synthesis request.' });
    }
    const result = await synthesizeSpeech(parsed.data);
    if (result.mode === 'audio_stream') {
      res.setHeader('Content-Type', result.contentType);
      return res.send(result.audioBuffer);
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

const understandSchema = z.object({
  text: z.string().max(500),
  currentLanguage: z.enum(['te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'en']).optional(),
});

router.post('/assistant/understand', aiLimiter, async (req, res, next) => {
  try {
    const parsed = understandSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid utterance payload.' });
    }
    const { sessionId, state } = getOrCreateSession(getSessionIdFromReq(req));
    const result = await understandTravelUtterance({
      text: parsed.data.text,
      currentLanguage: parsed.data.currentLanguage || state.language,
      context: state,
    });

    if (result.understood) {
      const patch = {};
      if (result.detectedLanguage) patch.language = result.detectedLanguage;
      if (result.departureCity) {
        patch.departureCity = result.departureCity;
        patch.departureCityId = result.departureCityId;
      }
      if (result.destinationCity) {
        patch.destinationCity = result.destinationCity;
        patch.destinationCityId = result.destinationCityId;
      }
      if (result.destinationArea) patch.destinationArea = result.destinationArea;
      if (result.transportType) patch.transportType = result.transportType;
      if (result.travelDate) patch.travelDate = result.travelDate;
      updateSession(sessionId, patch);
    }

    res.setHeader('x-travelmitra-session', sessionId);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.get('/cities', (_req, res) => {
  res.json({
    cities: CITIES.map((c) => ({
      id: c.id,
      name: c.name,
      state: c.state,
      areas: c.areas,
      busStand: c.busStand,
    })),
  });
});

router.post('/cities/resolve', (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query : '';
  const resolution = resolveCityCandidates(query);
  res.json({
    status: resolution.status,
    city: resolution.city
      ? { id: resolution.city.id, name: resolution.city.name, state: resolution.city.state, areas: resolution.city.areas }
      : null,
    candidates: resolution.candidates.map((c) => ({
      id: c.id,
      name: c.name,
      state: c.state,
      areas: c.areas,
    })),
  });
});

router.get('/stations/nearby', (req, res) => {
  const rawLat = req.query.lat !== undefined ? Number(req.query.lat) : undefined;
  const rawLng = req.query.lng !== undefined ? Number(req.query.lng) : undefined;
  const validCoords =
    rawLat !== undefined &&
    rawLng !== undefined &&
    Number.isFinite(rawLat) &&
    Number.isFinite(rawLng) &&
    rawLat >= -90 &&
    rawLat <= 90 &&
    rawLng >= -180 &&
    rawLng <= 180;
  const lat = validCoords ? rawLat : undefined;
  const lng = validCoords ? rawLng : undefined;
  const cityId = typeof req.query.city === 'string' ? req.query.city : undefined;
  const data = findNearestStations({ lat, lng, cityId });
  res.json(data);
});

router.get('/stations/arrival', (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city : 'hyderabad';
  const area = typeof req.query.area === 'string' ? req.query.area : '';
  const matched = findCityByIdOrName(city);
  const data = recommendArrivalStations({ cityId: matched?.id || city, area });
  res.json(data);
});

router.get('/search/trains', searchLimiter, (req, res) => {
  const from = typeof req.query.from === 'string' ? req.query.from : 'Vijayawada';
  const to = typeof req.query.to === 'string' ? req.query.to : 'Hyderabad';
  const date = typeof req.query.date === 'string' ? req.query.date : new Date().toISOString().slice(0, 10);
  const depWindow = typeof req.query.depWindow === 'string' ? req.query.depWindow : 'all';
  const arrWindow = typeof req.query.arrWindow === 'string' ? req.query.arrWindow : 'all';
  const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'departure';
  const simulateUnavailable = req.query.unavailable === 'true';

  const result = searchTrains({ from, to, date, depWindow, arrWindow, sortBy, simulateUnavailable });
  res.json(result);
});

router.get('/search/buses', searchLimiter, (req, res) => {
  const from = typeof req.query.from === 'string' ? req.query.from : 'Vijayawada';
  const to = typeof req.query.to === 'string' ? req.query.to : 'Hyderabad';
  const date = typeof req.query.date === 'string' ? req.query.date : new Date().toISOString().slice(0, 10);
  const busType = typeof req.query.busType === 'string' ? req.query.busType : 'all';
  const depWindow = typeof req.query.depWindow === 'string' ? req.query.depWindow : 'all';
  const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'departure';
  const simulateUnavailable = req.query.unavailable === 'true';

  const result = searchBuses({ from, to, date, busType, depWindow, sortBy, simulateUnavailable });
  res.json(result);
});

router.get('/journeys', (req, res) => {
  const { sessionId, state } = getOrCreateSession(getSessionIdFromReq(req));
  res.setHeader('x-travelmitra-session', sessionId);
  res.json({ journeys: state.myJourneys });
});

const journeySchema = z.object({
  transportType: z.enum(['train', 'bus']),
  title: z.string().min(1).max(160),
  subtitle: z.string().max(160).optional(),
  from: z.string().min(1).max(160),
  to: z.string().min(1).max(160),
  date: z.string().min(4).max(32),
  departureTime: z.string().min(2).max(20),
  arrivalTime: z.string().min(2).max(20),
  duration: z.string().min(2).max(32),
  fare: z.string().max(64).optional(),
  language: z.string().max(10).optional(),
});

router.post('/journeys', (req, res) => {
  const parsed = journeySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid journey summary payload.' });
  }
  const { sessionId } = getOrCreateSession(getSessionIdFromReq(req));
  const saved = addSavedJourney(sessionId, parsed.data);
  res.setHeader('x-travelmitra-session', sessionId);
  return res.status(201).json({ journey: saved });
});

router.delete('/journeys/:id', (req, res) => {
  const { sessionId } = getOrCreateSession(getSessionIdFromReq(req));
  const removed = removeSavedJourney(sessionId, req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'Saved journey not found.' });
  }
  return res.json({ deleted: true });
});

export default router;
