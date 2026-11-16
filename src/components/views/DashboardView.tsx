import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  Flame,
  Gift,
  Heart,
  HelpCircle,
  Play,
  Swords,
} from 'lucide-react';
import {
  ALL_FLASHCARDS,
  ALL_MICROTOPICS,
} from '../../data/curriculum';
import {
  DAILY_GOAL_MODES,
  type MomoOffensiveState,
  recordMomoStudyActivity,
} from '../../data/momoOffensiveEngine';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import type {
  PlanetId,
  UserStudyProfile,
} from '../../types/study';
import {
  KirbyMascot,
  type KirbyMascotVariant,
} from '../KirbyArtwork';

export type AppViewId =
  | 'dashboard'
  | 'ofensiva'
  | 'ipad-studio'
  | 'rotina'
  | 'biblioteca'
  | 'exercicios'
  | 'auto-revisao'
  | 'matriz'
  | 'simulados';

interface DashboardViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  onOpenTutorialModal?: () => void;
  momoState?: MomoOffensiveState;
  onUpdateMomoState?: (next: MomoOffensiveState) => void;
  activeCourseId?: PlanetId;
  onSelectCourse?: (courseId: PlanetId) => void;
  deviceMode?: 'ipad' | 'pc';
}

const LOVE_NOTES: Array<{
  title: string;
  message: string;
  mascot: KirbyMascotVariant;
}> = [
  {
    title: 'Para o meu amor, Thaisa ♥',
    message:
      'Fiz o StudyMyLove inteirinho pensando em você. Eu te amo demais e tenho um orgulho imenso da mulher dedicada, inteligente e incrível que você é. Escolha um curso por vez e vá no seu ritmo!',
    mascot: 'classic',
  },
  {
    title: 'Um passo de cada vez ♥',
    message:
      'Cada bolinha concluída aqui dentro é mais um passo rumo à sua aprovação. Você é brilhante, meu amor. Estou sempre ao seu lado torcendo por cada conquista sua!',
    mascot: 'waddledee',
  },
  {
    title: 'Cuide de você enquanto estuda ♥',
    message:
      'Não esqueça de beber água, alongar os ombros e fazer suas pausas! A sua saúde e o seu bem-estar vêm sempre em primeiro lugar. Te amo daqui até Dream Land ♥',
    mascot: 'sleep',
  },
  {
    title: 'Minha engenheira favorita ♥',
    message:
      'Quando algum tema parecer difícil, comece pelo Passo 1 (Base do Zero) sem pressa. Você tem uma mente admirável e uma força linda. Te amo infinitamente!',
    mascot: 'starride',
  },
];

const DUOLINGO_UNIT_STEPS = [
  {
    step: 1,
    emoji: '🌱',
    title: 'Base do Zero',
    subtitle: 'Intuição simples e explicação sem medo (Apostila Degrau 1)',
    xp: 20,
    gems: 25,
    targetView: 'biblioteca' as AppViewId,
    offsetClass: 'translate-x-0',
  },
  {
    step: 2,
    emoji: '📖',
    title: 'Exemplo Passo a Passo',
    subtitle: 'Fórmula traduzida e conta resolvida linha por linha',
    xp: 25,
    gems: 25,
    targetView: 'biblioteca' as AppViewId,
    offsetClass: '-translate-x-6 sm:-translate-x-10',
  },
  {
    step: 3,
    emoji: '✏️',
    title: 'Prática Fácil',
    subtitle: 'Questões básicas de aquecimento para ganhar confiança',
    xp: 30,
    gems: 35,
    targetView: 'exercicios' as AppViewId,
    offsetClass: 'translate-x-0',
  },
  {
    step: 4,
    emoji: '🎯',
    title: 'Treino de Banca',
    subtitle: 'Questões estilo Petrobras, Vestibular e Europa',
    xp: 35,
    gems: 40,
    targetView: 'exercicios' as AppViewId,
    offsetClass: 'translate-x-6 sm:translate-x-10',
  },
  {
    step: 5,
    emoji: '👑',
    title: 'Coroa da Unidade',
    subtitle: 'Revisão espaçada rápida para fechar a unidade com coroa!',
    xp: 45,
    gems: 50,
    targetView: 'auto-revisao' as AppViewId,
    offsetClass: 'translate-x-0',
  },
];

