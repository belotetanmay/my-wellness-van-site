'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Play } from 'lucide-react';
import { MagneticButton } from '../shared/magnetic-button';
import { useBooking } from '@/lib/booking-context';
import type { AppMode } from '../shared/navbar';

interface HeroProps {
  mode: AppMode;
  onOpenPortal: () => void;
}

export function Hero({ mode, onOpenPortal }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { sessionsDelivered, availableSlots, pulseKey } = useBooking();

  const individualContent = {
    subheading:
      'Smart mobile recovery suites delivering climate-controlled, synchronized bio-hacking therapies directly to your doorstep via real-time cloud automation.',
  };

  const vendorContent = {
    subheading:
      'Join the Nivara network and transform your vehicle into a high-earning, stationary stress-relief sanctuary. Our clustering algorithm fills your schedule, minimizes fuel costs, and maximizes hourly utilization.',
  };

  const content = mode === 'individual' ? individualContent : vendorContent;

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* === CINE-WELLNESS VIDEO BACKGROUND === */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
        >
          <source src="/assets/images/Cinematic_ultra-realistic_slow-motion_drone_slider_shot_of_high-end_luxury_mobile_wellness_van_interior,_warm_golden_hour_ambient_lighting,_real_burning_massage_candles,_hot_therapeutic_stones_emitting_soft_visib.mp4" type="video/mp4" />
        </video>

        {/* Deep cinematic gradient veil — dark amber tint for razor-sharp text */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-amber-950/20 to-[#0A0603] z-10" />
      </div>

      {/* Floating ambient orbs */}
      <motion.div
        className="absolute top-1/4 left-4 sm:left-10 w-48 sm:w-72 h-48 sm:h-72 rounded-full bg-nivara-sky/20 blur-3xl pointer-events-none"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 right-4 sm:right-10 w-56 sm:w-96 h-56 sm:h-96 rounded-full bg-nivara-mint/15 blur-3xl pointer-events-none"
        animate={{ x: [0, -25, 0], y: [0, 20, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/2 right-1/3 w-40 sm:w-64 h-40 sm:h-64 rounded-full bg-nivara-lavender/15 blur-3xl pointer-events-none"
        animate={{ x: [0, 20, 0], y: [0, 15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* === CONTENT === */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 w-full pt-20 pb-16">
        <div className="text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-6"
          >
            <Sparkles className="w-4 h-4 text-nivara-sky" />
            <span className="text-xs font-medium text-white/90">
              {mode === 'individual'
                ? 'IoT-Enabled On-Demand Wellness'
                : 'Fleet Revenue Optimization Platform'}
            </span>
          </motion.div>

          {/* Headline — solid high-contrast white and premium gold, no clip glitch */}
          <motion.h1
            key={mode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl text-white"
          >
            {mode === 'individual' ? (
              <>
                IoT-Enabled{' '}
                <span className="text-amber-400">On-Demand Wellness Vans</span>
              </>
            ) : (
              <>
                Turn Your Van Into a{' '}
                <span className="text-amber-400">Premium Wellness Asset.</span>
              </>
            )}
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mt-6 text-base sm:text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed"
          >
            {content.subheading}
          </motion.p>

          {/* Single CTA — "Get Started" button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <MagneticButton
              onClick={onOpenPortal}
              variant="primary"
              className="w-full sm:w-auto"
            >
              <Sparkles className="w-4 h-4" />
              Get Started
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </motion.div>

          {/* Trust indicators — dynamic from booking context */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-white/60"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['bg-nivara-sky', 'bg-nivara-mint', 'bg-nivara-lavender'].map((c, i) => (
                  <div key={i} className={`w-7 h-7 rounded-full ${c} border-2 border-white/20`} />
                ))}
              </div>
              <span>
                <motion.span
                  key={pulseKey}
                  initial={{ scale: 1.2, color: '#5B8DEF' }}
                  animate={{ scale: 1, color: 'rgba(255,255,255,0.6)' }}
                  transition={{ duration: 0.4 }}
                  className="inline-block tabular-nums font-medium"
                >
                  {sessionsDelivered.toLocaleString('en-IN')}
                </motion.span>
                {' '}sessions booked
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="text-amber-400">★★★★★</span>
              <span>Avg. rating: <span className="text-white/40">—</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5" />
              <span>
                <motion.span
                  key={`slots-${pulseKey}`}
                  initial={{ scale: 1.2, color: '#7FD6B5' }}
                  animate={{ scale: 1, color: 'rgba(255,255,255,0.6)' }}
                  transition={{ duration: 0.4 }}
                  className="inline-block tabular-nums font-medium"
                >
                  {availableSlots}
                </motion.span>
                {' '}vans initializing for launch
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
      >
        <span className="text-xs text-white/50">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-5 h-9 rounded-full border-2 border-white/30 flex items-start justify-center p-1"
        >
          <div className="w-1 h-2 rounded-full bg-nivara-sky" />
        </motion.div>
      </motion.div>
    </section>
  );
}
