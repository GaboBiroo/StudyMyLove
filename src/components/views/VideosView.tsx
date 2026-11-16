import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  PlayCircle,
  Zap,
} from 'lucide-react';
import { ALL_MICROTOPICS } from '../../data/curriculum';
import { PETROBRAS_ENFASE25_SUBJECTS } from '../../data/petrobrasEnfase25Catalog';
import type { UserStudyProfile } from '../../types/study';
import { addVideoMinutesToday, loadVideoMinutesToday } from '../../utils/storage';
import type { AppViewId } from './DashboardView';

interface VideosViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
}

const DAILY_VIDEO_LIMIT_MIN = 60;

function parseDurationMinutes(durationStr: string): number {
  const match = durationStr.match(/\d+/);
  if (!match) return 15;
  return Math.max(5, Math.min(45, Number(match[0])));
}

export const VideosView: React.FC<VideosViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
}) => {
  const [selectedEditalId, setSelectedEditalId] = useState<string>(() => {
    const found = PETROBRAS_ENFASE25_SUBJECTS.find(
      (s) =>
        s.linkedMicrotopicId === profile.selectedMicrotopicId ||
        (s.secondaryMicrotopicIds ?? []).includes(profile.selectedMicrotopicId)
    );
    return found?.id ?? PETROBRAS_ENFASE25_SUBJECTS[0].id;
  });

  const activeEditalSubject = useMemo(
    () =>
      PETROBRAS_ENFASE25_SUBJECTS.find((s) => s.id === selectedEditalId) ??
      PETROBRAS_ENFASE25_SUBJECTS[0],
    [selectedEditalId]
  );

  // Ordered videos for this subject (combining primary + secondary linked microtopics cleanly)
  const orderedVideos = useMemo(() => {
    const mtIds = [
      activeEditalSubject.linkedMicrotopicId,
      ...(activeEditalSubject.secondaryMicrotopicIds ?? []),
    ];
    const items: Array<{
      video: (typeof ALL_MICROTOPICS)[number]['videos'][number];
      microtopicId: string;
      microtopicCode: string;
    }> = [];
    const seenVid = new Set<string>();
    for (const id of mtIds) {
      const mt = ALL_MICROTOPICS.find((m) => m.id === id);
      if (!mt) continue;
      for (const v of mt.videos) {
        if (!seenVid.has(v.id)) {
          seenVid.add(v.id);
          items.push({
            video: v,
            microtopicId: mt.id,
            microtopicCode: mt.code,
          });
        }
      }
    }
    return items;
  }, [activeEditalSubject]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [minutesToday, setMinutesToday] = useState<number>(() =>
    loadVideoMinutesToday()
  );

  const safeIdx = Math.min(activeIdx, Math.max(0, orderedVideos.length - 1));
  const currentItem = orderedVideos[safeIdx];

  const handleSelectEditalSubject = (edId: string) => {
    setSelectedEditalId(edId);
    setActiveIdx(0);
    const subj = PETROBRAS_ENFASE25_SUBJECTS.find((s) => s.id === edId);
    if (subj) {
      onUpdateProfile({
        ...profile,
        selectedMicrotopicId: subj.linkedMicrotopicId,
      });
    }
  };

  const handleToggleWatched = (microtopicId: string, videoId: string, durationLabel: string) => {
    const prev = profile.microtopics[microtopicId];
    if (!prev) return;
    const exists = prev.videosWatchedIds.includes(videoId);
    const nextWatched = exists
      ? prev.videosWatchedIds.filter((id) => id !== videoId)
      : [...prev.videosWatchedIds, videoId];
    const durMin = parseDurationMinutes(durationLabel);
    const nextDailyMin = addVideoMinutesToday(exists ? -durMin : durMin);
    setMinutesToday(nextDailyMin);

    onUpdateProfile({
      ...profile,
      microtopics: {
        ...profile.microtopics,
        [microtopicId]: {
          ...prev,
          videosWatchedIds: nextWatched,
        },
      },
    });
  };

  const dailyPct = Math.min(
    100,
    Math.round((minutesToday / DAILY_VIDEO_LIMIT_MIN) * 100)
  );

  return (
    <div className="space-y-6">
      {/* 1. CLEAN TOP HEADER: TÍTULO GRANDE + LIMITE DIÁRIO DE 1H (CONTEÚDO EXTRA) */}
      <section className="dream-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
              Passo 3 • Conteúdo Extra (Máximo 1h00 por dia)
            </span>
            <h1 className="font-kirby text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Videoaulas — {activeEditalSubject.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Playlist em ordem dos assuntos (estilo plataforma de cursinho/concurso). Use como apoio após ler o resumo e resolver questões.
            </p>
          </div>

          {/* 1 Hour / Day Extra Quota Meter */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] min-w-64 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                <Clock className="w-4 h-4 text-[var(--kirby-pink)]" />
                Tempo de Vídeo Hoje
              </span>
              <span
                className={`font-mono ${
                  minutesToday > DAILY_VIDEO_LIMIT_MIN
                    ? 'text-amber-700'
                    : 'text-[var(--kirby-pink)]'
                }`}
              >
                {minutesToday} / {DAILY_VIDEO_LIMIT_MIN} min
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--kirby-pink)] transition-all"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              {minutesToday >= DAILY_VIDEO_LIMIT_MIN
                ? '✓ 1h de vídeo atingida hoje! Hora de focar em leitura ou questões.'
                : `Restam ${Math.max(0, DAILY_VIDEO_LIMIT_MIN - minutesToday)} min recomendados hoje.`}
            </div>
          </div>
        </div>

        {/* Clean Single Selector for All 20 Petrobras Edital Subjects */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <label
              htmlFor="video-subject-select"
              className="text-xs font-bold text-[var(--text-secondary)] shrink-0"
            >
              Matéria do Edital:
            </label>
            <select
              id="video-subject-select"
              value={activeEditalSubject.id}
              onChange={(e) => handleSelectEditalSubject(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-md truncate cursor-pointer"
            >
              {PETROBRAS_ENFASE25_SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigate('biblioteca', activeEditalSubject.linkedMicrotopicId)
              }
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
              <span>Voltar p/ Resumo (Livro)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate('exercicios', activeEditalSubject.linkedMicrotopicId)
              }
              className="duo-btn-3d px-3.5 py-1.5 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Ir p/ Questões</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. CLASSIC CURSINHO LAYOUT: PLAYER (LEFT) + ORDERED PLAYLIST (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Video Player Column (8 cols) */}
        <section className="lg:col-span-8 dream-card p-5 sm:p-6 space-y-4">
          {currentItem ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-[var(--kirby-pink)]">
                  Aula {String(safeIdx + 1).padStart(2, '0')} de{' '}
                  {String(orderedVideos.length).padStart(2, '0')} •{' '}
                  {currentItem.video.channel}
                </span>
                <span className="font-mono text-[var(--text-secondary)]">
                  {currentItem.video.language} • {currentItem.video.duration}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {currentItem.video.title}
              </h2>

              {currentItem.video.youtubeId ? (
                <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-[var(--border-subtle)]">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${currentItem.video.youtubeId}`}
                    title={currentItem.video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <PlayCircle className="w-12 h-12 text-[var(--kirby-pink)]" />
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    Aula Hospedada em Plataforma Universitária ({currentItem.video.platform})
                  </div>
                  <a
                    href={currentItem.video.url}
                    target="_blank"
                    rel="noreferrer"
                    className="duo-btn-3d px-4 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    Abrir Aula Oficial <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  Por que assistir esta aula:
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentItem.video.whyWatch}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() =>
                    handleToggleWatched(
                      currentItem.microtopicId,
                      currentItem.video.id,
                      currentItem.video.duration
                    )
                  }
                  className={`px-4 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-2 cursor-pointer transition ${
                    profile.microtopics[
                      currentItem.microtopicId
                    ]?.videosWatchedIds.includes(currentItem.video.id)
                      ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--kirby-pink)]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {profile.microtopics[
                    currentItem.microtopicId
                  ]?.videosWatchedIds.includes(currentItem.video.id)
                    ? '✓ Aula Concluída (Computada hoje)'
                    : 'Marcar Aula como Concluída'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                  >
                    « Aula Anterior
                  </button>
                  <button
                    type="button"
                    disabled={safeIdx >= orderedVideos.length - 1}
                    onClick={() =>
                      setActiveIdx((i) =>
                        Math.min(orderedVideos.length - 1, i + 1)
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                  >
                    Próxima Aula »
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
              Nenhuma videoaula cadastrada para este tema.
            </div>
          )}
        </section>

        {/* Right Ordered Cursinho Playlist (4 cols) */}
        <aside className="lg:col-span-4 dream-card overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Ordem das Aulas ({orderedVideos.length})
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">
              Sequência Guiada
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] max-h-[540px] overflow-y-auto">
            {orderedVideos.map((item, idx) => {
              const watched =
                profile.microtopics[
                  item.microtopicId
                ]?.videosWatchedIds.includes(item.video.id) ?? false;
              const isSelected = idx === safeIdx;

              return (
                <button
                  key={item.video.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full p-3.5 text-left flex items-start gap-3 transition cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--kirby-pink-soft)]/70 border-l-4 border-l-[var(--kirby-pink)]'
                      : 'hover:bg-[var(--bg-elevated)]/70'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {watched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                      <span className="font-bold text-[var(--kirby-pink)]">
                        AULA {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>
                        {item.video.language} • {item.video.duration}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[var(--text-primary)] leading-snug">
                      {item.video.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] truncate">
                      {item.video.channel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
            <button
              type="button"
              onClick={() =>
                onNavigate('biblioteca', activeEditalSubject.linkedMicrotopicId)
              }
              className="w-full py-2 px-3 rounded-xl bg-white border border-[var(--border-subtle)] hover:border-[var(--kirby-pink)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
              Ler Resumo Escrito desta Matéria
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
