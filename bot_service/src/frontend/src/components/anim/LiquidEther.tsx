import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

export interface LiquidEtherProps {
  colors?: string[]; // hex colors
  blobCount?: number; // number of moving blobs (defaults to colors length or 4)
  mouseForce?: number;
  cursorSize?: number;
  isViscous?: boolean;
  viscous?: number; // diffusion iterations when viscous (placeholder for future enhancements)
  iterationsViscous?: number;
  iterationsPoisson?: number;
  resolution?: number; // 0..1 multiplier (render resolution scale)
  isBounce?: boolean;
  autoDemo?: boolean;
  autoSpeed?: number;
  autoIntensity?: number;
  takeoverDuration?: number;
  autoResumeDelay?: number;
  autoRampDuration?: number;
  intensity?: number; // overall alpha multiplier 0..2
  blur?: number; // CSS blur amount (px)
  className?: string;
  style?: React.CSSProperties;
  debug?: boolean; // draw debug overlays
}

// Light-weight liquid like color blending effect. This is a simplified interpretation for demo purposes – not a full fluid solver.
export const LiquidEther: React.FC<LiquidEtherProps> = ({
  colors = ['#5227FF', '#FF9FFC', '#B19EEF'],
  blobCount,
  mouseForce = 20,
  cursorSize = 120,
  isViscous = false,
  viscous = 30,
  iterationsViscous = 32,
  iterationsPoisson = 32,
  resolution = 0.6,
  isBounce = false,
  autoDemo = true,
  autoSpeed = 0.6,
  autoIntensity = 2.2,
  takeoverDuration = 0.25,
  autoResumeDelay = 3000,
  autoRampDuration = 0.6,
  intensity = 1.1,
  blur = 28,
  className,
  style,
  debug = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>();
  const lastInteraction = useRef<number>(Date.now());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr * resolution));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr * resolution));
    };
    resize();
    window.addEventListener('resize', resize);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    type Blob = { x: number; y: number; r: number; vx: number; vy: number; color: string };
    const targetBlobCount = blobCount || Math.max(colors.length, 4);
    const palette = [...colors];
    while (palette.length < targetBlobCount) {
      palette.push(colors[palette.length % colors.length]);
    }
    const blobs: Blob[] = palette.slice(0, targetBlobCount).map((c, i) => ({
      x: (i + 1) / (targetBlobCount + 1) * canvas.width,
      y: canvas.height * (0.35 + 0.3 * Math.random()),
      r: (canvas.width + canvas.height) / 8 * (0.6 + Math.random()*0.6),
      vx: (Math.random() - 0.5) * autoSpeed,
      vy: (Math.random() - 0.5) * autoSpeed,
      color: c,
    }));

    const pointer = { x: -9999, y: -9999, down: false };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) * (canvas.width / rect.width);
      pointer.y = (e.clientY - rect.top) * (canvas.height / rect.height);
      lastInteraction.current = Date.now();
    };
    const onLeave = () => { pointer.x = -9999; pointer.y = -9999; };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // update
      blobs.forEach(b => {
        if (autoDemo && Date.now() - lastInteraction.current > autoResumeDelay) {
          b.vx += (Math.random() - 0.5) * 0.05 * autoIntensity;
          b.vy += (Math.random() - 0.5) * 0.05 * autoIntensity;
        }
        b.x += b.vx;
        b.y += b.vy;
        if (isBounce) {
          if (b.x < b.r || b.x > canvas.width - b.r) b.vx *= -1;
          if (b.y < b.r || b.y > canvas.height - b.r) b.vy *= -1;
        }
        b.x = (b.x + canvas.width) % canvas.width;
        b.y = (b.y + canvas.height) % canvas.height;
        // attraction to pointer
        const dx = b.x - pointer.x;
        const dy = b.y - pointer.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < cursorSize) {
          const f = (1 - dist / cursorSize) * mouseForce;
            b.vx += (dx / dist) * f * 0.01;
            b.vy += (dy / dist) * f * 0.01;
        }
      });

      // draw metaball-like additive blobs
      blobs.forEach(b => {
        const grd = ctx.createRadialGradient(b.x, b.y, b.r * 0.05, b.x, b.y, b.r);
        grd.addColorStop(0, hexToRgba(b.color, 1.0 * intensity));
        grd.addColorStop(0.4, hexToRgba(b.color, 0.6 * intensity));
        grd.addColorStop(1, hexToRgba(b.color, 0));
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        if (debug) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = '#ffffff22';
          ctx.strokeRect(b.x-2, b.y-2, 4,4);
        }
      });
      ctx.globalCompositeOperation = 'source-over';

      rafRef.current = requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [colors, mouseForce, cursorSize, isViscous, viscous, iterationsViscous, iterationsPoisson, resolution, isBounce, autoDemo, autoSpeed, autoIntensity, takeoverDuration, autoResumeDelay, autoRampDuration]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ 
        width: '100%', 
        height: '100%', 
        display: 'block', 
        position: 'absolute', 
        inset: 0, 
        filter: `blur(${blur}px) saturate(180%) brightness(1.2)`, 
        mixBlendMode: 'screen',
        zIndex: 1,
        ...style 
      }}
    />
  );
};

export default LiquidEther;

// Utility convert hex -> rgba string
function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace('#','');
  const bigint = parseInt(h,16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}
