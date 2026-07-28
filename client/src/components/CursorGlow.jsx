import React, { useEffect, useRef } from 'react';

const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

export default function CursorGlow() {
  const glowRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (isTouch) return;
    let raf = null;

    const onMove = (e) => {
      const glow = glowRef.current;
      const dot = dotRef.current;
      if (!glow || !dot) return;
      glow.style.opacity = '1';
      dot.style.opacity = '0.9';
      if (!raf) {
        raf = requestAnimationFrame(() => {
          document.documentElement.style.setProperty('--cx', e.clientX + 'px');
          document.documentElement.style.setProperty('--cy', e.clientY + 'px');
          raf = null;
        });
      }
      const target = e.target.closest('a, button, .tilt-card, input, select, textarea');
      dot.classList.toggle('pointer-hover', !!target);
    };

    const onLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (isTouch) return null;

  return (
    <>
      <div ref={glowRef} className="cursor-glow" style={{ opacity: 0 }} />
      <div ref={dotRef} className="cursor-dot" style={{ opacity: 0 }} />
    </>
  );
}
