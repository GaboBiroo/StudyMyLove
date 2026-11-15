import type { CopyAbilityId } from '../types/study';

export type DailyGoalModeId = 'acolhedor' | 'ritmo' | 'intensivo';

export interface CoupleRewardMilestone {
  id: string;
  requiredStreakDays: number;
  optionalGemCost: number;
  emoji: string;
  title: string;
  subtitle: string;
  loveMessage: string;
  kirbyVariant: CopyAbilityId | 'classic' | 'starride' | 'waddledee' | 'magolor' | 'sleep';
  unlocked: boolean;
  redeemed: boolean;
  redeemedAtISO?: string;
  voucherCode?: string;
}

export interface MomoOffensiveState {
  streakDays: number;
  longestStreak: number;
  gems: number;
  streakFreezes: number; // 0 to 2 (max 2 equipped like Duolingo)
  maxStreakFreezes: number;
  freezeCostGems: number;
  dailyGoalMode: DailyGoalModeId;
  todayISO: string;
  todayXP: number;
  todayLessonsCompleted: number;
  todayFlameLit: boolean;
  lastActiveDateISO: string;
  // Date YYYY-MM-DD -> 'flame' | 'freeze'
  calendarHistory: Record<string, 'flame' | 'freeze'>;
  // Microtopic ID -> 0..5 completed stepping-stone nodes on the Duolingo path
  duolingoNodeLevelByTopic: Record<string, number>;
  rewards: CoupleRewardMilestone[];
  recentEvents: Array<{
    id: string;
    timestampISO: string;
    text: string;
    gemsDelta: number;
  }>;
}

const MOMO_OFFENSIVE_STORAGE_KEY = 'studymylove_momo_offensive_v2';

export const DAILY_GOAL_MODES: Record<
  DailyGoalModeId,
  {
    label: string;
    badge: string;
    targetXP: number;
    targetMinutesHint: string;
    description: string;
  }
> = {
  acolhedor: {
    label: 'Modo Recomeço Acolhedor',
    badge: '🌱 15–20 min/dia (1 Lição)',
    targetXP: 30,
    targetMinutesHint: '1 capítulo básico ou 5 questões fáceis',
    description:
      'Perfeito para voltar ao ritmo sem peso! Basta ler um passo da Apostila ou resolver 5 questões básicas para acender o Foguinho do dia.',
  },
  ritmo: {
    label: 'Modo Constância Firme',
    badge: '🔥 1h–2h/dia (3 Lições)',
    targetXP: 90,
    targetMinutesHint: '1 apostila completa + 15 questões',
    description:
      'Ritmo equilibrado combinando leitura agradável da apostila, exemplo guiado e bateria de fixação.',
  },
  intensivo: {
    label: 'Modo Imersão Concurso (6–8h)',
    badge: '🚀 6h–8h/dia (Meta Completa)',
    targetXP: 200,
    targetMinutesHint: 'Ciclo completo Teoria + Questões + FSRS',
    description:
      'Jornada completa para dias de imersão total rumo à aprovação na Petrobras.',
  },
};

