'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, motion } from 'framer-motion';
import { Activity, Star, Leaf, Building2 } from 'lucide-react';
import { SectionWrapper } from '../shared/section-primitives';
import { useBooking } from '@/lib/booking-context';

function CountUp({ end, duration = 2, decimals = 0, suffix = '' }: { end: number; duration?: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(end * easeOut);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [inView, end, duration]);

  return (
    <span ref={ref}>{count.toFixed(decimals)}{suffix}</span>
  );
}

export function SocialProof() {
  const { sessionsDelivered, activeBookings, pulseKey } = useBooking();

  const metrics = [
    {
      icon: Activity,
      value: sessionsDelivered,
      suffix: '',
      label: 'Sessions Booked',
      color: '#5B8DEF',
      decimals: 0,
      pulse: true,
    },
    {
      icon: Star,
      value: null as number | null,
      suffix: '',
      label: 'Avg. Rating',
      color: '#7FD6B5',
      decimals: 0,
      pulse: false,
    },
    {
      icon: Leaf,
      value: 0,
      suffix: '',
      label: 'Fleet Status: Initializing for Launch',
      color: '#C5B3FF',
      decimals: 0,
      pulse: true,
    },
    {
      icon: Building2,
      value: activeBookings,
      suffix: '',
      label: 'Active Bookings Right Now',
      color: '#5B8DEF',
      decimals: 0,
      pulse: true,
    },
  ];

  return (
    <SectionWrapper id="metrics" className="py-16 sm:py-20">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-nivara-sky/5 to-transparent" />

      <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="glass-panel rounded-3xl p-6 text-center group hover:scale-105 transform-gpu transition-all ease-out duration-300"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: `${m.color}15` }}
            >
              <m.icon className="w-6 h-6" style={{ color: m.color }} />
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-display text-foreground">
              {m.value === null ? (
                <span className="text-muted-foreground">—</span>
              ) : m.pulse ? (
                <motion.span
                  key={pulseKey}
                  initial={{ scale: 1.2, color: m.color }}
                  animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
                  transition={{ duration: 0.5 }}
                  className="inline-block tabular-nums"
                >
                  <CountUp end={m.value} suffix={m.suffix} decimals={m.decimals} duration={1} />
                </motion.span>
              ) : (
                <CountUp end={m.value} suffix={m.suffix} decimals={m.decimals} />
              )}
            </div>
            <div className="mt-2 text-xs sm:text-sm text-muted-foreground leading-snug">
              {m.label}
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
