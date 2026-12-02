import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRouter from './routes/chat';
import feedRouter from './routes/feed';
import challengesRouter from './routes/challenges';
import recommendationRouter from './routes/recommendation';
import conditionsRouter from './routes/conditions';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/chat', chatRouter);
app.use('/api/feed', feedRouter);
app.use('/api/challenges', challengesRouter);
app.use('/api/recommendation', recommendationRouter);
app.use('/api/conditions', conditionsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
