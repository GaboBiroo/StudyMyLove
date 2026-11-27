import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  PlayCircle,
  Printer,
  Sparkles,
  Tablet,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_MICROTOPICS,
  getMicrotopicsForTrack,
} from '../../data/curriculum';
import {
  getVerifiedSourcesForTopic,
} from '../../data/equationDerivationsAndSources';
import {
  buildFriendlyApostilaForMicrotopic,
  type FriendlyApostilaBook,
} from '../../data/friendlyApostilasGenerator';
import {
  getEnfase25SubjectForMicrotopic,
} from '../../data/petrobrasEnfase25Catalog';
import type { UserStudyProfile } from '../../types/study';
import { MathBlock, MathMarkdown } from '../MathMarkdown';
import { ApplePencilNotebookCanvas } from './IPadStudioView';
import { DuoButton } from '../ui/DuoButton';
import {
  SteppedSegmented,
  type CognitiveStepId,
} from '../ui/SteppedSegmented';
import type { AppViewId } from './DashboardView';

interface LibraryViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  deviceMode?: 'ipad' | 'pc';
  onEarnGems?: (gems: number, reason: string) => void;
}

const HIGHLIGHT_STORAGE_KEY_PREFIX = 'studymylove_highlights_v1_';

export const LibraryView: React.FC<LibraryViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  onEarnGems,
}) => {
  const [activeStep, setActiveStep] = useState<CognitiveStepId>('degrau-1');
  const [splitViewOpen, setSplitViewOpen] = useState(false);
  const [videoDrawerOpen, setVideoDrawerOpen] = useState(false);
  const [topicDropdownOpen, setTopicDropdownOpen] = useState(false);

  // Text highlighter states
  const [activeHighlightColor] = useState<string>(
    'rgba(254, 240, 138, 0.45)'
  );
  const [highlightedKeys, setHighlightedKeys] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(
        `${HIGHLIGHT_STORAGE_KEY_PREFIX}${profile.selectedMicrotopicId}`
      );
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const candidateTopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const selectedMt =
    ALL_MICROTOPICS.find((m) => m.id === profile.selectedMicrotopicId) ??
    candidateTopics[0] ??
    ALL_MICROTOPICS[0];

  const apostilaBook: FriendlyApostilaBook = useMemo(
    () => buildFriendlyApostilaForMicrotopic(selectedMt),
    [selectedMt]
  );

  const editalChapter = useMemo(
    () => getEnfase25SubjectForMicrotopic(selectedMt.id),
    [selectedMt.id]
  );

  const verifiedSources = useMemo(
    () => getVerifiedSourcesForTopic(selectedMt.id),
    [selectedMt.id]
  );

  const toggleHighlight = (key: string) => {
    setHighlightedKeys((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = activeHighlightColor;
      }
      try {
        localStorage.setItem(
          `${HIGHLIGHT_STORAGE_KEY_PREFIX}${selectedMt.id}`,
          JSON.stringify(next)
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCompleteCurrentStep = () => {
    onEarnGems?.(20, `Conclusão do ${activeStep} de ${selectedMt.code}`);
    const stepOrder: CognitiveStepId[] = [
      'degrau-1',
      'degrau-2',
      'degrau-3',
      'degrau-4',
    ];
    const currIdx = stepOrder.indexOf(activeStep);
    if (currIdx < stepOrder.length - 1) {
      setActiveStep(stepOrder[currIdx + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Go to questions
      onNavigate('exercicios', selectedMt.id);
    }
  };

  const currentChapter = useMemo(() => {
    const levelMap: Record<CognitiveStepId, number> = {
      'degrau-1': 1,
      'degrau-2': 2,
      'degrau-3': 3,
      'degrau-4': 4,
    };
    const targetLevel = levelMap[activeStep];
    return (
      apostilaBook.chapters.find((c) => c.stepLevel === targetLevel) ??
      apostilaBook.chapters[0]
    );
  }, [apostilaBook, activeStep]);

  return (
    <div className="w-full min-h-screen bg-white select-none">
      {/* =====================================================================
          TOP MINIMAL BAR (56px) - Sticky Header
          ===================================================================== */}
      <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-xs border-b-2 border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Microtopic Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setTopicDropdownOpen((o) => !o)}
            className="h-9 px-3 bg-[#F7F7F7] hover:bg-[#E5E5E5] border border-[#E5E5E5] rounded-xl flex items-center gap-2 font-[var(--font-display)] font-extrabold text-xs text-[#3C3C3C] cursor-pointer transition"
          >
            <span className="font-mono text-[#777777]">{selectedMt.code}</span>
            <span className="truncate max-w-[140px] sm:max-w-[200px]">
              {selectedMt.title}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#777777]" />
          </button>

          {editalChapter && (
            <span className="hidden lg:inline-flex items-center ml-2 px-2.5 py-1 bg-[#FFF2F5] text-[#FF4B4B] font-[var(--font-display)] font-extrabold text-[11px] rounded-lg border border-[#FFD0D5] truncate max-w-[220px]">
              {editalChapter.title}
            </span>
          )}

          {/* Topic Dropdown */}
          {topicDropdownOpen && (
            <div className="absolute left-0 top-11 z-50 w-72 max-h-80 overflow-y-auto bg-white border-2 border-[#E5E5E5] rounded-2xl p-2 shadow-lg space-y-1">
              {candidateTopics.map((mt) => (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => {
                    onUpdateProfile({
                      ...profile,
                      selectedMicrotopicId: mt.id,
                    });
                    setTopicDropdownOpen(false);
                  }}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                    mt.id === selectedMt.id
                      ? 'bg-[#DDF4FF] text-[#042C60] border border-[#1CB0F6]'
                      : 'text-[#3C3C3C] hover:bg-[#F7F7F7]'
                  }`}
                >
                  <span className="truncate">{mt.code} - {mt.title}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#AFAFAF] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center: SteppedSegmented Control (4 Cognitive Steps, 1 by 1) */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <SteppedSegmented
            activeStep={activeStep}
            onSelectStep={setActiveStep}
          />
        </div>

        {/* Right: Split-View Toggle, Video Drawer & Print A4 */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSplitViewOpen((s) => !s)}
            title="Abrir Lousa Apple Pencil ao lado (Split-View)"
            className={`h-9 px-3 rounded-xl border-2 font-[var(--font-display)] font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer ${
              splitViewOpen
                ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
            }`}
          >
            <Tablet className="w-4 h-4" />
            <span className="hidden sm:inline">Lousa</span>
          </button>

          <button
            type="button"
            onClick={() => setVideoDrawerOpen(true)}
            title="Videoaulas e Deduções"
            className="h-9 px-3 bg-white hover:bg-[#F7F7F7] text-[#777777] hover:text-[#3C3C3C] border-2 border-[#E5E5E5] hover:border-[#AFAFAF] rounded-xl flex items-center gap-1.5 font-[var(--font-display)] font-extrabold text-xs transition cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#FF9600]" />
            <span className="hidden sm:inline">Aulas</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="Imprimir / Salvar Apostila em PDF A4"
            className="h-9 w-9 bg-white hover:bg-[#F7F7F7] text-[#777777] hover:text-[#3C3C3C] border-2 border-[#E5E5E5] hover:border-[#AFAFAF] rounded-xl flex items-center justify-center transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile-only Segmented Bar */}
      <div className="md:hidden px-4 py-2 bg-[#F7F7F7] border-b border-[#E5E5E5] flex justify-center">
        <SteppedSegmented
          activeStep={activeStep}
          onSelectStep={setActiveStep}
        />
      </div>

      {/* =====================================================================
          MAIN READING STAGE (max-width: 68ch on #FFFFFF) or SPLIT-VIEW
          ===================================================================== */}
      <main className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8">
        <div
          className={`grid gap-6 ${
            splitViewOpen
              ? 'grid-cols-1 lg:grid-cols-2 items-start'
              : 'grid-cols-1 justify-center'
          }`}
        >
          {/* Editorial Reading Column (Constrained to 68ch) */}
          <div
            className={`w-full ${
              splitViewOpen ? 'max-w-none' : 'max-w-[68ch] mx-auto'
            } space-y-8`}
          >
            {/* Chapter Header */}
            <div className="space-y-2 border-b-2 border-[#E5E5E5] pb-5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-[var(--font-display)] font-extrabold bg-[#F7F7F7] text-[#777777] border border-[#E5E5E5]">
                  {currentChapter.badge}
                </span>
                <span className="text-xs font-mono font-bold text-[#777777]">
                  ⏱️ ~{currentChapter.readingMinutes} min de leitura
                </span>
              </div>
              <h1 className="font-[var(--font-display)] font-extrabold text-2xl sm:text-3xl text-[#3C3C3C] leading-tight">
                {currentChapter.title}
              </h1>
              <p className="font-[var(--font-sans)] text-sm sm:text-base text-[#777777] leading-relaxed">
                {currentChapter.subtitle}
              </p>
            </div>

            {/* Warm Conversational Intro */}
            <div
              onClick={() => toggleHighlight('intro')}
              style={{
                backgroundColor: highlightedKeys['intro'] || 'transparent',
              }}
              className="font-[var(--font-sans)] text-base sm:text-lg text-[#3C3C3C] leading-relaxed cursor-pointer rounded-xl p-2 transition"
            >
              <MathMarkdown text={currentChapter.warmIntroMarkdown} />
            </div>

            {/* Degrau 1: Intuição do Mundo Real + Dicionário de Fórmulas */}
            {activeStep === 'degrau-1' && (
              <div className="space-y-6">
                {/* Real World Analogy Card */}
                <div className="p-5 sm:p-6 bg-[#F7F7F7] border-l-4 border-[#58CC02] rounded-2xl space-y-3">
                  <div className="flex items-center gap-2 text-xs font-[var(--font-display)] font-extrabold text-[#58A700] uppercase tracking-wide">
                    <Sparkles className="w-4 h-4" />
                    <span>Analogia da Vida Real: {currentChapter.realWorldAnalogy.title}</span>
                  </div>
                  <div className="font-[var(--font-sans)] text-base sm:text-lg text-[#3C3C3C] leading-relaxed">
                    <MathMarkdown text={currentChapter.realWorldAnalogy.analogyText} />
                  </div>
                  <div className="text-sm font-semibold text-[#58A700] pt-1 border-t border-[#E5E5E5]/60">
                    <MathMarkdown text={'🔗 Conexão Petrobras: ' + currentChapter.realWorldAnalogy.petrobrasConnection} />
                  </div>
                </div>

                {/* 3-Column Clean Table: Dicionário das Variáveis */}
                <div className="space-y-3">
                  <h3 className="font-[var(--font-display)] font-extrabold text-lg text-[#3C3C3C]">
                    📖 Dicionário de Fórmulas em Português Claro
                  </h3>
                  <div className="border-2 border-[#E5E5E5] rounded-2xl overflow-hidden bg-white">
                    <table className="w-full text-left text-sm sm:text-base">
                      <thead className="bg-[#F7F7F7] border-b-2 border-[#E5E5E5] text-[#777777] font-[var(--font-display)] font-extrabold uppercase text-xs">
                        <tr>
                          <th className="p-3.5">Símbolo</th>
                          <th className="p-3.5">O que significa na prática</th>
                          <th className="p-3.5">Unidade SI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5] font-[var(--font-sans)] text-[#3C3C3C]">
                        {currentChapter.simpleConcepts.map((concept, idx) => (
                          <tr key={idx} className="hover:bg-[#F7F7F7]/60">
                            <td className="p-3.5 font-bold text-[#1CB0F6]">
                              <MathMarkdown text={concept.term} />
                            </td>
                            <td className="p-3.5 leading-relaxed">
                              <MathMarkdown text={concept.plainMeaning} />
                            </td>
                            <td className="p-3.5 text-[#777777]">
                              <MathMarkdown text={concept.unitHint} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Degrau 2: Base UNIP & Exemplo Resolvido Passo a Passo */}
            {activeStep === 'degrau-2' && currentChapter.workedExample && (
              <div className="space-y-6">
                <div className="p-5 sm:p-7 bg-[#DDF4FF] border-2 border-[#1CB0F6] border-l-4 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1CB0F6]/30 pb-2">
                    <span className="font-[var(--font-display)] font-extrabold text-xs text-[#042C60] uppercase tracking-wider">
                      {currentChapter.workedExample.contextBadge}
                    </span>
                    <span className="text-xs font-bold text-[#1899D6]">
                      Passo a Passo Guiado
                    </span>
                  </div>

                  <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#042C60]">
                    {currentChapter.workedExample.title}
                  </h3>

                  <div className="font-[var(--font-sans)] text-base sm:text-lg text-[#3C3C3C] leading-relaxed">
                    <MathMarkdown text={currentChapter.workedExample.problemStatement} />
                  </div>

                  {/* Given data */}
                  <div className="p-4 bg-white/90 rounded-xl border border-[#1CB0F6]/30 text-sm text-[#3C3C3C] space-y-1.5">
                    <span className="font-bold block text-sm text-[#042C60]">Dados Fornecidos:</span>
                    <ul className="list-disc list-inside space-y-1">
                      {currentChapter.workedExample.givenData.map((d, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <MathMarkdown text={d} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Step-by-step resolution */}
                  <div className="space-y-3 pt-2">
                    {currentChapter.workedExample.steps.map((st) => (
                      <div key={st.stepNumber} className="p-4 bg-white rounded-xl border border-[#E5E5E5] space-y-2">
                        <span className="font-[var(--font-display)] font-extrabold text-xs text-[#1899D6] uppercase tracking-wide block">
                          Passo {st.stepNumber}: {st.title}
                        </span>
                        <div className="font-[var(--font-sans)] text-sm sm:text-base text-[#3C3C3C] leading-relaxed">
                          <MathMarkdown text={st.explanation} />
                        </div>
                        {st.formulaOrMath && (
                          <div className="py-2 px-3 bg-[#F7F7F7] rounded-lg border border-[#E5E5E5]">
                            <MathBlock latex={st.formulaOrMath} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Final Answer */}
                  <div className="p-3.5 bg-[#DBF8C5] border-2 border-[#58CC02] rounded-xl text-sm sm:text-base font-bold text-[#58A700] flex items-center justify-between gap-2">
                    <span>Resultado Final:</span>
                    <div>
                      <MathMarkdown text={currentChapter.workedExample.finalAnswer} />
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm text-[#777777] italic">
                    <MathMarkdown text={'💡 Dica do Momo: ' + currentChapter.workedExample.takeawayTip} />
                  </div>
                </div>
              </div>
            )}

            {/* Degrau 3: Ponte Concursos (Cesgranrio & Pegadinhas) */}
            {activeStep === 'degrau-3' && (
              <div className="space-y-6">
                <div className="p-5 bg-[#F7F7F7] border-l-4 border-[#FF9600] rounded-2xl space-y-3">
                  <h3 className="font-[var(--font-display)] font-extrabold text-base text-[#3C3C3C] flex items-center gap-2">
                    <Zap className="w-5 h-5 text-[#FF9600]" />
                    <span>Como a Cesgranrio & Bancas cobram este assunto</span>
                  </h3>
                  <p className="font-[var(--font-sans)] text-sm sm:text-base text-[#3C3C3C] leading-relaxed">
                    A banca quase nunca cobra o conceito isolado: ela costuma associar a hipótese simplificadora (ex.: escoamento incompressível, gás ideal) e inverter unidades de pressão ou temperatura (ex.: bar vs. kPa, °C vs. K).
                  </p>
                </div>

                {/* Exam shortcut checklist */}
                {currentChapter.examShortcutChecklist && (
                  <div className="space-y-2">
                    <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
                      Checklist Anti-Pegadinha de Prova
                    </span>
                    <div className="space-y-2">
                      {currentChapter.examShortcutChecklist.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 bg-white border-2 border-[#E5E5E5] rounded-xl flex items-start gap-3 text-sm sm:text-base font-[var(--font-sans)] text-[#3C3C3C]"
                        >
                          <CheckCircle2 className="w-5 h-5 text-[#FF9600] shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <MathMarkdown text={item} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Degrau 4: Rigor Avançado (Deduções & Normas) */}
            {activeStep === 'degrau-4' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-[var(--font-display)] font-extrabold text-lg text-[#3C3C3C]">
                    📐 Deduções Matemáticas e Equações Fundamentais
                  </h3>

                  {selectedMt.compendium.map((c, idx) => (
                    <div key={idx} className="space-y-3">
                      {c.keyEquations.map((eq, eqIdx) => (
                        <div
                          key={eqIdx}
                          className="p-4 bg-[#F7F7F7] border-l-4 border-[#1CB0F6] rounded-xl space-y-2"
                        >
                          <div className="text-sm font-bold text-[#042C60]">
                            {eq.label}
                          </div>
                          <div className="overflow-x-auto py-1 text-base sm:text-lg">
                            <MathBlock latex={eq.latex} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* Norms */}
                  {selectedMt.norms.length > 0 && (
                    <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs text-[#777777]">
                      <span className="font-bold text-[#3C3C3C]">Normas Associadas: </span>
                      <span className="font-mono">{selectedMt.norms.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 1-Minute Summary ("Para Guardar no Coração") */}
            <div className="p-5 bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-2xl space-y-3">
              <h4 className="font-[var(--font-display)] font-extrabold text-sm text-[#3C3C3C] uppercase tracking-wider">
                ❤️ Resumo de 1 Minuto para Guardar no Coração
              </h4>
              <ul className="space-y-2 font-[var(--font-sans)] text-sm sm:text-base text-[#3C3C3C]">
                {apostilaBook.oneMinuteSummary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[#58CC02] font-bold text-lg leading-none mt-0.5">•</span>
                    <div className="flex-1 min-w-0">
                      <MathMarkdown text={item} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Advance Button (Single Primary Green CTA) */}
            <div className="pt-4 flex items-center justify-end">
              <DuoButton
                variant="instructive"
                size="lg"
                onClick={handleCompleteCurrentStep}
              >
                <span>Concluir Degrau (+20 💎) e Avançar</span>
                <ArrowRight className="w-5 h-5" />
              </DuoButton>
            </div>
          </div>

          {/* Side-by-Side iPad Split-View Apple Pencil Canvas (50/50) */}
          {splitViewOpen && (
            <div className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-2xl p-4 space-y-3 sticky top-20">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
                <span className="font-[var(--font-display)] font-extrabold text-xs text-[#3C3C3C] uppercase tracking-wider flex items-center gap-1.5">
                  <Tablet className="w-4 h-4 text-[#1CB0F6]" />
                  <span>Caderno de Rascunho Apple Pencil</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSplitViewOpen(false)}
                  className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ApplePencilNotebookCanvas
                microtopic={selectedMt}
                compactMode
              />
            </div>
          )}
        </div>
      </main>

      {/* =====================================================================
          SLIDE-OVER DRAWER: VIDEOAULAS (1H/DIA) & DEDUÇÕES DE LIVRO
          ===================================================================== */}
      {videoDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 space-y-6 shadow-2xl overflow-y-auto select-none">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#777777]">
                  {selectedMt.code} • Conteúdo Extra
                </span>
                <h3 className="font-[var(--font-display)] font-extrabold text-xl text-[#3C3C3C]">
                  Videoaulas & Fontes
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoDrawerOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video playlist */}
            <div className="space-y-3">
              <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
                Aulas Recomendadas (Máx. 1h/dia)
              </span>
              <div className="space-y-2">
                {(selectedMt.videos ?? []).map((v, idx) => (
                  <a
                    key={idx}
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl border-2 border-[#E5E5E5] hover:border-[#1CB0F6] flex items-center justify-between text-left transition block group"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-[#777777]">
                        <span className="uppercase">{v.language}</span>
                        <span>•</span>
                        <span>{v.channel}</span>
                      </div>
                      <div className="font-bold text-xs sm:text-sm text-[#3C3C3C] group-hover:text-[#1CB0F6] truncate mt-0.5">
                        {v.title}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#AFAFAF] group-hover:text-[#1CB0F6] shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Verified Textbooks & Sources */}
            <div className="space-y-3 pt-4 border-t border-[#E5E5E5]">
              <span className="font-[var(--font-display)] font-extrabold text-xs uppercase text-[#777777] tracking-wider block">
                Livros de Referência Verificados
              </span>
              <div className="space-y-2">
                {verifiedSources.map((src, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs space-y-1"
                  >
                    <div className="font-bold text-[#3C3C3C]">{src.bookOrStandardTitle}</div>
                    <div className="text-[#777777]">{src.authors} ({src.editionAndPublisher})</div>
                    <div className="font-mono text-[11px] text-[#1CB0F6]">Capítulos / Seções: {src.chaptersOrClauses}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
