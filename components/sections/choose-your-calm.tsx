'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, Sun, Music, Check } from 'lucide-react';
import { SectionWrapper, SectionHeading, Reveal } from '../shared/section-primitives';
import { cn } from '@/lib/utils';

type TabType = 'aroma' | 'light' | 'audio';

const aromaOptions = [
  { name: 'Lavender', color: '#C5B3FF', desc: 'Deep relaxation & sleep prep', particle: '#C5B3FF' },
  { name: 'Eucalyptus', color: '#7FD6B5', desc: 'Mental clarity & respiratory ease', particle: '#7FD6B5' },
  { name: 'Citrus', color: '#FBBF24', desc: 'Energizing mood elevation', particle: '#FBBF24' },
];

const lightOptions = [
  { name: 'Sunset Copper', glow: 'rgba(251, 146, 60, 0.4)', desc: 'Warm, grounding amber tones' },
  { name: 'Ocean Deep', glow: 'rgba(91, 141, 239, 0.4)', desc: 'Cool, expansive blue calm' },
  { name: 'Forest Neon', glow: 'rgba(127, 214, 181, 0.4)', desc: 'Vital, fresh green energy' },
];

const audioOptions = [
  { name: 'Binaural Beats', desc: 'Scientifically tuned frequency therapy', waveColor: '#5B8DEF' },
  { name: 'Rain Over Cabin', desc: 'Immersive natural soundscape', waveColor: '#7FD6B5' },
  { name: 'Guided Decompression', desc: 'Expert-led breathwork narration', waveColor: '#C5B3FF' },
];

