'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar, type AppMode } from '@/components/shared/navbar';
import { Hero } from '@/components/sections/hero';
import { ChooseYourCalm } from '@/components/sections/choose-your-calm';
import { ValueProposition } from '@/components/sections/value-proposition';
import { PricingEngine } from '@/components/sections/pricing-engine';
import { OperationsTimeline } from '@/components/sections/operations-timeline';
import { LiveMapSystem } from '@/components/sections/live-map-system';
import { VendorHub } from '@/components/sections/vendor-hub';
import { SocialProof } from '@/components/sections/social-proof';
import { FaqContact } from '@/components/sections/faq-contact';
import { Footer } from '@/components/sections/footer';
import { PortalGateway } from '@/components/sections/portal-gateway';
import { DashboardViewer } from '@/components/sections/dashboard-viewer';
import { type AuthUser, type PortalRole } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { BookingProvider, setUnauthCallback } from '@/lib/booking-context';
import { Loader2 } from 'lucide-react';

/**
 * Guarantee a profiles row exists, then return a typed AuthUser.
 * Always upserts so the row is current after OAuth sign-in.
 */
async function buildAuthUser(
  sessionUser: { id: string; email?: string; user_metadata?: Record<string, unknown> },
  accessToken: string
): Promise<AuthUser> {
  const uid = sessionUser.id;
  const metaName =
    (sessionUser.user_metadata?.full_name as string) ||
    (sessionUser.user_metadata?.name as string) ||
    sessionUser.email?.split('@')[0] ||
    'User';

  const pendingRole = localStorage.getItem('pending_role');
  const metaRole = sessionUser.user_metadata?.role as string | undefined;

  // Read any existing profile row first
  const { data: existing } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', uid)
    .maybeSingle();

  let role: PortalRole;
  let name: string;

  if (existing) {
    // pendingRole wins over stored role so a fresh Google "vendor" click is honoured
    role = (pendingRole || existing.role || 'client') as PortalRole;
    name = existing.full_name || metaName;
  } else {
    role = (pendingRole || metaRole || 'client') as PortalRole;
    name = metaName;
  }

  // Force-upsert so the row always exists regardless of trigger state
  await supabase.from('profiles').upsert([{
    id: uid,
    email: sessionUser.email,
    role,
    full_name: name,
    updated_at: new Date().toISOString(),
  }]);

  localStorage.removeItem('pending_role');

  return { id: uid, name, email: sessionUser.email || '', role, token: accessToken };
}

