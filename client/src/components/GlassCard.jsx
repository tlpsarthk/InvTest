import React from 'react';
import { useTiltCard } from '../hooks/useTiltCard.js';
import { useReveal } from '../hooks/useReveal.js';

/**
 * Glass card with optional 3D tilt + scroll reveal.
 * Props: tilt (bool, default true), reveal (bool, default true), delay (ms), className, style
 */
export default function GlassCard({
  children,
  tilt = true,
  reveal = true,
  delay = 0,
  className = '',
  style = {},
  ...rest
}) {
  const { ref: tiltRef, onMouseMove, onMouseLeave } = useTiltCard();
  const { ref: revealRef, inView } = useReveal(delay);

  const setRefs = (el) => {
    tiltRef.current = el;
    revealRef.current = el;
  };

  return (
    <div
      ref={setRefs}
      onMouseMove={tilt ? onMouseMove : undefined}
      onMouseLeave={tilt ? onMouseLeave : undefined}
      className={`glass ${tilt ? 'tilt-card' : ''} ${reveal ? 'reveal' : ''} ${
        reveal && inView ? 'in-view' : ''
      } ${className}`}
      style={style}
      {...rest}
    >
      {tilt && <div className="tilt-shine" />}
      {children}
    </div>
  );
}
