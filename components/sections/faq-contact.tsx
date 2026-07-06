'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Mail, MapPin, Phone, Send, Building, MessageSquare, Headphones } from 'lucide-react';
import { SectionWrapper, SectionHeading, Reveal } from '../shared/section-primitives';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'How does Nivara ensure safety during sessions?',
    a: 'Every Nivara van is equipped with IoT smart-access locks, emergency stop buttons, and real-time GPS tracking. Sessions are completely private — no staff is present inside the van. All vendors undergo rigorous background verification and hold valid RTO fitness certifications before joining the platform.',
  },
  {
    q: 'What sanitization protocols are followed between clients?',
    a: 'After each session, the van\u2019s automated sanitization system activates: UV-C light treatment of all surfaces, automatic air filtration cycling, and fresh aromatherapy cartridge rotation. The zero-gravity chair undergoes contact-free sterilization. Our IoT system logs each sanitization cycle for compliance verification.',
  },
  {
    q: 'How does vehicle tracking work?',
    a: 'Every Nivara van is equipped with real-time GPS that feeds into our platform. Clients can track their booked van\u2019s live approach on the app with accurate ETA. Vendors see their assigned clusters, and admins monitor the entire fleet\u2019s location, speed, and IoT health status across all micro-clusters.',
  },
  {
    q: 'What are the 15, 30, and 45-minute session differences?',
    a: 'The 15-minute Quick-Burst is designed for rapid decompression between meetings. The 30-minute session is our most popular option, offering a full sensory reset with zero-gravity massage, aromatherapy, and soundscapes. The 45-minute Deep Reset includes guided decompression and extended chromotherapy for complete restoration.',
  },
  {
    q: 'How do I become a Nivara vendor?',
    a: 'Register through our portal as a Partner Vendor. You\'ll need to submit vehicle documents, RTO physical fitness certification, and complete background verification. Once approved, our team assists with IoT hardware installation and onboarding. The entire process typically takes 48-72 hours after document verification.',
  },
  {
    q: 'Can I customize my session preferences in advance?',
    a: 'Absolutely. The Nivara app lets you pre-select your aromatherapy scent (Lavender, Eucalyptus, or Citrus), lighting theme (Sunset Copper, Ocean Deep, or Forest Neon), and audio landscape (Binaural Beats, Rain Over Cabin, or Guided Decompression) before each session. Your van arrives fully configured to your preferences.',
  },
];

const contactReasons = [
  { icon: MessageSquare, label: 'General Inquiry' },
  { icon: Building, label: 'Partnership / Vendor' },
  { icon: Headphones, label: 'Support' },
  { icon: Mail, label: 'Press / Media' },
];

