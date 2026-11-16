import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  PenLine,
  Save,
  ShieldAlert,
  Tag,
  XCircle,
} from 'lucide-react';
import {
  ALL_MICROTOPICS,
  ALL_QUESTIONS,
  getMicrotopicsForTrack,
} from '../../data/curriculum';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import { classifyEngineerLevel } from '../../engine/psychometrics';
import {
  applyErrorTagToLastAttempt,
  loadSavedExerciseSession,
  recordQuestionAttempt,
  saveExerciseSession,
} from '../../utils/storage';
import type {
  ErrorCategory,
  ExamBoard,
  ExerciseQuestion,
  UserStudyProfile,
} from '../../types/study';
import { CopyAbilityBadge } from '../KirbyArtwork';
import { MathMarkdown } from '../MathMarkdown';
import type { AppViewId } from './DashboardView';

interface ExercisesViewProps {
  profile: UserStudyProfile;
  initialMicrotopicFilter?: string;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  onEarnGems?: (gems: number, reason: string) => void;
}

type ExamCategoryFilter = 'all' | 'concurso' | 'vestibular' | 'europa';
type DifficultyLadderFilter =
  | 'basic-first'
  | 'easy-only'
  | 'mid-only'
  | 'hard-only'
  | 'all';

const ERROR_TAGS: Array<{
  id: ErrorCategory;
  label: string;
  desc: string;
}> = [
  {
    id: 'conceptual',
    label: 'Conceito / Modelo Físico',
    desc: 'Dúvida na lei física ou hipótese da equação',
  },
  {
    id: 'slip',
    label: 'Cálculo / Unidade (SI)',
    desc: 'Conceito certo, erro em álgebra, sinal ou potência de 10',
  },
  {
    id: 'normative',
    label: 'Critério de Norma',
    desc: 'Detalhe de ASME VIII, API 610, NR-10, NR-13 ou NBR 5410',
  },
  {
    id: 'trap',
    label: 'Interpretação / Enunciado',
    desc: 'Leitura apressada de condição ou exceção da banca',
  },
];