const COURSE_NUMBER_LABELS: Record<PlanetId, { num: number; shortTitle: string; category: string }> = {
  'termofluidos': {
    num: 1,
    shortTitle: 'Termodinâmica & Fluidos',
    category: 'Engenharia Mecânica',
  },
  'solidos-materiais': {
    num: 2,
    shortTitle: 'Sólidos, Dinâmica & Materiais',
    category: 'Engenharia Mecânica',
  },
  'maquinas-equipamentos': {
    num: 3,
    shortTitle: 'Vibrações, Bombas & NR-13',
    category: 'Engenharia Mecânica',
  },
  'eletro-circuitos': {
    num: 4,
    shortTitle: 'Circuitos & Máquinas Elétricas',
    category: 'Engenharia Elétrica',
  },
  'potencia-protecao': {
    num: 5,
    shortTitle: 'Sistemas de Potência & NR-10',
    category: 'Engenharia Elétrica',
  },
  'controle-eletronica-mat': {
    num: 6,
    shortTitle: 'Controle, Eletrônica & Matemática',
    category: 'Controle & Exatas',
  },
  'basicos-interdisciplinar': {
    num: 7,
    shortTitle: 'Português & Inglês Técnico',
    category: 'Básico Eliminatório',
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onNavigate,
  onOpenTutorialModal,
  momoState,
  onUpdateMomoState,
  activeCourseId: propCourseId,
  onSelectCourse,
}) => {
  const [localCourseId, setLocalCourseId] = useState<PlanetId>('termofluidos');
  const activeCourseId = propCourseId ?? localCourseId;

  const [courseDrawerOpen, setCourseDrawerOpen] = useState(false);
  const [loveNoteIdx, setLoveNoteIdx] = useState(0);
  const [selectedStepPopover, setSelectedStepPopover] = useState<{
    mtId: string;
    step: number;
  } | null>(null);

  const handleChooseCourse = (cId: PlanetId) => {
    setLocalCourseId(cId);
    if (onSelectCourse) {
      onSelectCourse(cId);
    }
    setCourseDrawerOpen(false);
    setSelectedStepPopover(null);
  };

  // Precompute stats for each of the 7 Courses
  const coursesWithStats = useMemo(() => {
    return PLANETS.map((planet) => {
      const units = ALL_MICROTOPICS.filter((m) => m.planetId === planet.id);
      const totalSteps = units.length * 5;
      let completedSteps = 0;
      let crowns = 0;

      for (const u of units) {
        const prog = profile.microtopics[u.id];
        const lvl =
          momoState?.duolingoNodeLevelByTopic[u.id] ??
          (prog?.readingCompleted ? 2 : 0);
        completedSteps += Math.min(5, lvl);
        if (lvl >= 5) crowns += 1;
      }

      const pct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
      const meta = COURSE_NUMBER_LABELS[planet.id];

      return {
        planet,
        meta,
        units,
        totalSteps,
        completedSteps,
        crowns,
        pct,
      };
    });
  }, [profile.microtopics, momoState?.duolingoNodeLevelByTopic]);

  const currentCourse =
    coursesWithStats.find((c) => c.planet.id === activeCourseId) ??
    coursesWithStats[0];

  const dueFlashcardsCount = useMemo(() => {
    const nowMs = Date.now();
    return ALL_FLASHCARDS.filter((fc) => {
      const p = profile.flashcards[fc.id];
      if (!p) return true;
      return new Date(p.nextReviewISO).getTime() <= nowMs;
    }).length;
  }, [profile.flashcards]);

  const handleStartStep = (
    microtopicId: string,
    stepObj: (typeof DUOLINGO_UNIT_STEPS)[number]
  ) => {
    if (momoState && onUpdateMomoState) {
      const mt = ALL_MICROTOPICS.find((m) => m.id === microtopicId);
      const updated = recordMomoStudyActivity(momoState, {
        xpEarned: stepObj.xp,
        gemsEarned: stepObj.gems,
        reasonText: `${stepObj.emoji} ${mt?.code ?? ''}: ${stepObj.title} (+${stepObj.gems} 💎)`,
        microtopicId,
        advanceNodeToAtLeast: stepObj.step,
      });
      onUpdateMomoState(updated);
    }
    setSelectedStepPopover(null);
    onNavigate(stepObj.targetView, microtopicId);
  };

  const handleQuickDailyCheckIn = () => {
    if (!momoState || !onUpdateMomoState) return;
    const updated = recordMomoStudyActivity(momoState, {
      xpEarned: 35,
      gemsEarned: 40,
      reasonText: '🔥 Check-in diário concluído!',
    });
    onUpdateMomoState(updated);
  };

  const currentLoveNote = LOVE_NOTES[loveNoteIdx % LOVE_NOTES.length];
  const goalCfg = momoState
    ? DAILY_GOAL_MODES[momoState.dailyGoalMode]
    : DAILY_GOAL_MODES.acolhedor;
  const dailyXpPct = momoState
    ? Math.min(100, Math.round((momoState.todayXP / goalCfg.targetXP) * 100))
    : 0;

  const nextReward = useMemo(() => {
    if (!momoState) return null;
    return (
      momoState.rewards.find(
        (r) => !r.redeemed && r.requiredStreakDays > momoState.streakDays
      ) ??
      momoState.rewards.find((r) => !r.redeemed) ??
      momoState.rewards[momoState.rewards.length - 1]
    );
  }, [momoState]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* =====================================================================
          CENTER COLUMN (8 COLS): CLEAN DUOLINGO PC COURSE & UNIT PATH
          ===================================================================== */}
      <div className="lg:col-span-8 space-y-6">
        {/* 1. CLEAN COURSE SWITCHER BAR ("MEUS CURSOS") */}
        <section className="dream-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[var(--kirby-pink-soft)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
                <KirbyMascot ability={currentCourse.planet.copyAbility} size={42} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    Curso {currentCourse.meta.num} de 7 • {currentCourse.meta.category}
                  </span>
                </div>
                <h1 className="font-kirby text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
                  {currentCourse.meta.shortTitle}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCourseDrawerOpen((o) => !o)}
              className="duo-btn-3d px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--kirby-pink-soft)] border-2 border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>📚 Trocar Curso ({coursesWithStats.length} Cursos)</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  courseDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Horizontal Quick-Switch Pills for the 7 Courses */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {coursesWithStats.map((c) => {
              const active = c.planet.id === currentCourse.planet.id;
              return (
                <button
                  key={c.planet.id}
                  type="button"
                  onClick={() => handleChooseCourse(c.planet.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 border ${
                    active
                      ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)] shadow-2xs'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <span>Curso {c.meta.num}:</span>
                  <span>{c.meta.shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Course Progress Bar */}
          <div className="pt-1 flex items-center gap-3">
            <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--kirby-pink)] to-amber-400 transition-all duration-300"
                style={{ width: `${Math.max(4, currentCourse.pct)}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-[var(--text-secondary)] shrink-0">
              {currentCourse.units.length} unidades • {currentCourse.pct}%
            </span>
          </div>

          {/* Expandable Course Catalog Grid (Only when "Trocar Curso" is clicked) */}
          {courseDrawerOpen && (
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Escolha qual Curso você quer estudar agora (separado sem poluição):
                </span>
                <button
                  type="button"
                  onClick={() => setCourseDrawerOpen(false)}
                  className="text-xs font-semibold text-[var(--kirby-pink)] cursor-pointer"
                >
                  Fechar
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {coursesWithStats.map((c) => {
                  const isSelected = c.planet.id === currentCourse.planet.id;
                  return (
                    <button
                      key={c.planet.id}
                      type="button"
                      onClick={() => handleChooseCourse(c.planet.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--kirby-pink-soft)]/70 border-[var(--kirby-pink)]'
                          : 'bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-white border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                        <KirbyMascot ability={c.planet.copyAbility} size={40} />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                            Curso {c.meta.num} • {c.meta.category}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-[var(--text-secondary)]">
                            {c.units.length} unid.
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                          {c.meta.shortTitle}
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--kirby-pink)]"
                            style={{ width: `${Math.max(4, c.pct)}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 2. DUOLINGO VERTICAL LEARNING PATH FOR THE UNITS OF THIS COURSE ONLY */}
        <div className="space-y-8">
          {currentCourse.units.map((mt, unitIdx) => {
            const prog = profile.microtopics[mt.id];
            const pct = Math.round((prog?.pKnown ?? 0) * 100);
            const nodeLevel =
              momoState?.duolingoNodeLevelByTopic[mt.id] ??
              (prog?.readingCompleted ? 2 : 0);

            return (
              <section
                key={mt.id}
                className="dream-card overflow-hidden border-2 border-[var(--border-subtle)]"
              >
                {/* Duolingo Unit Header Banner */}
                <div className="p-4 sm:px-6 sm:py-5 bg-gradient-to-r from-[var(--kirby-pink-soft)] via-[var(--bg-elevated)] to-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-white border border-[var(--border-strong)] text-[var(--kirby-pink)]">
                        Unidade {unitIdx + 1} de {currentCourse.units.length} • {mt.code}
                      </span>
                      <span className="text-xs font-bold text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                        👑 {nodeLevel}/5 concluídos
                      </span>
                      {pct > 0 && (
                        <span className="text-xs font-mono text-[var(--text-secondary)]">
                          • {pct}% domínio
                        </span>
                      )}
                    </div>
                    <h2 className="font-kirby text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {mt.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('biblioteca', mt.id)}
                    className="duo-btn-3d shrink-0 px-4 py-2.5 rounded-xl bg-white border-2 border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--kirby-pink)] inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
                  >
                    <BookOpen className="w-4 h-4 text-[var(--kirby-pink)]" />
                    <span>GUIA / APOSTILA</span>
                  </button>
                </div>

                {/* Duolingo Vertical Stepping-Stones Path */}
                <div className="p-6 sm:py-8 flex flex-col items-center relative">
                  <div className="w-full max-w-md space-y-5 relative">
                    {DUOLINGO_UNIT_STEPS.map((stepObj) => {
                      const isDone = nodeLevel >= stepObj.step;
                      const isCurrent = nodeLevel + 1 === stepObj.step;
                      const isPopoverOpen =
                        selectedStepPopover?.mtId === mt.id &&
                        selectedStepPopover?.step === stepObj.step;

                      return (
                        <div
                          key={stepObj.step}
                          className={`flex flex-col items-center transition-transform ${stepObj.offsetClass}`}
                        >
                          {/* Floating "COMEÇAR" Pill on the Active Node (Classic Duolingo!) */}
                          {isCurrent && !isPopoverOpen && (
                            <div className="mb-1.5 px-3 py-1 rounded-full bg-[var(--kirby-pink)] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm animate-bounce">
                              Começar Aqui
                            </div>
                          )}

                          <div className="flex items-center gap-3.5 w-full justify-center">
                            {/* Circular Duolingo 3D Node Button */}
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedStepPopover(
                                  isPopoverOpen
                                    ? null
                                    : { mtId: mt.id, step: stepObj.step }
                                )
                              }
                              className={`duo-node-circle w-16 h-16 rounded-full flex items-center justify-center text-2xl shrink-0 cursor-pointer transition ${
                                isDone
                                  ? 'bg-emerald-500 border-b-4 border-emerald-700 text-white shadow-sm'
                                  : isCurrent
                                    ? 'bg-[var(--kirby-pink)] border-b-4 border-[var(--kirby-pink-deep)] text-white ring-4 ring-pink-200'
                                    : 'bg-[var(--bg-elevated)] border-b-4 border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--kirby-pink)]'
                              }`}
                              title={`${stepObj.step}. ${stepObj.title}`}
                            >
                              {isDone ? '✓' : stepObj.emoji}
                            </button>

                            {/* Clean Minimal Step Label beside the Circle */}
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedStepPopover(
                                  isPopoverOpen
                                    ? null
                                    : { mtId: mt.id, step: stepObj.step }
                                )
                              }
                              className={`w-56 sm:w-64 p-3 rounded-2xl border text-left transition cursor-pointer ${
                                isDone
                                  ? 'bg-emerald-50/60 border-emerald-300'
                                  : isCurrent
                                    ? 'bg-white border-2 border-[var(--kirby-pink)] shadow-2xs'
                                    : 'bg-[var(--bg-elevated)]/70 border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[var(--text-primary)]">
                                  {stepObj.step}. {stepObj.title}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-[var(--kirby-pink)]">
                                  +{stepObj.gems} 💎
                                </span>
                              </div>
                              <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                                {stepObj.subtitle}
                              </div>
                            </button>
                          </div>

                          {/* Clean Popover Action Card when Node is Clicked */}
                          {isPopoverOpen && (
                            <div className="mt-2.5 w-full max-w-sm p-4 rounded-2xl bg-white border-2 border-[var(--kirby-pink)] shadow-lg space-y-3 z-10">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold text-[var(--kirby-pink)]">
                                    Passo {stepObj.step} de 5 • {mt.code}
                                  </div>
                                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                                    {stepObj.emoji} {stepObj.title}
                                  </h3>
                                </div>
                                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200">
                                  +{stepObj.gems} 💎
                                </span>
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                {stepObj.subtitle}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleStartStep(mt.id, stepObj)}
                                className="duo-btn-3d w-full py-2.5 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-white" />
                                <span>
                                  {isDone
                                    ? 'Revisar Lição Agora'
                                    : 'Começar Lição Agora'}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Cute Kirby Companion sitting cleanly on the side of the first unit */}
                  {unitIdx === 0 && (
                    <div className="hidden md:flex flex-col items-center absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-95">
                      <KirbyMascot
                        ability={currentCourse.planet.copyAbility}
                        size={68}
                        className="animate-kirby-duo-bounce"
                      />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          RIGHT STICKY SIDEBAR (4 COLS): CLEAN DUOLINGO PC WIDGETS
          ===================================================================== */}
      <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
        {/* WIDGET 1: CARTINHA DE AMOR PARA A THAISA ♥ */}
        <section className="dream-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[var(--kirby-pink-soft)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
                <KirbyMascot ability={currentLoveNote.mascot} size={38} />
              </div>
              <div>
                <div className="text-[11px] font-bold text-[var(--kirby-pink)] flex items-center gap-1">
                  <Heart className="w-3 h-3 fill-[var(--kirby-pink)]" />
                  <span>Feito com amor</span>
                </div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {currentLoveNote.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLoveNoteIdx((i) => (i + 1) % LOVE_NOTES.length)}
              className="px-2.5 py-1 rounded-lg bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] text-[11px] font-bold cursor-pointer shrink-0"
              title="Ler outra mensagem de amor"
            >
              Outra ♥
            </button>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {currentLoveNote.message}
          </p>
        </section>

        {/* WIDGET 2: OFENSIVA DO MOMO & META DIÁRIA (COMPACT DUOLINGO WIDGET) */}
        {momoState && (
          <section className="dream-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Ofensiva & Meta de Hoje
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ofensiva')}
                className="text-xs font-bold text-[var(--kirby-pink)] hover:underline cursor-pointer"
              >
                Ver Calendário →
              </button>
            </div>

            {/* 3 Mini Stat Pills */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="font-kirby font-bold text-base text-orange-600">
                  🔥 {momoState.streakDays}d
                </div>
                <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                  Ofensiva
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-pink-50/80 border border-pink-200">
                <div className="font-kirby font-bold text-base text-pink-600">
                  💎 {momoState.gems}
                </div>
                <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                  Gemas
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-sky-50/80 border border-sky-200">
                <div className="font-kirby font-bold text-base text-sky-600">
                  🧊 {momoState.streakFreezes}/{momoState.maxStreakFreezes}
                </div>
                <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                  Bloqueios
                </div>
              </div>
            </div>

            {/* Daily XP Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">
                  Progresso de hoje:
                </span>
                <span className="font-mono font-bold text-[var(--kirby-pink)]">
                  {momoState.todayXP}/{goalCfg.targetXP} XP ({dailyXpPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 to-[var(--kirby-pink)] transition-all"
                  style={{ width: `${dailyXpPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickDailyCheckIn}
              className="duo-btn-3d w-full py-2.5 rounded-xl bg-orange-500 border-orange-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-white" />
              <span>
                {momoState.todayFlameLit
                  ? '✨ +1 Lição Concluída (+40 💎)'
                  : '🔥 Acender Foguinho de Hoje (+40 💎)'}
              </span>
            </button>
          </section>
        )}

        {/* WIDGET 3: PRÓXIMO VALE REAL COM O MOMO */}
        {momoState && nextReward && (
          <section className="dream-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--kirby-pink)] flex items-center gap-1">
                <Gift className="w-3.5 h-3.5" />
                <span>Próximo Vale com o Momo</span>
              </span>
              <span className="text-xs font-mono font-bold text-orange-700">
                🔥 {momoState.streakDays}/{nextReward.requiredStreakDays}d
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-2xl shrink-0">
                {nextReward.emoji}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {nextReward.title}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Faltam{' '}
                  <strong>
                    {Math.max(
                      0,
                      nextReward.requiredStreakDays - momoState.streakDays
                    )}{' '}
                    dias
                  </strong>{' '}
                  (ou {nextReward.optionalGemCost} 💎)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ofensiva')}
              className="w-full py-2 px-3 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--kirby-pink-soft)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <span>Ver Todos os Vales (Sushi 16d • Viagem 50d)</span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
            </button>
          </section>
        )}

        {/* WIDGET 4: ATALHOS RÁPIDOS DE PRÁTICA & COMO USAR */}
        <section className="dream-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Atalhos Rápidos
            </h2>
            {onOpenTutorialModal && (
              <button
                type="button"
                onClick={onOpenTutorialModal}
                className="text-xs font-bold text-[var(--kirby-pink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Como usar
              </button>
            )}
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('auto-revisao')}
              className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition"
            >
              <span className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-[var(--kirby-pink)]" />
                <span>Revisar Flashcards de Hoje</span>
              </span>
              <span className="font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)]">
                {dueFlashcardsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('simulados')}
              className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition"
            >
              <span className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-[var(--kirby-pink)]" />
                <span>Fazer Simulado Sem Tempo / Por Tema</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            </button>
          </div>
        </section>
      </aside>
    </div>
  );
};
