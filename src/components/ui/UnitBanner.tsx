import React from 'react';
import { BookOpen } from 'lucide-react';

export interface UnitBannerProps {
  code: string;
  title: string;
  subtitle?: string;
  colorHex?: string;
  colorDeepHex?: string;
  isYellow?: boolean;
  onOpenGuidebook?: () => void;
  className?: string;
}

export const UnitBanner: React.FC<UnitBannerProps> = ({
  code,
  title,
  subtitle,
  colorHex = '#58CC02',
  colorDeepHex = '#58A700',
  isYellow = false,
  onOpenGuidebook,
  className = '',
}) => {
  const textColor = isYellow ? 'text-[#3C3C3C]' : 'text-white';
  const subtextColor = isYellow ? 'text-[#3C3C3C]/80' : 'text-white/80';
  const btnBg = isYellow
    ? 'bg-black/10 hover:bg-black/15 text-[#3C3C3C]'
    : 'bg-white/20 hover:bg-white/30 text-white';

  return (
    <div
      style={{
        backgroundColor: colorHex,
        borderBottomColor: colorDeepHex,
      }}
      className={`min-h-[84px] px-5 sm:px-6 py-4 rounded-2xl border-b-4 flex items-center justify-between gap-4 select-none ${className}`}
    >
      <div className="space-y-0.5 min-w-0">
        <div className={`font-mono text-xs font-bold uppercase tracking-wider ${subtextColor}`}>
          {code} {subtitle ? `• ${subtitle}` : ''}
        </div>
        <h2 className={`font-[var(--font-display)] font-extrabold text-lg sm:text-xl md:text-2xl leading-tight truncate ${textColor}`}>
          {title}
        </h2>
      </div>

      {onOpenGuidebook && (
        <button
          type="button"
          onClick={onOpenGuidebook}
          title="Abrir Guia de Fórmulas e Resumo"
          className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center font-bold text-xs transition cursor-pointer border border-white/20 active:translate-y-0.5 ${btnBg}`}
        >
          <BookOpen className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
