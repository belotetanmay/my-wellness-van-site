'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sunrise, Sun, Sunset, Moon, TrendingDown, Check, Sparkles } from 'lucide-react';
import { SectionWrapper, SectionHeading, Reveal } from '../shared/section-primitives';
import { useBooking, triggerAuthModal } from '@/lib/booking-context';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

const timeSlots = [
  {
    id: 0,
    name: 'Morning',
    icon: Sunrise,
    focus: 'Energizing Reset Focus',
    desc: 'Start your day with clarity and vitality',
    multiplier: 1.0,
    tier: 'Optimized base value tier',
    color: '#FBBF24',
    bg: 'from-amber-400/20 to-orange-400/10',
  },
  {
    id: 1,
    name: 'Afternoon',
    icon: Sun,
    focus: 'Peak Corporate Decompression',
    desc: 'Mid-day reset between high-pressure meetings',
    multiplier: 1.25,
    tier: 'Mid-day adjustment tier',
    color: '#5B8DEF',
    bg: 'from-nivara-sky/20 to-nivara-sky/10',
  },
  {
    id: 2,
    name: 'Evening',
    icon: Sunset,
    focus: 'Post-Work Metabolic Recovery',
    desc: 'Unwind after a demanding day',
    multiplier: 1.5,
    tier: 'Dynamic peak demand value tier',
    color: '#C5B3FF',
    bg: 'from-nivara-lavender/20 to-nivara-lavender/10',
  },
  {
    id: 3,
    name: 'Night',
    icon: Moon,
    focus: 'Deep Sleep Prep Focus',
    desc: 'Tranquil session for restorative rest',
    multiplier: 1.15,
    tier: 'Late-night tranquil session tier',
    color: '#7FD6B5',
    bg: 'from-nivara-mint/20 to-nivara-mint/10',
  },
];

const sessionDurations = [
  {
    minutes: 15,
    basePrice: 299,
    name: 'Quick-Burst Reset',
    features: [
      'Zero-gravity massage chair',
      'Aromatherapy starter pod',
      'Standard chromotherapy lighting',
      'IoT smart-access check-in',
    ],
  },
  {
    minutes: 30,
    basePrice: 499,
    name: 'Deep Sensory Reset',
    features: [
      'Personalized aromatherapy (3 scents)',
      'Custom haptic massage chair configurations',
      'Full chromotherapy palette',
      'Spatial audio soundscape selection',
      'Climate-controlled acoustic isolation',
    ],
  },
  {
    minutes: 45,
    basePrice: 699,
    name: 'Total Immersion Reset',
    features: [
      'Everything in Deep Sensory, plus:',
      'Guided decompression narration',
      'Extended chromotherapy session',
      'Premium essential oil blend',
      'Post-session wellness report',
    ],
  },
];

const tierNameMap: Record<number, string> = {
  15: 'Quick-Burst Reset',
  30: 'Deep Sensory Reset',
  45: 'Total Immersion Reset',
};

