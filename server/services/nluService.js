import { getConfig } from '../config.js';
import { CITIES } from '../data/transitData.js';
import { findCityByIdOrName, resolveCityCandidates } from './geoService.js';

const SCRIPT_PATTERNS = [
  { code: 'te', regex: /[\u0C00-\u0C7F]/ },
  { code: 'ta', regex: /[\u0B80-\u0BFF]/ },
  { code: 'kn', regex: /[\u0C80-\u0CFF]/ },
  { code: 'ml', regex: /[\u0D00-\u0D7F]/ },
  { code: 'bn', regex: /[\u0980-\u09FF]/ },
  { code: 'gu', regex: /[\u0A80-\u0AFF]/ },
  { code: 'pa', regex: /[\u0A00-\u0A7F]/ },
];

const MARATHI_DEVANAGARI_HINTS = ['मला', 'पासून', 'पर्यंत', 'जायचे', 'जावे', 'पाहिजे', 'उद्या', 'आज', 'गाडी', 'बसने', 'पुणे', 'मुंबई'];
const ROMANIZED_HINTS = {
  te: ['nunchi', 'nundi', 'vellali', 'velali', 'kavali', 'repu', 'eeroju', 'ellundi', 'daggara', 'namaskaram'],
  hi: ['jana', 'jaana', 'chahiye', 'chahie', 'yatra', 'kal', 'aaj', 'mujhko', 'mujhe', 'se ', 'tak '],
  ta: ['irundhu', 'irunthu', 'poganum', 'venum', 'naalai', 'inniku', 'vanakkam'],
  kn: ['inda', 'hogabeku', 'beku', 'naale', 'ivattu', 'namaskara'],
  ml: ['ninnu', 'pokanam', 'venam', 'innu', 'nale'],
  mr: ['pasun', 'paryant', 'jayche', 'pahije', 'udya', 'namaskar'],
  bn: ['theke', 'jabo', 'lagbe', 'nomoshkar', 'kothay'],
  gu: ['javu', 'joiye', 'kaale', 'kem cho'],
  pa: ['chahida', 'sat sri akal', 'punjab'],
};

export function detectLanguageFromText(text, fallback = 'en') {
  if (!text || typeof text !== 'string') return fallback;
  const trimmed = text.trim();
  if (!trimmed) return fallback;

  for (const { code, regex } of SCRIPT_PATTERNS) {
    if (regex.test(trimmed)) return code;
  }

  if (/[\u0900-\u097F]/.test(trimmed)) {
    const isMarathi = MARATHI_DEVANAGARI_HINTS.some((w) => trimmed.includes(w));
    return isMarathi ? 'mr' : 'hi';
  }

  const lower = ` ${trimmed.toLowerCase()} `;
  for (const [lang, words] of Object.entries(ROMANIZED_HINTS)) {
    if (words.some((w) => lower.includes(w))) {
      return lang;
    }
  }

  return fallback;
}

function extractTransport(text) {
  const lower = text.toLowerCase();
  if (/(train|rail|express|rayil|రైలు|ट्रेन|रेल|ரயில்|ರೈಲು|ട്രെയിൻ|ট্রেন|ટ્રેન|ਰੇਲ)/i.test(lower)) {
    return 'train';
  }
  if (/(bus|rtc|apsrtc|tsrtc|ksrtc|volvo|బస్సు|బస్|बस|பேருந்து|ಬಸ್|ബസ്|বাস|બસ|ਬੱਸ)/i.test(lower)) {
    return 'bus';
  }
  return null;
}

function extractDate(text) {
  const lower = text.toLowerCase();
  const now = new Date();
  if (/(today|aaj|eeroju|inniku|ivattu|innu|ఈరోజు|आज|இன்று|ಇಂದು)/i.test(lower)) {
    return now.toISOString().slice(0, 10);
  }
  if (/(tomorrow|kal|repu|naalai|naale|udya|kaal|kaale|రేపు|कल|நாளை|ನಾಳೆ|നാളെ|उद्या)/i.test(lower)) {
    return new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
  }
  const isoMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];
  return null;
}

