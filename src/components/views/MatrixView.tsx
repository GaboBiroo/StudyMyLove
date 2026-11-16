import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  Flame,
  Gift,
  Heart,
  Plus,
  Printer,
  Upload,
} from 'lucide-react';
import { getMicrotopicsForTrack } from '../../data/curriculum';
import {
  buyMomoStreakFreeze,
  type CoupleRewardMilestone,
  type MomoOffensiveState,
  redeemCoupleReward,
} from '../../data/momoOffensiveEngine';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import type { UserStudyProfile } from '../../types/study';
import type { DeviceModePreference } from '../../utils/deviceDetection';
import { DuoButton } from '../ui/DuoButton';
import { DuoCard } from '../ui/DuoCard';
import type { AppViewId } from './DashboardView';

interface MatrixViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  momoState?: MomoOffensiveState;
  onUpdateMomoState?: (next: MomoOffensiveState) => void;
  devicePref?: DeviceModePreference;
  onChangeDevicePref?: (p: DeviceModePreference) => void;
}

type ProgressTab = 'bkt-tri' | 'vales' | 'loja' | 'sistema';

export const MatrixView: React.FC<MatrixViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  momoState,
  onUpdateMomoState,
  devicePref = 'auto',
  onChangeDevicePref,
}) => {
  const [activeTab, setActiveTab] = useState<ProgressTab>('bkt-tri');
  const [expandedPlanets, setExpandedPlanets] = useState<Record<string, boolean>>({
    termofluidos: true,
  });
  const [activeVoucherModal, setActiveVoucherModal] =
    useState<CoupleRewardMilestone | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Custom reward form
  const [showNewRewardForm, setShowNewRewardForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDays, setNewDays] = useState(20);
  const [newEmoji, setNewEmoji] = useState('🍕');
  const [newMsg, setNewMsg] = useState('');

  // Top Psychometric Indicators
  const visibleMicrotopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const stats = useMemo(() => {
    let totalTheta = 0;
    let approvedWarpStarCount = 0;
    let totalProgress = 0;

    visibleMicrotopics.forEach((mt) => {
      const p = profile.microtopics[mt.id];
      const theta = p?.theta ?? 0;
      totalTheta += theta;
      totalProgress += p?.pKnown ?? 0;
      if (theta >= 1.5) approvedWarpStarCount++;
    });

    const count = visibleMicrotopics.length || 1;
    return {
      avgTheta: Number((totalTheta / count).toFixed(2)),
      avgProgress: Math.round((totalProgress / count) * 100),
      approvedWarpStarCount,
      totalCount: count,
    };
  }, [visibleMicrotopics, profile.microtopics]);

  // 14-day streak calendar
  const last14Days = useMemo(() => {
    const list: Array<{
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
      const rec = momoState?.calendarHistory[iso];
      list.push({
        dateISO: iso,
        dayNum: String(d.getDate()).padStart(2, '0'),
        weekdayShort: weekdays[d.getDay()],
        status: rec ?? (i === 0 && momoState?.todayFlameLit ? 'flame' : 'empty'),
        isToday: i === 0,
      });
    }
    return list;
  }, [momoState?.calendarHistory, momoState?.todayFlameLit]);

  // Toggle Planet Accordion
  const togglePlanet = (planetId: string) => {
    setExpandedPlanets((prev) => ({
      ...prev,
      [planetId]: !prev[planetId],
    }));
  };

  // Buy Freeze Shield
  const handleBuyFreeze = () => {
    if (!momoState || !onUpdateMomoState) return;
    const res = buyMomoStreakFreeze(momoState);
    onUpdateMomoState(res.nextState);
    setToastMessage(res.message);
  };

  // Redeem Reward
  const handleRedeemReward = (milestoneId: string) => {
    if (!momoState || !onUpdateMomoState) return;
    const res = redeemCoupleReward(momoState, milestoneId);
    onUpdateMomoState(res.nextState);
    const target = res.nextState.rewards.find((r) => r.id === milestoneId);
    if (target) {
      setActiveVoucherModal(target);
    }
  };

  // Add Custom Reward
  const handleAddReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!momoState || !onUpdateMomoState || !newTitle.trim()) return;
    const newReward: CoupleRewardMilestone = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      requiredStreakDays: Number(newDays) || 10,
      optionalGemCost: 100,
      emoji: newEmoji || '🎁',
      subtitle: 'Vale Especial do Casal',
      loveMessage: newMsg.trim() || 'Vale especial feito com carinho pelo seu amor!',
      kirbyVariant: 'classic',
      voucherCode: `VALE-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      unlocked: (momoState.streakDays ?? 1) >= Number(newDays),
      redeemed: false,
    };
    onUpdateMomoState({
      ...momoState,
      rewards: [...momoState.rewards, newReward],
    });
    setShowNewRewardForm(false);
    setNewTitle('');
    setNewMsg('');
  };

  // Backup Export
  const handleExportBackup = () => {
    const data = {
      profile,
      momoState,
      exportedAt: new Date().toISOString(),
      version: 2,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymylove-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Backup Import
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const raw = evt.target?.result;
        if (typeof raw !== 'string') return;
        const parsed = JSON.parse(raw);
        if (parsed.profile) onUpdateProfile(parsed.profile);
        if (parsed.momoState && onUpdateMomoState) onUpdateMomoState(parsed.momoState);
        setToastMessage('Backup importado com sucesso!');
      } catch {
        setToastMessage('Erro ao ler o arquivo de backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-6 select-none space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="p-3 bg-[#DBF8C5] border border-[#58CC02] rounded-xl text-xs font-bold text-[#58A700] flex items-center justify-between">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="cursor-pointer text-[#58A700]"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header & 4 Sub-Tabs */}
      <div className="space-y-4">
        <div>
          <span className="font-mono text-xs font-bold uppercase text-[#777777] tracking-wider">
            Painel de Controle & Conquistas
          </span>
          <h1 className="font-[var(--font-display)] font-extrabold text-2xl sm:text-3xl text-[#3C3C3C]">
            Progresso & Recompensas
          </h1>
        </div>

        {/* 4 Segmented Sub-Tabs */}
        <div className="p-1 bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-2xl flex items-center gap-1 overflow-x-auto text-xs font-[var(--font-display)] font-extrabold uppercase">
          <button
            type="button"
            onClick={() => setActiveTab('bkt-tri')}
            className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer text-center whitespace-nowrap ${
              activeTab === 'bkt-tri'
                ? 'bg-white text-[#042C60] border-2 border-[#1CB0F6] shadow-xs'
                : 'text-[#777777] hover:text-[#3C3C3C] border-2 border-transparent'
            }`}
          >
            📊 Domínio BKT / TRI
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vales')}
            className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer text-center whitespace-nowrap ${
              activeTab === 'vales'
                ? 'bg-white text-[#FF6FAE] border-2 border-[#FF6FAE] shadow-xs'
                : 'text-[#777777] hover:text-[#3C3C3C] border-2 border-transparent'
            }`}
          >
            🎁 Cofre de Vales
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('loja')}
            className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer text-center whitespace-nowrap ${
              activeTab === 'loja'
                ? 'bg-white text-[#FF9600] border-2 border-[#FF9600] shadow-xs'
                : 'text-[#777777] hover:text-[#3C3C3C] border-2 border-transparent'
            }`}
          >
            🔥 Loja & Ofensiva
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sistema')}
            className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer text-center whitespace-nowrap ${
              activeTab === 'sistema'
                ? 'bg-white text-[#3C3C3C] border-2 border-[#AFAFAF] shadow-xs'
                : 'text-[#777777] hover:text-[#3C3C3C] border-2 border-transparent'
            }`}
          >
            ⚙️ Sistema & Backup
          </button>
        </div>
      </div>

      {/* =====================================================================
          SUB-TAB 1: DOMÍNIO BKT / TRI & MATRIZ PSICOMÉTRICA
          ===================================================================== */}
      {activeTab === 'bkt-tri' && (
        <div className="space-y-6">
          {/* 3 Large Top Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <DuoCard>
              <div className="text-xs font-bold text-[#777777] uppercase">Proficiência Média TRI</div>
              <div className="text-2xl font-black font-mono text-[#1CB0F6] mt-1">
                θ = {stats.avgTheta >= 0 ? `+${stats.avgTheta}` : stats.avgTheta}
              </div>
              <div className="text-[11px] text-[#777777] mt-0.5">
                Corte de Aprovação Petrobras: θ ≥ +1.5
              </div>
            </DuoCard>

            <DuoCard>
              <div className="text-xs font-bold text-[#777777] uppercase">Domínio BKT Global</div>
              <div className="text-2xl font-black font-mono text-[#58CC02] mt-1">
                {stats.avgProgress}%
              </div>
              <div className="text-[11px] text-[#777777] mt-0.5">
                Calculado por Probabilidade Posterior
              </div>
            </DuoCard>

            <DuoCard>
              <div className="text-xs font-bold text-[#777777] uppercase">Aprovados para Warp Star</div>
              <div className="text-2xl font-black font-mono text-[#FFC800] mt-1">
                {stats.approvedWarpStarCount} / {stats.totalCount}
              </div>
              <div className="text-[11px] text-[#777777] mt-0.5">
                Matérias com Maestria Consolidada
              </div>
            </DuoCard>
          </div>

          {/* Microtopics Grouped in Clean Accordions per Planet */}
          <div className="space-y-3">
            <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
              Detalhamento por Planeta Kirby
            </span>

            {PLANETS.map((planet) => {
              const topics = visibleMicrotopics.filter((m) => m.planetId === planet.id);
              if (topics.length === 0) return null;
              const isExpanded = Boolean(expandedPlanets[planet.id]);

              return (
                <div
                  key={planet.id}
                  className="bg-white border-2 border-[#E5E5E5] rounded-2xl overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => togglePlanet(planet.id)}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-[#F7F7F7] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: planet.colorHex }}
                      />
                      <div>
                        <div className="font-[var(--font-display)] font-extrabold text-sm text-[#3C3C3C]">
                          {planet.name}
                        </div>
                        <div className="text-xs text-[#777777]">
                          {topics.length} matérias mapeadas
                        </div>
                      </div>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-[#777777] transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="p-4 pt-0 divide-y divide-[#E5E5E5]">
                      {topics.map((mt) => {
                        const p = profile.microtopics[mt.id];
                        const theta = p?.theta ?? 0;
                        const pk = p?.pKnown ?? 0;

                        return (
                          <div
                            key={mt.id}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#777777]">
                                  {mt.code}
                                </span>
                                <span className="font-bold text-xs sm:text-sm text-[#3C3C3C] truncate">
                                  {mt.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-[#777777] mt-1">
                                <span>BKT: {Math.round(pk * 100)}%</span>
                                <span>•</span>
                                <span className="font-mono font-bold text-[#1CB0F6]">
                                  θ = {theta >= 0 ? `+${theta.toFixed(1)}` : theta.toFixed(1)}
                                </span>
                              </div>
                            </div>

                            <DuoButton
                              variant="secondary"
                              size="sm"
                              onClick={() => onNavigate('biblioteca', mt.id)}
                            >
                              Estudar
                            </DuoButton>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: COFRE DE VALES DO CASAL (VALES REAIS)
          ===================================================================== */}
      {activeTab === 'vales' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C] flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#FF6FAE]" />
                <span>Vales Reais do Casal</span>
                <Heart className="w-4 h-4 text-[#FF6FAE] fill-[#FF6FAE]" />
              </h2>
              <p className="text-xs text-[#777777]">
                Cada meta de ofensiva atingida desbloqueia um vale romântico exclusivo para resgate!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowNewRewardForm((o) => !o)}
              className="h-10 px-3.5 bg-white border-2 border-[#E5E5E5] hover:border-[#FF6FAE] text-[#3C3C3C] rounded-xl text-xs font-[var(--font-display)] font-extrabold uppercase flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#FF6FAE]" />
              <span>Criar Novo Vale</span>
            </button>
          </div>

          {/* Form to create custom couple reward */}
          {showNewRewardForm && (
            <form
              onSubmit={handleAddReward}
              className="p-5 bg-[#F7F7F7] border-2 border-[#FF6FAE] rounded-2xl space-y-4"
            >
              <div className="font-bold text-sm text-[#3C3C3C]">
                ✨ Criar Novo Vale do Casal
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Emoji</label>
                  <input
                    type="text"
                    value={newEmoji}
                    onChange={(e) => setNewEmoji(e.target.value)}
                    className="w-full text-center text-lg p-2 bg-white border border-[#E5E5E5] rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Título do Vale</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Noite da Pizza Artesanal"
                    className="w-full text-xs font-bold p-2.5 bg-white border border-[#E5E5E5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Dias de Ofensiva</label>
                  <input
                    type="number"
                    value={newDays}
                    onChange={(e) => setNewDays(Number(e.target.value))}
                    className="w-full text-xs font-mono font-bold p-2.5 bg-white border border-[#E5E5E5] rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <DuoButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowNewRewardForm(false)}
                >
                  Cancelar
                </DuoButton>
                <DuoButton variant="instructive" size="sm" type="submit">
                  Salvar Vale
                </DuoButton>
              </div>
            </form>
          )}

          {/* 2-Column Grid of Couple Rewards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(momoState?.rewards ?? []).map((milestone) => {
              const streak = momoState?.streakDays ?? 1;
              const isUnlocked = milestone.unlocked || streak >= milestone.requiredStreakDays;
              const isClaimed = Boolean(milestone.redeemed);

              return (
                <div
                  key={milestone.id}
                  className={`p-5 rounded-2xl border-2 transition space-y-3 ${
                    isUnlocked
                      ? 'bg-white border-[#FF6FAE] border-b-4 border-b-[#D94D8B]'
                      : 'bg-[#F7F7F7] border-[#E5E5E5] opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2 bg-[#F7F7F7] rounded-xl">
                        {milestone.emoji}
                      </span>
                      <div>
                        <span className="font-mono text-xs font-bold text-[#FF6FAE] uppercase">
                          {milestone.requiredStreakDays} dias de ofensiva
                        </span>
                        <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C] leading-tight">
                          {milestone.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#777777] leading-relaxed">
                    {milestone.loveMessage || milestone.subtitle}
                  </p>

                  <div className="pt-2 flex items-center justify-between border-t border-[#E5E5E5]">
                    <span className="font-mono text-[11px] font-bold text-[#777777]">
                      {isUnlocked ? '🎉 Desbloqueado!' : `Faltam ${Math.max(0, milestone.requiredStreakDays - streak)} dias`}
                    </span>

                    <DuoButton
                      variant={isUnlocked ? 'kirby-rose' : 'secondary'}
                      size="sm"
                      disabled={!isUnlocked}
                      onClick={() => handleRedeemReward(milestone.id)}
                    >
                      {isClaimed ? 'Ver Cupom' : 'Resgatar Vale'}
                    </DuoButton>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 3: LOJA & OFENSIVA DO MOMO
          ===================================================================== */}
      {activeTab === 'loja' && (
        <div className="space-y-6">
          {/* Streak Flame & Freezes Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <DuoCard>
              <div className="flex items-center gap-3">
                <Flame className="w-8 h-8 text-[#FF9600]" />
                <div>
                  <div className="text-2xl font-black font-mono text-[#FF9600]">
                    {momoState?.streakDays ?? 1} dias
                  </div>
                  <div className="text-xs text-[#777777]">Ofensiva Atual do Momo</div>
                </div>
              </div>
            </DuoCard>

            <DuoCard>
              <div className="flex items-center gap-3">
                <span className="text-2xl">💎</span>
                <div>
                  <div className="text-2xl font-black font-mono text-[#CE82FF]">
                    {momoState?.gems ?? 100}
                  </div>
                  <div className="text-xs text-[#777777]">Gemas Estelares</div>
                </div>
              </div>
            </DuoCard>

            <DuoCard>
              <div className="flex items-center gap-3">
                <span className="text-2xl">🧊</span>
                <div>
                  <div className="text-2xl font-black font-mono text-[#1CB0F6]">
                    {momoState?.streakFreezes ?? 0} / {momoState?.maxStreakFreezes ?? 2}
                  </div>
                  <div className="text-xs text-[#777777]">Escudos de Gelo Equipados</div>
                </div>
              </div>
            </DuoCard>
          </div>

          {/* 14-Day Calendar */}
          <DuoCard>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-[var(--font-display)] font-extrabold text-[#3C3C3C] uppercase">
                  Histórico dos Últimos 14 Dias
                </span>
                <span className="text-[#777777]">🔥 Estudou • 🧊 Salvo pelo Bloqueio</span>
              </div>

              <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
                {last14Days.map((d) => (
                  <div
                    key={d.dateISO}
                    className={`p-2 rounded-xl text-center border-2 ${
                      d.status === 'flame'
                        ? 'bg-[#FEF6DC] border-[#FF9600] text-[#CC7A00] font-bold'
                        : d.status === 'freeze'
                          ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6] font-bold'
                          : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#AFAFAF]'
                    }`}
                  >
                    <div className="text-[9px] uppercase font-bold">{d.weekdayShort}</div>
                    <div className="text-base my-0.5">
                      {d.status === 'flame' ? '🔥' : d.status === 'freeze' ? '🧊' : '⚪'}
                    </div>
                    <div className="text-[10px] font-mono">{d.dayNum}</div>
                  </div>
                ))}
              </div>
            </div>
          </DuoCard>

          {/* Freeze Shield Shop Box */}
          <DuoCard>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#DDF4FF] border-2 border-[#1CB0F6] flex items-center justify-center text-2xl">
                  🧊
                </div>
                <div>
                  <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C]">
                    Comprar Bloqueio de Ofensiva (Escudo de Gelo)
                  </h3>
                  <p className="text-xs text-[#777777]">
                    Custa 100 Gemas Estelares. Protege automaticamente a sua sequência caso não consiga estudar em algum dia.
                  </p>
                </div>
              </div>

              <DuoButton
                variant="info"
                disabled={
                  (momoState?.streakFreezes ?? 0) >= (momoState?.maxStreakFreezes ?? 2) ||
                  (momoState?.gems ?? 0) < 100
                }
                onClick={handleBuyFreeze}
              >
                Equipar Bloqueio (100 💎)
              </DuoButton>
            </div>
          </DuoCard>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 4: SISTEMA, HARDWARE & BACKUP
          ===================================================================== */}
      {activeTab === 'sistema' && (
        <div className="space-y-6">
          {/* Hardware Selector (Auto / iPad / PC) */}
          <DuoCard>
            <div className="space-y-3">
              <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
                Modo de Dispositivo & Hardware
              </span>
              <p className="text-xs text-[#777777]">
                Ajusta as margens de toque e ergonomia da Apple Pencil:
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs font-[var(--font-display)] font-extrabold uppercase">
                <button
                  type="button"
                  onClick={() => onChangeDevicePref?.('auto')}
                  className={`py-2 rounded-xl border-2 cursor-pointer transition ${
                    devicePref === 'auto'
                      ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                      : 'bg-white text-[#777777] border-[#E5E5E5]'
                  }`}
                >
                  ⚡ Automático
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDevicePref?.('ipad')}
                  className={`py-2 rounded-xl border-2 cursor-pointer transition ${
                    devicePref === 'ipad'
                      ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                      : 'bg-white text-[#777777] border-[#E5E5E5]'
                  }`}
                >
                  ✏️ iPad + Pencil
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDevicePref?.('pc')}
                  className={`py-2 rounded-xl border-2 cursor-pointer transition ${
                    devicePref === 'pc'
                      ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                      : 'bg-white text-[#777777] border-[#E5E5E5]'
                  }`}
                >
                  💻 Modo PC
                </button>
              </div>
            </div>
          </DuoCard>

          {/* Backup Management */}
          <DuoCard>
            <div className="space-y-3">
              <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
                Backup dos Estudos & Histórico
              </span>
              <p className="text-xs text-[#777777]">
                Exporte todo o seu progresso, lousas e parâmetros BKT/TRI para um arquivo JSON seguro:
              </p>
              <div className="flex items-center gap-3 pt-1">
                <DuoButton
                  variant="instructive"
                  size="sm"
                  onClick={handleExportBackup}
                >
                  <Download className="w-4 h-4" />
                  <span>Exportar Backup JSON</span>
                </DuoButton>

                <label className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-2xl font-[var(--font-display)] font-extrabold text-xs uppercase border-2 border-[#E5E5E5] hover:border-[#AFAFAF] bg-white text-[#3C3C3C] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Importar Backup</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </DuoCard>
        </div>
      )}

      {/* =====================================================================
          ROMANTIC VOUCHER MODAL (PRINTABLE CUPOM DO CASAL)
          ===================================================================== */}
      {activeVoucherModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#FF6FAE] rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl select-none text-center">
            <div className="text-4xl">{activeVoucherModal.emoji}</div>
            <div>
              <span className="font-mono text-xs font-bold text-[#FF6FAE] uppercase">
                Cupom Oficial do Casal
              </span>
              <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C]">
                {activeVoucherModal.title}
              </h3>
            </div>

            <p className="text-xs text-[#777777] leading-relaxed">
              {activeVoucherModal.loveMessage || activeVoucherModal.subtitle}
            </p>

            <div className="p-3 bg-[#FFF5F7] border-2 border-dashed border-[#FF6FAE] rounded-xl">
              <span className="text-[10px] font-bold text-[#777777] block uppercase">Código de Resgate:</span>
              <span className="font-mono text-lg font-black text-[#FF6FAE] tracking-widest">
                {activeVoucherModal.voucherCode}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <DuoButton
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => window.print()}
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir</span>
              </DuoButton>

              <DuoButton
                variant="kirby-rose"
                size="sm"
                fullWidth
                onClick={() => setActiveVoucherModal(null)}
              >
                Concluir
              </DuoButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
