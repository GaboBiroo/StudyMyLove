import React from 'react';

export type DuoButtonVariant =
  | 'instructive' // #58CC02 - Unique primary CTA
  | 'secondary'   // #FFFFFF with border #E5E5E5 & deep border #E5E5E5
  | 'info'        // #1CB0F6
  | 'streak'      // #FF9600
  | 'critical'    // #FF4B4B
  | 'mastery'     // #FFC800
  | 'kirby-gem'   // #CE82FF
  | 'kirby-rose'  // #FF6FAE
  | 'ghost';      // Transparent

export interface DuoButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DuoButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<
  DuoButtonVariant,
  {
    bg: string;
    text: string;
    border: string;
    borderBottom: string;
    hoverBg: string;
  }
> = {
  instructive: {
    bg: 'bg-[#58CC02]',
    text: 'text-white',
    border: 'border-[#58CC02]',
    borderBottom: 'border-b-[#58A700]',
    hoverBg: 'hover:bg-[#89E219] hover:border-[#89E219]',
  },
  secondary: {
    bg: 'bg-[#FFFFFF]',
    text: 'text-[#3C3C3C]',
    border: 'border-[#E5E5E5]',
    borderBottom: 'border-b-[#D7D7D7]',
    hoverBg: 'hover:bg-[#F7F7F7] hover:border-[#AFAFAF] hover:border-b-[#AFAFAF]',
  },
  info: {
    bg: 'bg-[#1CB0F6]',
    text: 'text-white',
    border: 'border-[#1CB0F6]',
    borderBottom: 'border-b-[#1899D6]',
    hoverBg: 'hover:bg-[#40C5FF] hover:border-[#40C5FF]',
  },
  streak: {
    bg: 'bg-[#FF9600]',
    text: 'text-white',
    border: 'border-[#FF9600]',
    borderBottom: 'border-b-[#CC7A00]',
    hoverBg: 'hover:bg-[#FFAE33] hover:border-[#FFAE33]',
  },
  critical: {
    bg: 'bg-[#FF4B4B]',
    text: 'text-white',
    border: 'border-[#FF4B4B]',
    borderBottom: 'border-b-[#CC3B3B]',
    hoverBg: 'hover:bg-[#FF6E6E] hover:border-[#FF6E6E]',
  },
  mastery: {
    bg: 'bg-[#FFC800]',
    text: 'text-[#3C3C3C]',
    border: 'border-[#FFC800]',
    borderBottom: 'border-b-[#E5A400]',
    hoverBg: 'hover:bg-[#FFD733] hover:border-[#FFD733]',
  },
  'kirby-gem': {
    bg: 'bg-[#CE82FF]',
    text: 'text-white',
    border: 'border-[#CE82FF]',
    borderBottom: 'border-b-[#A560D4]',
    hoverBg: 'hover:bg-[#DE9EFF] hover:border-[#DE9EFF]',
  },
  'kirby-rose': {
    bg: 'bg-[#FF6FAE]',
    text: 'text-white',
    border: 'border-[#FF6FAE]',
    borderBottom: 'border-b-[#D94D8B]',
    hoverBg: 'hover:bg-[#FF8EB8] hover:border-[#FF8EB8]',
  },
  ghost: {
    bg: 'bg-transparent',
    text: 'text-[#777777]',
    border: 'border-transparent',
    borderBottom: 'border-b-transparent',
    hoverBg: 'hover:bg-[#F7F7F7] hover:text-[#3C3C3C]',
  },
};

const SIZE_STYLES = {
  sm: 'min-h-[40px] px-3.5 py-2 text-xs',
  md: 'min-h-[48px] px-5 py-3 text-sm sm:text-base',
  lg: 'min-h-[56px] px-6 py-3.5 text-base sm:text-lg',
};

export const DuoButton = React.forwardRef<HTMLButtonElement, DuoButtonProps>(
  (
    {
      variant = 'instructive',
      size = 'md',
      fullWidth = false,
      disabled = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const v = VARIANT_STYLES[variant];
    const s = SIZE_STYLES[size];

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2 rounded-2xl font-[var(--font-display)] font-extrabold uppercase tracking-wider select-none cursor-pointer transition-all duration-180 border-2 border-b-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#1CB0F6]/30 ${
          fullWidth ? 'w-full' : ''
        } ${s} ${
          disabled
            ? 'bg-[#E5E5E5] text-[#AFAFAF] border-[#E5E5E5] border-b-0 cursor-not-allowed transform-none'
            : `${v.bg} ${v.text} ${v.border} ${v.borderBottom} ${v.hoverBg} active:translate-y-[4px] active:border-b-0`
        } ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

DuoButton.displayName = 'DuoButton';
