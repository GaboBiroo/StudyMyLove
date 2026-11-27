import React, { useMemo, useState } from 'react';
import {
  Brain,
  RotateCcw,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_FLASHCARDS,
  ALL_MICROTOPICS,
  ALL_QUESTIONS,
  getMicrotopicsForTrack,
} from '../../data/curriculum';
import type {
  ErrorCategory,
  ExerciseQuestion,
  UserStudyProfile,
} from '../../types/study';
import {
  applyErrorTagToLastAttempt,
  loadErrorNotebookIds,
  recordQuestionAttempt,
} from '../../utils/storage';
import { MathMarkdown } from '../MathMarkdown';
import { ChoiceTile } from '../ui/ChoiceTile';
import { DuoButton } from '../ui/DuoButton';
import { DuoCard } from '../ui/DuoCard';
import { DuoProgressBar } from '../ui/DuoProgressBar';
import {
  FeedbackSheet,
  type FeedbackSheetState,
  type MetacognitiveErrorCause,
} from '../ui/FeedbackSheet';
import type { AppViewId } from './DashboardView';

interface ExercisesViewProps {
  profile: UserStudyProfile;
  initialMicrotopicFilter?: string;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  onEarnGems?: (gems: number, reason: string) => void;
}

type PracticeMode = 'lobby' | 'runner-questions' | 'runner-flashcards';

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  profile,
  initialMicrotopicFilter,
  onUpdateProfile,
  onNavigate,
  onEarnGems,
}) => {
  // Navigation mode: Lobby 2x2 or Zero-Chrome Runner
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('lobby');

  // Lobby selections
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialMicrotopicFilter || profile.selectedMicrotopicId
  );
  const [difficultyFilter, setDifficultyFilter] = useState<
    'basic-first' | 'easy-only' | 'mid-only' | 'hard-only' | 'all'
  >('basic-first');
  const [sessionBatchSize, setSessionBatchSize] = useState<number>(10);

  // Active Runner State
  const [currentQuestions, setCurrentQuestions] = useState<ExerciseQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<FeedbackSheetState>('idle');
  const [selectedErrorCause, setSelectedErrorCause] =
    useState<MetacognitiveErrorCause | null>(null);
  const [solutionModalOpen, setSolutionModalOpen] = useState(false);

  // Flashcards runner state
  const [currentFlashcardIdx, setCurrentFlashcardIdx] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);

  // Candidate Topics
  const candidateTopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const selectedTopic = useMemo(
    () =>
      ALL_MICROTOPICS.find((m) => m.id === selectedTopicId) ??
      candidateTopics[0] ??
      ALL_MICROTOPICS[0],
    [selectedTopicId, candidateTopics]
  );

  // Filtered Questions Pool
  const topicQuestions = useMemo(() => {
    let pool = ALL_QUESTIONS.filter((q) => q.microtopicId === selectedTopic.id);
    if (pool.length === 0) pool = ALL_QUESTIONS.slice(0, 50);

    if (difficultyFilter === 'basic-first') {
      return [...pool].sort((a, b) => (a.irt?.b ?? 0) - (b.irt?.b ?? 0));
    }
    if (difficultyFilter === 'easy-only') {
      const easy = pool.filter((q) => (q.irt?.b ?? 0) <= -0.15);
      return easy.length > 0 ? easy : pool.slice(0, 20);
    }
    if (difficultyFilter === 'mid-only') {
      const mid = pool.filter(
        (q) => (q.irt?.b ?? 0) > -0.15 && (q.irt?.b ?? 0) <= 0.95
      );
      return mid.length > 0 ? mid : pool.slice(0, 20);
    }
    if (difficultyFilter === 'hard-only') {
      const hard = pool.filter((q) => (q.irt?.b ?? 0) > 0.95);
      return hard.length > 0 ? hard : pool.slice(0, 20);
    }
    return pool;
  }, [selectedTopic.id, difficultyFilter]);

  // Error Notebook Ids
  const errorNotebookIds = useMemo(() => loadErrorNotebookIds(), []);
  const dueReviewsCount = ALL_FLASHCARDS.length;

  // Launch Question Session
  const handleStartQuestions = (customPool?: ExerciseQuestion[]) => {
    const questionsToUse = customPool || topicQuestions.slice(0, sessionBatchSize);
    setCurrentQuestions(questionsToUse);
    setCurrentIndex(0);
    setSelectedOption(null);
    setFeedbackState('idle');
    setSelectedErrorCause(null);
    setSolutionModalOpen(false);
    setPracticeMode('runner-questions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Launch Flashcard Session
  const handleStartFlashcards = () => {
    setCurrentFlashcardIdx(0);
    setFlashcardFlipped(false);
    setPracticeMode('runner-flashcards');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = currentQuestions[currentIndex];

  // Option selection
  const handleSelectChoice = (optionKey: string) => {
    if (feedbackState === 'correct' || feedbackState === 'wrong') return;
    setSelectedOption(optionKey);
    setFeedbackState('ready');
  };

  // Check Answer
  const handleCheckAnswer = () => {
    if (!currentQuestion || selectedOption === null) return;
    const isCorrect =
      currentQuestion.correctIndex !== undefined
        ? selectedOption === String(currentQuestion.correctIndex)
        : currentQuestion.correctBoolean !== undefined
        ? (selectedOption === 'C' && currentQuestion.correctBoolean) ||
          (selectedOption === 'E' && !currentQuestion.correctBoolean)
        : false;

    if (isCorrect) {
      setFeedbackState('correct');
      onEarnGems?.(10, 'Acerto de questão no treino');
      const result = recordQuestionAttempt(profile, {
        question: currentQuestion,
        correct: true,
        timeSpentSec: 45,
      });
      onUpdateProfile(result.nextProfile);
    } else {
      setFeedbackState('wrong');
      const result = recordQuestionAttempt(profile, {
        question: currentQuestion,
        correct: false,
        timeSpentSec: 45,
        errorCategory: 'conceptual',
      });
      onUpdateProfile(result.nextProfile);
    }
  };

  // Assign error cause
  const handleSelectErrorCause = (cause: MetacognitiveErrorCause) => {
    setSelectedErrorCause(cause);
    if (currentQuestion) {
      const cat: ErrorCategory =
        cause === 'slip'
          ? 'slip'
          : cause === 'conceptual'
          ? 'conceptual'
          : 'trap';
      const updated = applyErrorTagToLastAttempt(
        profile,
        currentQuestion.microtopicId,
        currentQuestion.id,
        cat
      );
      onUpdateProfile(updated);
    }
  };

  // Continue to next question
  const handleContinueNext = () => {
    if (currentIndex < currentQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setFeedbackState('idle');
      setSelectedErrorCause(null);
      setSolutionModalOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Completed session
      onEarnGems?.(25, 'Conclusão de bloco de questões');
      setPracticeMode('lobby');
    }
  };

  // =========================================================================
  // RENDER: LOBBY 2X2 (PRACTICE HUB)
  // =========================================================================
  if (practiceMode === 'lobby') {
    return (
      <div className="max-w-[840px] mx-auto px-4 sm:px-6 py-8 select-none space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <span className="font-mono text-xs font-bold uppercase text-[#777777] tracking-wider">
            Central de Treino & Retenção
          </span>
          <h1 className="font-[var(--font-display)] font-extrabold text-2xl sm:text-3xl text-[#3C3C3C]">
            Praticar
          </h1>
          <p className="font-[var(--font-sans)] text-sm text-[#777777]">
            Escolha o formato de treino do momento. Todas as sessões rodam em tela limpa focada (Zero-Chrome).
          </p>
        </div>

        {/* 2x2 Clean Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tile 1: Escada de Questões (16.800+ Itens) */}
          <DuoCard interactive onClick={() => handleStartQuestions()}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#DBF8C5] border border-[#58CC02] flex items-center justify-center text-[#58A700]">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-xs font-[var(--font-display)] font-extrabold text-[#58A700] uppercase">
                  16.800+ Questões
                </span>
              </div>

              <div>
                <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C]">
                  Escada de Questões
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Treino parametrizado por matéria do edital com resolução passo a passo.
                </p>
              </div>

              {/* Topic Selector */}
              <div className="pt-2 border-t border-[#E5E5E5] space-y-2">
                <select
                  value={selectedTopicId}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setSelectedTopicId(e.target.value)}
                  className="w-full text-xs font-bold p-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#3C3C3C]"
                >
                  {candidateTopics.map((mt) => (
                    <option key={mt.id} value={mt.id}>
                      {mt.code} - {mt.title}
                    </option>
                  ))}
                </select>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 flex-wrap text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('basic-first')}
                    className={`px-2 py-1 rounded-lg font-bold border transition ${
                      difficultyFilter === 'basic-first'
                        ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                        : 'bg-white text-[#777777] border-[#E5E5E5]'
                    }`}
                  >
                    🌱 Do Básico
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('easy-only')}
                    className={`px-2 py-1 rounded-lg font-bold border transition ${
                      difficultyFilter === 'easy-only'
                        ? 'bg-[#DBF8C5] text-[#58A700] border-[#58CC02]'
                        : 'bg-white text-[#777777] border-[#E5E5E5]'
                    }`}
                  >
                    🟢 Só Aquecimento
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('hard-only')}
                    className={`px-2 py-1 rounded-lg font-bold border transition ${
                      difficultyFilter === 'hard-only'
                        ? 'bg-[#FFDFE0] text-[#CC3B3B] border-[#FF4B4B]'
                        : 'bg-white text-[#777777] border-[#E5E5E5]'
                    }`}
                  >
                    🟣 Petrobras
                  </button>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 text-xs pt-1"
                >
                  <span className="text-[11px] font-bold text-[#777777]">Sessão:</span>
                  {[5, 10, 20].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSessionBatchSize(sz)}
                      className={`px-2 py-0.5 rounded-lg font-bold text-[11px] border transition ${
                        sessionBatchSize === sz
                          ? 'bg-[#58CC02] text-white border-[#58CC02]'
                          : 'bg-white text-[#777777] border-[#E5E5E5]'
                      }`}
                    >
                      {sz} Q.
                    </button>
                  ))}
                </div>
              </div>

              <DuoButton
                variant="instructive"
                size="sm"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartQuestions();
                }}
              >
                Iniciar Sessão ({sessionBatchSize} Q.)
              </DuoButton>
            </div>
          </DuoCard>

          {/* Tile 2: Revisão Espaçada FSRS-5 (Ebbinghaus) */}
          <DuoCard interactive onClick={handleStartFlashcards}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#DDF4FF] border border-[#1CB0F6] flex items-center justify-center text-[#1CB0F6]">
                  <Brain className="w-5 h-5" />
                </div>
                <span className="text-xs font-[var(--font-display)] font-extrabold text-[#1899D6] uppercase">
                  FSRS-5 Algoritmo
                </span>
              </div>

              <div>
                <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C]">
                  Revisão Espaçada
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  {dueReviewsCount} cartões ativos programados contra a curva de esquecimento.
                </p>
              </div>

              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs text-[#777777] space-y-1">
                <div className="flex items-center justify-between">
                  <span>Retenção Alvo:</span>
                  <span className="font-bold text-[#3C3C3C]">90%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Próximas revisões:</span>
                  <span className="font-bold text-[#1CB0F6]">Hoje</span>
                </div>
              </div>

              <DuoButton
                variant="info"
                size="sm"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartFlashcards();
                }}
              >
                Revisar Cartões Agora
              </DuoButton>
            </div>
          </DuoCard>

          {/* Tile 3: Caderno de Erros Recentes */}
          <DuoCard
            interactive
            onClick={() => {
              if (errorNotebookIds.length > 0) {
                const missed = ALL_QUESTIONS.filter((q) =>
                  errorNotebookIds.includes(q.id)
                );
                handleStartQuestions(missed.length > 0 ? missed : undefined);
              } else {
                handleStartQuestions();
              }
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#FFDFE0] border border-[#FF4B4B] flex items-center justify-center text-[#CC3B3B]">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <span className="text-xs font-[var(--font-display)] font-extrabold text-[#CC3B3B] uppercase">
                  {errorNotebookIds.length} Erros
                </span>
              </div>

              <div>
                <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C]">
                  Caderno de Erros
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Refaça exatamente as questões em que houve deslize ou dúvida conceitual.
                </p>
              </div>

              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs text-[#777777]">
                {errorNotebookIds.length > 0
                  ? `${errorNotebookIds.length} questões guardadas para reconquista imediata.`
                  : 'Nenhum erro pendente no momento! Continue assim!'}
              </div>

              <DuoButton
                variant="secondary"
                size="sm"
                fullWidth
                disabled={errorNotebookIds.length === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  const missed = ALL_QUESTIONS.filter((q) =>
                    errorNotebookIds.includes(q.id)
                  );
                  handleStartQuestions(missed.length > 0 ? missed : undefined);
                }}
              >
                Reconquistar Erros
              </DuoButton>
            </div>
          </DuoCard>

          {/* Tile 4: Flashcards & Simulados Petrobras 70Q */}
          <DuoCard interactive onClick={() => onNavigate('simulados')}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#FEF6DC] border border-[#FFC800] flex items-center justify-center text-[#3C3C3C]">
                  <Swords className="w-5 h-5" />
                </div>
                <span className="text-xs font-[var(--font-display)] font-extrabold text-[#3C3C3C] uppercase">
                  Prova 70 Q.
                </span>
              </div>

              <div>
                <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C]">
                  Simulados Petrobras
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Simulação completa no padrão Cesgranrio com cronômetro de 4h30.
                </p>
              </div>

              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs text-[#777777]">
                20 Questões Básicas (Português/Inglês) + 50 Específicas de Engenharia.
              </div>

              <DuoButton
                variant="mastery"
                size="sm"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate('simulados');
                }}
              >
                Abrir Simulado Geral
              </DuoButton>
            </div>
          </DuoCard>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: RUNNER FLASHCARDS (FSRS-5)
  // =========================================================================
  if (practiceMode === 'runner-flashcards') {
    const card = ALL_FLASHCARDS[currentFlashcardIdx] ?? ALL_FLASHCARDS[0];

    return (
      <div className="min-h-screen bg-white select-none flex flex-col justify-between pb-32">
        {/* Top Minimal Bar */}
        <header className="h-14 px-4 sm:px-6 border-b-2 border-[#E5E5E5] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setPracticeMode('lobby')}
            className="w-9 h-9 rounded-xl border border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 max-w-xs mx-4">
            <DuoProgressBar
              progressRatio={(currentFlashcardIdx + 1) / ALL_FLASHCARDS.length}
              colorHex="#1CB0F6"
            />
          </div>

          <span className="font-mono text-xs font-bold text-[#777777]">
            {currentFlashcardIdx + 1} / {ALL_FLASHCARDS.length}
          </span>
        </header>

        {/* Card Stage */}
        <main className="max-w-[640px] w-full mx-auto p-4 sm:p-6 space-y-4">
          <div
            onClick={() => setFlashcardFlipped((f) => !f)}
            className="min-h-[260px] p-6 sm:p-8 bg-white border-2 border-[#E5E5E5] border-b-4 border-b-[#D7D7D7] hover:border-[#AFAFAF] rounded-2xl flex flex-col justify-between cursor-pointer transition"
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#777777]">
              <span>Cartão de Memória</span>
              <span>{flashcardFlipped ? 'Resposta' : 'Pergunta (Toque para Virar)'}</span>
            </div>

            <div className="py-6 text-center">
              {!flashcardFlipped ? (
                <div className="font-[var(--font-sans)] text-base sm:text-lg font-bold text-[#3C3C3C] leading-snug">
                  <MathMarkdown text={card.promptMarkdown} />
                </div>
              ) : (
                <div className="font-[var(--font-sans)] text-base sm:text-lg text-[#042C60] leading-snug">
                  <MathMarkdown text={card.answerMarkdown} />
                </div>
              )}
            </div>

            <div className="text-center text-xs text-[#AFAFAF]">
              {flashcardFlipped
                ? 'Avalie abaixo como foi sua lembrança:'
                : 'Toque para revelar a resposta'}
            </div>
          </div>
        </main>

        {/* Bottom 4 FSRS-5 Rating Buttons */}
        {flashcardFlipped && (
          <div className="fixed bottom-0 left-0 right-0 h-24 bg-white border-t-2 border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-center">
            <div className="max-w-lg w-full grid grid-cols-4 gap-2 text-center text-xs font-[var(--font-display)] font-extrabold uppercase">
              <button
                type="button"
                onClick={() => {
                  setFlashcardFlipped(false);
                  setCurrentFlashcardIdx((i) => (i + 1) % ALL_FLASHCARDS.length);
                }}
                className="py-3 rounded-xl bg-[#FF4B4B] text-white border-b-4 border-b-[#CC3B3B] active:translate-y-0.5 active:border-b-0 cursor-pointer"
              >
                Errei
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlashcardFlipped(false);
                  setCurrentFlashcardIdx((i) => (i + 1) % ALL_FLASHCARDS.length);
                }}
                className="py-3 rounded-xl bg-[#FF9600] text-white border-b-4 border-b-[#CC7A00] active:translate-y-0.5 active:border-b-0 cursor-pointer"
              >
                Difícil
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlashcardFlipped(false);
                  setCurrentFlashcardIdx((i) => (i + 1) % ALL_FLASHCARDS.length);
                }}
                className="py-3 rounded-xl bg-[#1CB0F6] text-white border-b-4 border-b-[#1899D6] active:translate-y-0.5 active:border-b-0 cursor-pointer"
              >
                Bom
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlashcardFlipped(false);
                  onEarnGems?.(5, 'Flashcard dominado');
                  setCurrentFlashcardIdx((i) => (i + 1) % ALL_FLASHCARDS.length);
                }}
                className="py-3 rounded-xl bg-[#58CC02] text-white border-b-4 border-b-[#58A700] active:translate-y-0.5 active:border-b-0 cursor-pointer"
              >
                Fácil
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: RUNNER ZERO-CHROME (1 QUESTION PER SCREEN)
  // =========================================================================
  if (!currentQuestion) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm text-[#777777]">Nenhuma questão encontrada para este filtro.</p>
        <DuoButton variant="secondary" onClick={() => setPracticeMode('lobby')}>
          Voltar ao Lobby
        </DuoButton>
      </div>
    );
  }

  const progressRatio = (currentIndex + 1) / currentQuestions.length;

  return (
    <div className="min-h-screen bg-white select-none flex flex-col justify-between pb-36">
      {/* Top 56px Zero-Chrome Bar */}
      <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-xs border-b-2 border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Exit Button */}
        <button
          type="button"
          onClick={() => setPracticeMode('lobby')}
          title="Sair da sessão"
          className="w-9 h-9 rounded-xl border border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress Bar (Green 16px) */}
        <div className="flex-1 max-w-md mx-2">
          <DuoProgressBar progressRatio={progressRatio} colorHex="#58CC02" />
        </div>

        {/* Counter */}
        <span className="font-mono text-xs font-bold text-[#777777] shrink-0">
          {currentIndex + 1} / {currentQuestions.length}
        </span>
      </header>

      {/* Main Focus Corridor (max-width: 680px) */}
      <main className="max-w-[680px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Question Header & Board Badge */}
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-bold text-[#777777]">
            {selectedTopic.code} • Questão #{currentIndex + 1}
          </span>
          <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#F7F7F7] text-[#3C3C3C] border border-[#E5E5E5]">
            {currentQuestion.board || 'CESGRANRIO'} • {currentQuestion.examContext || 'Petrobras'}
          </span>
        </div>

        {/* Question Prompt */}
        <div className="font-[var(--font-sans)] text-base sm:text-lg font-medium text-[#3C3C3C] leading-relaxed">
          <MathMarkdown text={currentQuestion.statementMarkdown} />
        </div>

        {/* Multiple Choice Options (ChoiceTiles) */}
        <div className="space-y-3 pt-2">
          {currentQuestion.options && currentQuestion.options.length > 0 ? (
            currentQuestion.options.map((optText, idx) => {
              const keycap = ['A', 'B', 'C', 'D', 'E'][idx] ?? String(idx);
              const isThisCorrect =
                currentQuestion.correctIndex !== undefined
                  ? idx === currentQuestion.correctIndex
                  : false;

              let tileState: 'neutral' | 'selected' | 'correct' | 'wrong' = 'neutral';
              if (feedbackState === 'correct') {
                if (isThisCorrect) tileState = 'correct';
              } else if (feedbackState === 'wrong') {
                if (isThisCorrect) tileState = 'correct';
                if (selectedOption === String(idx)) tileState = 'wrong';
              } else if (selectedOption === String(idx)) {
                tileState = 'selected';
              }

              return (
                <ChoiceTile
                  key={idx}
                  keycap={keycap}
                  state={tileState}
                  disabled={feedbackState === 'correct' || feedbackState === 'wrong'}
                  onClick={() => handleSelectChoice(String(idx))}
                >
                  <MathMarkdown text={optText} />
                </ChoiceTile>
              );
            })
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {(['C', 'E'] as const).map((key) => {
                const isC = key === 'C';
                const isThisCorrect = currentQuestion.correctBoolean === isC;
                let tileState: 'neutral' | 'selected' | 'correct' | 'wrong' = 'neutral';
                if (feedbackState === 'correct') {
                  if (isThisCorrect) tileState = 'correct';
                } else if (feedbackState === 'wrong') {
                  if (isThisCorrect) tileState = 'correct';
                  if (selectedOption === key) tileState = 'wrong';
                } else if (selectedOption === key) {
                  tileState = 'selected';
                }

                return (
                  <ChoiceTile
                    key={key}
                    keycap={key}
                    state={tileState}
                    disabled={feedbackState === 'correct' || feedbackState === 'wrong'}
                    onClick={() => handleSelectChoice(key)}
                  >
                    <span>{isC ? 'Certo' : 'Errado'}</span>
                  </ChoiceTile>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Fixed FeedbackSheet */}
      <FeedbackSheet
        state={feedbackState}
        correctAnswerKeycap={
          currentQuestion.correctIndex !== undefined
            ? ['A', 'B', 'C', 'D', 'E'][currentQuestion.correctIndex] ?? 'A'
            : currentQuestion.correctBoolean !== undefined
            ? currentQuestion.correctBoolean
              ? 'Certo'
              : 'Errado'
            : 'A'
        }
        selectedCause={selectedErrorCause}
        onSelectCause={handleSelectErrorCause}
        onSkip={handleContinueNext}
        onCheck={handleCheckAnswer}
        onContinue={handleContinueNext}
        onOpenSolutionModal={() => setSolutionModalOpen(true)}
      />

      {/* Solution & Analytical LaTeX Deduction Modal */}
      {solutionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl select-none max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#777777]">
                  Gabarito Comentado • Alternativa{' '}
                  {currentQuestion.correctIndex !== undefined
                    ? ['A', 'B', 'C', 'D', 'E'][currentQuestion.correctIndex] ?? ''
                    : currentQuestion.correctBoolean !== undefined
                    ? currentQuestion.correctBoolean
                      ? 'Certo'
                      : 'Errado'
                    : ''}
                </span>
                <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C]">
                  Resolução Passo a Passo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSolutionModalOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="font-[var(--font-sans)] text-base sm:text-lg text-[#3C3C3C] leading-relaxed space-y-3">
              <MathMarkdown text={currentQuestion.solutionStepsMarkdown.join('\n\n')} />
            </div>

            {/* Exam Tip */}
            {currentQuestion.trapNote && (
              <div className="p-3.5 bg-[#FEF6DC] border border-[#FFC800] rounded-xl text-sm text-[#3C3C3C] space-y-1">
                <span className="font-bold text-[#E5A400] block text-xs uppercase tracking-wide">Pegadinha / Dica de Prova:</span>
                <MathMarkdown text={currentQuestion.trapNote} />
              </div>
            )}

            <DuoButton
              variant="instructive"
              fullWidth
              onClick={() => setSolutionModalOpen(false)}
            >
              Entendido
            </DuoButton>
          </div>
        </div>
      )}
    </div>
  );
};
