'use client';

import { motion } from 'framer-motion';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative flex-shrink-0" style={{ width: 36, height: 36 }}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="nivara-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5B8DEF" />
              <stop offset="0.5" stopColor="#7FD6B5" />
              <stop offset="1" stopColor="#C5B3FF" />
            </linearGradient>
            <linearGradient id="nivara-grad-2" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5B8DEF" stopOpacity="0.9" />
              <stop offset="1" stopColor="#7FD6B5" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#nivara-grad)" fillOpacity="0.08" />
          <rect x="2" y="2" width="44" height="44" rx="14" stroke="url(#nivara-grad)" strokeWidth="1.5" strokeOpacity="0.3" />
          <path
            d="M14 34V14L24 28L34 14V34"
            stroke="url(#nivara-grad-2)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="20" r="3" fill="url(#nivara-grad)" />
        </svg>
      </div>
      <span className="font-display text-xl font-semibold tracking-tight text-foreground">
        Nivara
      </span>
    </div>
  );
}

export function AnimatedLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <motion.div
        className="relative flex-shrink-0"
        style={{ width: 36, height: 36 }}
        whileHover={{ scale: 1.08 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="nivara-anim-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5B8DEF" />
              <stop offset="0.5" stopColor="#7FD6B5" />
              <stop offset="1" stopColor="#C5B3FF" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#nivara-anim-grad)" fillOpacity="0.08" />
          <rect x="2" y="2" width="44" height="44" rx="14" stroke="url(#nivara-anim-grad)" strokeWidth="1.5" strokeOpacity="0.3" />
          <motion.path
            d="M14 34V14L24 28L34 14V34"
            stroke="url(#nivara-anim-grad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="24"
            cy="20"
            r="3"
            fill="url(#nivara-anim-grad)"
            animate={{ scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </motion.div>
      <span className="font-display text-xl font-semibold tracking-tight text-foreground">
        Nivara
      </span>
    </div>
  );
}
