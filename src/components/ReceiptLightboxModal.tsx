import { X } from 'lucide-react';

interface ReceiptLightboxModalProps {
  imageSrc: string | null;
  onClose: () => void;
}

export function ReceiptLightboxModal({ imageSrc, onClose }: ReceiptLightboxModalProps) {
  if (!imageSrc) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="max-w-lg w-full bg-[#121620] border border-slate-700 rounded-2xl p-3 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-2">
          <span className="text-sm font-bold text-white">
            Customer eSewa Payment Screenshot
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt preview"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <img
          src={imageSrc}
          alt="Full eSewa Payment Receipt"
          className="w-full max-h-[75vh] object-contain rounded-xl bg-black"
        />
      </div>
    </div>
  );
}
