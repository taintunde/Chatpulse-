import React, { useState, useEffect, useRef } from 'react';
import { X, Heart, Eye, Send, MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusUpdate } from '../types';

interface StatusViewerProps {
  statusList: StatusUpdate[];
  initialIndex: number;
  onClose: () => void;
  onReplyToStatus: (userId: string, replyText: string) => void;
  isMyStatus?: boolean;
}

export const StatusViewer: React.FC<StatusViewerProps> = ({
  statusList,
  initialIndex,
  onClose,
  onReplyToStatus,
  isMyStatus = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showViewers, setShowViewers] = useState(false);

  const duration = 5000; // 5 seconds per status
  const currentStatus = statusList[currentIndex];
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const pausedProgressRef = useRef<number>(0);

  useEffect(() => {
    setProgress(0);
    pausedProgressRef.current = 0;
    startTimeRef.current = Date.now();

    if (isPaused) return;

    const interval = 50; // update every 50ms
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const currentProg = Math.min(100, (elapsed / duration) * 100);
      setProgress(currentProg);

      if (currentProg >= 100) {
        // Next status
        if (currentIndex < statusList.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          onClose();
        }
      }
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, isPaused, statusList.length, onClose]);

  const handlePause = () => {
    setIsPaused(true);
    pausedProgressRef.current = progress;
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleResume = () => {
    setIsPaused(false);
    startTimeRef.current = Date.now() - (pausedProgressRef.current / 100) * duration;
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < statusList.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !currentStatus) return;
    onReplyToStatus(currentStatus.userId, `Replied to status: ${replyText.trim()}`);
    setReplyText('');
    onClose();
  };

  const handleQuickReaction = (emoji: string) => {
    if (!currentStatus) return;
    onReplyToStatus(currentStatus.userId, `Reacted to your status with ${emoji}`);
    onClose();
  };

  if (!currentStatus) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between select-none overflow-hidden"
      onMouseDown={handlePause}
      onMouseUp={handleResume}
      onTouchStart={handlePause}
      onTouchEnd={handleResume}
    >
      {/* Top Segmented Progress Bars */}
      <div className="absolute top-0 inset-x-0 z-30 p-3 pt-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-1.5 mb-3">
          {statusList.map((st, idx) => (
            <div key={st.id} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
              <div
                style={{
                  width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%'
                }}
                className="h-full bg-white rounded-full transition-all duration-75"
              />
            </div>
          ))}
        </div>

        {/* User Info Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={currentStatus.userAvatar}
              alt={currentStatus.userName}
              className="w-10 h-10 rounded-full object-cover border border-white/40"
            />
            <div>
              <div className="text-sm font-bold">{currentStatus.userName}</div>
              <div className="text-xs text-white/70">{currentStatus.timestamp}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Touch zones */}
      <div
        onClick={handlePrev}
        className="absolute left-0 top-20 bottom-24 w-1/4 z-20 cursor-pointer flex items-center justify-start pl-4 opacity-0 hover:opacity-80 transition"
      >
        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center">
          <ChevronLeft className="w-6 h-6" />
        </div>
      </div>

      <div
        onClick={handleNext}
        className="absolute right-0 top-20 bottom-24 w-1/4 z-20 cursor-pointer flex items-center justify-end pr-4 opacity-0 hover:opacity-80 transition"
      >
        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center">
          <ChevronRight className="w-6 h-6" />
        </div>
      </div>

      {/* Main Status Content Area */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        {currentStatus.type === 'text' ? (
          <div
            style={{ backgroundColor: currentStatus.backgroundColor || '#075e54', color: currentStatus.textColor || '#ffffff' }}
            className="w-full h-full max-w-lg rounded-2xl flex items-center justify-center p-8 text-center shadow-2xl transition-all"
          >
            <p className="text-2xl sm:text-3xl font-semibold leading-relaxed">
              {currentStatus.textCaption}
            </p>
          </div>
        ) : (
          <div className="relative max-h-full max-w-full flex items-center justify-center">
            <img
              src={currentStatus.mediaUrl}
              alt="Status"
              className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {currentStatus.textCaption && (
              <div className="absolute bottom-4 inset-x-0 px-4 text-center">
                <p className="inline-block bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-medium">
                  {currentStatus.textCaption}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Reply Bar or Viewer Count */}
      <div className="relative z-30 p-4 pb-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
        {isMyStatus ? (
          <div className="flex flex-col items-center justify-center">
            <button
              onClick={() => setShowViewers(!showViewers)}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>{currentStatus.viewsCount} views</span>
            </button>

            {showViewers && (
              <div className="mt-3 w-full max-w-sm bg-neutral-900/95 backdrop-blur-md border border-neutral-700 rounded-2xl p-4 shadow-2xl text-left text-xs max-h-40 overflow-y-auto">
                <div className="font-bold text-neutral-400 mb-2 uppercase tracking-wider text-[10px]">
                  Viewed by ({currentStatus.viewsCount})
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Sarah Chen</span>
                    <span className="text-neutral-500">10m ago</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Alex Rivera</span>
                    <span className="text-neutral-500">25m ago</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Emma Watson</span>
                    <span className="text-neutral-500">1h ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md mx-auto space-y-3">
            {/* Quick Emoji Reactions */}
            <div className="flex items-center justify-center gap-4 text-2xl">
              {['❤️', '😂', '😮', '😢', '👏', '🔥'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleQuickReaction(emoji)}
                  className="hover:scale-125 transition active:scale-90 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Reply Input */}
            <form onSubmit={handleSendReply} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Reply to status..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-neutral-800/80 border border-neutral-700 rounded-full px-4 py-2.5 text-xs text-white placeholder-neutral-400 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer shadow-lg"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
