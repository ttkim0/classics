import { useEffect, useRef } from 'react';

export function useKeyboard() {
  const keys = useRef(new Set<string>());

  useEffect(() => {
    // Expose the live key set so non-Player components (e.g. NPC proximity
    // handlers) can check keys without each adding their own listeners.
    (window as any).__keysPressed = keys.current;
    const down = (e: KeyboardEvent) => keys.current.add(e.code);
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  return keys;
}
