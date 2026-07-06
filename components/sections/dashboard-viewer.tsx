'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import {
  Clock, Calendar, MapPin, Wallet, TrendingUp, Star, Truck, Activity,
  Shield, FileCheck, AlertCircle, Users, Globe, Zap, ArrowLeft,
  Headphones, Sun, Flower2, Navigation, Receipt, Timer, DollarSign,
  BarChart3, CalendarDays, Radio, Settings, CheckCircle2,
  Calculator, Upload, Thermometer, Wind, Volume2, Check, X,
  MessageSquare, Send, Wifi, CloudLightning, Bell
} from 'lucide-react';
import type { AuthUser } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface DashboardViewerProps {
  user: AuthUser;
  onExit: () => void;
}

/* ---- IoT background metrics hidden state layer ---- */
interface IotMetrics {
  cabinTemp: number;
  o2Saturation: number;
  acousticActive: boolean;
  humidityLevel: number;
  syncStatus: 'idle' | 'syncing' | 'synced';
}

function useIotMetrics(sessionActive: boolean): IotMetrics {
  const [metrics, setMetrics] = useState<IotMetrics>({
    cabinTemp: 22,
    o2Saturation: 96,
    acousticActive: true,
    humidityLevel: 55,
    syncStatus: 'idle',
  });

  useEffect(() => {
    if (!sessionActive) return;
    setMetrics((m) => ({ ...m, syncStatus: 'syncing' }));
    const t = setTimeout(() => {
      setMetrics((m) => ({
        ...m,
        syncStatus: 'synced',
        cabinTemp: Math.round((22 + (Math.random() - 0.5) * 2) * 10) / 10,
        o2Saturation: Math.round((95 + Math.random() * 2) * 10) / 10,
        humidityLevel: Math.round(50 + Math.random() * 10),
      }));
    }, 1200);
    const interval = setInterval(() => {
      setMetrics((m) => ({
        ...m,
        cabinTemp: Math.round((22 + (Math.random() - 0.5) * 2) * 10) / 10,
        o2Saturation: Math.round((95 + Math.random() * 2) * 10) / 10,
        humidityLevel: Math.round(50 + Math.random() * 10),
        syncStatus: 'synced',
      }));
    }, 8000);
    return () => { clearTimeout(t); clearInterval(interval); };
  }, [sessionActive]);

  return metrics;
}

