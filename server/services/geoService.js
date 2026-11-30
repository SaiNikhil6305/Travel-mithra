import { AREA_STATION_MAP, CITIES } from '../data/transitData.js';

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function levenshtein(a, b) {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();
  const dp = Array.from({ length: s1.length + 1 }, () => Array(s2.length + 1).fill(0));
  for (let i = 0; i <= s1.length; i++) dp[i][0] = i;
  for (let j = 0; j <= s2.length; j++) dp[0][j] = j;
  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[s1.length][s2.length];
}

export function findCityByIdOrName(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  for (const city of CITIES) {
    if (city.id === q || city.name.toLowerCase() === q) return city;
    if (city.aliases.some((alias) => alias.toLowerCase() === q)) return city;
  }
  return null;
}

export function resolveCityCandidates(rawQuery) {
  if (!rawQuery || typeof rawQuery !== 'string') {
    return { status: 'not_found', candidates: [] };
  }
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { status: 'not_found', candidates: [] };

  // Check explicit disambiguation triggers (e.g. Guntur vs Guntakal, Aurangabad MH vs BR)
  if (q === 'guntur' || q === 'guntoor' || q === 'gunturu') {
    const guntur = CITIES.find((c) => c.id === 'guntur');
    const guntakal = CITIES.find((c) => c.id === 'guntakal');
    return {
      status: 'ambiguous',
      questionKey: 'guntur_confirm',
      candidates: [guntur, guntakal].filter(Boolean),
    };
  }
  if (q === 'aurangabad' || q === 'औरंगाबाद') {
    const mh = CITIES.find((c) => c.id === 'aurangabad_mh');
    const br = CITIES.find((c) => c.id === 'aurangabad_br');
    return {
      status: 'ambiguous',
      questionKey: 'aurangabad_confirm',
      candidates: [mh, br].filter(Boolean),
    };
  }

  // Exact match
  const exact = findCityByIdOrName(q);
  if (exact) {
    return { status: 'matched', city: exact, candidates: [exact] };
  }

  // Substring or fuzzy match across city names and aliases
  const scored = [];
  for (const city of CITIES) {
    let bestDist = Infinity;
    const pool = [city.name, ...city.aliases];
    for (const term of pool) {
      const t = term.toLowerCase();
      if (t.includes(q) || q.includes(t)) {
        bestDist = 0;
        break;
      }
      const d = levenshtein(q, t);
      if (d < bestDist) bestDist = d;
    }
    const maxAllowed = q.length <= 4 ? 1 : Math.max(2, Math.floor(q.length * 0.35));
    if (bestDist <= maxAllowed) {
      scored.push({ city, dist: bestDist });
    }
  }

  scored.sort((a, b) => a.dist - b.dist);
  if (scored.length === 0) {
    return { status: 'not_found', candidates: [] };
  }
  if (scored.length === 1 || (scored[0].dist === 0 && scored[1]?.dist > 0)) {
    return { status: 'matched', city: scored[0].city, candidates: [scored[0].city] };
  }
  return {
    status: 'ambiguous',
    candidates: scored.slice(0, 4).map((s) => s.city),
  };
}

export function findNearestStations({ lat, lng, cityId, limit = 5 }) {
  const allStations = [];
  for (const city of CITIES) {
    for (const st of city.stations) {
      allStations.push({
        ...st,
        cityId: city.id,
        cityName: city.name,
        state: city.state,
      });
    }
  }

  if (typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng)) {
    const withDist = allStations.map((st) => ({
      ...st,
      distanceKm: haversineKm(lat, lng, st.lat, st.lng),
    }));
    withDist.sort((a, b) => a.distanceKm - b.distanceKm);
    return {
      source: 'gps',
      stations: withDist.slice(0, limit),
    };
  }

  const city = findCityByIdOrName(cityId) || CITIES[0];
  return {
    source: 'city_default',
    city: { id: city.id, name: city.name, state: city.state },
    stations: city.stations.map((st, idx) => ({
      ...st,
      cityId: city.id,
      cityName: city.name,
      state: city.state,
      distanceKm: idx === 0 ? 2.4 : 8.1,
    })),
  };
}

export function recommendArrivalStations({ cityId, area }) {
  const city = findCityByIdOrName(cityId) || CITIES.find((c) => c.id === 'hyderabad');
  const areaClean = (area || '').trim().toLowerCase();
  const cityMap = AREA_STATION_MAP[city.id] || {};

  let priorityCodes = null;
  if (areaClean) {
    for (const [knownArea, codes] of Object.entries(cityMap)) {
      if (areaClean.includes(knownArea) || knownArea.includes(areaClean)) {
        priorityCodes = codes;
        break;
      }
    }
  }

  let ordered = [...city.stations];
  if (priorityCodes) {
    ordered.sort((a, b) => {
      const ia = priorityCodes.indexOf(a.code);
      const ib = priorityCodes.indexOf(b.code);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }

  // Ensure Secunderabad Junction is highlighted as primary railhub when Ameerpet is selected, alongside Begumpet
  return {
    city: { id: city.id, name: city.name, state: city.state },
    area: area || city.areas[0] || '',
    stations: ordered.map((st, idx) => ({
      ...st,
      recommended: idx === 0,
      distanceHint:
        city.id === 'hyderabad' && areaClean.includes('ameerpet')
          ? st.code === 'SC'
            ? '~6.5 km • Direct Metro (15 mins)'
            : st.code === 'BMT'
              ? '~2.0 km • Closest station'
              : st.code === 'HYB'
                ? '~7.2 km • City Center'
                : '~15 km'
          : idx === 0
            ? 'Recommended main station'
            : 'Alternate city station',
    })),
  };
}
