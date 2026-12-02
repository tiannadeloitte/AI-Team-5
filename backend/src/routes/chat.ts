import { Router } from 'express';
import type Anthropic from '@anthropic-ai/sdk';
import { askCompanion } from '../claude';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { message, history } = req.body as {
      message?: string;
      history?: Anthropic.MessageParam[];
    };

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'message is required' });
      return;
    }

    const reply = await askCompanion(message, history ?? []);
    res.json({ reply });
  } catch (err) {
    console.error('chat error', err);
    res.status(500).json({ error: 'Something went wrong talking to the companion. Please try again.' });
  }
});

export default router;
