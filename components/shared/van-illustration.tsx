'use client';

import { motion } from 'framer-motion';

interface VanIllustrationProps {
  className?: string;
  glowColor?: string;
}

export function VanIllustration({ className = '', glowColor = '#5B8DEF' }: VanIllustrationProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Ambient glow base */}
      <div
        className="absolute inset-0 blur-3xl opacity-30 rounded-full"
        style={{ background: `radial-gradient(circle at 50% 60%, ${glowColor}, transparent 70%)` }}
      />

      <svg
        viewBox="0 0 400 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="van-body" x1="0" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id="van-glass" x1="0" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor={glowColor} stopOpacity="0.8" />
            <stop offset="1" stopColor={glowColor} stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="van-accent" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5B8DEF" />
            <stop offset="1" stopColor="#7FD6B5" />
          </linearGradient>
          <filter id="glow-filter">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Shadow */}
        <ellipse cx="200" cy="250" rx="140" ry="12" fill="#000" opacity="0.08" />

        {/* Van body - isometric perspective */}
        <motion.g
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          {/* Main body */}
          <path
            d="M70 200 L70 120 Q70 100 90 100 L280 100 Q300 100 300 120 L300 200 Z"
            fill="url(#van-body)"
            stroke="url(#van-accent)"
            strokeWidth="2"
          />

          {/* Roof curve */}
          <path
            d="M90 100 Q200 80 280 100"
            fill="none"
            stroke="url(#van-accent)"
            strokeWidth="2"
          />

          {/* Front cabin */}
          <path
            d="M300 120 L340 130 Q350 132 350 145 L350 200 L300 200 Z"
            fill="url(#van-body)"
            stroke="url(#van-accent)"
            strokeWidth="2"
          />

          {/* Windshield */}
          <path
            d="M305 135 L335 142 Q340 143 340 150 L340 175 L305 175 Z"
            fill="url(#van-glass)"
            opacity="0.7"
          />

          {/* Side windows with glow */}
          <motion.rect
            x="100"
            y="115"
            width="55"
            height="50"
            rx="6"
            fill="url(#van-glass)"
            filter="url(#glow-filter)"
            animate={{ opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.rect
            x="170"
            y="115"
            width="55"
            height="50"
            rx="6"
            fill="url(#van-glass)"
            filter="url(#glow-filter)"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
          <motion.rect
            x="240"
            y="115"
            width="45"
            height="50"
            rx="6"
            fill="url(#van-glass)"
            filter="url(#glow-filter)"
            animate={{ opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />

          {/* Door line */}
          <line x1="165" y1="100" x2="165" y2="200" stroke="url(#van-accent)" strokeWidth="1.5" opacity="0.4" />

          {/* Accent stripe */}
          <rect x="70" y="175" width="230" height="3" fill="url(#van-accent)" opacity="0.6" />

          {/* Nivara logo on van */}
          <circle cx="200" cy="155" r="8" fill="url(#van-accent)" opacity="0.9" />
          <path d="M196 160V150L200 156L204 150V160" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />

          {/* Wheels */}
          <motion.circle cx="120" cy="205" r="22" fill="#1e293b" />
          <motion.circle cx="120" cy="205" r="14" fill="#334155" />
          <motion.circle cx="120" cy="205" r="6" fill="url(#van-accent)" />
          <motion.circle cx="280" cy="205" r="22" fill="#1e293b" />
          <motion.circle cx="280" cy="205" r="14" fill="#334155" />
          <motion.circle cx="280" cy="205" r="6" fill="url(#van-accent)" />

          {/* Headlight */}
          <motion.circle
            cx="345"
            cy="155"
            r="4"
            fill="#FEF3C7"
            filter="url(#glow-filter)"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Ambient particles from windows */}
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={120 + i * 70}
              cy={140}
              r="2"
              fill={glowColor}
              animate={{
                y: [-5, -40],
                opacity: [0.8, 0],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: i * 0.8,
                ease: 'easeOut',
              }}
            />
          ))}
        </motion.g>
      </svg>
    </div>
  );
}
