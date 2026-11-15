import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Gift,
  Heart,
  Plus,
  Shield,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { ALL_MICROTOPICS, getMicrotopicsForTrack } from '../../data/curriculum';
import {
  buyMomoStreakFreeze,
  type CoupleRewardMilestone,
  DAILY_GOAL_MODES,
  type DailyGoalModeId,
  type MomoOffensiveState,
  recordMomoStudyActivity,
  redeemCoupleReward,
  saveMomoOffensiveState,
} from '../../data/momoOffensiveEngine';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import type { UserStudyProfile } from '../../types/study';
import {
  CopyAbilityBadge,
  DuolingoKirbyCompanion,
  type DuolingoKirbyMood,
  FriendHeartIcon,
  KirbyMascot,
} from '../KirbyArtwork';
import type { AppViewId } from './DashboardView';

interface MomoOffensiveViewProps {
  profile: UserStudyProfile;
  momoState: MomoOffensiveState;
  onUpdateMomoState: (next: MomoOffensiveState) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
}

const STEP_NODES = [
  {
    step: 1,
    emoji: '🌱',
    label: '1. Base do Zero',
    subtitle: 'Intuição sem medo (Apostila Degrau 1)',
    xp: 20,
    gems: 25,
    targetView: 'biblioteca' as AppViewId,
  },
  {
    step: 2,
    emoji: '📖',
    label: '2. Passo a Passo UNIP',
    subtitle: 'Exemplo resolvido linha por linha',
    xp: 25,
    gems: 25,
    targetView: 'biblioteca' as AppViewId,
  },
  {
    step: 3,
    emoji: '✏️',
    label: '3. Aquecimento Fácil',
    subtitle: 'Primeiras questões básicas para pegar ritmo',
    xp: 30,
    gems: 35,
    targetView: 'exercicios' as AppViewId,
  },
  {
    step: 4,
    emoji: '🎯',
    label: '4. Prática de Banca',
    subtitle: 'Fixação estilo Petrobras / Concursos',
    xp: 35,
    gems: 40,
    targetView: 'exercicios' as AppViewId,
  },
  {
    step: 5,
    emoji: '👑',
    label: '5. Coroa da Matéria',
    subtitle: 'Revisão ativa & domínio completo',
    xp: 45,
    gems: 50,
    targetView: 'auto-revisao' as AppViewId,
  },
];