export function ChooseYourCalm() {
  const [activeTab, setActiveTab] = useState<TabType>('aroma');
  const [aroma, setAroma] = useState(0);
  const [light, setLight] = useState(0);
  const [audio, setAudio] = useState(0);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const particleId = useRef(0);

  const currentAroma = aromaOptions[aroma];
  const currentLight = lightOptions[light];
  const currentAudio = audioOptions[audio];

  // Spawn floating particles when aroma changes
  useEffect(() => {
    const newParticles = Array.from({ length: 12 }, () => ({
      id: particleId.current++,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: currentAroma.particle,
    }));
    setParticles(newParticles);
    const timer = setTimeout(() => setParticles([]), 3000);
    return () => clearTimeout(timer);
  }, [aroma, currentAroma.particle]);

  const tabs = [
    { id: 'aroma' as TabType, label: 'Aromatherapy', icon: Flower2 },
    { id: 'light' as TabType, label: 'Lighting', icon: Sun },
    { id: 'audio' as TabType, label: 'Audio', icon: Music },
  ];

  return (
    <SectionWrapper id="experience">
      <SectionHeading
        eyebrow="The IoT Console"
        title={
          <>
            Choose Your <span className="text-gradient">Calm</span>
          </>
        }
        subtitle="Preview your session customization in real-time. Every sense is yours to orchestrate — scent, light, and sound, tuned to your exact preference."
      />

      <div className="mt-12 grid lg:grid-cols-5 gap-6">
        {/* Console panel */}
        <Reveal className="lg:col-span-3" delay={0.1}>
          <div className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            {/* Dynamic radial glow based on lighting selection */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{
                background: `radial-gradient(circle at 50% 50%, ${currentLight.glow}, transparent 70%)`,
              }}
              transition={{ duration: 1 }}
            />

            {/* Tab selector */}
            <div className="relative flex gap-2 mb-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-nivara-sky to-nivara-mint text-white shadow-lg shadow-nivara-sky/20'
                      : 'glass text-muted-foreground hover:text-foreground'
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="relative min-h-[280px]">
              <AnimatePresence mode="wait">
                {/* Aroma tab */}
                {activeTab === 'aroma' && (
                  <motion.div
                    key="aroma"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    {aromaOptions.map((opt, i) => (
                      <button
                        key={opt.name}
                        onClick={() => setAroma(i)}
                        className={cn(
                          'w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left',
                          aroma === i
                            ? 'glass-panel border-2'
                            : 'glass hover:bg-white/40 border-2 border-transparent'
                        )}
                        style={aroma === i ? { borderColor: opt.color } : {}}
                      >
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: `${opt.color}20` }}
                        >
                          <Flower2 className="w-6 h-6" style={{ color: opt.color }} />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-foreground">{opt.name}</div>
                          <div className="text-sm text-muted-foreground">{opt.desc}</div>
                        </div>
                        {aroma === i && (
                          <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: opt.color }}>
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}

                {/* Light tab */}
                {activeTab === 'light' && (
                  <motion.div
                    key="light"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    {lightOptions.map((opt, i) => (
                      <button
                        key={opt.name}
                        onClick={() => setLight(i)}
                        className={cn(
                          'w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left relative overflow-hidden',
                          light === i
                            ? 'glass-panel border-2'
                            : 'glass hover:bg-white/40 border-2 border-transparent'
                        )}
                      >
                        <div
                          className="absolute inset-0 opacity-50"
                          style={{ background: `radial-gradient(circle at 20% 50%, ${opt.glow}, transparent 60%)` }}
                        />
                        <div
                          className="relative w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: opt.glow }}
                        >
                          <Sun className="w-6 h-6 text-white" />
                        </div>
                        <div className="relative flex-1">
                          <div className="font-medium text-foreground">{opt.name}</div>
                          <div className="text-sm text-muted-foreground">{opt.desc}</div>
                        </div>
                        {light === i && (
                          <div className="relative w-6 h-6 rounded-full bg-nivara-sky flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}

                {/* Audio tab */}
                {activeTab === 'audio' && (
                  <motion.div
                    key="audio"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    {audioOptions.map((opt, i) => (
                      <button
                        key={opt.name}
                        onClick={() => setAudio(i)}
                        className={cn(
                          'w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left',
                          audio === i
                            ? 'glass-panel border-2 border-nivara-sky'
                            : 'glass hover:bg-white/40 border-2 border-transparent'
                        )}
                      >
                        <div className="w-12 h-12 rounded-xl bg-nivara-sky/15 flex items-center justify-center flex-shrink-0">
                          <Music className="w-6 h-6 text-nivara-sky" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-foreground">{opt.name}</div>
                          <div className="text-sm text-muted-foreground">{opt.desc}</div>
                        </div>
                        {/* Mini wave visualizer */}
                        {audio === i && (
                          <div className="flex items-end gap-0.5 h-8">
                            {Array.from({ length: 12 }).map((_, bar) => (
                              <motion.div
                                key={bar}
                                className="w-1 rounded-full"
                                style={{ background: opt.waveColor }}
                                animate={{ height: [4, 24, 4] }}
                                transition={{
                                  duration: 0.8,
                                  repeat: Infinity,
                                  delay: bar * 0.05,
                                  ease: 'easeInOut',
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>

        {/* Live preview panel */}
        <Reveal className="lg:col-span-2" delay={0.2}>
          <div className="glass-panel rounded-3xl p-6 sm:p-8 h-full relative overflow-hidden min-h-[400px]">
            {/* Floating particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <AnimatePresence>
                {particles.map((p) => (
                  <motion.div
                    key={p.id}
                    className="absolute w-2 h-2 rounded-full"
                    style={{ left: `${p.x}%`, top: `${p.y}%`, background: p.color }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.5], y: [0, -60] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 3, ease: 'easeOut' }}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Dynamic glow */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{ background: `radial-gradient(circle at 50% 30%, ${currentLight.glow}, transparent 60%)` }}
              transition={{ duration: 1 }}
            />

            <div className="relative">
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-4">
                Live Session Preview
              </div>

              {/* Session summary */}
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Aromatherapy</div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: currentAroma.color }} />
                    <span className="font-medium text-foreground">{currentAroma.name}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Lighting</div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: currentLight.glow.replace('0.4', '1') }} />
                    <span className="font-medium text-foreground">{currentLight.name}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Audio</div>
                  <div className="flex items-center gap-2">
                    <Music className="w-3 h-3 text-nivara-sky" />
                    <span className="font-medium text-foreground">{currentAudio.name}</span>
                  </div>
                </div>
              </div>

              {/* Audio wave visualizer */}
              <div className="mt-8 flex items-end justify-center gap-1 h-16">
                {Array.from({ length: 24 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 rounded-full"
                    style={{ background: currentAudio.waveColor }}
                    animate={{ height: [8, 40, 8] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      delay: i * 0.04,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>

              <div className="mt-6 text-center">
                <div className="text-sm text-muted-foreground">Your sanctuary is tuned and ready</div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionWrapper>
  );
}
