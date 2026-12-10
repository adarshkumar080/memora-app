import React, { useEffect, useState } from "react";
import { Copy, Gift, MessageCircle, Share2, Users } from "lucide-react";
import { MemoraStore } from "@/lib/memora-store";
import { supabase } from "@/integrations/supabase/client";

type ReferralReward = {
  id: string;
  coupon_code: string;
  discount_percent: number;
  expires_at: string;
  redeemed_at: string | null;
  created_at: string;
};

type ReferralSummary = {
  code: string;
  referralCount: number;
  milestoneClaimed: boolean;
  rewards: ReferralReward[];
  plan: "free" | "plus" | "premium";
  planExpiresAt: string | null;
};

type ContactDetails = { name?: string[]; tel?: string[] };
type ContactPicker = {
  select: (properties: string[], options: { multiple: boolean }) => Promise<ContactDetails[]>;
};

export function ReferralPanel() {
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [contactPickerAvailable, setContactPickerAvailable] = useState(false);

  useEffect(() => {
    setContactPickerAvailable(
      typeof navigator !== "undefined" &&
        window.isSecureContext &&
        Boolean((navigator as Navigator & { contacts?: ContactPicker }).contacts),
    );

    let active = true;
    const loadReferralSummary = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!data.session?.access_token) {
          throw new Error("Sign in with a verified email account to view referral rewards.");
        }
        const response = await fetch("/api/referrals/me", {
          headers: { authorization: `Bearer ${data.session.access_token}` },
        });
        const result = (await response.json()) as ReferralSummary & { error?: string };
        if (!response.ok) throw new Error(result.error || "Unable to load referral details.");
        if (active) {
          setSummary(result);
          const currentUser = MemoraStore.getUser();
          const { planExpiresAt: _previousExpiry, ...profile } = currentUser;
          MemoraStore.setUser({
            ...profile,
            plan: result.plan,
            ...(result.planExpiresAt ? { planExpiresAt: result.planExpiresAt } : {}),
          });
        }
      } catch (loadError) {
        if (active)
          setError(loadError instanceof Error ? loadError.message : "Unable to load referrals.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadReferralSummary();
    return () => {
      active = false;
    };
  }, []);

  const inviteUrl = summary
    ? `${window.location.origin}/dashboard?ref=${encodeURIComponent(summary.code)}`
    : "";
  const inviteText = "Join me on MEMORA to make private scrapbooks together!";

  const copyText = async (value: string, success: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setPromoError("");
      setPromoSuccess(success);
    } catch (copyError) {
      setError(copyError instanceof Error ? copyError.message : "Could not copy to clipboard.");
    }
  };

  const handleShare = async () => {
    if (!summary) return;
    const shareData = { title: "Join me on MEMORA", text: inviteText, url: inviteUrl };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyText(`${inviteText}\n${inviteUrl}`, "Invite link copied.");
      }
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name === "AbortError") return;
      setError(shareError instanceof Error ? shareError.message : "Unable to share the invite.");
    }
  };

  const handlePickContact = async () => {
    if (!summary) return;
    const contactPicker = (navigator as Navigator & { contacts?: ContactPicker }).contacts;
    if (!contactPicker) {
      setError(
        "Contact selection is not supported in this browser. Use Share Invite to choose an app.",
      );
      return;
    }
    try {
      const contacts = await contactPicker.select(["name", "tel"], { multiple: false });
      const phone = contacts[0]?.tel?.[0]?.replace(/[^\d]/g, "");
      if (!phone) {
        setError("The selected contact does not have a phone number.");
        return;
      }
      window.location.assign(
        `https://wa.me/${phone}?text=${encodeURIComponent(`${inviteText}\n${inviteUrl}`)}`,
      );
    } catch (contactError) {
      if (contactError instanceof Error && contactError.name === "AbortError") return;
      setError(
        contactError instanceof Error ? contactError.message : "Could not open your contacts.",
      );
    }
  };

  const redeemPromoCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setPromoError("");
    setPromoSuccess("");
    setIsRedeeming(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = data.session?.access_token;
      if (!accessToken) throw new Error("Sign in with a verified email account to redeem a code.");
      const response = await fetch("/api/promo/redeem", {
        method: "POST",
        headers: {
          authorization: `Bearer ${accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: promoCode }),
      });
      const result = (await response.json()) as {
        error?: string;
        plan?: "plus" | "premium";
        expiresAt?: string | null;
      };
      if (!response.ok || !result.plan) {
        throw new Error(result.error || "Unable to redeem this subscription code.");
      }
      const currentUser = MemoraStore.getUser();
      const { planExpiresAt: _previousExpiry, ...profile } = currentUser;
      MemoraStore.setUser({
        ...profile,
        plan: result.plan,
        ...(result.expiresAt ? { planExpiresAt: result.expiresAt } : {}),
      });
      setPromoSuccess(`${result.plan === "plus" ? "Plus" : "Premium"} is active on your account.`);
      setPromoCode("");
    } catch (redeemError) {
      setPromoError(redeemError instanceof Error ? redeemError.message : "Code redemption failed.");
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4">
      <div>
        <h3 className="font-serif font-bold text-lg text-[#2b2118] flex items-center gap-2">
          <Gift className="w-5 h-5 text-[#e07a5f]" />
          Invite friends, earn rewards
        </h3>
        <p className="text-xs text-[#8c7b6f] mt-1">
          Each new account counts after its email is verified. Earn a one-use 5–10% discount for
          each referral.
        </p>
      </div>

      {loading ? (
        <p className="text-xs text-[#8c7b6f]">Loading your referral link…</p>
      ) : summary ? (
        <>
          <div className="rounded-xl bg-[#faf7f2] border border-[#e8dfd1] p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="block text-[10px] uppercase tracking-wide text-[#8c7b6f]">
                Your invite code
              </span>
              <strong className="font-mono text-sm text-[#2b2118]">{summary.code}</strong>
            </div>
            <button
              type="button"
              onClick={() => void copyText(inviteUrl, "Invite link copied.")}
              className="px-3 py-2 rounded-lg bg-[#2b2118] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy link
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="px-3 py-2 rounded-xl bg-[#e07a5f] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share invite
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${inviteText}\n${inviteUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 no-underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <button
              type="button"
              disabled={!contactPickerAvailable}
              onClick={() => void handlePickContact()}
              title={
                contactPickerAvailable
                  ? "Pick a contact and open a WhatsApp invite"
                  : "Contact picker is supported only in some secure mobile browsers"
              }
              className="px-3 py-2 rounded-xl border border-[#e8dfd1] bg-white text-xs font-bold text-[#5a483c] disabled:opacity-50 flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              Pick a contact
            </button>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-[#5a483c]">Verified referrals</span>
              <span className="font-bold text-[#2b2118]">
                {Math.min(summary.referralCount, 15)} / 15
              </span>
            </div>
            <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2a9d8f]"
                style={{ width: `${Math.min(100, (summary.referralCount / 15) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#8c7b6f] mt-1.5">
              {summary.milestoneClaimed
                ? "Your 3-month Premium reward has been added."
                : `${Math.max(0, 15 - summary.referralCount)} more verified referrals unlock 3 months of Premium.`}
            </p>
          </div>

          {summary.rewards.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#2b2118]">Your discount codes</h4>
              {summary.rewards.map((reward) => (
                <div
                  key={reward.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f2] p-3 text-xs"
                >
                  <span>
                    <strong>{reward.discount_percent}% off</strong>
                    <span className="ml-2 font-mono">{reward.coupon_code}</span>
                    <span className="ml-2 text-[#8c7b6f]">
                      {reward.redeemed_at
                        ? "Used"
                        : new Date(reward.expires_at).getTime() <= Date.now()
                          ? "Expired"
                          : "Available"}
                    </span>
                  </span>
                  {!reward.redeemed_at && new Date(reward.expires_at).getTime() > Date.now() && (
                    <button
                      type="button"
                      onClick={() => void copyText(reward.coupon_code, "Discount code copied.")}
                      className="text-[#e07a5f] font-bold"
                    >
                      Copy code
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-xs text-red-700">{error}</p>
      )}

      {error && summary && <p className="text-xs text-red-700">{error}</p>}
      {promoSuccess && <p className="text-xs text-emerald-700">{promoSuccess}</p>}
      <form
        onSubmit={(event) => void redeemPromoCode(event)}
        className="border-t border-[#e8dfd1] pt-4 space-y-2"
      >
        <label htmlFor="subscription-code" className="block text-xs font-semibold text-[#5a483c]">
          Have an admin subscription code?
        </label>
        <div className="flex gap-2">
          <input
            id="subscription-code"
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
            placeholder="Enter code"
            className="min-w-0 flex-1 rounded-xl bg-white border border-[#e8dfd1] px-3 py-2 text-xs text-[#2b2118]"
          />
          <button
            type="submit"
            disabled={isRedeeming || !promoCode.trim()}
            className="px-4 rounded-xl bg-[#2b2118] text-white text-xs font-bold disabled:opacity-50"
          >
            {isRedeeming ? "Applying…" : "Redeem"}
          </button>
        </div>
        {promoError && <p className="text-xs text-red-700">{promoError}</p>}
      </form>
    </section>
  );
}
