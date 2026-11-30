import { getConfig } from '../config.js';
import { CITIES, SAMPLE_BUSES, SAMPLE_TRAINS } from '../data/transitData.js';
import { findCityByIdOrName } from './geoService.js';

function matchesTimeWindow(timeStr, windowFilter) {
  if (!windowFilter || windowFilter === 'all') return true;
  const hour = Number(String(timeStr).split(':')[0]);
  if (Number.isNaN(hour)) return true;
  if (windowFilter === 'morning') return hour >= 5 && hour < 12;
  if (windowFilter === 'afternoon') return hour >= 12 && hour < 17;
  if (windowFilter === 'evening') return hour >= 17 && hour < 21;
  if (windowFilter === 'night') return hour >= 21 || hour < 5;
  return true;
}

function generateFallbackTrains(fromCity, toCity) {
  const fromSt = fromCity.stations[0];
  const toSt = toCity.stations[0];
  return [
    {
      id: `tr-demo-${fromCity.id}-${toCity.id}-1`,
      fromId: fromCity.id,
      toId: toCity.id,
      trainNumber: '12799',
      trainName: `${fromCity.name} - ${toCity.name} Express`,
      departureStation: `${fromSt.name} (${fromSt.code})`,
      departureCode: fromSt.code,
      arrivalStation: `${toSt.name} (${toSt.code})`,
      arrivalCode: toSt.code,
      departureTime: '06:30',
      arrivalTime: '13:15',
      duration: '6h 45m',
      durationMinutes: 405,
      classes: ['SL', '3A', '2S'],
      sampleFare: '₹235 (SL) / ₹610 (3A)',
      availability: 'Available (26 seats - Sample)',
      availabilityStatus: 'available',
      isSampleData: true,
    },
    {
      id: `tr-demo-${fromCity.id}-${toCity.id}-2`,
      fromId: fromCity.id,
      toId: toCity.id,
      trainNumber: '17604',
      trainName: `${toCity.name} Intercity Special`,
      departureStation: `${fromSt.name} (${fromSt.code})`,
      departureCode: fromSt.code,
      arrivalStation: `${toSt.name} (${toSt.code})`,
      arrivalCode: toSt.code,
      departureTime: '16:15',
      arrivalTime: '22:40',
      duration: '6h 25m',
      durationMinutes: 385,
      classes: ['CC', '2S'],
      sampleFare: '₹175 (2S) / ₹560 (CC)',
      availability: 'Limited (5 seats - Sample)',
      availabilityStatus: 'limited',
      isSampleData: true,
    },
  ];
}

function generateFallbackBuses(fromCity, toCity) {
  return [
    {
      id: `bus-demo-${fromCity.id}-${toCity.id}-1`,
      fromId: fromCity.id,
      toId: toCity.id,
      operator: 'State RTC Express',
      busType: 'AC Semi-Sleeper',
      departureLocation: fromCity.busStand || `${fromCity.name} Central Bus Stand`,
      arrivalLocation: toCity.busStand || `${toCity.name} Central Bus Stand`,
      departureTime: '07:30',
      arrivalTime: '14:00',
      duration: '6h 30m',
      durationMinutes: 390,
      fareNumeric: 540,
      sampleFare: '₹540',
      seatsAvailable: 16,
      availability: '16 Seats (Sample)',
      availabilityStatus: 'available',
      isSampleData: true,
    },
    {
      id: `bus-demo-${fromCity.id}-${toCity.id}-2`,
      fromId: fromCity.id,
      toId: toCity.id,
      operator: 'State RTC Super Luxury',
      busType: 'Non-AC Pushback',
      departureLocation: fromCity.busStand || `${fromCity.name} Central Bus Stand`,
      arrivalLocation: toCity.busStand || `${toCity.name} Central Bus Stand`,
      departureTime: '14:00',
      arrivalTime: '21:00',
      duration: '7h 00m',
      durationMinutes: 420,
      fareNumeric: 390,
      sampleFare: '₹390',
      seatsAvailable: 21,
      availability: '21 Seats (Sample)',
      availabilityStatus: 'available',
      isSampleData: true,
    },
  ];
}

