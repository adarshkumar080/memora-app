import React, { useState } from 'react';
import { MemoraStore, Album } from '@/lib/memora-store';
import { joinCloudAlbumByCode } from '@/lib/album-cloud-sync';
import { X, KeyRound, ArrowRight, CheckCircle2 } from 'lucide-react';

interface JoinAlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoined: (album: Album) => void;
}

export function JoinAlbumModal({ isOpen, onClose, onJoined }: JoinAlbumModalProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!code.trim()) {
      setError('Please enter an album invite code.');
      return;
    }

    setLoading(true);
    try {
      const cloudAlbum = await joinCloudAlbumByCode(code);
      const res = cloudAlbum
        ? { success: true, album: cloudAlbum }
        : MemoraStore.joinAlbumByCode(code);

      if (res.success && res.album) {
        onJoined(res.album);
        onClose();
      } else {
        setError(res.message || 'Unable to join album with this code.');
      }
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : 'Unable to join album with this code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-7 shadow-2xl text-[#2b2118] transition-all">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#2a9d8f]/15 border border-[#2a9d8f]/30 text-[#2a9d8f] mb-3 shadow-inner">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#2b2118]">
            Join a Private Album
          </h2>
          <p className="text-xs text-[#8c7b6f] mt-1">
            Enter the unique invite code shared by the album owner.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5a483c] mb-1.5">
              Album Invite Code
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="MEM-XXXXX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full text-center font-mono uppercase tracking-widest text-lg font-bold rounded-2xl bg-white border border-[#e8dfd1] px-4 py-3 text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#2a9d8f]"
            />
          </div>

          <div className="rounded-xl bg-white border border-[#e8dfd1] p-3 text-[11px] text-[#6e5d50] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2a9d8f] shrink-0 mt-0.5" />
            <span>
              Codes are private and single-use for 2-person albums, or multi-use for group albums.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-3 rounded-xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md mt-2 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <span>{loading ? 'Verifying Code...' : 'Open Scrapbook'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
