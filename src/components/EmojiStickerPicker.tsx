import React, { useState } from 'react';
import { Smile, Sparkles, Image as ImageIcon, Search, X } from 'lucide-react';

interface EmojiStickerPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onSelectSticker: (url: string) => void;
  onClose: () => void;
  isDark: boolean;
}

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys & Emotion',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥹', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥸', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😮‍💨', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🫣', '🤭', '🫢', '🫡', '🤫', '🫠', '🤥', '😶', '🫥', '😐', '🫤', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '😵‍💫', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠']
  },
  {
    name: 'Gestures & People',
    emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '🫱', '🫲', '🫳', '🫴', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '🫶', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄']
  },
  {
    name: 'Hearts & Symbols',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '❇️', '‼️', '⁉️', '❓', '❔', '❕', '❗', '💯', '🔥', '✨', '⚡', '💥', '🎉', '🎊']
  },
  {
    name: 'Food & Activities',
    emojis: ['☕', '🍵', '🧃', '🥤', '🍺', '🍻', '🥂', '🍷', '🍕', '🍔', '🍟', '🌭', '🍿', '🧈', '🧇', '🥞', '🧀', '🥩', '🍗', '🍖', '🌮', '🌯', '🫔', '🥗', '🍲', '🍜', '🍝', '🍣', '🍱', '🍦', '🍧', '🍨', '🍩', '🍪', '🎂', '🍰', '🧁', '🍫', '🍬', '🍭', '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🎮', '🕹️', '🎲']
  }
];

const STICKER_PACK = [
  'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1561948955-570b270e7c36?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&auto=format&fit=crop&q=80'
];

const GIF_PACK = [
  { title: 'Excited Cat', url: 'https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif' },
  { title: 'Thumbs Up', url: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif' },
  { title: 'Celebration', url: 'https://media.giphy.com/media/artj92V8o75VPL7AeQ/giphy.gif' },
  { title: 'Mind Blown', url: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif' },
  { title: 'Applause', url: 'https://media.giphy.com/media/l4q8cJzGdR9J8w3hS/giphy.gif' },
  { title: 'Dance', url: 'https://media.giphy.com/media/blSTtZehjAZ8I/giphy.gif' },
];

export const EmojiStickerPicker: React.FC<EmojiStickerPickerProps> = ({
  onSelectEmoji,
  onSelectSticker,
  onClose,
  isDark,
}) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'sticker' | 'gif'>('emoji');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className={`w-full h-72 flex flex-col ${isDark ? 'bg-[#202c33] border-neutral-700/60' : 'bg-white border-neutral-200'} border-t shadow-2xl z-40 select-none`}>
      {/* Header Tabs */}
      <div className={`flex items-center justify-between px-3 py-1.5 border-b ${isDark ? 'border-neutral-700/60 bg-[#111b21]' : 'border-neutral-200 bg-neutral-100'}`}>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('emoji')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'emoji'
                ? 'bg-emerald-600 text-white'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Emojis</span>
          </button>
          
          <button
            onClick={() => setActiveTab('sticker')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'sticker'
                ? 'bg-emerald-600 text-white'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Stickers</span>
          </button>

          <button
            onClick={() => setActiveTab('gif')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'gif'
                ? 'bg-emerald-600 text-white'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>GIFs</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className={`p-1 rounded-full hover:bg-neutral-500/20 text-neutral-400 hover:text-neutral-200 cursor-pointer`}
          title="Close Picker"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Bar */}
      <div className={`p-2 border-b ${isDark ? 'border-neutral-700/40' : 'border-neutral-200'}`}>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isDark ? 'bg-[#111b21]' : 'bg-neutral-100'} text-xs`}>
          <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder={activeTab === 'emoji' ? "Search emojis..." : activeTab === 'sticker' ? "Search stickers..." : "Search GIFs on GIPHY..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-neutral-200 placeholder-neutral-500"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-neutral-400 hover:text-neutral-200">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'emoji' && (
          <div className="space-y-4">
            {EMOJI_CATEGORIES.map((cat) => {
              const filtered = cat.emojis.filter((e) => searchQuery ? e.includes(searchQuery) : true);
              if (filtered.length === 0) return null;
              return (
                <div key={cat.name}>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    {cat.name}
                  </div>
                  <div className="grid grid-cols-8 sm:grid-cols-10 gap-1 text-2xl">
                    {filtered.map((emoji, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectEmoji(emoji)}
                        className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-neutral-500/20 active:scale-125 transition cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'sticker' && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              Trending Sticker Pack
            </div>
            <div className="grid grid-cols-4 gap-2">
              {STICKER_PACK.map((url, i) => (
                <button
                  key={i}
                  onClick={() => onSelectSticker(url)}
                  className="aspect-square rounded-xl overflow-hidden border border-neutral-700/50 hover:border-emerald-500 hover:scale-105 transition cursor-pointer bg-neutral-800"
                >
                  <img src={url} alt="Sticker" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'gif' && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              Trending Reaction GIFs
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GIF_PACK.map((gif, i) => (
                <button
                  key={i}
                  onClick={() => onSelectSticker(gif.url)}
                  className="relative aspect-video rounded-xl overflow-hidden border border-neutral-700/50 hover:border-emerald-500 hover:scale-102 transition cursor-pointer bg-neutral-800"
                >
                  <img src={gif.url} alt={gif.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5 text-[10px] text-white font-medium truncate text-left">
                    {gif.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
