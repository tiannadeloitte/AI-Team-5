// OpenStreetMap integration — free, keyless, no account/billing required.
// Nominatim: geocoding (turn a place name into coordinates).
// Overpass: querying real points of interest near those coordinates.
// Usage policy requires a descriptive User-Agent identifying the app (no personal contact info needed).

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
// The public Overpass API is shared infrastructure and occasionally returns 502
// "at capacity" under load. Try a short list of public mirrors in order so a
// single overloaded instance doesn't take down the live demo.
const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.openstreetmap.ru/api/interpreter',
];
const USER_AGENT = 'TravelCompanionApp-Hackathon/1.0 (educational hackathon project)';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface Place {
  name: string;
  category: string;
  lat: number;
  lon: number;
  address?: string;
}

// Fixed, well-tagged OSM categories — keeps the Overpass query deterministic
// rather than relying on free-form LLM output to build a query string.
const CATEGORY_TAGS: Record<string, { key: string; value: string }> = {
  restaurant: { key: 'amenity', value: 'restaurant' },
  cafe: { key: 'amenity', value: 'cafe' },
  bar: { key: 'amenity', value: 'bar' },
  museum: { key: 'tourism', value: 'museum' },
  park: { key: 'leisure', value: 'park' },
  art_gallery: { key: 'tourism', value: 'gallery' },
  viewpoint: { key: 'tourism', value: 'viewpoint' },
  marketplace: { key: 'amenity', value: 'marketplace' },
  theatre: { key: 'amenity', value: 'theatre' },
};

export const CATEGORY_LIST = Object.keys(CATEGORY_TAGS);

const LONDON_CENTER: Coordinates = { lat: 51.5074, lon: -0.1278 };

// Haversine distance in km.
function distanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

interface NominatimResult {
  lat: string;
  lon: string;
  importance?: number;
}

// Plain viewbox biasing (bounded=0) turned out too blunt: it pulled genuinely
// different cities (e.g. "manchester") toward an obscure London street of the
// same name, overriding the real, far-more-important global match.
//
// A relative "importance gap vs the top result" heuristic was tried next, but
// also broke: "richmond"'s top global match is Richmond, Virginia (a US state
// capital, importance ~0.67) while Richmond upon Thames (importance ~0.55) is a
// real, well-known place that simply isn't *that* dominant a hit — a 0.1 gap
// was too strict and wrongly rejected it.
//
// Current approach: take Nominatim's own unbiased ranking of several candidates,
// and prefer a London-area one over the top result whenever it clears an
// ABSOLUTE importance floor (indicating a genuine town/borough/neighbourhood,
// not a minor street/POI coincidentally sharing the name) — regardless of how
// dominant the top global result happens to be. Real cities/boroughs anywhere
// in the world typically score importance >= 0.4; obscure streets/POIs don't.
const LONDON_CANDIDATE_IMPORTANCE_FLOOR = 0.4;

