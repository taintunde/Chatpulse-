import React, { useState } from 'react';
import { 
  Search, 
  MessageSquarePlus, 
  Camera, 
  MoreVertical, 
  Pin, 
  VolumeX, 
  Check, 
  CheckCheck, 
  Sparkles, 
  CircleDot, 
  Users, 
  Phone, 
  Settings as SettingsIcon,
  Archive,
  Image as ImageIcon,
  Mic,
  BarChart2,
  FileText
} from 'lucide-react';
import { Contact, Message, StatusUpdate } from '../types';
import { formatChatTimestamp } from '../utils/helpers';

interface ChatListProps {
  contacts: Contact[];
  messages: Record<string, Message[]>;
  activeContactId: string | null;
  activeTab: 'chats' | 'status' | 'communities' | 'calls' | 'settings';
  unreadStatusCount: number;
  unreadCallsCount: number;
  onSelectContact: (contact: Contact) => void;
  onTabChange: (tab: 'chats' | 'status' | 'communities' | 'calls' | 'settings') => void;
  onOpenNewChat: () => void;
  onOpenSettings: () => void;
  onTogglePin: (contactId: string) => void;
  onToggleMute: (contactId: string) => void;
  isDark: boolean;
}

export const ChatList: React.FC<ChatListProps> = ({
  contacts,
  messages,
  activeContactId,
  activeTab,
  unreadStatusCount,
  unreadCallsCount,
  onSelectContact,
  onTabChange,
  onOpenNewChat,
  onOpenSettings,
  onTogglePin,
  onToggleMute,
  isDark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'favorites' | 'groups'>('all');
  const [contextMenuContactId, setContextMenuContactId] = useState<string | null>(null);

  // Calculate last message for each contact
  const getLastMessage = (contactId: string): Message | undefined => {
    const list = messages[contactId];
    if (!list || list.length === 0) return undefined;
    return list[list.length - 1];
  };

  // Filter contacts
  const filteredContacts = contacts.filter((c) => {
    // Search query
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.about.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filterType === 'unread') return c.unreadCount > 0;
    if (filterType === 'favorites') return c.isPinned;
    if (filterType === 'groups') return c.isGroup;
    return true;
  }).sort((a, b) => {
    // Pinned contacts first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;

    // Then latest message timestamp
    const msgA = getLastMessage(a.id);
    const msgB = getLastMessage(b.id);
    const timeA = msgA ? new Date(msgA.timestamp).getTime() : 0;
    const timeB = msgB ? new Date(msgB.timestamp).getTime() : 0;
    return timeB - timeA;
  });

  const renderMessageSnippet = (msg: Message | undefined, isTyping?: boolean) => {
    if (isTyping) {
      return <span className="text-emerald-500 font-semibold animate-pulse">typing...</span>;
    }
    if (!msg) return <span className="text-neutral-400">No messages yet</span>;

    const renderIcon = () => {
      if (msg.type === 'image') return <ImageIcon className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />;
      if (msg.type === 'voice_note' || msg.type === 'audio') return <Mic className="w-3.5 h-3.5 inline mr-1 text-emerald-500" />;
      if (msg.type === 'poll') return <BarChart2 className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />;
      if (msg.type === 'document') return <FileText className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />;
      return null;
    };

    return (
      <span className="truncate flex items-center gap-1 text-xs text-neutral-400">
        {msg.isMe && (
          <span className="shrink-0">
            {msg.status === 'read' ? (
              <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
            ) : msg.status === 'delivered' ? (
              <CheckCheck className="w-3.5 h-3.5 text-neutral-400" />
            ) : (
              <Check className="w-3.5 h-3.5 text-neutral-400" />
            )}
          </span>
        )}
        {renderIcon()}
        <span className="truncate">
          {msg.type === 'image' ? (msg.caption || 'Photo') :
           msg.type === 'voice_note' ? `Voice message (${msg.audioDuration || 15}s)` :
           msg.type === 'poll' ? `Poll: ${msg.pollQuestion || 'Vote'}` :
           msg.type === 'document' ? (msg.fileName || 'Document') :
           msg.type === 'sticker' ? 'Sticker' :
           msg.content}
        </span>
      </span>
    );
  };

  return (
    <div className={`w-full h-full flex flex-col ${isDark ? 'bg-[#111b21] text-neutral-100' : 'bg-white text-neutral-900'} select-none relative`}>
      {/* Top Header */}
      <div className={`p-3.5 px-4 flex items-center justify-between border-b ${isDark ? 'border-neutral-800/80 bg-[#111b21]' : 'border-neutral-200 bg-white'}`}>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-emerald-500">WhatsApp</h1>
        </div>

        <div className="flex items-center gap-2 text-neutral-400">
          <button
            onClick={() => onTabChange('status')}
            className={`p-2 rounded-full hover:bg-neutral-500/10 cursor-pointer ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}
            title="Status & Camera"
          >
            <Camera className="w-5 h-5" />
          </button>

          <button
            id="new-chat-btn"
            onClick={onOpenNewChat}
            className={`p-2 rounded-full hover:bg-neutral-500/10 cursor-pointer ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}
            title="New Chat"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </button>

          <button
            onClick={onOpenSettings}
            className={`p-2 rounded-full hover:bg-neutral-500/10 cursor-pointer ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}
            title="Settings"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Meta AI Prompt Bar */}
      <div className="px-3 pt-2">
        <button
          onClick={() => {
            const metaAi = contacts.find((c) => c.id === 'meta-ai');
            if (metaAi) onSelectContact(metaAi);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition border ${
            isDark ? 'bg-gradient-to-r from-[#182229] to-[#202c33] border-neutral-700/60 text-neutral-200 hover:border-emerald-500/50' : 'bg-gradient-to-r from-emerald-50 to-neutral-50 border-emerald-200 text-neutral-800 hover:border-emerald-400'
          }`}
        >
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-pink-500 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-3 h-3" />
          </div>
          <span className="truncate">Ask Meta AI or Search with AI...</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3">
        <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl ${isDark ? 'bg-[#202c33]' : 'bg-neutral-100'} text-xs`}>
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder="Search or start new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-inherit placeholder-neutral-400"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 px-3 pb-2 overflow-x-auto text-xs no-scrollbar">
        {[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
          { id: 'favorites', label: 'Favorites' },
          { id: 'groups', label: 'Groups' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id as typeof filterType)}
            className={`px-3 py-1 rounded-full font-semibold shrink-0 cursor-pointer transition ${
              filterType === tab.id
                ? 'bg-emerald-600/20 text-emerald-500 border border-emerald-500/30'
                : isDark ? 'bg-neutral-800/80 text-neutral-400 hover:text-neutral-200' : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chat List Items */}
      <div className={`flex-1 overflow-y-auto divide-y ${isDark ? 'divide-neutral-800/50' : 'divide-neutral-100'} pb-16`}>
        {filteredContacts.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-400 space-y-2">
            <p>No conversations found</p>
            <button
              onClick={onOpenNewChat}
              className="text-emerald-500 font-semibold hover:underline"
            >
              Start a new chat
            </button>
          </div>
        ) : (
          filteredContacts.map((contact) => {
            const lastMsg = getLastMessage(contact.id);
            const isSelected = activeContactId === contact.id;

            return (
              <div
                key={contact.id}
                onClick={() => onSelectContact(contact)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenuContactId(contextMenuContactId === contact.id ? null : contact.id);
                }}
                className={`p-3 px-3.5 flex items-center gap-3 cursor-pointer transition relative group ${
                  isSelected
                    ? isDark ? 'bg-[#2a3942]' : 'bg-neutral-100'
                    : isDark ? 'hover:bg-[#202c33]/60' : 'hover:bg-neutral-50'
                }`}
              >
                {/* Contact Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="w-12 h-12 rounded-full object-cover shadow-sm"
                  />
                  {contact.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#111b21]" />
                  )}
                </div>

                {/* Info & Snippet */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-sm truncate">{contact.name}</span>
                      {contact.isAi && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          AI
                        </span>
                      )}
                    </div>
                    {lastMsg && (
                      <span className={`text-[11px] shrink-0 font-medium ${contact.unreadCount > 0 ? 'text-emerald-500 font-semibold' : 'text-neutral-400'}`}>
                        {formatChatTimestamp(lastMsg.timestamp)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="truncate flex-1 pr-2">
                      {renderMessageSnippet(lastMsg, contact.isTyping)}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {contact.isMuted && <VolumeX className="w-3.5 h-3.5 text-neutral-500" />}
                      {contact.isPinned && <Pin className="w-3.5 h-3.5 text-neutral-400 fill-current" />}
                      {contact.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-neutral-950 font-bold text-[10px] flex items-center justify-center shadow">
                          {contact.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Inline Quick Action Dock on Desktop Hover */}
                <div className="hidden group-hover:flex items-center gap-1 absolute right-3 bg-neutral-900/90 backdrop-blur-md px-2 py-1 rounded-full shadow-lg border border-neutral-700">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(contact.id);
                    }}
                    className="p-1 text-neutral-300 hover:text-emerald-400 cursor-pointer"
                    title={contact.isPinned ? 'Unpin chat' : 'Pin chat'}
                  >
                    <Pin className={`w-3.5 h-3.5 ${contact.isPinned ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleMute(contact.id);
                    }}
                    className="p-1 text-neutral-300 hover:text-amber-400 cursor-pointer"
                    title={contact.isMuted ? 'Unmute chat' : 'Mute chat'}
                  >
                    {contact.isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <nav aria-label="Bottom Navigation" className={`absolute bottom-0 inset-x-0 h-14 border-t ${isDark ? 'bg-[#111b21] border-neutral-800' : 'bg-neutral-50 border-neutral-200'} flex items-center justify-around z-30 select-none`}>
        <button
          onClick={() => onTabChange('chats')}
          className={`flex flex-col items-center gap-1 py-1 cursor-pointer transition ${
            activeTab === 'chats' ? 'text-emerald-500' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <MessageSquarePlus className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Chats</span>
        </button>

        <button
          onClick={() => onTabChange('status')}
          className={`flex flex-col items-center gap-1 py-1 cursor-pointer relative transition ${
            activeTab === 'status' ? 'text-emerald-500' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <CircleDot className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Updates</span>
          {unreadStatusCount > 0 && (
            <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-emerald-500" />
          )}
        </button>

        <button
          onClick={() => onTabChange('communities')}
          className={`flex flex-col items-center gap-1 py-1 cursor-pointer transition ${
            activeTab === 'communities' ? 'text-emerald-500' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Communities</span>
        </button>

        <button
          onClick={() => onTabChange('calls')}
          className={`flex flex-col items-center gap-1 py-1 cursor-pointer relative transition ${
            activeTab === 'calls' ? 'text-emerald-500' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Phone className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Calls</span>
          {unreadCallsCount > 0 && (
            <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-red-500" />
          )}
        </button>

        <button
          onClick={() => onTabChange('settings')}
          className={`flex flex-col items-center gap-1 py-1 cursor-pointer transition ${
            activeTab === 'settings' ? 'text-emerald-500' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <SettingsIcon className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Settings</span>
        </button>
      </nav>
    </div>
  );
};
