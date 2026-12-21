import React from 'react';
import { X, Phone, Video, Bell, BellOff, Lock, Clock, ShieldAlert, Ban, Trash2, Image as ImageIcon, Star } from 'lucide-react';
import { Contact, Message } from '../types';

interface ContactInfoModalProps {
  contact: Contact;
  messages: Message[];
  onClose: () => void;
  onStartCall: (contact: Contact, type: 'voice' | 'video') => void;
  onToggleMute: (contactId: string) => void;
  onSetDisappearingTimer: (contactId: string, seconds: number) => void;
  onClearChat: (contactId: string) => void;
  isDark: boolean;
}

export const ContactInfoModal: React.FC<ContactInfoModalProps> = ({
  contact,
  messages,
  onClose,
  onStartCall,
  onToggleMute,
  onSetDisappearingTimer,
  onClearChat,
  isDark,
}) => {
  const mediaCount = messages.filter((m) => m.type === 'image' || m.type === 'video').length;
  const docsCount = messages.filter((m) => m.type === 'document').length;
  const starredCount = messages.filter((m) => m.isStarred).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md max-h-[85vh] rounded-3xl ${isDark ? 'bg-[#111b21] text-white border border-neutral-800' : 'bg-[#f0f2f5] text-neutral-900 border border-neutral-200'} shadow-2xl overflow-y-auto flex flex-col`}>
        {/* Header with Close */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-inherit border-b border-inherit">
          <h3 className="font-bold text-base">Contact info</h3>
          <button onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Info Banner */}
        <div className={`p-6 flex flex-col items-center text-center ${isDark ? 'bg-[#111b21]' : 'bg-white'}`}>
          <img
            src={contact.avatar}
            alt={contact.name}
            className="w-28 h-28 rounded-full object-cover shadow-xl mb-3 border-2 border-emerald-500/40"
          />
          <h2 className="text-xl font-bold">{contact.name}</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{contact.phone}</p>

          {/* Quick Call Actions */}
          <div className="flex items-center gap-6 mt-5">
            <button
              onClick={() => {
                onClose();
                onStartCall(contact, 'voice');
              }}
              className="flex flex-col items-center gap-1 text-emerald-500 hover:text-emerald-400 cursor-pointer"
            >
              <div className={`w-11 h-11 rounded-full ${isDark ? 'bg-[#202c33]' : 'bg-neutral-100'} flex items-center justify-center`}>
                <Phone className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-neutral-300">Audio</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onStartCall(contact, 'video');
              }}
              className="flex flex-col items-center gap-1 text-emerald-500 hover:text-emerald-400 cursor-pointer"
            >
              <div className={`w-11 h-11 rounded-full ${isDark ? 'bg-[#202c33]' : 'bg-neutral-100'} flex items-center justify-center`}>
                <Video className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-neutral-300">Video</span>
            </button>
          </div>
        </div>

        {/* About Section */}
        <div className={`mt-2 p-4 ${isDark ? 'bg-[#111b21]' : 'bg-white'} space-y-1`}>
          <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">About</span>
          <p className="text-sm font-medium text-neutral-200">{contact.about}</p>
        </div>

        {/* Media & Shared links stats */}
        <div className={`mt-2 p-4 ${isDark ? 'bg-[#111b21]' : 'bg-white'} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <ImageIcon className="w-5 h-5 text-neutral-400" />
            <div>
              <div className="text-xs font-semibold">Media, links, and docs</div>
              <div className="text-[11px] text-neutral-400">{mediaCount} photos • {docsCount} documents</div>
            </div>
          </div>
          {starredCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{starredCount}</span>
            </div>
          )}
        </div>

        {/* Privacy & Notification Settings */}
        <div className={`mt-2 ${isDark ? 'bg-[#111b21]' : 'bg-white'} divide-y ${isDark ? 'divide-neutral-800' : 'divide-neutral-100'}`}>
          <div
            onClick={() => onToggleMute(contact.id)}
            className="p-4 flex items-center justify-between cursor-pointer hover:opacity-80"
          >
            <div className="flex items-center gap-3">
              {contact.isMuted ? <BellOff className="w-5 h-5 text-neutral-400" /> : <Bell className="w-5 h-5 text-neutral-400" />}
              <span className="text-xs font-semibold">Mute notifications</span>
            </div>
            <span className="text-xs text-neutral-400">{contact.isMuted ? 'Muted' : 'Off'}</span>
          </div>

          {/* Disappearing Messages */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-neutral-400" />
              <div>
                <div className="text-xs font-semibold">Disappearing messages</div>
                <div className="text-[11px] text-neutral-400">
                  {contact.disappearingTimer === 86400 ? '24 hours' : contact.disappearingTimer === 604800 ? '7 days' : 'Off'}
                </div>
              </div>
            </div>

            <select
              value={contact.disappearingTimer || 0}
              onChange={(e) => onSetDisappearingTimer(contact.id, Number(e.target.value))}
              className={`text-xs rounded-lg px-2 py-1 outline-none ${isDark ? 'bg-[#202c33] text-neutral-200' : 'bg-neutral-100 text-neutral-800'}`}
            >
              <option value={0}>Off</option>
              <option value={86400}>24 Hours</option>
              <option value={604800}>7 Days</option>
              <option value={7776000}>90 Days</option>
            </select>
          </div>

          {/* Encryption info */}
          <div className="p-4 flex items-center gap-3 text-neutral-400">
            <Lock className="w-5 h-5 text-emerald-500 shrink-0" />
            <div className="text-[11px] leading-relaxed">
              Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
            </div>
          </div>
        </div>

        {/* Destructive Actions */}
        <div className={`mt-2 mb-4 ${isDark ? 'bg-[#111b21]' : 'bg-white'} divide-y ${isDark ? 'divide-neutral-800' : 'divide-neutral-100'}`}>
          <button
            onClick={() => {
              if (confirm('Clear all messages in this chat?')) {
                onClearChat(contact.id);
                onClose();
              }
            }}
            className="w-full p-4 flex items-center gap-3 text-red-400 hover:bg-red-500/10 transition cursor-pointer text-xs font-semibold"
          >
            <Trash2 className="w-5 h-5" />
            <span>Clear chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