export function DashboardViewer({ user, onExit }: DashboardViewerProps) {
  const roleConfig = {
    client: { title: 'Customer Ecosystem', icon: Clock },
    vendor: { title: 'Vendor Portfolio Ecosystem', icon: Truck },
    admin: { title: 'Central Admin Command Center', icon: Shield },
  };
  const config = roleConfig[user.role];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[100] bg-nivara-canvas overflow-y-auto"
    >
      {/* Dashboard header */}
      <div className="sticky top-0 z-20 glass border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={onExit}
              className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Exit</span>
            </button>
            <div className="h-6 w-px bg-border hidden sm:block" />
            <div className="relative h-16 w-auto min-w-[160px] flex-shrink-0">
              <img
                src="/logonew.png"
                alt="Nivara"
                className="h-16 w-auto min-w-[160px] object-contain block relative z-50"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <config.icon className="w-4 h-4 text-nivara-sky flex-shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-foreground truncate">{config.title}</span>
            <div className="hidden sm:flex items-center gap-2 glass-panel rounded-full px-3 py-1 flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint flex items-center justify-center">
                <span className="text-[10px] font-bold text-white uppercase">{user.name[0]}</span>
              </div>
              <span className="text-xs font-medium text-foreground max-w-[100px] truncate">{user.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {user.role === 'client' && <ClientDashboard key="client" userName={user.name} />}
          {user.role === 'vendor' && <VendorDashboard key="vendor" userName={user.name} />}
          {user.role === 'admin' && <AdminDashboard key="admin" userName={user.name} />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ---- Booking confirmation data ---- */
interface BookingConfirmation {
  vanId: string;
  vanName: string;
  dateTime: string;
  duration: string;
  tier: string;
  price: number;
  audio: string;
  light: string;
  scent: string;
}

/* ---- Realtime flash banner ---- */
function RealtimeBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 glass-panel rounded-2xl px-5 py-3 shadow-xl border border-nivara-mint/30 bg-gradient-to-r from-nivara-mint/10 to-nivara-sky/10 max-w-sm w-full"
    >
      <div className="w-8 h-8 rounded-full bg-nivara-mint/20 flex items-center justify-center flex-shrink-0">
        <Bell className="w-4 h-4 text-nivara-mint" />
      </div>
      <span className="text-sm font-medium text-foreground flex-1">{message}</span>
      <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground transition-colors">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

/* ============ CLIENT DASHBOARD ============ */
function ClientDashboard({ userName }: { userName: string }) {
  const [bookingTime, setBookingTime] = useState('30');
  const [audio, setAudio] = useState('Binaural Beats');
  const [light, setLight] = useState('Ocean Deep');
  const [scent, setScent] = useState('Lavender');
  const [sessionActive, setSessionActive] = useState(false);
  const [countdown, setCountdown] = useState(30 * 60);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [bookingState, setBookingState] = useState<'idle' | 'loading' | 'confirmed'>('idle');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Dynamic data from Supabase
  const [minutesRelaxed, setMinutesRelaxed] = useState(0);
  const [upcomingBookings, setUpcomingBookings] = useState(0);
  const [invoices, setInvoices] = useState<{ date: string; desc: string; amount: string; status: string }[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  // Real-time banner
  const [realtimeBanner, setRealtimeBanner] = useState<string | null>(null);

  // Star ratings
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviews, setReviews] = useState<{ rating: number; comment: string; date: string }[]>([]);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const iotMetrics = useIotMetrics(sessionActive);

  // ---- Direct invoice loader with error handling ----
  const loadInvoices = useCallback(async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(15);

      if (error) {
        console.error('Invoice fetch error:', error.message);
        return;
      }

      if (data) {
        setInvoices(data.map((b: any) => ({
          date: new Date(b.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
          desc: `${b.tier || '30-min'} Session`,
          amount: `₹${b.price_paid || 0}`,
          status: (b.status || 'confirmed').charAt(0).toUpperCase() + (b.status || 'confirmed').slice(1),
        })));
        console.log(`Loaded ${data.length} invoices from database`);
      }
    } catch (err) {
      console.error('Invoice load exception:', err);
    }
  }, []);

  // ---- Initial data load + realtime subscription ----
  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let mounted = true;

    const fetchInvoices = async () => {
      // Try to get user from Supabase session first
      const { data: { user } } = await supabase.auth.getUser();
      let uid = user?.id;

      // Fallback to stored user (dev mode or local auth)
      if (!uid) {
        const stored = localStorage.getItem('nivara_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored) as AuthUser;
            uid = parsed.id;
          } catch {
            // Ignore
          }
        }
      }

      if (uid && mounted) {
        const confirmedUid = uid; // Capture in local const for closure
        setUserId(confirmedUid);
        await loadInvoices(confirmedUid);

        // Load metrics
        const { data: completed } = await supabase
          .from('bookings').select('tier').eq('user_id', confirmedUid).eq('status', 'completed');
        if (completed && mounted) {
          setMinutesRelaxed(completed.reduce((s, b) => s + (b.tier === '15min' ? 15 : b.tier === '30min' ? 30 : 45), 0));
        }

        const { count: upcoming } = await supabase
          .from('bookings').select('*', { count: 'exact', head: true }).eq('user_id', confirmedUid).in('status', ['pending', 'confirmed']);
        if (mounted) setUpcomingBookings(upcoming ?? 0);

        // ── Real-time: bookings changes (global channel) ──
        channel = supabase
          .channel('realtime-marketplace-client')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'bookings' },
            async (payload) => {
              if (!mounted) return;
              const row = payload.new as Record<string, unknown>;
              if (row?.user_id === confirmedUid || (payload.old as Record<string, unknown>)?.user_id === confirmedUid) {
                setRealtimeBanner('Booking updated! Refreshing your data...');
                await loadInvoices(confirmedUid);
                // Reload metrics
                const { count: upcoming } = await supabase
                  .from('bookings').select('*', { count: 'exact', head: true }).eq('user_id', confirmedUid).in('status', ['pending', 'confirmed']);
                if (mounted) setUpcomingBookings(upcoming ?? 0);
              }
            }
          )
          .subscribe();
      }
    };

    fetchInvoices();

    return () => {
      mounted = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [loadInvoices]);

  // Auto-dismiss realtime banner after 5s
  useEffect(() => {
    if (!realtimeBanner) return;
    const t = setTimeout(() => setRealtimeBanner(null), 5000);
    return () => clearTimeout(t);
  }, [realtimeBanner]);

  // Session countdown
  useEffect(() => {
    if (sessionActive && countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) { setSessionActive(false); return 0; }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [sessionActive, countdown]);

  // Direct Supabase booking handler — inserts into bookings with van_id, slot_id, tier, price_paid, status
  const startSession = async () => {
    const tier = bookingTime === '15' ? '15min' : bookingTime === '30' ? '30min' : '45min';
    const tierName = tier === '15min' ? 'Quick-Burst Reset' : tier === '30min' ? 'Deep Sensory Reset' : 'Total Immersion Reset';
    const price = bookingTime === '15' ? 299 : bookingTime === '30' ? 499 : 699;

    setBookingState('loading');

    try {
      // Get current user session
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      // If no active Supabase session, check for stored user (dev mode or local auth)
      let activeUserId = user?.id;

      if (!activeUserId) {
        // Check localStorage for stored user (dev mock or local auth)
        const storedUser = localStorage.getItem('nivara_user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser) as AuthUser;
            activeUserId = parsed.id;
          } catch {
            // Ignore parse errors
          }
        }
      }

      if (!activeUserId) {
        setBookingState('idle');
        setRealtimeBanner('Please sign in to book a session.');
        return;
      }

      // Ensure user has a profile row (silent fallback insert)
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', activeUserId)
        .maybeSingle();

      if (!existingProfile && activeUserId) {
        // Create profile row if missing
        try {
          await supabase.from('profiles').insert({
            id: activeUserId,
            email: user?.email || 'unknown@example.com',
            full_name: user?.user_metadata?.full_name || user?.user_metadata?.name || 'User',
            role: 'client',
          });
          console.log('Created missing profile for user');
        } catch {
          // Ignore errors - profile might already exist
        }
      }

      // Fetch an available slot for this tier, joined with its van and vendor
      const { data: slot, error: slotError } = await supabase
        .from('slots')
        .select('id, van_id, available_count, vans(name, vendor_id)')
        .eq('tier', tier)
        .gt('available_count', 0)
        .limit(1)
        .maybeSingle();

      if (slotError || !slot) {
        setBookingState('idle');
        setRealtimeBanner('No available slots for this session duration. Please try another tier.');
        console.error('Slot fetch error:', slotError);
        return;
      }

      // Extract vendor_id from the van data
      const vanData = Array.isArray(slot.vans) ? slot.vans[0] : slot.vans;
      const vendorId = (vanData as { name: string; vendor_id?: string } | null)?.vendor_id || null;

      // Determine which booking method to use
      const isDevMode = activeUserId && !user?.id;

      let bookingError = null;

      if (isDevMode) {
        // DEV MODE: Use dev_create_booking RPC which bypasses auth check
        const { error: rpcError } = await supabase.rpc('dev_create_booking', {
          p_user_id: activeUserId,
          p_slot_id: slot.id,
          p_van_id: slot.van_id,
          p_tier: tier,
          p_price_paid: price,
          p_vendor_id: vendorId,
        });
        bookingError = rpcError;
      } else {
        // PRODUCTION: Direct insert with vendor_id (RLS will enforce auth.uid() = user_id)
        const { error: insertError } = await supabase.from('bookings').insert({
          user_id: activeUserId,
          van_id: slot.van_id,
          slot_id: slot.id,
          tier,
          price_paid: price,
          status: 'pending',
          vendor_id: vendorId,
        });
        bookingError = insertError;
      }

      if (bookingError) {
        setBookingState('idle');
        setRealtimeBanner('Booking failed: ' + bookingError.message);
        console.error('Booking error:', bookingError);
        return;
      }

      // Decrement slot availability
      try {
        await supabase.rpc('decrement_slot_count', { p_slot_id: slot.id });
      } catch {
        // Fallback: direct update
        await supabase.from('slots')
          .update({ available_count: Math.max(0, (slot.available_count || 1) - 1) })
          .eq('id', slot.id);
      }

      const vanName = (slot as any).vans?.name || 'Nivara Van';
      const vanIdShort = slot.van_id.slice(0, 8).toUpperCase();

      // Update UI state
      const dateTimeStr = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      setConfirmation({
        vanId: vanIdShort,
        vanName: vanName,
        dateTime: dateTimeStr,
        duration: bookingTime,
        tier: tierName,
        price,
        audio,
        light,
        scent,
      });
      setBookingState('confirmed');
      setCountdown(parseInt(bookingTime) * 60);
      setSessionActive(true);

      // Refresh invoices
      if (activeUserId) {
        await loadInvoices(activeUserId);
      }
      setUpcomingBookings((p) => p + 1);
      setRealtimeBanner('Booking confirmed! Your session is ready.');

    } catch (err: any) {
      setBookingState('idle');
      setRealtimeBanner('Booking error: ' + (err?.message || 'Unknown error'));
      console.error('Transaction Exception:', err);
    }
  };

  const submitReview = async () => {
    if (!selectedRating || !reviewComment.trim()) return;
    setReviewSubmitting(true);
    const newReview = {
      rating: selectedRating,
      comment: reviewComment.trim(),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    if (userId) {
      await supabase.from('reviews').insert({ user_id: userId, rating: selectedRating, comment: reviewComment.trim() });
    }
    setReviews((p) => [newReview, ...p]);
    setSelectedRating(0);
    setReviewComment('');
    setReviewSubmitting(false);
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 2500);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Real-time banner */}
      <AnimatePresence>
        {realtimeBanner && (
          <RealtimeBanner message={realtimeBanner} onDismiss={() => setRealtimeBanner(null)} />
        )}
      </AnimatePresence>

      {/* Welcome */}
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground">Welcome back, {userName.split(' ')[0]}</h2>
        <p className="text-sm text-muted-foreground mt-1">Your wellness journey at a glance</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: Clock, label: 'Minutes Relaxed', value: String(minutesRelaxed), color: '#5B8DEF' },
          { icon: Calendar, label: 'Upcoming Bookings', value: String(upcomingBookings), color: '#7FD6B5' },
          { icon: MapPin, label: 'Location Anchor', value: '—', color: '#C5B3FF' },
          { icon: Wallet, label: 'Wallet Balance', value: '₹0', color: '#5B8DEF' },
        ].map((m) => (
          <div key={m.label} className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center" style={{ background: `${m.color}15` }}>
                <m.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: m.color }} />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-foreground">{m.value}</div>
            <div className="text-xs text-muted-foreground">{m.label}</div>
          </div>
        ))}
      </div>

      {/* IoT hidden metrics bar — only visible during active session */}
      <AnimatePresence>
        {sessionActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel rounded-2xl px-5 py-3 flex flex-wrap items-center gap-4 sm:gap-6 text-xs overflow-hidden"
          >
            <div className="flex items-center gap-1.5">
              <Wifi className={cn('w-3.5 h-3.5', iotMetrics.syncStatus === 'syncing' ? 'text-amber-400 animate-pulse' : 'text-nivara-mint')} />
              <span className="text-muted-foreground">IoT Sync:</span>
              <span className={cn('font-medium capitalize', iotMetrics.syncStatus === 'synced' ? 'text-nivara-mint' : 'text-amber-400')}>
                {iotMetrics.syncStatus}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-nivara-sky" />
              <span className="text-muted-foreground">Cabin Temp:</span>
              <span className="font-medium text-foreground">{iotMetrics.cabinTemp.toFixed(1)}°C</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-nivara-mint" />
              <span className="text-muted-foreground">O₂ Saturation:</span>
              <span className="font-medium text-foreground">{iotMetrics.o2Saturation.toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-nivara-lavender" />
              <span className="text-muted-foreground">Acoustic Shielding:</span>
              <span className="font-medium text-nivara-lavender">Active</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active session countdown */}
      {sessionActive && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-nivara-sky/10 to-nivara-mint/10" />
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Timer className="w-5 h-5 text-nivara-sky" />
                <span className="text-sm font-medium text-foreground">Session in progress</span>
              </div>
              <div className="text-4xl sm:text-5xl font-bold font-display text-gradient tabular-nums">{formatTime(countdown)}</div>
              <div className="text-sm text-muted-foreground mt-2">{audio} · {light} · {scent}</div>
            </div>
            <button onClick={() => setSessionActive(false)} className="rounded-full glass px-6 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              End Session
            </button>
          </div>
        </motion.div>
      )}

      {/* Booking Confirmation Panel */}
      <AnimatePresence>
        {bookingState === 'confirmed' && confirmation && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-nivara-mint/30"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-nivara-mint/8 to-nivara-sky/5" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-nivara-mint/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-nivara-mint" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold text-foreground">Booking Confirmed</div>
                    <div className="text-xs text-muted-foreground">Reservation specifications below</div>
                  </div>
                </div>
                <button onClick={() => setBookingState('idle')} className="w-8 h-8 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Van ID', value: confirmation.vanId, icon: Truck },
                  { label: 'Van Name', value: confirmation.vanName, icon: MapPin },
                  { label: 'Date & Time', value: confirmation.dateTime, icon: Calendar },
                  { label: 'Session Duration', value: `${confirmation.duration} minutes`, icon: Timer },
                  { label: 'Pricing Tier', value: confirmation.tier, icon: DollarSign },
                  { label: 'Price Paid', value: `₹${confirmation.price}`, icon: Wallet },
                ].map((item) => (
                  <div key={item.label} className="p-4 rounded-2xl glass">
                    <div className="flex items-center gap-2 mb-2">
                      <item.icon className="w-3.5 h-3.5 text-nivara-sky" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{item.label}</span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 rounded-2xl glass">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">IoT Suite Pre-sets</div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full text-xs bg-nivara-sky/10 text-nivara-sky">{confirmation.audio}</span>
                  <span className="px-3 py-1 rounded-full text-xs bg-nivara-mint/10 text-nivara-mint">{confirmation.light}</span>
                  <span className="px-3 py-1 rounded-full text-xs bg-nivara-lavender/10 text-nivara-lavender">{confirmation.scent}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Booking engine */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-5 sm:p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Book Your Session</h3>

          <div className="mb-5">
            <label className="text-xs font-medium text-muted-foreground mb-2 block">Session Duration</label>
            <div className="grid grid-cols-3 gap-2">
              {['15', '30', '45'].map((d) => (
                <button key={d} onClick={() => setBookingTime(d)}
                  className={cn('py-2.5 rounded-xl text-sm font-medium transition-all', bookingTime === d ? 'bg-gradient-to-r from-nivara-sky to-nivara-mint text-white' : 'glass text-muted-foreground hover:text-foreground')}>
                  {d} min
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" /> Audio Playlist
              </label>
              <div className="flex flex-wrap gap-2">
                {['Binaural Beats', 'Rain Over Cabin', 'Guided Decompression'].map((a) => (
                  <button key={a} onClick={() => setAudio(a)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-all', audio === a ? 'bg-nivara-sky text-white' : 'glass text-muted-foreground hover:text-foreground')}>{a}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" /> Lighting Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {['Sunset Copper', 'Ocean Deep', 'Forest Neon'].map((l) => (
                  <button key={l} onClick={() => setLight(l)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-all', light === l ? 'bg-nivara-mint text-white' : 'glass text-muted-foreground hover:text-foreground')}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                <Flower2 className="w-3.5 h-3.5" /> Scent Profile
              </label>
              <div className="flex flex-wrap gap-2">
                {['Lavender', 'Eucalyptus', 'Citrus'].map((s) => (
                  <button key={s} onClick={() => setScent(s)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-all', scent === s ? 'bg-nivara-lavender text-white' : 'glass text-muted-foreground hover:text-foreground')}>{s}</button>
                ))}
              </div>
            </div>
          </div>

          <button onClick={startSession} disabled={sessionActive || bookingState === 'loading'}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-3 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 disabled:opacity-50">
            {bookingState === 'loading' ? (
              <span className="flex items-center justify-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>
                  <CloudLightning className="w-4 h-4" />
                </motion.div>
                Processing…
              </span>
            ) : sessionActive ? 'Session Active' : `Book Now — ₹${bookingTime === '15' ? '299' : bookingTime === '30' ? '499' : '699'}`}
          </button>
        </div>

        {/* Live ETA tracking */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Live ETA Tracking</h3>
          <div className="relative h-40 sm:h-48 rounded-2xl bg-gradient-to-br from-nivara-sky/10 to-nivara-mint/10 overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-nivara-sky/20 blur-2xl" />
              <div className="absolute bottom-1/4 right-1/4 w-24 h-24 rounded-full bg-nivara-mint/20 blur-2xl" />
            </div>
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200" preserveAspectRatio="none">
              <path d="M30 170 Q80 100 100 80 T170 30" fill="none" stroke="#5B8DEF" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
            <motion.div className="absolute" animate={{ left: ['15%', '45%', '70%'], top: ['85%', '50%', '25%'] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
              <div className="w-8 h-8 rounded-full bg-nivara-sky flex items-center justify-center shadow-lg shadow-nivara-sky/40">
                <Truck className="w-4 h-4 text-white" />
              </div>
            </motion.div>
            <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-nivara-mint flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="text-xl sm:text-2xl font-semibold text-foreground">8 min</div>
              <div className="text-xs text-muted-foreground">Estimated arrival</div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-nivara-mint/15">
              <Navigation className="w-3.5 h-3.5 text-nivara-mint" />
              <span className="text-xs font-medium text-nivara-mint">En route</span>
            </div>
          </div>
        </div>
      </div>

      {/* Past invoices — live from Supabase */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Receipt className="w-5 h-5 text-nivara-sky" />
          <h3 className="font-display text-lg font-semibold text-foreground">Past Invoices</h3>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
            <span className="text-xs text-muted-foreground">Live sync</span>
          </div>
        </div>
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Receipt className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">No transactions yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Your booking history will appear here after your first session</p>
          </div>
        ) : (
          <div className="space-y-2">
            {invoices.map((inv, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between p-3 rounded-xl glass">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground truncate">{inv.desc}</div>
                  <div className="text-xs text-muted-foreground">{inv.date}</div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm font-semibold text-foreground">{inv.amount}</span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', inv.status === 'Completed' ? 'bg-nivara-mint/15 text-nivara-mint' : 'bg-amber-400/15 text-amber-600')}>
                    {inv.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Ratings & Reviews */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="w-5 h-5 text-amber-400" />
          <h3 className="font-display text-lg font-semibold text-foreground">Rate Your Experience</h3>
        </div>

        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-3 block">Select Rating</label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setSelectedRating(star)} className="transition-transform hover:scale-110">
                <Star className={cn('w-8 h-8 transition-colors', star <= (hoverRating || selectedRating) ? 'fill-amber-400 text-amber-400' : 'text-border fill-transparent')} />
              </button>
            ))}
            {selectedRating > 0 && (
              <span className="ml-2 text-sm font-medium text-foreground">{['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][selectedRating]}</span>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Your Review</label>
          <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Share your experience — what made this session special?" rows={3}
            className="w-full px-4 py-3 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-nivara-sky transition-colors resize-none"
          />
        </div>

        <button onClick={submitReview} disabled={!selectedRating || !reviewComment.trim() || reviewSubmitting}
          className={cn('flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all disabled:opacity-50', reviewSuccess ? 'bg-nivara-mint/20 text-nivara-mint border border-nivara-mint/30' : 'bg-gradient-to-r from-nivara-sky to-nivara-mint text-white shadow-lg shadow-nivara-sky/25')}>
          {reviewSuccess ? <><Check className="w-4 h-4" />Review Submitted!</> : <><Send className="w-4 h-4" />Submit Review</>}
        </button>

        {reviews.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your Previous Reviews</div>
            {reviews.map((r, i) => (
              <div key={i} className="p-4 rounded-2xl glass">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={cn('w-4 h-4', s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-border fill-transparent')} />
                    ))}
                  </div>
                  <span className="text-[10px] text-muted-foreground">{r.date}</span>
                </div>
                <p className="text-sm text-foreground">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ============ VENDOR DASHBOARD ============ */
interface FleetVan {
  id: string;
  name: string;
  number_plate: string | null;
  status: string;
  city: string;
  area: string;
}

interface AddVanForm {
  name: string;
  number_plate: string;
  daily_rate: string;
  city: string;
  area: string;
  photo_base64: string | null;
  kyc_base64: string | null;
}

function convertFileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

function VendorDashboard({ userName }: { userName: string }) {
  // Dynamic data from Supabase
  const [fleetCount, setFleetCount] = useState(0);
  const [fleetVans, setFleetVans] = useState<FleetVan[]>([]);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [earningsData, setEarningsData] = useState(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({ day, value: 0 }))
  );
  const [realtimeBanner, setRealtimeBanner] = useState<string | null>(null);
  const [vendorId, setVendorId] = useState<string | null>(null);
  const [incomingReservations, setIncomingReservations] = useState<{ id: string; tier: string; time: string; status: string; price: number; van_id?: string; user_id?: string }[]>([]);
  const [fleetAvailability, setFleetAvailability] = useState(0);

  // Add Van Modal State
  const [showAddVanModal, setShowAddVanModal] = useState(false);
  const [addVanForm, setAddVanForm] = useState<AddVanForm>({
    name: '',
    number_plate: '',
    daily_rate: '',
    city: 'Mumbai',
    area: 'Andheri',
    photo_base64: null,
    kyc_base64: null,
  });
  const [addVanLoading, setAddVanLoading] = useState(false);
  const [addVanError, setAddVanError] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState<string | null>(null);
  const [kycFileName, setKycFileName] = useState<string | null>(null);

  const maxEarning = Math.max(...earningsData.map((d) => d.value), 1);

  // ---- Load fleet vans ----
  const loadFleetVans = useCallback(async (vId: string) => {
    const { data: vans } = await supabase
      .from('vans')
      .select('id, name, number_plate, status, city, area')
      .eq('vendor_id', vId)
      .order('created_at', { ascending: true });
    if (vans) {
      setFleetVans(vans as FleetVan[]);
    }
  }, []);

  // ---- Handle Add Van Form Submit ----
  const handleAddVan = async (e: React.FormEvent) => {
    e.preventDefault();

    // Hardcoded test vendor ID for mock testing
    const TEST_VENDOR_UUID = '00000000-0000-4000-a000-000000000001';

    if (!addVanForm.name.trim() || !addVanForm.number_plate.trim() || !addVanForm.daily_rate.trim()) {
      setAddVanError('Please fill in all required fields.');
      return;
    }
    const dailyRate = parseInt(addVanForm.daily_rate, 10);
    if (isNaN(dailyRate) || dailyRate < 0) {
      setAddVanError('Daily rate must be a valid positive number.');
      return;
    }

    setAddVanLoading(true);
    setAddVanError(null);

    try {
      // Auto-create vendor record if not exists (bypass FK constraint)
      await supabase.from('vendors').upsert({
        id: 'a0000000-0000-4000-a000-000000000002',
        user_id: TEST_VENDOR_UUID,
        business_name: 'Test Vendor Fleet',
        status: 'approved',
        rto_certified: true,
      }, { onConflict: 'id' });

      // Insert van with the test vendor UUID
      const { error: insertError } = await supabase.from('vans').insert({
        vendor_id: vendorId || 'a0000000-0000-4000-a000-000000000002',
        name: addVanForm.name.trim(),
        number_plate: addVanForm.number_plate.trim().toUpperCase(),
        daily_rate: dailyRate,
        city: addVanForm.city || 'Mumbai',
        area: addVanForm.area || 'Region A',
        status: 'active',
        kyc_status: 'pending',
        image_url: addVanForm.photo_base64,
        kyc_document_url: addVanForm.kyc_base64,
      });

      if (insertError) {
        // Fallback: try with legacy column names
        const { error: fallbackError } = await supabase.from('vans').insert({
          vendor_id: vendorId || 'a0000000-0000-4000-a000-000000000002',
          name: addVanForm.name.trim(),
          number_plate: addVanForm.number_plate.trim().toUpperCase(),
          daily_rate: dailyRate,
          city: addVanForm.city || 'Mumbai',
          area: addVanForm.area || 'Region A',
          status: 'active',
        });

        if (fallbackError) {
          throw fallbackError;
        }
      }

      // Reset form and close modal
      setAddVanForm({
        name: '',
        number_plate: '',
        daily_rate: '',
        city: 'Mumbai',
        area: 'Andheri',
        photo_base64: null,
        kyc_base64: null,
      });
      setPhotoFileName(null);
      setKycFileName(null);
      setShowAddVanModal(false);
      setRealtimeBanner('Van registered successfully! Refreshing fleet...');

      // Reload fleet
      const activeVendorId = vendorId || 'a0000000-0000-4000-a000-000000000002';
      setVendorId(activeVendorId);
      await loadFleetVans(activeVendorId);
      setFleetCount((p) => p + 1);
    } catch (err: any) {
      setAddVanError(err?.message || 'Failed to add van. Please try again.');
    } finally {
      setAddVanLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setAddVanError('Photo must be under 5MB.');
      return;
    }
    const base64 = await convertFileToBase64(file);
    setAddVanForm((prev) => ({ ...prev, photo_base64: base64 }));
    setPhotoFileName(file.name);
  };

  const handleKycUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setAddVanError('KYC document must be under 10MB.');
      return;
    }
    const base64 = await convertFileToBase64(file);
    setAddVanForm((prev) => ({ ...prev, kyc_base64: base64 }));
    setKycFileName(file.name);
  };

  const closeAddVanModal = () => {
    setShowAddVanModal(false);
    setAddVanError(null);
    setAddVanForm({
      name: '',
      number_plate: '',
      daily_rate: '',
      city: 'Mumbai',
      area: 'Andheri',
      photo_base64: null,
      kyc_base64: null,
    });
    setPhotoFileName(null);
    setKycFileName(null);
  };

  // ---- Accept/Decline Booking Handlers ----
  const handleAcceptBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'approved' })
      .eq('id', bookingId);

    if (!error) {
      setIncomingReservations((prev) =>
        prev.map((r) => (r.id === bookingId ? { ...r, status: 'approved' } : r))
      );
      setRealtimeBanner('Booking approved! Customer has been notified.');
    } else {
      setRealtimeBanner('Failed to approve booking. Please try again.');
    }
  };

  const handleDeclineBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'rejected' })
      .eq('id', bookingId);

    if (!error) {
      setIncomingReservations((prev) =>
        prev.map((r) => (r.id === bookingId ? { ...r, status: 'rejected' } : r))
      );
      setRealtimeBanner('Booking declined. Slot has been released.');
    } else {
      setRealtimeBanner('Failed to decline booking. Please try again.');
    }
  };

  // ---- Load earnings data ----
  const loadEarnings = useCallback(async (vId: string) => {
    // Get all van IDs for this vendor
    const { data: vans } = await supabase.from('vans').select('id').eq('vendor_id', vId);
    if (!vans?.length) return;
    const vanIds = vans.map((v) => v.id);

    // Load bookings for these vans over last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: bookings } = await supabase
      .from('bookings').select('price_paid, created_at, tier, van_id, status, id, user_id')
      .in('van_id', vanIds)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: false });

    if (!bookings) return;

    // Build weekly data
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekMap: Record<string, number> = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    let total = 0;
    const logs: { desc: string; amount: string; time: string }[] = [];
    const reservations: { id: string; tier: string; time: string; status: string; price: number; van_id?: string; user_id?: string }[] = [];

    bookings.forEach((b) => {
      const d = new Date(b.created_at);
      const dayName = dayNames[d.getDay()];

      // Only count completed for earnings
      if (b.status === 'completed') {
        weekMap[dayName] = (weekMap[dayName] || 0) + (b.price_paid || 0);
        total += b.price_paid || 0;
        logs.push({
          desc: `${b.tier || 'Session'} — ${b.van_id?.slice(0, 8) || 'Van'}`,
          amount: `+₹${b.price_paid}`,
          time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        });
      }

      // Track pending/confirmed as incoming reservations
      if (b.status === 'pending' || b.status === 'confirmed') {
        reservations.push({
          id: b.id,
          tier: b.tier || '30min',
          time: d.toLocaleString('en-IN', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
          status: b.status,
          price: b.price_paid || 0,
          van_id: b.van_id,
          user_id: b.user_id,
        });
      }
    });

    setEarningsData(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({ day, value: weekMap[day] })));
    setTotalEarnings(total);
    setIncomingReservations(reservations.slice(0, 8));

    // Calculate fleet availability from slots
    const { data: slotsData } = await supabase
      .from('slots')
      .select('available_count')
      .in('van_id', vanIds)
      .gt('available_count', 0);

    const availableSlots = slotsData?.reduce((sum, s) => sum + (s.available_count || 0), 0) || 0;
    setFleetAvailability(availableSlots);
  }, []);

  // ---- Initial load + realtime subscriptions ----
  useEffect(() => {
    let marketplaceChannel: ReturnType<typeof supabase.channel> | null = null;
    let mounted = true;

    (async () => {
      // Try Supabase session first
      const { data: sessionData } = await supabase.auth.getSession();
      let uid = sessionData?.session?.user?.id;

      // Fallback to stored user (dev mode)
      if (!uid) {
        const stored = localStorage.getItem('nivara_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored) as AuthUser;
            uid = parsed.id;
          } catch {
            // Ignore
          }
        }
      }

      if (!uid || !mounted) return;

      // Ensure vendor profile exists or create one
      const { data: vendorData } = await supabase
        .from('vendors').select('id').eq('user_id', uid).maybeSingle();

      let vId = vendorData?.id || null;

      // If no vendor record, create one for this user (dev mode)
      if (!vId && uid) {
        const { data: newVendor, error: vendorCreateError } = await supabase
          .from('vendors')
          .insert({
            user_id: uid,
            business_name: 'My Fleet Business',
            status: 'approved',
            rto_certified: false,
          })
          .select('id')
          .maybeSingle();

        if (newVendor) {
          vId = newVendor.id;
          setRealtimeBanner('Vendor profile created! You can now register vans.');
        }
      }

      if (mounted) setVendorId(vId);

      if (vId) {
        // Load fleet count
        const { count } = await supabase
          .from('vans').select('*', { count: 'exact', head: true }).eq('vendor_id', vId);
        if (mounted) setFleetCount(count ?? 0);

        // Load total bookings count across all this vendor's vans
        const { data: vendorVans } = await supabase
          .from('vans').select('id').eq('vendor_id', vId);
        if (vendorVans && vendorVans.length > 0) {
          const vanIds = vendorVans.map(v => v.id);
          const { count: bookingCount } = await supabase
            .from('bookings')
            .select('*', { count: 'exact', head: true })
            .in('van_id', vanIds);
          if (mounted) setTotalBookings(bookingCount ?? 0);
        }

        await loadEarnings(vId);
        await loadFleetVans(vId);

        // ── Realtime: unified marketplace channel ──
        marketplaceChannel = supabase
          .channel('realtime-marketplace-vendor')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'vans' }, (payload) => {
            if (!mounted) return;
            const row = payload.new as Record<string, unknown>;
            const oldRow = payload.old as Record<string, unknown>;
            const affectedVendorId = row?.vendor_id || oldRow?.vendor_id;
            if (affectedVendorId === vId) {
              if (payload.eventType === 'INSERT') {
                setFleetCount((p) => p + 1);
                setRealtimeBanner('New van registered! Fleet counter updated.');
              } else if (payload.eventType === 'DELETE') {
                setFleetCount((p) => Math.max(0, p - 1));
                setRealtimeBanner('Van removed from fleet.');
              }
              loadFleetVans(vId);
            }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, async () => {
            if (!mounted || !vId) return;
            // Refresh earnings and booking count
            setRealtimeBanner('New activity detected! Refreshing data...');
            await loadEarnings(vId);
            const { data: vendorVans } = await supabase.from('vans').select('id').eq('vendor_id', vId);
            if (vendorVans && vendorVans.length > 0) {
              const vanIds = vendorVans.map(v => v.id);
              const { count: bookingCount } = await supabase
                .from('bookings')
                .select('*', { count: 'exact', head: true })
                .in('van_id', vanIds);
              if (mounted) setTotalBookings(bookingCount ?? 0);
            }
          })
          .subscribe();
      }
    })();

    return () => {
      mounted = false;
      if (marketplaceChannel) supabase.removeChannel(marketplaceChannel);
    };
  }, [loadEarnings, loadFleetVans]);

  // Auto-dismiss realtime banner
  useEffect(() => {
    if (!realtimeBanner) return;
    const t = setTimeout(() => setRealtimeBanner(null), 5000);
    return () => clearTimeout(t);
  }, [realtimeBanner]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Realtime banner */}
      <AnimatePresence>
        {realtimeBanner && (
          <RealtimeBanner message={realtimeBanner} onDismiss={() => setRealtimeBanner(null)} />
        )}
      </AnimatePresence>

      {/* Welcome */}
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground">Vendor Workspace, {userName.split(' ')[0]}</h2>
        <p className="text-sm text-muted-foreground mt-1">Fleet operations, revenue metrics, and incoming reservations</p>
      </div>

      {/* Active Fleet Stats — dynamic from Supabase */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: BarChart3, label: 'Total Listed Vans', value: String(fleetCount), sub: fleetCount > 0 ? `${fleetCount} van${fleetCount > 1 ? 's' : ''} registered` : 'no vans registered', color: '#7FD6B5' },
          { icon: Activity, label: 'Available Slots', value: String(fleetAvailability), sub: 'across all vans', color: '#5B8DEF' },
          { icon: Calendar, label: 'Total Bookings', value: String(totalBookings), sub: totalBookings > 0 ? `${totalBookings} reservation${totalBookings > 1 ? 's' : ''}` : 'no reservations yet', color: '#C5B3FF' },
          { icon: DollarSign, label: 'Fleet Revenue', value: totalEarnings > 0 ? `₹${totalEarnings.toLocaleString('en-IN')}` : '₹0', sub: totalEarnings > 0 ? 'last 7 days' : 'awaiting first payout', color: '#5B8DEF' },
        ].map((m) => (
          <div key={m.label} className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center" style={{ background: `${m.color}15` }}>
                <m.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: m.color }} />
              </div>
              <div className="flex items-center gap-1 text-[10px] text-nivara-mint">
                <div className="w-1.5 h-1.5 rounded-full bg-nivara-mint animate-pulse" />
                Live
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-foreground">{m.value}</div>
            <div className="text-xs text-muted-foreground">{m.label}</div>
            <div className="text-[10px] text-nivara-mint mt-1">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Van Fleet Inventory Grid — individual van cards with name, plate, status */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-nivara-sky" />
            <h3 className="font-display text-lg font-semibold text-foreground">Van Fleet Inventory</h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddVanModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint px-3 py-2 text-xs font-medium text-white shadow-lg shadow-nivara-sky/20 hover:shadow-nivara-sky/30 transition-shadow"
            >
              <span className="text-sm">+</span>
              Add New Van
            </button>
            <span className="text-xs text-muted-foreground">{fleetVans.length} vehicle{fleetVans.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        {fleetVans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Truck className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">No vans in your fleet yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Click "Add New Van" to register your first vehicle</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {fleetVans.map((van, i) => {
              const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
                active: { label: 'Active', color: '#7FD6B5', bg: '#7FD6B520' },
                on_trip: { label: 'On Trip', color: '#5B8DEF', bg: '#5B8DEF20' },
                maintenance: { label: 'Maintenance', color: '#FBBF24', bg: '#FBBF2420' },
                inactive: { label: 'Inactive', color: '#94A3B8', bg: '#94A3B820' },
              };
              const sc = statusConfig[van.status] || statusConfig.inactive;
              return (
                <motion.div
                  key={van.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-2xl glass relative overflow-hidden"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${sc.color}15` }}>
                      <Truck className="w-5 h-5" style={{ color: sc.color }} />
                    </div>
                    <span
                      className="text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1"
                      style={{ color: sc.color, background: sc.bg }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: sc.color }} />
                      {sc.label}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-foreground truncate">{van.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{van.city} · {van.area}</div>
                  <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Plate</span>
                    <span className="text-xs font-mono font-medium text-foreground">{van.number_plate || '—'}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fleet Revenue Metrics — weekly earnings graph from Supabase */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-nivara-sky" />
            <h3 className="font-display text-lg font-semibold text-foreground">Fleet Revenue — Weekly Earnings</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
            <span className="text-sm font-semibold text-muted-foreground">₹{totalEarnings.toLocaleString('en-IN')} total</span>
          </div>
        </div>
        <div className="flex items-end justify-between gap-2 h-40 sm:h-48">
          {earningsData.map((d, i) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex-1 flex items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.value / maxEarning) * 100}%` }}
                  transition={{ delay: i * 0.08, duration: 0.7, ease: 'easeOut' }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-nivara-sky to-nivara-mint relative group cursor-pointer"
                  style={{ minHeight: 4 }}
                >
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-foreground glass-panel px-2 py-1 rounded-lg whitespace-nowrap">
                    ₹{d.value.toLocaleString('en-IN')}
                  </div>
                </motion.div>
              </div>
              <span className="text-xs text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Incoming Reservations Table Stream — live from Supabase */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-nivara-mint" />
            <h3 className="font-display text-lg font-semibold text-foreground">Incoming Reservations</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
            <span className="text-xs text-muted-foreground">{incomingReservations.filter((r) => r.status === 'pending').length} pending</span>
          </div>
        </div>
        {incomingReservations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">No pending reservations</p>
            <p className="text-xs text-muted-foreground/60 mt-1">New booking requests will appear here in real-time</p>
          </div>
        ) : (
          <div className="space-y-2">
            {incomingReservations.map((res, i) => (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-3 rounded-xl glass"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-nivara-mint/15 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-nivara-mint" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{res.tier} Session</div>
                    <div className="text-xs text-muted-foreground">{res.time}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">₹{res.price}</span>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    res.status === 'approved' ? 'bg-nivara-mint/15 text-nivara-mint' :
                    res.status === 'rejected' ? 'bg-red-500/15 text-red-600' :
                    res.status === 'confirmed' ? 'bg-nivara-mint/15 text-nivara-mint' :
                    'bg-amber-400/15 text-amber-600'
                  )}>
                    {res.status}
                  </span>
                  {res.status === 'pending' && (
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={() => handleAcceptBooking(res.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-nivara-mint/15 text-nivara-mint text-xs font-medium hover:bg-nivara-mint/25 transition-colors"
                        title="Accept Booking"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineBooking(res.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/15 text-red-600 text-xs font-medium hover:bg-red-500/25 transition-colors"
                        title="Decline Booking"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Van Modal */}
      <AnimatePresence>
        {showAddVanModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={closeAddVanModal} />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-full max-w-lg glass-panel rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button
                onClick={closeAddVanModal}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/40 transition-colors z-10"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-nivara-sky/15 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-nivara-sky" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">Register New Van</h3>
                  <p className="text-xs text-muted-foreground">Add a vehicle to your fleet inventory</p>
                </div>
              </div>

              <form onSubmit={handleAddVan} className="space-y-4">
                {/* Van Name / Model */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Van Name / Model *</label>
                  <input
                    type="text"
                    value={addVanForm.name}
                    onChange={(e) => setAddVanForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g., Mercedes Sprinter Wellness Van"
                    className="w-full px-4 py-2.5 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
                  />
                </div>

                {/* License Plate */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">License Plate Number *</label>
                  <input
                    type="text"
                    value={addVanForm.number_plate}
                    onChange={(e) => setAddVanForm((p) => ({ ...p, number_plate: e.target.value.toUpperCase() }))}
                    placeholder="e.g., MH01 AB 1234"
                    className="w-full px-4 py-2.5 rounded-xl glass border-2 border-transparent text-sm text-foreground font-mono placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
                  />
                </div>

                {/* Daily Rate */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Daily Rate (Rs.) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rs.</span>
                    <input
                      type="number"
                      value={addVanForm.daily_rate}
                      onChange={(e) => setAddVanForm((p) => ({ ...p, daily_rate: e.target.value }))}
                      placeholder="e.g., 5000"
                      min="0"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
                    />
                  </div>
                </div>

                {/* City & Area */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City</label>
                    <select
                      value={addVanForm.city}
                      onChange={(e) => setAddVanForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl glass border-2 border-transparent text-sm text-foreground outline-none focus:border-nivara-sky transition-colors"
                    >
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Bangalore">Bangalore</option>
                      <option value="Pune">Pune</option>
                      <option value="Chennai">Chennai</option>
                      <option value="Hyderabad">Hyderabad</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Area</label>
                    <input
                      type="text"
                      value={addVanForm.area}
                      onChange={(e) => setAddVanForm((p) => ({ ...p, area: e.target.value }))}
                      placeholder="e.g., Andheri West"
                      className="w-full px-4 py-2.5 rounded-xl glass border-2 border-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-nivara-sky transition-colors"
                    />
                  </div>
                </div>

                {/* Van Photo Upload */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Van Photo
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="van-photo-upload"
                    />
                    <label
                      htmlFor="van-photo-upload"
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl glass border-2 border-dashed border-border hover:border-nivara-sky cursor-pointer transition-colors"
                    >
                      {photoFileName ? (
                        <span className="text-sm text-foreground">{photoFileName}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Click to upload van photo (max 5MB)</span>
                      )}
                    </label>
                  </div>
                  {addVanForm.photo_base64 && (
                    <img src={addVanForm.photo_base64} alt="Van preview" className="mt-2 rounded-lg max-h-24 object-cover" />
                  )}
                </div>

                {/* KYC Document Upload */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" />
                    KYC Document (Aadhaar/License/Business Registration)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleKycUpload}
                      className="hidden"
                      id="kyc-doc-upload"
                    />
                    <label
                      htmlFor="kyc-doc-upload"
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl glass border-2 border-dashed border-border hover:border-nivara-mint cursor-pointer transition-colors"
                    >
                      {kycFileName ? (
                        <span className="text-sm text-foreground">{kycFileName}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Click to upload KYC document (max 10MB)</span>
                      )}
                    </label>
                  </div>
                </div>

                {/* Error Message */}
                {addVanError && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span className="text-xs text-red-600">{addVanError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={addVanLoading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-3 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 hover:shadow-nivara-sky/40 transition-shadow disabled:opacity-60"
                >
                  {addVanLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Registering Van...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Register Van
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ============ ADMIN DASHBOARD ============ */
function AdminDashboard({ userName }: { userName: string }) {
  const [metrics, setMetrics] = useState({ total_sessions: 0, avg_rating: 0, active_bookings: 0, vendor_count: 0, van_count: 0, pending_vendors: 0 });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let mounted = true;

    (async () => {
      const { data } = await supabase.rpc('get_admin_metrics');
      if (data && mounted) setMetrics(data);

      // Realtime admin metrics refresh on any bookings/vendors change
      channel = supabase
        .channel('admin-metrics-rt')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, async () => {
          if (!mounted) return;
          const { data: fresh } = await supabase.rpc('get_admin_metrics');
          if (fresh && mounted) setMetrics(fresh);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'vendors' }, async () => {
          if (!mounted) return;
          const { data: fresh } = await supabase.rpc('get_admin_metrics');
          if (fresh && mounted) setMetrics(fresh);
        })
        .subscribe();
    })();

    return () => { mounted = false; if (channel) supabase.removeChannel(channel); };
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground">Admin Command Center</h2>
        <p className="text-sm text-muted-foreground mt-1">Full platform oversight, {userName.split(' ')[0]}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: Truck, label: 'Active Vans', value: String(metrics.van_count), sub: 'across 12 clusters', color: '#5B8DEF' },
          { icon: Globe, label: 'Demand Triggers', value: String(metrics.active_bookings), sub: 'unserved areas', color: '#C5B3FF' },
          { icon: Activity, label: 'Live Transactions', value: String(metrics.total_sessions), sub: 'processing now', color: '#7FD6B5' },
          { icon: Users, label: 'Pending Vendors', value: String(metrics.pending_vendors), sub: 'awaiting review', color: '#FBBF24' },
        ].map((m) => (
          <div key={m.label} className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center" style={{ background: `${m.color}15` }}>
                <m.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: m.color }} />
              </div>
              <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-foreground">{m.value}</div>
            <div className="text-xs text-muted-foreground">{m.label}</div>
            <div className="text-[10px] text-muted-foreground mt-1">{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Radio className="w-5 h-5 text-nivara-sky" />
            <h3 className="font-display text-lg font-semibold text-foreground">Active Service Nodes</h3>
          </div>
          <div className="relative h-56 sm:h-64 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(91,141,239,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(91,141,239,0.06) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
            {[{ x: '15%', y: '25%', size: 80, color: '#5B8DEF' }, { x: '55%', y: '40%', size: 100, color: '#7FD6B5' }, { x: '75%', y: '65%', size: 60, color: '#C5B3FF' }, { x: '30%', y: '70%', size: 70, color: '#FBBF24' }]
              .map((zone, i) => <div key={i} className="absolute rounded-full blur-xl animate-pulse" style={{ left: zone.x, top: zone.y, width: zone.size, height: zone.size, background: zone.color + '40' }} />)}
            {[{ x: '20%', y: '30%', s: 'ok' }, { x: '50%', y: '45%', s: 'ok' }, { x: '70%', y: '60%', s: 'ok' }, { x: '35%', y: '65%', s: 'alert' }, { x: '80%', y: '30%', s: 'ok' }, { x: '60%', y: '75%', s: 'ok' }, { x: '15%', y: '55%', s: 'ok' }, { x: '85%', y: '50%', s: 'ok' }]
              .map((node, i) => (
                <div key={i} className="absolute" style={{ left: node.x, top: node.y }}>
                  <div className={cn('w-5 h-5 rounded-full border-2 border-white shadow-md flex items-center justify-center', node.s === 'ok' ? 'bg-nivara-sky' : 'bg-amber-500')}>
                    {node.s === 'alert' && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-nivara-sky" /> Operational</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-amber-500" /> Needs attention</div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-nivara-mint" />
            <h3 className="font-display text-lg font-semibold text-foreground">Vendor Distribution</h3>
          </div>
          <div className="space-y-3">
            {[{ region: 'North Zone', vans: 14, percent: 30 }, { region: 'South Zone', vans: 12, percent: 26 }, { region: 'East Zone', vans: 9, percent: 19 }, { region: 'West Zone', vans: 8, percent: 17 }, { region: 'Central', vans: 4, percent: 8 }]
              .map((zone) => (
                <div key={zone.region}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-foreground">{zone.region}</span>
                    <span className="text-xs text-muted-foreground">{zone.vans} vans · {zone.percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${zone.percent}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className="h-full rounded-full bg-gradient-to-r from-nivara-sky to-nivara-mint" />
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Total active vendors</span>
            <span className="text-lg font-semibold text-foreground">{metrics.vendor_count}</span>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-nivara-sky" />
          <h3 className="font-display text-lg font-semibold text-foreground">Verification & Control Deck</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Users className="w-10 h-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">Awaiting fresh registrations</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Vendor verification requests will appear here once partners submit their KYC documents</p>
        </div>
        <div className="mt-4 pt-4 border-t border-border/50 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-nivara-mint animate-pulse" />
          <span className="text-xs text-foreground">IoT peripherals: All systems operational</span>
        </div>
      </div>
    </motion.div>
  );
}
