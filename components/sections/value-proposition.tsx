'use client';

import { motion } from 'framer-motion';
import { MapPin, Zap, Bluetooth, ShieldCheck } from 'lucide-react';
import { SectionWrapper, SectionHeading, Reveal } from '../shared/section-primitives';

const features = [
  {
    icon: MapPin,
    title: 'Hyper-Local Cluster Booking',
    desc: 'Vans anchor efficiently at your apartment complex or tech park gate, eliminating urban transit times entirely. Your sanctuary is always a short walk away.',
    gradient: 'from-nivara-sky to-nivara-sky/60',
    accent: 'text-nivara-sky',
    bg: 'bg-nivara-sky/10',
    badges: ['GPS-Precision Anchoring', 'Zero Transit Time'],
  },
  {
    icon: Zap,
    title: 'Quick-Burst Decompression',
    desc: 'Accessible 15, 30, and 45-minute high-impact relaxation options. Designed for busy schedules — step in, reset, and step out without disrupting your day.',
    gradient: 'from-nivara-mint to-nivara-mint/60',
    accent: 'text-nivara-mint',
    bg: 'bg-nivara-mint/10',
    badges: ['Automated UV-C Sanitization Profiles', '15-Min Express Available'],
  },
  {
    icon: Bluetooth,
    title: 'IoT Smart-Access Check-In',
    desc: 'Frictionless, contact-free app-unlock experience. Simply approach the vehicle and slide-to-open via Bluetooth or QR code. Your session begins the moment you step in.',
    gradient: 'from-nivara-lavender to-nivara-lavender/60',
    accent: 'text-nivara-lavender',
    bg: 'bg-nivara-lavender/10',
    badges: ['Active IoT Climate Logs', 'Acoustic Soundproofing Tier-1'],
  },
  {
    icon: ShieldCheck,
    title: 'Trusted Partner Safeguards',
    desc: 'Only highly-rated, background-checked vendors with proven digital and physical safety records are allowed on the platform. 100% secure, non-hazardous, verified professionals.',
    gradient: 'from-nivara-sky via-nivara-mint to-nivara-lavender',
    accent: 'text-nivara-sky',
    bg: 'bg-gradient-to-br from-nivara-sky/10 to-nivara-mint/10',
    badges: ['Background-Verified', 'RTO-Certified Fleet'],
  },
];

export function ValueProposition() {
  return (
    <SectionWrapper id="value-props">
      <SectionHeading
        eyebrow="Why Nivara"
        title={
          <>
            A comprehensive <span className="text-gradient">trust verification</span> matrix
          </>
        }
        subtitle="Every aspect of the Nivara experience is engineered for your safety, convenience, and deepest possible relaxation."
      />

      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, i) => (
          <Reveal key={feature.title} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="group relative h-full glass-panel rounded-3xl p-6 overflow-hidden"
            >
              {/* Hover glow */}
              <div
                className={`absolute -inset-0.5 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-3xl blur-xl`}
              />

              <div className="relative">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-7 h-7 ${feature.accent}`} />
                </div>

                <h3 className="font-display text-lg font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>

                {/* Premium badge tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {feature.badges.map((badge) => (
                    <span
                      key={badge}
                      className={`inline-flex items-center gap-1 rounded-full ${feature.bg} ${feature.accent} px-2.5 py-1 text-[10px] font-medium`}
                    >
                      <span className="w-1 h-1 rounded-full bg-current" />
                      {badge}
                    </span>
                  ))}
                </div>

                {/* Bottom accent line */}
                <div className={`mt-5 h-0.5 w-12 bg-gradient-to-r ${feature.gradient} rounded-full group-hover:w-full transition-all duration-500`} />
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </SectionWrapper>
  );
}
