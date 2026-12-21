export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export type MessageType = 
  | 'text' 
  | 'image' 
  | 'video' 
  | 'audio' 
  | 'voice_note' 
  | 'document' 
  | 'location' 
  | 'contact' 
  | 'poll' 
  | 'sticker';

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // array of user names / IDs who voted
}

export interface LocationData {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  mapImage?: string;
}

export interface SharedContactData {
  name: string;
  phone: string;
  avatar?: string;
  organization?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  isMe: boolean;
  type: MessageType;
  content: string;
  timestamp: string; // ISO or formatted
  status: MessageStatus;
  
  // Media fields
  mediaUrl?: string;
  thumbnailUrl?: string;
  caption?: string;
  fileName?: string;
  fileSize?: string;
  fileMime?: string;
  
  // Audio & Voice note
  audioDuration?: number; // seconds
  audioWaveform?: number[]; // normalized heights 0..100
  
  // Interactive Poll
  pollQuestion?: string;
  pollOptions?: PollOption[];
  allowMultipleAnswers?: boolean;
  
  // Location & Contact
  locationData?: LocationData;
  contactData?: SharedContactData;
  
  // Reply chain & Forwarding
  replyTo?: {
    id: string;
    senderName: string;
    content: string;
    type: MessageType;
    mediaUrl?: string;
  };
  isForwarded?: boolean;
  
  // Reactions & Flags
  reactions?: Record<string, string[]>; // { '❤️': ['You', 'Alex'] }
  isStarred?: boolean;
  isPinned?: boolean;
  isDeleted?: boolean;
  deletedFor?: 'everyone' | 'me';
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  about: string;
  isOnline: boolean;
  lastSeen: string;
  isTyping?: boolean;
  isGroup?: boolean;
  groupMembers?: string[];
  isMuted?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  unreadCount: number;
  isAi?: boolean;
  disappearingTimer?: number; // 0 = off, 86400 = 24h, 604800 = 7d, 7776000 = 90d
  wallpaper?: string;
  customStatus?: string;
}

export interface StatusUpdate {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  timestamp: string;
  type: 'image' | 'text' | 'video';
  mediaUrl?: string;
  textCaption?: string;
  backgroundColor?: string;
  textColor?: string;
  fontFamily?: string;
  viewsCount: number;
  viewers?: { name: string; avatar: string; time: string }[];
  isViewed?: boolean;
}

export interface CallRecord {
  id: string;
  contactId: string;
  contactName: string;
  contactAvatar: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: string;
  duration?: string;
}

export interface Channel {
  id: string;
  name: string;
  avatar: string;
  verified: boolean;
  category: string;
  followersCount: string;
  description: string;
  recentPost: {
    text: string;
    imageUrl?: string;
    timestamp: string;
    likesCount: number;
  };
  isFollowing: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  about: string;
  wallpaper: string;
  wallpaperBrightness: number;
  theme: 'dark' | 'light' | 'system';
  soundEnabled: boolean;
  readReceipts: boolean;
  enterIsSend: boolean;
  lastSeenPrivacy: 'everyone' | 'contacts' | 'nobody';
  defaultDisappearingTimer: number; // in seconds
}
