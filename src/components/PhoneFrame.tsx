import React from 'react';
import { Wifi, Battery, Signal, Smartphone, Monitor } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  isDeviceMode: boolean;
  onToggleDeviceMode: () => void;
  isDark: boolean;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  isDeviceMode,
  onToggleDeviceMode,
  isDark,
}) => {
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <div className={`min-h-screen w-full flex flex-col items-center justify-center p-0 ${isDeviceMode ? 'sm:p-4 md:p-6 bg-neutral-950/90' : 'p-0 bg-neutral-900'} transition-colors duration-200 overflow-hidden font-sans`}>
      {/* Top Floating Control Bar */}
      <header className="fixed top-2 right-3 z-50 flex items-center gap-2 bg-neutral-800/90 backdrop-blur-md border border-neutral-700/60 rounded-full px-3 py-1.5 shadow-xl text-xs text-neutral-300">
        <button
          id="toggle-view-mode-btn"
          onClick={onToggleDeviceMode}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/30 text-emerald-400 hover:bg-emerald-600/40 transition font-medium cursor-pointer"
          title={isDeviceMode ? "Switch to Fullscreen / Web Mode" : "Switch to Mobile Phone Mockup"}
        >
          {isDeviceMode ? (
            <>
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop Mode</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phone Frame</span>
            </>
          )}
        </button>
      </header>

      {/* Main Container */}
      {isDeviceMode ? (
        <div className="relative w-full max-w-[430px] h-[100dvh] sm:h-[880px] bg-neutral-900 sm:rounded-[52px] sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_0_12px_#262626,0_0_0_14px_#404040] flex flex-col overflow-hidden border-0 sm:border-2 border-neutral-800 transition-all duration-300">
          {/* iOS Dynamic Island & Status Bar */}
          <div className={`w-full px-7 pt-3 pb-1 flex items-center justify-between z-40 select-none ${isDark ? 'bg-[#111b21] text-white' : 'bg-[#008069] text-white'} transition-colors duration-150`}>
            <span className="text-[13px] font-semibold tracking-tight">{currentTime}</span>
            
            {/* Dynamic Island pill */}
            <div className="hidden sm:flex items-center justify-center w-28 h-5 bg-black rounded-full shadow-inner">
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-800 ml-auto mr-2" />
            </div>

            <div className="flex items-center gap-1.5 text-white/90">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4 fill-white" />
            </div>
          </div>

          {/* App Body */}
          <div className="flex-1 w-full relative overflow-hidden flex flex-col">
            {children}
          </div>

          {/* Home indicator bar on mobile mockup */}
          <div className={`hidden sm:flex justify-center pb-2 pt-1 w-full z-40 ${isDark ? 'bg-[#111b21]' : 'bg-[#f0f2f5]'}`}>
            <div className="w-32 h-1 bg-neutral-500/40 rounded-full" />
          </div>
        </div>
      ) : (
        /* Full Desktop / Web Layout View */
        <div className="w-full h-[100dvh] flex flex-col overflow-hidden bg-neutral-900">
          {children}
        </div>
      )}
    </div>
  );
};
