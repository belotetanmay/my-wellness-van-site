'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, Truck, LayoutDashboard, LogOut, ChevronDown } from 'lucide-react';
import { ScrollProgress } from './section-primitives';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth';

export type AppMode = 'individual' | 'vendor';

interface NavbarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onNavigate: (section: string) => void;
  onOpenPortal: () => void;
  user?: AuthUser | null;
  onLogout?: () => void;
  onOpenDashboard?: () => void;
}

const clientNavLinks = [
  { label: 'Experience', id: 'experience' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'How It Works', id: 'timeline' },
  { label: 'Live Map', id: 'map' },
  { label: 'Contact', id: 'contact' },
];

const vendorNavLinks = [
  { label: 'Vendor Hub', id: 'vendor-hub' },
  { label: 'How It Works', id: 'timeline' },
  { label: 'Live Map', id: 'map' },
  { label: 'Contact', id: 'contact' },
];

export function Navbar({ mode, onModeChange, onNavigate, onOpenPortal, user, onLogout, onOpenDashboard }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = mode === 'vendor' ? vendorNavLinks : clientNavLinks;

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <ScrollProgress />
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled ? 'glass shadow-sm shadow-nivara-sky/5' : 'bg-transparent'
        )}
      >
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">

            {/* Company logo — expanded container, never clips or gets pushed */}
            <button
              onClick={() => handleNav('hero')}
              className="flex-shrink-0 focus:outline-none"
              aria-label="Nivara home"
            >
              <div className="flex items-center justify-start">
                <img
                  src="/logonew.png"
                  alt="Nivara — Escape the Chaos, Find Your Calm"
                  className="h-16 w-auto min-w-[160px] object-contain block relative z-50"
                />
              </div>
            </button>

            {/* Desktop nav links — hidden on mobile */}
            <div className="hidden lg:flex items-center gap-1 flex-1 justify-center">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-nivara-sky/5 whitespace-nowrap"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">

              {/* Dual-mode toggle — only when logged out */}
              {!user && (
                <div className="hidden sm:flex items-center glass rounded-full p-1 relative">
                  {(['individual', 'vendor'] as AppMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => onModeChange(m)}
                      className={cn(
                        'relative z-10 px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap',
                        mode === m ? 'text-white' : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {m === 'individual' ? (
                        <span className="flex items-center gap-1.5">
                          <User className="w-3 h-3" />
                          Individuals
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          <Truck className="w-3 h-3" />
                          Vendors
                        </span>
                      )}
                    </button>
                  ))}
                  <motion.div
                    layout
                    className="absolute top-1 bottom-1 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint"
                    style={{
                      left: mode === 'individual' ? '4px' : 'auto',
                      right: mode === 'vendor' ? '4px' : 'auto',
                      width: mode === 'individual' ? 'calc(50% - 4px)' : 'calc(50% - 4px)',
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                </div>
              )}

              {/* Auth button */}
              {user ? (
                <div className="hidden sm:flex items-center gap-2 relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 glass-panel rounded-full px-3 py-1.5 hover:bg-white/10 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white uppercase">{user.name[0]}</span>
                    </div>
                    <span className="text-xs font-medium text-foreground max-w-[80px] truncate">{user.name}</span>
                    <ChevronDown className={cn('w-3.5 h-3.5 text-muted-foreground transition-transform duration-300', profileOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="absolute top-full right-0 mt-2 w-64 glass-panel rounded-2xl shadow-2xl border border-border/50 overflow-hidden z-50"
                      >
                        <div className="p-4 border-b border-border/30">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint flex items-center justify-center">
                              <span className="text-sm font-bold text-white uppercase">{user.name[0]}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-foreground truncate">{user.name}</div>
                              <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                              <div className="text-[10px] mt-0.5 px-2 py-0.5 rounded-full bg-nivara-sky/10 text-nivara-sky inline-block capitalize">{user.role}</div>
                            </div>
                          </div>
                        </div>
                        <div className="p-2">
                          <button onClick={() => { onOpenDashboard?.(); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground hover:bg-nivara-sky/10 transition-colors">
                            <LayoutDashboard className="w-4 h-4 text-nivara-sky" /> Account Dashboard
                          </button>
                        </div>
                        <div className="p-2 border-t border-border/30">
                          <button onClick={() => { onLogout?.(); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-500/10 transition-colors">
                            <LogOut className="w-4 h-4" /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <button
                  onClick={onOpenPortal}
                  className="hidden sm:flex items-center gap-2 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint px-4 py-2 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 hover:shadow-nivara-sky/40 transition-shadow whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Sign In
                </button>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-nivara-sky/5"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden overflow-hidden glass border-t border-border/50"
            >
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleNav(link.id)}
                    className="block w-full text-left px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-nivara-sky/5 rounded-lg"
                  >
                    {link.label}
                  </button>
                ))}
                <div className="pt-3 space-y-3">
                  {!user && (
                    <div className="flex items-center glass rounded-full p-1 relative">
                      {(['individual', 'vendor'] as AppMode[]).map((m) => (
                        <button
                          key={m}
                          onClick={() => onModeChange(m)}
                          className={cn(
                            'relative z-10 flex-1 px-4 py-2 text-xs font-medium rounded-full transition-colors',
                            mode === m ? 'text-white' : 'text-muted-foreground'
                          )}
                        >
                          {m === 'individual' ? 'Individuals' : 'Vendors'}
                        </button>
                      ))}
                      <motion.div
                        layout
                        className="absolute top-1 bottom-1 w-1/2 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint"
                        style={{ left: mode === 'individual' ? '4px' : '50%' }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    </div>
                  )}
                  {user ? (
                    <button
                      onClick={() => { setMobileOpen(false); onLogout?.(); }}
                      className="w-full flex items-center justify-center gap-2 rounded-full glass px-5 py-2.5 text-sm font-medium text-muted-foreground"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  ) : (
                    <button
                      onClick={() => { setMobileOpen(false); onOpenPortal(); }}
                      className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint px-5 py-2.5 text-sm font-medium text-white"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Sign In
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
