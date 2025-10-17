import React, { useRef, useEffect } from 'react';
import { clsx } from 'clsx';

interface MarqueeProps {
  items: React.ReactNode[];
  speed?: number; // pixels per second
  className?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({ items, speed = 60, className }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let animationFrame: number; let start: number | null = null;
    const step = (ts: number) => {
      if (start == null) start = ts;
      const delta = ts - start;
      const dist = (delta / 1000) * speed;
      track.style.transform = `translateX(${- (dist % track.scrollWidth)}px)`;
      animationFrame = requestAnimationFrame(step);
    };
    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [speed, items]);

  return (
    <div ref={containerRef} className={clsx('relative w-full overflow-hidden', className)}>
      <div ref={trackRef} className="flex w-max gap-8 px-4 select-none">
        {items.concat(items).map((item, i) => (
          <div key={i} className="text-sm text-neutral-400 whitespace-nowrap">{item}</div>
        ))}
      </div>
    </div>
  );
};
