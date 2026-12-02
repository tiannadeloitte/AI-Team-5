import { Router } from 'express';
import { classifyInterestCategory, generatePlaceRecommendations, correctLocationSpelling } from '../claude';
import { geocodeLocation, findNearbyPlaces, getFallbackPlace } from '../places';
import { setUserProfile, userProfile, challenges } from '../store';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { interests, location } = req.body as { interests?: string; location?: string };

    if (!interests || !location) {
      res.status(400).json({ error: 'interests and location are required' });
      return;
    }

    // Always normalize through Claude first — Nominatim does no fuzzy/typo matching,
    // and a misspelling can silently match a wrong, unrelated place elsewhere in the
    // world rather than failing outright, so retrying only "on failure" isn't enough.
    const resolvedLocation = await correctLocationSpelling(location);
    let coords = await geocodeLocation(resolvedLocation);

    // If the normalized name still doesn't geocode, fall back to the raw input
    // in case Claude's correction was itself off.
    if (!coords && resolvedLocation.toLowerCase() !== location.toLowerCase()) {
      coords = await geocodeLocation(location);
    }

    if (!coords) {
      res.status(404).json({ error: `Could not find a location matching "${location}". Try a nearby city or area name.` });
      return;
    }

    const category = await classifyInterestCategory(interests);
    let places = await findNearbyPlaces(category, coords, 3);

    if (!places.length) {
      // Live Overpass lookup failed (shared public infra can have bad moments) —
      // fall back to a real, well-known place for the demo city rather than erroring.
      const fallback = getFallbackPlace(category, coords);
      if (fallback) {
        places = [fallback];
        console.warn(`Live place lookup failed for category=${category}, location="${location}" — using fallback place`);
      }
    }

    if (!places.length) {
      res.status(404).json({ error: 'No matching places found nearby — try a different interest or location.' });
      return;
    }

    const recommendation = await generatePlaceRecommendations(interests, places);
    setUserProfile({ interests, location: resolvedLocation });

    res.json({ recommendation, places, personalized: true });
  } catch (err) {
    console.error('recommendation error', err);
    res.status(500).json({ error: 'Could not generate a recommendation right now.' });
  }
});

router.get('/profile', (_req, res) => {
  res.json({ profile: userProfile });
});

// Lets the Challenges tab collect "where are you / what are your goals" directly,
// without forcing a place search. Clears any cached challenges so the next fetch
// regenerates them using the fresh context.
router.post('/profile', (req, res) => {
  const { interests, location } = req.body as { interests?: string; location?: string };
  if (!interests && !location) {
    res.status(400).json({ error: 'interests or location is required' });
    return;
  }
  setUserProfile({ interests, location });
  challenges.length = 0;
  res.json({ profile: userProfile });
});

export default router;