export const DEFAULT_COUPLE_REWARDS: CoupleRewardMilestone[] = [
  {
    id: 'reward-3d-acai',
    requiredStreakDays: 3,
    optionalGemCost: 120,
    emoji: '🍨',
    title: 'Vale Açaí Caprichado',
    subtitle: '3 Dias de Ofensiva do Momo 🔥',
    loveMessage:
      'Parabéns pelos primeiros 3 dias seguidos, meu amor! Você ganhou um Açaí completo com tudo o que tem direito por minha conta ♥',
    kirbyVariant: 'classic',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-ACAI-03D',
  },
  {
    id: 'reward-7d-filme',
    requiredStreakDays: 7,
    optionalGemCost: 220,
    emoji: '🎬',
    title: 'Vale Filme à Sua Escolha + Pipoca',
    subtitle: '7 Dias de Ofensiva (1 Semana Inteira!) 🔥',
    loveMessage:
      'Uma semana inteira brilhando nos estudos! Hoje o cinema (em casa ou no shopping) é 100% escolhido por você, com pipoca e mimo garantidos ♥',
    kirbyVariant: 'waddledee',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-FILME-07D',
  },
  {
    id: 'reward-10d-lanche',
    requiredStreakDays: 10,
    optionalGemCost: 320,
    emoji: '🍔',
    title: 'Vale Lanche à Sua Escolha',
    subtitle: '10 Dias de Ofensiva do Momo 🔥',
    loveMessage:
      '10 dias de constância linda! Escolha seu hambúrguer artesanal, pizza ou lanche favorito para comemorarmos juntos ♥',
    kirbyVariant: 'fire',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-LANCHE-10D',
  },
  {
    id: 'reward-14d-ifood',
    requiredStreakDays: 14,
    optionalGemCost: 420,
    emoji: '🛵',
    title: 'Vale iFood Liberado',
    subtitle: '14 Dias de Ofensiva (2 Semanas!) 🔥',
    loveMessage:
      'Duas semanas seguidas de dedicação! O iFood está liberado para você pedir o que estiver com vontade hoje ♥',
    kirbyVariant: 'spark',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-IFOOD-14D',
  },
  {
    id: 'reward-16d-sushi',
    requiredStreakDays: 16,
    optionalGemCost: 500,
    emoji: '🍣',
    title: 'Vale Noite de Sushi / Rodízio Japonês',
    subtitle: '16 Dias de Ofensiva do Momo 🔥 (Marco Especial!)',
    loveMessage:
      '16 DIAS DE OFENSIVA! Como prometido, hoje é dia de comer muito Sushi juntinhos para celebrar o seu foco incrível, minha engenheira linda ♥',
    kirbyVariant: 'starride',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-SUSHI-16D',
  },
  {
    id: 'reward-25d-spa',
    requiredStreakDays: 25,
    optionalGemCost: 750,
    emoji: '💆‍♀️',
    title: 'Vale Dia de Mimo, Massagem & Sobremesa',
    subtitle: '25 Dias de Ofensiva do Momo 🔥',
    loveMessage:
      '25 dias construindo o seu futuro! Merece um dia inteiro de descanso real, massagem, doce favorito e todo o carinho do mundo ♥',
    kirbyVariant: 'sleep',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-MIMO-25D',
  },
  {
    id: 'reward-35d-compras',
    requiredStreakDays: 35,
    optionalGemCost: 1100,
    emoji: '🛍️',
    title: 'Vale Fim de Semana de Compras',
    subtitle: '35 Dias de Ofensiva do Momo 🔥',
    loveMessage:
      '35 dias impecáveis! Prepare-se para um fim de semana especial de compras comigo para escolher os seus presentes ♥',
    kirbyVariant: 'magolor',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-SHOPPING-35D',
  },
  {
    id: 'reward-50d-viagem',
    requiredStreakDays: 50,
    optionalGemCost: 1800,
    emoji: '✈️',
    title: 'Vale Viagem Romântica com o Momo!',
    subtitle: '50 Dias de Ofensiva do Momo 🔥 (Troféu Supremo!)',
    loveMessage:
      '50 DIAS DE OFENSIVA! Você é extraordinária, Thaisa! Esse vale dá direito a uma Viagem Especial com o Momo para comemorarmos essa conquista gigante ♥',
    kirbyVariant: 'starride',
    unlocked: false,
    redeemed: false,
    voucherCode: 'MOMO-VIAGEM-50D',
  },
];

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function diffDaysBetweenDates(prevISO: string, currISO: string): number {
  const d1 = new Date(`${prevISO}T00:00:00Z`).getTime();
  const d2 = new Date(`${currISO}T00:00:00Z`).getTime();
  if (Number.isNaN(d1) || Number.isNaN(d2)) return 0;
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

function addDaysToDateISO(baseISO: string, delta: number): string {
  const d = new Date(`${baseISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function createInitialMomoOffensiveState(): MomoOffensiveState {
  const todayISO = getTodayISO();
  return {
    streakDays: 1,
    longestStreak: 1,
    gems: 250, // Presente inicial do Momo para equipar Bloqueio de Ofensiva!
    streakFreezes: 1, // 1 Bloqueio de Gelo já equipado de boas-vindas
    maxStreakFreezes: 2,
    freezeCostGems: 150,
    dailyGoalMode: 'acolhedor',
    todayISO,
    todayXP: 0,
    todayLessonsCompleted: 0,
    todayFlameLit: false,
    lastActiveDateISO: todayISO,
    calendarHistory: {
      [todayISO]: 'flame',
    },
    duolingoNodeLevelByTopic: {},
    rewards: DEFAULT_COUPLE_REWARDS.map((r) => ({ ...r })),
    recentEvents: [
      {
        id: 'welcome-bonus',
        timestampISO: new Date().toISOString(),
        text: 'Presente de Boas-Vindas da Ofensiva do Momo: +250 Gemas 💎 e 1 Bloqueio de Gelo 🧊 equipado!',
        gemsDelta: 250,
      },
    ],
  };
}

export function syncRewardsWithStreak(
  state: MomoOffensiveState
): MomoOffensiveState {
  const updatedRewards = state.rewards.map((r) => ({
    ...r,
    unlocked: r.unlocked || state.streakDays >= r.requiredStreakDays,
  }));
  return {
    ...state,
    rewards: updatedRewards,
  };
}

export function loadMomoOffensiveState(): MomoOffensiveState {
  try {
    const raw = localStorage.getItem(MOMO_OFFENSIVE_STORAGE_KEY);
    if (!raw) return syncRewardsWithStreak(createInitialMomoOffensiveState());
    const parsed = JSON.parse(raw) as MomoOffensiveState;
    if (!parsed || typeof parsed.streakDays !== 'number') {
      return syncRewardsWithStreak(createInitialMomoOffensiveState());
    }

    const todayISO = getTodayISO();
    let next = { ...parsed };

    // Ensure all default rewards exist
    const existingIds = new Set((next.rewards ?? []).map((r) => r.id));
    const mergedRewards = [...(next.rewards ?? [])];
    for (const def of DEFAULT_COUPLE_REWARDS) {
      if (!existingIds.has(def.id)) {
        mergedRewards.push({ ...def });
      }
    }
    mergedRewards.sort((a, b) => a.requiredStreakDays - b.requiredStreakDays);
    next.rewards = mergedRewards;

    // Handle day rollover & automatic Streak Freeze protection (Bloqueio de Ofensiva)
    if (next.todayISO !== todayISO) {
      const gap = diffDaysBetweenDates(next.lastActiveDateISO || next.todayISO, todayISO);
      const nextCalendar = { ...(next.calendarHistory ?? {}) };
      const nextEvents = [...(next.recentEvents ?? [])];

      if (gap > 1) {
        const missedDaysCount = gap - 1;
        if (missedDaysCount <= next.streakFreezes) {
          // Bloqueio de Ofensiva salva todos os dias ausentes!
          for (let i = 1; i <= missedDaysCount; i++) {
            const frozenDate = addDaysToDateISO(next.lastActiveDateISO, i);
            nextCalendar[frozenDate] = 'freeze';
          }
          next.streakFreezes -= missedDaysCount;
          nextEvents.unshift({
            id: `freeze-used-${todayISO}`,
            timestampISO: new Date().toISOString(),
            text: `🧊 Bloqueio de Ofensiva ativado automaticamente! Sua Ofensiva de ${next.streakDays} dias foi protegida!`,
            gemsDelta: 0,
          });
        } else {
          // Consumiu os bloqueios disponíveis mas excedeu a janela
          next.streakDays = 0;
          nextEvents.unshift({
            id: `streak-reset-${todayISO}`,
            timestampISO: new Date().toISOString(),
            text: '🌱 Um novo ciclo da Ofensiva do Momo começou hoje! Faça 1 lição rápida para acender o Foguinho!',
            gemsDelta: 0,
          });
        }
      }

      next.todayISO = todayISO;
      next.todayXP = 0;
      next.todayLessonsCompleted = 0;
      next.todayFlameLit = false;
      next.calendarHistory = nextCalendar;
      next.recentEvents = nextEvents.slice(0, 20);
    }

    return syncRewardsWithStreak(next);
  } catch {
    return syncRewardsWithStreak(createInitialMomoOffensiveState());
  }
}

export function saveMomoOffensiveState(state: MomoOffensiveState): void {
  try {
    localStorage.setItem(MOMO_OFFENSIVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function recordMomoStudyActivity(
  state: MomoOffensiveState,
  params: {
    xpEarned: number;
    gemsEarned: number;
    reasonText: string;
    microtopicId?: string;
    advanceNodeToAtLeast?: number;
  }
): MomoOffensiveState {
  const todayISO = getTodayISO();
  const goalTargetXP = DAILY_GOAL_MODES[state.dailyGoalMode].targetXP;
  const nextXP = state.todayXP + params.xpEarned;
  const wasLit = state.todayFlameLit;
  const nowLit = wasLit || nextXP >= goalTargetXP || params.xpEarned >= 20;

  let nextStreak = state.streakDays;
  let bonusGems = 0;
  const nextCalendar = { ...state.calendarHistory };

  if (!wasLit && nowLit) {
    // Acendeu o foguinho do dia!
    nextStreak = Math.max(1, state.streakDays + (state.calendarHistory[todayISO] === 'flame' ? 0 : 1));
    nextCalendar[todayISO] = 'flame';
    bonusGems = 30;
  } else if (nowLit) {
    nextCalendar[todayISO] = 'flame';
  }

  const nextNodes = { ...state.duolingoNodeLevelByTopic };
  if (params.microtopicId && params.advanceNodeToAtLeast !== undefined) {
    const curr = nextNodes[params.microtopicId] ?? 0;
    nextNodes[params.microtopicId] = Math.min(
      5,
      Math.max(curr, params.advanceNodeToAtLeast)
    );
  }

  const totalGemsAdded = params.gemsEarned + bonusGems;
  const nextLongest = Math.max(state.longestStreak, nextStreak);

  const nextState: MomoOffensiveState = {
    ...state,
    streakDays: nextStreak,
    longestStreak: nextLongest,
    gems: state.gems + totalGemsAdded,
    todayISO,
    todayXP: nextXP,
    todayLessonsCompleted: state.todayLessonsCompleted + 1,
    todayFlameLit: nowLit,
    lastActiveDateISO: todayISO,
    calendarHistory: nextCalendar,
    duolingoNodeLevelByTopic: nextNodes,
    recentEvents: [
      {
        id: `ev-${Date.now()}`,
        timestampISO: new Date().toISOString(),
        text: `${params.reasonText}${bonusGems > 0 ? ' + Bônus Meta Diária 🔥' : ''}`,
        gemsDelta: totalGemsAdded,
      },
      ...state.recentEvents,
    ].slice(0, 20),
  };

  const synced = syncRewardsWithStreak(nextState);
  saveMomoOffensiveState(synced);
  return synced;
}

export function buyMomoStreakFreeze(
  state: MomoOffensiveState
): { nextState: MomoOffensiveState; success: boolean; message: string } {
  if (state.streakFreezes >= state.maxStreakFreezes) {
    return {
      nextState: state,
      success: false,
      message: `Você já está com a proteção máxima de ${state.maxStreakFreezes}/${state.maxStreakFreezes} Bloqueios de Ofensiva 🧊 equipados!`,
    };
  }
  if (state.gems < state.freezeCostGems) {
    return {
      nextState: state,
      success: false,
      message: `Você precisa de ${state.freezeCostGems} Gemas 💎 para equipar um Bloqueio de Ofensiva (Saldo atual: ${state.gems} 💎). Complete uma lição rápida para ganhar mais gemas!`,
    };
  }

  const nextState: MomoOffensiveState = {
    ...state,
    gems: state.gems - state.freezeCostGems,
    streakFreezes: state.streakFreezes + 1,
    recentEvents: [
      {
        id: `buy-freeze-${Date.now()}`,
        timestampISO: new Date().toISOString(),
        text: '🧊 Bloqueio de Ofensiva equipado na loja! Seu foguinho está protegido contra imprevistos.',
        gemsDelta: -state.freezeCostGems,
      },
      ...state.recentEvents,
    ].slice(0, 20),
  };

  saveMomoOffensiveState(nextState);
  return {
    nextState,
    success: true,
    message: '🧊 Bloqueio de Ofensiva equipado com sucesso! Sua ofensiva está protegida.',
  };
}

export function redeemCoupleReward(
  state: MomoOffensiveState,
  rewardId: string,
  useGemsUnlock = false
): { nextState: MomoOffensiveState; success: boolean; message: string } {
  const target = state.rewards.find((r) => r.id === rewardId);
  if (!target) {
    return { nextState: state, success: false, message: 'Recompensa não encontrada.' };
  }

  const canUnlockByStreak = state.streakDays >= target.requiredStreakDays || target.unlocked;
  const canUnlockByGems = useGemsUnlock && state.gems >= target.optionalGemCost;

  if (!canUnlockByStreak && !canUnlockByGems) {
    return {
      nextState: state,
      success: false,
      message: `Alcance ${target.requiredStreakDays} dias de Ofensiva 🔥 (atual: ${state.streakDays}d) ou junte ${target.optionalGemCost} Gemas 💎 para desbloquear este vale!`,
    };
  }

  const gemsToDeduct = !canUnlockByStreak && canUnlockByGems ? target.optionalGemCost : 0;
  const nowISO = new Date().toISOString();

  const updatedRewards = state.rewards.map((r) =>
    r.id === rewardId
      ? {
          ...r,
          unlocked: true,
          redeemed: true,
          redeemedAtISO: nowISO,
        }
      : r
  );

  const nextState: MomoOffensiveState = {
    ...state,
    gems: state.gems - gemsToDeduct,
    rewards: updatedRewards,
    recentEvents: [
      {
        id: `redeem-${rewardId}-${Date.now()}`,
        timestampISO: nowISO,
        text: `🎁 Vale Resgatado: ${target.emoji} ${target.title} (Código: ${target.voucherCode})!`,
        gemsDelta: -gemsToDeduct,
      },
      ...state.recentEvents,
    ].slice(0, 20),
  };

  saveMomoOffensiveState(nextState);
  return {
    nextState,
    success: true,
    message: `🎉 Vale "${target.title}" resgatado! Mostre o cupom ${target.voucherCode} para o Momo!`,
  };
}
