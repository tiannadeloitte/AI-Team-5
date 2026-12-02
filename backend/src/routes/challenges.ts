import { Router } from 'express';
import { randomUUID } from 'crypto';
import { generateChallenges } from '../claude';
import { challenges, userProfile } from '../store';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    if (challenges.length === 0) {
      const context = userProfile?.interests
        ? `Traveller's stated interests: ${userProfile.interests}${userProfile.location ? ` (currently in ${userProfile.location})` : ''}`
        : 'No interests shared yet — generate general confidence-building challenges for a first-time solo traveller.';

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