export const MomoOffensiveView: React.FC<MomoOffensiveViewProps> = ({
  profile,
  momoState,
  onUpdateMomoState,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'trilha' | 'recompensas' | 'regras'>(
    'trilha'
  );
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeVoucherModal, setActiveVoucherModal] =
    useState<CoupleRewardMilestone | null>(null);
  const [previewMood, setPreviewMood] = useState<DuolingoKirbyMood | null>(null);

  // Custom reward form
  const [showNewRewardForm, setShowNewRewardForm] = useState(false);
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardDays, setNewRewardDays] = useState(20);
  const [newRewardEmoji, setNewRewardEmoji] = useState('🍕');
  const [newRewardMsg, setNewRewardMsg] = useState('');

  const trackMicrotopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const visibleMicrotopics = useMemo(() => {
    if (selectedPlanetId === 'all') return trackMicrotopics;
    return trackMicrotopics.filter((m) => m.planetId === selectedPlanetId);
  }, [trackMicrotopics, selectedPlanetId]);

  const last14Days = useMemo(() => {
    const result: Array<{
      dateISO: string;
      dayNum: string;
      weekdayShort: string;
      status: 'flame' | 'freeze' | 'empty';
      isToday: boolean;
    }> = [];
    const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const recorded = momoState.calendarHistory[iso];
      result.push({
        dateISO: iso,
        dayNum: String(d.getDate()).padStart(2, '0'),
        weekdayShort: weekdays[d.getDay()],
        status: recorded ?? (i === 0 && momoState.todayFlameLit ? 'flame' : 'empty'),
        isToday: i === 0,
      });
    }
    return result;
  }, [momoState.calendarHistory, momoState.todayFlameLit]);

  const currentGoalCfg = DAILY_GOAL_MODES[momoState.dailyGoalMode];
  const dailyProgressPct = Math.min(
    100,
    Math.round((momoState.todayXP / currentGoalCfg.targetXP) * 100)
  );

  const effectiveMood: DuolingoKirbyMood =
    previewMood ??
    (momoState.todayFlameLit
      ? 'flame-active'
      : momoState.streakFreezes > 0
        ? 'freeze-shield'
        : 'gentle-nudge');

  const handleBuyFreeze = () => {
    const res = buyMomoStreakFreeze(momoState);
    onUpdateMomoState(res.nextState);
    setToastMessage(res.message);
    setPreviewMood('freeze-shield');
  };

  const handleCompleteNodeAndGo = (
    microtopicId: string,
    stepObj: (typeof STEP_NODES)[number]
  ) => {
    const mt = ALL_MICROTOPICS.find((m) => m.id === microtopicId);
    const updated = recordMomoStudyActivity(momoState, {
      xpEarned: stepObj.xp,
      gemsEarned: stepObj.gems,
      reasonText: `${stepObj.emoji} ${mt?.code ?? ''}: ${stepObj.label} iniciado (+${stepObj.gems} 💎)`,
      microtopicId,
      advanceNodeToAtLeast: stepObj.step,
    });
    onUpdateMomoState(updated);
    onNavigate(stepObj.targetView, microtopicId);
  };

  const handleQuickCheckInToday = () => {
    const updated = recordMomoStudyActivity(momoState, {
      xpEarned: 35,
      gemsEarned: 40,
      reasonText: '🔥 Check-in de Estudo Diário da Thaisa concluído!',
    });
    onUpdateMomoState(updated);
    setPreviewMood('celebrate-combo');
    setToastMessage(
      '🔥 Foguinho de hoje aceso com sucesso! +40 Gemas Estelares adicionadas ao seu cofre!'
    );
  };

  const handleChangeGoalMode = (mode: DailyGoalModeId) => {
    const next: MomoOffensiveState = {
      ...momoState,
      dailyGoalMode: mode,
    };
    saveMomoOffensiveState(next);
    onUpdateMomoState(next);
    setToastMessage(`Ritmo ajustado para: ${DAILY_GOAL_MODES[mode].label}`);
  };

  const handleRedeemReward = (reward: CoupleRewardMilestone, useGems: boolean) => {
    const res = redeemCoupleReward(momoState, reward.id, useGems);
    onUpdateMomoState(res.nextState);
    setToastMessage(res.message);
    if (res.success) {
      const updatedReward = res.nextState.rewards.find((r) => r.id === reward.id);
      if (updatedReward) {
        setActiveVoucherModal(updatedReward);
      }
      setPreviewMood('celebrate-combo');
    }
  };

  const handleAddCustomReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRewardTitle.trim()) return;
    const days = Math.max(1, Number(newRewardDays) || 15);
    const customItem: CoupleRewardMilestone = {
      id: `custom-${Date.now()}`,
      requiredStreakDays: days,
      optionalGemCost: days * 30,
      emoji: newRewardEmoji || '🎁',
      title: newRewardTitle.trim(),
      subtitle: `${days} Dias de Ofensiva do Momo 🔥`,
      loveMessage:
        newRewardMsg.trim() ||
        `Vale especial criado com carinho para celebrar ${days} dias de dedicação da Thaisa ♥`,
      kirbyVariant: 'starride',
      unlocked: momoState.streakDays >= days,
      redeemed: false,
      voucherCode: `MOMO-VALE-${days}D`,
    };
    const nextRewards = [...momoState.rewards, customItem].sort(
      (a, b) => a.requiredStreakDays - b.requiredStreakDays
    );
    const nextState: MomoOffensiveState = {
      ...momoState,
      rewards: nextRewards,
    };
    saveMomoOffensiveState(nextState);
    onUpdateMomoState(nextState);
    setNewRewardTitle('');
    setNewRewardMsg('');
    setShowNewRewardForm(false);
    setToastMessage(`🎁 Novo vale "${customItem.title}" (${days} dias) adicionado!`);
  };

  const nextMilestone = useMemo(() => {
    return (
      momoState.rewards.find((r) => !r.redeemed && r.requiredStreakDays > momoState.streakDays) ??
      momoState.rewards.find((r) => !r.redeemed) ??
      momoState.rewards[momoState.rewards.length - 1]
    );
  }, [momoState.rewards, momoState.streakDays]);

  return (
    <div className="space-y-6">
      {/* Top Duolingo-Style Gamification HUD */}
      <section className="dream-card p-5 sm:p-6 bg-gradient-to-br from-amber-50/70 via-pink-50/60 to-sky-50/50 border-2 border-[var(--border-strong)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/90 text-amber-900 border border-amber-300 text-xs font-bold">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span>OFENSIVA DO MOMO • PADRÃO DUOLINGO</span>
            </div>
            <h1 className="font-kirby text-2xl sm:text-3xl font-bold text-[var(--text-primary)] flex items-center gap-2.5 flex-wrap">
              <span>Trilha Passo a Passo & Cofre de Vales</span>
              <FriendHeartIcon size={26} />
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
              Aprenda do zero sem pressa, mantenha seu <strong>Foguinho 🔥</strong> aceso todos os dias, proteja sua sequência com <strong>Bloqueios de Gelo 🧊</strong> e desbloqueie recompensas reais com o Momo (incluindo <strong>Sushi aos 16 dias 🍣</strong> e <strong>Viagem aos 50 dias ✈️</strong>)!
            </p>
          </div>

          {/* 3 Duolingo Pill Counters: Streak Flame, Star Gems, Ice Freeze */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            {/* Streak Flame Counter */}
            <div className="rounded-2xl bg-white border-2 border-orange-300 px-3.5 py-3 text-center shadow-2xs">
              <div className="flex items-center justify-center gap-1.5 text-orange-600 font-kirby font-bold text-xl sm:text-2xl">
                <span className="text-2xl">🔥</span>
                <span>{momoState.streakDays}</span>
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Dias de Ofensiva
              </div>
              <div className="text-[10px] text-[var(--text-muted)]">
                Recorde: {momoState.longestStreak}d
              </div>
            </div>

            {/* Star Gems Counter */}
            <div className="rounded-2xl bg-white border-2 border-pink-300 px-3.5 py-3 text-center shadow-2xs">
              <div className="flex items-center justify-center gap-1.5 text-pink-600 font-kirby font-bold text-xl sm:text-2xl">
                <span className="text-2xl">💎</span>
                <span>{momoState.gems}</span>
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Gemas Estelares
              </div>
              <div className="text-[10px] text-[var(--text-muted)]">
                Ganhe estudando!
              </div>
            </div>

            {/* Streak Freeze Counter */}
            <div className="rounded-2xl bg-white border-2 border-sky-300 px-3.5 py-3 text-center shadow-2xs">
              <div className="flex items-center justify-center gap-1.5 text-sky-600 font-kirby font-bold text-xl sm:text-2xl">
                <span className="text-2xl">🧊</span>
                <span>
                  {momoState.streakFreezes}/{momoState.maxStreakFreezes}
                </span>
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Bloqueios Ativos
              </div>
              <button
                type="button"
                onClick={handleBuyFreeze}
                className="mt-0.5 text-[10px] font-bold text-sky-700 underline cursor-pointer"
              >
                + Equipar ({momoState.freezeCostGems} 💎)
              </button>
            </div>
          </div>
        </div>

        {/* Toast Feedback Banner */}
        {toastMessage && (
          <div className="mt-4 rounded-xl bg-white border-2 border-[var(--kirby-pink)] px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-xs font-bold text-[var(--kirby-pink)] cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Animated Kirby Duolingo Companion + Mood Switcher */}
        <div className="mt-5 space-y-2">
          <DuolingoKirbyCompanion
            mood={effectiveMood}
            streakDays={momoState.streakDays}
            onActionClick={handleQuickCheckInToday}
            actionLabel={
              momoState.todayFlameLit
                ? '✨ Registrar +1 Lição Concluída (+40 💎)'
                : '🔥 Acender Meu Foguinho de Hoje (+40 💎)'
            }
          />
          <div className="flex items-center justify-between flex-wrap gap-2 px-1">
            <span className="text-[11px] text-[var(--text-muted)] font-medium">
              🎀 Ver animações fofas do Kirby estilo Duolingo:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'flame-active', label: '🔥 Kirby Foguinho' },
                  { id: 'freeze-shield', label: '🧊 Kirby Bloqueio de Gelo' },
                  { id: 'celebrate-combo', label: '🎉 Kirby Comemorando' },
                  { id: 'gentle-nudge', label: '🌱 Kirby Acolhedor' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreviewMood(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                    effectiveMood === m.id
                      ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] text-[var(--text-primary)]'
                      : 'bg-white border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 14-Day Flame & Ice Calendar + Next Real-Life Reward Progress */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* 14-Day Calendar */}
          <div className="lg:col-span-7 rounded-2xl bg-white/90 border border-[var(--border-subtle)] p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Calendário da Ofensiva (Últimos 14 Dias)</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span>🔥 Meta batida</span>
                <span>🧊 Salvo pelo Bloqueio</span>
              </div>
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {last14Days.map((d) => (
                <div
                  key={d.dateISO}
                  className={`rounded-xl p-1.5 text-center border transition ${
                    d.status === 'flame'
                      ? 'bg-amber-50 border-orange-300 text-orange-900 font-bold'
                      : d.status === 'freeze'
                        ? 'bg-sky-50 border-sky-300 text-sky-900 font-bold'
                        : d.isToday
                          ? 'bg-pink-50/70 border-pink-300 text-[var(--text-primary)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <div className="text-[9px] uppercase">{d.weekdayShort}</div>
                  <div className="text-sm my-0.5">
                    {d.status === 'flame'
                      ? '🔥'
                      : d.status === 'freeze'
                        ? '🧊'
                        : '⚪'}
                  </div>
                  <div className="text-[10px] font-mono">{d.dayNum}</div>
                </div>
              ))}
            </div>

            {/* Daily Goal Progress Bar & Mode Switcher */}
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-primary)]">
                    Meta de Hoje ({currentGoalCfg.badge}):
                  </span>
                  <span className="font-mono font-bold text-[var(--kirby-pink)]">
                    {momoState.todayXP} / {currentGoalCfg.targetXP} XP ({dailyProgressPct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-[var(--kirby-pink)] transition-all duration-300"
                    style={{ width: `${dailyProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {(['acolhedor', 'ritmo', 'intensivo'] as DailyGoalModeId[]).map(
                  (mId) => (
                    <button
                      key={mId}
                      type="button"
                      onClick={() => handleChangeGoalMode(mId)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        momoState.dailyGoalMode === mId
                          ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                          : 'bg-white text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {mId === 'acolhedor'
                        ? '🌱 Leve (15m)'
                        : mId === 'ritmo'
                          ? '🔥 Médio (2h)'
                          : '🚀 6–8h'}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Next Couple Reward Spotlight Card */}
          {nextMilestone && (
            <div className="lg:col-span-5 rounded-2xl bg-white/95 border-2 border-pink-300 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-100 text-pink-800">
                    <Gift className="w-3 h-3" /> Próximo Prêmio Real com o Momo
                  </span>
                  <h3 className="font-kirby font-bold text-base sm:text-lg text-[var(--text-primary)]">
                    {nextMilestone.emoji} {nextMilestone.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Meta: <strong>{nextMilestone.requiredStreakDays} dias de Ofensiva 🔥</strong> (faltam{' '}
                    <strong>
                      {Math.max(0, nextMilestone.requiredStreakDays - momoState.streakDays)} dias
                    </strong>
                    !)
                  </p>
                </div>
                <KirbyMascot ability={nextMilestone.kirbyVariant} size={48} />
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-pink-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-400 to-amber-400 rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (momoState.streakDays / nextMilestone.requiredStreakDays) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>Progresso: {momoState.streakDays}/{nextMilestone.requiredStreakDays} dias</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('recompensas')}
                    className="font-bold text-[var(--kirby-pink)] underline cursor-pointer"
                  >
                    Ver todos os Vales (Sushi 16d, Viagem 50d →)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Mode Tabs: Trilha Duolingo Passo a Passo vs. Cofre de Recompensas Reais */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex rounded-2xl bg-[var(--bg-surface)] p-1.5 border border-[var(--border-subtle)] gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('trilha')}
            className={`duo-btn-3d px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer ${
              activeTab === 'trilha'
                ? 'bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>🗺️ Trilha Duolingo (Do Básico ao Avançado)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('recompensas')}
            className={`duo-btn-3d px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer ${
              activeTab === 'recompensas'
                ? 'bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>🎁 Loja & Vales do Momo (Sushi 16d • Viagem 50d)</span>
          </button>
        </div>

        {activeTab === 'trilha' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedPlanetId('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                selectedPlanetId === 'all'
                  ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Todos os Módulos ({trackMicrotopics.length})
            </button>
            {PLANETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlanetId(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  selectedPlanetId === p.id
                    ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* =====================================================================
          TAB 1: DUOLINGO S-CURVE STEP-BY-STEP LEARNING PATH
          ===================================================================== */}
      {activeTab === 'trilha' && (
        <div className="space-y-6">
          <div className="dream-card p-4 bg-[var(--bg-elevated)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[var(--text-primary)]">
                🌱 Como funciona a Trilha Estilo Duolingo (Sem Sobrecarga!):
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Em vez de ver tudo de uma vez, cada matéria foi dividida em <strong>5 pedrinhas curtas</strong>: você começa sempre pelo <strong>1. Base do Zero</strong> e pelo <strong>2. Passo a Passo UNIP</strong>, ganhando Gemas 💎 em cada degrau!
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('biblioteca')}
              className="duo-btn-3d shrink-0 px-3.5 py-2 rounded-xl bg-white border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              📚 Abrir Estante de Apostilas PDF
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {visibleMicrotopics.map((mt, idx) => {
              const prog = profile.microtopics[mt.id];
              const pct = Math.round((prog?.pKnown ?? 0) * 100);
              const nodeLevel =
                momoState.duolingoNodeLevelByTopic[mt.id] ??
                (prog?.readingCompleted ? 2 : 0);

              return (
                <div
                  key={mt.id}
                  className="dream-card p-5 sm:p-6 relative overflow-hidden"
                >
                  {/* Unit Banner (Duolingo Unit Header Style) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-2xl bg-[var(--kirby-pink-soft)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
                        <KirbyMascot ability={mt.copyAbility} size={46} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                            UNIDADE {idx + 1} • {mt.code}
                          </span>
                          <CopyAbilityBadge ability={mt.copyAbility} showLabel />
                          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            👑 {nodeLevel}/5 Passos
                          </span>
                        </div>
                        <h2 className="font-kirby font-bold text-lg text-[var(--text-primary)] mt-1">
                          {mt.title}
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Base Faculdade: <strong>{mt.unipOrigin}</strong> • Domínio atual: <strong>{pct}%</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigate('biblioteca', mt.id)}
                        className="duo-btn-3d px-3.5 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Ler Apostila Amigável</span>
                      </button>
                    </div>
                  </div>

                  {/* Duolingo 5 Stepping-Stones Path */}
                  <div className="pt-5 grid grid-cols-1 sm:grid-cols-5 gap-3 relative">
                    {STEP_NODES.map((stepObj) => {
                      const isDone = nodeLevel >= stepObj.step;
                      const isCurrent = nodeLevel + 1 === stepObj.step;

                      return (
                        <button
                          key={stepObj.step}
                          type="button"
                          onClick={() => handleCompleteNodeAndGo(mt.id, stepObj)}
                          className={`duo-btn-3d rounded-2xl p-3.5 text-left border-2 flex flex-col justify-between gap-2 cursor-pointer transition ${
                            isDone
                              ? 'bg-emerald-50/80 border-emerald-400 text-emerald-950'
                              : isCurrent
                                ? 'bg-amber-50/90 border-amber-400 text-[var(--text-primary)] ring-2 ring-amber-300/60'
                                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--kirby-pink)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-10 h-10 rounded-full bg-white border border-[var(--border-subtle)] flex items-center justify-center text-lg shadow-2xs">
                              {stepObj.emoji}
                            </span>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-[var(--border-subtle)]">
                              +{stepObj.gems} 💎
                            </span>
                          </div>

                          <div>
                            <div className="font-bold text-xs text-[var(--text-primary)] flex items-center gap-1">
                              <span>{stepObj.label}</span>
                              {isDone && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                              {stepObj.subtitle}
                            </p>
                          </div>

                          <div className="text-[10px] font-bold text-[var(--kirby-pink)] pt-1">
                            {isDone
                              ? '✓ Concluído (Revisar →)'
                              : isCurrent
                                ? '▶ Começar Passo Agora →'
                                : 'Abrir Passo →'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: LOJA DO DUOLINGO & COFRE DE VALES REAIS DO MOMO
          ===================================================================== */}
      {activeTab === 'recompensas' && (
        <div className="space-y-6">
          {/* Power-Ups Store: Streak Freeze (Bloqueio de Ofensiva) */}
          <div className="dream-card p-5 sm:p-6 bg-gradient-to-r from-sky-50/90 via-cyan-50/60 to-white border-2 border-sky-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white border-2 border-sky-300 flex items-center justify-center shrink-0">
                  <KirbyMascot ability="bubble" size={54} className="animate-kirby-ice" />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-0.5 rounded-full">
                    <Shield className="w-3.5 h-3.5" />
                    <span>LOJA DE PROTEÇÃO DUOLINGO</span>
                  </div>
                  <h2 className="font-kirby text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                    🧊 Bloqueio de Ofensiva (Streak Freeze)
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
                    Cumpriu suas metas e ganhou <strong>Gemas Estelares 💎</strong>? Equipe até <strong>{momoState.maxStreakFreezes} Bloqueios de Ofensiva</strong>! Se em algum dia corrido você não conseguir estudar, o Bloqueio congela o dia automaticamente e <strong>não deixa sua Ofensiva do Momo zerar</strong>!
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="px-4 py-2.5 rounded-xl bg-white border border-sky-200 text-center">
                  <div className="text-xs text-[var(--text-secondary)]">Equipados agora</div>
                  <div className="font-kirby font-bold text-lg text-sky-700">
                    🧊 {momoState.streakFreezes} / {momoState.maxStreakFreezes}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleBuyFreeze}
                  disabled={momoState.streakFreezes >= momoState.maxStreakFreezes}
                  className="duo-btn-3d px-4 py-3 rounded-xl bg-sky-500 border-sky-700 text-white font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  {momoState.streakFreezes >= momoState.maxStreakFreezes
                    ? '✓ Proteção Máxima Ativa'
                    : `Equipar +1 Bloqueio (${momoState.freezeCostGems} 💎)`}
                </button>
              </div>
            </div>
          </div>

          {/* Real-Life Couple Rewards Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-kirby text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                <span>🎁 Vales Reais da Ofensiva do Momo</span>
                <Heart className="w-5 h-5 text-[var(--kirby-pink)] fill-[var(--kirby-pink)]" />
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                Bateu os dias de ofensiva ou juntou as Gemas Estelares? Resgate seu cupom oficial e cobre o seu mimo do Momo!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowNewRewardForm((o) => !o)}
              className="duo-btn-3d px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4 text-[var(--kirby-pink)]" />
              <span>Adicionar Novo Vale do Casal</span>
            </button>
          </div>

          {/* Add Custom Reward Form */}
          {showNewRewardForm && (
            <form
              onSubmit={handleAddCustomReward}
              className="dream-card p-5 bg-[var(--bg-elevated)] space-y-4 border-2 border-[var(--kirby-pink)]"
            >
              <div className="font-bold text-sm text-[var(--text-primary)]">
                ✨ Criar Nova Meta & Recompensa da Ofensiva do Momo
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Emoji</label>
                  <input
                    type="text"
                    value={newRewardEmoji}
                    onChange={(e) => setNewRewardEmoji(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[var(--border-subtle)] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">
                    Nome do Vale (ex: Vale Jantar Italiano, Vale Livraria)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Vale Rodízio de Pizza"
                    value={newRewardTitle}
                    onChange={(e) => setNewRewardTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[var(--border-subtle)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Dias de Ofensiva 🔥
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={newRewardDays}
                    onChange={(e) => setNewRewardDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[var(--border-subtle)] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Mensagem Carinhosa no Cupom
                </label>
                <input
                  type="text"
                  placeholder="Mensagem fofa que vai aparecer quando a Thaisa desbloquear..."
                  value={newRewardMsg}
                  onChange={(e) => setNewRewardMsg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[var(--border-subtle)] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewRewardForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="duo-btn-3d px-4 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold cursor-pointer"
                >
                  Salvar Novo Vale
                </button>
              </div>
            </form>
          )}

          {/* Rewards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {momoState.rewards.map((reward) => {
              const reachedByStreak =
                momoState.streakDays >= reward.requiredStreakDays || reward.unlocked;
              const canBuyWithGems = momoState.gems >= reward.optionalGemCost;
              const progressPct = Math.min(
                100,
                Math.round((momoState.streakDays / reward.requiredStreakDays) * 100)
              );

              return (
                <div
                  key={reward.id}
                  className={`dream-card p-5 flex flex-col justify-between gap-4 border-2 transition ${
                    reward.redeemed
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : reachedByStreak
                        ? 'border-amber-400 bg-amber-50/50'
                        : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-900 border border-orange-300">
                        🔥 {reward.requiredStreakDays} Dias
                      </span>
                      {reward.redeemed ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          ✓ Vale Resgatado
                        </span>
                      ) : reachedByStreak ? (
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-200 px-2.5 py-0.5 rounded-full">
                          🎉 Liberado!
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          ou {reward.optionalGemCost} 💎
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-[var(--border-subtle)] flex items-center justify-center text-3xl shrink-0 shadow-2xs">
                        {reward.emoji}
                      </div>
                      <div>
                        <h3 className="font-kirby font-bold text-base text-[var(--text-primary)] leading-snug">
                          {reward.title}
                        </h3>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {reward.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed bg-white/80 p-3 rounded-xl border border-[var(--border-subtle)]">
                      "{reward.loveMessage}"
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span>Ofensiva: {momoState.streakDays}/{reward.requiredStreakDays}d</span>
                        <span>{progressPct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-orange-400 to-[var(--kirby-pink)]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {reward.redeemed ? (
                      <button
                        type="button"
                        onClick={() => setActiveVoucherModal(reward)}
                        className="duo-btn-3d w-full py-2 rounded-xl bg-emerald-600 border-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Abrir Cupom ({reward.voucherCode})</span>
                      </button>
                    ) : reachedByStreak ? (
                      <button
                        type="button"
                        onClick={() => handleRedeemReward(reward, false)}
                        className="duo-btn-3d w-full py-2.5 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold cursor-pointer"
                      >
                        🎁 Resgatar Vale Agora (Grátis por Ofensiva!)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRedeemReward(reward, true)}
                        disabled={!canBuyWithGems}
                        className="duo-btn-3d w-full py-2 rounded-xl bg-white border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {canBuyWithGems
                          ? `💎 Desbloquear com ${reward.optionalGemCost} Gemas`
                          : `🔒 Faltam ${reward.requiredStreakDays - momoState.streakDays} dias de Ofensiva`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Printable / Shareable Romantic Voucher Modal */}
      {activeVoucherModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white border-4 border-[var(--kirby-pink)] p-6 text-center space-y-4 shadow-2xl relative">
            <div className="flex justify-center">
              <KirbyMascot
                ability={activeVoucherModal.kirbyVariant}
                size={84}
                className="animate-kirby-duo-bounce"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-pink-900 text-xs font-bold">
              <Ticket className="w-3.5 h-3.5" />
              <span>CUPOM OFICIAL • OFENSIVA DO MOMO</span>
            </div>
            <div className="text-4xl">{activeVoucherModal.emoji}</div>
            <h3 className="font-kirby text-2xl font-bold text-[var(--text-primary)]">
              {activeVoucherModal.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {activeVoucherModal.loveMessage}
            </p>
            <div className="p-3 rounded-2xl bg-[var(--bg-elevated)] border-2 border-dashed border-[var(--kirby-pink)]">
              <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Código Oficial para Apresentar ao Momo
              </div>
              <div className="font-mono font-bold text-lg text-[var(--kirby-pink)]">
                {activeVoucherModal.voucherCode}
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-bold cursor-pointer"
              >
                🖨️ Imprimir / Salvar PDF do Vale
              </button>
              <button
                type="button"
                onClick={() => setActiveVoucherModal(null)}
                className="duo-btn-3d px-5 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold cursor-pointer"
              >
                Fechar Cupom ♥
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
