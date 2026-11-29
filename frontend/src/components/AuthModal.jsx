import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  User,
  Phone,
  Globe,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import { signIn, signUp, resetPassword, signInWithGoogle } from '../supabaseClient';
import vaultIcon3D from '../assets/vault-3d-icon.png';

export default function AuthModal({
  isOpen = true,
  onClose = null,
  initialTab = 'login',
  initialError = null,
  onAuthSuccess
}) {
  const [tab, setTab] = useState(initialTab); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [country, setCountry] = useState('India');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        const data = await signIn({ email, password });
        if (data?.user) {
          onAuthSuccess(data.user);
        }
      } else if (tab === 'register') {
        if (!fullName.trim()) throw new Error('Please enter your full name');
        if (password.length < 6) throw new Error('Password must be at least 6 characters long');

        const data = await signUp({
          email,
          password,
          fullName,
          mobile,
          country
        });

        if (data?.session?.user) {
          setMessage('Account registered successfully! Logging you in...');
          setTimeout(() => {
            onAuthSuccess(data.session.user);
          }, 600);
        } else if (data?.user) {
          try {
            const loginRes = await signIn({ email, password });
            if (loginRes?.user) {
              setMessage('Account registered successfully! Logging you in...');
              setTimeout(() => {
                onAuthSuccess(loginRes.user);
              }, 600);
              return;
            }
          } catch (loginErr) {
            setMessage('Account registered successfully! Please log in with your credentials.');
            setTab('login');
          }
        }
      } else if (tab === 'forgot') {
        await resetPassword(email);
        setMessage('Password reset instructions sent to your email.');
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign in error:', err);
      setError(err.message || 'Failed to sign in with Google.');
      setGoogleLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 animate-slide-up relative my-8">
        {/* Close Button if dismissible */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* 3D App Icon & Branding */}
        <div className="text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center mx-auto mb-2.5 p-2 transform hover:scale-105 transition-transform duration-200">
            <img src={vaultIcon3D} alt="MyVault Icon" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#263238] tracking-tight">MyVault Cloud</h2>
          <p className="text-xs text-[#717171] mt-0.5 font-semibold">
            Encrypted Document Locker • 1 GB Free Storage
          </p>
        </div>

        {/* Google Account Based Login Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-bold text-[#263238] shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-3 mb-4 active:scale-98"
        >
          {googleLoading ? (
            <div className="w-4 h-4 border-2 border-slate-700 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <div className="relative flex py-1 items-center mb-4">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">or with email</span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#F5F7FA] p-1 rounded-2xl mb-4 border border-slate-200/60">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
              setMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              tab === 'login' ? 'bg-white text-[#263238] shadow-xs' : 'text-[#717171] hover:text-[#263238]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
              setMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              tab === 'register' ? 'bg-white text-[#263238] shadow-xs' : 'text-[#717171] hover:text-[#263238]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Alert / Notifications */}
        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
            <span className="font-semibold">{error}</span>
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
            <span className="font-semibold">{message}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#263238] mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="First Name and Last Name"
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#263238] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
              />
            </div>
          </div>

          {tab !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#263238]">Password</label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => setTab('forgot')}
                    className="text-[11px] text-[#4CAF4F] hover:text-[#388E3C] font-bold"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
                />
              </div>
            </div>
          )}

          {tab === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#263238] mb-1">Mobile</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91-9876543210"
                    className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#263238] mb-1">Country</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow active:scale-95 mt-3"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {tab === 'login' ? 'Sign In' : tab === 'register' ? 'Register Now' : 'Reset Password'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {tab === 'forgot' && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setTab('login')}
              className="text-xs text-[#4CAF4F] hover:underline font-bold"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
