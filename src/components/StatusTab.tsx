import React, { useState } from 'react';
import { Plus, Camera, Type, Image as ImageIcon, Sparkles, X, Check } from 'lucide-react';
import { StatusUpdate, UserProfile } from '../types';

interface StatusTabProps {
  myStatusUpdates: StatusUpdate[];
  statusUpdates: StatusUpdate[];
  userProfile: UserProfile;
  onOpenStatusViewer: (updates: StatusUpdate[], index: number, isMyStatus?: boolean) => void;
  onAddStatus: (status: StatusUpdate) => void;
  isDark: boolean;
}

const COLOR_PALETTES = [
  '#075e54',
  '#128c7e',
  '#7c3aed',
  '#db2777',
  '#ea580c',
  '#0284c7',
  '#16a34a',
  '#27272a',
];

export const StatusTab: React.FC<StatusTabProps> = ({
  myStatusUpdates,
  statusUpdates,
  userProfile,
  onOpenStatusViewer,
  onAddStatus,
  isDark,
}) => {
  const [showCreator, setShowCreator] = useState(false);
  const [creatorType, setCreatorType] = useState<'text' | 'image'>('text');
  const [textContent, setTextContent] = useState('');
  const [selectedBg, setSelectedBg] = useState('#075e54');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageCaption, setImageCaption] = useState('');

  const recentUpdates = statusUpdates.filter((s) => !s.isViewed);
  const viewedUpdates = statusUpdates.filter((s) => s.isViewed);

  const handlePostStatus = () => {
    if (creatorType === 'text' && !textContent.trim()) return;
    if (creatorType === 'image' && !imagePreview) return;

    const newStatus: StatusUpdate = {
      id: `status-${Date.now()}`,
      userId: userProfile.id,
      userName: 'My Status',
      userAvatar: userProfile.avatar,
      timestamp: 'Just now',
      type: creatorType,
      mediaUrl: creatorType === 'image' ? imagePreview || '' : undefined,
      textCaption: creatorType === 'text' ? textContent.trim() : imageCaption.trim(),
      backgroundColor: creatorType === 'text' ? selectedBg : undefined,
      textColor: '#ffffff',
      viewsCount: 0,
      isViewed: false,
    };

    onAddStatus(newStatus);
    setShowCreator(false);
    setTextContent('');
    setImagePreview(null);
    setImageCaption('');
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-[#111b21] text-neutral-100' : 'bg-[#f0f2f5] text-neutral-900'} select-none pb-20`}>
      {/* My Status Section */}
      <div className={`p-4 ${isDark ? 'bg-[#111b21]' : 'bg-white'} border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
        <div className="flex items-center justify-between">
          <div
            onClick={() => {
              if (myStatusUpdates.length > 0) {
                onOpenStatusViewer(myStatusUpdates, 0, true);
              } else {
                setShowCreator(true);
              }
            }}
            className="flex items-center gap-3.5 flex-1 cursor-pointer"
          >
            <div className="relative">
              <div className={`w-14 h-14 rounded-full p-0.5 ${myStatusUpdates.length > 0 ? 'border-2 border-emerald-500' : ''}`}>
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCreator(true);
                }}
                className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-600 border-2 border-neutral-900 text-white flex items-center justify-center cursor-pointer shadow"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <h4 className="font-semibold text-sm">My Status</h4>
              <p className="text-xs text-neutral-400">
                {myStatusUpdates.length > 0
                  ? `${myStatusUpdates.length} update${myStatusUpdates.length > 1 ? 's' : ''} • Tap to view`
                  : 'Tap to add status update'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCreatorType('text');
                setShowCreator(true);
              }}
              className={`p-2.5 rounded-full cursor-pointer transition ${isDark ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'}`}
              title="Create Text Status"
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setCreatorType('image');
                setShowCreator(true);
              }}
              className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition shadow-md"
              title="Upload Media Status"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Updates */}
      {recentUpdates.length > 0 && (
        <div className="mt-2">
          <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-400">
            Recent updates
          </div>
          <div className={`divide-y ${isDark ? 'bg-[#111b21] divide-neutral-800/60' : 'bg-white divide-neutral-100'}`}>
            {recentUpdates.map((status, idx) => (
              <div
                key={status.id}
                onClick={() => onOpenStatusViewer(recentUpdates, idx, false)}
                className={`p-3.5 px-4 flex items-center gap-3.5 cursor-pointer transition ${isDark ? 'hover:bg-neutral-800/40' : 'hover:bg-neutral-50'}`}
              >
                <div className="w-13 h-13 rounded-full p-[2.5px] border-2 border-emerald-500">
                  <img
                    src={status.userAvatar}
                    alt={status.userName}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{status.userName}</div>
                  <div className="text-xs text-neutral-400">{status.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Viewed Updates */}
      {viewedUpdates.length > 0 && (
        <div className="mt-4">
          <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-400">
            Viewed updates
          </div>
          <div className={`divide-y ${isDark ? 'bg-[#111b21] divide-neutral-800/60' : 'bg-white divide-neutral-100'}`}>
            {viewedUpdates.map((status, idx) => (
              <div
                key={status.id}
                onClick={() => onOpenStatusViewer(viewedUpdates, idx, false)}
                className={`p-3.5 px-4 flex items-center gap-3.5 cursor-pointer opacity-75 transition ${isDark ? 'hover:bg-neutral-800/40' : 'hover:bg-neutral-50'}`}
              >
                <div className="w-13 h-13 rounded-full p-[2.5px] border-2 border-neutral-500">
                  <img
                    src={status.userAvatar}
                    alt={status.userName}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{status.userName}</div>
                  <div className="text-xs text-neutral-400">{status.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Privacy Notice */}
      <div className="p-6 text-center text-xs text-neutral-400 flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
        <span>Your status updates are end-to-end encrypted and disappear after 24 hours.</span>
      </div>

      {/* Status Creator Modal */}
      {showCreator && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl ${isDark ? 'bg-[#202c33] text-white' : 'bg-white text-neutral-900'} shadow-2xl overflow-hidden flex flex-col`}>
            <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-neutral-700 bg-[#111b21]' : 'border-neutral-200 bg-neutral-50'}`}>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCreatorType('text')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${creatorType === 'text' ? 'bg-emerald-600 text-white' : 'text-neutral-400'}`}
                >
                  Text Status
                </button>
                <button
                  onClick={() => setCreatorType('image')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${creatorType === 'image' ? 'bg-emerald-600 text-white' : 'text-neutral-400'}`}
                >
                  Photo Status
                </button>
              </div>
              <button onClick={() => setShowCreator(false)} className="text-neutral-400 hover:text-neutral-200 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {creatorType === 'text' ? (
              <div className="p-4 space-y-4">
                {/* Visual Preview Box */}
                <div
                  style={{ backgroundColor: selectedBg }}
                  className="w-full aspect-[4/3] rounded-2xl flex items-center justify-center p-6 text-center shadow-inner transition-colors duration-200"
                >
                  <textarea
                    placeholder="Type a status update..."
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    maxLength={140}
                    rows={4}
                    className="w-full bg-transparent text-white placeholder-white/60 text-xl font-semibold text-center outline-none resize-none"
                    autoFocus
                  />
                </div>

                {/* Color Palette Selector */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Background Color
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {COLOR_PALETTES.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedBg(color)}
                        style={{ backgroundColor: color }}
                        className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center transition cursor-pointer ${selectedBg === color ? 'ring-2 ring-white scale-110' : ''}`}
                      >
                        {selectedBg === color && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {imagePreview ? (
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                    <img src={imagePreview} alt="Upload" className="max-h-full max-w-full object-contain" />
                    <button
                      onClick={() => setImagePreview(null)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white cursor-pointer hover:bg-black"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="w-full aspect-[4/3] border-2 border-dashed border-neutral-600 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-emerald-500 transition bg-neutral-800/30">
                    <ImageIcon className="w-10 h-10 text-neutral-400" />
                    <span className="text-xs font-semibold text-neutral-300">Tap to choose photo</span>
                    <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                  </label>
                )}

                <input
                  type="text"
                  placeholder="Add a caption..."
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#111b21] border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-300 text-neutral-900'} text-xs outline-none focus:border-emerald-500`}
                />
              </div>
            )}

            {/* Submit Bar */}
            <div className={`p-4 border-t ${isDark ? 'border-neutral-700/60 bg-[#111b21]' : 'border-neutral-200 bg-neutral-50'} flex justify-end gap-2`}>
              <button
                onClick={() => setShowCreator(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handlePostStatus}
                disabled={creatorType === 'text' ? !textContent.trim() : !imagePreview}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer"
              >
                Share to My Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
