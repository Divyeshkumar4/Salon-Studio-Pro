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
import { SUPABASE_TABLE_SETUP_SQL } from '../../services/dataAccess';
import { ModalDialog, Button, StatusBadge, TextInput } from '../kit';
import { copyTextToClipboard } from '../../utils/opsExtended';
import { useToast } from '../Toast';

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  syncStatus,
  onForceSync,
  onSignOut,
  recoveryPending = false,
  recoveryVerified = false,
  onSaveNewPassword,
  onCancelRecovery,
}) {
  const { success: toastSuccess, error: toastError } = useToast();
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
  const authMessage = (error, fallback) => {
    if (navigator.onLine === false || /fetch|network|timeout|timed out/i.test(error?.message || '')) {
      return 'Cloud service is unavailable. You can keep billing on this device. Try connecting again later.';
    }
    if (/email address not authorized|error sending (confirmation|recovery)|email rate limit/i.test(error?.message || '')) {
      return 'Email delivery is unavailable. Try again later or contact the salon owner. Your device copy is still available.';
    }
    return error?.message || fallback;
  };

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
      setPassword('');
      setSuccessMsg('Signed in. Checking for differences between this device and your backup.');
      setTimeout(() => onClose?.(), 900);
    } catch (err) {
      setErrorMsg(authMessage(err, 'Unable to sign in. Check your email and password.'));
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
    if (password.length < 12) {
      setErrorMsg('Password must be at least 12 characters long.');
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

      setPassword('');
      if (data?.user && !data?.session) {
        setSuccessMsg('Account created. Confirm the verification link sent to your email to finish setup.');
      } else {
        setSuccessMsg('Account created. Syncing your catalog, rates, and records over HTTPS...');
        setTimeout(() => onClose?.(), 1000);
      }
    } catch (err) {
      setErrorMsg(authMessage(err, 'Unable to create cloud account.'));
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
        redirectTo: siteOrigin ? `${siteOrigin}/?reset-password=1` : undefined,
      });
      if (error) throw error;
      setSuccessMsg('If this email has an account, check its inbox for a reset link. Open the link in this browser.');
    } catch (err) {
      setErrorMsg(authMessage(err, 'Unable to send reset email.'));
    } finally {
      setLoading(false);
    }
  };

  const handleNewPassword = async (event) => {
    event.preventDefault();
    if (!recoveryVerified || loading) return;
    if (password.length < 12) { setErrorMsg('Use at least 12 characters.'); return; }
    if (password !== confirmPassword) { setErrorMsg('The passwords must match.'); return; }
    setErrorMsg('');
    setLoading(true);
    try {
      await onSaveNewPassword(password);
      setPassword('');
      setConfirmPassword('');
      toastSuccess('Your password has been updated.');
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update your password. Please try again.');
    } finally { setLoading(false); }
  };

  const handleCancelRecovery = async () => {
    setLoading(true);
    try { await onCancelRecovery(); onClose?.(); }
    catch (err) { setErrorMsg(err.message || 'Unable to end the recovery session. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={recoveryPending ? undefined : onClose}
      closeOnBackdrop={!recoveryPending}
      title={recoveryPending ? 'Reset your password' : 'Cloud Account & Sync'}
      subtitle={
        recoveryPending ? 'Salon sync is paused while you reset your password.' : currentUser
          ? 'Signing out leaves your salon records in this browser.'
          : 'Use a trusted device. Signing out leaves your salon records in this browser.'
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
              This device uses browser storage. Download a JSON backup before clearing site data.
            </p>
          </div>
        )}

        {isSupabaseConfigured && recoveryPending && (
          <div className="space-y-4">
            {errorMsg && <p role="alert" className="text-sm text-[var(--danger)]">{errorMsg}</p>}
            {recoveryVerified ? (
              <form className="space-y-4" onSubmit={handleNewPassword}>
                <TextInput label="New password" type="password" autoComplete="new-password" minLength={12}
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
                <TextInput label="Confirm new password" type="password" autoComplete="new-password"
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                <Button type="submit" disabled={loading}>Save new password</Button>
              </form>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">Waiting for a valid reset link. If it has expired, cancel and request a new email from the sign-in screen.</p>
            )}
            <Button variant="secondary" disabled={loading} onClick={handleCancelRecovery}>Cancel password reset</Button>
          </div>
        )}
        {isSupabaseConfigured && !recoveryPending && currentUser && (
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

        {isSupabaseConfigured && !recoveryPending && !currentUser && (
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
                      placeholder="owner@example.com"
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
                      minLength={activeTab === 'signup' ? 12 : undefined}
                      autoComplete={activeTab === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={activeTab === 'signup' ? 'At least 12 characters' : 'Your account password'}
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
                    Cloud backup includes client details, staff rates and sales. Use an account you control and open the confirmation link in this browser.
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
                      placeholder="owner@example.com"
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
