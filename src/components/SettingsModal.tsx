import React, { useState } from 'react';
import { X, Moon, Sun, Volume2, VolumeX, Shield, Lock, Palette, Database, HelpCircle, Check, Camera, Bell } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsModalProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onClose: () => void;
  isDark: boolean;
}

const WALLPAPER_PRESETS = [
  { id: 'default-dark', name: 'Doodle Dark', class: 'whatsapp-doodle-dark' },
  { id: 'default-light', name: 'Doodle Light', class: 'whatsapp-doodle-light' },
  { id: 'midnight', name: 'Midnight Emerald', class: 'whatsapp-doodle-midnight' },
  { id: 'solid-dark', name: 'Solid Slate', class: 'bg-[#0b141a]' },
  { id: 'solid-navy', name: 'Navy Blue', class: 'bg-[#101a23]' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  userProfile,
  onUpdateProfile,
  onClose,
  isDark,
}) => {
  const [activeSection, setActiveSection] = useState<'root' | 'profile' | 'chats' | 'privacy' | 'notifications'>('root');
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [aboutInput, setAboutInput] = useState(userProfile.about);
  const [avatarInput, setAvatarInput] = useState(userProfile.avatar);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        setAvatarInput(res);
        onUpdateProfile({ avatar: res });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    onUpdateProfile({
      name: nameInput.trim() || userProfile.name,
      about: aboutInput.trim() || userProfile.about,
      avatar: avatarInput,
    });
    setActiveSection('root');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md max-h-[85vh] rounded-3xl ${isDark ? 'bg-[#111b21] text-white border border-neutral-800' : 'bg-[#f0f2f5] text-neutral-900 border border-neutral-200'} shadow-2xl overflow-y-auto flex flex-col`}>
        {/* Header */}
        <div className={`sticky top-0 z-10 flex items-center justify-between p-4 ${isDark ? 'bg-[#111b21]' : 'bg-[#f0f2f5]'} border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
          <div className="flex items-center gap-3">
            {activeSection !== 'root' && (
              <button
                onClick={() => setActiveSection('root')}
                className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 cursor-pointer"
              >
                ← Back
              </button>
            )}
            <h3 className="font-bold text-base capitalize">
              {activeSection === 'root' ? 'Settings' : activeSection}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ROOT MAIN MENU */}
        {activeSection === 'root' && (
          <div className="p-4 space-y-4 pb-8">
            {/* User Profile Card */}
            <div
              onClick={() => setActiveSection('profile')}
              className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229] hover:bg-[#202c33]' : 'bg-white hover:bg-neutral-50'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} flex items-center gap-4 cursor-pointer transition shadow-sm`}
            >
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-16 h-16 rounded-full object-cover shadow border border-emerald-500/50"
              />
              <div className="flex-1">
                <h4 className="font-bold text-base">{userProfile.name}</h4>
                <p className="text-xs text-neutral-400 truncate max-w-[200px]">{userProfile.about}</p>
                <span className="text-[11px] text-emerald-500 font-medium">{userProfile.phone}</span>
              </div>
            </div>

            {/* Menu options */}
            <div className={`rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} divide-y ${isDark ? 'divide-neutral-800' : 'divide-neutral-100'} shadow-sm`}>
              <div
                onClick={() => setActiveSection('chats')}
                className="p-4 flex items-center gap-3.5 cursor-pointer hover:opacity-80"
              >
                <Palette className="w-5 h-5 text-emerald-500" />
                <div className="flex-1">
                  <div className="text-xs font-semibold">Chats & Wallpaper</div>
                  <div className="text-[11px] text-neutral-400">Theme, wallpaper, chat history</div>
                </div>
              </div>

              <div
                onClick={() => setActiveSection('privacy')}
                className="p-4 flex items-center gap-3.5 cursor-pointer hover:opacity-80"
              >
                <Lock className="w-5 h-5 text-emerald-500" />
                <div className="flex-1">
                  <div className="text-xs font-semibold">Privacy</div>
                  <div className="text-[11px] text-neutral-400">Last seen, read receipts, disappearing timer</div>
                </div>
              </div>

              <div
                onClick={() => setActiveSection('notifications')}
                className="p-4 flex items-center gap-3.5 cursor-pointer hover:opacity-80"
              >
                <Bell className="w-5 h-5 text-emerald-500" />
                <div className="flex-1">
                  <div className="text-xs font-semibold">Notifications</div>
                  <div className="text-[11px] text-neutral-400">Message tones, sounds & alerts</div>
                </div>
              </div>
            </div>

            <div className="text-center text-[11px] text-neutral-500 pt-4">
              WhatsApp for Web & Mobile • Version 2.26.1
            </div>
          </div>
        )}

        {/* PROFILE EDIT SECTION */}
        {activeSection === 'profile' && (
          <div className="p-5 space-y-5">
            <div className="flex flex-col items-center">
              <div className="relative group cursor-pointer">
                <img
                  src={avatarInput}
                  alt="Profile"
                  className="w-28 h-28 rounded-full object-cover border-2 border-emerald-500 shadow-xl"
                />
                <label className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer">
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-semibold">Change</span>
                  <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Your Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#182229] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                About
              </label>
              <input
                type="text"
                value={aboutInput}
                onChange={(e) => setAboutInput(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#182229] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
              />
            </div>

            <button
              onClick={handleSaveProfile}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg transition active:scale-95 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        )}

        {/* CHATS & THEMES SECTION */}
        {activeSection === 'chats' && (
          <div className="p-5 space-y-5">
            {/* Theme Toggle */}
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} space-y-3`}>
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Display Theme</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onUpdateProfile({ theme: 'dark' })}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer ${
                    userProfile.theme === 'dark'
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                      : isDark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-700'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Dark Mode</span>
                </button>

                <button
                  onClick={() => onUpdateProfile({ theme: 'light' })}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer ${
                    userProfile.theme === 'light'
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                      : isDark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-700'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>Light Mode</span>
                </button>
              </div>
            </div>

            {/* Chat Wallpaper presets */}
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} space-y-3`}>
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Chat Wallpaper</span>
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPER_PRESETS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => onUpdateProfile({ wallpaper: wp.id })}
                    className={`h-16 rounded-xl border-2 overflow-hidden flex items-end p-1.5 cursor-pointer relative ${
                      wp.class
                    } ${userProfile.wallpaper === wp.id ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-neutral-700'}`}
                  >
                    <span className="text-[10px] font-semibold bg-black/60 backdrop-blur-xs text-white px-1.5 py-0.5 rounded">
                      {wp.name}
                    </span>
                    {userProfile.wallpaper === wp.id && (
                      <Check className="w-3.5 h-3.5 text-emerald-400 absolute top-1.5 right-1.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Enter is send toggle */}
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} flex items-center justify-between`}>
              <div>
                <div className="text-xs font-semibold">Enter is send</div>
                <div className="text-[11px] text-neutral-400">Pressing Enter key will send your message</div>
              </div>
              <button
                onClick={() => onUpdateProfile({ enterIsSend: !userProfile.enterIsSend })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  userProfile.enterIsSend ? 'bg-emerald-600' : 'bg-neutral-600'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${userProfile.enterIsSend ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          </div>
        )}

        {/* PRIVACY SECTION */}
        {activeSection === 'privacy' && (
          <div className="p-5 space-y-4">
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} flex items-center justify-between`}>
              <div>
                <div className="text-xs font-semibold">Read receipts</div>
                <div className="text-[11px] text-neutral-400">If turned off, you won't send or receive read receipts (blue double ticks)</div>
              </div>
              <button
                onClick={() => onUpdateProfile({ readReceipts: !userProfile.readReceipts })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  userProfile.readReceipts ? 'bg-emerald-600' : 'bg-neutral-600'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${userProfile.readReceipts ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS SECTION */}
        {activeSection === 'notifications' && (
          <div className="p-5 space-y-4">
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                {userProfile.soundEnabled ? <Volume2 className="w-5 h-5 text-emerald-500" /> : <VolumeX className="w-5 h-5 text-neutral-400" />}
                <div>
                  <div className="text-xs font-semibold">Conversation tones</div>
                  <div className="text-[11px] text-neutral-400">Play sounds for incoming and outgoing messages</div>
                </div>
              </div>
              <button
                onClick={() => onUpdateProfile({ soundEnabled: !userProfile.soundEnabled })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  userProfile.soundEnabled ? 'bg-emerald-600' : 'bg-neutral-600'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${userProfile.soundEnabled ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
