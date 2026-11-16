import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  PlayCircle,
  Printer,
  Sigma,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  ALL_MICROTOPICS,
  getMicrotopicsForTrack,
} from '../../data/curriculum';
import {
  getEquationDerivation,
  getVerifiedSourcesForTopic,
} from '../../data/equationDerivationsAndSources';
import {
  getEnfase25SubjectForMicrotopic,
  PETROBRAS_ENFASE25_SUBJECTS,
} from '../../data/petrobrasEnfase25Catalog';
import type { UserStudyProfile } from '../../types/study';
import { InteractiveEngineeringDiagram } from '../InteractiveDiagrams';
import { MathBlock, MathMarkdown } from '../MathMarkdown';
import type { AppViewId } from './DashboardView';

interface LibraryViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  deviceMode?: 'ipad' | 'pc';
  onEarnGems?: (gems: number, reason: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  onEarnGems,
}) => {
  const [expandedDerivationKeys, setExpandedDerivationKeys] = useState<
    Record<string, boolean>
  >({});
  const [showSimulator, setShowSimulator] = useState(false);

  const candidateTopics = useMemo(
    () => getMicrotopicsForTrack(profile.activeTrack),
    [profile.activeTrack]
  );

  const selectedMt =
    ALL_MICROTOPICS.find((m) => m.id === profile.selectedMicrotopicId) ??
    candidateTopics[0] ??
    ALL_MICROTOPICS[0];

  const editalChapter = useMemo(
    () => getEnfase25SubjectForMicrotopic(selectedMt.id),
    [selectedMt.id]
  );

  const mtProgress = profile.microtopics[selectedMt.id];
  const verifiedSources = useMemo(
    () => getVerifiedSourcesForTopic(selectedMt.id),
    [selectedMt.id]
  );

  // Merge equations from the Petrobras Edital chapter and the deeper microtopic compendium
  const consolidatedEquations = useMemo(() => {
    const seenLatex = new Set<string>();
    const list: Array<{
      key: string;
      label: string;
      latex: string;
      note?: string;
      originPrinciple: string;
      steps: Array<{ stepTitle: string; explanation: string; latex: string }>;
      siUnitsNote: string;
      sourceFooter: string;
    }> = [];

    if (editalChapter) {
      editalChapter.coreEquations.forEach((eq, idx) => {
        seenLatex.add(eq.latex.trim());
        list.push({
          key: `edital-${editalChapter.id}-${idx}`,
          label: eq.label,
          latex: eq.latex,
          originPrinciple: eq.originPrinciple,
          steps: eq.derivationSteps,
          siUnitsNote: eq.siUnitsNote,
          sourceFooter: eq.sourceFooter,
        });
      });
    }

    selectedMt.compendium.forEach((sec) => {
      sec.keyEquations.forEach((eq, idx) => {
        if (seenLatex.has(eq.latex.trim())) return;
        seenLatex.add(eq.latex.trim());
        const deriv = getEquationDerivation(
          selectedMt.id,
          eq.label,
          eq.latex,
          eq.note
        );
        list.push({
          key: `mt-${sec.id}-${idx}`,
          label: eq.label,
          latex: eq.latex,
          note: eq.note,
          originPrinciple: deriv.originPrinciple,
          steps: deriv.steps,
          siUnitsNote: deriv.siUnitsNote,
          sourceFooter: deriv.verifiedSourceFooter,
        });
      });
    });

    return list;
  }, [editalChapter, selectedMt]);

  const toggleDerivation = (key: string) => {
    setExpandedDerivationKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectEditalSubject = (editalId: string) => {
    const subj = PETROBRAS_ENFASE25_SUBJECTS.find((s) => s.id === editalId);
    if (!subj) return;
    setExpandedDerivationKeys({});
    setShowSimulator(false);
    onUpdateProfile({
      ...profile,
      selectedMicrotopicId: subj.linkedMicrotopicId,
    });
  };

  const handleSelectMicrotopic = (mtId: string) => {
    setExpandedDerivationKeys({});
    setShowSimulator(false);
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 1. CLEAN SINGLE SUBJECT PICKER BAR */}
      <div className="dream-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
          <select
            aria-label="Selecionar Matéria do Edital Petrobras Ênfase 25"
            value={editalChapter?.id ?? PETROBRAS_ENFASE25_SUBJECTS[0].id}
            onChange={(e) => handleSelectEditalSubject(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--kirby-pink-soft)]/70 border border-[var(--border-strong)] text-[var(--text-primary)] max-w-full sm:max-w-xs truncate cursor-pointer"
          >
            {PETROBRAS_ENFASE25_SUBJECTS.map((subj) => (
              <option key={subj.id} value={subj.id}>
                {subj.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Selecionar Capítulo Técnico Específico"
            value={selectedMt.id}
            onChange={(e) => handleSelectMicrotopic(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] max-w-full sm:max-w-xs truncate cursor-pointer"
          >
            {ALL_MICROTOPICS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('exercicios', selectedMt.id)}
            className="duo-btn-3d px-3.5 py-2 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Ir p/ Questões</span>
          </button>
        </div>
      </div>

      {/* 2. THE BOOK PAGE (SINGLE COHESIVE READING COLUMN, NO CLUTTER) */}
      <article className="dream-card p-6 sm:p-10 space-y-8 leading-relaxed">
        {/* Large Chapter Title & Official Edital Scope */}
        <header className="space-y-4 pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
              Passo 1 • Matéria Escrita (Página de Livro) • {selectedMt.code}
            </span>

            <button
              type="button"
              onClick={() => {
                handleToggleReadingCompleted();
                if (!mtProgress?.readingCompleted && onEarnGems) {
                  onEarnGems(
                    25,
                    `📖 Leitura de ${selectedMt.code} concluída (+25 💎)`
                  );
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                mtProgress?.readingCompleted
                  ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--kirby-pink)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {mtProgress?.readingCompleted
                ? '✓ Resumo Lido'
                : 'Marcar Capítulo como Lido'}
            </button>
          </div>

          <h1 className="font-kirby text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">
            {editalChapter ? editalChapter.title : selectedMt.title}
          </h1>

          {editalChapter && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border-l-4 border-[var(--kirby-pink)] space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                O que o Edital Petrobras (Ênfase 25) cobra neste capítulo:
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                {editalChapter.editalVerbatimText}
              </p>
              {editalChapter.notionNote && (
                <p className="text-xs font-semibold text-amber-800 bg-amber-50/90 px-2.5 py-1 rounded-lg border border-amber-200 inline-block mt-1">
                  📌 {editalChapter.notionNote}
                </p>
              )}
            </div>
          )}
        </header>

        {/* SECTION A: RESUMO DA MATÉRIA (LIVRO DIDÁTICO) */}
        <section className="space-y-5">
          {editalChapter && (
            <div className="prose prose-sm max-w-none text-[var(--text-primary)]">
              <MathMarkdown
                text={editalChapter.bookChapterTextMarkdown}
                className="text-sm sm:text-[15.5px] leading-[1.8]"
              />
            </div>
          )}

          {/* Additional Deep Sections from Microtopic Compendium */}
          <div className="space-y-6 pt-2">
            {selectedMt.compendium.map((sec) => (
              <div key={sec.id} className="space-y-3">
                <h2 className="text-lg font-bold text-[var(--text-primary)] pt-3 border-t border-[var(--border-subtle)]">
                  {sec.title}
                </h2>
                <MathMarkdown
                  text={sec.contentMarkdown}
                  className="text-sm sm:text-[15.5px] leading-[1.8] text-[var(--text-primary)]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* SECTION B: PONTOS MAIS IMPORTANTES & PEGADINHAS DE PROVA */}
        <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--kirby-pink)]" />
            <span>Pontos Mais Importantes para Guardar</span>
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-primary)] list-disc pl-5 leading-relaxed">
            {(editalChapter?.mostImportantPoints ?? []).map((pt, i) => (
              <li key={`edpt-${i}`}>{pt}</li>
            ))}
            {selectedMt.compendium
              .flatMap((s) => s.examPitfalls)
              .map((pitfall, i) => (
                <li key={`pit-${i}`}>{pitfall}</li>
              ))}
          </ul>
        </section>

        {/* SECTION C: EQUAÇÕES MAIS IMPORTANTES + BOTÃO DE DEDUÇÃO PASSO A PASSO */}
        <section className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Sigma className="w-5 h-5 text-[var(--kirby-pink)]" />
              <span>Equações Mais Importantes & Deduções</span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Clique em <strong>"Ver Dedução (De onde veio)"</strong> em qualquer equação para abrir toda a demonstração matemática passo a passo até chegar à fórmula final.
            </p>
          </div>

          <div className="space-y-4">
            {consolidatedEquations.map((eq) => {
              const isOpen = Boolean(expandedDerivationKeys[eq.key]);
              return (
                <div
                  key={eq.key}
                  className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden"
                >
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">
                        {eq.label}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleDerivation(eq.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                          isOpen
                            ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                            : 'bg-[var(--kirby-pink-soft)] text-[var(--kirby-pink)] border-[var(--border-strong)] hover:brightness-95'
                        }`}
                      >
                        <span>
                          {isOpen
                            ? 'Ocultar Dedução'
                            : 'Ver Dedução (De onde veio)'}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)] overflow-x-auto">
                      <MathBlock latex={eq.latex} />
                    </div>
                  </div>

                  {/* Interactive Equation Derivation Panel */}
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-4 bg-[var(--bg-elevated)]/80 border-t border-[var(--border-subtle)] space-y-3.5">
                      <div className="text-xs text-[var(--text-primary)] leading-relaxed">
                        <strong className="text-[var(--kirby-pink)]">
                          De onde vem (Princípio Físico):
                        </strong>{' '}
                        {eq.originPrinciple}
                      </div>

                      <div className="space-y-3">
                        {eq.steps.map((st, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
                          >
                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              {st.stepTitle}
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                              {st.explanation}
                            </p>
                            <div className="overflow-x-auto">
                              <MathBlock latex={st.latex} />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="text-xs text-[var(--text-secondary)]">
                        <strong>Atenção às Unidades (SI):</strong> {eq.siUnitsNote}
                      </div>

                      <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                        {eq.sourceFooter}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION D: EXEMPLO RESOLVIDO DO LIVRO COM FONTE */}
        {editalChapter?.solvedBookExample && (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--kirby-pink)]">
                Exemplo Clássico Resolvido
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-0.5">
                {editalChapter.solvedBookExample.title}
              </h2>
            </div>

            <MathMarkdown
              text={editalChapter.solvedBookExample.statementMarkdown}
              className="text-sm text-[var(--text-primary)] leading-relaxed"
            />

            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              {editalChapter.solvedBookExample.resolutionStepsMarkdown.map(
                (step, idx) => (
                  <MathMarkdown
                    key={idx}
                    text={step}
                    className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed"
                  />
                )
              )}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm font-bold text-emerald-800">
                Resposta Final: {editalChapter.solvedBookExample.finalAnswer}
              </div>
            </div>

            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              Fonte do Exemplo: {editalChapter.solvedBookExample.sourceFooter}
            </div>
          </section>
        )}

        {/* OPTIONAL INTERACTIVE SIMULATOR (Collapsed by default to keep reading page clean) */}
        {selectedMt.interactiveDiagram !== 'none' && (
          <section className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setShowSimulator((s) => !s)}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--kirby-pink)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-[var(--kirby-pink)]" />
              <span>
                {showSimulator
                  ? 'Ocultar Gráfico Interativo'
                  : 'Abrir Gráfico / Simulador Interativo desta Matéria'}
              </span>
            </button>
            {showSimulator && (
              <div className="pt-2">
                <InteractiveEngineeringDiagram
                  diagramId={selectedMt.interactiveDiagram}
                />
              </div>
            )}
          </section>
        )}

        {/* PERSONAL QUICK NOTES FOR THIS CHAPTER */}
        <section className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--text-primary)]">
              Anotações Pessoais deste Capítulo (salvo automaticamente)
            </span>
            <span className="font-mono text-emerald-700">✓ Salvo</span>
          </div>
          <textarea
            value={mtProgress?.notes ?? ''}
            onChange={(e) => handleNotesChange(e.target.value)}
            rows={4}
            placeholder={`Escreva aqui seus lembretes pessoais sobre ${selectedMt.code}...`}
            className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] focus:bg-[var(--bg-surface)] text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed focus:outline-none focus:border-[var(--kirby-pink)]"
          />
        </section>

        {/* SECTION E: RODAPÉ DE FONTES REAIS VERIFICADAS (100% BASEADO EM LITERATURA REAL) */}
        <footer className="pt-6 border-t-2 border-[var(--border-subtle)] space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
            <BookMarked className="w-4 h-4 text-[var(--kirby-pink)]" />
            <span>
              Fontes Reais & Referências Bibliográficas Verificadas (Rodapé)
            </span>
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            {editalChapter?.verifiedBibliographyFooter.map((bib, idx) => (
              <li key={`ebib-${idx}`} className="font-mono text-[11px]">
                • {bib}
              </li>
            ))}
            {verifiedSources.map((src, idx) => (
              <li key={`vsrc-${idx}`} className="text-[11px] leading-snug">
                • <strong>{src.authors}</strong>. <em>{src.bookOrStandardTitle}</em> ({src.editionAndPublisher}). {src.chaptersOrClauses}.
              </li>
            ))}
            {selectedMt.books.map((bk, idx) => (
              <li key={`bk-${idx}`} className="text-[11px] leading-snug">
                • {bk.citation} — {bk.chapters} ({bk.focusNote})
              </li>
            ))}
          </ul>
        </footer>
      </article>

      {/* 3. BOTTOM SEQUENTIAL STEP NAVIGATION (NUNCA INTERROMPE O TIMER!) */}
      <div className="dream-card p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('videoaulas', selectedMt.id)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--kirby-pink)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlayCircle className="w-4 h-4 text-[var(--kirby-pink)]" />
          <span>Conteúdo Extra: Videoaulas (Máx. 1h/dia)</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exercicios', selectedMt.id)}
          className="duo-btn-3d w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span>Próximo Passo: Resolver Questões (TEC Concursos)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
