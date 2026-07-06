'use client';

import { Fuel, Clock, Cpu, Truck, Shield, DollarSign } from 'lucide-react';
import { SectionWrapper, SectionHeading } from '../shared/section-primitives';
import type { AppMode } from '../shared/navbar';

interface VendorHubProps {
  mode: AppMode;
}

const benefits = [
  {
    icon: Fuel,
    title: 'Low Fuel Transit Operations',
    desc: 'Vans drive once to a premium hub and sit stationary for a 10-hour shift. Zero wasteful city driving between appointments.',
    stat: '90% less fuel',
    color: '#7FD6B5',
  },
  {
    icon: Clock,
    title: 'Guaranteed High Hourly Utilization',
    desc: 'Our platform clustering algorithms fill your schedule with back-to-back bookings at the same location.',
    stat: '78% utilization',
    color: '#5B8DEF',
  },
  {
    icon: Cpu,
    title: 'Plug-and-Play IoT Hardware',
    desc: 'Seamless integration with our IoT control system — smart locks, climate control, and sensory equipment pre-configured.',
    stat: '48hr setup',
    color: '#C5B3FF',
  },
];

export function VendorHub({ mode }: VendorHubProps) {
  if (mode !== 'vendor') return null;

  return (
    <SectionWrapper id="vendor-hub">
      <SectionHeading
        eyebrow="Revenue-Optimized Vendor Hub"
        title={
          <>
            Turn your van into a <span className="text-gradient">premium wellness asset</span>
          </>
        }
        subtitle="Built for vehicle fleet operators and independent van owners. Maximize earnings with stationary operations, intelligent scheduling, and seamless IoT integration."
      />

      {/* Launch Metrics Cards */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ background: '#7FD6B5' }} />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#7FD6B515' }}>
                <Truck className="w-7 h-7" style={{ color: '#7FD6B5' }} />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold font-display text-foreground">0</div>
                <div className="text-[10px] text-muted-foreground">awaiting registration</div>
              </div>
            </div>
            <div className="text-sm font-medium text-foreground">Active Fleet Vehicles</div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ background: '#5B8DEF' }} />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#5B8DEF15' }}>
                <DollarSign className="w-7 h-7" style={{ color: '#5B8DEF' }} />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold font-display text-foreground">₹0</div>
                <div className="text-[10px] text-muted-foreground">platform launching</div>
              </div>
            </div>
            <div className="text-sm font-medium text-foreground">Total Network Earnings</div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ background: '#C5B3FF' }} />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#C5B3FF15' }}>
                <Shield className="w-7 h-7" style={{ color: '#C5B3FF' }} />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold font-display text-foreground">Pending</div>
                <div className="text-[10px] text-muted-foreground">awaiting document upload</div>
              </div>
            </div>
            <div className="text-sm font-medium text-foreground">Verification Status</div>
          </div>
        </div>
      </div>

      {/* Benefits grid */}
      <div className="mt-8 grid md:grid-cols-3 gap-6">
        {benefits.map((b) => (
          <div key={b.title} className="glass-panel rounded-3xl p-6 h-full relative overflow-hidden group">
            <div
              className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"
              style={{ background: b.color }}
            />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${b.color}15` }}>
                  <b.icon className="w-7 h-7" style={{ color: b.color }} />
                </div>
                <span className="text-2xl font-bold font-display" style={{ color: `${b.color}40` }}>
                  {b.stat}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">{b.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue calculator note — premium tool in authenticated dashboard */}
      <div className="mt-8 glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-nivara-sky/5 via-transparent to-nivara-mint/5" />
        <div className="relative text-center py-4">
          <div className="text-4xl font-bold font-display text-gradient mb-3">₹1,55,688 / mo</div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Average monthly revenue projection for a fully active Nivara vendor running 12 sessions/day at ₹499 average price.
            Sign up to access the full interactive revenue calculator in your vendor dashboard.
          </p>
          <div className="mt-4 text-xs text-nivara-mint">Sign up as a Vendor Partner to unlock the full calculator tool</div>
        </div>
      </div>

      {/* Partner onboarding grid */}
      <div className="mt-8 glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-nivara-mint/5 via-transparent to-nivara-sky/5" />
        <div className="relative">
          <div className="text-center mb-6">
            <h3 className="font-display text-xl font-semibold text-foreground">Partner Onboarding</h3>
            <p className="text-sm text-muted-foreground mt-1">Sign up to access your vendor dashboard with fleet management tools, earnings tracking, and KYC verification.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl glass text-center">
              <div className="text-3xl font-bold font-display text-gradient mb-2">01</div>
              <div className="text-sm font-semibold text-foreground">Register</div>
              <div className="text-xs text-muted-foreground">Create your vendor account</div>
            </div>
            <div className="p-4 rounded-2xl glass text-center">
              <div className="text-3xl font-bold font-display text-gradient mb-2">02</div>
              <div className="text-sm font-semibold text-foreground">Verify</div>
              <div className="text-xs text-muted-foreground">Complete KYC documentation</div>
            </div>
            <div className="p-4 rounded-2xl glass text-center">
              <div className="text-3xl font-bold font-display text-gradient mb-2">03</div>
              <div className="text-sm font-semibold text-foreground">Launch</div>
              <div className="text-xs text-muted-foreground">Start accepting bookings</div>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
