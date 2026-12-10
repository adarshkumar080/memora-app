import React, { useEffect, useState } from "react";
import { MemoraStore, StudentVerification } from "@/lib/memora-store";
import {
  X,
  TrendingUp,
  GraduationCap,
  Users,
  Check,
  XCircle,
  Eye,
  DollarSign,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

type PromoCode = {
  code: string;
  plan_id: "plus" | "premium";
  free_days: number | null;
  max_redemptions: number | null;
  expires_at: string | null;
  active: boolean;
};

export function AdminModal({ isOpen, onClose, onDataChanged }: AdminModalProps) {
  const [stats, setStats] = useState(MemoraStore.getAdminRevenueStats());
  const [students, setStudents] = useState<StudentVerification[]>(
    MemoraStore.getStudentVerifications(),
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [promoValue, setPromoValue] = useState("");
  const [promoPlan, setPromoPlan] = useState<"plus" | "premium">("premium");
  const [promoDays, setPromoDays] = useState("90");
  const [promoLimit, setPromoLimit] = useState("15");
  const [promoExpiry, setPromoExpiry] = useState("");
  const [promoError, setPromoError] = useState("");
  const [isSavingPromo, setIsSavingPromo] = useState(false);
  const [updatingPromoCode, setUpdatingPromoCode] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loadPromoCodes = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!data.session?.access_token) {
          throw new Error("Sign in with the administrator account to manage codes.");
        }
        const response = await fetch("/api/admin/promo-codes", {
          headers: { authorization: `Bearer ${data.session.access_token}` },
        });
        const result = (await response.json()) as { error?: string; codes?: PromoCode[] };
        if (!response.ok) throw new Error(result.error || "Unable to load subscription codes.");
        if (active) {
          setPromoCodes(result.codes ?? []);
          setPromoError("");
        }
      } catch (loadError) {
        if (active) {
          setPromoError(
            loadError instanceof Error ? loadError.message : "Unable to load subscription codes.",
          );
        }
      }
    };
    void loadPromoCodes();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleReview = (id: string, status: "approved" | "rejected") => {
    MemoraStore.reviewStudentVerification(id, status);
    setStats(MemoraStore.getAdminRevenueStats());
    setStudents(MemoraStore.getStudentVerifications());
    onDataChanged?.();
  };

  const handleCreatePromoCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setPromoError("");
    setIsSavingPromo(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!data.session?.access_token) {
        throw new Error("Sign in with the administrator account to create a code.");
      }
      const expiry = promoExpiry ? new Date(`${promoExpiry}T23:59:59`).toISOString() : null;
      const response = await fetch("/api/admin/promo-codes", {
        method: "POST",
        headers: {
          authorization: `Bearer ${data.session.access_token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          code: promoValue,
          plan: promoPlan,
          freeDays: Number(promoDays),
          maxRedemptions: Number(promoLimit),
          expiresAt: expiry,
        }),
      });
      const result = (await response.json()) as { error?: string; code?: string };
      if (!response.ok) throw new Error(result.error || "Unable to create subscription code.");
      setPromoValue("");
      const refreshResponse = await fetch("/api/admin/promo-codes", {
        headers: { authorization: `Bearer ${data.session.access_token}` },
      });
      const refreshed = (await refreshResponse.json()) as { error?: string; codes?: PromoCode[] };
      if (!refreshResponse.ok)
        throw new Error(refreshed.error || "Code was created but the list could not refresh.");
      setPromoCodes(refreshed.codes ?? []);
    } catch (createError) {
      setPromoError(
        createError instanceof Error ? createError.message : "Unable to create subscription code.",
      );
    } finally {
      setIsSavingPromo(false);
    }
  };

  const handleTogglePromoCode = async (promo: PromoCode) => {
    setPromoError("");
    setUpdatingPromoCode(promo.code);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!data.session?.access_token) {
        throw new Error("Sign in with the administrator account to update codes.");
      }
      const response = await fetch("/api/admin/promo-codes", {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${data.session.access_token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: promo.code, active: !promo.active }),
      });
      const result = (await response.json()) as { error?: string; active?: boolean };
      if (!response.ok || typeof result.active !== "boolean") {
        throw new Error(result.error || "Unable to update subscription code.");
      }
      const active = result.active;
      setPromoCodes((current) =>
        current.map((item) => (item.code === promo.code ? { ...item, active } : item)),
      );
    } catch (updateError) {
      setPromoError(
        updateError instanceof Error ? updateError.message : "Unable to update subscription code.",
      );
    } finally {
      setUpdatingPromoCode(null);
    }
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

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                Admin Console
              </span>
            </div>
            <h2 className="font-serif text-3xl font-bold mt-2 text-[#2b2118]">
              Revenue &amp; Student Approvals
            </h2>
            <p className="text-xs text-[#8c7b6f] mt-0.5">
              Local demo metrics and student requests. Promo-code creation is managed securely
              through your account.
            </p>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Total Revenue (INR)</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#2b2118]">
                ₹{stats.totalRevenueINR}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                From {stats.totalOrders} captured orders
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Pending Verifications</span>
                <GraduationCap className="w-4 h-4 text-amber-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-amber-700">
                {stats.pendingStudents}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                {stats.approvedStudents} approved students
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Active Subscriptions</span>
                <Users className="w-4 h-4 text-[#e07a5f]" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#2b2118]">
                {stats.planCounts.plus + stats.planCounts.premium}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                Plus: {stats.planCounts.plus} &bull; Premium: {stats.planCounts.premium}
              </p>
            </div>
          </div>

          <section className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#2b2118] flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#e07a5f]" />
                Free subscription codes
              </h3>
              <p className="text-xs text-[#8c7b6f] mt-1">
                Codes can grant lifetime access and stay active until an administrator deactivates
                them. Deactivating a lifetime code also removes its Premium access from redeemers.
              </p>
            </div>

            <form
              onSubmit={(event) => void handleCreatePromoCode(event)}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <label className="text-xs font-semibold text-[#5a483c]">
                Code
                <input
                  required
                  value={promoValue}
                  onChange={(event) => setPromoValue(event.target.value.toUpperCase())}
                  minLength={4}
                  maxLength={32}
                  pattern="[A-Za-z0-9][A-Za-z0-9_<-]{3,31}"
                  placeholder="MEMORAFREE"
                  className="mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs font-mono"
                />
              </label>
              <label className="text-xs font-semibold text-[#5a483c]">
                Subscription plan
                <select
                  value={promoPlan}
                  onChange={(event) => setPromoPlan(event.target.value as "plus" | "premium")}
                  className="mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
                >
                  <option value="plus">Memora Plus</option>
                  <option value="premium">Memora Premium</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-[#5a483c]">
                Free days (1–365)
                <input
                  type="number"
                  required
                  min={1}
                  max={365}
                  value={promoDays}
                  onChange={(event) => setPromoDays(event.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#5a483c]">
                Maximum redemptions
                <input
                  type="number"
                  required
                  min={1}
                  max={10000}
                  value={promoLimit}
                  onChange={(event) => setPromoLimit(event.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#5a483c] sm:col-span-2">
                Expiry date (optional)
                <input
                  type="date"
                  value={promoExpiry}
                  onChange={(event) => setPromoExpiry(event.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
                />
              </label>
              <button
                type="submit"
                disabled={isSavingPromo}
                className="sm:col-span-2 w-full py-2.5 rounded-xl bg-[#2b2118] text-white text-xs font-bold disabled:opacity-60"
              >
                {isSavingPromo ? "Creating code…" : "Create subscription code"}
              </button>
            </form>

            {promoError && <p className="text-xs text-red-700">{promoError}</p>}
            {promoCodes.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#2b2118]">Existing codes</h4>
                {promoCodes.map((promo) => (
                  <div
                    key={promo.code}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f2] p-3 text-xs"
                  >
                    <span className="font-mono font-bold">{promo.code}</span>
                    <span>
                      {promo.plan_id.toUpperCase()} &bull;{" "}
                      {promo.free_days === null ? "Lifetime" : `${promo.free_days} days`} &bull;{" "}
                      {promo.max_redemptions === null
                        ? "Unlimited redemptions"
                        : `max ${promo.max_redemptions}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={promo.active ? "text-emerald-700" : "text-red-700"}>
                        {promo.active ? "Active" : "Inactive"}
                        {promo.expires_at
                          ? ` until ${new Date(promo.expires_at).toLocaleDateString()}`
                          : ""}
                      </span>
                      <button
                        type="button"
                        disabled={updatingPromoCode === promo.code}
                        onClick={() => void handleTogglePromoCode(promo)}
                        className="px-2.5 py-1 rounded-lg border border-[#e8dfd1] bg-white font-semibold text-[#5a483c] disabled:opacity-50"
                      >
                        {updatingPromoCode === promo.code
                          ? "Saving…"
                          : promo.active
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Student Verifications Queue */}
          <div>
            <h3 className="font-serif font-bold text-lg text-[#2b2118] mb-3 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#e07a5f]" />
              <span>Student ID Card Verification Queue</span>
            </h3>

            {students.length === 0 ? (
              <p className="text-xs text-[#8c7b6f] italic p-4 bg-white rounded-2xl border border-[#e8dfd1]">
                No student verification requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {students.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-2xl bg-white border border-[#e8dfd1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2b2118]">{st.userName}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            st.status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : st.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {st.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[#6e5d50]">
                        <strong>College:</strong> {st.collegeName} &bull; {st.userEmail}
                      </p>
                      <p className="text-[10px] text-[#8c7b6f]">
                        Requested: {new Date(st.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {st.studentIdCardUrl && (
                        <button
                          onClick={() => setPreviewImage(st.studentIdCardUrl)}
                          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#2b2118] text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View ID</span>
                        </button>
                      )}

                      {st.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleReview(st.id, "approved")}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition-all shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve (demo)</span>
                          </button>
                          <button
                            onClick={() => handleReview(st.id, "rejected")}
                            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Image Preview Modal */}
        {previewImage && (
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="max-w-xl bg-white p-2 rounded-2xl shadow-2xl relative">
              <img
                src={previewImage}
                alt="Student ID Card"
                className="w-full h-auto rounded-xl object-contain max-h-[80vh]"
              />
              <p className="text-center text-[11px] text-stone-500 mt-2">Click anywhere to close</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
