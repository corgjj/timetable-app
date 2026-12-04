import { useRef } from 'react';
import type { PointerEvent } from 'react';

/**
 * Horizontal swipe detection with pointer events (touch + mouse drag).
 * Returns handlers to spread on an element. Vertical scrolling is unaffected.
 */
export function useSwipe(onSwipe: (dir: 'left' | 'right') => void, threshold = 50) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (e: PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 'left' : 'right');
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
