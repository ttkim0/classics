import { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { speak, stopSpeaking } from '../lib/voice';

export function DialogueBox() {
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const closeDialogue = useGameStore((s) => s.closeDialogue);
  const dialogueHistory = useGameStore((s) => s.dialogueHistory);
  const appendMessage = useGameStore((s) => s.appendMessage);
  const isNpcResponding = useGameStore((s) => s.isNpcResponding);
  const setNpcResponding = useGameStore((s) => s.setNpcResponding);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);

  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hadDialogue = useRef(false);

  useEffect(() => {
    if (activeNpcId) {
      hadDialogue.current = true;
      document.exitPointerLock?.();
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (hadDialogue.current) {
      // Only stop speech when an open conversation is CLOSED — not on initial
      // mount, which would otherwise cancel the arrival guide's first narration.
      hadDialogue.current = false;
      stopSpeaking();
    }
  }, [activeNpcId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [activeNpcId, dialogueHistory]);

  if (!activeNpcId) return null;

  const messages = dialogueHistory[activeNpcId] ?? [];

  const send = async () => {
    const text = input.trim();
    if (!text || isNpcResponding) return;
    setInput('');
    appendMessage(activeNpcId, { role: 'player', text });
    setNpcResponding(true);
    try {
      const res = await fetch('/api/claude/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npcId: activeNpcId,
          history: [...messages, { role: 'player', text }],
        }),
      });
      const data = await res.json();
      const reply = data.reply ?? '(silence)';
      appendMessage(activeNpcId, { role: 'npc', text: reply });
      if (voiceEnabled) speak(reply, activeNpcId);
    } catch (err) {
      appendMessage(activeNpcId, { role: 'npc', text: '(The philosopher is unreachable.)' });
    } finally {
      setNpcResponding(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      left: '50%',
      bottom: 24,
      transform: 'translateX(-50%)',
      width: 'min(720px, 92vw)',
      background: 'rgba(20, 14, 8, 0.92)',
      border: '1px solid #8a6f3f',
      borderRadius: 8,
      padding: 16,
      color: '#f5e9c8',
      fontFamily: 'Georgia, serif',
      boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <strong style={{ fontSize: 16 }}>{activeNpcId.charAt(0).toUpperCase() + activeNpcId.slice(1)}</strong>
        <button
          onClick={closeDialogue}
          style={{ background: 'none', border: 'none', color: '#f5e9c8', cursor: 'pointer', fontSize: 16 }}
        >
          ✕
        </button>
      </div>
      <div
        ref={scrollRef}
        style={{ maxHeight: 240, overflowY: 'auto', marginBottom: 12, fontSize: 14, lineHeight: 1.5 }}
      >
        {messages.length === 0 && (
          <div style={{ opacity: 0.6, fontStyle: 'italic' }}>
            He regards you from his barrel, squinting against the sun. Speak.
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <span style={{ color: m.role === 'player' ? '#bcd4ff' : '#f5cf7d', fontWeight: 600 }}>
              {m.role === 'player' ? 'You' : activeNpcId}:
            </span>{' '}
            {m.text}
          </div>
        ))}
        {isNpcResponding && <div style={{ opacity: 0.6, fontStyle: 'italic' }}>…</div>}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
            if (e.key === 'Escape') closeDialogue();
          }}
          placeholder="Address the philosopher…"
          style={{
            flex: 1,
            padding: '8px 10px',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid #8a6f3f',
            borderRadius: 4,
            color: '#f5e9c8',
            fontFamily: 'Georgia, serif',
            fontSize: 14,
            outline: 'none',
          }}
        />
        <button
          onClick={send}
          disabled={isNpcResponding}
          style={{
            padding: '8px 14px',
            background: '#8a6f3f',
            border: 'none',
            borderRadius: 4,
            color: '#1a1208',
            cursor: 'pointer',
            fontFamily: 'Georgia, serif',
            fontWeight: 600,
          }}
        >
          Speak
        </button>
      </div>
    </div>
  );
}
