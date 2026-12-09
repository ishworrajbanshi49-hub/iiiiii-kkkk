import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Image as ImageIcon,
  ListChecks,
  Sliders,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle
} from 'lucide-react';
import { DEFAULT_CONFIG, OWNER_EMAIL } from '../constants';
import type { OrderStatus, StoreConfig, TopUpOrder, UserActivity } from '../types';

interface OwnerPanelModalProps {
  isOpen: boolean;
  orders: TopUpOrder[];
  users: UserActivity[];
  config: StoreConfig;
  isSavingConfig: boolean;
  onClose: () => void;
  onUpdateOrderStatus: (docId: string, orderId: string, status: OrderStatus) => Promise<void>;
  onResetOrders: () => Promise<void>;
  onSaveConfig: (nextConfig: StoreConfig) => Promise<void>;
  onResetConfig: () => Promise<void>;
  onViewReceipt: (screenshot: string) => void;
}

export function OwnerPanelModal({
  isOpen,
  orders,
  users,
  config,
  isSavingConfig,
  onClose,
  onUpdateOrderStatus,
  onResetOrders,
  onSaveConfig,
  onResetConfig,
  onViewReceipt
}: OwnerPanelModalProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'users' | 'config'>('orders');
  const [draftConfig, setDraftConfig] = useState<StoreConfig>(config);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraftConfig(config);
  }, [config]);

  if (!isOpen) return null;

  const totalOrders = orders.length;
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Rejected')
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  const handleSaveConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveConfig(draftConfig);
  };

  const handleConfirmResetOrders = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    await onResetOrders();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#0D1119] border border-amber-500/30 rounded-2xl max-w-6xl w-full overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-[#121620] px-5 sm:px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 text-[#FFB800] flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                Owner Control Panel
              </h3>
              <p className="text-xs text-slate-400">
                Owner: <span className="text-[#FFB800]">{OWNER_EMAIL}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`text-xs px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-[#FF6B00] text-slate-950 font-bold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Orders</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`text-xs px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap tabular-nums ${
                activeTab === 'users'
                  ? 'bg-[#FF6B00] text-slate-950 font-bold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Users / Logins ({users.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('config')}
              className={`text-xs px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'config'
                  ? 'bg-[#FF6B00] text-slate-950 font-bold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Configuration</span>
            </button>

            <button
              type="button"
              onClick={handleConfirmResetOrders}
              className={`text-xs px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                confirmReset
                  ? 'bg-red-600 text-white'
                  : 'bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmReset ? 'Click Again to Delete All' : 'Reset Orders'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Panel Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* 5-KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <div className="bg-[#121620] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Total Orders</div>
                  <div className="font-display font-extrabold text-3xl text-white mt-1 tabular-nums">
                    {totalOrders}
                  </div>
                </div>
                <div className="bg-[#19140B] border border-amber-500/30 rounded-xl p-4">
                  <div className="text-xs text-amber-300">Pending Orders</div>
                  <div className="font-display font-extrabold text-3xl text-[#FFB800] mt-1 tabular-nums">
                    {pendingCount}
                  </div>
                </div>
                <div className="bg-[#0D1A12] border border-emerald-500/30 rounded-xl p-4">
                  <div className="text-xs text-emerald-300">Completed Orders</div>
                  <div className="font-display font-extrabold text-3xl text-emerald-400 mt-1 tabular-nums">
                    {completedCount}
                  </div>
                </div>
                <div className="bg-[#0B171D] border border-cyan-500/30 rounded-xl p-4">
                  <div className="text-xs text-cyan-300">Total Sales (Rs.)</div>
                  <div className="font-display font-extrabold text-3xl text-cyan-400 mt-1 tabular-nums">
                    Rs. {totalRevenue}
                  </div>
                </div>
                <div className="bg-[#14111E] border border-violet-500/30 rounded-xl p-4 col-span-2 lg:col-span-1">
                  <div className="text-xs text-violet-300">Registered Users</div>
                  <div className="font-display font-extrabold text-3xl text-violet-300 mt-1 tabular-nums">
                    {users.length}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-lg text-white">
                    Customer Orders List
                  </h4>
                  <span className="text-xs text-emerald-400">Live Firestore Sync</span>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-[#121620] border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
                    अहिलेसम्म कुनै अर्डर आएको छैन। ग्राहकले अर्डर गरेपछि यहाँ देखिनेछ।
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((o) => {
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
                          className="bg-[#121620] border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span className="font-mono text-slate-200">{o.orderId}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`inline-flex items-center gap-1 font-bold ${statusTone}`}>
                                <StatusIcon className="w-3.5 h-3.5" />
                                <span>{o.status}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{o.createdAtLabel}</span>
                            </div>

                            <div className="font-display font-bold text-xl text-white tabular-nums">
                              [{o.game}] {o.packageName} —{' '}
                              <span className="text-[#FF6B00]">Rs. {o.price}</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300 pt-1">
                              <div>
                                <span className="text-slate-500">Player UID:</span>{' '}
                                <strong className="text-cyan-400 font-mono select-all">
                                  {o.playerUid}
                                </strong>
                              </div>
                              <div>
                                <span className="text-slate-500">In-Game Name:</span>{' '}
                                <strong className="text-white">{o.playerName}</strong>
                              </div>
                              <div className="truncate">
                                <span className="text-slate-500">Customer Email:</span>{' '}
                                <span className="text-slate-200">{o.customerEmail}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onViewReceipt(o.screenshot)}
                              className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>View Screenshot</span>
                            </button>

                            {o.status !== 'Completed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateOrderStatus(o.docId, o.orderId, 'Completed')
                                }
                                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve / Complete</span>
                              </button>
                            )}

                            {o.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateOrderStatus(o.docId, o.orderId, 'Rejected')
                                }
                                className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-red-300 text-xs font-semibold transition-colors"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h4 className="font-display font-bold text-xl text-white">
                  Registered Users & Login Activity
                </h4>
                <p className="text-xs text-slate-400">
                  कुन-कुन Gmail / Email ID बाट Sign Up र Login भयो भन्ने लाइभ विवरण
                </p>
              </div>

              {users.length === 0 ? (
                <div className="bg-[#121620] border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
                  अहिलेसम्म कसैले Sign Up वा Login गरेको छैन।
                </div>
              ) : (
                <div className="space-y-3">
                  {users.map((u) => (
                    <div
                      key={u.uid}
                      className="bg-[#121620] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 text-[#FFB800] flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white text-sm">{u.name}</span>
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                u.lastAction === 'Sign Up'
                                  ? 'text-cyan-300'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {u.lastAction === 'Sign Up' ? 'New Sign Up' : 'Login'}
                            </span>
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                            <span className="text-xs text-slate-400">{u.provider}</span>
                          </div>
                          <div className="text-xs text-cyan-400 font-mono select-all">
                            {u.email}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-slate-400 sm:text-right">
                        <div>Last Active</div>
                        <div className="text-slate-200 font-medium tabular-nums">
                          {u.lastLoginAt}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'config' && (
            <div className="bg-[#121620] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="font-display font-bold text-xl text-white">
                    Store & Payment Configuration
                  </h4>
                  <p className="text-xs text-slate-400">
                    यहाँ परिवर्तन गर्दा सिधै Firebase मा सेभ हुन्छ र सबै ग्राहकलाई देखिन्छ।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftConfig(DEFAULT_CONFIG);
                    void onResetConfig();
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  Restore Defaults
                </button>
              </div>

              <form onSubmit={handleSaveConfigSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Website Name</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={draftConfig.siteName}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, siteName: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Address</label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={draftConfig.address}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, address: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">eSewa Account Name</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={draftConfig.esewaName}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, esewaName: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">eSewa Number</label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={draftConfig.esewaNumber}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, esewaNumber: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    WhatsApp / Contact Number
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={draftConfig.whatsapp}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, whatsapp: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email ID</label>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={draftConfig.email}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">
                    Store Quote / Hero Tagline
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={400}
                    value={draftConfig.quote}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, quote: e.target.value }))
                    }
                    className="w-full bg-[#090B10] border border-slate-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={isSavingConfig}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FFB800] disabled:opacity-60 text-slate-950 font-bold text-sm transition-opacity"
                  >
                    {isSavingConfig ? 'Saving...' : 'Save Configuration'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
