'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Truck, Mail, Lock, Eye, EyeOff, X, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type PortalRole, type AuthUser, signUpWithEmail, signInWithRoleValidation, signInWithGoogle } from '@/lib/auth';

interface PortalGatewayProps {
  open: boolean;
  onClose: () => void;
  onAuth: (user: AuthUser) => void;
  portalType: 'client' | 'vendor';
  hasVisited?: boolean;
}

const roleConfig = {
  client: { label: 'Client', icon: User, desc: 'Book your sanctuary' },
  vendor: { label: 'Vendor Partner', icon: Truck, desc: 'Manage your fleet' },
};

export function PortalGateway({ open, onClose, onAuth, portalType, hasVisited = false }: PortalGatewayProps) {
  const [isLogin, setIsLogin] = useState(hasVisited);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'error' | 'success'>('error');
  const [googleLoading, setGoogleLoading] = useState<'none' | 'client' | 'vendor'>('none');

  const currentRole = portalType;
  const config = roleConfig[portalType];

  useEffect(() => {
    if (open) {
      setIsLogin(hasVisited);
      setErrors({});
      setToast(null);
    }
  }, [open, hasVisited]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const triggerShake = (msg: string) => {
    setShake(true);
    setToastType('error');
    setToast(msg);
    setTimeout(() => setShake(false), 500);
  };

  const showSuccess = (msg: string) => {
    setToastType('success');
    setToast(msg);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!isLogin && !name.trim()) {
      newErrors.name = 'Please enter your name';
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        if (isLogin) {
          const user = await signInWithRoleValidation(email, password, currentRole);
          const adminEmails = ['admin@nivara.io', 'founder@nivara.io'];
          if (adminEmails.includes(email.toLowerCase().trim())) {
            user.role = 'admin';
          }
          setLoading(false);
          onAuth(user);
          setName(''); setEmail(''); setPassword(''); setErrors({});
        } else {
          const result = await signUpWithEmail(email, password, name.trim(), currentRole);
          setLoading(false);
          if (result.success) {
            showSuccess('Account created! Please sign in to access your portal.');
            setIsLogin(true);
            setPassword('');
            setErrors({});
          } else {
            triggerShake(result.message || 'Sign-up failed. Please try again.');
          }
        }
      } catch (err: any) {
        setLoading(false);
        triggerShake(err?.message || 'Authentication failed. Please try again.');
      }
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />

          {/* Toast notification */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                className={cn(
                  'fixed top-6 left-1/2 -translate-x-1/2 z-[110] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg',
                  toastType === 'success'
                    ? 'bg-emerald-500 shadow-emerald-500/30'
                    : 'bg-red-500 shadow-red-500/30'
                )}
              >
                {toastType === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {toast}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Auth card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={shake ? { x: [0, -10, 10, -10, 10, 0] } : { opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={shake ? { duration: 0.4 } : { type: 'spring', stiffness: 300, damping: 30 }}
            className="relative w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/40 transition-colors z-10"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Company logo */}
            <div className="flex justify-center mb-6">
              <div className="relative h-16 w-auto min-w-[160px]">
                <img
                  src="/logonew.png"
                  alt="Nivara"
                  className="h-16 w-auto min-w-[160px] object-contain block relative z-50"
                />
              </div>
            </div>

            <h2 className="text-center font-display text-2xl font-semibold text-foreground mb-1">
              {isLogin ? 'Welcome to Nivara' : 'Create your account'}
            </h2>
            <p className="text-center text-sm text-muted-foreground mb-6">
              {isLogin ? `Sign in as a ${config.label}` : `Join as a ${config.label}`}
            </p>

            {/* Portal type indicator */}
            <div className="flex items-center justify-center gap-2 mb-6 p-3 rounded-2xl glass border border-border/50">
              <config.icon className={cn('w-5 h-5', portalType === 'client' ? 'text-nivara-sky' : 'text-nivara-mint')} />
              <div className="text-center">
                <span className="text-xs font-semibold text-foreground">{config.label} Portal</span>
                <p className="text-[10px] text-muted-foreground">{config.desc}</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name - only for signup */}
              <AnimatePresence>
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className={cn(
                          'w-full pl-10 pr-4 py-3 rounded-xl glass border-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors',
                          errors.name ? 'border-red-400' : 'border-transparent focus:border-nivara-sky'
                        )}
                      />
                    </div>
                    {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email */}
              <div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className={cn(
                      'w-full pl-10 pr-4 py-3 rounded-xl glass border-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors',
                      errors.email ? 'border-red-400' : 'border-transparent focus:border-nivara-sky'
                    )}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    className={cn(
                      'w-full pl-10 pr-10 py-3 rounded-xl glass border-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors',
                      errors.password ? 'border-red-400' : 'border-transparent focus:border-nivara-sky'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-nivara-sky to-nivara-mint py-3 text-sm font-medium text-white shadow-lg shadow-nivara-sky/25 hover:shadow-nivara-sky/40 transition-shadow disabled:opacity-60"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <>
                    {isLogin ? 'Sign in' : 'Create account'} as {config.label}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Google OAuth - Two separate buttons */}
            <div className="mt-4 space-y-2">
              {/* Customer Google Button */}
              <button
                onClick={async () => {
                  setGoogleLoading('client');
                  try {
                    await signInWithGoogle('client');
                  } catch {
                    setGoogleLoading('none');
                    triggerShake('Google sign-in failed. Please try email/password.');
                  }
                }}
                disabled={loading || googleLoading !== 'none'}
                className="w-full flex items-center justify-center gap-2 rounded-xl glass py-3 text-sm font-medium text-foreground hover:bg-white/40 transition-colors disabled:opacity-60"
              >
                {googleLoading === 'client' ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-nivara-sky/30 border-t-nivara-sky rounded-full"
                    />
                    Redirecting to Google...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <User className="w-4 h-4 text-nivara-sky" />
                    Continue with Google (Customer)
                  </>
                )}
              </button>

              {/* Vendor Google Button */}
              <button
                onClick={async () => {
                  setGoogleLoading('vendor');
                  try {
                    await signInWithGoogle('vendor');
                  } catch {
                    setGoogleLoading('none');
                    triggerShake('Google sign-in failed. Please try email/password.');
                  }
                }}
                disabled={loading || googleLoading !== 'none'}
                className="w-full flex items-center justify-center gap-2 rounded-xl glass py-3 text-sm font-medium text-foreground hover:bg-white/40 transition-colors disabled:opacity-60"
              >
                {googleLoading === 'vendor' ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-nivara-mint/30 border-t-nivara-mint rounded-full"
                    />
                    Redirecting to Google...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <Truck className="w-4 h-4 text-nivara-mint" />
                    Continue with Google (Vendor)
                  </>
                )}
              </button>
            </div>

            {/* Toggle between sign in / create account */}
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {isLogin ? 'New to Nivara? ' : 'Already have an account? '}
              <button onClick={switchMode} className="text-nivara-sky font-medium hover:underline">
                {isLogin ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
