import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  X,
  Zap,
} from 'lucide-react';
import { ALL_MICROTOPICS, ALL_FLASHCARDS } from '../../data/curriculum';
import {
  DAILY_GOAL_MODES,
  type DailyGoalModeId,
  type MomoOffensiveState,
} from '../../data/momoOffensiveEngine';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import type { PlanetId, UserStudyProfile } from '../../types/study';
import { DuolingoKirbyCompanion } from '../KirbyArtwork';
import { MathBlock } from '../MathMarkdown';
import { DuoButton } from '../ui/DuoButton';
import { DuoCard } from '../ui/DuoCard';
import { DuoPathNode, type DuoNodeStatus } from '../ui/DuoPathNode';
import { DuoProgressBar } from '../ui/DuoProgressBar';
import { UnitBanner } from '../ui/UnitBanner';

export type AppViewId =
  | 'dashboard'
  | 'ofensiva'
  | 'ipad-studio'
  | 'rotina'
  | 'biblioteca'
  | 'videoaulas'
  | 'exercicios'
  | 'auto-revisao'
  | 'matriz'
  | 'simulados';

interface DashboardViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  onStartStudyStep1?: (microtopicId: string) => void;
  onOpenTutorialModal?: () => void;
  momoState?: MomoOffensiveState;
  onUpdateMomoState?: (next: MomoOffensiveState) => void;
  activeCourseId?: PlanetId;
  onSelectCourse?: (courseId: PlanetId) => void;
  deviceMode?: 'ipad' | 'pc';
}

const LOVE_NOTE =
  'Para a minha engenheira favorita, Thaisa ♥ Um passo de cada vez, no seu ritmo e sem sobrecarga. Eu acredito muito em você!';

