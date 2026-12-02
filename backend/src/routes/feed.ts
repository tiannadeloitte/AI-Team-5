import { Router } from 'express';
import { randomUUID } from 'crypto';
import { feedPosts, type FeedPost } from '../store';

const router = Router();

router.get('/', (_req, res) => {
  const sorted = [...feedPosts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ posts: sorted });
});

router.post('/', (req, res) => {
  const { text, category, location } = req.body as Partial<FeedPost>;

  if (!text || !category || !location) {
    res.status(400).json({ error: 'text, category and location are required' });
    return;
  }

  const post: FeedPost = {
    id: randomUUID(),
    text,
    category,
    location,
    createdAt: new Date().toISOString(),
  };

  feedPosts.push(post);
  res.status(201).json({ post });
});

export default router;
