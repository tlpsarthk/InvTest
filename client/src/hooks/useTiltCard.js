import { useRef, useCallback } from 'react';

const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;
const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Attach to any glass card for a cursor-driven 3D tilt effect.
 * Usage: const tiltRef = useTiltCard(); <div ref={tiltRef} className="tilt-card glass">
 */
export function useTiltCard(maxTilt = 8) {
  const ref = useRef(null);

  const onMouseMove = useCallback(
    (e) => {
      if (isTouch || prefersReducedMotion || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * maxTilt * 2;
      const rotX = (0.5 - py) * maxTilt * 2;
      ref.current.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-3px)`;
      ref.current.style.setProperty('--mx', `${px * 100}%`);
      ref.current.style.setProperty('--my', `${py * 100}%`);
    },
    [maxTilt]
  );

  const onMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0)';
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
