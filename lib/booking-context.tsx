'use client';

import { useState, useCallback, useEffect, createContext, useContext, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

interface BookingState {
  availableSlots: number;
  sessionsDelivered: number;
  activeBookings: number;
  bookSession: (minutes: number) => Promise<void>;
  pulseKey: number;
  tierAvailability: Record<string, number>;
}

const BookingContext = createContext<BookingState | null>(null);

let unauthCallback: (() => void) | null = null;

export function setUnauthCallback(cb: () => void) {
  unauthCallback = cb;
}

export function triggerAuthModal() {
  if (unauthCallback) unauthCallback();
}

function getStoredUserId(): string | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('nivara_user');
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    return parsed.id || null;
  } catch {
    return null;
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [availableSlots, setAvailableSlots] = useState(0);
  const [sessionsDelivered, setSessionsDelivered] = useState(0);
  const [activeBookings, setActiveBookings] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [tierAvailability, setTierAvailability] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const { count } = await supabase
        .from('slots')
        .select('*', { count: 'exact', head: true })
        .gt('available_count', 0);
      setAvailableSlots(count ?? 0);

      const { data: slotsData } = await supabase
        .from('slots')
        .select('tier, available_count')
        .gt('available_count', 0);
      if (slotsData) {
        const tierMap: Record<string, number> = {};
        for (const s of slotsData) {
          tierMap[s.tier] = (tierMap[s.tier] || 0) + 1;
        }
        setTierAvailability(tierMap);
      }

      const { data: session } = await supabase.auth.getSession();
      const userId = session?.session?.user?.id || getStoredUserId();
      if (userId) {
        const { count: delivered } = await supabase
          .from('bookings')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'completed');
        setSessionsDelivered(delivered ?? 0);

        const { count: active } = await supabase
          .from('bookings')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .in('status', ['pending', 'confirmed']);
        setActiveBookings(active ?? 0);
      }
    })();
  }, []);

  const bookSession = useCallback(async (minutes: number) => {
    const tier = minutes === 15 ? '15min' : minutes === 30 ? '30min' : '45min';
    const { data: session } = await supabase.auth.getSession();
    const localUserId = getStoredUserId();

    if (!session?.session?.user && !localUserId) {
      if (unauthCallback) unauthCallback();
      return;
    }

    const isDevMode = localUserId && !session?.session?.user;

    const { data: slot } = await supabase
      .from('slots')
      .select('id, van_id')
      .eq('tier', tier)
      .gt('available_count', 0)
      .limit(1)
      .maybeSingle();

    if (!slot) return;

    // Resolve the van owner so we can pass p_vendor_id to the RPC
    const { data: vanData } = await supabase
      .from('vans')
      .select('owner_id')
      .eq('id', slot.van_id)
      .maybeSingle();
    const vendorId: string | null = vanData?.owner_id ?? null;

    const { data: pricing } = await supabase
      .from('pricing_tiers')
      .select('cluster_price')
      .eq('tier_name', tier === '15min' ? 'Quick-Burst Reset' : tier === '30min' ? 'Deep Sensory Reset' : 'Total Immersion Reset')
      .eq('time_of_day', 'morning')
      .limit(1)
      .maybeSingle();

    const price = pricing?.cluster_price ?? (minutes === 15 ? 254 : minutes === 30 ? 424 : 594);

    let error = null;

    if (isDevMode && localUserId) {
      // DEV MODE: Use dev_create_booking RPC (bypasses auth.uid() check)
      const { error: rpcError } = await supabase.rpc('dev_create_booking', {
        p_user_id: localUserId,
        p_slot_id: slot.id,
        p_van_id: slot.van_id,
        p_tier: tier,
        p_price_paid: price,
        p_vendor_id: vendorId,
      });
      error = rpcError;
    } else {
      // Production: Use the secure RPC function
      const result = await supabase.rpc('create_booking', {
        p_slot_id: slot.id,
        p_tier: tier,
        p_price_paid: price,
      });
      error = result.error;
    }

    if (!error) {
      setAvailableSlots((prev) => Math.max(0, prev - 1));
      setActiveBookings((prev) => prev + 1);
      setPulseKey((prev) => prev + 1);
      setTierAvailability((prev) => ({
        ...prev,
        [tier]: Math.max(0, (prev[tier] || 0) - 1),
      }));
    }
  }, []);

  return (
    <BookingContext.Provider value={{ availableSlots, sessionsDelivered, activeBookings, bookSession, pulseKey, tierAvailability }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
