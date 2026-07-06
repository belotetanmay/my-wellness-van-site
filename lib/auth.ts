import { supabase } from '@/lib/supabase';

export type PortalRole = 'client' | 'vendor' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: PortalRole;
  token: string;
}

const ADMIN_PASSKEY = 'NIVARA-ADMIN-2026';

export function verifyAdminPasskey(key: string): boolean {
  return key.trim().toUpperCase() === ADMIN_PASSKEY;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
  role: PortalRole
): Promise<{ success: boolean; message: string }> {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role } },
  });
  if (error) {
    // "User already registered" is not a hard error — guide them to sign in
    if (error.message.toLowerCase().includes('already')) {
      return { success: false, message: 'An account with this email already exists. Please sign in.' };
    }
    return { success: false, message: error.message };
  }
  return { success: true, message: 'Account created successfully! Please sign in to access your portal.' };
}

export async function signInWithRoleValidation(
  email: string,
  password: string,
  expectedRole: PortalRole
): Promise<AuthUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user || !data.session) throw new Error('Sign-in failed — no session returned.');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', data.user.id)
    .maybeSingle();

  const actualRole = (profile?.role as PortalRole) || 'client';

  // Admin emails bypass role check
  const adminEmails = ['admin@nivara.io', 'founder@nivara.io'];
  const isAdmin = adminEmails.includes(email.toLowerCase().trim());

  if (!isAdmin && actualRole !== expectedRole) {
    await supabase.auth.signOut();
    throw new Error(
      expectedRole === 'client'
        ? 'This email is registered as a Vendor account. Please use the Vendor portal.'
        : 'This email is registered as a Client account. Please use the Client portal.'
    );
  }

  const resolvedRole: PortalRole = isAdmin ? 'admin' : actualRole;
  const name = profile?.full_name || data.user.email?.split('@')[0] || 'User';

  const user: AuthUser = {
    id: data.user.id,
    name,
    email: data.user.email || email,
    role: resolvedRole,
    token: data.session.access_token,
  };
  localStorage.setItem('nivara_user', JSON.stringify(user));
  localStorage.setItem('nivara_visited', 'true');
  return user;
}

export async function signInWithGoogle(role: PortalRole = 'client'): Promise<void> {
  localStorage.setItem('pending_role', role);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  });
  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  localStorage.removeItem('nivara_user');
  localStorage.removeItem('nivara_visited');
}