function extractFromToPhrases(text) {
  const clean = text.replace(/[.,!?"]/g, ' ').replace(/\s+/g, ' ').trim();
  const patterns = [
    /\bfrom\s+([a-zA-Z\u0900-\u0D7F\s]+?)\s+to\s+([a-zA-Z\u0900-\u0D7F\s]+?)(?:\s+(?:by|on|tomorrow|today|near|train|bus|please)|$)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:nunchi|nundi|nuvvu|నుంచి|నుండి)\s+([a-zA-Z\u0900-\u0D7F]+)(?:\s+(?:vellali|velali|velladam|వెళ్ళాలి|వెళ్లాలి|కి|కు)|$)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:se|से)\s+([a-zA-Z\u0900-\u0D7F]+)(?:\s+(?:tak|jana|jaana|तक|जाना)|$)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:irundhu|irunthu|இருந்து)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:inda|ಇಂದ)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:ninnu|നിന്ന്)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:pasun|पासून)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:theke|থেকে)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:thi|થી)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
    /([a-zA-Z\u0900-\u0D7F]+)\s+(?:ton|ਤੋਂ)\s+([a-zA-Z\u0900-\u0D7F]+)/i,
  ];

  for (const regex of patterns) {
    const m = clean.match(regex);
    if (m) {
      return { rawFrom: m[1].trim(), rawTo: m[2].trim() };
    }
  }

  // Destination-only phrase like "I want to go to Guntur" or "Hyderabad vellali"
  const destOnlyPatterns = [
    /\b(?:go to|travel to|reach|visit|to)\s+([a-zA-Z\u0900-\u0D7F]+)$/i,
    /^([a-zA-Z\u0900-\u0D7F]+)\s+(?:vellali|jana|poganum|hogabeku|jabo|jayche|javu)$/i,
  ];
  for (const regex of destOnlyPatterns) {
    const m = clean.match(regex);
    if (m) {
      return { rawFrom: null, rawTo: m[1].trim() };
    }
  }

  return { rawFrom: null, rawTo: null };
}

function findMentionedCitiesInOrder(text) {
  const lower = text.toLowerCase();
  const hits = [];
  for (const city of CITIES) {
    for (const alias of city.aliases) {
      const idx = lower.indexOf(alias.toLowerCase());
      if (idx !== -1) {
        hits.push({ city, idx, alias });
        break;
      }
    }
  }
  hits.sort((a, b) => a.idx - b.idx);
  // Deduplicate by city.id
  const unique = [];
  const seen = new Set();
  for (const h of hits) {
    if (!seen.has(h.city.id)) {
      seen.add(h.city.id);
      unique.push(h.city);
    }
  }
  return unique;
}

function extractArea(text, destCity) {
  const lower = text.toLowerCase();
  // Check known areas of destination city first, then all cities
  const pool = destCity ? [destCity, ...CITIES] : CITIES;
  for (const city of pool) {
    for (const area of city.areas || []) {
      if (lower.includes(area.toLowerCase())) {
        return area;
      }
    }
  }
  // Check Telugu/Hindi transliteration of common localities
  if (/అమీర్\s*పేట|అమీర్పేట|अमीरपेट|அமீர்பேட்டை|ameerpet|amirpet/i.test(text)) {
    return 'Ameerpet';
  }
  if (/సికింద్రాబాద్|सिकंदराबाद|secunderabad|secundrabad/i.test(text)) {
    return 'Secunderabad';
  }
  const nearMatch = text.match(/\bnear\s+([a-zA-Z\s]{3,28})/i);
  if (nearMatch) return nearMatch[1].trim();
  return null;
}

