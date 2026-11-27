import React from 'react';

export type ChoiceTileState = 'neutral' | 'selected' | 'correct' | 'wrong';

export interface ChoiceTileProps {
  keycap: string; // 'A', 'B', '1', '2'
  state?: ChoiceTileState;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const ChoiceTile: React.FC<ChoiceTileProps> = ({
  keycap,
  state = 'neutral',
  disabled = false,
  onClick,
  children,
  className = '',
}) => {
  let containerStyles =
    'bg-white border-[#E5E5E5] border-b-[#D7D7D7] hover:border-[#AFAFAF] hover:bg-[#F7F7F7]';
  let keycapStyles = 'bg-white border-[#E5E5E5] text-[#777777]';

  if (state === 'selected') {
    containerStyles =
      'bg-[#DDF4FF] border-[#1CB0F6] border-b-[#1899D6] ring-2 ring-[#1CB0F6]/30';
    keycapStyles = 'bg-[#1CB0F6] border-[#1CB0F6] text-white';
  } else if (state === 'correct') {
    containerStyles =
      'bg-[#DBF8C5] border-[#58CC02] border-b-[#58A700] ring-2 ring-[#58CC02]/30';
    keycapStyles = 'bg-[#58CC02] border-[#58CC02] text-white';
  } else if (state === 'wrong') {
    containerStyles =
      'bg-[#FFDFE0] border-[#FF4B4B] border-b-[#CC3B3B] ring-2 ring-[#FF4B4B]/30';
    keycapStyles = 'bg-[#FF4B4B] border-[#FF4B4B] text-white';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full max-w-[680px] min-h-[56px] px-4 sm:px-5 py-3 rounded-2xl border-2 border-b-4 flex items-center gap-3.5 text-left transition-all duration-180 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#1CB0F6]/30 ${
        disabled ? 'cursor-default' : 'active:translate-y-[2px] active:border-b-2'
      } ${containerStyles} ${className}`}
    >
      {/* Keycap (A, B, C, D, E) */}
      <span
        className={`w-8 h-8 shrink-0 rounded-xl border-2 font-[var(--font-display)] font-extrabold text-sm flex items-center justify-center uppercase transition-colors ${keycapStyles}`}
      >
        {keycap}
      </span>

      {/* Content text (supports KaTeX) */}
      <div className="flex-1 font-[var(--font-sans)] text-base sm:text-lg text-[#3C3C3C] leading-relaxed">
        {children}
      </div>
    </button>
  );
};
