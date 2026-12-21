import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Phone, 
  Video, 
  MoreVertical, 
  Smile, 
  Paperclip, 
  Mic, 
  Send, 
  Check, 
  CheckCheck, 
  Image as ImageIcon, 
  FileText, 
  BarChart2, 
  MapPin, 
  User as UserIcon, 
  X, 
  Reply, 
  Star, 
  Trash2, 
  Lock, 
  Clock, 
  Download, 
  ExternalLink,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { Contact, Message, PollOption, UserProfile } from '../types';
import { AudioPlayer } from './AudioPlayer';
import { AudioRecorder } from './AudioRecorder';
import { EmojiStickerPicker } from './EmojiStickerPicker';
import { PollModal } from './PollModal';
import { sounds } from '../utils/soundEffects';
import { formatMessageTime } from '../utils/helpers';
import confetti from 'canvas-confetti';

interface ChatViewProps {
  contact: Contact;
  messages: Message[];
  userProfile: UserProfile;
  onBack: () => void;
  onSendMessage: (msg: Partial<Message>) => void;
  onVotePoll: (messageId: string, optionId: string) => void;
  onReactMessage: (messageId: string, emoji: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onToggleStarMessage: (messageId: string) => void;
  onStartCall: (contact: Contact, type: 'voice' | 'video') => void;
  onOpenContactInfo: () => void;
  onOpenLightbox: (message: Message) => void;
  isDark: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  contact,
  messages,
  userProfile,
  onBack,
  onSendMessage,
  onVotePoll,
  onReactMessage,
  onDeleteMessage,
  onToggleStarMessage,
  onStartCall,
  onOpenContactInfo,
  onOpenLightbox,
  isDark,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<Message | null>(null);
  const [activeReactionMenuMsgId, setActiveReactionMenuMsgId] = useState<string | null>(null);
  const [searchInChat, setSearchInChat] = useState('');
  const [showSearchBox, setShowSearchBox] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const handleSendText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    sounds.playSent();
    onSendMessage({
      type: 'text',
      content: inputText.trim(),
      replyTo: replyingToMessage ? {
        id: replyingToMessage.id,
        senderName: replyingToMessage.senderName,
        content: replyingToMessage.content || replyingToMessage.caption || 'Media',
        type: replyingToMessage.type,
        mediaUrl: replyingToMessage.mediaUrl,
      } : undefined,
    });

    setInputText('');
    setReplyingToMessage(null);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (userProfile.enterIsSend && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleSendVoiceNote = (duration: number, waveform: number[]) => {
    setIsRecordingAudio(false);
    onSendMessage({
      type: 'voice_note',
      content: '',
      audioDuration: duration,
      audioWaveform: waveform,
      replyTo: replyingToMessage ? {
        id: replyingToMessage.id,
        senderName: replyingToMessage.senderName,
        content: replyingToMessage.content || 'Voice Note',
        type: replyingToMessage.type,
      } : undefined,
    });
    setReplyingToMessage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      sounds.playSent();
      onSendMessage({
        type: 'image',
        mediaUrl: reader.result as string,
        caption: inputText.trim() || undefined,
        content: '',
      });
      setInputText('');
      setShowAttachmentMenu(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sounds.playSent();
    onSendMessage({
      type: 'document',
      fileName: file.name,
      fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      content: '',
    });
    setShowAttachmentMenu(false);
  };

  const handleShareLocation = () => {
    sounds.playSent();
    onSendMessage({
      type: 'location',
      content: '',
      locationData: {
        name: 'Current Location',
        address: 'Downtown Metro Center, Pier 39',
        latitude: 37.8087,
        longitude: -122.4098,
        mapImage: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80',
      }
    });
    setShowAttachmentMenu(false);
  };

  const handleCreatePoll = (question: string, options: PollOption[], allowMultiple: boolean) => {
    sounds.playSent();
    onSendMessage({
      type: 'poll',
      content: '',
      pollQuestion: question,
      pollOptions: options,
      allowMultipleAnswers: allowMultiple,
    });
    setShowPollModal(false);
    setShowAttachmentMenu(false);
  };

  const handleVote = (msgId: string, optId: string) => {
    onVotePoll(msgId, optId);
    try {
      confetti({
        particleCount: 25,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#34d399', '#6ee7b7']
      });
    } catch {
      // Confetti fallback
    }
  };

  // Chat Wallpaper classes
  const getWallpaperClass = () => {
    if (userProfile.wallpaper === 'default-light') return 'whatsapp-doodle-light';
    if (userProfile.wallpaper === 'midnight') return 'whatsapp-doodle-midnight';
    if (userProfile.wallpaper === 'solid-dark') return 'bg-[#0b141a]';
    if (userProfile.wallpaper === 'solid-navy') return 'bg-[#101a23]';
    return isDark ? 'whatsapp-doodle-dark' : 'whatsapp-doodle-light';
  };

  const filteredMessages = searchInChat
    ? messages.filter((m) => m.content.toLowerCase().includes(searchInChat.toLowerCase()) || (m.caption && m.caption.toLowerCase().includes(searchInChat.toLowerCase())))
    : messages;

  return (
    <div className={`w-full h-full flex flex-col ${isDark ? 'bg-[#0b141a] text-neutral-100' : 'bg-[#efeae2] text-neutral-900'} relative select-none overflow-hidden`}>
      {/* Top Header */}
      <div className={`p-2.5 px-3.5 flex items-center justify-between border-b z-30 shadow-sm ${
        isDark ? 'bg-[#202c33] border-neutral-700/60 text-white' : 'bg-[#f0f2f5] border-neutral-200 text-neutral-900'
      }`}>
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <button
            onClick={onBack}
            className="p-1 rounded-full hover:bg-neutral-500/20 text-neutral-300 cursor-pointer"
            title="Back to chat list"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div
            onClick={onOpenContactInfo}
            className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0 hover:opacity-90"
          >
            <div className="relative shrink-0">
              <img
                src={contact.avatar}
                alt={contact.name}
                className="w-10 h-10 rounded-full object-cover shadow-sm"
              />
              {contact.isOnline && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#202c33]" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm truncate leading-tight">{contact.name}</h3>
              <p className="text-[11px] text-neutral-400 truncate">
                {contact.isTyping ? (
                  <span className="text-emerald-400 font-semibold animate-pulse">typing...</span>
                ) : contact.isOnline ? (
                  'online'
                ) : (
                  `last seen ${contact.lastSeen}`
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 text-neutral-300">
          <button
            onClick={() => onStartCall(contact, 'video')}
            className="p-2 rounded-full hover:bg-neutral-500/20 cursor-pointer text-emerald-400"
            title="Video call"
          >
            <Video className="w-5 h-5" />
          </button>

          <button
            onClick={() => onStartCall(contact, 'voice')}
            className="p-2 rounded-full hover:bg-neutral-500/20 cursor-pointer text-emerald-400"
            title="Voice call"
          >
            <Phone className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowSearchBox(!showSearchBox)}
            className="p-2 rounded-full hover:bg-neutral-500/20 cursor-pointer"
            title="Search in chat"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Inline Search in Chat Dropdown */}
      {showSearchBox && (
        <div className={`p-2 px-3 border-b z-20 flex items-center gap-2 ${isDark ? 'bg-[#182229] border-neutral-700' : 'bg-white border-neutral-200'}`}>
          <input
            type="text"
            placeholder="Search in conversation..."
            value={searchInChat}
            onChange={(e) => setSearchInChat(e.target.value)}
            className="flex-1 bg-transparent text-xs outline-none px-2 py-1"
            autoFocus
          />
          {searchInChat && (
            <button onClick={() => setSearchInChat('')} className="text-neutral-400 hover:text-white text-xs">
              Clear
            </button>
          )}
          <button onClick={() => setShowSearchBox(false)} className="text-neutral-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages Canvas */}
      <div className={`flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 ${getWallpaperClass()}`}>
        {/* End to end encryption badge */}
        <div className="flex justify-center my-3">
          <div className={`max-w-xs text-center text-[11px] p-2 px-3.5 rounded-xl flex items-center gap-2 ${
            isDark ? 'bg-[#182229]/90 text-amber-300/80 border border-neutral-700/40' : 'bg-[#ffeecd] text-neutral-700 border border-amber-200/60'
          } shadow-sm`}>
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Messages and calls are end-to-end encrypted. No one outside of this chat can read or listen to them.</span>
          </div>
        </div>

        {/* Disappearing messages notice if enabled */}
        {contact.disappearingTimer && contact.disappearingTimer > 0 && (
          <div className="flex justify-center my-2">
            <div className={`text-[11px] p-1.5 px-3 rounded-full flex items-center gap-1.5 ${
              isDark ? 'bg-[#182229]/80 text-neutral-300' : 'bg-white/80 text-neutral-700'
            }`}>
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Disappearing messages are turned on.</span>
            </div>
          </div>
        )}

        {/* Message Bubbles */}
        {filteredMessages.map((msg) => {
          const isMe = msg.isMe;

          return (
            <div
              key={msg.id}
              className={`flex flex-col group relative ${isMe ? 'items-end' : 'items-start'} my-1`}
            >
              {/* Context menu / Reaction bar trigger */}
              <div
                className={`relative max-w-[85%] sm:max-w-[70%] rounded-2xl p-2.5 shadow-sm text-sm ${
                  isMe
                    ? isDark
                      ? 'bg-[#005c4b] text-neutral-100 rounded-tr-xs'
                      : 'bg-[#d9fdd3] text-neutral-900 rounded-tr-xs'
                    : isDark
                    ? 'bg-[#202c33] text-neutral-100 rounded-tl-xs'
                    : 'bg-white text-neutral-900 rounded-tl-xs'
                }`}
              >
                {/* Replying To Preview Banner */}
                {msg.replyTo && (
                  <div className={`mb-1.5 p-1.5 px-2.5 rounded-lg border-l-4 border-emerald-500 text-xs ${
                    isDark ? 'bg-black/20 text-neutral-300' : 'bg-neutral-100/80 text-neutral-700'
                  }`}>
                    <div className="font-bold text-[11px] text-emerald-500">{msg.replyTo.senderName}</div>
                    <div className="truncate opacity-80">{msg.replyTo.content}</div>
                  </div>
                )}

                {/* Group message sender name */}
                {contact.isGroup && !isMe && (
                  <div className="text-[11px] font-bold text-emerald-400 mb-0.5">
                    {msg.senderName}
                  </div>
                )}

                {/* CONTENT TYPES */}

                {/* 1. Image / Video */}
                {msg.type === 'image' && msg.mediaUrl && (
                  <div className="rounded-xl overflow-hidden mb-1 cursor-pointer" onClick={() => onOpenLightbox(msg)}>
                    <img
                      src={msg.mediaUrl}
                      alt="Attachment"
                      className="max-h-72 w-full object-cover rounded-xl hover:scale-102 transition duration-200"
                    />
                  </div>
                )}

                {/* 2. Voice Note / Audio */}
                {(msg.type === 'voice_note' || msg.type === 'audio') && (
                  <AudioPlayer
                    duration={msg.audioDuration || 15}
                    waveform={msg.audioWaveform}
                    isMe={isMe}
                    isDark={isDark}
                  />
                )}

                {/* 3. Interactive Poll */}
                {msg.type === 'poll' && msg.pollOptions && (
                  <div className="space-y-2.5 min-w-[240px] sm:min-w-[280px]">
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <BarChart2 className="w-4 h-4 text-emerald-400" />
                      <span>{msg.pollQuestion}</span>
                    </div>

                    <div className="space-y-1.5">
                      {msg.pollOptions.map((opt) => {
                        const totalVotes = msg.pollOptions!.reduce((acc, o) => acc + o.votes.length, 0);
                        const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                        const hasVoted = opt.votes.includes('You');

                        return (
                          <div
                            key={opt.id}
                            onClick={() => handleVote(msg.id, opt.id)}
                            className={`p-2 rounded-xl border relative overflow-hidden cursor-pointer transition ${
                              hasVoted
                                ? 'border-emerald-500 bg-emerald-500/10'
                                : isDark ? 'border-neutral-700 hover:border-neutral-500' : 'border-neutral-200 hover:border-neutral-400'
                            }`}
                          >
                            {/* Fill percentage bar */}
                            <div
                              style={{ width: `${pct}%` }}
                              className="absolute inset-y-0 left-0 bg-emerald-500/20 transition-all duration-300"
                            />

                            <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
                              <span>{opt.text}</span>
                              <span className="text-neutral-400">{opt.votes.length} ({pct}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Document */}
                {msg.type === 'document' && (
                  <div className={`flex items-center gap-3 p-2.5 rounded-xl ${isDark ? 'bg-black/20' : 'bg-neutral-100'} min-w-[220px]`}>
                    <div className="w-10 h-10 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs truncate">{msg.fileName || 'Document.pdf'}</div>
                      <div className="text-[10px] text-neutral-400">{msg.fileSize || '1.2 MB'}</div>
                    </div>
                    <button
                      onClick={() => alert(`Downloading ${msg.fileName}...`)}
                      className="p-1.5 rounded-full hover:bg-neutral-500/20 cursor-pointer"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* 5. Location Card */}
                {msg.type === 'location' && msg.locationData && (
                  <div className="rounded-xl overflow-hidden min-w-[220px] space-y-1.5">
                    <div className="h-32 w-full rounded-lg overflow-hidden relative">
                      <img
                        src={msg.locationData.mapImage || 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80'}
                        alt="Map preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <MapPin className="w-8 h-8 text-red-500 fill-red-500 drop-shadow-md animate-bounce" />
                      </div>
                    </div>
                    <div className="p-1">
                      <div className="font-bold text-xs">{msg.locationData.name}</div>
                      <div className="text-[11px] text-neutral-400 truncate">{msg.locationData.address}</div>
                    </div>
                  </div>
                )}

                {/* 6. Sticker */}
                {msg.type === 'sticker' && msg.mediaUrl && (
                  <div className="w-32 h-32 rounded-xl overflow-hidden my-1">
                    <img src={msg.mediaUrl} alt="Sticker" className="w-full h-full object-contain" />
                  </div>
                )}

                {/* 7. Text message content & Caption */}
                {(msg.content || msg.caption) && (
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-[13.5px]">
                    {msg.content || msg.caption}
                  </p>
                )}

                {/* Message Timestamp & Status Ticks */}
                <div className="flex items-center justify-end gap-1 text-[10px] mt-1 text-neutral-400 select-none">
                  {msg.isStarred && <Star className="w-3 h-3 text-amber-400 fill-current" />}
                  <span>{formatMessageTime(msg.timestamp)}</span>
                  {isMe && (
                    <span>
                      {msg.status === 'read' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                      ) : msg.status === 'delivered' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-neutral-400" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-neutral-400" />
                      )}
                    </span>
                  )}
                </div>

                {/* Message Reactions Bubbles */}
                {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                  <div className="absolute -bottom-3 right-2 flex items-center gap-0.5 bg-neutral-800/95 border border-neutral-700 rounded-full px-1.5 py-0.5 shadow-md text-[11px] z-10">
                    {Object.entries(msg.reactions).map(([emoji, users]) => {
                      const userList = users as string[];
                      return (
                        <span key={emoji} className="flex items-center gap-0.5 cursor-pointer" title={userList.join(', ')}>
                          <span>{emoji}</span>
                          {userList.length > 1 && <span className="text-[9px] text-neutral-400">{userList.length}</span>}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Hover / Click Message Action Bar */}
                <div className="hidden group-hover:flex items-center gap-1 absolute -top-8 right-2 bg-neutral-900/90 backdrop-blur-md border border-neutral-700/80 rounded-full px-2 py-1 shadow-xl z-20">
                  {['❤️', '👍', '😂', '😮', '😢', '🙏'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => onReactMessage(msg.id, emoji)}
                      className="hover:scale-125 transition active:scale-95 text-xs p-0.5 cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                  <button
                    onClick={() => setReplyingToMessage(msg)}
                    className="p-1 text-neutral-300 hover:text-emerald-400 cursor-pointer"
                    title="Reply"
                  >
                    <Reply className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onToggleStarMessage(msg.id)}
                    className="p-1 text-neutral-300 hover:text-amber-400 cursor-pointer"
                    title="Star"
                  >
                    <Star className={`w-3 h-3 ${msg.isStarred ? 'text-amber-400 fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => onDeleteMessage(msg.id)}
                    className="p-1 text-neutral-300 hover:text-red-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quoted Message Reply Banner */}
      {replyingToMessage && (
        <div className={`p-2.5 px-4 border-t flex items-center justify-between z-20 ${
          isDark ? 'bg-[#202c33] border-neutral-700' : 'bg-neutral-100 border-neutral-300'
        }`}>
          <div className="flex-1 border-l-4 border-emerald-500 pl-3">
            <div className="text-xs font-bold text-emerald-500">
              Replying to {replyingToMessage.senderName}
            </div>
            <div className="text-xs text-neutral-400 truncate">
              {replyingToMessage.content || replyingToMessage.caption || 'Media Attachment'}
            </div>
          </div>
          <button
            onClick={() => setReplyingToMessage(null)}
            className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attachment Menu Popup */}
      {showAttachmentMenu && (
        <div className={`absolute bottom-16 left-4 z-40 p-3 rounded-2xl shadow-2xl border ${
          isDark ? 'bg-[#202c33] border-neutral-700 text-white' : 'bg-white border-neutral-200 text-neutral-900'
        } grid grid-cols-3 gap-3 animate-in fade-in slide-in-from-bottom-3 duration-150 select-none`}>
          <label className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-500/10 cursor-pointer">
            <div className="w-11 h-11 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Photos</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          <label className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-500/10 cursor-pointer">
            <div className="w-11 h-11 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Document</span>
            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.zip"
              onChange={handleDocUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => {
              setShowAttachmentMenu(false);
              setShowPollModal(true);
            }}
            className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-500/10 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <BarChart2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Poll</span>
          </button>

          <button
            onClick={handleShareLocation}
            className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-neutral-500/10 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Location</span>
          </button>
        </div>
      )}

      {/* Emoji & Sticker Picker */}
      {showEmojiPicker && (
        <EmojiStickerPicker
          onSelectEmoji={(emoji) => setInputText((prev) => prev + emoji)}
          onSelectSticker={(url) => {
            sounds.playSent();
            onSendMessage({ type: 'sticker', mediaUrl: url, content: '' });
            setShowEmojiPicker(false);
          }}
          onClose={() => setShowEmojiPicker(false)}
          isDark={isDark}
        />
      )}

      {/* Input Bar */}
      <div className={`p-2.5 px-3 border-t z-30 flex items-center gap-2 ${
        isDark ? 'bg-[#202c33] border-neutral-700/60' : 'bg-[#f0f2f5] border-neutral-200'
      }`}>
        {isRecordingAudio ? (
          <AudioRecorder
            onSendVoiceNote={handleSendVoiceNote}
            onCancel={() => setIsRecordingAudio(false)}
            isDark={isDark}
          />
        ) : (
          <>
            {/* Emoji toggle */}
            <button
              id="emoji-picker-toggle-btn"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-2 rounded-full hover:bg-neutral-500/15 cursor-pointer ${
                showEmojiPicker ? 'text-emerald-500' : 'text-neutral-400'
              }`}
              title="Emojis & Stickers"
            >
              <Smile className="w-6 h-6" />
            </button>

            {/* Attachments button */}
            <button
              id="attachments-toggle-btn"
              onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
              className={`p-2 rounded-full hover:bg-neutral-500/15 cursor-pointer ${
                showAttachmentMenu ? 'text-emerald-500' : 'text-neutral-400'
              }`}
              title="Attach media or poll"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Text Input area */}
            <div className={`flex-1 flex items-center rounded-2xl px-3.5 py-2 ${
              isDark ? 'bg-[#2a3942] text-white' : 'bg-white text-neutral-900 shadow-xs'
            }`}>
              <textarea
                id="chat-message-input"
                rows={1}
                placeholder="Type a message"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent outline-none text-sm resize-none max-h-24 placeholder-neutral-400 leading-normal"
              />
            </div>

            {/* Mic vs Send Button */}
            {inputText.trim().length > 0 ? (
              <button
                id="send-message-btn"
                onClick={() => handleSendText()}
                className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition active:scale-95 cursor-pointer shrink-0"
                title="Send Message"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            ) : (
              <button
                id="mic-record-btn"
                onClick={() => setIsRecordingAudio(true)}
                className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition active:scale-95 cursor-pointer shrink-0"
                title="Record Voice Note"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Poll Creator Modal */}
      {showPollModal && (
        <PollModal
          onClose={() => setShowPollModal(false)}
          onCreatePoll={handleCreatePoll}
          isDark={isDark}
        />
      )}
    </div>
  );
};
