import React, { useEffect, useState } from "react";
import { X, Ticket } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PromoCode = {
  code: string;
  plan_id: "plus" | "premium";
  free_days: number | null;
  max_redemptions: number | null;
  expires_at: string | null;
  active: boolean;
};

export function AdminModal({ isOpen, onClose }: AdminModalProps) {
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
              Subscription Code Management
            </h2>
            <p className="text-xs text-[#8c7b6f] mt-0.5">
              Manage subscription codes through your authenticated administrator account.
            </p>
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
        </div>
      </div>
    </div>
  );
}
