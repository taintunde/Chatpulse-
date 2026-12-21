import React, { useState } from 'react';
import { Phone, Video, PhoneIncoming, PhoneOutgoing, PhoneMissed, Link2, Plus, Trash2 } from 'lucide-react';
import { CallRecord, Contact } from '../types';

interface CallsTabProps {
  callRecords: CallRecord[];
  contacts: Contact[];
  onStartCall: (contact: Contact, type: 'voice' | 'video') => void;
  onClearCalls?: () => void;
  isDark: boolean;
}

export const CallsTab: React.FC<CallsTabProps> = ({
  callRecords,
  contacts,
  onStartCall,
  onClearCalls,
  isDark,
}) => {
  const [showLinkToast, setShowLinkToast] = useState(false);

  const handleCreateCallLink = () => {
    const fakeLink = `https://call.whatsapp.com/meet/${Math.random().toString(36).substring(2, 9)}`;
    navigator.clipboard?.writeText(fakeLink);
    setShowLinkToast(true);
    setTimeout(() => setShowLinkToast(false), 2500);
  };

  const getContactForRecord = (record: CallRecord): Contact => {
    const found = contacts.find((c) => c.id === record.contactId);
    if (found) return found;
    return {
      id: record.contactId,
      name: record.contactName,
      phone: '+1 (555) 000-0000',
      avatar: record.contactAvatar,
      about: 'Hey there! I am using WhatsApp.',
      isOnline: false,
      lastSeen: 'recently',
      unreadCount: 0,
    };
  };

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-[#111b21] text-neutral-100' : 'bg-[#f0f2f5] text-neutral-900'} select-none pb-20`}>
      {/* Create Call Link banner */}
      <div className={`p-4 ${isDark ? 'bg-[#111b21]' : 'bg-white'} border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
        <div
          onClick={handleCreateCallLink}
          className="flex items-center gap-3.5 cursor-pointer hover:opacity-90 transition"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-md">
            <Link2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">Create call link</h4>
            <p className="text-xs text-neutral-400">Share a link for your WhatsApp call</p>
          </div>
        </div>

        {showLinkToast && (
          <div className="mt-3 p-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl text-center shadow-lg animate-in fade-in">
            Call link copied to clipboard! Share it with friends.
          </div>
        )}
      </div>

      {/* Recent Calls header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Recent</span>
        {onClearCalls && callRecords.length > 0 && (
          <button
            onClick={onClearCalls}
            className="text-xs text-neutral-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear log</span>
          </button>
        )}
      </div>

      {/* Call list */}
      <div className={`divide-y ${isDark ? 'bg-[#111b21] divide-neutral-800/60' : 'bg-white divide-neutral-100'}`}>
        {callRecords.map((call) => {
          const contact = getContactForRecord(call);
          const isMissed = call.direction === 'missed';

          return (
            <div
              key={call.id}
              className={`p-3.5 px-4 flex items-center justify-between transition ${isDark ? 'hover:bg-neutral-800/40' : 'hover:bg-neutral-50'}`}
            >
              <div className="flex items-center gap-3.5 flex-1">
                <img
                  src={call.contactAvatar}
                  alt={call.contactName}
                  className="w-12 h-12 rounded-full object-cover shadow-sm"
                />

                <div>
                  <h4 className={`font-semibold text-sm ${isMissed ? 'text-red-400' : ''}`}>
                    {call.contactName}
                  </h4>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-0.5">
                    {call.direction === 'incoming' && <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500" />}
                    {call.direction === 'outgoing' && <PhoneOutgoing className="w-3.5 h-3.5 text-emerald-500" />}
                    {call.direction === 'missed' && <PhoneMissed className="w-3.5 h-3.5 text-red-500" />}
                    <span>{call.timestamp}</span>
                    {call.duration && <span>• {call.duration}</span>}
                  </div>
                </div>
              </div>

              {/* Call Action Button */}
              <button
                onClick={() => onStartCall(contact, call.type)}
                className={`p-2.5 rounded-full cursor-pointer transition ${
                  isDark ? 'hover:bg-neutral-800 text-emerald-500' : 'hover:bg-neutral-100 text-emerald-600'
                }`}
                title={`Call ${call.contactName}`}
              >
                {call.type === 'video' ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
