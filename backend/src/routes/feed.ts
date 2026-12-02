import { Router } from 'express';
import { randomUUID } from 'crypto';
import { feedPosts, type FeedPost } from '../store';
import { geocodeLocation } from '../places';

const router = Router();

router.get('/', (_req, res) => {
  const sorted = [...feedPosts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ posts: sorted });
});

router.post('/', async (req, res) => {
  const { text, category, location } = req.body as Partial<FeedPost>;

  if (!text || !category || !location) {
    res.status(400).json({ error: 'text, category and location are required' });
    return;
  }

  // Real geocoding for the map pin — if it fails (free public API, can be flaky),
  // the post still gets created, it just won't have a pin on the map.
  const coords = await geocodeLocation(location).catch(() => null);

  const post: FeedPost = {
    id: randomUUID(),
    text,
    category,
    location,
    createdAt: new Date().toISOString(),
    ...(coords ? { lat: coords.lat, lon: coords.lon } : {}),
  };

  feedPosts.push(post);
  res.status(201).json({ post });
});

export default router;
