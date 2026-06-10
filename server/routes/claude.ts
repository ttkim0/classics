import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { getCharacterPrompt } from '../characters';

export const claudeRouter = Router();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface ChatMessage {
  role: 'player' | 'npc';
  text: string;
}

claudeRouter.post('/chat', async (req, res) => {
  const { npcId, history } = req.body as { npcId: string; history: ChatMessage[] };

  if (!npcId || !Array.isArray(history)) {
    return res.status(400).json({ error: 'Missing npcId or history' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  let systemPrompt: string;
  try {
    systemPrompt = getCharacterPrompt(npcId);
  } catch {
    return res.status(404).json({ error: `Unknown NPC: ${npcId}` });
  }

  const messages = history.map((m) => ({
    role: m.role === 'player' ? ('user' as const) : ('assistant' as const),
    content: m.text,
  }));

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 400,
      system: systemPrompt,
      messages,
    });
    const reply = response.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('\n')
      .trim();
    res.json({ reply });
  } catch (err: any) {
    console.error('[claude] error:', err.message ?? err);
    res.status(500).json({ error: 'Claude call failed', detail: err.message });
  }
});
