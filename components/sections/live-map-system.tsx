'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Truck, Shield, Search, Navigation, Zap, Check, Thermometer, Wind, AudioLines } from 'lucide-react';
import { SectionWrapper, SectionHeading, Reveal } from '../shared/section-primitives';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

type MapView = 'user' | 'vendor' | 'admin';

const viewConfig = {
  user: {
    icon: MapPin,
    label: 'User View',
    desc: 'Live tracking of your booked van arriving at your gate',
    color: '#5B8DEF',
  },
  vendor: {
    icon: Truck,
    label: 'Vendor View',
    desc: 'Real-time localized cluster routing and nearby demand',
    color: '#7FD6B5',
  },
  admin: {
    icon: Shield,
    label: 'Admin Hub',
    desc: 'Global vehicle health, safety verification, and IoT status',
    color: '#C5B3FF',
  },
};

export function LiveMapSystem() {
  const [view, setView] = useState<MapView>('user');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const config = viewConfig[view];
  const [cityHubs, setCityHubs] = useState<
    { city: string; area: string; x: string; y: string; vans: number; color: string }[]
  >([
    { city: 'Mumbai', area: 'Bandra / Juhu', x: '18%', y: '62%', vans: 0, color: '#5B8DEF' },
    { city: 'Delhi NCR', area: 'Gurgaon', x: '42%', y: '32%', vans: 0, color: '#7FD6B5' },
    { city: 'Bangalore', area: 'Indiranagar', x: '68%', y: '72%', vans: 0, color: '#C5B3FF' },
  ]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('vans').select('city').eq('status', 'active');
      if (data) {
        const cityCounts: Record<string, number> = {};
        for (const v of data) {
          const key = v.city.toLowerCase();
          cityCounts[key] = (cityCounts[key] || 0) + 1;
        }
        setCityHubs((prev) =>
          prev.map((hub) => {
            const key = hub.city.toLowerCase();
            const count = key.includes('mumbai') ? cityCounts['mumbai'] || 0
              : key.includes('delhi') ? cityCounts['delhi'] || cityCounts['delhi ncr'] || 0
              : key.includes('bangalore') ? cityCounts['bangalore'] || cityCounts['bengaluru'] || 0
              : 0;
            return { ...hub, vans: count };
          })
        );
      }
    })();
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setShowLeadCapture(true);
    }
  };

  return (
    <SectionWrapper id="map">
      <SectionHeading
        eyebrow="Tri-Centric Live Map"
        title={
          <>
            Real-time routing across the <span className="text-gradient">entire network</span>
          </>
        }
        subtitle="Toggle between user, vendor, and admin views to see exactly how location intelligence powers the Nivara ecosystem."
      />

      <div className="mt-12 grid lg:grid-cols-3 gap-6">
        {/* View toggle + search */}
        <Reveal className="lg:col-span-1">
          <div className="glass-panel rounded-3xl p-6 h-full flex flex-col">
            {/* View selector */}
            <div className="space-y-2 mb-6">
              {(Object.keys(viewConfig) as MapView[]).map((v) => {
                const cfg = viewConfig[v];
                return (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left',
                      view === v
                        ? 'glass-panel border-2'
                        : 'glass hover:bg-white/40 border-2 border-transparent'
                    )}
                    style={view === v ? { borderColor: cfg.color } : {}}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${cfg.color}20` }}
                    >
                      <cfg.icon className="w-5 h-5" style={{ color: cfg.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-foreground">{cfg.label}</div>
                      <div className="text-xs text-muted-foreground">{cfg.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Neighborhood search */}
            <div className="mt-auto">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                Is Nivara in your neighborhood yet?
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Enter your area or tech park..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
                />
              </div>
              <button
                onClick={handleSearch}
                className="mt-2 w-full rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-2.5 text-sm font-medium text-white shadow-lg shadow-nivara-sky/20"
              >
                Check Availability
              </button>
            </div>
          </div>
        </Reveal>

        {/* Map display */}
        <Reveal className="lg:col-span-2" delay={0.1}>
          <div className="glass-panel rounded-3xl p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-foreground">{config.label}</h3>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: `${config.color}15` }}>
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: config.color }} />
                <span className="text-xs font-medium" style={{ color: config.color }}>Live</span>
              </div>
            </div>

            {/* Interactive city corridor map */}
            <div className="relative h-80 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 overflow-hidden">
              {/* Subtle grid */}
              <div className="absolute inset-0 opacity-[0.04]" style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }} />

              {/* City corridor markers */}
              {cityHubs.map((hub) => (
                <div key={hub.city} className="absolute group" style={{ left: hub.x, top: hub.y, transform: 'translate(-50%, -50%)' }}>
                  {/* Pulse ring */}
                  <div className="absolute -inset-6 rounded-full animate-ping opacity-20" style={{ background: hub.color }} />
                  {/* Marker */}
                  <div className="relative w-12 h-12 rounded-full flex items-center justify-center border-2 border-white/20 shadow-xl cursor-pointer transition-transform group-hover:scale-110" style={{ background: `${hub.color}30`, backdropFilter: 'blur(8px)' }}>
                    <MapPin className="w-5 h-5" style={{ color: hub.color }} />
                    {/* Van count badge */}
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-slate-900 text-[10px] font-bold flex items-center justify-center">
                      {hub.vans}
                    </div>
                  </div>
                  {/* City label */}
                  <div className="absolute top-14 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
                    <div className="text-xs font-semibold text-white">{hub.city}</div>
                    <div className="text-[10px] text-white/50">{hub.area}</div>
                  </div>
                </div>
              ))}

              {/* Connecting corridors */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 320" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="corridor" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#5B8DEF" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="#7FD6B5" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#C5B3FF" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                <path d="M72 198 Q160 80 168 102" fill="none" stroke="url(#corridor)" strokeWidth="1.5" strokeDasharray="4 6" strokeLinecap="round" />
                <path d="M168 102 Q260 180 272 230" fill="none" stroke="url(#corridor)" strokeWidth="1.5" strokeDasharray="4 6" strokeLinecap="round" />
                <path d="M72 198 Q200 280 272 230" fill="none" stroke="url(#corridor)" strokeWidth="1.5" strokeDasharray="4 6" strokeLinecap="round" />
              </svg>

              {/* Live badge */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: config.color }} />
                <span className="text-xs font-medium text-white/70">Live Network</span>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 flex items-center gap-4 text-[10px] text-white/40">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-nivara-sky" />Mumbai</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-nivara-mint" />Delhi NCR</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: '#C5B3FF' }} />Bangalore</div>
              </div>

              {/* Real-time IoT telemetry panel — user view only */}
              {view === 'user' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute bottom-4 right-4 flex items-center gap-3 rounded-xl border border-cyan-400/30 bg-slate-900/80 backdrop-blur-md px-4 py-2.5 shadow-lg shadow-cyan-500/10"
                  style={{ boxShadow: '0 0 20px rgba(34, 211, 238, 0.15), inset 0 0 10px rgba(34, 211, 238, 0.05)' }}
                >
                  <div className="flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[11px] font-medium text-white/90">Cabin Temp</span>
                    <span className="text-[11px] font-bold text-cyan-400 tabular-nums">22°C</span>
                  </div>
                  <div className="w-px h-4 bg-white/15" />
                  <div className="flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[11px] font-medium text-white/90">O₂ Sat</span>
                    <span className="text-[11px] font-bold text-emerald-400 tabular-nums">96%</span>
                  </div>
                  <div className="w-px h-4 bg-white/15" />
                  <div className="flex items-center gap-1.5">
                    <AudioLines className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-[11px] font-medium text-white/90">Acoustic</span>
                    <span className="text-[11px] font-bold text-violet-400">Active Noise Isolation ON</span>
                    <motion.span
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-1.5 h-1.5 rounded-full bg-violet-400"
                    />
                  </div>
                </motion.div>
              )}
            </div>

            <p className="mt-3 text-xs text-muted-foreground">{config.desc}</p>
          </div>
        </Reveal>
      </div>

      {/* Lead capture modal */}
      <AnimatePresence>
        {showLeadCapture && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setShowLeadCapture(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-panel rounded-3xl p-8"
            >
              {leadSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-nivara-mint flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">Demand Registered!</h3>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ll notify you the moment Nivara arrives at {searchQuery}.
                  </p>
                  <button
                    onClick={() => { setShowLeadCapture(false); setLeadSubmitted(false); setSearchQuery(''); }}
                    className="mt-6 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint px-6 py-2.5 text-sm font-medium text-white"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    Demand Nivara For Your Society
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Nivara isn&apos;t at <span className="font-medium text-foreground">{searchQuery}</span> yet. Register your demand and we&apos;ll prioritize your area.
                  </p>
                  <input
                    type="email"
                    placeholder="Your email for updates"
                    className="w-full px-4 py-3 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors mb-3"
                  />
                  <input
                    type="text"
                    placeholder="Society / Tech Park name"
                    className="w-full px-4 py-3 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors mb-4"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowLeadCapture(false)}
                      className="flex-1 rounded-xl glass py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setLeadSubmitted(true)}
                      className="flex-1 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-2.5 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25"
                    >
                      Register Demand
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
