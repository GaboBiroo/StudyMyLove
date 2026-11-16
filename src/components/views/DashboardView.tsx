import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Heart,
  Play,
  PlayCircle,
  Swords,
  Zap,
} from 'lucide-react';
import {
  FOUR_WEEK_STUDY_CYCLE,
  PETROBRAS_ENFASE25_SUBJECTS,
  type FourWeekScheduleDay,
} from '../../data/petrobrasEnfase25Catalog';
import type { MomoOffensiveState } from '../../data/momoOffensiveEngine';
import type { PlanetId, UserStudyProfile } from '../../types/study';
import { KirbyMascot } from '../KirbyArtwork';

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

const LOVE_NOTES = [
  'Para o meu amor, Thaisa ♥ Reorganizei tudo em páginas limpas — uma coisa de cada vez, igual você gosta. Eu te amo demais e acredito muito em você!',
  'Um passo de cada vez, meu bem ♥ Leia a página de livro no seu tempo, veja as deduções das equações e depois treine no modelo TEC Concursos.',
  'Lembre de beber água e cuidar da sua saúde ♥ Sua meta de videoaula é no máximo 1h por dia como conteúdo extra — o foco principal está na leitura e nas questões!',
];

const ACTIVE_CYCLE_DAY_KEY = 'studymylove_cycle_day_idx_v1';

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onNavigate,
  onStartStudyStep1,
}) => {
  const [loveIdx, setLoveIdx] = useState(0);
  const [selectedCycleIdx, setSelectedCycleIdx] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(ACTIVE_CYCLE_DAY_KEY));
      if (!Number.isNaN(saved) && saved >= 0 && saved < FOUR_WEEK_STUDY_CYCLE.length) {
        return saved;
      }
    } catch {
      // ignore
    }
    // Map current weekday (Mon=0..Fri=4) to Week 1
    const jsDay = new Date().getDay();
    return jsDay >= 1 && jsDay <= 5 ? jsDay - 1 : 0;
  });

  const activeDay: FourWeekScheduleDay =
    FOUR_WEEK_STUDY_CYCLE[selectedCycleIdx] ?? FOUR_WEEK_STUDY_CYCLE[0];

  const activeEditalSubject = useMemo(() => {
    if (activeDay.editalSubjectId) {
      return PETROBRAS_ENFASE25_SUBJECTS.find(
        (s) => s.id === activeDay.editalSubjectId
      );
    }
    return undefined;
  }, [activeDay]);

  const handleChooseDay = (idx: number) => {
    setSelectedCycleIdx(idx);
    try {
      localStorage.setItem(ACTIVE_CYCLE_DAY_KEY, String(idx));
    } catch {
      // ignore
    }
  };

  const handleStartTodaySession = () => {
    if (activeDay.specialAction === 'simulado-geral') {
      onNavigate('simulados');
      return;
    }
    if (activeDay.specialAction === 'revisao-erros') {
      onNavigate('exercicios');
      return;
    }
    const targetMt = activeDay.linkedMicrotopicId ?? profile.selectedMicrotopicId;
    if (onStartStudyStep1) {
      onStartStudyStep1(targetMt);
    } else {
      onNavigate('biblioteca', targetMt);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* 1. CARINHO DO MOMO (BANNER ÚNICO COMPACTO) */}
      <div className="dream-card p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[var(--kirby-pink-soft)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
            <KirbyMascot ability="classic" size={38} />
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
            {LOVE_NOTES[loveIdx % LOVE_NOTES.length]}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLoveIdx((i) => i + 1)}
          className="shrink-0 self-end sm:self-center px-3 py-1.5 rounded-xl bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Heart className="w-3.5 h-3.5 fill-[var(--kirby-pink)]" />
          <span>Outra ♥</span>
        </button>
      </div>

      {/* 2. FOCO ÚNICO DE HOJE (TÍTULO GRANDE + 1 COISA DE CADA VEZ) */}
      <section className="dream-card p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
            Ciclo Petrobras Ênfase 25 • Semana {activeDay.week} — {activeDay.weekdayLabel} (1 Matéria por Dia)
          </div>
          <h1 className="font-kirby text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">
            {activeDay.subjectTitle}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {activeEditalSubject?.editalVerbatimText ?? activeDay.subtitle}
          </p>
          {activeEditalSubject?.notionNote && (
            <div className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 inline-block">
              📌 {activeEditalSubject.notionNote}
            </div>
          )}
        </div>

        {/* Big Clean Primary Action: Starts Timer + Opens Page 1 (Book Summary) */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleStartTodaySession}
            className="duo-btn-3d px-6 py-3.5 rounded-2xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-sm font-bold inline-flex items-center gap-2.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>
              {activeDay.specialAction === 'simulado-geral'
                ? 'Iniciar Timer & Abrir Simulado Geral (70 Questões)'
                : activeDay.specialAction === 'revisao-erros'
                  ? 'Iniciar Timer & Revisar Caderno de Erros'
                  : 'Iniciar Timer & Abrir Passo 1: Matéria Escrita (Livro)'}
            </span>
          </button>
        </div>

        {/* Clean 3-Page Study Order (Separação Clara em Páginas Diferentes!) */}
        <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() =>
              onNavigate(
                'biblioteca',
                activeDay.linkedMicrotopicId ?? profile.selectedMicrotopicId
              )
            }
            className="p-4 rounded-2xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-left space-y-1 transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[var(--kirby-pink)]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                Passo 1 • Livro
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              Resumo & Deduções
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Matéria escrita, equações deduzidas e fontes verificadas.
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate(
                'exercicios',
                activeDay.linkedMicrotopicId ?? profile.selectedMicrotopicId
              )
            }
            className="p-4 rounded-2xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-left space-y-1 transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[var(--kirby-pink)]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                Passo 2 • TEC Model
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              Questões da Matéria
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Volte ao resumo a qualquer momento sem parar o timer!
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate(
                'videoaulas',
                activeDay.linkedMicrotopicId ?? profile.selectedMicrotopicId
              )
            }
            className="p-4 rounded-2xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-left space-y-1 transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-[var(--kirby-pink)]" />
                Passo 3 • Extra (1h/dia)
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              Videoaulas em Ordem
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Estilo plataforma de cursinho com cota de 1h/dia.
            </div>
          </button>
        </div>
      </section>

      {/* 3. TABELA DO CICLO DE 4 SEMANAS (EXATAMENTE DO NOTION DELA) */}
      <section className="dream-card overflow-hidden">
        <div className="p-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--kirby-pink)]" />
              <span>Ciclo de Estudos de 4 Semanas (1 Matéria por Dia — Notion)</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Clique em qualquer dia da tabela para definir a matéria de foco de hoje (Conhecimentos Específicos Ênfase 25 + Simulado Geral 20 PT/EN + 50 Esp.).
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('simulados')}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Swords className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
            <span>Abrir Simulado Petrobras (70 Q.)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <th className="p-3 font-bold">Semana</th>
                <th className="p-3 font-bold">Segunda-feira</th>
                <th className="p-3 font-bold">Terça-feira</th>
                <th className="p-3 font-bold">Quarta-feira</th>
                <th className="p-3 font-bold">Quinta-feira</th>
                <th className="p-3 font-bold">Sexta-feira</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {([1, 2, 3, 4] as const).map((weekNum) => {
                const days = FOUR_WEEK_STUDY_CYCLE.filter(
                  (d) => d.week === weekNum
                );
                return (
                  <tr key={weekNum}>
                    <td className="p-3 font-mono font-bold text-[var(--kirby-pink)] whitespace-nowrap bg-[var(--bg-elevated)]/40">
                      Semana {weekNum}
                    </td>
                    {days.map((day) => {
                      const idx = FOUR_WEEK_STUDY_CYCLE.indexOf(day);
                      const isSelected = idx === selectedCycleIdx;
                      return (
                        <td key={`${weekNum}-${day.weekdayIndex}`} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => handleChooseDay(idx)}
                            className={`w-full p-2.5 rounded-xl text-left transition cursor-pointer border ${
                              isSelected
                                ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] font-bold text-[var(--text-primary)]'
                                : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                            }`}
                          >
                            <div className="text-xs leading-snug">
                              {day.subjectTitle}
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