const PAGE_WINDOW_SIZE = 30;

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  profile,
  initialMicrotopicFilter = 'all',
  onUpdateProfile,
  onNavigate,
  onEarnGems,
}) => {
  const savedSession = useMemo(() => loadSavedExerciseSession(), []);

  const trackMicrotopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const [microtopicFilter, setMicrotopicFilter] = useState<string>(() => {
    if (initialMicrotopicFilter && initialMicrotopicFilter !== 'all') {
      return initialMicrotopicFilter;
    }
    return savedSession?.microtopicFilter ?? 'all';
  });

  const [categoryFilter, setCategoryFilter] = useState<ExamCategoryFilter>(
    () => (savedSession?.categoryFilter as ExamCategoryFilter) ?? 'all'
  );

  const [difficultyLadder, setDifficultyLadder] =
    useState<DifficultyLadderFilter>('basic-first');

  const [boardFilter, setBoardFilter] = useState<
    ExamBoard | 'all' | 'all_europe' | 'all_vestibular'
  >(
    () =>
      (savedSession?.boardFilter as
        | ExamBoard
        | 'all'
        | 'all_europe'
        | 'all_vestibular') ?? 'all'
  );

  const [typeFilter, setTypeFilter] = useState<'all' | 'mcq5' | 'cebraspe_tf'>(
    () => savedSession?.typeFilter ?? 'all'
  );
  const [onlyUnresolved, setOnlyUnresolved] = useState<boolean>(
    () => savedSession?.onlyUnresolved ?? false
  );
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchText, setScratchText] = useState<string>(
    () => savedSession?.scratchText ?? ''
  );
  const [jumpInput, setJumpInput] = useState('');
  const [lastSavedLabel, setLastSavedLabel] = useState<string>(
    'Progresso salvo automaticamente'
  );

  // Sync if user clicked a specific subject's "Questões" button from another view
  useEffect(() => {
    if (initialMicrotopicFilter && initialMicrotopicFilter !== 'all') {
      setMicrotopicFilter(initialMicrotopicFilter);
      setCurrentIdx(0);
    }
  }, [initialMicrotopicFilter]);

  // Fast O(1) lookup map of last attempt status per questionId
  const questionStatusMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const mtProg of Object.values(profile.microtopics)) {
      for (const r of mtProg.responses) {
        map.set(r.questionId, r.correct);
      }
    }
    return map;
  }, [profile.microtopics]);

  const courseTopics = useMemo(() => {
    if (courseFilter === 'all') return ALL_MICROTOPICS;
    return ALL_MICROTOPICS.filter((m) => m.planetId === courseFilter);
  }, [courseFilter]);

  const filteredQuestions = useMemo(() => {
    const validTrackIds = new Set(trackMicrotopics.map((m) => m.id));
    const validCourseIds = new Set(courseTopics.map((m) => m.id));
    const list = ALL_QUESTIONS.filter((q) => {
      if (microtopicFilter === 'all') {
        if (courseFilter !== 'all') {
          if (!validCourseIds.has(q.microtopicId)) return false;
        } else if (!validTrackIds.has(q.microtopicId)) {
          return false;
        }
      } else if (q.microtopicId !== microtopicFilter) {
        return false;
      }

      if (categoryFilter === 'vestibular') {
        if (!q.board.startsWith('Vestibular')) return false;
      } else if (categoryFilter === 'europa') {
        if (!q.board.startsWith('Europa')) return false;
      } else if (categoryFilter === 'concurso') {
        if (q.board.startsWith('Vestibular') || q.board.startsWith('Europa')) {
          return false;
        }
      }

      if (boardFilter === 'all_europe') {
        if (!q.board.startsWith('Europa')) return false;
      } else if (boardFilter === 'all_vestibular') {
        if (!q.board.startsWith('Vestibular')) return false;
      } else if (boardFilter !== 'all' && q.board !== boardFilter) {
        return false;
      }

      if (typeFilter !== 'all' && q.questionType !== typeFilter) return false;
      if (onlyUnresolved) {
        if (questionStatusMap.get(q.id) === true) return false;
      }

      if (difficultyLadder === 'easy-only') {
        if (q.irt.b > -0.15) return false;
      } else if (difficultyLadder === 'mid-only') {
        if (q.irt.b <= -0.15 || q.irt.b > 0.85) return false;
      } else if (difficultyLadder === 'hard-only') {
        if (q.irt.b <= 0.85) return false;
      }

      return true;
    });

    if (difficultyLadder === 'basic-first') {
      return [...list].sort((a, b) => a.irt.b - b.irt.b);
    }
    return list;
  }, [
    trackMicrotopics,
    courseTopics,
    courseFilter,
    microtopicFilter,
    categoryFilter,
    boardFilter,
    typeFilter,
    onlyUnresolved,
    questionStatusMap,
    difficultyLadder,
  ]);

  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    if (initialMicrotopicFilter && initialMicrotopicFilter !== 'all') {
      return 0;
    }
    return savedSession?.currentIdx ?? 0;
  });

  const [selectedMcqIdx, setSelectedMcqIdx] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [wasGuess, setWasGuess] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [submissionFeedback, setSubmissionFeedback] = useState<{
    questionId: string;
    correct: boolean;
    deltaTheta: number;
    deltaPKnown: number;
    taggedCategory?: ErrorCategory;
  } | null>(null);

  const safeIdx =
    filteredQuestions.length > 0
      ? Math.min(currentIdx, filteredQuestions.length - 1)
      : 0;

  const currentQuestion: ExerciseQuestion | undefined =
    filteredQuestions[safeIdx] ?? filteredQuestions[0];

  // Auto-save current exercise session state on every change
  useEffect(() => {
    saveExerciseSession({
      microtopicFilter,
      boardFilter,
      categoryFilter,
      typeFilter,
      onlyUnresolved,
      currentIdx: safeIdx,
      scratchText,
      savedAtISO: new Date().toISOString(),
    });
  }, [
    microtopicFilter,
    boardFilter,
    categoryFilter,
    typeFilter,
    onlyUnresolved,
    safeIdx,
    scratchText,
  ]);

  useEffect(() => {
    if (
      !currentQuestion ||
      submissionFeedback?.questionId === currentQuestion.id
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [currentQuestion, submissionFeedback]);

  const goToIndex = (nextIdx: number) => {
    if (filteredQuestions.length === 0) return;
    const bounded = Math.max(
      0,
      Math.min(filteredQuestions.length - 1, nextIdx)
    );
    setCurrentIdx(bounded);
    setSelectedMcqIdx(null);
    setSelectedBool(null);
    setWasGuess(false);
    setSubmissionFeedback(null);
    setElapsedSec(0);
  };

  const handleFilterResetIndex = () => {
    setCurrentIdx(0);
    setSelectedMcqIdx(null);
    setSelectedBool(null);
    setWasGuess(false);
    setSubmissionFeedback(null);
    setElapsedSec(0);
  };

  const handleSubmit = () => {
    if (!currentQuestion) return;
    const isMcq = currentQuestion.questionType === 'mcq5';
    if (isMcq && selectedMcqIdx === null) return;
    if (!isMcq && selectedBool === null) return;

    const correct = isMcq
      ? selectedMcqIdx === currentQuestion.correctIndex
      : selectedBool === currentQuestion.correctBoolean;

    const { nextProfile, deltaTheta, deltaPKnown } = recordQuestionAttempt(
      profile,
      {
        question: currentQuestion,
        correct,
        timeSpentSec: Math.max(10, elapsedSec),
        wasGuess,
      }
    );

    onUpdateProfile({
      ...nextProfile,
      selectedMicrotopicId: currentQuestion.microtopicId,
    });

    const nowTime = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastSavedLabel(`Salvo automaticamente às ${nowTime}`);

    setSubmissionFeedback({
      questionId: currentQuestion.id,
      correct,
      deltaTheta,
      deltaPKnown,
    });

    if (onEarnGems) {
      onEarnGems(
        correct ? 20 : 10,
        correct
          ? `✅ Acertou questão de ${currentQuestion.microtopicId.toUpperCase()} (+20 💎)`
          : `📖 Praticou questão e revisou resolução de ${currentQuestion.microtopicId.toUpperCase()} (+10 💎)`
      );
    }
  };

  const handleTagError = (category: ErrorCategory) => {
    if (!currentQuestion || !submissionFeedback) return;
    if (submissionFeedback.taggedCategory) return;

    const nextProfile = applyErrorTagToLastAttempt(
      profile,
      currentQuestion.microtopicId,
      currentQuestion.id,
      category
    );
    onUpdateProfile(nextProfile);
    setSubmissionFeedback({
      ...submissionFeedback,
      taggedCategory: category,
    });
  };

  const currentMt = currentQuestion
    ? ALL_MICROTOPICS.find((m) => m.id === currentQuestion.microtopicId)
    : undefined;
  const currentMtProgress = currentQuestion
    ? profile.microtopics[currentQuestion.microtopicId]
    : undefined;

  const isSubmittedForCurrent =
    Boolean(currentQuestion) &&
    submissionFeedback?.questionId === currentQuestion?.id;

  // Count how many questions in the current filter are already solved
  const solvedInFilterCount = useMemo(() => {
    let count = 0;
    for (const q of filteredQuestions) {
      if (questionStatusMap.has(q.id)) count++;
    }
    return count;
  }, [filteredQuestions, questionStatusMap]);

  // Paginated window of 30 questions around safeIdx
  const pageStart =
    Math.floor(safeIdx / PAGE_WINDOW_SIZE) * PAGE_WINDOW_SIZE;
  const pageEnd = Math.min(
    filteredQuestions.length,
    pageStart + PAGE_WINDOW_SIZE
  );
  const visiblePageQuestions = filteredQuestions.slice(pageStart, pageEnd);

  return (
    <div className="space-y-5">
      {/* Clean, Compact Duolingo-Style Top Bar (Separado por Cursos!) */}
      <section className="dream-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Course + Unit + Difficulty Selectors */}
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <select
              aria-label="Filtrar por Curso"
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setMicrotopicFilter('all');
                handleFilterResetIndex();
              }}
              className="px-3 py-1.5 text-xs font-bold rounded-xl border border-[var(--border-strong)] bg-[var(--kirby-pink-soft)]/60 text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
            >
              <option value="all">📚 Todos os 7 Cursos</option>
              {PLANETS.map((p, i) => (
                <option key={p.id} value={p.id}>
                  Curso {i + 1}: {p.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por Unidade"
              value={microtopicFilter}
              onChange={(e) => {
                setMicrotopicFilter(e.target.value);
                handleFilterResetIndex();
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] max-w-xs truncate focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
            >
              <option value="all">
                Todas as Unidades ({courseTopics.length} unid.)
              </option>
              {courseTopics.map((mt) => (
                <option key={mt.id} value={mt.id}>
                  {mt.code} — {mt.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Nível de dificuldade"
              value={difficultyLadder}
              onChange={(e) => {
                setDifficultyLadder(e.target.value as DifficultyLadderFilter);
                handleFilterResetIndex();
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
            >
              <option value="basic-first">🌱 Ordem Progressiva (Fáceis 1º)</option>
              <option value="easy-only">🟢 1. Só Básicas (Aquecimento)</option>
              <option value="mid-only">🟡 2. Nível Intermediário</option>
              <option value="hard-only">🔴 3. Nível Avançado & Europa</option>
              <option value="all">📋 Ordem Original</option>
            </select>

            <select
              aria-label="Categoria de prova"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as ExamCategoryFilter);
                handleFilterResetIndex();
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
            >
              <option value="all">Todas as Origens ({filteredQuestions.length})</option>
              <option value="concurso">Concursos (Petrobras / Cebraspe / FGV)</option>
              <option value="vestibular">Vestibulares (ITA / IME / FUVEST)</option>
              <option value="europa">Processos Europeus (CERN / ESA / UE)</option>
            </select>
          </div>

          {/* Right Action Pills: Question Jump Drawer + Scratchpad + Auto-Save Status */}
          <div className="flex items-center gap-2 shrink-0">
            <span
              title={lastSavedLabel}
              className="hidden xl:inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg"
            >
              <Save className="w-3 h-3" />
              Salvo ({solvedInFilterCount} feitas)
            </span>

            <button
              type="button"
              onClick={() => setShowFilterDrawer((o) => !o)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                showFilterDrawer
                  ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--kirby-pink)]'
              }`}
            >
              🔢 Pular Questão / Banca ▾
            </button>

            <button
              type="button"
              onClick={() => setShowScratchpad((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                showScratchpad
                  ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Rascunho</span>
            </button>
          </div>
        </div>

        {/* Collapsible Drawer: Specific Board, Modality & 30-Question Jump Strip */}
        {showFilterDrawer && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Banca Específica
                </label>
                <select
                  value={boardFilter}
                  onChange={(e) => {
                    setBoardFilter(
                      e.target.value as
                        | ExamBoard
                        | 'all'
                        | 'all_europe'
                        | 'all_vestibular'
                    );
                    handleFilterResetIndex();
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  <option value="all">Todas as Bancas</option>
                  <option value="Cesgranrio">Cesgranrio (Petrobras / Transpetro)</option>
                  <option value="Cebraspe">Cebraspe (Certo / Errado)</option>
                  <option value="FGV">FGV</option>
                  <option value="Marinha CP-CEM">Marinha CP-CEM</option>
                  <option value="Vunesp">Vunesp</option>
                  <option value="Vestibular — ITA / IME">Vestibular — ITA / IME</option>
                  <option value="Vestibular — FUVEST / UNICAMP">Vestibular — FUVEST / UNICAMP</option>
                  <option value="Europa — CERN / ESA">Europa — CERN / ESA</option>
                  <option value="Europa — Energy Offshore (Equinor/Shell)">Europa — Offshore (Equinor/Shell)</option>
                  <option value="Europa — EPSO / UE">Europa — EPSO / UE</option>
                  <option value="Europa — CEng / Ordem dos Engenheiros">Europa — Ordem dos Engenheiros</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Formato da Questão
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as 'all' | 'mcq5' | 'cebraspe_tf');
                    handleFilterResetIndex();
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  <option value="all">Múltipla Escolha + Certo/Errado</option>
                  <option value="mcq5">5 Alternativas (A–E)</option>
                  <option value="cebraspe_tf">Certo / Errado (Cebraspe)</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] cursor-pointer text-xs font-semibold text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={onlyUnresolved}
                    onChange={(e) => {
                      setOnlyUnresolved(e.target.checked);
                      handleFilterResetIndex();
                    }}
                  />
                  Somente ainda não acertadas
                </label>
              </div>
            </div>

            {filteredQuestions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={pageStart === 0}
                      onClick={() =>
                        goToIndex(Math.max(0, pageStart - PAGE_WINDOW_SIZE))
                      }
                      className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono font-semibold text-[11px] text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer"
                    >
                      « Anteriores {PAGE_WINDOW_SIZE}
                    </button>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)] px-1">
                      <strong>{pageStart + 1}</strong>–<strong>{pageEnd}</strong> de{' '}
                      <strong>{filteredQuestions.length.toLocaleString('pt-BR')}</strong>
                    </span>
                    <button
                      type="button"
                      disabled={pageEnd >= filteredQuestions.length}
                      onClick={() => goToIndex(pageEnd)}
                      className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono font-semibold text-[11px] text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer"
                    >
                      Próximas {PAGE_WINDOW_SIZE} »
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const num = Number(jumpInput);
                      if (!Number.isNaN(num) && num >= 1) {
                        goToIndex(num - 1);
                        setJumpInput('');
                      }
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Ir p/ nº:
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={filteredQuestions.length}
                      value={jumpInput}
                      onChange={(e) => setJumpInput(e.target.value)}
                      placeholder={`1..${filteredQuestions.length}`}
                      className="w-24 px-2 py-0.5 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    />
                    <button
                      type="submit"
                      className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-primary)] cursor-pointer"
                    >
                      Ir
                    </button>
                  </form>
                </div>

                <div className="flex flex-wrap gap-1">
                  {visiblePageQuestions.map((q, localIdx) => {
                    const idx = pageStart + localIdx;
                    const status = questionStatusMap.get(q.id);
                    const active = idx === safeIdx;
                    const pillCls = active
                      ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink)]'
                      : status === true
                        ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                        : status === false
                          ? 'bg-rose-500/15 text-rose-700 border-rose-500/30'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]';

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        className={`min-w-8 h-7 px-1.5 rounded-md text-[11px] font-mono font-bold border transition cursor-pointer ${pillCls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Active Question Sheet */}
      {!currentQuestion ? (
        <section className="dream-card p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Nenhuma questão encontrada para os filtros selecionados
          </h2>
          <button
            type="button"
            onClick={() => {
              setMicrotopicFilter('all');
              setCategoryFilter('all');
              setBoardFilter('all');
              setTypeFilter('all');
              setOnlyUnresolved(false);
              handleFilterResetIndex();
            }}
            className="dream-btn-primary px-4 py-1.5 text-xs cursor-pointer"
          >
            Limpar Filtros
          </button>
        </section>
      ) : (
        <div
          className={`grid grid-cols-1 ${
            showScratchpad ? 'lg:grid-cols-12' : ''
          } gap-5 items-start`}
        >
          <section
            className={`${
              showScratchpad ? 'lg:col-span-8' : ''
            } dream-card p-5 sm:p-6 space-y-5`}
          >
            {/* Question Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[var(--kirby-pink)] text-white">
                  Q{safeIdx + 1}/{filteredQuestions.length.toLocaleString('pt-BR')}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
                  {currentQuestion.board} • {currentQuestion.examContext}
                </span>
                {currentMt && (
                  <>
                    <CopyAbilityBadge ability={currentMt.copyAbility} />
                    <button
                      type="button"
                      onClick={() => onNavigate('biblioteca', currentMt.id)}
                      className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] text-[var(--text-secondary)] border border-[var(--border-subtle)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3 text-[var(--kirby-pink)]" />
                      {currentMt.code}: Abrir Teoria
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
                <Clock className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
                <span className="font-bold text-[var(--text-primary)]">
                  {Math.floor(elapsedSec / 60)}:
                  {String(elapsedSec % 60).padStart(2, '0')}
                </span>
                <span>
                  / {Math.round(currentQuestion.recommendedTimeSec / 60)}m
                </span>
              </div>
            </div>

            {/* Question Statement */}
            <div className="p-4 sm:p-5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <MathMarkdown
                text={currentQuestion.statementMarkdown}
                className="text-sm sm:text-[15px] leading-relaxed"
              />
            </div>

            {/* Options */}
            {currentQuestion.questionType === 'mcq5' &&
            currentQuestion.options ? (
              <div className="space-y-2">
                {currentQuestion.options.map((opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D', 'E'][idx];
                  const isSelected = selectedMcqIdx === idx;
                  const isCorrectOpt = currentQuestion.correctIndex === idx;

                  let cls =
                    'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]';
                  if (isSubmittedForCurrent) {
                    if (isCorrectOpt) {
                      cls =
                        'bg-emerald-500/15 border-emerald-500 text-[var(--text-primary)]';
                    } else if (isSelected && !isCorrectOpt) {
                      cls =
                        'bg-rose-500/15 border-rose-500 text-[var(--text-primary)]';
                    } else {
                      cls =
                        'bg-[var(--bg-surface)] border-[var(--border-subtle)] opacity-60';
                    }
                  } else if (isSelected) {
                    cls =
                      'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] text-[var(--text-primary)]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isSubmittedForCurrent}
                      onClick={() => setSelectedMcqIdx(idx)}
                      className={`w-full text-left p-3 rounded-lg border transition flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="shrink-0 w-6 h-6 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono font-bold text-xs flex items-center justify-center text-[var(--text-primary)]">
                        {letter}
                      </span>
                      <div className="flex-1 text-sm">
                        <MathMarkdown text={opt} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-[var(--warp-gold)]" />
                  Item estilo Cebraspe: 1 erro anula 1 acerto (-1 ponto líquido).
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[true, false].map((boolVal) => {
                    const label = boolVal ? 'CERTO (C)' : 'ERRADO (E)';
                    const isSelected = selectedBool === boolVal;
                    const isCorrectVal =
                      currentQuestion.correctBoolean === boolVal;
                    let cls =
                      'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]';
                    if (isSubmittedForCurrent) {
                      if (isCorrectVal) {
                        cls =
                          'bg-emerald-500/15 border-emerald-500 text-[var(--text-primary)]';
                      } else if (isSelected && !isCorrectVal) {
                        cls =
                          'bg-rose-500/15 border-rose-500 text-[var(--text-primary)]';
                      }
                    } else if (isSelected) {
                      cls =
                        'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] text-[var(--text-primary)]';
                    }

                    return (
                      <button
                        key={String(boolVal)}
                        type="button"
                        disabled={isSubmittedForCurrent}
                        onClick={() => setSelectedBool(boolVal)}
                        className={`p-3.5 rounded-lg border font-bold text-sm transition cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Submit / Navigation Footer */}
            {!isSubmittedForCurrent ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wasGuess}
                    onChange={(e) => setWasGuess(e.target.checked)}
                  />
                  <HelpCircle className="w-3.5 h-3.5 text-[var(--warp-gold)]" />
                  Marcar se respondeu com dúvida / chute
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToIndex(safeIdx - 1)}
                    disabled={safeIdx === 0}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Anterior
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={
                      currentQuestion.questionType === 'mcq5'
                        ? selectedMcqIdx === null
                        : selectedBool === null
                    }
                    className="dream-btn-primary px-4 py-1.5 text-xs disabled:opacity-45 cursor-pointer"
                  >
                    Confirmar e Salvar Resposta
                  </button>
                  <button
                    type="button"
                    onClick={() => goToIndex(safeIdx + 1)}
                    disabled={safeIdx >= filteredQuestions.length - 1}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Pular <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
                {/* Result Banner */}
                {submissionFeedback && (
                  <div
                    className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      submissionFeedback.correct
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--text-primary)]'
                        : 'bg-rose-500/10 border-rose-500/30 text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {submissionFeedback.correct ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-sm flex flex-wrap items-center gap-2">
                          <span>
                            {submissionFeedback.correct
                              ? 'Resposta Correta! (Salva no seu perfil ✓)'
                              : 'Resposta Incorreta — Confira a dedução abaixo'}
                          </span>
                          {currentMtProgress && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                classifyEngineerLevel({
                                  attempts: currentMtProgress.responses.length,
                                  accuracyPct: Math.round(
                                    (currentMtProgress.responses.filter(
                                      (r) => r.correct
                                    ).length /
                                      Math.max(
                                        1,
                                        currentMtProgress.responses.length
                                      )) *
                                      100
                                  ),
                                  theta: currentMtProgress.theta,
                                }).badgeCls
                              }`}
                            >
                              {
                                classifyEngineerLevel({
                                  attempts: currentMtProgress.responses.length,
                                  accuracyPct: Math.round(
                                    (currentMtProgress.responses.filter(
                                      (r) => r.correct
                                    ).length /
                                      Math.max(
                                        1,
                                        currentMtProgress.responses.length
                                      )) *
                                      100
                                  ),
                                  theta: currentMtProgress.theta,
                                }).label
                              }
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-[var(--text-secondary)]">
                          Domínio da matéria:{' '}
                          {((currentMtProgress?.pKnown ?? 0) * 100).toFixed(1)}% (
                          {submissionFeedback.deltaPKnown >= 0 ? '+' : ''}
                          {(submissionFeedback.deltaPKnown * 100).toFixed(1)}%) •
                          θ̂ = {currentMtProgress?.theta.toFixed(2)} •{' '}
                          {currentMtProgress?.responses.length ?? 0} respondidas nesta matéria
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => goToIndex(safeIdx + 1)}
                      disabled={safeIdx >= filteredQuestions.length - 1}
                      className="dream-btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      Próxima Questão <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Error Diagnosis Bar */}
                {submissionFeedback && !submissionFeedback.correct && (
                  <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                    <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
                      Qual foi o motivo principal do erro? (Salva automaticamente)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {ERROR_TAGS.map((tag) => {
                        const chosen =
                          submissionFeedback.taggedCategory === tag.id;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            disabled={Boolean(submissionFeedback.taggedCategory)}
                            onClick={() => handleTagError(tag.id)}
                            className={`text-left p-2.5 rounded-lg border transition cursor-pointer disabled:cursor-default ${
                              chosen
                                ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] font-semibold'
                                : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                            }`}
                          >
                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              {tag.label}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                              {tag.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Analytical Step-by-Step Solution */}
                <div className="p-4 sm:p-5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    Resolução Analítica Passo a Passo
                  </div>

                  <ol className="space-y-2">
                    {currentQuestion.solutionStepsMarkdown.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm"
                      >
                        <span className="shrink-0 w-5 h-5 rounded bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] font-mono font-bold text-xs flex items-center justify-center">
                          {i + 1}
                        </span>
                        <div className="flex-1">
                          <MathMarkdown text={step} />
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-[var(--text-primary)]">
                    <strong>Conclusão & Gabarito:</strong>{' '}
                    <MathMarkdown
                      text={currentQuestion.finalDiagnosis}
                      className="inline"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--bg-accent-soft)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[var(--maxim-red)] shrink-0 mt-0.5" />
                    <div>
                      <strong>Ponto de Atenção na Banca:</strong>{' '}
                      {currentQuestion.trapNote}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Optional Scratchpad Column for Calculations */}
          {showScratchpad && (
            <aside className="lg:col-span-4 dream-card p-4 space-y-2.5 lg:sticky lg:top-16">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Folha de Rascunho (Salva Auto)
                </span>
                <button
                  type="button"
                  onClick={() => setScratchText('')}
                  className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Limpar
                </button>
              </div>
              <textarea
                value={scratchText}
                onChange={(e) => setScratchText(e.target.value)}
                rows={14}
                placeholder="Escreva seus dados do enunciado, conversões de unidades (MPa, kW, p.u., rad/s) e passagens algébricas... Tudo aqui fica salvo automaticamente!"
                className="w-full p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)]"
              />
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
