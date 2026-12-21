import React from 'react';
import { X, Download, Star, Share2, Trash2 } from 'lucide-react';
import { Message } from '../types';
import { formatMessageTime } from '../utils/helpers';

interface MediaLightboxProps {
  message: Message | null;
  onClose: () => void;
  onDelete?: (id: string) => void;
  onToggleStar?: (id: string) => void;
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  message,
  onClose,
  onDelete,
  onToggleStar,
}) => {
  if (!message || !message.mediaUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = message.mediaUrl || '';
    link.download = message.fileName || `whatsapp-media-${Date.now()}.jpg`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between select-none animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent text-white z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <div className="text-sm font-bold">{message.senderName}</div>
            <div className="text-xs text-neutral-400">{formatMessageTime(message.timestamp)}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onToggleStar && (
            <button
              onClick={() => onToggleStar(message.id)}
              className={`p-2 rounded-full ${message.isStarred ? 'bg-amber-500/20 text-amber-400' : 'bg-neutral-800/80 text-white hover:bg-neutral-700'} cursor-pointer`}
              title="Star message"
            >
              <Star className={`w-4 h-4 ${message.isStarred ? 'fill-current' : ''}`} />
            </button>
          )}

          <button
            onClick={handleDownload}
            className="p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white cursor-pointer"
            title="Download Media"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: 'Shared from WhatsApp', url: message.mediaUrl });
              } else {
                navigator.clipboard.writeText(message.mediaUrl || '');
              }
            }}
            className="p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white cursor-pointer"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {onDelete && (
            <button
              onClick={() => {
                onDelete(message.id);
                onClose();
              }}
              className="p-2 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 cursor-pointer"
              title="Delete Media"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Image Center */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        {message.type === 'video' ? (
          <video
            src={message.mediaUrl}
            controls
            autoPlay
            className="max-h-[80vh] max-w-full rounded-lg shadow-2xl"
          />
        ) : (
          <img
            src={message.mediaUrl}
            alt="Preview"
            className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl transition-transform hover:scale-102"
          />
        )}
      </div>

      {/* Bottom Caption bar */}
      {message.caption && (
        <div className="w-full p-4 bg-gradient-to-t from-black/90 to-transparent text-center text-white text-sm font-medium">
          <p className="max-w-xl mx-auto bg-black/40 backdrop-blur-md px-4 py-2 rounded-xl">
            {message.caption}
          </p>
        </div>
      )}
    </div>
  );
};
