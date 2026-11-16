import React from 'react';
import { Check, Crown, Lock, Star } from 'lucide-react';

export type DuoNodeStatus = 'locked' | 'available' | 'active' | 'completed' | 'crowned';

export interface DuoPathNodeProps {
  stepNumber: number;
  label: string;
  status: DuoNodeStatus;
  colorHex?: string;
  colorDeepHex?: string;
  icon?: React.ReactNode;
  horizontalOffsetPx?: number; // S-curve displacement: e.g. -44, 0, 44, 64
  onClick?: () => void;
}

export const DuoPathNode: React.FC<DuoPathNodeProps> = ({
  stepNumber,
  label,
  status,
  colorHex = '#58CC02',
  colorDeepHex = '#58A700',
  icon,
  horizontalOffsetPx = 0,
  onClick,
}) => {
  const isLocked = status === 'locked';
  const isActive = status === 'active';
  const isCompleted = status === 'completed';
  const isCrowned = status === 'crowned';

  let bg = colorHex;
  let borderBottom = colorDeepHex;
  let textColor = 'text-white';

  if (isLocked) {
    bg = '#E5E5E5';
    borderBottom = '#D7D7D7';
    textColor = 'text-[#AFAFAF]';
  } else if (isCompleted) {
    bg = '#58CC02';
    borderBottom = '#58A700';
    textColor = 'text-white';
  } else if (isCrowned) {
    bg = '#FFC800';
    borderBottom = '#E5A400';
    textColor = 'text-[#3C3C3C]';
  }

  return (
    <div
      style={{
        transform: `translateX(${horizontalOffsetPx}px)`,
      }}
      className="relative flex flex-col items-center justify-center my-3 transition-transform duration-200"
    >
      {/* "COMEÇAR" Badge above active node */}
      {isActive && (
        <div className="absolute -top-7 animate-bounce bg-white text-[#58CC02] border-2 border-[#58CC02] px-2.5 py-0.5 rounded-full text-[11px] font-[var(--font-display)] font-extrabold tracking-wider shadow-xs uppercase select-none z-10">
          Começar
        </div>
      )}

      {/* 80x72px Tactile Circular Node with 6px 3D Bottom */}
      <button
        type="button"
        disabled={isLocked}
        onClick={onClick}
        title={`${stepNumber}. ${label}`}
        style={{
          backgroundColor: bg,
          borderBottomColor: borderBottom,
        }}
        className={`w-[80px] h-[72px] rounded-full border-b-[6px] flex items-center justify-center select-none cursor-pointer transition-all duration-180 focus-visible:outline-none ${
          isLocked
            ? 'cursor-not-allowed opacity-90'
            : 'active:translate-y-[4px] active:border-b-0 hover:scale-105'
        } ${isActive ? 'ring-4 ring-[#1CB0F6]/40 scale-105 animate-pulse' : ''}`}
      >
        <div className={`${textColor} flex items-center justify-center`}>
          {isLocked ? (
            <Lock className="w-6 h-6 stroke-[2.5]" />
          ) : isCrowned ? (
            <Crown className="w-7 h-7 stroke-[2.5] fill-current" />
          ) : isCompleted ? (
            <Check className="w-7 h-7 stroke-[3]" />
          ) : icon ? (
            icon
          ) : (
            <Star className="w-7 h-7 stroke-[2.5] fill-current" />
          )}
        </div>
      </button>

      {/* Label under node */}
      <span className="mt-2 text-xs font-[var(--font-display)] font-bold text-[#777777] max-w-[120px] text-center truncate">
        {stepNumber}. {label}
      </span>
    </div>
  );
};
