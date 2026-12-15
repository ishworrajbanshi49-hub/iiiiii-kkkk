import React, { useState } from 'react';
import {
  ArrowRight,
  Flame,
  Gem,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Shield,
  User,
  UserPlus
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../constants';
import type { StoreConfig } from '../types';

interface LoginViewProps {
  config: StoreConfig;
  isSubmitting: boolean;
  onGoogleLogin: () => Promise<void>;
  onFacebookLogin: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onCreateAccount: (name: string, email: string, password: string) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  onOpenOwnerPin: () => void;
}

export function LoginView({
  config,
  isSubmitting,
  onGoogleLogin,
  onFacebookLogin,
  onEmailLogin,
  onCreateAccount,
  onForgotPassword,
  onOpenOwnerPin
}: LoginViewProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onEmailLogin(loginEmail, loginPassword);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateAccount(signupName, signupEmail, signupPassword);
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Atmospheric Hero Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        {!heroImgFailed ? (
          <img
            src={HERO_BANNER_IMAGE}
            alt="Battle Royale Arena"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover opacity-20"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1A1008] via-[#090B10] to-[#0E1420]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#090B10]/85 via-[#090B10]/75 to-[#090B10]" />
      </div>

      {/* Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="relative z-10 w-full border-b border-slate-800/80 bg-[#090B10]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display font-extrabold text-xl sm:text-2xl tracking-wide text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FF6B00] text-slate-950 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </span>
            <span className="truncate max-w-[230px] sm:max-w-none">{config.siteName}</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#login-card"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Diamonds
            </a>
            <a
              href="#login-card"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              PUBG UC
            </a>
            <a
              href="#contact-info"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              eSewa QR
            </a>
            <a
              href="#contact-info"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenOwnerPin}
            className="px-4 py-2 rounded-xl bg-[#121620] hover:bg-slate-800 border border-amber-500/40 text-[#FFB800] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Shield className="w-4 h-4" />
            <span>Owner Panel</span>
          </button>
        </div>
      </header>

      {/* Main Two-Column Auth Split */}
      <main id="top" className="relative z-10 flex-1 flex items-center py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Story & Featured Package Callout */}
          <div className="lg:col-span-6 space-y-6">
            <div className="text-xs font-medium tracking-wide text-[#FFB800]">
              Nepal Gaming UID Store · Free Fire & PUBG Mobile · Instant eSewa Delivery
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06] tracking-tight text-balance">
              {config.siteName}
            </h1>

            <p className="text-slate-300 text-base leading-relaxed max-w-xl">
              {config.quote}
            </p>

            {/* Single Featured Highlight Surface */}
            <div className="max-w-md bg-[#121620] border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
                <Gem className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#FFB800]">
                  Instant UID Delivery · 100% Safe
                </div>
                <div className="font-display text-2xl font-bold text-white tabular-nums">
                  100 Diamonds — Rs. 90
                </div>
                <div className="text-xs text-slate-400">
                  Direct Player ID Top-Up via eSewa QR
                </div>
              </div>
            </div>

            <div
              id="contact-info"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300 pt-2"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0" />
                <span>{config.address}</span>
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{config.whatsapp}</span>
              </span>
            </div>
          </div>

          {/* Right Auth Card */}
          <div id="login-card" className="lg:col-span-6">
            <div className="bg-[#121620] border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md mx-auto shadow-2xl">
              {/* Segmented Tabs: Login vs Create New Account */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#090B10] rounded-xl mb-6 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    authTab === 'login'
                      ? 'bg-[#FF6B00] text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('signup')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    authTab === 'signup'
                      ? 'bg-[#FF6B00] text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Create New Account
                </button>
              </div>

              {/* Social Logins */}
              <div className="space-y-3 mb-5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onGoogleLogin}
                  className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-950 font-semibold text-sm flex items-center justify-center gap-3 transition-colors"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>Login with Gmail</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onFacebookLogin}
                  className="w-full py-3 px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-3 transition-colors"
                >
                  <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                  </svg>
                  <span>Login with Facebook</span>
                </button>
              </div>

              <div className="relative flex py-2 items-center mb-5">
                <div className="flex-grow border-t border-slate-800" />
                <span className="flex-shrink mx-3 text-xs text-slate-400">
                  वा Email ID र Password प्रयोग गर्नुहोस्
                </span>
                <div className="flex-grow border-t border-slate-800" />
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Email ID
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        id="login-email"
                        type="email"
                        required
                        maxLength={254}
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="example@gmail.com"
                        className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => onForgotPassword(loginEmail)}
                        className="text-xs text-[#FFB800] hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        id="login-password"
                        type="password"
                        required
                        minLength={6}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FFB800] hover:opacity-95 disabled:opacity-60 text-slate-950 font-display font-extrabold text-lg tracking-wide uppercase flex items-center justify-center gap-2 transition-opacity"
                  >
                    <span>{isSubmitting ? 'Signing In...' : 'Enter Top-Up Store'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        id="signup-name"
                        type="text"
                        required
                        maxLength={100}
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Gmail / Email ID
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        id="signup-email"
                        type="email"
                        required
                        maxLength={254}
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="player@gmail.com"
                        className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Password (कम्तिमा ६ अक्षर)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        id="signup-password"
                        type="password"
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FFB800] hover:opacity-95 disabled:opacity-60 text-slate-950 font-display font-extrabold text-lg tracking-wide uppercase flex items-center justify-center gap-2 transition-opacity"
                  >
                    <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Enter'}</span>
                    <UserPlus className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-400 flex flex-wrap items-center justify-center gap-3">
        <span>
          © 2026 {config.siteName} · {config.address}
        </span>
        <span aria-hidden="true">·</span>
        <a
          href="/battery-gesture-3d.html"
          className="text-sky-400 hover:text-sky-300 underline underline-offset-4 font-medium"
        >
          3D Hand-Gesture Battery Lab (New HTML)
        </a>
      </footer>
    </div>
  );
}
