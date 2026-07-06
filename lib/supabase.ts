import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lfxvzgoqnwpuqybksahm.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmeHZ6Z29xbndwdXF5YmtzYWhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwODQwODQsImV4cCI6MjA5ODY2MDA4NH0.7FU8TVWLWZo3jqGzaHzjcbi8UUfsFFlabzn-JehPcxk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'consumer' | 'vendor' | 'admin';
  created_at: string;
};

export type Vendor = {
  id: string;
  user_id: string;
  business_name: string;
  status: 'pending' | 'approved' | 'rejected';
  rto_certified: boolean;
  created_at: string;
};

export type Van = {
  id: string;
  vendor_id: string;
  name: string;
  city: string;
  area: string;
  tags: string[];
  status: 'active' | 'inactive';
  lat: number | null;
  lng: number | null;
  created_at: string;
};

export type Slot = {
  id: string;
  van_id: string;
  datetime: string;
  tier: '15min' | '30min' | '45min';
  time_of_day: 'morning' | 'afternoon' | 'evening' | 'night';
  total_count: number;
  available_count: number;
};

export type Booking = {
  id: string;
  user_id: string;
  van_id: string;
  slot_id: string;
  tier: '15min' | '30min' | '45min';
  price_paid: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
};

export type SessionPreference = {
  id: string;
  booking_id: string;
  aromatherapy: string;
  lighting: string;
  audio: string;
};

export type Review = {
  id: string;
  booking_id: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type PricingTier = {
  id: string;
  tier_name: string;
  duration_minutes: number;
  time_of_day: 'morning' | 'afternoon' | 'evening' | 'night';
  base_price: number;
  cluster_price: number;
  features: string[];
};

export type ContactSubmission = {
  id: string;
  reason: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
};

export type AdminMetrics = {
  total_sessions: number;
  avg_rating: number;
  active_bookings: number;
  vendor_count: number;
  van_count: number;
  pending_vendors: number;
};
