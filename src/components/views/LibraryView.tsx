import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FlaskConical,
  Highlighter,
  PanelRightClose,
  PanelRightOpen,
  PenTool,
  PlayCircle,
  Printer,
  Search,
  Sigma,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  ALL_FLASHCARDS,
  ALL_MICROTOPICS,
  ALL_QUESTIONS,
  getMicrotopicsForTrack,
} from '../../data/curriculum';
import { PLANETS } from '../../data/planetsAndCopyAbilities';
import {
  buildFriendlyApostilaForMicrotopic,
  type CognitiveStepLevel,
} from '../../data/friendlyApostilasGenerator';
import type { MacroArea, UserStudyProfile } from '../../types/study';
import { InteractiveEngineeringDiagram } from '../InteractiveDiagrams';
import { CopyAbilityBadge, KirbyMascot } from '../KirbyArtwork';
import { MathBlock, MathMarkdown } from '../MathMarkdown';
import type { AppViewId } from './DashboardView';
import { ApplePencilNotebookCanvas } from './IPadStudioView';

interface LibraryViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  deviceMode?: 'ipad' | 'pc';
  onEarnGems?: (gems: number, reason: string) => void;
}

type StudyTabId =
  | 'apostila'
  | 'teoria'
  | 'formulario'
  | 'laboratorio'
  | 'videos'
  | 'questoes'
  | 'notas';