const S_CURVE_OFFSETS = [0, 44, 64, 44, 0, -44];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  momoState,
  onUpdateMomoState,
  activeCourseId = 'termofluidos',
  onSelectCourse,
}) => {
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [guidebookOpen, setGuidebookOpen] = useState(false);
  const [selectedNodePopover, setSelectedNodePopover] = useState<{
    stepIdx: number;
    title: string;
    description: string;
    gems: number;
    actionView: AppViewId;
  } | null>(null);

  // Active Planet / Course Info
  const activePlanet = useMemo(
    () => PLANETS.find((p) => p.id === activeCourseId) ?? PLANETS[0],
    [activeCourseId]
  );

  const courseMicrotopics = useMemo(
    () => ALL_MICROTOPICS.filter((m) => m.planetId === activeCourseId),
    [activeCourseId]
  );

  const activeMicrotopic = useMemo(() => {
    return (
      courseMicrotopics.find((m) => m.id === profile.selectedMicrotopicId) ??
      courseMicrotopics[0] ??
      ALL_MICROTOPICS[0]
    );
  }, [courseMicrotopics, profile.selectedMicrotopicId]);

  const activeProgress = profile.microtopics[activeMicrotopic.id];
  const pKnown = activeProgress?.pKnown ?? 0;
  const solvedCount = activeProgress?.responses.length ?? 0;

  // Path nodes status calculation
  const pathNodes = useMemo(() => {
    const nodes: Array<{
      stepNumber: number;
      label: string;
      description: string;
      status: DuoNodeStatus;
      actionView: AppViewId;
      gems: number;
    }> = [
      {
        stepNumber: 1,
        label: 'Base do Zero',
        description: 'Intuição física do dia a dia e dicionário de variáveis.',
        status: pKnown >= 0.1 || solvedCount > 0 ? 'completed' : 'active',
        actionView: 'biblioteca',
        gems: 20,
      },
      {
        stepNumber: 2,
        label: 'Exemplo Guiado',
        description: 'Exemplo passo a passo conectando com a base da UNIP.',
        status:
          pKnown >= 0.3
            ? 'completed'
            : pKnown >= 0.1
              ? 'active'
              : 'locked',
        actionView: 'biblioteca',
        gems: 20,
      },
      {
        stepNumber: 3,
        label: 'Treino Básico',
        description: '5 questões de aquecimento sem pegadinhas de concurso.',
        status:
          pKnown >= 0.6
            ? 'completed'
            : pKnown >= 0.3
              ? 'active'
              : 'locked',
        actionView: 'exercicios',
        gems: 30,
      },
      {
        stepNumber: 4,
        label: 'Desafio Banca',
        description: 'Armadilhas da Cesgranrio e concursos da Petrobras.',
        status:
          pKnown >= 0.85
            ? 'completed'
            : pKnown >= 0.6
              ? 'active'
              : 'locked',
        actionView: 'exercicios',
        gems: 40,
      },
      {
        stepNumber: 5,
        label: 'Coroa Dominada',
        description: 'Domínio consolidado rumo ao voo da Warp Star!',
        status:
          pKnown >= 0.85
            ? 'crowned'
            : pKnown >= 0.7
              ? 'available'
              : 'locked',
        actionView: 'exercicios',
        gems: 50,
      },
    ];

    // Ensure at least one active node if none active
    const hasActive = nodes.some((n) => n.status === 'active');
    if (!hasActive) {
      const firstAvailable = nodes.find((n) => n.status === 'available');
      if (firstAvailable) {
        firstAvailable.status = 'active';
      } else {
        nodes[0].status = 'active';
      }
    }

    return nodes;
  }, [pKnown, solvedCount]);

  // Sidebar metrics
  const dueReviewsCount = useMemo(() => {
    return ALL_FLASHCARDS.length; // Active SRS pool
  }, []);

  const currentGoalMode: DailyGoalModeId = momoState?.dailyGoalMode ?? 'acolhedor';
  const currentGoalCfg = DAILY_GOAL_MODES[currentGoalMode];
  const todayXP = momoState?.todayXP ?? 0;
  const dailyProgressRatio = Math.min(1, todayXP / currentGoalCfg.targetXP);

  // Next Couple Reward Milestone
  const streakDays = momoState?.streakDays ?? 1;
  const nextReward = useMemo(() => {
    const list = momoState?.rewards ?? [];
    return list.find((m) => !m.unlocked) ?? list[list.length - 1];
  }, [momoState?.rewards]);

  const handleChangeGoalMode = (mode: DailyGoalModeId) => {
    if (!momoState || !onUpdateMomoState) return;
    onUpdateMomoState({
      ...momoState,
      dailyGoalMode: mode,
    });
  };

  const handleStartNodeAction = (actionView: AppViewId) => {
    setSelectedNodePopover(null);
    onNavigate(actionView, activeMicrotopic.id);
  };

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-6 select-none">
      {/* 2-Column Grid on Desktop: 320px Path Spine on Left/Center + 320px Sidebar on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        {/* =====================================================================
            COLUNA PRINCIPAL: TRILHA DUOLINGO (320px Centered Spine)
            ===================================================================== */}
        <div className="flex flex-col items-center w-full">
          {/* Planet / Course Selector Pill */}
          <div className="w-full max-w-[420px] mb-4">
            <button
              type="button"
              onClick={() => setCourseModalOpen(true)}
              className="w-full h-11 px-4 bg-white border-2 border-[#E5E5E5] border-b-4 border-b-[#D7D7D7] hover:border-[#AFAFAF] rounded-2xl flex items-center justify-between font-[var(--font-display)] font-extrabold text-xs uppercase tracking-wider text-[#3C3C3C] cursor-pointer transition active:translate-y-0.5 active:border-b-0"
            >
              <div className="flex items-center gap-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activePlanet.colorHex }} />
                <span className="truncate">{activePlanet.name}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-[#777777] shrink-0" />
            </button>
          </div>

          {/* UnitBanner of Active Topic */}
          <div className="w-full max-w-[420px] mb-8">
            <UnitBanner
              code={activeMicrotopic.code}
              title={activeMicrotopic.title}
              subtitle={activeMicrotopic.unipOrigin}
              colorHex={activePlanet.colorHex}
              onOpenGuidebook={() => setGuidebookOpen(true)}
            />
          </div>

          {/* Duolingo Winding Stepping-Stones Path (320px) */}
          <div className="relative w-[320px] flex flex-col items-center py-2">
            {pathNodes.map((node, idx) => {
              const offset = S_CURVE_OFFSETS[idx % S_CURVE_OFFSETS.length];

              return (
                <div key={node.stepNumber} className="relative flex flex-col items-center">
                  <DuoPathNode
                    stepNumber={node.stepNumber}
                    label={node.label}
                    status={node.status}
                    colorHex={activePlanet.colorHex}
                    horizontalOffsetPx={offset}
                    onClick={() =>
                      setSelectedNodePopover({
                        stepIdx: node.stepNumber,
                        title: node.label,
                        description: node.description,
                        gems: node.gems,
                        actionView: node.actionView,
                      })
                    }
                  />
                </div>
              );
            })}
          </div>

          {/* Quick-switch to other microtopics in this Planet */}
          <div className="w-full max-w-[420px] mt-8 pt-6 border-t-2 border-[#E5E5E5]">
            <span className="text-xs font-[var(--font-display)] font-extrabold uppercase text-[#777777] tracking-wider block mb-3 text-center">
              Matérias deste Planeta
            </span>
            <div className="space-y-2">
              {courseMicrotopics.map((mt) => {
                const isSelected = mt.id === activeMicrotopic.id;
                const p = profile.microtopics[mt.id]?.pKnown ?? 0;
                return (
                  <button
                    key={mt.id}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({
                        ...profile,
                        selectedMicrotopicId: mt.id,
                      });
                    }}
                    className={`w-full p-3 rounded-xl border-2 flex items-center justify-between text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#042C60]'
                        : 'bg-white border-[#E5E5E5] text-[#3C3C3C] hover:border-[#AFAFAF]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-mono text-[11px] font-bold text-[#777777]">
                        {mt.code}
                      </div>
                      <div className="font-bold text-xs truncate">
                        {mt.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-bold text-[#777777]">
                        {Math.round(p * 100)}%
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#AFAFAF]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* =====================================================================
            PAINEL LATERAL DIREITO: ORÇAMENTO ESTRITO DE 3 CARTÕES
            ===================================================================== */}
        <div className="space-y-4 w-full max-w-[320px] mx-auto lg:mx-0">
          {/* Card 1: Meta Diária & Energia do Dia */}
          <DuoCard>
            <div className="flex items-center gap-3 mb-3">
              <DuolingoKirbyCompanion
                mood={dailyProgressRatio >= 1 ? 'celebrate-combo' : 'flame-active'}
                size={48}
              />
              <div className="min-w-0 flex-1">
                <span className="font-[var(--font-display)] font-extrabold text-sm text-[#3C3C3C] block leading-none">
                  Meta Diária
                </span>
                <span className="text-xs text-[#777777]">
                  {todayXP} / {currentGoalCfg.targetXP} XP hoje
                </span>
              </div>
            </div>

            <DuoProgressBar
              progressRatio={dailyProgressRatio}
              colorHex="#58CC02"
              className="mb-3"
            />

            {/* 3-Pill Mode Switcher (🌱 15m | 🔥 2h | 🚀 6-8h) */}
            <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-[var(--font-display)] font-extrabold">
              <button
                type="button"
                onClick={() => handleChangeGoalMode('acolhedor')}
                className={`py-1.5 rounded-lg border-2 cursor-pointer transition ${
                  currentGoalMode === 'acolhedor'
                    ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                    : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
                }`}
              >
                🌱 15m
              </button>
              <button
                type="button"
                onClick={() => handleChangeGoalMode('ritmo')}
                className={`py-1.5 rounded-lg border-2 cursor-pointer transition ${
                  currentGoalMode === 'ritmo'
                    ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                    : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
                }`}
              >
                🔥 2h
              </button>
              <button
                type="button"
                onClick={() => handleChangeGoalMode('intensivo')}
                className={`py-1.5 rounded-lg border-2 cursor-pointer transition ${
                  currentGoalMode === 'intensivo'
                    ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                    : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
                }`}
              >
                🚀 6-8h
              </button>
            </div>
          </DuoCard>

          {/* Card 2: Próximo Vale do Casal */}
          {nextReward && (
            <DuoCard>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-2xl">{nextReward.emoji}</span>
                <div className="min-w-0 flex-1">
                  <span className="font-[var(--font-display)] font-extrabold text-xs text-[#FF6FAE] uppercase tracking-wider block">
                    Próximo Vale
                  </span>
                  <span className="font-bold text-sm text-[#3C3C3C] truncate block leading-tight">
                    {nextReward.title}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#777777] mb-1.5">
                <span>Progresso da Ofensiva</span>
                <span className="font-bold">
                  {streakDays} / {nextReward.requiredStreakDays} dias
                </span>
              </div>

              <DuoProgressBar
                progressRatio={Math.min(1, streakDays / nextReward.requiredStreakDays)}
                colorHex="#FF6FAE"
                className="mb-3"
              />

              <button
                type="button"
                onClick={() => onNavigate('ofensiva')}
                className="w-full py-2 bg-[#F7F7F7] hover:bg-[#E5E5E5] text-[#3C3C3C] rounded-xl text-xs font-[var(--font-display)] font-extrabold uppercase tracking-wide flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <span>Ver Cofre Completo</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </DuoCard>
          )}

          {/* Card 3: Revisões Vencidas Hoje (FSRS-5) */}
          <DuoCard>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#DDF4FF] border border-[#1CB0F6] flex items-center justify-center text-[#1CB0F6]">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-[var(--font-display)] font-extrabold text-sm text-[#3C3C3C] block leading-none">
                  Revisões de Hoje
                </span>
                <span className="text-xs text-[#777777]">
                  {dueReviewsCount} cartões FSRS-5 ativos
                </span>
              </div>
            </div>

            <DuoButton
              variant="info"
              size="sm"
              fullWidth
              onClick={() => onNavigate('auto-revisao')}
            >
              Revisar Agora
            </DuoButton>
          </DuoCard>

          {/* Subtle Love Note */}
          <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs text-[#777777] flex items-start gap-2">
            <Heart className="w-4 h-4 text-[#FF6FAE] shrink-0 mt-0.5 fill-current" />
            <p className="leading-snug">{LOVE_NOTE}</p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          POPOVER ANCORADO DE NÓ DA TRILHA
          ===================================================================== */}
      {selectedNodePopover && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl select-none">
            <div className="flex items-start justify-between gap-2 border-b border-[#E5E5E5] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#777777] uppercase">
                  Passo {selectedNodePopover.stepIdx} • {activeMicrotopic.code}
                </span>
                <h3 className="font-[var(--font-display)] font-extrabold text-lg text-[#3C3C3C]">
                  {selectedNodePopover.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodePopover(null)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#777777] leading-relaxed">
              {selectedNodePopover.description}
            </p>

            <div className="p-2.5 bg-[#DBF8C5] rounded-xl border border-[#58CC02] text-xs font-bold text-[#58A700] flex items-center justify-between">
              <span>Recompensa ao concluir:</span>
              <span>+{selectedNodePopover.gems} 💎 Gemas</span>
            </div>

            <DuoButton
              variant="instructive"
              fullWidth
              onClick={() => handleStartNodeAction(selectedNodePopover.actionView)}
            >
              Estudar Agora
            </DuoButton>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL GALÁCTICO DOS 5 PLANETAS
          ===================================================================== */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl select-none max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C]">
                Escolha o Planeta de Estudo
              </h3>
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {PLANETS.map((planet) => {
                const isCurrent = planet.id === activeCourseId;
                const topics = ALL_MICROTOPICS.filter((m) => m.planetId === planet.id);
                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => {
                      onSelectCourse?.(planet.id);
                      setCourseModalOpen(false);
                    }}
                    className={`w-full p-4 rounded-2xl border-2 border-b-4 text-left transition cursor-pointer flex items-center justify-between ${
                      isCurrent
                        ? 'bg-[#DDF4FF] border-[#1CB0F6] border-b-[#1899D6]'
                        : 'bg-white border-[#E5E5E5] border-b-[#D7D7D7] hover:border-[#AFAFAF]'
                    }`}
                  >
                    <div className="space-y-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: planet.colorHex }}
                        />
                        <span className="font-[var(--font-display)] font-extrabold text-sm text-[#3C3C3C]">
                          {planet.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#777777] line-clamp-2">
                        {planet.description}
                      </p>
                      <span className="font-mono text-[11px] font-bold text-[#777777]">
                        {topics.length} matérias disponíveis
                      </span>
                    </div>

                    <ChevronRight className="w-5 h-5 text-[#AFAFAF] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GUIDEBOOK DE FÓRMULAS & RESUMO (DRAWER RÁPIDO DO UNITBANNER)
          ===================================================================== */}
      {guidebookOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl select-none max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#777777]">
                  {activeMicrotopic.code} • Guia de Fórmulas
                </span>
                <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C]">
                  {activeMicrotopic.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuidebookOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <span className="text-xs font-[var(--font-display)] font-extrabold uppercase text-[#777777] tracking-wider block">
                Equações-Chave Essenciais
              </span>
              {activeMicrotopic.compendium.map((c, idx) => (
                <div key={idx} className="space-y-3">
                  {c.keyEquations.map((eq, eqIdx) => (
                    <div
                      key={eqIdx}
                      className="p-3.5 bg-[#F7F7F7] border-l-4 border-[#1CB0F6] rounded-xl space-y-1.5"
                    >
                      <div className="text-sm font-bold text-[#042C60]">
                        {eq.label}
                      </div>
                      <div className="text-base sm:text-lg overflow-x-auto py-1">
                        <MathBlock latex={eq.latex} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}

              <DuoButton
                variant="info"
                fullWidth
                onClick={() => {
                  setGuidebookOpen(false);
                  onNavigate('biblioteca', activeMicrotopic.id);
                }}
              >
                Ler Apostila Completa
              </DuoButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
