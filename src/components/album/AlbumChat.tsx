import React, { useState, useEffect, useRef } from 'react';
import { MemoraStore, Album, ChatMessage } from '@/lib/memora-store';
import { X, Send, Image as ImageIcon, Smile, MessageCircle } from 'lucide-react';

interface AlbumChatProps {
  album: Album;
  isOpen: boolean;
  onClose: () => void;
}

export function AlbumChat({ album, isOpen, onClose }: AlbumChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUser = MemoraStore.getUser();

  useEffect(() => {
    setMessages(MemoraStore.getChatMessages(album.id));
    const unsubscribe = MemoraStore.subscribe(() => {
      setMessages(MemoraStore.getChatMessages(album.id));
    });
    return unsubscribe;
  }, [album.id]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    MemoraStore.sendChatMessage(album.id, inputText.trim());
    setInputText('');
  };

  const handleAddQuickEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 bg-[#faf7f2] border-l border-[#e8dfd1] shadow-2xl flex flex-col text-[#2b2118] animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div className="p-4 border-b border-[#e8dfd1] bg-[#f5ede0] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white border border-[#e8dfd1] text-[#e07a5f]">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-sm text-[#2b2118]">Album Chat</h3>
            <p className="text-[11px] text-[#8c7b6f] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {album.members.length} members &bull; private
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Online Member Avatars */}
      <div className="px-4 py-2.5 bg-white border-b border-[#e8dfd1] flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]">Members:</span>
        {album.members.map((m) => (
          <div key={m.userId} className="flex items-center gap-1.5 shrink-0 px-2 py-0.5 rounded-full bg-[#faf7f2] border border-[#e8dfd1] text-[11px]">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: m.color || '#e07a5f' }}
            />
            <span className="font-medium text-[#2b2118]">{m.displayName.split(' ')[0]}</span>
          </div>
        ))}
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]">
            <div className="w-12 h-12 rounded-2xl bg-[#ebdccc]/50 flex items-center justify-center text-xl mb-2">
              💌
            </div>
            <p className="font-serif font-bold text-sm text-[#2b2118]">Start the conversation</p>
            <p className="text-xs mt-1">Talk about memories, suggest photos, and plan spreads together.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.userId === currentUser.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: msg.userColor || '#e07a5f' }}
                  >
                    {isMe ? 'You' : msg.userName}
                  </span>
                  <span className="text-[9px] text-[#a09084]">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${
                    isMe
                      ? 'bg-[#2b2118] text-white rounded-br-none'
                      : 'bg-white border border-[#e8dfd1] text-[#2b2118] rounded-bl-none'
                  }`}
                >
                  {msg.body}
                  {msg.photoUrl && (
                    <img
                      src={msg.photoUrl}
                      alt="Attachment"
                      className="mt-2 rounded-lg max-h-40 w-auto object-cover"
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Emojis */}
      <div className="px-4 py-1.5 bg-[#f5ede0]/60 border-t border-[#e8dfd1] flex items-center gap-2 text-sm">
        {['❤️', '✨', '📸', '🍦', '🏖️', '😂', '🎉'].map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => handleAddQuickEmoji(emoji)}
            className="hover:scale-125 transition-transform"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSend} className="p-3 border-t border-[#e8dfd1] bg-white flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Write a memory note..."
          className="flex-1 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3.5 py-2 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white transition-colors disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
