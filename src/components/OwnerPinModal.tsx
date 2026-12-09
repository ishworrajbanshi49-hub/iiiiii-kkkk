import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { OWNER_EMAIL, OWNER_PIN } from '../constants';

interface OwnerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPinVerifiedAndRequestOwnerSignIn: () => Promise<void>;
  onError: (msg: string) => void;
}

export function OwnerPinModal({
  isOpen,
  onClose,
  onPinVerifiedAndRequestOwnerSignIn,
  onError
}: OwnerPinModalProps) {
  const [pin, setPin] = useState('');
  const [pinUnlocked, setPinUnlocked] = useState(false);

  if (!isOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === OWNER_PIN) {
      setPinUnlocked(true);
      setPin('');
      await onPinVerifiedAndRequestOwnerSignIn();
    } else {
      onError('गलत Owner PIN! कृपया सही PIN हाल्नुहोस्।');
    }
  };

  const handleClose = () => {
    setPin('');
    setPinUnlocked(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-[#121620] border border-amber-500/40 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-[#FFB800] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <div>
          <h3 className="font-display font-extrabold text-2xl text-white">
            Owner Control Panel
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {pinUnlocked
              ? `PIN प्रमाणित भयो! लाइभ Firebase डाटा खोल्न ${OWNER_EMAIL} बाट Gmail Login पूरा गर्नुहोस्।`
              : 'यो प्यानल वेबसाइटको Owner को लागि मात्र हो। भित्र जान Owner PIN हाल्नुहोस्।'}
          </p>
        </div>

        {!pinUnlocked ? (
          <form onSubmit={handleVerify} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              required
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter Owner PIN"
              className="w-full text-center tracking-widest text-lg font-bold bg-[#090B10] border border-slate-700 focus:border-[#FFB800] rounded-xl px-4 py-2.5 text-white outline-none"
            />
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FFB800] text-slate-950 font-bold text-sm transition-opacity"
              >
                Unlock Panel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="w-1/3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onPinVerifiedAndRequestOwnerSignIn}
              className="w-2/3 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-sm transition-colors"
            >
              Sign in with Owner Gmail
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
