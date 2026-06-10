import './env';
import express from 'express';
import cors from 'cors';
import { claudeRouter } from './routes/claude';
import { falaiRouter } from './routes/falai';
import { worldlabsRouter } from './routes/worldlabs';
import { charactersRouter } from './routes/characters';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/claude', claudeRouter);
app.use('/api/falai', falaiRouter);
app.use('/api/worldlabs', worldlabsRouter);
app.use('/api/characters', charactersRouter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT ?? 3091);
app.listen(port, () => {
  console.log(`[api] http://localhost:${port}`);
  if (!process.env.ANTHROPIC_API_KEY) console.warn('[api] WARNING: ANTHROPIC_API_KEY not set');
  if (!process.env.FAL_API_KEY) console.warn('[api] WARNING: FAL_API_KEY not set');
  if (!process.env.WORLD_LABS_API_KEY) console.warn('[api] WARNING: WORLD_LABS_API_KEY not set');
});
