'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search, SlidersHorizontal, Unlock, Sparkles } from 'lucide-react';
import { SectionWrapper, SectionHeading } from '../shared/section-primitives';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const steps = [
  {
    num: '01',
    icon: Search,
    title: 'Discover Van Arrays',
    desc: 'Locate your cluster of Nivara vans stationed nearby. Our app shows real-time availability at your apartment complex, tech park, or neighborhood hub.',
    color: '#5B8DEF',
  },
  {
    num: '02',
    icon: SlidersHorizontal,
    title: 'Customize Your Vibe',
    desc: 'Pre-select your light theme, sound landscape, and scent profile in-app. Your sanctuary is configured to your exact preferences before you even step in.',
    color: '#7FD6B5',
  },
  {
    num: '03',
    icon: Unlock,
    title: 'Seamless IoT Unlock',
    desc: 'Approach the vehicle and slide-to-open via Bluetooth or QR code. The door unlocks, lights activate, and your session begins — completely contact-free.',
    color: '#C5B3FF',
  },
  {
    num: '04',
    icon: Sparkles,
    title: 'The Absolute Reset',
    desc: 'Step in for your zero-gravity therapeutic session. 15, 30, or 45 minutes of immersive sensory restoration in a private, soundproofed micro-sanctuary.',
    color: '#5B8DEF',
  },
];

export function OperationsTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !lineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 70%',
            end: 'bottom 70%',
            scrub: 1,
          },
        }
      );

      steps.forEach((_, i) => {
        const node = containerRef.current?.querySelector(`[data-step="${i}"]`);
        if (!node) return;
        gsap.fromTo(
          node,
          { opacity: 0, x: i % 2 === 0 ? -40 : 40 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <SectionWrapper id="timeline">
      <SectionHeading
        eyebrow="The Journey"
        title={
          <>
            Your path to <span className="text-gradient">absolute reset</span>
          </>
        }
        subtitle="From discovery to deep relaxation — every step is engineered for frictionless, immersive wellness."
      />

      <div ref={containerRef} className="mt-16 relative">
        {/* SVG gradient line track */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 -translate-x-1/2">
          {/* Background track */}
          <div className="absolute inset-0 bg-border rounded-full" />
          {/* Gradient fill track */}
          <div
            ref={lineRef}
            className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-nivara-sky via-nivara-mint to-nivara-lavender"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>

        {/* Steps */}
        <div className="space-y-12 md:space-y-24">
          {steps.map((step, i) => (
            <div
              key={step.num}
              data-step={i}
              className={`relative flex items-center gap-6 md:gap-0 ${
                i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
              }`}
            >
              {/* Node dot */}
              <div className="absolute left-8 md:left-1/2 -translate-x-1/2 z-10">
                <div
                  className="w-5 h-5 rounded-full border-4 border-white shadow-lg"
                  style={{ background: step.color }}
                />
              </div>

              {/* Content card */}
              <div className={`ml-16 md:ml-0 md:w-1/2 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                <div className="glass-panel rounded-3xl p-6 inline-block max-w-md">
                  <div className={`flex items-center gap-3 mb-3 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${step.color}20` }}
                    >
                      <step.icon className="w-6 h-6" style={{ color: step.color }} />
                    </div>
                    <span className="font-display text-3xl font-bold" style={{ color: `${step.color}40` }}>
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>

              {/* Spacer for the other half */}
              <div className="hidden md:block md:w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
