'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { Twitter, Linkedin, Instagram, Github, ArrowRight, Check } from 'lucide-react';

const linkColumns = [
  {
    title: 'Platform',
    links: ['Experience', 'Pricing', 'How It Works', 'Live Map', 'Vendor Hub'],
  },
  {
    title: 'Company',
    links: ['About Us', 'Careers', 'Press Kit', 'Blog', 'Contact'],
  },
  {
    title: 'Resources',
    links: ['Help Center', 'Safety Standards', 'IoT Technology', 'API Docs', 'System Status'],
  },
  {
    title: 'Legal',
    links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Vendor Agreement', 'Compliance'],
  },
];

const socials = [
  { icon: Twitter, label: 'Twitter', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Github, label: 'GitHub', href: '#' },
];

const contactLinks = {
  email: 'mailto:support.nivara@gmail.com?subject=Nivara Booking & Inquiry',
  phone: 'tel:+919324140468',
};

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const { error } = await supabase.from('newsletter_subscribers').insert({ email });
      if (!error || error.code === '23505') {
        setSubscribed(true);
        setTimeout(() => { setSubscribed(false); setEmail(''); }, 3000);
      }
    }
  };

  return (
    <footer className="relative bg-gradient-to-b from-transparent to-nivara-sky/5 border-t border-border/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        {/* Newsletter section */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-12">
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                Join the Nivara newsletter
              </h3>
              <p className="text-sm text-muted-foreground">
                Get updates on new locations, features, and exclusive early-access offers.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint px-5 py-3 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 hover:shadow-nivara-sky/40 transition-shadow whitespace-nowrap"
              >
                {subscribed ? (
                  <>
                    <Check className="w-4 h-4" />
                    Subscribed
                  </>
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Main footer grid */}
        <div className="grid lg:grid-cols-6 gap-8">
          {/* Logo + description */}
          <div className="lg:col-span-2">
            <div className="relative h-8 w-auto">
              <img
                src="/logonew.png"
                alt="Nivara"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
              Nivara is an IoT-enabled, on-demand marketplace connecting custom-retrofitted Stress Relief Van vendors with urban professionals. Relax. Recharge. Right at your doorstep.
            </p>
            {/* Social icons */}
            <div className="mt-6 flex items-center gap-3">
              {socials.map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  whileHover={{ y: -3 }}
                  className="w-10 h-10 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-nivara-sky hover:bg-nivara-sky/5 transition-colors"
                  aria-label={s.label}
                >
                  <s.icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {linkColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-foreground mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground hover:text-nivara-sky transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Nivara Technologies. All rights reserved.
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
            <span>All systems operational</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <a href={contactLinks.email} className="text-muted-foreground hover:text-nivara-sky transition-colors">support.nivara@gmail.com</a>
            <a href={contactLinks.phone} className="text-muted-foreground hover:text-nivara-sky transition-colors">+91 93241 40468</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
