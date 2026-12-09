import { CheckCircle2, Clock, PackageOpen, Receipt, X, XCircle } from 'lucide-react';
import type { TopUpOrder } from '../types';

interface MyOrdersModalProps {
  isOpen: boolean;
  orders: TopUpOrder[];
  onClose: () => void;
  onViewReceipt: (screenshot: string) => void;
}

export function MyOrdersModal({
  isOpen,
  orders,
  onClose,
  onViewReceipt
}: MyOrdersModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#121620] border border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0D1119] border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#FF6B00]" />
            <span>My Top-Up Orders</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close my orders"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-3">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <PackageOpen className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm">तपाईंले अहिलेसम्म कुनै अर्डर गर्नुभएको छैन।</p>
            </div>
          ) : (
            orders.map((o) => {
              const StatusIcon =
                o.status === 'Completed'
                  ? CheckCircle2
                  : o.status === 'Rejected'
                    ? XCircle
                    : Clock;
              const statusTone =
                o.status === 'Completed'
                  ? 'text-emerald-400'
                  : o.status === 'Rejected'
                    ? 'text-red-400'
                    : 'text-[#FFB800]';

              return (
                <div
                  key={o.docId}
                  className="bg-[#0B0E15] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono">{o.orderId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FF6B00] font-semibold">{o.game}</span>
                      <span aria-hidden="true">·</span>
                      <span>{o.createdAtLabel}</span>
                    </div>
                    <div className="font-display font-bold text-lg text-white tabular-nums">
                      {o.packageName} — Rs. {o.price}
                    </div>
                    <div className="text-xs text-slate-300">
                      UID: <strong className="text-cyan-400 font-mono">{o.playerUid}</strong> · Name:{' '}
                      <strong>{o.playerName}</strong>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className={`inline-flex items-center gap-1.5 text-xs font-bold ${statusTone}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span>{o.status}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(o.screenshot)}
                      className="text-xs text-slate-400 hover:text-white underline"
                    >
                      View Receipt
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
