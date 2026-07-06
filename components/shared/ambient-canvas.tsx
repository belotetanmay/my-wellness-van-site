'use client';

import { useEffect, useRef } from 'react';

interface AmbientCanvasProps {
  className?: string;
  colorShift?: string;
}

export function AmbientCanvas({ className = '', colorShift }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);
    let time = 0;

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      height = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };
    window.addEventListener('resize', handleResize);

    const handleMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * window.devicePixelRatio,
        y: (e.clientY - rect.top) * window.devicePixelRatio,
      };
    };
    canvas.addEventListener('mousemove', handleMouse);

    const colors = colorShift
      ? colorShift.split(',').map((c) => c.trim())
      : ['#5B8DEF', '#7FD6B5', '#C5B3FF'];

    const draw = () => {
      time += 0.003;
      ctx.clearRect(0, 0, width, height);

      // Draw flowing gradient waves
      for (let i = 0; i < 3; i++) {
        const color = colors[i % colors.length];
        const offset = i * 0.5;
        const amplitude = 40 + i * 20;
        const frequency = 0.003 + i * 0.001;
        const yBase = height * (0.3 + i * 0.2);

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width; x += 4) {
          const y =
            yBase +
            Math.sin(x * frequency + time + offset) * amplitude +
            Math.sin(x * frequency * 2 + time * 1.5 + offset) * (amplitude / 2);
          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, yBase - amplitude, 0, height);
        gradient.addColorStop(0, color + '20');
        gradient.addColorStop(0.5, color + '10');
        gradient.addColorStop(1, color + '00');
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Draw floating particles
      const particleCount = 30;
      for (let i = 0; i < particleCount; i++) {
        const seed = i * 137.5;
        const x = (Math.sin(time * 0.5 + seed) * 0.5 + 0.5) * width;
        const y = (Math.cos(time * 0.3 + seed * 1.3) * 0.5 + 0.5) * height;
        const size = 1 + Math.sin(time + seed) * 1.5;
        const opacity = 0.15 + Math.sin(time * 2 + seed) * 0.1;

        // Mouse influence
        const dx = x - mouseRef.current.x;
        const dy = y - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - dist / 200);
        const px = x + dx * influence * 0.3;
        const py = y + dy * influence * 0.3;

        const color = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.5, size + influence * 2), 0, Math.PI * 2);
        ctx.fillStyle = color + Math.round(opacity * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }

      // Radial glow following mouse
      if (mouseRef.current.x > 0) {
        const glowGradient = ctx.createRadialGradient(
          mouseRef.current.x,
          mouseRef.current.y,
          0,
          mouseRef.current.x,
          mouseRef.current.y,
          200 * window.devicePixelRatio
        );
        glowGradient.addColorStop(0, colors[0] + '15');
        glowGradient.addColorStop(1, colors[0] + '00');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(0, 0, width, height);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouse);
    };
  }, [colorShift]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
      style={{ display: 'block' }}
    />
  );
}
