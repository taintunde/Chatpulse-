import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Mic } from 'lucide-react';
import { formatSecondsToTime } from '../utils/helpers';

interface AudioPlayerProps {
  duration?: number;
  waveform?: number[];
  isMe: boolean;
  isDark: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  duration = 15,
  waveform = [],
  isMe,
  isDark,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Fallback waveform if empty
  const waveBars = waveform.length > 0 ? waveform : [
    30, 45, 60, 80, 50, 40, 75, 90, 65, 45, 30, 60, 85, 70, 40, 55, 95, 80, 50, 60, 75, 45, 35, 65, 80, 55, 40, 30, 50, 70, 40, 25
  ];

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    } else {
      if (currentTime >= duration) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      startTimeRef.current = performance.now() - (currentTime / speed) * 1000;
    }
  };

  const handleSpeedCycle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSpeed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(nextSpeed);
    if (isPlaying) {
      startTimeRef.current = performance.now() - (currentTime / nextSpeed) * 1000;
    }
  };

  const handleScrub = (index: number) => {
    const fraction = index / waveBars.length;
    const newTime = fraction * duration;
    setCurrentTime(newTime);
    if (isPlaying) {
      startTimeRef.current = performance.now() - (newTime / speed) * 1000;
    }
  };

  useEffect(() => {
    if (!isPlaying) return;

    const tick = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = ((now - startTimeRef.current) / 1000) * speed;
      if (elapsed >= duration) {
        setCurrentTime(duration);
        setIsPlaying(false);
      } else {
        setCurrentTime(elapsed);
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, speed, duration]);

  const progressFraction = duration > 0 ? currentTime / duration : 0;
  const playedBarIndex = Math.floor(progressFraction * waveBars.length);

  return (
    <div className="flex items-center gap-3 py-1.5 px-1 min-w-[210px] sm:min-w-[250px] select-none">
      {/* Play/Pause Button */}
      <button
        id="audio-play-toggle-btn"
        onClick={handleTogglePlay}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
          isMe
            ? isDark
              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
            : isDark
            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
            : 'bg-emerald-600 text-white hover:bg-emerald-700'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 fill-current" />
        ) : (
          <Play className="w-5 h-5 fill-current ml-0.5" />
        )}
      </button>

      {/* Waveform and Progress Bar */}
      <div className="flex-1 flex flex-col justify-center gap-1.5">
        <div className="flex items-center gap-[2.5px] h-7 cursor-pointer" title="Seek Audio">
          {waveBars.map((height, idx) => {
            const isPassed = idx <= playedBarIndex;
            return (
              <div
                key={idx}
                onClick={() => handleScrub(idx)}
                style={{ height: `${Math.max(15, height)}%` }}
                className={`w-1 rounded-full transition-colors ${
                  isPassed
                    ? isMe
                      ? isDark
                        ? 'bg-emerald-400'
                        : 'bg-emerald-600'
                      : isDark
                      ? 'bg-emerald-400'
                      : 'bg-emerald-600'
                    : isDark
                    ? 'bg-neutral-600'
                    : 'bg-neutral-300'
                }`}
              />
            );
          })}
        </div>

        {/* Timestamp & Speed controls */}
        <div className="flex items-center justify-between text-[11px] font-medium leading-none text-neutral-400 dark:text-neutral-400">
          <span>{isPlaying ? formatSecondsToTime(currentTime) : formatSecondsToTime(duration)}</span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleSpeedCycle}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition ${
                isDark ? 'bg-neutral-700/60 text-neutral-300 hover:bg-neutral-700' : 'bg-neutral-200/80 text-neutral-700 hover:bg-neutral-300'
              }`}
              title="Change playback speed"
            >
              {speed}x
            </button>
            <Mic className="w-3 h-3 text-emerald-500" />
          </div>
        </div>
      </div>
    </div>
  );
};
