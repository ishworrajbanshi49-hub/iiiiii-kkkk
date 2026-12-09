import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Share2,
  UploadCloud,
  X
} from 'lucide-react';
import { ESEWA_QR_MATRIX } from '../constants';
import type { GameTitle, PackageItem, StoreConfig } from '../types';

interface OrderModalProps {
  isOpen: boolean;
  gameTitle: GameTitle;
  pkg: PackageItem | null;
  config: StoreConfig;
  isSubmitting: boolean;
  onClose: () => void;
  onCopyEsewa: () => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'warning') => void;
  onSubmitOrder: (payload: {
    playerUid: string;
    playerName: string;
    screenshot: string;
  }) => Promise<void>;
}

export function OrderModal({
  isOpen,
  gameTitle,
  pkg,
  config,
  isSubmitting,
  onClose,
  onCopyEsewa,
  onNotify,
  onSubmitOrder
}: OrderModalProps) {
  const [playerUid, setPlayerUid] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [screenshot, setScreenshot] = useState('');

  if (!isOpen || !pkg) return null;

  const isPubg = gameTitle === 'PUBG Mobile';

  const createQrPngDataUrl = (): string => {
    const scale = 16;
    const padding = 2;
    const size = (29 + padding * 2) * scale;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#000000';
      for (let r = 0; r < 29; r += 1) {
        for (let c = 0; c < 29; c += 1) {
          if (ESEWA_QR_MATRIX[r][c] === '1') {
            ctx.fillRect((c + padding) * scale, (r + padding) * scale, scale, scale);
          }
        }
      }
    }
    return canvas.toDataURL('image/png');
  };

  const handleDownloadQr = () => {
    const link = document.createElement('a');
    link.href = createQrPngDataUrl();
    link.download = 'Ishwor-Rajbanshi-eSewa-QR.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify('eSewa QR डाउनलोड भयो!');
  };

  const handleShareQr = async () => {
    const shareText = `Pay via eSewa: ${config.esewaName} (${config.esewaNumber}) - ${config.siteName}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${config.esewaName} eSewa QR`,
          text: shareText
        });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    onCopyEsewa();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 560;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.58);
        if (compressed.length > 340000) {
          setScreenshot(canvas.toDataURL('image/jpeg', 0.42));
        } else {
          setScreenshot(compressed);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerUid.trim() || !playerName.trim()) {
      onNotify('कृपया Player UID र In-Game Name दुवै भर्नुहोस्!', 'error');
      return;
    }
    if (!screenshot) {
      onNotify('कृपया पेमेन्ट गरेको Screenshot अपलोड गर्नुहोस्!', 'error');
      return;
    }
    await onSubmitOrder({
      playerUid: playerUid.trim(),
      playerName: playerName.trim(),
      screenshot
    });
    setPlayerUid('');
    setPlayerName('');
    setScreenshot('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#121620] border border-slate-800 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0D1119] px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#FF6B00] uppercase tracking-wider">
              {gameTitle}
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5 tabular-nums">
              {pkg.name} — Rs. {pkg.price}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order modal"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Order Quote Summary */}
          <div className="bg-[#1B130B] border border-[#FF6B00]/30 rounded-xl px-4 py-3 flex items-center justify-between text-xs sm:text-sm">
            <div className="text-slate-300">
              <span className="text-[#FFB800] font-semibold">Order Quote:</span> {gameTitle} ·{' '}
              {pkg.name}
            </div>
            <div className="font-display font-extrabold text-lg text-[#FF6B00] tabular-nums">
              Total: Rs. {pkg.price}
            </div>
          </div>

          {/* Step 1: Player UID & Name */}
          <div className="bg-[#0B0E15] border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#FFB800]">
              <span className="w-6 h-6 rounded-full bg-[#FF6B00] text-slate-950 text-xs font-extrabold flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                {isPubg
                  ? 'PUBG Character ID र Name हाल्नुहोस्'
                  : 'Free Fire UID र Name हाल्नुहोस्'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Player UID <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={64}
                  value={playerUid}
                  onChange={(e) => setPlayerUid(e.target.value)}
                  placeholder={isPubg ? 'PUBG Character UID' : 'Free Fire UID'}
                  className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  In-Game Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={64}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={isPubg ? 'PUBG Name' : 'Free Fire Name'}
                  className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 2: eSewa QR Payment Card */}
          <div className="bg-[#0B0E15] border border-[#60BB46]/40 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#60BB46] tabular-nums">
                <span className="w-6 h-6 rounded-full bg-[#60BB46] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>eSewa मा पेमेन्ट गर्नुहोस् (Rs. {pkg.price})</span>
              </div>
              <button
                type="button"
                onClick={onCopyEsewa}
                className="text-xs bg-[#60BB46]/15 hover:bg-[#60BB46]/25 text-[#60BB46] border border-[#60BB46]/40 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors tabular-nums"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy {config.esewaNumber}</span>
              </button>
            </div>

            {/* eSewa My QR Card */}
            <div className="bg-white text-slate-900 rounded-2xl overflow-hidden max-w-xs mx-auto shadow-xl border border-slate-200">
              <div className="bg-white px-4 pt-3 pb-0 border-b border-slate-200 flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-5">
                  <span className="text-[#60BB46] border-b-2 border-[#60BB46] pb-2.5">My QR</span>
                  <span className="text-slate-500 pb-2.5">Favorite QR</span>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#60BB46] text-white flex items-center justify-center mb-2">
                  <ChevronDown className="w-3 h-3" />
                </span>
              </div>

              <div className="p-4 sm:p-5 text-center">
                <div className="w-44 h-44 mx-auto bg-white p-1.5 flex items-center justify-center">
                  <svg
                    viewBox="-1 -1 31 31"
                    shapeRendering="crispEdges"
                    className="w-full h-full bg-white"
                    aria-label="eSewa Payment QR Code"
                  >
                    {ESEWA_QR_MATRIX.map((row, r) =>
                      row.split('').map((cell, c) =>
                        cell === '1' ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c}
                            y={r}
                            width="1.03"
                            height="1.03"
                            fill="#000000"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </div>

                <div className="flex items-center justify-center gap-1.5 mt-3 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#60BB46] text-white font-serif font-bold text-base flex items-center justify-center">
                    e
                  </span>
                  <span className="font-serif font-bold text-2xl text-slate-900 tracking-tight">
                    Sewa
                  </span>
                </div>

                <div className="font-bold text-slate-800 text-base">{config.esewaName}</div>
                <div className="font-extrabold text-slate-800 text-base tracking-wide mt-0.5 tabular-nums">
                  {config.esewaNumber}
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  Show this QR code to receive money
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3.5">
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="py-1.5 px-2 rounded-lg border border-[#60BB46] text-[#60BB46] text-xs font-semibold hover:bg-green-50 flex items-center justify-center gap-1 transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareQr}
                    className="py-1.5 px-2 rounded-lg border border-[#60BB46] text-[#60BB46] text-xs font-semibold flex items-center justify-center gap-1 hover:bg-green-50 transition-colors"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>SHARE QR</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Payment Screenshot Upload */}
          <div className="bg-[#0B0E15] border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-cyan-400">
              <span className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 text-xs font-extrabold flex items-center justify-center shrink-0">
                3
              </span>
              <span>
                पेमेन्ट गरेको Screenshot अपलोड गर्नुहोस् <span className="text-red-400">*</span>
              </span>
            </div>

            <label className="block border-2 border-dashed border-slate-700 hover:border-[#FF6B00] rounded-xl p-4 text-center cursor-pointer transition-colors bg-[#090B10]">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {!screenshot ? (
                <div className="space-y-1.5 py-2">
                  <UploadCloud className="w-8 h-8 text-[#FF6B00] mx-auto" />
                  <div className="text-sm font-semibold text-white">
                    Click to Upload Payment Screenshot
                  </div>
                  <div className="text-xs text-slate-400">
                    eSewa पेमेन्ट रसिदको फोटो छान्नुहोस् (JPG, PNG)
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <img
                    src={screenshot}
                    alt="Payment Receipt Preview"
                    className="max-h-48 mx-auto rounded-lg border border-slate-700"
                  />
                  <div className="text-xs text-emerald-400 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Screenshot Ready (Click to change)</span>
                  </div>
                </div>
              )}
            </label>
          </div>

          <div className="pt-1 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FFB800] hover:opacity-95 disabled:opacity-60 text-slate-950 font-display font-extrabold text-lg tracking-wide uppercase flex items-center justify-center gap-2 transition-opacity"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving Order...' : 'Confirm Order'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
