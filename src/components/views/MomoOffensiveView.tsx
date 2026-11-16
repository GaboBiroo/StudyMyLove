import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Gift,
  Heart,
  Plus,
  Shield,
  Ticket,
} from 'lucide-react';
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
import type { UserStudyProfile } from '../../types/study';
import {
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

export const MomoOffensiveView: React.FC<MomoOffensiveViewProps> = ({
  momoState,
  onUpdateMomoState,
  onNavigate,
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeVoucherModal, setActiveVoucherModal] =
    useState<CoupleRewardMilestone | null>(null);

  // Custom reward form
  const [showNewRewardForm, setShowNewRewardForm] = useState(false);
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardDays, setNewRewardDays] = useState(20);
  const [newRewardEmoji, setNewRewardEmoji] = useState('🍕');
  const [newRewardMsg, setNewRewardMsg] = useState('');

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
        status:
          recorded ?? (i === 0 && momoState.todayFlameLit ? 'flame' : 'empty'),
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

  const handleBuyFreeze = () => {
    const res = buyMomoStreakFreeze(momoState);
    onUpdateMomoState(res.nextState);
    setToastMessage(res.message);
  };

  const handleQuickCheckInToday = () => {
    const updated = recordMomoStudyActivity(momoState, {
      xpEarned: 35,
      gemsEarned: 40,
      reasonText: '🔥 Check-in de Estudo Diário concluído!',
    });
    onUpdateMomoState(updated);
    setToastMessage(
      '🔥 Foguinho de hoje aceso com sucesso! +40 Gemas Estelares adicionadas!'
    );
  };

  const handleChangeGoalMode = (mode: DailyGoalModeId) => {
    const next: MomoOffensiveState = {
      ...momoState,
      dailyGoalMode: mode,
    };
    saveMomoOffensiveState(next);
    onUpdateMomoState(next);
    setToastMessage(`Meta diária ajustada para: ${DAILY_GOAL_MODES[mode].label}`);
  };

  const handleRedeemReward = (
    reward: CoupleRewardMilestone,
    useGems: boolean
  ) => {
    const res = redeemCoupleReward(momoState, reward.id, useGems);
    onUpdateMomoState(res.nextState);
    setToastMessage(res.message);
    if (res.success) {
      const updatedReward = res.nextState.rewards.find(
        (r) => r.id === reward.id
      );
      if (updatedReward) {
        setActiveVoucherModal(updatedReward);
      }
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
    setToastMessage(
      `🎁 Novo vale "${customItem.title}" (${days} dias) adicionado!`
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. CLEAN HEADER + 3 COUNTERS */}
      <section className="dream-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="text-xs font-bold text-[var(--kirby-pink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar para Meus Cursos
              </button>
            </div>
            <h1 className="font-kirby text-xl sm:text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <span>Ofensiva & Vales do Momo</span>
              <FriendHeartIcon size={22} />
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Acompanhe seus dias seguidos de estudo, proteja sua sequência com{' '}
              <strong>Bloqueios de Gelo 🧊</strong> e resgate seus prêmios reais!
            </p>
          </div>

          {/* 3 Clean Counters: Streak, Gems, Freezes */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-amber-50/80 border border-amber-300 px-3.5 py-2.5 text-center">
              <div className="font-kirby font-bold text-lg sm:text-xl text-orange-600">
                🔥 {momoState.streakDays}d
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Ofensiva
              </div>
            </div>

            <div className="rounded-2xl bg-pink-50/80 border border-pink-300 px-3.5 py-2.5 text-center">
              <div className="font-kirby font-bold text-lg sm:text-xl text-pink-600">
                💎 {momoState.gems}
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Gemas
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50/80 border border-sky-300 px-3.5 py-2.5 text-center">
              <div className="font-kirby font-bold text-lg sm:text-xl text-sky-600">
                🧊 {momoState.streakFreezes}/{momoState.maxStreakFreezes}
              </div>
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                Bloqueios
              </div>
            </div>
          </div>
        </div>

        {toastMessage && (
          <div className="rounded-xl bg-[var(--kirby-pink-soft)] border border-[var(--kirby-pink)] px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-[var(--text-primary)]">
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

        {/* 14-Day Calendar + Daily Goal Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                Últimos 14 Dias ({momoState.longestStreak}d recorde)
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                🔥 Estudou • 🧊 Salvo pelo Bloqueio
              </span>
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {last14Days.map((d) => (
                <div
                  key={d.dateISO}
                  className={`rounded-xl p-1.5 text-center border ${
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  Meta Diária:
                </span>
                {(['acolhedor', 'ritmo', 'intensivo'] as DailyGoalModeId[]).map(
                  (mId) => (
                    <button
                      key={mId}
                      type="button"
                      onClick={() => handleChangeGoalMode(mId)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        momoState.dailyGoalMode === mId
                          ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {mId === 'acolhedor'
                        ? '🌱 15 min'
                        : mId === 'ritmo'
                          ? '🔥 2h'
                          : '🚀 6h+'}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={handleQuickCheckInToday}
                className="duo-btn-3d px-3.5 py-1.5 rounded-xl bg-orange-500 border-orange-700 text-white text-xs font-bold cursor-pointer"
              >
                {momoState.todayFlameLit
                  ? `✨ Hoje: ${momoState.todayXP}/${currentGoalCfg.targetXP} XP (${dailyProgressPct}%)`
                  : '🔥 Acender Foguinho de Hoje (+40 💎)'}
              </button>
            </div>
          </div>

          {/* Streak Freeze Store Box */}
          <div className="lg:col-span-4 rounded-2xl bg-sky-50/70 border border-sky-200 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-800">
                  <Shield className="w-3.5 h-3.5" /> Proteção Duolingo
                </span>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  🧊 Bloqueio de Ofensiva
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Protege sua sequência automaticamente se em algum dia corrido você não conseguir estudar.
                </p>
              </div>
              <KirbyMascot ability="bubble" size={40} />
            </div>

            <button
              type="button"
              onClick={handleBuyFreeze}
              disabled={momoState.streakFreezes >= momoState.maxStreakFreezes}
              className="duo-btn-3d w-full py-2 rounded-xl bg-sky-500 border-sky-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              {momoState.streakFreezes >= momoState.maxStreakFreezes
                ? `✓ ${momoState.streakFreezes}/${momoState.maxStreakFreezes} Bloqueios Equipados`
                : `Equipar +1 Bloqueio (${momoState.freezeCostGems} 💎)`}
            </button>
          </div>
        </div>
      </section>

      {/* 2. VALES REAIS DA OFENSIVA DO MOMO */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-kirby text-lg sm:text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Gift className="w-5 h-5 text-[var(--kirby-pink)]" />
              <span>Vales Reais com o Momo</span>
              <Heart className="w-4 h-4 text-[var(--kirby-pink)] fill-[var(--kirby-pink)]" />
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Bateu a meta de dias seguidos (ou juntou Gemas 💎)? Resgate seu cupom oficial!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNewRewardForm((o) => !o)}
            className="duo-btn-3d px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer self-start"
          >
            <Plus className="w-4 h-4 text-[var(--kirby-pink)]" />
            <span>Adicionar Novo Vale</span>
          </button>
        </div>

        {showNewRewardForm && (
          <form
            onSubmit={handleAddCustomReward}
            className="dream-card p-5 bg-[var(--bg-elevated)] space-y-4 border-2 border-[var(--kirby-pink)]"
          >
            <div className="font-bold text-sm text-[var(--text-primary)]">
              ✨ Criar Novo Vale do Casal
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
                  Nome do Vale
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Vale Jantar Italiano"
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
                placeholder="Mensagem especial ao desbloquear..."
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
                Salvar Vale
              </button>
            </div>
          </form>
        )}

        {/* Clean Rewards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {momoState.rewards.map((reward) => {
            const reachedByStreak =
              momoState.streakDays >= reward.requiredStreakDays ||
              reward.unlocked;
            const canBuyWithGems = momoState.gems >= reward.optionalGemCost;
            const progressPct = Math.min(
              100,
              Math.round(
                (momoState.streakDays / reward.requiredStreakDays) * 100
              )
            );

            return (
              <div
                key={reward.id}
                className={`dream-card p-5 flex flex-col justify-between gap-4 border-2 ${
                  reward.redeemed
                    ? 'border-emerald-400 bg-emerald-50/40'
                    : reachedByStreak
                      ? 'border-amber-400 bg-amber-50/50'
                      : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-900 border border-orange-300">
                      🔥 {reward.requiredStreakDays} Dias
                    </span>
                    {reward.redeemed ? (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        ✓ Resgatado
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
                    <div className="w-12 h-12 rounded-2xl bg-white border border-[var(--border-subtle)] flex items-center justify-center text-2xl shrink-0">
                      {reward.emoji}
                    </div>
                    <div>
                      <h3 className="font-kirby font-bold text-sm sm:text-base text-[var(--text-primary)] leading-snug">
                        {reward.title}
                      </h3>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {reward.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    "{reward.loveMessage}"
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span>
                        Progresso: {momoState.streakDays}/
                        {reward.requiredStreakDays}d
                      </span>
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
                      <span>Ver Cupom ({reward.voucherCode})</span>
                    </button>
                  ) : reachedByStreak ? (
                    <button
                      type="button"
                      onClick={() => handleRedeemReward(reward, false)}
                      className="duo-btn-3d w-full py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold cursor-pointer"
                    >
                      🎁 Resgatar Vale Agora!
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRedeemReward(reward, true)}
                      disabled={!canBuyWithGems}
                      className="duo-btn-3d w-full py-2 rounded-xl bg-white border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {canBuyWithGems
                        ? `💎 Desbloquear (${reward.optionalGemCost} Gemas)`
                        : `🔒 Faltam ${
                            reward.requiredStreakDays - momoState.streakDays
                          } dias`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Printable Voucher Modal */}
      {activeVoucherModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white border-4 border-[var(--kirby-pink)] p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <KirbyMascot
                ability={activeVoucherModal.kirbyVariant}
                size={76}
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
                Código do Cupom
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
                🖨️ Imprimir / PDF
              </button>
              <button
                type="button"
                onClick={() => setActiveVoucherModal(null)}
                className="duo-btn-3d px-5 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold cursor-pointer"
              >
                Fechar ♥
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
