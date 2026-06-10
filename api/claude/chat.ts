/**
 * Vercel serverless function: POST /api/claude/chat
 * Mirrors server/routes/claude.ts (which is used in local dev). Keeps the
 * Anthropic key server-side. Set ANTHROPIC_API_KEY in the Vercel project env.
 */
import Anthropic from '@anthropic-ai/sdk';
// .js extension required — Vercel compiles to ESM (extensionless relative
// imports fail at runtime with ERR_MODULE_NOT_FOUND).
import { getCharacterPrompt } from '../../server/characters.js';

interface ChatMessage { role: 'player' | 'npc'; text: string }

export const maxDuration = 30;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { npcId, history } = (req.body ?? {}) as { npcId?: string; history?: ChatMessage[] };
  if (!npcId || !Array.isArray(history)) {
    return res.status(400).json({ error: 'Missing npcId or history' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured (set it in Vercel env)' });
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
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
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
    res.status(200).json({ reply });
  } catch (err: any) {
    console.error('[api/claude] error:', err?.message ?? err);
    res.status(500).json({ error: 'Claude call failed', detail: err?.message });
  }
}
