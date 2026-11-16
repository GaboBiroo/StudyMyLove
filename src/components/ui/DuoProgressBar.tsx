import React from 'react';

export interface DuoProgressBarProps {
  progressRatio: number; // 0 to 1
  colorHex?: string;
  className?: string;
}

export const DuoProgressBar: React.FC<DuoProgressBarProps> = ({
  progressRatio,
  colorHex = '#58CC02',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const percent = Math.round(clamped * 100);

  return (
    <div
      className={`relative h-4 w-full bg-[#E5E5E5] rounded-full overflow-hidden select-none ${className}`}
    >
      <div
        style={{
          width: `${percent}%`,
          backgroundColor: colorHex,
        }}
        className="relative h-full rounded-full transition-all duration-320 ease-out"
      >
        {/* Top subtle highlight reflection */}
        <div className="absolute top-1 left-2 right-2 h-1 bg-white/25 rounded-full" />
      </div>
    </div>
  );
};
