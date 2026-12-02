import { Router } from 'express';
import { classifyInterestCategory, generatePlaceRecommendation } from '../claude';
import { geocodeLocation, findNearbyPlace, getFallbackPlace } from '../places';
import { setUserProfile, userProfile } from '../store';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { interests, location } = req.body as { interests?: string; location?: string };

    if (!interests || !location) {
      res.status(400).json({ error: 'interests and location are required' });
      return;
    }

    const coords = await geocodeLocation(location);
    if (!coords) {
      res.status(404).json({ error: `Could not find a location matching "${location}". Try a nearby city or area name.` });
      return;
    }

    const category = await classifyInterestCategory(interests);
    let place = await findNearbyPlace(category, coords);

    if (!place) {
      // Live Overpass lookup failed (shared public infra can have bad moments) —
      // fall back to a real, well-known place for the demo city rather than erroring.
      place = getFallbackPlace(category, location);
      if (place) {
        console.warn(`Live place lookup failed for category=${category}, location="${location}" — using fallback place`);
      }
    }

    if (!place) {
      res.status(404).json({ error: 'No matching places found nearby — try a different interest or location.' });
      return;
    }

    const recommendation = await generatePlaceRecommendation(interests, place);
    setUserProfile({ interests, location });

    res.json({ recommendation, place, personalized: true });
  } catch (err) {
    console.error('recommendation error', err);
    res.status(500).json({ error: 'Could not generate a recommendation right now.' });
  }
});

router.get('/profile', (_req, res) => {
  res.json({ profile: userProfile });
});

export default router;
