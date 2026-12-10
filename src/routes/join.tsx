import React, { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MemoraStore } from "@/lib/memora-store";
import { KeyRound, ArrowRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/join")({
  component: JoinRoutePage,
});

function JoinRoutePage() {
  const navigate = useNavigate();
  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialCode = searchParams?.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim()) {
      setError("Please enter a valid invite code.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!data.session) {
        setError("Sign in before joining a scrapbook. Go to the dashboard to sign in.");
        return;
      }

      const authUser = data.session.user;
      const currentUser = MemoraStore.getUser();
      if (currentUser.id !== authUser.id) {
        const displayName = authUser.user_metadata["display_name"];
        MemoraStore.setUser({
          id: authUser.id,
          email: authUser.email ?? "",
          displayName:
            typeof displayName === "string"
              ? displayName
              : authUser.email?.split("@")[0] || "Friend",
          ...(typeof authUser.user_metadata["phone_number"] === "string"
            ? { phoneNumber: authUser.user_metadata["phone_number"] }
            : {}),
          ...(typeof authUser.user_metadata["bio"] === "string"
            ? { bio: authUser.user_metadata["bio"] }
            : {}),
          ...(typeof authUser.user_metadata["avatar_url"] === "string"
            ? { avatarUrl: authUser.user_metadata["avatar_url"] }
            : {}),
          role: "user",
          plan: "free",
        });
      }

      const res = MemoraStore.joinAlbumByCode(code);
      if (res.success && res.album) {
        navigate({ to: "/album/$albumId", params: { albumId: res.album.id } });
      } else {
        setError(res.message || "Invite code not found or album is full.");
      }
    } catch (joinError) {
      setError(
        joinError instanceof Error
          ? joinError.message
          : "Unable to verify your sign-in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center p-6 text-[#2b2118] font-sans">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-2xl space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#2a9d8f]/15 border border-[#2a9d8f]/30 text-[#2a9d8f] flex items-center justify-center mx-auto shadow-inner">
          <KeyRound className="w-7 h-7" />
        </div>

        <div>
          <h1 className="font-serif font-bold text-2xl text-[#2b2118]">Join a Private Scrapbook</h1>
          <p className="text-xs text-[#8c7b6f] mt-1.5 leading-relaxed">
            Enter the secret invite code to access and co-create this private album with its
            members.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <input
              type="text"
              required
              autoFocus
              placeholder="MEM-XXXXX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full text-center font-mono uppercase tracking-widest text-xl font-bold rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] px-4 py-3 text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#2a9d8f]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-3.5 rounded-2xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <span>{loading ? "Verifying Invite..." : "Access Scrapbook"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="rounded-2xl bg-[#f5ede0] p-4 text-[11px] text-[#6e5d50] flex items-start gap-2 text-left">
          <ShieldCheck className="w-4 h-4 text-[#2a9d8f] shrink-0 mt-0.5" />
          <span>
            Scrapbook data currently stays in this browser. Cross-device collaboration requires the
            cloud-sync backend.
          </span>
        </div>

        <button
          onClick={() => navigate({ to: "/dashboard" })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c7b6f] hover:text-[#2b2118]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Go to Dashboard</span>
        </button>
      </div>
    </div>
  );
}