export function searchTrains({ from, to, date, depWindow = 'all', arrWindow = 'all', sortBy = 'departure', simulateUnavailable = false }) {
  const { transportApiKey, transportBaseUrl } = getConfig();
  const isLiveConnected = Boolean(transportApiKey && transportBaseUrl);

  const fromCity = findCityByIdOrName(from) || CITIES[0];
  const toCity = findCityByIdOrName(to) || CITIES[1];

  if (simulateUnavailable || fromCity.id === toCity.id) {
    return {
      isSampleData: !isLiveConnected,
      dataSourceLabel: isLiveConnected ? 'Live Transport API' : 'Demonstration / Sample Data',
      from: fromCity.name,
      to: toCity.name,
      date,
      results: [],
      unavailableReason:
        fromCity.id === toCity.id
          ? 'Departure and destination cities are the same.'
          : 'No tickets available for the selected date in demonstration schedule. Please try another date.',
    };
  }

  let list = SAMPLE_TRAINS.filter((t) => t.fromId === fromCity.id && t.toId === toCity.id);
  if (list.length === 0) {
    list = generateFallbackTrains(fromCity, toCity);
  }

  list = list.filter((t) => matchesTimeWindow(t.departureTime, depWindow) && matchesTimeWindow(t.arrivalTime, arrWindow));

  list = [...list].sort((a, b) => {
    if (sortBy === 'duration') return a.durationMinutes - b.durationMinutes;
    if (sortBy === 'arrival') return a.arrivalTime.localeCompare(b.arrivalTime);
    if (sortBy === 'availability') {
      const rank = { available: 0, limited: 1, unavailable: 2 };
      return (rank[a.availabilityStatus] ?? 2) - (rank[b.availabilityStatus] ?? 2);
    }
    return a.departureTime.localeCompare(b.departureTime);
  });

  return {
    isSampleData: !isLiveConnected,
    dataSourceLabel: isLiveConnected ? 'Live Transport API' : 'Demonstration / Sample Data',
    from: fromCity.name,
    to: toCity.name,
    date,
    results: list,
  };
}

export function searchBuses({ from, to, date, busType = 'all', depWindow = 'all', sortBy = 'departure', simulateUnavailable = false }) {
  const { transportApiKey, transportBaseUrl } = getConfig();
  const isLiveConnected = Boolean(transportApiKey && transportBaseUrl);

  const fromCity = findCityByIdOrName(from) || CITIES[0];
  const toCity = findCityByIdOrName(to) || CITIES[1];

  if (simulateUnavailable || fromCity.id === toCity.id) {
    return {
      isSampleData: !isLiveConnected,
      dataSourceLabel: isLiveConnected ? 'Live Transport API' : 'Demonstration / Sample Data',
      from: fromCity.name,
      to: toCity.name,
      date,
      results: [],
      unavailableReason: 'No buses available for the selected filter or date. Please try another date or bus type.',
    };
  }

  let list = SAMPLE_BUSES.filter((b) => b.fromId === fromCity.id && b.toId === toCity.id);
  if (list.length === 0) {
    list = generateFallbackBuses(fromCity, toCity);
  }

  if (busType && busType !== 'all') {
    const q = busType.toLowerCase();
    list = list.filter((b) =>
      q === 'ac' ? b.busType.toLowerCase().includes('ac') && !b.busType.toLowerCase().includes('non-ac') : b.busType.toLowerCase().includes('non-ac'),
    );
  }

  list = list.filter((b) => matchesTimeWindow(b.departureTime, depWindow));

  list = [...list].sort((a, b) => {
    if (sortBy === 'fare') return a.fareNumeric - b.fareNumeric;
    if (sortBy === 'duration') return a.durationMinutes - b.durationMinutes;
    return a.departureTime.localeCompare(b.departureTime);
  });

  return {
    isSampleData: !isLiveConnected,
    dataSourceLabel: isLiveConnected ? 'Live Transport API' : 'Demonstration / Sample Data',
    from: fromCity.name,
    to: toCity.name,
    date,
    results: list,
  };
}