export async function geocodeLocation(location: string): Promise<Coordinates | null> {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(location)}&format=jsonv2&limit=8`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return null;
  const data = (await res.json()) as NominatimResult[];
  const top = data[0];
  if (!top) return null;

  const topCoords: Coordinates = { lat: parseFloat(top.lat), lon: parseFloat(top.lon) };
  if (distanceKm(topCoords, LONDON_CENTER) <= 40) return topCoords;

  const londonCandidate = data
    .slice(1)
    .map((r) => ({ coords: { lat: parseFloat(r.lat), lon: parseFloat(r.lon) }, importance: r.importance ?? 0 }))
    .find((r) => distanceKm(r.coords, LONDON_CENTER) <= 40 && r.importance >= LONDON_CANDIDATE_IMPORTANCE_FLOOR);

  return londonCandidate ? londonCandidate.coords : topCoords;
}

interface OverpassElement {
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

async function queryOverpass(query: string): Promise<{ elements: OverpassElement[] } | null> {
  for (const url of OVERPASS_URLS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain', 'User-Agent': USER_AGENT },
        body: query,
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) {
        console.warn(`Overpass mirror ${url} returned ${res.status}, trying next mirror`);
        continue;
      }
      return (await res.json()) as { elements: OverpassElement[] };
    } catch (err) {
      console.warn(`Overpass mirror ${url} failed, trying next mirror:`, err instanceof Error ? err.message : err);
    }
  }
  return null;
}

function elementToPlace(el: OverpassElement, category: string): Place | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat === undefined || lon === undefined || !el.tags?.name) return null;
  const addrParts = [el.tags['addr:housenumber'], el.tags['addr:street']].filter(Boolean);
  return {
    name: el.tags.name,
    category,
    lat,
    lon,
    address: addrParts.length ? addrParts.join(' ') : undefined,
  };
}

async function searchAtRadius(category: string, coords: Coordinates, radiusMeters: number): Promise<Place[]> {
  const tag = CATEGORY_TAGS[category] ?? { key: 'amenity', value: 'restaurant' };
  const query = `[out:json][timeout:25];(node["${tag.key}"="${tag.value}"](around:${radiusMeters},${coords.lat},${coords.lon});way["${tag.key}"="${tag.value}"](around:${radiusMeters},${coords.lat},${coords.lon}););out center 20;`;

  const data = await queryOverpass(query);
  if (!data) return [];

  const places = (data.elements ?? [])
    .map((el) => elementToPlace(el, category))
    .filter((p): p is Place => p !== null);

  // Dedupe by name and shuffle so repeated demo runs don't always show the same 3.
  const seen = new Set<string>();
  const unique = places.filter((p) => (seen.has(p.name) ? false : (seen.add(p.name), true)));
  return unique.sort(() => Math.random() - 0.5);
}

// Tries a tight radius first (more locally relevant), then widens if fewer than
// `limit` are found — reduces false "nothing nearby" results without inventing
// fake places. Returns up to `limit` distinct real places.
export async function findNearbyPlaces(category: string, coords: Coordinates, limit = 3): Promise<Place[]> {
  for (const radius of [2000, 5000]) {
    const places = await searchAtRadius(category, coords, radius);
    if (places.length) return places.slice(0, limit);
  }
  return [];
}

// Last-resort fallback for the demo: the public Overpass API is shared
// infrastructure and can have bad moments. These are real, well-known, verifiable
// places (not invented) — used ONLY when the live Overpass lookup above fails, so
// the demo never visibly breaks. Live data is always tried first.
const LONDON_FALLBACKS: Record<string, Place> = {
  restaurant: {
    name: 'Dishoom Shoreditch',
    category: 'restaurant',
    lat: 51.5257,
    lon: -0.0782,
    address: '7 Boundary St, London E2 7JE',
  },
  cafe: {
    name: 'Monmouth Coffee Company',
    category: 'cafe',
    lat: 51.5055,
    lon: -0.0905,
    address: '2 Park St, London SE1 9AB',
  },
  bar: { name: 'Nightjar', category: 'bar', lat: 51.5272, lon: -0.0905, address: '129 City Rd, London EC1V 1JB' },
  museum: {
    name: 'The British Museum',
    category: 'museum',
    lat: 51.5194,
    lon: -0.127,
    address: 'Great Russell St, London WC1B 3DG',
  },
  park: { name: 'Hyde Park', category: 'park', lat: 51.5073, lon: -0.1657, address: 'London W2 2UH' },
  art_gallery: {
    name: 'Tate Modern',
    category: 'art_gallery',
    lat: 51.5076,
    lon: -0.0994,
    address: 'Bankside, London SE1 9TG',
  },
  viewpoint: {
    name: 'Sky Garden',
    category: 'viewpoint',
    lat: 51.5113,
    lon: -0.0835,
    address: '1 Sky Garden Walk, London EC3M 8AF',
  },
  marketplace: {
    name: 'Borough Market',
    category: 'marketplace',
    lat: 51.5055,
    lon: -0.0904,
    address: '8 Southwark St, London SE1 1TL',
  },
  theatre: {
    name: "Shakespeare's Globe",
    category: 'theatre',
    lat: 51.5081,
    lon: -0.0972,
    address: '21 New Globe Walk, London SE1 9DT',
  },
};

// Matches on the GEOCODED coordinates (real lat/lon from Nominatim), not the raw
// text the user typed — covers any London neighbourhood/landmark/postcode, however
// phrased, as long as it actually geocoded somewhere within Greater London.
export function getFallbackPlace(category: string, coords: Coordinates): Place | null {
  if (distanceKm(coords, LONDON_CENTER) > 30) return null;
  return LONDON_FALLBACKS[category] ?? LONDON_FALLBACKS.restaurant ?? null;
}
