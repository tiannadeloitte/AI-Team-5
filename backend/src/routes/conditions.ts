import { Router } from 'express';

const router = Router();

// London centre — matches the rest of the app's demo-city default.
const LAT = 51.5074;
const LON = -0.1278;

// WMO weather codes used by Open-Meteo, mapped to a short label + emoji.
const WEATHER_CODES: Record<number, { label: string; emoji: string }> = {
  0: { label: 'Clear sky', emoji: '☀️' },
  1: { label: 'Mainly clear', emoji: '🌤️' },
  2: { label: 'Partly cloudy', emoji: '⛅' },
  3: { label: 'Overcast', emoji: '☁️' },
  45: { label: 'Foggy', emoji: '🌫️' },
  48: { label: 'Foggy', emoji: '🌫️' },
  51: { label: 'Light drizzle', emoji: '🌦️' },
  53: { label: 'Drizzle', emoji: '🌦️' },
  55: { label: 'Heavy drizzle', emoji: '🌧️' },
  61: { label: 'Light rain', emoji: '🌧️' },
  63: { label: 'Rain', emoji: '🌧️' },
  65: { label: 'Heavy rain', emoji: '🌧️' },
  71: { label: 'Light snow', emoji: '🌨️' },
  73: { label: 'Snow', emoji: '🌨️' },
  75: { label: 'Heavy snow', emoji: '❄️' },
  80: { label: 'Rain showers', emoji: '🌦️' },
  81: { label: 'Rain showers', emoji: '🌦️' },
  82: { label: 'Heavy showers', emoji: '⛈️' },
  95: { label: 'Thunderstorm', emoji: '⛈️' },
};

async function getWeather() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=auto`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    current?: { temperature_2m?: number; weather_code?: number };
  };
  const code = data.current?.weather_code;
  const temp = data.current?.temperature_2m;
  if (temp === undefined || code === undefined) return null;
  const info = WEATHER_CODES[code] ?? { label: 'Unknown', emoji: '🌡️' };
  return { tempC: Math.round(temp), ...info };
}

interface TflLine {
  name: string;
  lineStatuses?: { statusSeverityDescription: string }[];
}

async function getTubeStatus() {
  const res = await fetch('https://api.tfl.gov.uk/Line/Mode/tube/Status', { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  const data = (await res.json()) as TflLine[];
  return data.map((line) => ({
    name: line.name,
    status: line.lineStatuses?.[0]?.statusSeverityDescription ?? 'Unknown',
  }));
}

interface PoliceCrime {
  category: string;
  location: { latitude: string; longitude: string; street?: { name?: string } };
}

async function getIncidents() {
  const url = `https://data.police.uk/api/crimes-street/all-crime?lat=${LAT}&lng=${LON}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  const data = (await res.json()) as PoliceCrime[];
  return data.slice(0, 20).map((c) => ({
    category: c.category.replace(/-/g, ' '),
    street: c.location.street?.name,
    lat: parseFloat(c.location.latitude),
    lon: parseFloat(c.location.longitude),
  }));
}

router.get('/', async (_req, res) => {
  const [weather, tube, incidents] = await Promise.all([
    getWeather().catch(() => null),
    getTubeStatus().catch(() => null),
    getIncidents().catch(() => null),
  ]);
  res.json({ weather, tube, incidents });
});

export default router;
