import React, { useState } from 'react';
import { X, Users, UserPlus, Search, Check } from 'lucide-react';
import { Contact } from '../types';

interface NewChatModalProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
  onCreateGroup: (name: string, selectedContactIds: string[]) => void;
  onAddNewContact: (name: string, phone: string, about: string) => void;
  onClose: () => void;
  isDark: boolean;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({
  contacts,
  onSelectContact,
  onCreateGroup,
  onAddNewContact,
  onClose,
  isDark,
}) => {
  const [mode, setMode] = useState<'list' | 'new-group' | 'new-contact'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Group state
  const [groupName, setGroupName] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);

  // New Contact state
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactAbout, setNewContactAbout] = useState('Hey there! I am using WhatsApp.');

  const filteredContacts = contacts.filter((c) =>
    !c.isGroup && c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSelectGroupMember = (id: string) => {
    if (selectedContactIds.includes(id)) {
      setSelectedContactIds(selectedContactIds.filter((cid) => cid !== id));
    } else {
      setSelectedContactIds([...selectedContactIds, id]);
    }
  };

  const handleFinishGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedContactIds.length === 0) return;
    onCreateGroup(groupName.trim(), selectedContactIds);
    onClose();
  };

  const handleFinishContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    onAddNewContact(newContactName.trim(), newContactPhone.trim(), newContactAbout.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md max-h-[85vh] rounded-3xl ${isDark ? 'bg-[#111b21] text-white border border-neutral-800' : 'bg-[#f0f2f5] text-neutral-900 border border-neutral-200'} shadow-2xl overflow-hidden flex flex-col`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-neutral-800 bg-[#111b21]' : 'border-neutral-200 bg-white'}`}>
          <div className="flex items-center gap-3">
            {mode !== 'list' && (
              <button
                onClick={() => setMode('list')}
                className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 cursor-pointer"
              >
                ← Back
              </button>
            )}
            <h3 className="font-bold text-base">
              {mode === 'list' ? 'New chat' : mode === 'new-group' ? 'New group' : 'New contact'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LIST MODE */}
        {mode === 'list' && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Search Input */}
            <div className={`p-3 border-b ${isDark ? 'border-neutral-800 bg-[#111b21]' : 'border-neutral-200 bg-white'}`}>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-[#202c33]' : 'bg-neutral-100'} text-xs`}>
                <Search className="w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search name or number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent outline-none text-inherit placeholder-neutral-400"
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className={`divide-y ${isDark ? 'bg-[#111b21] divide-neutral-800' : 'bg-white divide-neutral-100'} border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
              <div
                onClick={() => setMode('new-group')}
                className="p-3.5 px-4 flex items-center gap-3.5 cursor-pointer hover:opacity-80 transition"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                  <Users className="w-5 h-5" />
                </div>
                <span className="font-semibold text-sm">New group</span>
              </div>

              <div
                onClick={() => setMode('new-contact')}
                className="p-3.5 px-4 flex items-center gap-3.5 cursor-pointer hover:opacity-80 transition"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="font-semibold text-sm">New contact</span>
              </div>
            </div>

            {/* Contacts list */}
            <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Contacts on WhatsApp
            </div>

            <div className={`flex-1 divide-y ${isDark ? 'bg-[#111b21] divide-neutral-800/60' : 'bg-white divide-neutral-100'}`}>
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => {
                    onSelectContact(contact);
                    onClose();
                  }}
                  className={`p-3.5 px-4 flex items-center gap-3.5 cursor-pointer transition ${isDark ? 'hover:bg-neutral-800/40' : 'hover:bg-neutral-50'}`}
                >
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate">{contact.name}</h4>
                    <p className="text-xs text-neutral-400 truncate">{contact.about}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEW GROUP MODE */}
        {mode === 'new-group' && (
          <form onSubmit={handleFinishGroup} className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Group Subject
              </label>
              <input
                type="text"
                placeholder="Provide a group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#202c33] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                Add Participants ({selectedContactIds.length})
              </label>
              <div className={`rounded-xl border ${isDark ? 'bg-[#182229] border-neutral-800 divide-neutral-800' : 'bg-white border-neutral-200 divide-neutral-100'} divide-y max-h-56 overflow-y-auto`}>
                {contacts.filter(c => !c.isGroup).map((c) => {
                  const isSelected = selectedContactIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => toggleSelectGroupMember(c.id)}
                      className={`p-3 flex items-center justify-between cursor-pointer transition ${isSelected ? 'bg-emerald-500/10' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <img src={c.avatar} alt={c.name} className="w-9 h-9 rounded-full object-cover" />
                        <span className="text-xs font-semibold">{c.name}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-neutral-500'}`}>
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={!groupName.trim() || selectedContactIds.length === 0}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer mt-auto"
            >
              Create Group
            </button>
          </form>
        )}

        {/* NEW CONTACT MODE */}
        {mode === 'new-contact' && (
          <form onSubmit={handleFinishContact} className="flex-1 flex flex-col p-4 space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jordan Smith"
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#202c33] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="e.g. +1 (555) 123-4567"
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#202c33] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                About / Status
              </label>
              <input
                type="text"
                value={newContactAbout}
                onChange={(e) => setNewContactAbout(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#202c33] border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
              />
            </div>

            <button
              type="submit"
              disabled={!newContactName.trim() || !newContactPhone.trim()}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer mt-auto"
            >
              Save Contact
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
