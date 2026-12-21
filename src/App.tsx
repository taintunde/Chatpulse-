import React, { useState, useEffect } from 'react';
import { 
  initialUserProfile, 
  initialContacts, 
  initialMessages, 
  initialStatusUpdates, 
  initialCallRecords, 
  initialChannels 
} from './utils/mockData';
import { Contact, Message, StatusUpdate, CallRecord, Channel, UserProfile } from './types';
import { PhoneFrame } from './components/PhoneFrame';
import { ChatList } from './components/ChatList';
import { ChatView } from './components/ChatView';
import { StatusTab } from './components/StatusTab';
import { StatusViewer } from './components/StatusViewer';
import { CallsTab } from './components/CallsTab';
import { CallModal } from './components/CallModal';
import { CommunitiesTab } from './components/CommunitiesTab';
import { SettingsModal } from './components/SettingsModal';
import { NewChatModal } from './components/NewChatModal';
import { ContactInfoModal } from './components/ContactInfoModal';
import { MediaLightbox } from './components/MediaLightbox';
import { sounds } from './utils/soundEffects';
import { getSimulatedReply } from './utils/helpers';

export default function App() {
  // Global State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('whatsapp_user_profile');
    return saved ? JSON.parse(saved) : initialUserProfile;
  });

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('whatsapp_contacts');
    return saved ? JSON.parse(saved) : initialContacts;
  });

  const [messages, setMessages] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem('whatsapp_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>(() => {
    const saved = localStorage.getItem('whatsapp_status_updates');
    return saved ? JSON.parse(saved) : initialStatusUpdates;
  });

  const [myStatusUpdates, setMyStatusUpdates] = useState<StatusUpdate[]>([]);

  const [callRecords, setCallRecords] = useState<CallRecord[]>(() => {
    const saved = localStorage.getItem('whatsapp_calls');
    return saved ? JSON.parse(saved) : initialCallRecords;
  });

  const [channels, setChannels] = useState<Channel[]>(() => {
    const saved = localStorage.getItem('whatsapp_channels');
    return saved ? JSON.parse(saved) : initialChannels;
  });

  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'chats' | 'status' | 'communities' | 'calls' | 'settings'>('chats');
  const [activeContactId, setActiveContactId] = useState<string | null>('sarah-chen');
  const [isDeviceMode, setIsDeviceMode] = useState(true);

  // Modals & Overlays
  const [activeCall, setActiveCall] = useState<{ contact: Contact; type: 'voice' | 'video' } | null>(null);
  const [activeStatusViewer, setActiveStatusViewer] = useState<{ updates: StatusUpdate[]; index: number; isMyStatus?: boolean } | null>(null);
  const [activeLightboxMsg, setActiveLightboxMsg] = useState<Message | null>(null);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Persist sound preference
  useEffect(() => {
    sounds.isMuted = !userProfile.soundEnabled;
  }, [userProfile.soundEnabled]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('whatsapp_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('whatsapp_contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem('whatsapp_messages', JSON.stringify(messages));
  }, [messages]);

  const isDark = userProfile.theme === 'dark' || (userProfile.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const activeContact = contacts.find((c) => c.id === activeContactId) || null;

  // Send Message Handler with Auto-reply simulation
  const handleSendMessage = (msgPayload: Partial<Message>) => {
    if (!activeContactId) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      chatId: activeContactId,
      senderId: userProfile.id,
      senderName: userProfile.name,
      isMe: true,
      type: msgPayload.type || 'text',
      content: msgPayload.content || '',
      timestamp: new Date().toISOString(),
      status: 'sent',
      ...msgPayload,
    };

    setMessages((prev) => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), newMsg],
    }));

    // Update message status from sent -> delivered -> read
    setTimeout(() => {
      setMessages((prev) => {
        const list = prev[activeContactId] || [];
        return {
          ...prev,
          [activeContactId]: list.map((m) => m.id === newMsg.id ? { ...m, status: 'delivered' } : m),
        };
      });
    }, 600);

    setTimeout(() => {
      setMessages((prev) => {
        const list = prev[activeContactId] || [];
        return {
          ...prev,
          [activeContactId]: list.map((m) => m.id === newMsg.id ? { ...m, status: 'read' } : m),
        };
      });
    }, 1200);

    // Trigger Simulated Typing and Contextual Auto-Response
    const currentContact = contacts.find((c) => c.id === activeContactId);
    if (!currentContact) return;

    const replyData = getSimulatedReply(
      currentContact.id,
      currentContact.name,
      msgPayload.content || msgPayload.caption || ''
    );

    // Set typing status after short delay
    setTimeout(() => {
      setContacts((prev) =>
        prev.map((c) => (c.id === activeContactId ? { ...c, isTyping: true } : c))
      );
    }, 800);

    // Send the simulated reply
    setTimeout(() => {
      setContacts((prev) =>
        prev.map((c) => (c.id === activeContactId ? { ...c, isTyping: false, isOnline: true } : c))
      );

      const incomingMsg: Message = {
        id: `msg-in-${Date.now()}`,
        chatId: activeContactId,
        senderId: currentContact.id,
        senderName: currentContact.name,
        senderAvatar: currentContact.avatar,
        isMe: false,
        type: replyData.type || 'text',
        content: replyData.text || '',
        mediaUrl: replyData.mediaUrl,
        audioDuration: replyData.audioDuration,
        timestamp: new Date().toISOString(),
        status: 'delivered',
      };

      setMessages((prev) => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), incomingMsg],
      }));

      sounds.playReceived();
    }, replyData.delayMs + 1000);
  };

  // Vote on Poll
  const handleVotePoll = (messageId: string, optionId: string) => {
    if (!activeContactId) return;

    setMessages((prev) => {
      const list = prev[activeContactId] || [];
      return {
        ...prev,
        [activeContactId]: list.map((m) => {
          if (m.id !== messageId || !m.pollOptions) return m;

          const updatedOptions = m.pollOptions.map((opt) => {
            const hasVoted = opt.votes.includes('You');
            if (opt.id === optionId) {
              return {
                ...opt,
                votes: hasVoted ? opt.votes.filter((v) => v !== 'You') : [...opt.votes, 'You'],
              };
            }
            if (!m.allowMultipleAnswers) {
              return {
                ...opt,
                votes: opt.votes.filter((v) => v !== 'You'),
              };
            }
            return opt;
          });

          return { ...m, pollOptions: updatedOptions };
        }),
      };
    });
  };

  // React with Emoji
  const handleReactMessage = (messageId: string, emoji: string) => {
    if (!activeContactId) return;

    setMessages((prev) => {
      const list = prev[activeContactId] || [];
      return {
        ...prev,
        [activeContactId]: list.map((m) => {
          if (m.id !== messageId) return m;
          const currentReactions = { ...(m.reactions || {}) };
          const usersForEmoji = currentReactions[emoji] || [];

          if (usersForEmoji.includes('You')) {
            // Remove reaction
            const nextUsers = usersForEmoji.filter((u) => u !== 'You');
            if (nextUsers.length === 0) {
              delete currentReactions[emoji];
            } else {
              currentReactions[emoji] = nextUsers;
            }
          } else {
            // Add reaction
            currentReactions[emoji] = [...usersForEmoji, 'You'];
          }

          return { ...m, reactions: currentReactions };
        }),
      };
    });
  };

  // Delete message
  const handleDeleteMessage = (messageId: string) => {
    if (!activeContactId) return;
    setMessages((prev) => ({
      ...prev,
      [activeContactId]: (prev[activeContactId] || []).filter((m) => m.id !== messageId),
    }));
  };

  // Toggle Star message
  const handleToggleStarMessage = (messageId: string) => {
    if (!activeContactId) return;
    setMessages((prev) => ({
      ...prev,
      [activeContactId]: (prev[activeContactId] || []).map((m) =>
        m.id === messageId ? { ...m, isStarred: !m.isStarred } : m
      ),
    }));
  };

  // Start Call
  const handleStartCall = (contact: Contact, type: 'voice' | 'video') => {
    setActiveCall({ contact, type });

    // Add to call log
    const newRecord: CallRecord = {
      id: `call-${Date.now()}`,
      contactId: contact.id,
      contactName: contact.name,
      contactAvatar: contact.avatar,
      type,
      direction: 'outgoing',
      timestamp: 'Just now',
    };
    setCallRecords((prev) => [newRecord, ...prev]);
  };

  // Status Actions
  const handleAddStatus = (newStatus: StatusUpdate) => {
    setMyStatusUpdates((prev) => [newStatus, ...prev]);
    setStatusUpdates((prev) => [newStatus, ...prev]);
  };

  const handleReplyToStatus = (userId: string, replyText: string) => {
    setActiveContactId(userId);
    setActiveTab('chats');
    handleSendMessage({ content: replyText, type: 'text' });
  };

  // Follow/Like Channel
  const handleToggleFollowChannel = (channelId: string) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, isFollowing: !c.isFollowing } : c))
    );
  };

  const handleLikeChannelPost = (channelId: string) => {
    setChannels((prev) =>
      prev.map((c) => {
        if (c.id !== channelId || !c.recentPost) return c;
        return {
          ...c,
          recentPost: {
            ...c.recentPost,
            likesCount: c.recentPost.likesCount + 1,
          },
        };
      })
    );
  };

  // Create Group
  const handleCreateGroup = (name: string, selectedContactIds: string[]) => {
    const memberContacts = contacts.filter((c) => selectedContactIds.includes(c.id));
    const newGroupContact: Contact = {
      id: `group-${Date.now()}`,
      name,
      phone: `group-${Date.now()}`,
      avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=80',
      about: `Group created with ${memberContacts.map((m) => m.name).join(', ')}`,
      isOnline: true,
      lastSeen: `${memberContacts.length + 1} members`,
      isGroup: true,
      groupMembers: [...memberContacts.map((m) => m.name), 'You'],
      unreadCount: 0,
      isPinned: false,
    };

    setContacts((prev) => [newGroupContact, ...prev]);
    setActiveContactId(newGroupContact.id);
    setActiveTab('chats');
  };

  // Add Contact
  const handleAddNewContact = (name: string, phone: string, about: string) => {
    const newContact: Contact = {
      id: `contact-${Date.now()}`,
      name,
      phone,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 50000000)}?w=400&auto=format&fit=crop&q=80`,
      about: about || 'Hey there! I am using WhatsApp.',
      isOnline: false,
      lastSeen: 'recently',
      unreadCount: 0,
    };

    setContacts((prev) => [newContact, ...prev]);
    setActiveContactId(newContact.id);
    setActiveTab('chats');
  };

  // Clear Chat
  const handleClearChat = (contactId: string) => {
    setMessages((prev) => ({
      ...prev,
      [contactId]: [],
    }));
  };

  const unreadStatusCount = statusUpdates.filter((s) => !s.isViewed).length;
  const unreadCallsCount = callRecords.filter((c) => c.direction === 'missed').length;

  return (
    <PhoneFrame
      isDeviceMode={isDeviceMode}
      onToggleDeviceMode={() => setIsDeviceMode(!isDeviceMode)}
      isDark={isDark}
    >
      {/* Desktop side-by-side mode vs Mobile responsive single view */}
      {!isDeviceMode ? (
        /* Full Desktop WhatsApp Web Layout */
        <div className="flex-1 w-full h-full flex overflow-hidden">
          {/* Left Sidebar (ChatList, Status, Calls, etc.) */}
          <div className="w-[360px] md:w-[420px] h-full shrink-0 border-r border-neutral-800 flex flex-col">
            {activeTab === 'chats' && (
              <ChatList
                contacts={contacts}
                messages={messages}
                activeContactId={activeContactId}
                activeTab={activeTab}
                unreadStatusCount={unreadStatusCount}
                unreadCallsCount={unreadCallsCount}
                onSelectContact={(c) => {
                  setActiveContactId(c.id);
                  setContacts((prev) =>
                    prev.map((item) => (item.id === c.id ? { ...item, unreadCount: 0 } : item))
                  );
                }}
                onTabChange={setActiveTab}
                onOpenNewChat={() => setShowNewChatModal(true)}
                onOpenSettings={() => setShowSettingsModal(true)}
                onTogglePin={(id) =>
                  setContacts((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c))
                  )
                }
                onToggleMute={(id) =>
                  setContacts((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, isMuted: !c.isMuted } : c))
                  )
                }
                isDark={isDark}
              />
            )}

            {activeTab === 'status' && (
              <div className="flex-1 flex flex-col h-full">
                <div className={`p-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                  <h2 className="font-bold text-lg">Status</h2>
                  <button onClick={() => setActiveTab('chats')} className="text-xs text-emerald-500 font-semibold cursor-pointer">
                    Back to chats
                  </button>
                </div>
                <StatusTab
                  myStatusUpdates={myStatusUpdates}
                  statusUpdates={statusUpdates}
                  userProfile={userProfile}
                  onOpenStatusViewer={(updates, idx, isMy) => setActiveStatusViewer({ updates, index: idx, isMyStatus: isMy })}
                  onAddStatus={handleAddStatus}
                  isDark={isDark}
                />
              </div>
            )}

            {activeTab === 'communities' && (
              <div className="flex-1 flex flex-col h-full">
                <div className={`p-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                  <h2 className="font-bold text-lg">Communities & Channels</h2>
                  <button onClick={() => setActiveTab('chats')} className="text-xs text-emerald-500 font-semibold cursor-pointer">
                    Back to chats
                  </button>
                </div>
                <CommunitiesTab
                  channels={channels}
                  onToggleFollow={handleToggleFollowChannel}
                  onLikePost={handleLikeChannelPost}
                  isDark={isDark}
                />
              </div>
            )}

            {activeTab === 'calls' && (
              <div className="flex-1 flex flex-col h-full">
                <div className={`p-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                  <h2 className="font-bold text-lg">Calls</h2>
                  <button onClick={() => setActiveTab('chats')} className="text-xs text-emerald-500 font-semibold cursor-pointer">
                    Back to chats
                  </button>
                </div>
                <CallsTab
                  callRecords={callRecords}
                  contacts={contacts}
                  onStartCall={handleStartCall}
                  onClearCalls={() => setCallRecords([])}
                  isDark={isDark}
                />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="flex-1 flex flex-col h-full">
                <div className={`p-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                  <h2 className="font-bold text-lg">Settings</h2>
                  <button onClick={() => setActiveTab('chats')} className="text-xs text-emerald-500 font-semibold cursor-pointer">
                    Back to chats
                  </button>
                </div>
                <SettingsModal
                  userProfile={userProfile}
                  onUpdateProfile={(p) => setUserProfile((prev) => ({ ...prev, ...p }))}
                  onClose={() => setActiveTab('chats')}
                  isDark={isDark}
                />
              </div>
            )}
          </div>

          {/* Right Main Chat View */}
          <div className="flex-1 h-full flex flex-col bg-[#0b141a]">
            {activeContact ? (
              <ChatView
                contact={activeContact}
                messages={messages[activeContact.id] || []}
                userProfile={userProfile}
                onBack={() => setActiveContactId(null)}
                onSendMessage={handleSendMessage}
                onVotePoll={handleVotePoll}
                onReactMessage={handleReactMessage}
                onDeleteMessage={handleDeleteMessage}
                onToggleStarMessage={handleToggleStarMessage}
                onStartCall={handleStartCall}
                onOpenContactInfo={() => setShowContactInfo(true)}
                onOpenLightbox={(m) => setActiveLightboxMsg(m)}
                isDark={isDark}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-neutral-400 space-y-4">
                <div className="w-24 h-24 rounded-full bg-emerald-600/10 flex items-center justify-center text-emerald-500">
                  <img
                    src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2325D366'><path d='M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z'/></svg>"
                    alt="WhatsApp"
                    className="w-14 h-14"
                  />
                </div>
                <h3 className="text-xl font-bold text-white">WhatsApp Web</h3>
                <p className="text-sm max-w-sm">
                  Send and receive messages with your contacts. Switch to any conversation from the left sidebar.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mobile Smartphone Mockup View */
        <div className="flex-1 w-full h-full flex flex-col overflow-hidden relative">
          {activeTab === 'chats' && (
            activeContact ? (
              <ChatView
                contact={activeContact}
                messages={messages[activeContact.id] || []}
                userProfile={userProfile}
                onBack={() => setActiveContactId(null)}
                onSendMessage={handleSendMessage}
                onVotePoll={handleVotePoll}
                onReactMessage={handleReactMessage}
                onDeleteMessage={handleDeleteMessage}
                onToggleStarMessage={handleToggleStarMessage}
                onStartCall={handleStartCall}
                onOpenContactInfo={() => setShowContactInfo(true)}
                onOpenLightbox={(m) => setActiveLightboxMsg(m)}
                isDark={isDark}
              />
            ) : (
              <ChatList
                contacts={contacts}
                messages={messages}
                activeContactId={activeContactId}
                activeTab={activeTab}
                unreadStatusCount={unreadStatusCount}
                unreadCallsCount={unreadCallsCount}
                onSelectContact={(c) => {
                  setActiveContactId(c.id);
                  setContacts((prev) =>
                    prev.map((item) => (item.id === c.id ? { ...item, unreadCount: 0 } : item))
                  );
                }}
                onTabChange={setActiveTab}
                onOpenNewChat={() => setShowNewChatModal(true)}
                onOpenSettings={() => setShowSettingsModal(true)}
                onTogglePin={(id) =>
                  setContacts((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c))
                  )
                }
                onToggleMute={(id) =>
                  setContacts((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, isMuted: !c.isMuted } : c))
                  )
                }
                isDark={isDark}
              />
            )
          )}

          {activeTab === 'status' && (
            <div className="flex-1 flex flex-col h-full">
              <div className={`p-3.5 px-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                <h2 className="font-bold text-lg text-emerald-500">Updates</h2>
              </div>
              <StatusTab
                myStatusUpdates={myStatusUpdates}
                statusUpdates={statusUpdates}
                userProfile={userProfile}
                onOpenStatusViewer={(updates, idx, isMy) => setActiveStatusViewer({ updates, index: idx, isMyStatus: isMy })}
                onAddStatus={handleAddStatus}
                isDark={isDark}
              />
            </div>
          )}

          {activeTab === 'communities' && (
            <div className="flex-1 flex flex-col h-full">
              <div className={`p-3.5 px-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                <h2 className="font-bold text-lg text-emerald-500">Communities</h2>
              </div>
              <CommunitiesTab
                channels={channels}
                onToggleFollow={handleToggleFollowChannel}
                onLikePost={handleLikeChannelPost}
                isDark={isDark}
              />
            </div>
          )}

          {activeTab === 'calls' && (
            <div className="flex-1 flex flex-col h-full">
              <div className={`p-3.5 px-4 border-b ${isDark ? 'bg-[#111b21] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'} flex items-center justify-between`}>
                <h2 className="font-bold text-lg text-emerald-500">Calls</h2>
              </div>
              <CallsTab
                callRecords={callRecords}
                contacts={contacts}
                onStartCall={handleStartCall}
                onClearCalls={() => setCallRecords([])}
                isDark={isDark}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <SettingsModal
              userProfile={userProfile}
              onUpdateProfile={(p) => setUserProfile((prev) => ({ ...prev, ...p }))}
              onClose={() => setActiveTab('chats')}
              isDark={isDark}
            />
          )}
        </div>
      )}

      {/* CALL MODAL */}
      {activeCall && (
        <CallModal
          contact={activeCall.contact}
          type={activeCall.type}
          onEndCall={() => setActiveCall(null)}
          isDark={isDark}
        />
      )}

      {/* STATUS STORY VIEWER */}
      {activeStatusViewer && (
        <StatusViewer
          statusList={activeStatusViewer.updates}
          initialIndex={activeStatusViewer.index}
          onClose={() => setActiveStatusViewer(null)}
          onReplyToStatus={handleReplyToStatus}
          isMyStatus={activeStatusViewer.isMyStatus}
        />
      )}

      {/* MEDIA LIGHTBOX */}
      {activeLightboxMsg && (
        <MediaLightbox
          message={activeLightboxMsg}
          onClose={() => setActiveLightboxMsg(null)}
          onDelete={handleDeleteMessage}
          onToggleStar={handleToggleStarMessage}
        />
      )}

      {/* CONTACT INFO MODAL */}
      {showContactInfo && activeContact && (
        <ContactInfoModal
          contact={activeContact}
          messages={messages[activeContact.id] || []}
          onClose={() => setShowContactInfo(false)}
          onStartCall={handleStartCall}
          onToggleMute={(id) =>
            setContacts((prev) =>
              prev.map((c) => (c.id === id ? { ...c, isMuted: !c.isMuted } : c))
            )
          }
          onSetDisappearingTimer={(id, secs) =>
            setContacts((prev) =>
              prev.map((c) => (c.id === id ? { ...c, disappearingTimer: secs } : c))
            )
          }
          onClearChat={handleClearChat}
          isDark={isDark}
        />
      )}

      {/* NEW CHAT MODAL */}
      {showNewChatModal && (
        <NewChatModal
          contacts={contacts}
          onSelectContact={(c) => {
            setActiveContactId(c.id);
            setActiveTab('chats');
          }}
          onCreateGroup={handleCreateGroup}
          onAddNewContact={handleAddNewContact}
          onClose={() => setShowNewChatModal(false)}
          isDark={isDark}
        />
      )}

      {/* SETTINGS MODAL */}
      {showSettingsModal && (
        <SettingsModal
          userProfile={userProfile}
          onUpdateProfile={(p) => setUserProfile((prev) => ({ ...prev, ...p }))}
          onClose={() => setShowSettingsModal(false)}
          isDark={isDark}
        />
      )}
    </PhoneFrame>
  );
}