async function tryOpenAiUnderstand(text, currentLanguage) {
  const { openAiKey, groqApiKey } = getConfig();
  if (!groqApiKey && !openAiKey) return null;

  const useGroq = Boolean(groqApiKey);
  const url = useGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const apiKey = useGroq ? groqApiKey : openAiKey;
  const model = useGroq ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You extract Indian transit travel intent from multilingual or code-mixed text (te, hi, ta, kn, ml, mr, bn, gu, pa, en). Return JSON with keys: detectedLanguage (2-letter code), departureCity (string or null), destinationCity (string or null), destinationArea (string or null), transportType ("train"|"bus"|null), travelDate (YYYY-MM-DD or null), unclear (boolean).',
          },
          { role: 'user', content: `Current language hint: ${currentLanguage}. Utterance: ${text}` },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export async function understandTravelUtterance({ text, currentLanguage = 'te', context = {} }) {
  const cleaned = (text || '').trim();
  if (!cleaned || cleaned.length < 2) {
    return {
      understood: false,
      errorCode: 'UNCLEAR_SPEECH',
      detectedLanguage: currentLanguage,
      recognizedText: cleaned,
      disambiguation: null,
    };
  }

  const detectedLanguage = detectLanguageFromText(cleaned, currentLanguage);
  const aiResult = await tryOpenAiUnderstand(cleaned, detectedLanguage);

  let rawFrom = aiResult?.departureCity || null;
  let rawTo = aiResult?.destinationCity || null;

  if (!rawFrom && !rawTo) {
    const extracted = extractFromToPhrases(cleaned);
    rawFrom = extracted.rawFrom;
    rawTo = extracted.rawTo;
  }

  let depResolution = rawFrom ? resolveCityCandidates(rawFrom) : null;
  let destResolution = rawTo ? resolveCityCandidates(rawTo) : null;

  // Fallback: check if cities are mentioned anywhere in order
  if ((!depResolution || depResolution.status === 'not_found') && (!destResolution || destResolution.status === 'not_found')) {
    const mentioned = findMentionedCitiesInOrder(cleaned);
    if (mentioned.length >= 2) {
      depResolution = resolveCityCandidates(mentioned[0].name);
      destResolution = resolveCityCandidates(mentioned[1].name);
    } else if (mentioned.length === 1) {
      // Single city could be destination if user already has departure or said single word
      destResolution = resolveCityCandidates(mentioned[0].name);
    } else {
      // Try single-word fuzzy match (handles mispronunciations like "Vijyawada" or "Guntur")
      const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 4);
      for (const tok of tokens) {
        const res = resolveCityCandidates(tok);
        if (res.status !== 'not_found') {
          destResolution = res;
          break;
        }
      }
    }
  }

  const departureCity = depResolution?.status === 'matched' ? depResolution.city : findCityByIdOrName(context.departureCity);
  const destinationCity = destResolution?.status === 'matched' ? destResolution.city : findCityByIdOrName(context.destinationCity);

  let disambiguation = null;
  if (destResolution?.status === 'ambiguous') {
    disambiguation = {
      target: 'destination',
      query: rawTo || cleaned,
      candidates: destResolution.candidates.map((c) => ({
        id: c.id,
        name: c.name,
        state: c.state,
      })),
    };
  } else if (depResolution?.status === 'ambiguous') {
    disambiguation = {
      target: 'departure',
      query: rawFrom || cleaned,
      candidates: depResolution.candidates.map((c) => ({
        id: c.id,
        name: c.name,
        state: c.state,
      })),
    };
  }

  const destinationArea = aiResult?.destinationArea || extractArea(cleaned, destinationCity) || null;
  const transportType = aiResult?.transportType || extractTransport(cleaned) || null;
  const travelDate = aiResult?.travelDate || extractDate(cleaned) || null;

  const hasAnySignal =
    Boolean(depResolution && depResolution.status !== 'not_found') ||
    Boolean(destResolution && destResolution.status !== 'not_found') ||
    Boolean(destinationArea) ||
    Boolean(transportType) ||
    Boolean(travelDate);

  if (!hasAnySignal) {
    return {
      understood: false,
      errorCode: 'UNKNOWN_LOCATION',
      detectedLanguage: aiResult?.detectedLanguage || detectedLanguage,
      recognizedText: cleaned,
      disambiguation: null,
    };
  }

  return {
    understood: true,
    detectedLanguage: aiResult?.detectedLanguage || detectedLanguage,
    recognizedText: cleaned,
    departureCity: depResolution?.status === 'matched' ? depResolution.city.name : null,
    departureCityId: depResolution?.status === 'matched' ? depResolution.city.id : null,
    destinationCity: destResolution?.status === 'matched' ? destResolution.city.name : null,
    destinationCityId: destResolution?.status === 'matched' ? destResolution.city.id : null,
    destinationArea,
    transportType,
    travelDate,
    disambiguation,
    engine: aiResult ? 'openai-nlu' : 'multilingual-local-nlu',
  };
}
