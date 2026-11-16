import React from 'react';
import { CheckCircle2, XCircle, ChevronRight, HelpCircle } from 'lucide-react';
import { DuoButton } from './DuoButton';

export type FeedbackSheetState =
  | 'idle'
  | 'ready'
  | 'correct'
  | 'wrong';

export type MetacognitiveErrorCause = 'slip' | 'conceptual' | 'interpretation';

export interface FeedbackSheetProps {
  state: FeedbackSheetState;
  correctAnswerKeycap?: string;
  selectedCause?: MetacognitiveErrorCause | null;
  onSelectCause?: (cause: MetacognitiveErrorCause) => void;
  onSkip?: () => void;
  onCheck?: () => void;
  onContinue?: () => void;
  onOpenSolutionModal?: () => void;
}

export const FeedbackSheet: React.FC<FeedbackSheetProps> = ({
  state,
  correctAnswerKeycap,
  selectedCause,
  onSelectCause,
  onSkip,
  onCheck,
  onContinue,
  onOpenSolutionModal,
}) => {
  const isIdle = state === 'idle';
  const isReady = state === 'ready';
  const isCorrect = state === 'correct';
  const isWrong = state === 'wrong';

  let bg = 'bg-white border-[#E5E5E5]';
  if (isCorrect) bg = 'bg-[#DBF8C5] border-[#58CC02]';
  if (isWrong) bg = 'bg-[#FFDFE0] border-[#FF4B4B]';

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-30 min-h-[112px] px-4 sm:px-6 py-4 border-t-2 transition-all duration-320 ease-out select-none ${bg}`}
    >
      <div className="max-w-[960px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Side: Status / Feedback Message / Metacognitive Pills */}
        <div className="flex-1 min-w-0">
          {(isIdle || isReady) && (
            <div className="flex items-center gap-2 text-xs font-[var(--font-sans)] text-[#777777]">
              <span>Escolha a alternativa correta e clique em Verificar.</span>
            </div>
          )}

          {isCorrect && (
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#58CC02] shrink-0" />
              <div>
                <h4 className="font-[var(--font-display)] font-extrabold text-lg text-[#58A700] leading-none">
                  Excelente! Resposta certa!
                </h4>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-bold text-[#58A700]">
                    +10 💎 Gemas Estelares
                  </span>
                  {onOpenSolutionModal && (
                    <button
                      type="button"
                      onClick={onOpenSolutionModal}
                      className="text-xs font-bold text-[#1899D6] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Ver dedução completa</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {isWrong && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-[#FF4B4B] shrink-0" />
                <div>
                  <h4 className="font-[var(--font-display)] font-extrabold text-base sm:text-lg text-[#CC3B3B] leading-none">
                    Resposta correta: {correctAnswerKeycap || 'Gabarito Oficial'}
                  </h4>
                  {onOpenSolutionModal && (
                    <button
                      type="button"
                      onClick={onOpenSolutionModal}
                      className="text-xs font-bold text-[#1899D6] hover:underline flex items-center gap-0.5 mt-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Ver passo a passo detalhado</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Metacognitive Diagnosis in 3 pills */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] font-bold text-[#777777] mr-1">
                  Por que errei?
                </span>
                <button
                  type="button"
                  onClick={() => onSelectCause?.('slip')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${
                    selectedCause === 'slip'
                      ? 'bg-[#FF4B4B] text-white border-[#FF4B4B]'
                      : 'bg-white text-[#3C3C3C] border-[#E5E5E5] hover:border-[#AFAFAF]'
                  }`}
                >
                  Deslize de Conta
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCause?.('conceptual')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${
                    selectedCause === 'conceptual'
                      ? 'bg-[#FF4B4B] text-white border-[#FF4B4B]'
                      : 'bg-white text-[#3C3C3C] border-[#E5E5E5] hover:border-[#AFAFAF]'
                  }`}
                >
                  Lacuna Conceitual
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCause?.('interpretation')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${
                    selectedCause === 'interpretation'
                      ? 'bg-[#FF4B4B] text-white border-[#FF4B4B]'
                      : 'bg-white text-[#3C3C3C] border-[#E5E5E5] hover:border-[#AFAFAF]'
                  }`}
                >
                  Interpretação / Unidade
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Action Buttons */}
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          {(isIdle || isReady) && (
            <>
              {onSkip && (
                <DuoButton variant="secondary" onClick={onSkip}>
                  Pular
                </DuoButton>
              )}
              <DuoButton
                variant={isReady ? 'instructive' : 'secondary'}
                disabled={isIdle}
                onClick={onCheck}
              >
                Verificar
              </DuoButton>
            </>
          )}

          {isCorrect && (
            <DuoButton variant="instructive" onClick={onContinue}>
              Continuar
            </DuoButton>
          )}

          {isWrong && (
            <DuoButton variant="critical" onClick={onContinue}>
              Continuar
            </DuoButton>
          )}
        </div>
      </div>
    </div>
  );
};
