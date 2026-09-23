import React, { useState, useEffect } from 'react';
import {
  X,
  Cloud,
  CloudCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogOut,
  Sparkles,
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

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  syncStatus,
  onForceSync,
  onSignOut,
}) {
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setErrorMsg('');
      setSuccessMsg('');
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_TABLE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch (err) {
      console.error('Failed to copy SQL:', err);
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
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        throw error;
      }

      setSuccessMsg('Successfully signed in! Syncing salon data...');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to sign in. Please check your credentials.');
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
      setErrorMsg('Please enter a valid email address.');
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

      if (error) {
        throw error;
      }

      // If Supabase has email confirmation enabled
      if (data?.user && !data?.session) {
        setSuccessMsg(
          'Account created! A confirmation link has been sent to your email. Please verify and sign in.'
        );
      } else {
        setSuccessMsg('Account created successfully! Migrating and syncing your salon data...');
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create account.');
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
      setErrorMsg('Please enter a valid email address.');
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
      setErrorMsg(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Cloud sync account" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-[#141110] border border-white/[0.08] rounded-3xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">

        {/* Modal Header */}
        <div className="relative px-6 pt-6 pb-4 border-b border-white/[0.06] bg-[#100e0c]">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/60 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500 p-0.5 shadow-lg shadow-black/50">
              <div className="w-full h-full bg-[#100e0c] rounded-[10px] flex items-center justify-center">
                <Cloud className="w-5 h-5 text-gold-300" />
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Salon Studio Pro Cloud
                <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider bg-gold-500/10 text-gold-200 border border-gold-500/25">
                  Supabase
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {currentUser ? 'Manage cloud sync & salon profile' : 'Auto-save Salon Studio Pro across all devices'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* CASE 1: Supabase credentials are missing */}
          {!isSupabaseConfigured && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs leading-relaxed space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Connect Supabase in 2 Minutes</span>
                </div>
                <p>
                  To enable free user logins and cloud auto-sync, add your Supabase credentials to the <code className="px-1.5 py-0.5 rounded bg-[#100e0c] text-amber-300 font-mono">.env</code> file:
                </p>
                <div className="p-2.5 bg-[#100e0c] rounded-lg border border-white/[0.08] text-[11px] font-mono text-slate-300 space-y-1">
                  <div>VITE_SUPABASE_URL=https://your-project.supabase.co</div>
                  <div>VITE_SUPABASE_ANON_KEY=your-anon-key</div>
                </div>
              </div>

              {/* SQL Table Creation Accordion */}
              <div className="p-3.5 rounded-xl bg-[#100e0c] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    Database Setup SQL
                  </span>
                  <button
                    onClick={handleCopySql}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Paste this script into your <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline inline-flex items-center gap-0.5">Supabase SQL Editor <ExternalLink className="w-2.5 h-2.5" /></a> to create the secure salon table.
                </p>
              </div>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-500">
                  Your salon data currently saves safely to your browser's local storage.
                </p>
              </div>
            </div>
          )}

          {/* CASE 2: User is already logged in */}
          {isSupabaseConfigured && currentUser && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#100e0c] border border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Logged in as:</span>
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Active Account
                  </span>
                </div>
                <div className="text-sm font-semibold text-white truncate font-mono bg-[#100e0c] p-2.5 rounded-lg border border-white/[0.08]">
                  {currentUser.email}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-400">Cloud Sync Status:</span>
                  <span className={`font-semibold capitalize ${
                    syncStatus === 'syncing' ? 'text-amber-400' :
                    syncStatus === 'error' ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {syncStatus === 'syncing' ? 'Syncing...' :
                     syncStatus === 'error' ? 'Sync Error' : 'All Changes Saved ✓'}
                  </span>
                </div>
              </div>

              {/* Force Cloud Sync Button */}
              <button
                type="button"
                onClick={onForceSync}
                disabled={syncStatus === 'syncing'}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#100e0c] hover:bg-slate-800 border border-white/[0.08] text-slate-200 text-xs font-bold transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin text-amber-400' : 'text-gold-300'}`} />
                <span>Force Cloud Sync Now</span>
              </button>

              {/* Sign Out Button */}
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-bold transition"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          {/* CASE 3: Supabase is configured and user is not logged in */}
          {isSupabaseConfigured && !currentUser && (
            <div>
              {/* Tab Selector */}
              <div className="flex p-1 bg-[#100e0c] border border-white/[0.08] rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signin');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'signin'
                      ? 'bg-gold-500 text-[#1a1408] shadow-md'
                      : 'text-slate-400 hover:text-white'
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
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'signup'
                      ? 'bg-gold-500 text-[#1a1408] shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Status Notifications */}
              {errorMsg && (
                <div className="p-3 mb-4 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-200 text-xs flex items-start gap-2 animate-in fade-in duration-150">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 mb-4 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 text-xs flex items-start gap-2 animate-in fade-in duration-150">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Sign In & Sign Up Forms */}
              {activeTab !== 'forgot' ? (
                <form onSubmit={activeTab === 'signin' ? handleSignIn : handleSignUp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="paresh@shivsalon.com"
                        className="w-full bg-[#100e0c] border border-white/[0.08] rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-300">Password</label>
                      {activeTab === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('forgot');
                            setErrorMsg('');
                            setSuccessMsg('');
                          }}
                          className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#100e0c] border border-white/[0.08] rounded-xl pl-9 pr-10 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {activeTab === 'signup' && (
                    <p className="text-[11px] text-slate-400 leading-normal">
                      ✨ Creating an account will automatically back up and sync your existing salon services, products, and prices to the cloud.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-bold text-sm shadow-lg shadow-black/50 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Please wait...</span>
                      </>
                    ) : (
                      <span>{activeTab === 'signin' ? 'Sign In' : 'Create Cloud Account'}</span>
                    )}
                  </button>
                </form>
              ) : (
                /* Forgot Password View */
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address for Reset
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="paresh@shivsalon.com"
                        className="w-full bg-[#100e0c] border border-white/[0.08] rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-bold text-sm shadow-lg shadow-black/50 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending reset email...</span>
                      </>
                    ) : (
                      <span>Send Password Reset Link</span>
                    )}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('signin');
                        setErrorMsg('');
                        setSuccessMsg('');
                      }}
                      className="text-xs text-slate-400 hover:text-white hover:underline"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