export function FaqContact() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reason, setReason] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <SectionWrapper id="contact">
      <SectionHeading
        eyebrow="Support & Contact"
        title={
          <>
            Questions answered, <span className="text-gradient">connections made</span>
          </>
        }
        subtitle="Everything you need to know about safety, sanitization, and the Nivara experience. Can't find your answer? Reach out directly."
      />

      <div className="mt-12 grid lg:grid-cols-2 gap-8">
        {/* FAQ accordion */}
        <Reveal>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className={cn(
                  'glass-panel rounded-2xl overflow-hidden transition-all',
                  openFaq === i && 'ring-1 ring-nivara-sky/30'
                )}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="text-sm font-medium text-foreground pr-4">{faq.q}</span>
                  <motion.div
                    animate={{ rotate: openFaq === i ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-shrink-0"
                  >
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Contact form + office hub */}
        <Reveal delay={0.1}>
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <h3 className="font-display text-xl font-semibold text-foreground mb-6">
              Get in Touch
            </h3>

            {submitted ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-nivara-mint flex items-center justify-center mx-auto mb-4">
                  <Send className="w-8 h-8 text-white" />
                </div>
                <h4 className="font-display text-lg font-semibold text-foreground mb-2">Message Sent</h4>
                <p className="text-sm text-muted-foreground">We&apos;ll get back to you within 24 hours.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 text-sm text-nivara-sky font-medium"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSubmitting(true);
                const form = e.target as HTMLFormElement;
                const nameInput = form.querySelector('#contact-name') as HTMLInputElement;
                const emailInput = form.querySelector('#contact-email') as HTMLInputElement;
                const messageInput = form.querySelector('#contact-message') as HTMLTextAreaElement;
                const { error } = await supabase.from('contact_submissions').insert({
                  reason: contactReasons[reason].label,
                  name: nameInput.value,
                  email: emailInput.value,
                  message: messageInput.value,
                });
                setSubmitting(false);
                if (!error) setSubmitted(true);
              }} className="space-y-4">
                {/* Contact reason */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-2 block">Reason for contact</label>
                  <div className="grid grid-cols-2 gap-2">
                    {contactReasons.map((r, i) => (
                      <button
                        key={r.label}
                        type="button"
                        onClick={() => setReason(i)}
                        className={cn(
                          'flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium transition-all',
                          reason === i
                            ? 'glass-panel border-2 border-nivara-sky text-foreground'
                            : 'glass text-muted-foreground hover:text-foreground border-2 border-transparent'
                        )}
                      >
                        <r.icon className="w-3.5 h-3.5" />
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Floating label inputs */}
                <div className="relative">
                  <input
                    type="text"
                    id="contact-name"
                    placeholder=" "
                    required
                    className="peer w-full px-4 pt-5 pb-2 rounded-xl glass border-2 border-transparent text-sm text-foreground outline-none focus:border-nivara-sky transition-colors"
                  />
                  <label
                    htmlFor="contact-name"
                    className="absolute left-4 top-3.5 text-sm text-muted-foreground transition-all pointer-events-none peer-focus:top-2 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs"
                  >
                    Your name
                  </label>
                </div>

                <div className="relative">
                  <input
                    type="email"
                    id="contact-email"
                    placeholder=" "
                    required
                    className="peer w-full px-4 pt-5 pb-2 rounded-xl glass border-2 border-transparent text-sm text-foreground outline-none focus:border-nivara-sky transition-colors"
                  />
                  <label
                    htmlFor="contact-email"
                    className="absolute left-4 top-3.5 text-sm text-muted-foreground transition-all pointer-events-none peer-focus:top-2 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs"
                  >
                    Email address
                  </label>
                </div>

                <div className="relative">
                  <textarea
                    id="contact-message"
                    placeholder=" "
                    rows={4}
                    required
                    className="peer w-full px-4 pt-5 pb-2 rounded-xl glass border-2 border-transparent text-sm text-foreground outline-none focus:border-nivara-sky transition-colors resize-none"
                  />
                  <label
                    htmlFor="contact-message"
                    className="absolute left-4 top-3.5 text-sm text-muted-foreground transition-all pointer-events-none peer-focus:top-2 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs"
                  >
                    Your message
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-3 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 hover:shadow-nivara-sky/40 transition-shadow"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}

            {/* Office hub placeholder */}
            <div className="mt-8 pt-6 border-t border-border/50">
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-4">
                Corporate Headquarters
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-nivara-sky mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-foreground">Address</div>
                    <div className="text-xs text-muted-foreground">To be announced post-pilot</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-nivara-sky mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-foreground">Support Desk</div>
                    <a href="tel:+919324140468" className="text-xs text-neutral-600 dark:text-neutral-300 break-all sm:break-normal whitespace-pre-wrap font-medium hover:underline transition-colors">+91 93241 40468</a>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-nivara-sky mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-foreground">Email</div>
                    <a href="mailto:support.nivara@gmail.com?subject=Nivara Booking & Inquiry" className="text-xs text-neutral-600 dark:text-neutral-300 break-all sm:break-normal whitespace-pre-wrap font-medium hover:underline transition-colors">support.nivara@gmail.com</a>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-xl bg-nivara-sky/5 border border-nivara-sky/10">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Nivara&apos;s official corporate headquarters, interactive office map, support desks, and verified business registries will be inserted natively post-pilot phase.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionWrapper>
  );
}
