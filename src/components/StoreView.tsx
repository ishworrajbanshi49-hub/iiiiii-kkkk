import { useState } from 'react';
import {
  ChevronRight,
  Coins,
  Crown,
  Flame,
  Gem,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Zap
} from 'lucide-react';
import {
  FF_BUNDLE_IMAGE,
  HERO_BANNER_IMAGE,
  PACKAGES,
  PUBG_BUNDLE_IMAGE
} from '../constants';
import type { GameKey, PackageItem, StoreConfig, UserSession } from '../types';

interface StoreViewProps {
  user: UserSession;
  config: StoreConfig;
  myOrdersCount: number;
  isOwner: boolean;
  onSelectPackage: (game: GameKey, pkg: PackageItem) => void;
  onOpenMyOrders: () => void;
  onOpenOwnerPanel: () => void;
  onLogout: () => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<void>;
}

export function StoreView({
  user,
  config,
  myOrdersCount,
  isOwner,
  onSelectPackage,
  onOpenMyOrders,
  onOpenOwnerPanel,
  onLogout,
  onResendVerification,
  onRefreshVerification
}: StoreViewProps) {
  const [activeGame, setActiveGame] = useState<GameKey>('ff');
  const [heroImgError, setHeroImgError] = useState(false);
  const [showcaseImgError, setShowcaseImgError] = useState(false);

  const packages = PACKAGES[activeGame];
  const isPubg = activeGame === 'pubg';
  const showcaseImage = isPubg ? PUBG_BUNDLE_IMAGE : FF_BUNDLE_IMAGE;

  return (
    <div className="min-h-screen flex flex-col bg-[#090B10] text-slate-100">
      {/* Sticky Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-[#0D1119]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#store-top"
            className="font-display font-extrabold text-lg sm:text-xl tracking-wide text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FF6B00] text-slate-950 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </span>
            <span className="truncate max-w-[160px] sm:max-w-[260px]">{config.siteName}</span>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => setActiveGame('ff')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeGame === 'ff' ? 'text-[#FFB800] underline underline-offset-8' : ''
              }`}
            >
              Free Fire
            </button>
            <button
              type="button"
              onClick={() => setActiveGame('pubg')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeGame === 'pubg' ? 'text-[#FFB800] underline underline-offset-8' : ''
              }`}
            >
              PUBG UC
            </button>
            <button
              type="button"
              onClick={onOpenMyOrders}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              My Orders ({myOrdersCount})
            </button>
            <a
              href="#store-footer"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-block text-xs text-slate-400 truncate max-w-[170px] mr-1">
              {user.email}
            </span>

            <button
              type="button"
              onClick={onOpenMyOrders}
              className="lg:hidden px-3 py-2 rounded-xl bg-[#121620] hover:bg-slate-800 border border-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums"
            >
              <Receipt className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Orders ({myOrdersCount})</span>
            </button>

            <button
              type="button"
              onClick={onOpenOwnerPanel}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                isOwner
                  ? 'bg-[#FFB800] text-slate-950 hover:bg-amber-400'
                  : 'bg-[#121620] hover:bg-slate-800 border border-amber-500/40 text-[#FFB800]'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span className="hidden sm:inline">Owner Panel</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              className="px-3 py-2 rounded-xl bg-[#121620] hover:bg-red-950/60 border border-slate-700 hover:border-red-500/40 text-slate-300 hover:text-red-300 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Email Verification Prompt (Only shown for unverified Email/Password users) */}
      {!user.emailVerified && (
        <div className="bg-amber-950/70 border-b border-amber-500/40 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-100">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#FFB800] shrink-0" />
              <span>
                तपाईंको Email ({user.email}) अझै Verify भएको छैन। अर्डर गर्न इमेलमा आएको Verification Link क्लिक गर्नुहोस् (वा Gmail बाट Login गर्नुहोस्)।
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onResendVerification}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold text-amber-200 transition-colors"
              >
                Resend Link
              </button>
              <button
                type="button"
                onClick={onRefreshVerification}
                className="px-3 py-1.5 rounded-lg bg-[#FFB800] text-slate-950 text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                I&apos;ve Verified
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Storefront Hero Section */}
      <section id="store-top" className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-6">
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#121620] min-h-[210px] flex items-center">
          {!heroImgError ? (
            <img
              src={HERO_BANNER_IMAGE}
              alt="Gaming Storefront Hero"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-45"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A1109] via-[#131824] to-[#0D131F]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B10] via-[#090B10]/85 to-transparent" />

          <div className="relative z-10 p-6 sm:p-8 max-w-2xl space-y-2.5">
            <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>eSewa Direct Payment · Live Firebase Order Sync</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-wide text-balance">
              Welcome, <span className="text-[#FFB800]">{user.name}</span>
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              तल दिइएको Free Fire Diamond वा PUBG UC प्याकेज छान्नुहोस्, आफ्नो UID हालेर eSewa मा पेमेन्ट गरी स्क्रिनसट अपलोड गर्नुहोस्।
            </p>
          </div>
        </div>
      </section>

      {/* Game Selector & Showcase Header */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 p-1 bg-[#121620] border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveGame('ff');
                setShowcaseImgError(false);
              }}
              className={`px-4 py-2.5 rounded-lg font-display font-bold text-base sm:text-lg tracking-wide flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                activeGame === 'ff'
                  ? 'bg-[#FF6B00] text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Free Fire Diamonds</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveGame('pubg');
                setShowcaseImgError(false);
              }}
              className={`px-4 py-2.5 rounded-lg font-display font-bold text-base sm:text-lg tracking-wide flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                activeGame === 'pubg'
                  ? 'bg-[#FFB800] text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>PUBG Mobile UC</span>
            </button>
          </div>

          <div className="text-xs sm:text-sm text-slate-400">
            {packages.length} Packages Available · Click any pack to order
          </div>
        </div>
      </section>

      {/* Main Catalog Grid */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
        {/* Featured Category Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#121620] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="lg:col-span-4 relative min-h-[160px] bg-[#0B0E15]">
            {!showcaseImgError ? (
              <img
                src={showcaseImage}
                alt={isPubg ? 'PUBG Mobile UC Bundles' : 'Free Fire Diamond Bundles'}
                referrerPolicy="no-referrer"
                onError={() => setShowcaseImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 p-6">
                {isPubg ? (
                  <Coins className="w-12 h-12 text-[#FFB800]" />
                ) : (
                  <Gem className="w-12 h-12 text-cyan-400" />
                )}
              </div>
            )}
          </div>
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-center space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isPubg ? 'PUBG Mobile · Character ID Top-Up' : 'Garena Free Fire · Direct UID Top-Up'}
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {isPubg ? 'PUBG Mobile UC Packages' : 'Free Fire Diamond Packages'}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isPubg
                ? '60 UC देखि 3850 UC तथा Prime Pass सम्म सबै प्याकेज तुरुन्त डेलिभरी।'
                : '100 Diamonds देखि 5000 Diamonds तथा Weekly/Monthly Membership सम्म सस्तो र भरपर्दो दरमा।'}
            </p>
          </div>
        </div>

        {/* 3-Column Uniform Package Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {packages.map((pkg) => (
            <button
              key={pkg.id}
              type="button"
              onClick={() => onSelectPackage(activeGame, pkg)}
              className="group text-left bg-[#121620] hover:bg-[#171C29] border border-slate-800 hover:border-[#FF6B00] rounded-2xl p-5 flex items-center justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-13 h-13 rounded-xl bg-[#090B10] border border-slate-800 flex items-center justify-center shrink-0">
                  {isPubg ? (
                    <Coins className="w-6 h-6 text-[#FFB800]" />
                  ) : (
                    <Gem className="w-6 h-6 text-cyan-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 truncate">
                    {pkg.tag} · {isPubg ? 'PUBG UID' : 'Free Fire UID'}
                  </div>
                  <div className="font-display font-bold text-xl text-white group-hover:text-[#FFB800] transition-colors truncate">
                    {pkg.name}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-display font-extrabold text-2xl text-[#FF6B00] tabular-nums">
                  Rs. {pkg.price}
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 group-hover:text-white mt-0.5">
                  <span>Buy Now</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Storefront Footer */}
      <footer id="store-footer" className="bg-[#0C1018] border-t border-slate-800/90 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#FF6B00] text-slate-950 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </span>
              <span className="font-display font-extrabold text-xl text-white">
                {config.siteName}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              नेपालको विश्वासिलो अनलाइन गेमिङ टप-अप सेन्टर। Free Fire Diamonds र PUBG UC छिटो र सुरक्षित तरिकाले उपलब्ध छ।
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider">
              Contact & Location
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6B00] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-white">Address:</strong> {config.address}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="text-white">WhatsApp:</strong>{' '}
                  <a
                    href={`https://wa.me/977${config.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:underline font-semibold tabular-nums"
                  >
                    {config.whatsapp}
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FFB800] shrink-0" />
                <span>
                  <strong className="text-white">Email:</strong>{' '}
                  <a
                    href={`mailto:${config.email}`}
                    className="text-slate-200 hover:text-[#FFB800]"
                  >
                    {config.email}
                  </a>
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider">
              Accepted Payment
            </h3>
            <div className="bg-[#121620] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#60BB46] text-white font-bold text-lg flex items-center justify-center shrink-0">
                e
              </div>
              <div>
                <div className="text-sm font-bold text-white">eSewa Wallet QR</div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {config.esewaName} · {config.esewaNumber}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-3">
          <span>© 2026 {config.siteName}. All Rights Reserved.</span>
          <span aria-hidden="true">·</span>
          <a
            href="/battery-gesture-3d.html"
            className="text-sky-400 hover:text-sky-300 underline underline-offset-4 font-medium"
          >
            3D Hand-Gesture Battery Lab (New HTML)
          </a>
        </div>
      </footer>
    </div>
  );
}
