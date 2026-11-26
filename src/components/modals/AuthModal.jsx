import React, { useState, useEffect } from 'react';
import {
  Cloud,
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Key,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../utils/supabaseClient';
import { SUPABASE_TABLE_SETUP_SQL } from '../../utils/supabaseStorage';
import { ModalDialog, Button, StatusBadge } from '../kit';
import { copyTextToClipboard } from '../../utils/opsExtended';
import { useToast } from '../Toast';

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  syncStatus,
  onForceSync,
  onSignOut,
}) {
  const { success: toastSuccess, error: toastError } = useToast();
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const handleCopySql = async () => {
    const copied = await copyTextToClipboard(SUPABASE_TABLE_SETUP_SQL);
    if (copied) {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
      toastSuccess('Database setup SQL copied to clipboard.');
    } else {
      toastError('Copy blocked by browser permissions.');
    }
  };

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid work or salon email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your account password.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw error;
      setSuccessMsg('Signed in. Syncing salon records across your session...');
      setTimeout(() => onClose?.(), 900);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to sign in. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid work or salon email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: siteOrigin ? `${siteOrigin}/` : undefined,
        },
      });
      if (error) throw error;

      if (data?.user && !data?.session) {
        setSuccessMsg('Account created. Confirm the verification link sent to your email to finish setup.');
      } else {
        setSuccessMsg('Account created. Syncing your catalog, rates, and records over HTTPS...');
        setTimeout(() => onClose?.(), 1000);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to create cloud account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid work or salon email address.');
      return;
    }

    setLoading(true);
    try {
      const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: siteOrigin ? `${siteOrigin}/` : undefined,
      });
      if (error) throw error;
      setSuccessMsg('Password reset instructions have been sent to your email.');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Cloud Account & Sync"
      subtitle={
        currentUser
          ? 'Manage cloud synchronization and active session'
          : 'Back up and sync your menu, staff rates, and bills across devices'
      }
      icon={Cloud}
      size="sm"
    >
      <div className="space-y-4">
        {!isSupabaseConfigured && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-line)] text-xs text-[var(--text-primary)] space-y-2 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-[var(--warning)]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Cloud sync environment not configured</span>
              </div>
              <p className="text-[var(--text-secondary)]">
                Add your database project URL and public key to <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] font-mono text-[var(--text-primary)]">.env</code> to enable cross-device sync:
              </p>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] space-y-1">
                <div>VITE_SUPABASE_URL=https://your-project.supabase.co</div>
                <div>VITE_SUPABASE_ANON_KEY=your-anon-key</div>
              </div>
            </div>

            <div className="pro-panel p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  Database table setup SQL
                </span>
                <Button variant="secondary" size="sm" onClick={handleCopySql}>
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Run this script inside your SQL Editor to create the workspace table with Row Level Security. View instructions on{' '}
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--brand-text)] underline inline-flex items-center gap-0.5"
                >
                  <span>your dashboard</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </p>
            </div>

            <p className="text-xs text-[var(--text-muted)] text-center">
              All changes continue saving automatically to this browser&apos;s storage.
            </p>
          </div>
        )}

        {isSupabaseConfigured && currentUser && (
          <div className="space-y-4">
            <div className="pro-panel p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">Active account</span>
                <StatusBadge
                  tone={syncStatus === 'error' ? 'warning' : 'healthy'}
                  label={
                    syncStatus === 'syncing'
                      ? 'Syncing'
                      : syncStatus === 'error'
                      ? 'Needs retry'
                      : 'Cloud synced'
                  }
                />
              </div>
              <div className="text-sm font-medium text-[var(--text-primary)] truncate font-mono bg-[var(--bg-surface-1)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                {currentUser.email}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Updates save locally first, then replicate over HTTPS to your cloud account.
              </p>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              onClick={onForceSync}
              disabled={syncStatus === 'syncing'}
            >
              <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>Sync Cloud Storage Now</span>
            </Button>

            <Button variant="danger-soft" className="w-full" onClick={onSignOut}>
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        )}

        {isSupabaseConfigured && !currentUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`min-h-[38px] text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  activeTab === 'signin'
                    ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`min-h-[38px] text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  activeTab === 'signup'
                    ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-line)] text-xs text-[var(--text-primary)] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-[var(--danger)] mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="p-3 rounded-lg bg-[var(--success-soft)] border border-[var(--success-line)] text-xs text-[var(--text-primary)] flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--success)] mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {activeTab !== 'forgot' ? (
              <form
                onSubmit={activeTab === 'signin' ? handleSignIn : handleSignUp}
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Salon email
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@yoursalon.com"
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm rounded-lg focus-ring"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-password" className="text-xs font-medium text-[var(--text-secondary)]">
                      Password
                    </label>
                    {activeTab === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('forgot');
                          setErrorMsg('');
                          setSuccessMsg('');
                        }}
                        className="text-xs text-[var(--brand-text)] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full min-h-[44px] pl-9 pr-11 py-2 text-sm rounded-lg focus-ring"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center absolute right-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {activeTab === 'signup' && (
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Creating an account syncs your current menu services, staff rates, and inventory over HTTPS.
                  </p>
                )}

                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading
                    ? 'Connecting...'
                    : activeTab === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="auth-reset-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Registered salon email
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
                    <input
                      id="auth-reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@yoursalon.com"
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm rounded-lg focus-ring"
                    />
                  </div>
                </div>

                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Instructions'}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('signin');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
