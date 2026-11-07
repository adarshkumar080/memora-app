import React, { useState } from 'react';
import {
  MemoraStore,
  PLAN_CONFIG,
  SubscriptionPlanInfo,
} from '@/lib/memora-store';
import {
  X,
  Check,
  Sparkles,
  CreditCard,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  Zap,
  Lock,
} from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlanChanged?: () => void;
  highlightPlan?: 'plus' | 'premium';
}

export function PricingModal({
  isOpen,
  onClose,
  onPlanChanged,
  highlightPlan = 'plus',
}: PricingModalProps) {
  const user = MemoraStore.getUser();
  const [selectedPlan, setSelectedPlan] = useState<'plus' | 'premium'>(highlightPlan);
  const [coupon, setCoupon] = useState(user.isStudentVerified ? 'STUDENT50' : '');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [razorpayKey, setRazorpayKey] = useState('rzp_test_memora_demo');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentPlan = user.plan;
  const isStudent = user.isStudentVerified || coupon.trim().toUpperCase() === 'STUDENT50';

  const calculateFinalPrice = (plan: 'plus' | 'premium') => {
    const base = PLAN_CONFIG[plan].priceINR;
    return isStudent ? Math.round(base * 0.5) : base;
  };

  const handleStartCheckout = (plan: 'plus' | 'premium') => {
    setSelectedPlan(plan);
    setIsCheckingOut(true);
    setSuccessMessage(null);
  };

  const handleSimulatePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      const order = MemoraStore.createRazorpayOrder(selectedPlan, coupon);
      const fakePaymentId = `pay_rzp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      const result = MemoraStore.confirmRazorpayPayment({
        orderId: order.orderId,
        paymentId: fakePaymentId,
        plan: selectedPlan,
        amountINR: order.amountINR,
        couponCode: isStudent ? 'STUDENT50' : undefined,
      });

      setIsProcessing(false);
      if (result.success) {
        setSuccessMessage(result.message);
        onPlanChanged?.();
        setTimeout(() => {
          setIsCheckingOut(false);
          setSuccessMessage(null);
          onClose();
        }, 1800);
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isCheckingOut ? (
          <div>
            {/* Header */}
            <div className="text-center max-w-xl mx-auto mb-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f] bg-[#e07a5f]/10 px-3 py-1 rounded-full">
                Memora Cloud Plans
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-2 text-[#2b2118]">
                Craft Memories Without Limits
              </h2>
              <p className="text-xs text-[#8c7b6f] mt-1.5 leading-relaxed">
                Choose the perfect plan for you and your friends. Plans last 30 days and all your existing pages are always kept safe.
              </p>

              {/* Student Discount Banner */}
              <div className="mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between gap-3 text-amber-900">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>Student Offer:</strong> Get 50% flat discount on all plans with code <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">STUDENT50</code>
                  </span>
                </div>
                {!isStudent && (
                  <button
                    onClick={() => setCoupon('STUDENT50')}
                    className="text-[11px] font-bold text-amber-800 underline hover:text-amber-950 shrink-0"
                  >
                    Apply Code
                  </button>
                )}
                {isStudent && (
                  <span className="text-[11px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                    50% Active
                  </span>
                )}
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* FREE TIER */}
              <div className={`rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${currentPlan === 'free' ? 'border-[#2b2118] shadow-md' : 'border-[#e8dfd1]'}`}>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8c7b6f]">Free</span>
                    {currentPlan === 'free' && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-[#2b2118]">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <div className="mb-4">
                    <span className="font-serif text-3xl font-bold text-[#2b2118]">₹0</span>
                    <span className="text-xs text-[#8c7b6f]"> / forever</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#5a483c]">
                    {PLAN_CONFIG.free.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e8dfd1]">
                  <button
                    disabled
                    className="w-full py-2.5 rounded-2xl bg-stone-100 text-stone-400 text-xs font-semibold cursor-not-allowed"
                  >
                    Default Plan
                  </button>
                </div>
              </div>

              {/* PLUS TIER */}
              <div className={`relative rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${selectedPlan === 'plus' ? 'border-[#e07a5f] shadow-xl ring-2 ring-[#e07a5f]/20' : 'border-[#e8dfd1]'}`}>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#e07a5f] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                  Most Popular
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#e07a5f]">Memora Plus</span>
                    {currentPlan === 'plus' && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif text-3xl font-bold text-[#2b2118]">
                        ₹{calculateFinalPrice('plus')}
                      </span>
                      {isStudent && (
                        <span className="text-xs text-stone-400 line-through">₹199</span>
                      )}
                      <span className="text-xs text-[#8c7b6f]"> / 30 days</span>
                    </div>
                    <p className="text-[10px] text-[#8c7b6f] mt-0.5">10 pages/album &bull; 14 stickers</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#5a483c]">
                    {PLAN_CONFIG.plus.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#e07a5f] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e8dfd1]">
                  <button
                    onClick={() => handleStartCheckout('plus')}
                    className="w-full py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-4 h-4" />
                    <span>{currentPlan === 'plus' ? 'Renew Plus' : 'Upgrade to Plus'}</span>
                  </button>
                </div>
              </div>

              {/* PREMIUM TIER */}
              <div className={`relative rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${selectedPlan === 'premium' ? 'border-[#2a9d8f] shadow-xl ring-2 ring-[#2a9d8f]/20' : 'border-[#e8dfd1]'}`}>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2a9d8f] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                  Unlimited Pro
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2a9d8f]">Memora Premium</span>
                    {currentPlan === 'premium' && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif text-3xl font-bold text-[#2b2118]">
                        ₹{calculateFinalPrice('premium')}
                      </span>
                      {isStudent && (
                        <span className="text-xs text-stone-400 line-through">₹499</span>
                      )}
                      <span className="text-xs text-[#8c7b6f]"> / 30 days</span>
                    </div>
                    <p className="text-[10px] text-[#8c7b6f] mt-0.5">20 pages/album &bull; all stickers &bull; AI</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#5a483c]">
                    {PLAN_CONFIG.premium.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#2a9d8f] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e8dfd1]">
                  <button
                    onClick={() => handleStartCheckout('premium')}
                    className="w-full py-3 rounded-2xl bg-[#2a9d8f] hover:bg-[#238276] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{currentPlan === 'premium' ? 'Renew Premium' : 'Upgrade to Premium'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* CHECKOUT / RAZORPAY INTEGRATION STEP */
          <div className="max-w-md mx-auto py-2 space-y-6 animate-fade-in">
            <div>
              <button
                onClick={() => setIsCheckingOut(false)}
                className="text-xs text-[#8c7b6f] hover:text-[#2b2118] mb-2 flex items-center gap-1"
              >
                &larr; Back to Plans
              </button>
              <h3 className="font-serif text-2xl font-bold text-[#2b2118]">
                Complete Your Subscription
              </h3>
              <p className="text-xs text-[#8c7b6f] mt-0.5">
                Secured by Razorpay. Test mode enabled for sandbox payments.
              </p>
            </div>

            {/* Order Summary Box */}
            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-4 space-y-2.5 shadow-sm text-xs">
              <div className="flex justify-between items-center text-[#5a483c]">
                <span>Plan:</span>
                <span className="font-bold text-[#2b2118]">
                  {PLAN_CONFIG[selectedPlan].name} (30 Days)
                </span>
              </div>
              <div className="flex justify-between items-center text-[#5a483c]">
                <span>Base Price:</span>
                <span>₹{PLAN_CONFIG[selectedPlan].priceINR}</span>
              </div>
              {isStudent && (
                <div className="flex justify-between items-center text-emerald-700 font-semibold">
                  <span>Student Discount (50%):</span>
                  <span>-₹{Math.round(PLAN_CONFIG[selectedPlan].priceINR * 0.5)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#e8dfd1] flex justify-between items-center text-sm font-bold text-[#2b2118]">
                <span>Total Amount:</span>
                <span className="text-[#e07a5f]">₹{calculateFinalPrice(selectedPlan)}</span>
              </div>
            </div>

            {/* Razorpay Key / Credentials Info */}
            <div className="p-3.5 rounded-2xl bg-[#ebdccc]/50 border border-[#e8dfd1] text-[11px] text-[#6e5d50] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#2b2118]">
                <ShieldCheck className="w-4 h-4 text-[#2a9d8f]" />
                <span>Razorpay Gateway Integration</span>
              </div>
              <p>
                Test Key ID:{' '}
                <input
                  type="text"
                  value={razorpayKey}
                  onChange={(e) => setRazorpayKey(e.target.value)}
                  className="mt-1 w-full font-mono text-[10px] px-2 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[#2b2118]"
                />
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#5a483c]">Choose Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'upi', label: 'UPI / GPay' },
                  { id: 'card', label: 'Debit / Card' },
                  { id: 'netbanking', label: 'Net Banking' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      paymentMethod === m.id
                        ? 'border-[#2b2118] bg-[#2b2118] text-white shadow-sm'
                        : 'border-[#e8dfd1] bg-white text-[#5a483c] hover:bg-stone-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pay Button */}
            <div>
              <button
                disabled={isProcessing}
                onClick={handleSimulatePayment}
                className="w-full py-3.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isProcessing ? (
                  <span>Contacting Razorpay Gateway...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay ₹{calculateFinalPrice(selectedPlan)} via Razorpay</span>
                  </>
                )}
              </button>

              {successMessage && (
                <div className="mt-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-fade-in">
                  {successMessage}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
