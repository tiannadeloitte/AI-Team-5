import { Router } from 'express';
import { randomUUID } from 'crypto';
import { generateChallenges } from '../claude';
import { challenges, userProfile, feedPosts } from '../store';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    if (challenges.length === 0) {
      const profileContext = userProfile?.interests
        ? `Traveller's stated interests/goals: ${userProfile.interests}${userProfile.location ? ` (currently in ${userProfile.location})` : ''}`
        : userProfile?.location
          ? `No specific interests shared — traveller is currently in ${userProfile.location}. Generate general confidence-building challenges relevant to being in that area.`
          : 'No interests or location shared yet — generate general confidence-building challenges for a first-time solo traveller.';

      const gathering = feedPosts.find((p) => p.category === 'gathering');
      const feedContext = gathering
        ? ` There is also a real-time peer feed gathering happening nearby: "${gathering.text}" in ${gathering.location}. At least one challenge should nudge them to attend this specific gathering.`
        : '';

      const context = profileContext + feedContext;

      const generated = await generateChallenges(context);
      for (const text of generated) {
        challenges.push({ id: randomUUID(), text, status: 'pending' });
      }
    }
    res.json({ challenges });
  } catch (err) {
    console.error('challenges error', err);
    res.status(500).json({ error: 'Could not generate challenges right now.' });
  }
});

router.post('/:id/complete', (req, res) => {
  const challenge = challenges.find((c) => c.id === req.params.id);
  if (!challenge) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }
  challenge.status = 'complete';
  res.json({
    challenge,
    reward: { badge: '🏅', message: 'Nice work stepping outside your comfort zone!' },
  });
});

export default router;