export default function Home() {
  const [mode, setMode] = useState<AppMode>('individual');
  const [portalOpen, setPortalOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hasVisited, setHasVisited] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const mountedRef = useRef(true);
  // Prevent the auth listener from double-processing after the PKCE code path resolves
  const sessionHandledRef = useRef(false);
  // Prevent portal from auto-opening after successful OAuth login
  const justLoggedInRef = useRef(false);

  useEffect(() => {
    setUnauthCallback(() => setPortalOpen(true));
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    sessionHandledRef.current = false;

    if (localStorage.getItem('nivara_visited')) {
      setHasVisited(true);
    }

    function applyAuthedUser(authedUser: AuthUser) {
      if (!mountedRef.current) return;
      justLoggedInRef.current = true;
      setUser(authedUser);
      setPortalOpen(false);
      setHasVisited(true);
      setAuthLoading(false);
      localStorage.setItem('nivara_user', JSON.stringify(authedUser));
      localStorage.setItem('nivara_visited', 'true');
      setMode(authedUser.role === 'vendor' ? 'vendor' : 'individual');
    }

    // ── Register the auth listener FIRST so it never misses an event ──────
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        (async () => {
          if (!mountedRef.current) return;

          if (
            currentSession?.user &&
            (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION')
          ) {
            // Skip if the PKCE code-exchange path already handled this session
            if (sessionHandledRef.current) return;
            sessionHandledRef.current = true;

            const authedUser = await buildAuthUser(
              currentSession.user,
              currentSession.access_token
            );
            applyAuthedUser(authedUser);
          } else if (event === 'SIGNED_OUT') {
            if (mountedRef.current) {
              setUser(null);
              setAuthLoading(false);
              localStorage.removeItem('nivara_user');
            }
          }
        })();
      }
    );

    // ── Now run the explicit startup checks ───────────────────────────────
    (async () => {
      // 1. OAuth PKCE callback — ?code= in URL
      const url = new URL(window.location.href);
      const oauthCode = url.searchParams.get('code');

      if (oauthCode) {
        window.history.replaceState({}, '', window.location.pathname);
        const { data: exchanged, error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(oauthCode);

        if (exchangeError || !exchanged?.session) {
          // Exchange failed — fall through to portal
          if (mountedRef.current) {
            setAuthLoading(false);
            setPortalOpen(true);
          }
          return;
        }

        // Mark handled so the onAuthStateChange SIGNED_IN that fires next is skipped
        sessionHandledRef.current = true;
        const authedUser = await buildAuthUser(
          exchanged.session.user,
          exchanged.session.access_token
        );
        applyAuthedUser(authedUser);
        return;
      }

      // 2. Existing Supabase session (refresh / tab reopen)
      //    onAuthStateChange fires INITIAL_SESSION for this — let it handle it.
      //    We just set a timeout to stop the loading spinner if nothing fires.
      const fallbackTimer = setTimeout(() => {
        if (!mountedRef.current || sessionHandledRef.current) return;

        // 3. Try localStorage (valid Supabase token, not legacy mock)
        const stored = localStorage.getItem('nivara_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored) as AuthUser;
            if (parsed.token && !parsed.token.startsWith('local_')) {
              setUser(parsed);
              setAuthLoading(false);
              return;
            }
          } catch { /* malformed */ }
          localStorage.removeItem('nivara_user');
        }

        // 4. Truly no session
        setAuthLoading(false);
      }, 1500);

      return () => clearTimeout(fallbackTimer);
    })();

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, []);

  // Auto-open portal for first-time visitors once loading resolves
  useEffect(() => {
    // Don't reopen portal if we just completed a successful login
    if (justLoggedInRef.current) {
      justLoggedInRef.current = false;
      return;
    }
    if (!authLoading && !user && !hasVisited) {
      setPortalOpen(true);
    }
  }, [authLoading, user, hasVisited]);

  const handleNavigate = useCallback((section: string) => {
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleAuth = useCallback((authedUser: AuthUser) => {
    setPortalOpen(false);
    setUser(authedUser);
    setHasVisited(true);
    localStorage.setItem('nivara_user', JSON.stringify(authedUser));
    localStorage.setItem('nivara_visited', 'true');
  }, []);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('nivara_user');
    localStorage.removeItem('nivara_visited');
    setHasVisited(false);
  }, []);

  const handleOpenDashboard = useCallback(async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const sessionUser = sessionData?.session?.user;
    if (!sessionUser || !user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', sessionUser.id)
      .maybeSingle();

    const dbRole = (profile?.role as PortalRole) || 'client';
    const name = profile?.full_name || user.name || 'User';

    if (user.role !== dbRole || user.name !== name) {
      const updatedUser: AuthUser = { ...user, role: dbRole, name };
      setUser(updatedUser);
      localStorage.setItem('nivara_user', JSON.stringify(updatedUser));
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [user]);

  return (
    <BookingProvider>
      <main className="relative min-h-screen overflow-x-hidden">

        {/* Full-screen loading overlay while auth resolves */}
        <AnimatePresence>
          {authLoading && (
            <motion.div
              key="auth-loading"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center gap-4"
              >
                <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
                <div className="text-center">
                  <p className="text-lg font-medium text-slate-700 dark:text-slate-200">Authenticating</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Syncing your workspace…</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Navbar
          mode={mode}
          onModeChange={setMode}
          onNavigate={handleNavigate}
          onOpenPortal={() => setPortalOpen(true)}
          user={user}
          onLogout={handleLogout}
          onOpenDashboard={handleOpenDashboard}
        />

        {/* Logged-out landing */}
        <AnimatePresence mode="wait">
          {!user && !authLoading && (
            <motion.div
              key="teaser"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Hero mode={mode} onOpenPortal={() => setPortalOpen(true)} />
              {mode === 'individual' && <ChooseYourCalm />}
              <ValueProposition />
              {mode === 'individual' && <PricingEngine />}
              {mode === 'individual' && <OperationsTimeline />}
              <LiveMapSystem />
              <VendorHub mode={mode} />
              <SocialProof />
              <FaqContact />
              <Footer />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Logged-in dashboard */}
        <AnimatePresence mode="wait">
          {user && !authLoading && (
            <DashboardViewer
              key="dashboard"
              user={user}
              onExit={handleLogout}
            />
          )}
        </AnimatePresence>

        <PortalGateway
          open={portalOpen}
          onClose={() => setPortalOpen(false)}
          onAuth={handleAuth}
          portalType={mode === 'vendor' ? 'vendor' : 'client'}
          hasVisited={hasVisited}
        />
      </main>
    </BookingProvider>
  );
}
