import React, { useState } from 'react';
import { Clock, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { MaximTomatoIcon } from '../KirbyArtwork';

export interface PomodoroPillProps {
  secondsRemaining: number;
  isRunning: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onSelectDuration: (mins: number) => void;
  currentDurationMins: number;
  className?: string;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const PomodoroPill: React.FC<PomodoroPillProps> = ({
  secondsRemaining,
  isRunning,
  onTogglePlay,
  onReset,
  onSelectDuration,
  currentDurationMins,
  className = '',
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const isFinished = secondsRemaining === 0;

  return (
    <div className={`relative ${className}`}>
      {/* 36px Compact Neutral Pill */}
      <button
        type="button"
        onClick={() => setPopoverOpen((o) => !o)}
        title="Cronômetro Pomodoro de Foco"
        className={`h-9 px-3 rounded-full border-2 flex items-center gap-2 select-none cursor-pointer transition-all duration-180 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1CB0F6]/30 ${
          isFinished
            ? 'bg-[#FFDFE0] border-[#FF4B4B] text-[#CC3B3B] animate-pulse'
            : isRunning
              ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#042C60]'
              : 'bg-white border-[#E5E5E5] text-[#3C3C3C] hover:border-[#AFAFAF]'
        }`}
      >
        {isFinished ? (
          <MaximTomatoIcon size={18} />
        ) : (
          <Clock className={`w-4 h-4 ${isRunning ? 'text-[#1CB0F6]' : 'text-[#777777]'}`} />
        )}
        <span className="font-mono text-xs font-bold tabular-nums">
          {formatClock(secondsRemaining)}
        </span>
      </button>

      {/* Popover Flyout */}
      {popoverOpen && (
        <div className="absolute right-0 top-11 z-50 w-64 bg-white border-2 border-[#E5E5E5] rounded-2xl p-4 shadow-lg space-y-3 select-none">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
            <span className="font-[var(--font-display)] font-extrabold text-xs text-[#3C3C3C] uppercase tracking-wider">
              Pomodoro de Foco
            </span>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-center py-1">
            <span className="font-mono text-2xl font-black text-[#3C3C3C] tabular-nums">
              {formatClock(secondsRemaining)}
            </span>
          </div>

          {/* Quick presets (25m / 50m) */}
          <div className="grid grid-cols-2 gap-2 text-xs font-[var(--font-display)] font-extrabold uppercase">
            <button
              type="button"
              onClick={() => onSelectDuration(25)}
              className={`py-1.5 rounded-xl border-2 cursor-pointer transition ${
                currentDurationMins === 25
                  ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                  : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
              }`}
            >
              25 / 5 min
            </button>
            <button
              type="button"
              onClick={() => onSelectDuration(50)}
              className={`py-1.5 rounded-xl border-2 cursor-pointer transition ${
                currentDurationMins === 50
                  ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                  : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
              }`}
            >
              50 / 10 min
            </button>
          </div>

          {/* Play/Pause & Reset controls */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`flex-1 py-2 rounded-xl border-2 border-b-4 font-[var(--font-display)] font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 text-white cursor-pointer active:translate-y-0.5 active:border-b-0 ${
                isRunning
                  ? 'bg-[#FF9600] border-[#FF9600] border-b-[#CC7A00]'
                  : 'bg-[#58CC02] border-[#58CC02] border-b-[#58A700]'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Pausar' : 'Iniciar'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="Reiniciar temporizador"
              className="w-10 h-10 rounded-xl border-2 border-[#E5E5E5] border-b-4 border-b-[#D7D7D7] flex items-center justify-center text-[#777777] hover:text-[#3C3C3C] hover:bg-[#F7F7F7] active:translate-y-0.5 active:border-b-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? 'Silenciar alertas' : 'Ativar alertas sonoros'}
              className="w-10 h-10 rounded-xl border-2 border-[#E5E5E5] border-b-4 border-b-[#D7D7D7] flex items-center justify-center text-[#777777] hover:text-[#3C3C3C] hover:bg-[#F7F7F7] active:translate-y-0.5 active:border-b-0 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
