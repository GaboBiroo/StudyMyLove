import React from 'react';
import { Check } from 'lucide-react';

export type CognitiveStepId = 'degrau-1' | 'degrau-2' | 'degrau-3' | 'degrau-4';

export interface CognitiveStepItem {
  id: CognitiveStepId;
  label: string;
  shortLabel: string;
  isCompleted?: boolean;
}

export const COGNITIVE_STEPS: CognitiveStepItem[] = [
  {
    id: 'degrau-1',
    label: '1. Do Zero & Intuição',
    shortLabel: '🌱 1. Do Zero',
  },
  {
    id: 'degrau-2',
    label: '2. Base UNIP & Exemplo',
    shortLabel: '📘 2. Base UNIP',
  },
  {
    id: 'degrau-3',
    label: '3. Ponte Concursos',
    shortLabel: '🎯 3. Concursos',
  },
  {
    id: 'degrau-4',
    label: '4. Rigor Avançado',
    shortLabel: '🚀 4. Avançado',
  },
];

export interface SteppedSegmentedProps {
  activeStep: CognitiveStepId;
  completedSteps?: CognitiveStepId[];
  onSelectStep: (step: CognitiveStepId) => void;
  className?: string;
}

export const SteppedSegmented: React.FC<SteppedSegmentedProps> = ({
  activeStep,
  completedSteps = [],
  onSelectStep,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center p-1 bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl select-none max-w-full overflow-x-auto ${className}`}
    >
      {COGNITIVE_STEPS.map((step) => {
        const isActive = activeStep === step.id;
        const isCompleted = completedSteps.includes(step.id);

        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onSelectStep(step.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-[var(--font-display)] font-extrabold uppercase tracking-wide transition-all duration-180 whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-white text-[#042C60] border-2 border-[#1CB0F6] shadow-xs'
                : 'text-[#777777] hover:text-[#3C3C3C] hover:bg-white/60 border-2 border-transparent'
            }`}
          >
            {isCompleted && (
              <Check className="w-3.5 h-3.5 text-[#58CC02] stroke-[3]" />
            )}
            <span className="hidden sm:inline">{step.label}</span>
            <span className="sm:hidden">{step.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
};
