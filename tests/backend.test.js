// @vitest-environment node
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../server/index.js';

const app = createApp();

describe('TravelMitra Backend API', () => {
  it('returns health check and non-secret config status', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);

    const status = await request(app).get('/api/config/status');
    expect(status.status).toBe(200);
    expect(status.body.supportedLanguages).toHaveLength(10);
    expect(status.body).not.toHaveProperty('openAiKey');
    expect(status.body).not.toHaveProperty('transportApiKey');
  });

  it('understands Telugu, Hindi, Tamil, and code-mixed travel requests', async () => {
    const te = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'విజయవాడ నుండి హైదరాబాద్ వెళ్ళాలి' });
    expect(te.status).toBe(200);
    expect(te.body.understood).toBe(true);
    expect(te.body.detectedLanguage).toBe('te');
    expect(te.body.departureCity).toBe('Vijayawada');
    expect(te.body.destinationCity).toBe('Hyderabad');

    const teRoman = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'Vijayawada nunchi Hyderabad vellali' });
    expect(teRoman.body.detectedLanguage).toBe('te');
    expect(teRoman.body.departureCity).toBe('Vijayawada');
    expect(teRoman.body.destinationCity).toBe('Hyderabad');

    const hi = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'मुझे विजयवाड़ा से हैदराबाद जाना है' });
    expect(hi.body.detectedLanguage).toBe('hi');
    expect(hi.body.departureCity).toBe('Vijayawada');
    expect(hi.body.destinationCity).toBe('Hyderabad');

    const ta = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'Chennai irundhu Madurai poganum' });
    expect(ta.body.detectedLanguage).toBe('ta');
    expect(ta.body.departureCity).toBe('Chennai');
    expect(ta.body.destinationCity).toBe('Madurai');
  });

  it('returns disambiguation candidates for ambiguous cities like Guntur', async () => {
    const res = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'I want to go to Guntur' });
    expect(res.status).toBe(200);
    expect(res.body.understood).toBe(true);
    expect(res.body.disambiguation).toBeTruthy();
    expect(res.body.disambiguation.candidates.map((c) => c.id)).toContain('guntur');
  });

  it('returns graceful errorCode for unclear or unknown utterance', async () => {
    const res = await request(app)
      .post('/api/assistant/understand')
      .send({ text: 'x' });
    expect(res.status).toBe(200);
    expect(res.body.understood).toBe(false);
    expect(res.body.errorCode).toBe('UNCLEAR_SPEECH');
  });

  it('computes nearby stations using GPS coordinates and arrival stations by locality', async () => {
    const nearby = await request(app).get('/api/stations/nearby?lat=16.518&lng=80.620');
    expect(nearby.status).toBe(200);
    expect(nearby.body.source).toBe('gps');
    expect(nearby.body.stations[0].code).toBe('BZA');

    const arrival = await request(app).get('/api/stations/arrival?city=hyderabad&area=Ameerpet');
    expect(arrival.status).toBe(200);
    const codes = arrival.body.stations.map((s) => s.code);
    expect(codes).toContain('BMT');
    expect(codes).toContain('SC');
  });

  it('searches trains and buses with clear sample-data labelling', async () => {
    const trains = await request(app).get('/api/search/trains?from=vijayawada&to=hyderabad');
    expect(trains.status).toBe(200);
    expect(trains.body.isSampleData).toBe(true);
    expect(trains.body.results.length).toBeGreaterThan(0);

    const buses = await request(app).get('/api/search/buses?from=vijayawada&to=hyderabad&busType=ac');
    expect(buses.status).toBe(200);
    expect(buses.body.isSampleData).toBe(true);
    expect(buses.body.results.every((b) => b.busType.toLowerCase().includes('ac'))).toBe(true);
  });

  it('never fakes Whisper transcription when API key is missing and rejects bad uploads', async () => {
    const missing = await request(app).post('/api/speech/transcribe');
    expect(missing.status).toBe(400);

    const audioRes = await request(app)
      .post('/api/speech/transcribe')
      .attach('audio', Buffer.from('fake-audio'), { filename: 'test.webm', contentType: 'audio/webm' });
    expect(audioRes.status).toBe(200);
    expect(audioRes.body.connected).toBe(false);
    expect(audioRes.body.status).toBe('not_configured');
  });

  it('validates and persists saved demonstration journeys per session', async () => {
    const bad = await request(app).post('/api/journeys').send({ title: '' });
    expect(bad.status).toBe(400);

    const created = await request(app)
      .post('/api/journeys')
      .send({
        transportType: 'train',
        title: 'Satavahana Express (12713)',
        from: 'Vijayawada Junction (BZA)',
        to: 'Secunderabad Junction (SC)',
        date: '2026-11-30',
        departureTime: '06:10',
        arrivalTime: '11:45',
        duration: '5h 35m',
      });
    expect(created.status).toBe(201);
    const sid = created.headers['x-travelmitra-session'];
    expect(sid).toBeTruthy();

    const list = await request(app).get('/api/journeys').set('x-travelmitra-session', sid);
    expect(list.body.journeys).toHaveLength(1);

    const del = await request(app)
      .delete(`/api/journeys/${created.body.journey.id}`)
      .set('x-travelmitra-session', sid);
    expect(del.status).toBe(200);
  });
});
