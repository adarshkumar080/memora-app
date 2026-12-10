import React from 'react';
import { MemoraStore, PLAN_CONFIG } from '@/lib/memora-store';
import { X, CreditCard, Shield, Clock, Calendar, Check, ArrowUpRight, Receipt } from 'lucide-react';
import { ReferralPanel } from '@/components/dashboard/ReferralPanel';

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPricing: () => void;
}

export function BillingModal({ isOpen, onClose, onOpenPricing }: BillingModalProps) {
  const user = MemoraStore.getUser();
  const planInfo = PLAN_CONFIG[user.plan];
  const albums = MemoraStore.getAlbums();
  const myAlbums = albums.filter((a) => a.ownerId === user.id);
  const payments = MemoraStore.getPaymentRecords();

  if (!isOpen) return null;

  const calculateDaysRemaining = () => {
    if (!user.planExpiresAt) return null;
    const diff = new Date(user.planExpiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const daysRemaining = calculateDaysRemaining();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">
              Account &amp; Billing
            </span>
            <h2 className="font-serif text-2xl font-bold mt-1 text-[#2b2118]">
              Subscription &amp; Usage
            </h2>
            <p className="text-xs text-[#8c7b6f] mt-0.5">
              Manage your plan, limits, and view past Razorpay payment invoices.
            </p>
          </div>

          {/* Current Plan Overview Card */}
          <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]">Active Plan</span>
                <h3 className="font-serif text-xl font-bold text-[#2b2118] flex items-center gap-2">
                  <span>{planInfo.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    user.plan === 'premium'
                      ? 'bg-purple-100 text-purple-800'
                      : user.plan === 'plus'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-100 text-stone-800'
                  }`}>
                    {user.plan.toUpperCase()}
                  </span>
                </h3>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenPricing();
                }}
                className="px-4 py-2 rounded-xl bg-[#2b2118] text-white text-xs font-bold hover:bg-black transition-all flex items-center gap-1 shadow-sm"
              >
                <span>Change Plan</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Validity Countdown */}
            {user.plan !== 'free' && daysRemaining !== null && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center gap-2 text-amber-900">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>{daysRemaining} days remaining</strong> on this billing cycle.
                  When it runs out, your existing scrapbooks and pages are permanently kept safe!
                </span>
              </div>
            )}

            {/* Usage Bars */}
            <div className="space-y-3 pt-2 border-t border-[#e8dfd1]">
              <div>
                <div className="flex justify-between text-xs text-[#5a483c] mb-1">
                  <span>Scrapbook Albums</span>
                  <span className="font-bold">
                    {myAlbums.length} / {planInfo.albumLimit === 9999 ? 'Unlimited' : planInfo.albumLimit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full bg-[#e07a5f] rounded-full transition-all"
                    style={{
                      width: `${planInfo.albumLimit === 9999 ? Math.min(100, myAlbums.length * 10) : (myAlbums.length / planInfo.albumLimit) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#5a483c] mb-1">
                  <span>Max Pages Per Album</span>
                  <span className="font-bold">{planInfo.pagesPerAlbum} Pages</span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full bg-[#2a9d8f] rounded-full transition-all"
                    style={{ width: `${(planInfo.pagesPerAlbum / 20) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <ReferralPanel />

          {/* Payment Receipts */}
          <div>
            <h4 className="font-serif font-bold text-sm text-[#2b2118] mb-2 flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-[#e07a5f]" />
              <span>Razorpay Payment History</span>
            </h4>
            {payments.length === 0 ? (
              <p className="text-xs text-[#8c7b6f] italic">No payment records yet.</p>
            ) : (
              <div className="space-y-2">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl bg-white border border-[#e8dfd1] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#2b2118] flex items-center gap-1.5">
                        <span>{p.plan.toUpperCase()} Plan</span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#8c7b6f] font-mono mt-0.5">
                        ID: {p.paymentId} &bull; {new Date(p.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-sm text-[#2b2118]">₹{p.amountINR}</span>
                      {p.couponCode && (
                        <p className="text-[10px] text-[#e07a5f] font-mono">{p.couponCode}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
