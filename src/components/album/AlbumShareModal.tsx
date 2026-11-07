import React, { useState } from 'react';
import { Album } from '@/lib/memora-store';
import { X, Copy, Check, ShieldCheck, Share2, Link as LinkIcon, UserPlus } from 'lucide-react';

interface AlbumShareModalProps {
  album: Album;
  isOpen: boolean;
  onClose: () => void;
}

export function AlbumShareModal({ album, isOpen, onClose }: AlbumShareModalProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/join?code=${album.inviteCode}` : `https://memora.app/join?code=${album.inviteCode}`;

  const copyToClipboard = (text: string, type: 'code' | 'link') => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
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
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] mb-3 shadow-inner">
            <Share2 className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#2b2118]">
            Invite Collaborators
          </h2>
          <p className="text-xs text-[#8c7b6f] mt-1">
            Share access to <span className="font-semibold text-[#2b2118]">"{album.title}"</span>
          </p>
        </div>

        <div className="space-y-4">
          {/* Invite Code Box */}
          <div className="rounded-2xl bg-white border border-[#e8dfd1] p-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]">
              Private Invite Code
            </span>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-black text-[#e07a5f] tracking-widest">
                {album.inviteCode}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(album.inviteCode, 'code')}
                className="p-2 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] text-[#2b2118] hover:bg-[#ebdccc] transition-colors"
                title="Copy code"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Invite Link */}
          <div>
            <label className="block text-xs font-semibold text-[#5a483c] mb-1.5">Direct Invite Link</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 rounded-xl bg-white border border-[#e8dfd1] px-3.5 py-2 text-xs text-[#5a483c] font-mono truncate select-all"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(shareUrl, 'link')}
                className="rounded-xl bg-[#2b2118] hover:bg-black text-white px-4 py-2 text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Privacy Security Note */}
          <div className="rounded-2xl bg-[#e9f5ed] border border-[#c4e4ce] p-3.5 flex items-start gap-2.5 text-xs text-[#285737]">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Private & Secure</p>
              <p className="text-[11px] leading-relaxed text-[#356d47] mt-0.5">
                Anyone clicking this link must authenticate before they can view or edit pages. No public feeds or open URLs.
              </p>
            </div>
          </div>

          {/* Current Members List */}
          <div className="pt-2">
            <p className="text-xs font-semibold text-[#5a483c] mb-2 flex items-center justify-between">
              <span>Current Members ({album.members.length})</span>
              <span className="text-[11px] font-normal text-[#8c7b6f]">{album.type === 'two-person' ? '2-person limit' : 'Group album'}</span>
            </p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {album.members.map((m) => (
                <div
                  key={m.userId}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#e8dfd1] text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: m.color || '#e07a5f' }}
                    />
                    <span className="font-medium text-[#2b2118]">{m.displayName}</span>
                    <span className="text-[11px] text-[#8c7b6f]">({m.email})</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[#8c7b6f] px-2 py-0.5 rounded bg-[#faf7f2]">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
