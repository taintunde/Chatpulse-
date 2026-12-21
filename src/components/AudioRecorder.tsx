import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Send, Mic, Lock, Pause, Play } from 'lucide-react';
import { sounds } from '../utils/soundEffects';
import { formatSecondsToTime, generateRandomWaveform } from '../utils/helpers';

interface AudioRecorderProps {
  onSendVoiceNote: (duration: number, waveform: number[]) => void;
  onCancel: () => void;
  isDark: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({
  onSendVoiceNote,
  onCancel,
  isDark,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [liveLevels, setLiveLevels] = useState<number[]>([30, 40, 60, 80, 50, 40, 70, 55, 35, 60, 75, 40]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    sounds.playRecordStart();

    // Start timer
    timerRef.current = setInterval(() => {
      if (!isPaused) {
        setSeconds((prev) => prev + 1);
        // Randomize live visual levels
        setLiveLevels((prev) => prev.map(() => Math.floor(20 + Math.random() * 80)));
      }
    }, 1000);

    // Request actual microphone if available in browser
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          const mr = new MediaRecorder(stream);
          mediaRecorderRef.current = mr;
          audioChunksRef.current = [];
          mr.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunksRef.current.push(e.data);
          };
          mr.start();
        })
        .catch(() => {
          // Fallback to simulated audio recorder
        });
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleSend = () => {
    sounds.playSent();
    const finalWaveform = generateRandomWaveform(32);
    const finalDuration = Math.max(1, seconds);
    onSendVoiceNote(finalDuration, finalWaveform);
  };

  const handleDiscard = () => {
    sounds.playRecordStop();
    onCancel();
  };

  return (
    <div className={`w-full flex items-center justify-between px-3 py-2 ${isDark ? 'bg-[#202c33]' : 'bg-neutral-100'} rounded-2xl animate-in fade-in duration-150`}>
      {/* Trash / Delete button */}
      <button
        id="trash-voice-recording-btn"
        onClick={handleDiscard}
        className="w-9 h-9 rounded-full flex items-center justify-center text-red-400 hover:bg-red-500/10 transition cursor-pointer"
        title="Discard Voice Note"
      >
        <Trash2 className="w-5 h-5" />
      </button>

      {/* Recording indicator & timer */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          <span className="text-sm font-semibold tracking-wide text-red-400">
            {formatSecondsToTime(seconds)}
          </span>
        </div>

        {/* Live Audio Equalizer Waveform */}
        <div className="flex items-center gap-1 h-5 px-2">
          {liveLevels.map((lvl, i) => (
            <div
              key={i}
              style={{ height: `${lvl}%` }}
              className="w-1 bg-emerald-500 rounded-full transition-all duration-100"
            />
          ))}
        </div>
      </div>

      {/* Action controls */}
      <div className="flex items-center gap-2">
        {!isLocked && (
          <button
            onClick={() => setIsLocked(true)}
            className={`px-2.5 py-1 text-xs rounded-full flex items-center gap-1 font-medium transition cursor-pointer ${
              isDark ? 'bg-neutral-700/60 text-neutral-300' : 'bg-neutral-200 text-neutral-700'
            }`}
          >
            <Lock className="w-3 h-3" />
            <span>Lock</span>
          </button>
        )}

        {isLocked && (
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
              isDark ? 'bg-neutral-700 text-neutral-200' : 'bg-neutral-200 text-neutral-800'
            }`}
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        )}

        {/* Send voice note button */}
        <button
          id="send-voice-recording-btn"
          onClick={handleSend}
          className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition active:scale-95 cursor-pointer"
          title="Send Voice Note"
        >
          <Send className="w-4 h-4 ml-0.5" />
        </button>
      </div>
    </div>
  );
};
