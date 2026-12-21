import React, { useState, useEffect, useRef } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, VolumeX, UserPlus, Sparkles } from 'lucide-react';
import { Contact } from '../types';
import { sounds } from '../utils/soundEffects';
import { formatSecondsToTime } from '../utils/helpers';

interface CallModalProps {
  contact: Contact;
  type: 'voice' | 'video';
  onEndCall: () => void;
  isDark: boolean;
}

export const CallModal: React.FC<CallModalProps> = ({
  contact,
  type,
  onEndCall,
}) => {
  const [callState, setCallState] = useState<'ringing' | 'connected'>('ringing');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    sounds.startRingtone();

    // Ringing for 3.5 seconds then auto connect
    const ringTimeout = setTimeout(() => {
      sounds.stopRingtone();
      setCallState('connected');
    }, 3500);

    // If video call, request webcam stream
    if (type === 'video' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          // Camera permission denied or not available
        });
    }

    return () => {
      clearTimeout(ringTimeout);
      sounds.stopRingtone();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [type]);

  // Duration timer once connected
  useEffect(() => {
    if (callState !== 'connected') return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [callState]);

  const handleEnd = () => {
    sounds.stopRingtone();
    onEndCall();
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950 text-white flex flex-col justify-between select-none overflow-hidden animate-in fade-in duration-300">
      {/* Background for Voice call or Remote video */}
      {type === 'video' ? (
        <div className="absolute inset-0 z-0">
          {/* Simulated remote contact video */}
          <img
            src={contact.avatar}
            alt={contact.name}
            className="w-full h-full object-cover filter brightness-75 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />

          {/* Local User Mini Camera Box */}
          <div className="absolute top-20 right-4 w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/30 bg-neutral-900 z-10">
            {isVideoOff ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-800 text-neutral-400">
                <VideoOff className="w-6 h-6 mb-1" />
                <span className="text-[10px]">Camera Off</span>
              </div>
            ) : (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#111b21] via-[#0b141a] to-[#075e54]/40 z-0 flex items-center justify-center">
          <div className="w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl absolute" />
        </div>
      )}

      {/* Top Details */}
      <div className="relative z-10 pt-12 px-6 flex flex-col items-center text-center">
        <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-emerald-400 mb-4 border border-white/10">
          <Sparkles className="w-3.5 h-3.5" />
          <span>End-to-End Encrypted</span>
        </div>

        {/* Contact Avatar for Voice Call */}
        {type === 'voice' && (
          <div className="relative mb-6">
            <div className={`w-32 h-32 rounded-full p-1 border-2 border-emerald-500/50 shadow-2xl ${callState === 'ringing' ? 'animate-pulse' : ''}`}>
              <img
                src={contact.avatar}
                alt={contact.name}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            {callState === 'ringing' && (
              <span className="absolute -inset-2 rounded-full border border-emerald-400/40 animate-ping" />
            )}
          </div>
        )}

        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">{contact.name}</h2>
        <p className="text-sm font-medium text-neutral-300">
          {callState === 'ringing' ? 'Ringing...' : formatSecondsToTime(seconds)}
        </p>
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-10 pb-12 pt-6 px-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col items-center gap-6">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          {/* Mute Mic */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition active:scale-95 cursor-pointer backdrop-blur-md ${
              isMuted ? 'bg-red-500/90 text-white' : 'bg-neutral-800/80 text-white hover:bg-neutral-700'
            }`}
            title="Mute / Unmute"
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Toggle Video */}
          {type === 'video' && (
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`w-13 h-13 rounded-full flex items-center justify-center transition active:scale-95 cursor-pointer backdrop-blur-md ${
                isVideoOff ? 'bg-red-500/90 text-white' : 'bg-neutral-800/80 text-white hover:bg-neutral-700'
              }`}
              title="Camera On / Off"
            >
              {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </button>
          )}

          {/* Speaker */}
          <button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition active:scale-95 cursor-pointer backdrop-blur-md ${
              isSpeakerOn ? 'bg-neutral-800/80 text-emerald-400' : 'bg-neutral-800/80 text-neutral-400'
            }`}
            title="Speaker On / Off"
          >
            {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          {/* Add user to call */}
          <button
            className="w-13 h-13 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white flex items-center justify-center transition active:scale-95 cursor-pointer backdrop-blur-md"
            title="Add participant"
          >
            <UserPlus className="w-5 h-5" />
          </button>

          {/* End Call Button */}
          <button
            id="end-call-btn"
            onClick={handleEnd}
            className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl transition active:scale-95 cursor-pointer"
            title="End Call"
          >
            <PhoneOff className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