export function PricingEngine() {
  const [timeSlot, setTimeSlot] = useState(0);
  const [clusterSavings, setClusterSavings] = useState(true);
  const { availableSlots, bookSession, pulseKey, tierAvailability } = useBooking();
  const currentSlot = timeSlots[timeSlot];
  const [dbPricing, setDbPricing] = useState<Record<number, { base: number; cluster: number } | null>>({});

  useEffect(() => {
    (async () => {
      const tod = currentSlot.id === 0 ? 'morning' : currentSlot.id === 1 ? 'afternoon' : currentSlot.id === 2 ? 'evening' : 'night';
      const { data } = await supabase
        .from('pricing_tiers')
        .select('tier_name, base_price, cluster_price')
        .eq('time_of_day', tod);
      if (data) {
        const map: Record<number, { base: number; cluster: number } | null> = {};
        for (const row of data) {
          const mins = row.tier_name === 'Quick-Burst Reset' ? 15 : row.tier_name === 'Deep Sensory Reset' ? 30 : 45;
          map[mins] = { base: row.base_price, cluster: row.cluster_price };
        }
        setDbPricing(map);
      }
    })();
  }, [timeSlot]);

  const calculatePrice = (base: number, minutes: number) => {
    const dbEntry = dbPricing[minutes];
    if (dbEntry) {
      return clusterSavings ? dbEntry.cluster : dbEntry.base;
    }
    let price = Math.round(base * currentSlot.multiplier);
    if (clusterSavings) price = Math.round(price * 0.85);
    return price;
  };

  return (
    <SectionWrapper id="pricing">
      <SectionHeading
        eyebrow="Day-Part Pricing Engine"
        title={
          <>
            Dynamic pricing that reflects <span className="text-gradient">real-world demand</span>
          </>
        }
        subtitle="Our intelligent pricing engine adjusts valuations based on peak times and cluster-scheduling efficiency. Toggle the cluster savings to see how proximity reduces costs."
      />

      {/* Live availability banner */}
      <Reveal delay={0.05}>
        <div className="mt-6 flex items-center justify-center gap-3 glass-panel rounded-full px-5 py-2.5 w-fit mx-auto">
          <div className="flex items-center gap-2">
            <div className={cn('w-2 h-2 rounded-full', availableSlots > 5 ? 'bg-nivara-mint' : 'bg-amber-500', 'animate-pulse')} />
            <span className="text-sm font-medium text-foreground">
              <motion.span
                key={pulseKey}
                initial={{ scale: 1.15, color: '#5B8DEF' }}
                animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
                transition={{ duration: 0.4 }}
                className="inline-block tabular-nums"
              >
                {availableSlots}
              </motion.span>{' '}
              vans initializing for launch
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <span className="text-xs text-muted-foreground">Cluster pricing {clusterSavings ? 'active' : 'inactive'}</span>
        </div>
      </Reveal>

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        {/* Time selector + cluster toggle */}
        <Reveal className="lg:col-span-1">
          <div className="glass-panel rounded-3xl p-6 h-full">
            <div className="text-sm font-medium text-foreground mb-4">Select Time of Day</div>

            <div className="space-y-2">
              {timeSlots.map((slot, i) => (
                <button
                  key={slot.id}
                  onClick={() => setTimeSlot(i)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left',
                    timeSlot === i
                      ? 'glass-panel border-2'
                      : 'glass hover:bg-white/40 border-2 border-transparent'
                  )}
                  style={timeSlot === i ? { borderColor: slot.color } : {}}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${slot.color}20` }}
                  >
                    <slot.icon className="w-5 h-5" style={{ color: slot.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground">{slot.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{slot.focus}</div>
                  </div>
                  {timeSlot === i && (
                    <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: slot.color }}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Cluster savings toggle */}
            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-nivara-mint/10 to-nivara-sky/5 border border-nivara-mint/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-nivara-mint" />
                  <span className="text-sm font-medium text-foreground">Cluster Scheduling</span>
                </div>
                <button
                  onClick={() => setClusterSavings(!clusterSavings)}
                  className={cn(
                    'relative w-11 h-6 rounded-full transition-colors',
                    clusterSavings ? 'bg-nivara-mint' : 'bg-muted'
                  )}
                >
                  <motion.div
                    className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                    animate={{ left: clusterSavings ? '22px' : '2px' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                {clusterSavings
                  ? 'Vans drive once to your hub and stay stationary — zero transit distance means 15% savings passed to you.'
                  : 'Standard pricing without cluster optimization savings applied.'}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Pricing cards */}
        <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4 items-start relative z-30">
          {sessionDurations.map((session, i) => {
            const price = calculatePrice(session.basePrice, session.minutes);
            const dbEntry = dbPricing[session.minutes];
            const originalBase = dbEntry ? dbEntry.base : Math.round(session.basePrice * currentSlot.multiplier);
            const savings = clusterSavings ? originalBase - price : 0;

            return (
              <Reveal key={session.minutes} delay={i * 0.1}>
                <div className="flex flex-col items-center relative z-40">
                  {/* Dedicated h-7 spacer row for badge — relative flex, never overlaps */}
                  <div className="h-7 flex items-center justify-center mb-2 relative z-40">
                    {i === 1 && (
                      <div className="relative z-40 px-4 py-1 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint text-white text-[10px] font-semibold uppercase tracking-wider shadow-lg shadow-nivara-sky/30">
                        Most Popular
                      </div>
                    )}
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      'glass-panel rounded-3xl p-6 w-full flex flex-col relative overflow-hidden hover:scale-[1.02] transform-gpu transition-all ease-out duration-300',
                      i === 1 && 'ring-2 ring-nivara-sky/30'
                    )}
                  >
                    {/* Background glow */}
                    <div className={cn('absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none', currentSlot.bg)} />

                    <div className="relative flex flex-col h-full">
                      <div className="text-sm font-semibold text-foreground">{session.name}</div>
                      <div className="text-xs text-muted-foreground">{session.minutes} minutes · {currentSlot.name} tier</div>

                      <div className="mt-4">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${price}-${timeSlot}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-semibold text-foreground">₹{price}</span>
                            </div>
                            {savings > 0 && (
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-xs text-muted-foreground line-through">₹{originalBase}</span>
                                <span className="text-xs font-medium text-nivara-mint">Save ₹{savings}</span>
                              </div>
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {/* Luxury feature bullets */}
                      <ul className="mt-4 space-y-2 flex-1">
                        {session.features.map((feat, fi) => (
                          <li key={fi} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                            <Check className="w-3.5 h-3.5 text-nivara-mint flex-shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 pt-4 border-t border-border/30 relative z-50">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                          {currentSlot.tier}
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            triggerAuthModal();
                          }}
                          className="relative z-50 pointer-events-auto cursor-pointer w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint py-2.5 text-sm font-medium text-white shadow-lg shadow-nivara-sky/20 hover:shadow-nivara-sky/30 transition-shadow active:scale-[0.98]"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Book {session.minutes} min
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