const MACRO_LABELS: Record<MacroArea | 'all', string> = {
  all: 'Todas',
  mec: 'Mecânica',
  ele: 'Elétrica',
  multi: 'Controle/Mat.',
  basico: 'PT & Inglês',
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  deviceMode = 'pc',
  onEarnGems,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState<MacroArea | 'all'>('all');
  const [activeTab, setActiveTab] = useState<StudyTabId>('apostila');
  const [apostilaStep, setApostilaStep] = useState<CognitiveStepLevel>(1);
  const [highlightTheme, setHighlightTheme] = useState<
    'none' | 'pink' | 'yellow' | 'blue'
  >('none');
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [questionsPage, setQuestionsPage] = useState(0);
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [showSideNotes, setShowSideNotes] = useState(false);
  const [showApplePencilSplit, setShowApplePencilSplit] = useState(false);

  const candidateTopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_MICROTOPICS.filter((m) => {
      if (areaFilter !== 'all' && m.macroArea !== areaFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.norms.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [areaFilter, searchQuery]);

  const selectedMt =
    ALL_MICROTOPICS.find((m) => m.id === profile.selectedMicrotopicId) ??
    candidateTopics[0] ??
    ALL_MICROTOPICS[0];

  const currentTopicIdx = ALL_MICROTOPICS.findIndex(
    (m) => m.id === selectedMt.id
  );
  const prevTopic =
    currentTopicIdx > 0 ? ALL_MICROTOPICS[currentTopicIdx - 1] : null;
  const nextTopic =
    currentTopicIdx >= 0 && currentTopicIdx < ALL_MICROTOPICS.length - 1
      ? ALL_MICROTOPICS[currentTopicIdx + 1]
      : null;

  const mtProgress = profile.microtopics[selectedMt.id];

  const topicEquations = useMemo(() => {
    return selectedMt.compendium.flatMap((sec) =>
      sec.keyEquations.map((eq) => ({
        ...eq,
        sectionTitle: sec.title,
      }))
    );
  }, [selectedMt]);

  const topicQuestions = useMemo(
    () => ALL_QUESTIONS.filter((q) => q.microtopicId === selectedMt.id),
    [selectedMt.id]
  );

  const topicFlashcards = useMemo(
    () => ALL_FLASHCARDS.filter((f) => f.microtopicId === selectedMt.id),
    [selectedMt.id]
  );

  const friendlyApostila = useMemo(
    () => buildFriendlyApostilaForMicrotopic(selectedMt),
    [selectedMt]
  );
  const currentApostilaChapter =
    friendlyApostila.chapters.find((c) => c.stepLevel === apostilaStep) ??
    friendlyApostila.chapters[0];

  const handleSelectTopic = (mtId: string) => {
    setActiveVideoIdx(0);
    setQuestionsPage(0);
    setApostilaStep(1);
    setShowTopicPicker(false);
    onUpdateProfile({
      ...profile,
      selectedMicrotopicId: mtId,
    });
  };

  const handleToggleReadingCompleted = () => {
    const prev = profile.microtopics[selectedMt.id];
    if (!prev) return;
    const nextDone = !prev.readingCompleted;
    const nextPKnown =
      nextDone && prev.pKnown < 0.9
        ? Number(Math.min(0.95, prev.pKnown + (1 - prev.pKnown) * 0.08).toFixed(4))
        : prev.pKnown;

    onUpdateProfile({
      ...profile,
      totalMinutesStudied: nextDone
        ? profile.totalMinutesStudied + Math.round(selectedMt.estimatedStudyMinutes * 0.5)
        : profile.totalMinutesStudied,
      microtopics: {
        ...profile.microtopics,
        [selectedMt.id]: {
          ...prev,
          readingCompleted: nextDone,
          pKnown: nextPKnown,
        },
      },
    });
  };

  const handleToggleVideoWatched = (videoId: string) => {
    const prev = profile.microtopics[selectedMt.id];
    if (!prev) return;
    const exists = prev.videosWatchedIds.includes(videoId);
    const nextWatched = exists
      ? prev.videosWatchedIds.filter((v) => v !== videoId)
      : [...prev.videosWatchedIds, videoId];
    onUpdateProfile({
      ...profile,
      microtopics: {
        ...profile.microtopics,
        [selectedMt.id]: {
          ...prev,
          videosWatchedIds: nextWatched,
        },
      },
    });
  };

  const handleNotesChange = (notes: string) => {
    const prev = profile.microtopics[selectedMt.id];
    if (!prev) return;
    onUpdateProfile({
      ...profile,
      microtopics: {
        ...profile.microtopics,
        [selectedMt.id]: {
          ...prev,
          notes,
        },
      },
    });
  };

  const activeVideo =
    selectedMt.videos[activeVideoIdx] ?? selectedMt.videos[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Clean Top Course & Unit Selector Bar */}
      <div className="dream-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <select
            aria-label="Selecionar Curso"
            value={selectedMt.planetId}
            onChange={(e) => {
              const firstOfCourse = ALL_MICROTOPICS.find(
                (m) => m.planetId === e.target.value
              );
              if (firstOfCourse) {
                handleSelectTopic(firstOfCourse.id);
              }
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--kirby-pink-soft)]/60 border border-[var(--border-strong)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
          >
            {PLANETS.map((p, idx) => (
              <option key={p.id} value={p.id}>
                Curso {idx + 1}: {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Selecionar Unidade do Curso"
            value={selectedMt.id}
            onChange={(e) => handleSelectTopic(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-xs sm:max-w-md truncate focus:outline-none focus:border-[var(--kirby-pink)] cursor-pointer"
          >
            {ALL_MICROTOPICS.filter(
              (m) => m.planetId === selectedMt.planetId
            ).map((m, uIdx) => (
              <option key={m.id} value={m.id}>
                Unidade {uIdx + 1} ({m.code}) — {m.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowTopicPicker((o) => !o)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
            <span>Buscar</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setShowApplePencilSplit((s) => !s);
              if (!showApplePencilSplit) setShowSideNotes(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
              showApplePencilSplit || deviceMode === 'ipad'
                ? 'bg-violet-100 text-violet-900 border-violet-300'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-violet-700" />
            <span>
              {showApplePencilSplit
                ? 'Fechar Lousa iPad'
                : '✏️ Lousa Apple Pencil ao Lado'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
            <span>Salvar PDF</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowSideNotes((s) => !s);
              if (!showSideNotes) setShowApplePencilSplit(false);
            }}
            className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              showSideNotes
                ? 'bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] border-[var(--border-strong)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {showSideNotes ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5" />
            )}
            <span>Notas ao Lado</span>
          </button>

          {prevTopic && (
            <button
              type="button"
              onClick={() => handleSelectTopic(prevTopic.id)}
              title={`Anterior: ${prevTopic.code} — ${prevTopic.title}`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {prevTopic.code}
            </button>
          )}
          {nextTopic && (
            <button
              type="button"
              onClick={() => handleSelectTopic(nextTopic.id)}
              title={`Próxima: ${nextTopic.code} — ${nextTopic.title}`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] inline-flex items-center gap-1 cursor-pointer"
            >
              {nextTopic.code}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Subject Picker Drawer */}
      {showTopicPicker && (
        <section className="dream-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por código, tema ou norma técnica (API 610, NR-13, NBR 5410)..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--kirby-pink)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MACRO_LABELS) as Array<MacroArea | 'all'>).map(
                (area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setAreaFilter(area)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      areaFilter === area
                        ? 'bg-[var(--kirby-pink)] text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {MACRO_LABELS[area]}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {filteredTopics.map((mt) => {
              const p = profile.microtopics[mt.id];
              const isActive = mt.id === selectedMt.id;
              return (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => handleSelectTopic(mt.id)}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                    isActive
                      ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)]'
                      : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-[var(--kirby-pink)]">
                      {mt.code}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                      {Math.round((p?.pKnown ?? 0) * 100)}%
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate mt-0.5">
                    {mt.title}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Content Layout: Full Centered Sheet (or Split when Side Notes / Apple Pencil active) */}
      <div
        className={`grid grid-cols-1 ${
          showSideNotes || showApplePencilSplit ? 'lg:grid-cols-12' : ''
        } gap-6 items-start`}
      >
        <div
          className={`${
            showSideNotes
              ? 'lg:col-span-8'
              : showApplePencilSplit
                ? 'lg:col-span-6'
                : ''
          } space-y-6`}
        >
          {/* Clean Subject Document Header */}
          <section className="dream-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[var(--kirby-pink)] text-white">
                  {selectedMt.code}
                </span>
                <CopyAbilityBadge ability={selectedMt.copyAbility} showLabel />
                <span className="text-xs text-[var(--text-secondary)] font-mono">
                  • Incidência: {selectedMt.incidence}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleToggleReadingCompleted();
                  if (!mtProgress?.readingCompleted && onEarnGems) {
                    onEarnGems(
                      25,
                      `📚 Apostila ${selectedMt.code} concluída (+25 💎)`
                    );
                  }
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                  mtProgress?.readingCompleted
                    ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                    : 'bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {mtProgress?.readingCompleted
                  ? 'Leitura Concluída'
                  : 'Marcar Apostila Lida (+25 💎)'}
              </button>
            </div>

            <div className="flex items-start gap-4">
              <div className="shrink-0 w-16 h-16 rounded-2xl bg-[var(--kirby-pink-soft)] border border-[var(--border-strong)] flex items-center justify-center p-1.5">
                <KirbyMascot ability={selectedMt.copyAbility} size={52} />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
                  {selectedMt.title}
                </h1>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                  {selectedMt.englishSubtitle} • {selectedMt.unipOrigin} → {selectedMt.petrobrasAllocation}
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                  {selectedMt.summary}
                </p>
              </div>
            </div>

            {selectedMt.norms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">
                  Normas Técnicas:
                </span>
                {selectedMt.norms.map((norm) => (
                  <span
                    key={norm}
                    className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                  >
                    {norm}
                  </span>
                ))}
              </div>
            )}

            {/* Clean Sub-Navigation Tabs */}
            <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setActiveTab('apostila')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'apostila'
                    ? 'bg-[var(--kirby-pink)] text-white shadow-2xs'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                📚 Apostila PDF (Do Zero ao Avançado)
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('teoria')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'teoria'
                    ? 'bg-[var(--kirby-pink)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Compêndio Completo ({selectedMt.compendium.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('formulario')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'formulario'
                    ? 'bg-[var(--kirby-pink)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sigma className="w-3.5 h-3.5" />
                Formulário ({topicEquations.length})
              </button>

              {selectedMt.interactiveDiagram !== 'none' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('laboratorio')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    activeTab === 'laboratorio'
                      ? 'bg-[var(--kirby-pink)] text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  Simulador
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('videos')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'videos'
                    ? 'bg-[var(--kirby-pink)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Videoaulas ({selectedMt.videos.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('questoes')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'questoes'
                    ? 'bg-[var(--kirby-pink)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Questões & Cartões ({topicQuestions.length + topicFlashcards.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notas')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'notas'
                    ? 'bg-[var(--kirby-pink)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Minhas Anotações
              </button>
            </div>
          </section>

          {/* TAB 0: APOSTILA PDF PASSO A PASSO (DO BÁSICO AO AVANÇADO) */}
          {activeTab === 'apostila' && (
            <div className="space-y-6">
              {/* Progressive 4-Step Cognitive Ladder Selector */}
              <section className="dream-card p-5 space-y-4 bg-gradient-to-r from-pink-50/70 via-amber-50/40 to-sky-50/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                      📚 {friendlyApostila.bookTitle} • Leitura Amigável em 4 Degraus
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Comece pelo <strong>Degrau 1 (Do Zero)</strong> e pelo <strong>Degrau 2 (Passo a Passo UNIP)</strong> antes de avançar para o nível de prova!
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Highlighter className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
                    <span className="text-[11px] font-bold text-[var(--text-secondary)]">
                      Marca-Texto:
                    </span>
                    {(
                      [
                        { id: 'none', label: 'Padrão' },
                        { id: 'yellow', label: '💛' },
                        { id: 'pink', label: '🩷' },
                        { id: 'blue', label: '💙' },
                      ] as const
                    ).map((hl) => (
                      <button
                        key={hl.id}
                        type="button"
                        onClick={() => setHighlightTheme(hl.id)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold border cursor-pointer ${
                          highlightTheme === hl.id
                            ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                            : 'bg-white border-[var(--border-subtle)]'
                        }`}
                      >
                        {hl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4 Step Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {friendlyApostila.chapters.map((ch) => {
                    const active = apostilaStep === ch.stepLevel;
                    return (
                      <button
                        key={ch.stepLevel}
                        type="button"
                        onClick={() => setApostilaStep(ch.stepLevel)}
                        className={`duo-btn-3d p-3.5 rounded-2xl text-left border-2 transition cursor-pointer ${
                          active
                            ? 'bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white'
                            : 'bg-white border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--kirby-pink)]'
                        }`}
                      >
                        <div className="text-[11px] font-bold opacity-95">
                          {ch.badge}
                        </div>
                        <div className="text-xs font-bold mt-1 leading-snug">
                          {ch.title}
                        </div>
                        <div className="text-[10px] opacity-80 mt-1 font-mono">
                          ⏱️ ~{ch.readingMinutes} min de leitura
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Editorial PDF Sheet */}
              <article
                className={`apostila-paper-sheet p-6 sm:p-8 space-y-6 ${
                  highlightTheme === 'yellow'
                    ? 'bg-amber-50/40'
                    : highlightTheme === 'pink'
                      ? 'bg-pink-50/40'
                      : highlightTheme === 'blue'
                        ? 'bg-sky-50/40'
                        : ''
                }`}
              >
                {/* Chapter Header */}
                <div className="border-b-2 border-[var(--border-subtle)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] text-xs font-bold">
                      {currentApostilaChapter.badge}
                    </span>
                    <h2 className="font-kirby text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1.5">
                      {currentApostilaChapter.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                      {currentApostilaChapter.subtitle}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs text-[var(--text-muted)] shrink-0">
                    Página {apostilaStep} de 4 • {selectedMt.code}
                  </div>
                </div>

                {/* Warm Conversational Explanation */}
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    1. Explicação Amigável & Conceito Central
                  </div>
                  <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <MathMarkdown
                      text={currentApostilaChapter.warmIntroMarkdown}
                      className="text-sm sm:text-[15px] leading-relaxed"
                    />
                  </div>
                </div>

                {/* Real-World Analogy Box */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-pink-50/60 border-2 border-amber-300 space-y-2.5">
                  <div className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <span>💡 {currentApostilaChapter.realWorldAnalogy.title}</span>
                  </div>
                  <MathMarkdown
                    text={currentApostilaChapter.realWorldAnalogy.analogyText}
                    className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed"
                  />
                  <div className="pt-2 border-t border-amber-200/80 text-xs text-amber-950 font-medium">
                    <MathMarkdown
                      text={`🏭 **Conexão Prática:** ${currentApostilaChapter.realWorldAnalogy.petrobrasConnection}`}
                    />
                  </div>
                </div>

                {/* Simple Concepts Vocabulary Grid */}
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    2. Dicionário em Português Claro (O Que Cada Coisa Significa)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentApostilaChapter.simpleConcepts.map((item, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-2xl bg-white border border-[var(--border-subtle)] space-y-1.5 shadow-2xs"
                      >
                        <div className="font-kirby font-bold text-sm text-[var(--kirby-pink)]">
                          {item.term}
                        </div>
                        <div className="text-xs text-[var(--text-primary)] leading-relaxed">
                          <MathMarkdown text={item.plainMeaning} />
                        </div>
                        <div className="pt-1 text-[11px] font-mono text-[var(--text-secondary)]">
                          <MathMarkdown text={`📐 ${item.unitHint}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step-by-Step Worked Example (When in Step 2 or Step 1) */}
                {(currentApostilaChapter.workedExample ??
                  friendlyApostila.chapters[1]?.workedExample) && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/60 border-2 border-emerald-300 space-y-4">
                    {(() => {
                      const ex =
                        currentApostilaChapter.workedExample ??
                        friendlyApostila.chapters[1].workedExample!;
                      return (
                        <>
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 text-xs font-bold">
                              ✍️ {ex.contextBadge}
                            </span>
                            <span className="text-xs font-mono text-emerald-800 font-semibold">
                              Exemplo Resolvido Linha por Linha
                            </span>
                          </div>
                          <h3 className="font-kirby text-base sm:text-lg font-bold text-emerald-950">
                            {ex.title}
                          </h3>
                          <div className="p-3.5 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm">
                            <MathMarkdown text={ex.problemStatement} />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {ex.givenData.map((d, idx) => (
                              <div
                                key={idx}
                                className="px-3 py-2 rounded-lg bg-white/90 border border-emerald-200"
                              >
                                <MathMarkdown text={`• ${d}`} />
                              </div>
                            ))}
                          </div>

                          <div className="space-y-3">
                            {ex.steps.map((st) => (
                              <div
                                key={st.stepNumber}
                                className="p-4 rounded-xl bg-white border border-emerald-300 space-y-1.5"
                              >
                                <div className="text-xs font-bold text-emerald-900">
                                  Passo {st.stepNumber}: {st.title}
                                </div>
                                <div className="text-xs text-[var(--text-secondary)]">
                                  <MathMarkdown text={st.explanation} />
                                </div>
                                {st.formulaOrMath && (
                                  <MathBlock latex={st.formulaOrMath} display />
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="p-3.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold">
                            ✅ Resultado Final: {ex.finalAnswer}
                          </div>
                          <div className="text-xs text-emerald-950 italic">
                            <MathMarkdown text={`💡 **Pulo do Gato:** ${ex.takeawayTip}`} />
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* 1-Minute Golden Summary before Questions */}
                <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border-2 border-[var(--kirby-pink)] space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    ⭐ Resumo de 1 Minuto (Leve Isto Para as Questões!)
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)]">
                    {friendlyApostila.oneMinuteSummary.map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[var(--kirby-pink)] font-bold">•</span>
                        <div className="flex-1">
                          <MathMarkdown text={line} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Apostila Navigation & Direct Action to Basic Questions */}
                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {apostilaStep > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setApostilaStep(
                            (s) => Math.max(1, s - 1) as CognitiveStepLevel
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
                      >
                        ← Degrau Anterior
                      </button>
                    )}
                    {apostilaStep < 4 && (
                      <button
                        type="button"
                        onClick={() => {
                          setApostilaStep(
                            (s) => Math.min(4, s + 1) as CognitiveStepLevel
                          );
                          if (onEarnGems) {
                            onEarnGems(
                              15,
                              `📖 Avançou para o Degrau ${apostilaStep + 1} da Apostila ${selectedMt.code} (+15 💎)`
                            );
                          }
                        }}
                        className="duo-btn-3d px-4 py-2 rounded-xl bg-amber-500 border-amber-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Próximo Degrau da Apostila ({apostilaStep + 1}/4) →
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onEarnGems) {
                        onEarnGems(
                          25,
                          `🌱 Partiu treinar questões básicas de ${selectedMt.code} (+25 💎)`
                        );
                      }
                      onNavigate('exercicios', selectedMt.id);
                    }}
                    className="duo-btn-3d px-5 py-2.5 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>
                      Já entendi a base! Treinar Questões Fáceis de {selectedMt.code} (+25 💎)
                    </span>
                  </button>
                </div>
              </article>
            </div>
          )}

          {/* TAB 1: TEORIA COMPLETA */}
          {activeTab === 'teoria' && (
            <div className="space-y-6">
              {/* Compact Horizontal Section Index */}
              {selectedMt.compendium.length > 1 && (
                <div className="dream-card p-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text-muted)] mr-1">
                    Seções:
                  </span>
                  {selectedMt.compendium.map((sec, idx) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() =>
                        document
                          .getElementById(`sec-${sec.id}`)
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] transition cursor-pointer"
                    >
                      <span className="font-mono font-bold text-[var(--kirby-pink)] mr-1">
                        {idx + 1}.
                      </span>
                      {sec.title}
                    </button>
                  ))}
                </div>
              )}

              {selectedMt.compendium.map((sec, idx) => (
                <article
                  key={sec.id}
                  id={`sec-${sec.id}`}
                  className="dream-card p-6 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] font-mono font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">
                        {sec.title}
                      </h2>
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {sec.levelTag}
                    </span>
                  </div>

                  <MathMarkdown
                    text={sec.contentMarkdown}
                    className="text-sm sm:text-[15px] leading-relaxed"
                  />

                  {sec.keyEquations.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                        Equações & Relações Fundamentais
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                        {sec.keyEquations.map((eq, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-x-auto"
                          >
                            <div className="text-xs font-bold text-[var(--text-primary)] mb-1">
                              {eq.label}
                            </div>
                            <MathBlock latex={eq.latex} display />
                            {eq.note && (
                              <div className="text-xs text-[var(--text-secondary)] mt-1">
                                {eq.note}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {sec.examPitfalls.length > 0 && (
                    <div className="p-4 rounded-xl bg-[var(--bg-accent-soft)] border border-[var(--border-strong)] space-y-1.5">
                      <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-[var(--maxim-red)]" />
                        Pontos Críticos & Pegadinhas de Banca (Cesgranrio / Cebraspe / FGV)
                      </div>
                      <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-primary)]">
                        {sec.examPitfalls.map((pit, i) => (
                          <li key={i}>{pit}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}

              {selectedMt.interactiveDiagram !== 'none' && (
                <section className="dream-card p-6 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                    Simulador Físico / Engenharia Interativo
                  </div>
                  <InteractiveEngineeringDiagram
                    diagramId={selectedMt.interactiveDiagram}
                  />
                </section>
              )}
            </div>
          )}

          {/* TAB 2: FORMULÁRIO RÁPIDO */}
          {activeTab === 'formulario' && (
            <section className="dream-card p-6 space-y-4">
              <div className="border-b border-[var(--border-subtle)] pb-3.5">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Formulário Direto — {selectedMt.code}: {selectedMt.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Todas as equações e condições de contorno desta matéria reunidas para revisão rápida.
                </p>
              </div>

              <div className="space-y-3.5">
                {topicEquations.map((eq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        {idx + 1}. {eq.label}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {eq.sectionTitle}
                      </span>
                    </div>
                    <MathBlock latex={eq.latex} display />
                    {eq.note && (
                      <div className="text-xs text-[var(--text-secondary)]">
                        <strong>Aplicação / Restrição:</strong> {eq.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: SIMULADOR INTERATIVO */}
          {activeTab === 'laboratorio' &&
            selectedMt.interactiveDiagram !== 'none' && (
              <section className="dream-card p-6 space-y-3">
                <InteractiveEngineeringDiagram
                  diagramId={selectedMt.interactiveDiagram}
                />
              </section>
            )}

          {/* TAB 4: VIDEOAULAS & LIVROS */}
          {activeTab === 'videos' && (
            <div className="space-y-6">
              <section className="dream-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    Videoaulas Verificadas ({selectedMt.videos.length})
                  </h2>
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    Assistidas: {mtProgress?.videosWatchedIds.length ?? 0}/
                    {selectedMt.videos.length}
                  </span>
                </div>

                {activeVideo && activeVideo.youtubeId ? (
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-black">
                    <iframe
                      key={activeVideo.youtubeId}
                      src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                      title={activeVideo.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : null}

                {activeVideo && (
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-[var(--kirby-pink)]">
                          {activeVideo.channel}
                        </span>
                        <span className="font-mono text-[var(--text-muted)]">
                          {activeVideo.language} • {activeVideo.duration}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {activeVideo.title}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        {activeVideo.whyWatch}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleVideoWatched(activeVideo.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          mtProgress?.videosWatchedIds.includes(activeVideo.id)
                            ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {mtProgress?.videosWatchedIds.includes(activeVideo.id)
                          ? '✓ Assistida'
                          : 'Marcar Assistida'}
                      </button>
                      <a
                        href={activeVideo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1"
                      >
                        Fonte <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedMt.videos.map((vid, idx) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => setActiveVideoIdx(idx)}
                      className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        idx === activeVideoIdx
                          ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)]'
                          : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                        {vid.channel} • {vid.language} ({vid.duration})
                      </div>
                      <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                        {vid.title}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="dream-card p-6 space-y-3">
                <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-[var(--kirby-pink)]" />
                  Capítulos de Livros-Texto Recomendados
                </h2>
                <div className="space-y-2.5">
                  {selectedMt.books.map((bk, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs space-y-1"
                    >
                      <div className="font-bold text-[var(--text-primary)]">
                        {bk.citation}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--kirby-pink)]">
                        Capítulos: {bk.chapters}
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {bk.focusNote}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: QUESTÕES & CARTÕES DO TEMA */}
          {activeTab === 'questoes' && (
            <div className="space-y-6">
              <section className="dream-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Questões desta Matéria ({topicQuestions.length})
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Visualize os enunciados e resoluções ou abra no resolvedor interativo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('exercicios', selectedMt.id)}
                    className="dream-btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Resolver no Banco de Questões
                  </button>
                </div>

                <div className="space-y-3.5">
                  {topicQuestions
                    .slice(questionsPage * 15, (questionsPage + 1) * 15)
                    .map((q, localIdx) => {
                      const idx = questionsPage * 15 + localIdx;
                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="font-bold text-[var(--kirby-pink)]">
                              Questão {idx + 1} de {topicQuestions.length} • {q.board} ({q.examContext})
                            </span>
                          </div>
                          <MathMarkdown
                            text={q.statementMarkdown}
                            className="text-xs sm:text-sm"
                          />
                          <details className="pt-2 border-t border-[var(--border-subtle)] text-xs">
                            <summary className="font-semibold text-[var(--kirby-pink)] cursor-pointer">
                              Ver Gabarito & Resolução Passo a Passo
                            </summary>
                            <div className="mt-2 space-y-2 pl-3 border-l-2 border-[var(--kirby-pink)]">
                              {q.solutionStepsMarkdown.map((step, sIdx) => (
                                <div key={sIdx}>
                                  <MathMarkdown text={step} />
                                </div>
                              ))}
                              <div className="font-semibold text-[var(--text-primary)]">
                                <MathMarkdown text={q.finalDiagnosis} />
                              </div>
                            </div>
                          </details>
                        </div>
                      );
                    })}
                </div>

                {topicQuestions.length > 15 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
                    <span className="font-mono text-[var(--text-secondary)]">
                      Página {questionsPage + 1} de {Math.ceil(topicQuestions.length / 15)} ({topicQuestions.length} questões nesta matéria)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={questionsPage === 0}
                        onClick={() => setQuestionsPage((p) => Math.max(0, p - 1))}
                        className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-semibold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        « Anteriores 15
                      </button>
                      <button
                        type="button"
                        disabled={(questionsPage + 1) * 15 >= topicQuestions.length}
                        onClick={() =>
                          setQuestionsPage((p) =>
                            Math.min(
                              Math.ceil(topicQuestions.length / 15) - 1,
                              p + 1
                            )
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-semibold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        Próximas 15 »
                      </button>
                    </div>
                  </div>
                )}
              </section>

              <section className="dream-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    Flashcards de Dedução Ativa ({topicFlashcards.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('auto-revisao', selectedMt.id)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Brain className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
                    Praticar no FSRS
                  </button>
                </div>

                <div className="space-y-3">
                  {topicFlashcards.map((fc) => (
                    <div
                      key={fc.id}
                      className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2"
                    >
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        <MathMarkdown text={fc.promptMarkdown} />
                      </div>
                      <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                        <MathMarkdown text={fc.answerMarkdown} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 6: MINHAS ANOTAÇÕES (Dedicated Full Sheet) */}
          {activeTab === 'notas' && (
            <section className="dream-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[var(--kirby-pink)]" />
                    Caderno de Anotações — {selectedMt.code}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Suas anotações ficam salvas automaticamente no navegador para esta matéria.
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-600 font-semibold">
                  ✓ Salvo automático
                </span>
              </div>
              <textarea
                value={mtProgress?.notes ?? ''}
                onChange={(e) => handleNotesChange(e.target.value)}
                rows={16}
                placeholder={`Escreva aqui seu resumo pessoal de ${selectedMt.code}, deduções de fórmulas, unidades críticas ou lembretes de normas...`}
                className="w-full p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] focus:bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] leading-relaxed focus:outline-none focus:border-[var(--kirby-pink)]"
              />
            </section>
          )}
        </div>

        {/* Optional Side-by-Side Notes Column (only when toggled on) */}
        {showSideNotes && (
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <section className="dream-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
                  Notas ({selectedMt.code})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowSideNotes(false)}
                  className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Fechar
                </button>
              </div>
              <textarea
                value={mtProgress?.notes ?? ''}
                onChange={(e) => handleNotesChange(e.target.value)}
                rows={16}
                placeholder={`Anote aqui seu resumo de ${selectedMt.code} enquanto lê...`}
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] focus:bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] leading-relaxed focus:outline-none focus:border-[var(--kirby-pink)]"
              />
            </section>
          </aside>
        )}

        {/* Side-by-Side iPad Apple Pencil Canvas & Ollama Tutor (Split-View) */}
        {showApplePencilSplit && (
          <aside className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
            <section className="dream-card p-4 space-y-3 border-2 border-violet-300">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-violet-900 flex items-center gap-1.5">
                  <PenTool className="w-3.5 h-3.5 text-violet-700" />
                  <span>
                    📱✏️ Split-View iPad: Caderno Apple Pencil & IA ({selectedMt.code})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowApplePencilSplit(false)}
                  className="text-xs font-bold text-violet-700 cursor-pointer"
                >
                  Fechar Split-View
                </button>
              </div>
              <ApplePencilNotebookCanvas
                microtopic={selectedMt}
                profile={profile}
                onUpdateProfile={onUpdateProfile}
                onEarnGems={onEarnGems}
                compactMode
              />
            </section>
          </aside>
        )}
      </div>
    </div>
  );
};
