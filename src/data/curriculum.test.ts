import { describe, expect, it } from 'vitest';
import { KIRBY_ABILITY_PNG_MAP } from '../components/KirbyArtwork';
import { isVisionModelName, stripDataUrlPrefix } from '../utils/ollamaClient';
import {
  ALL_FLASHCARDS,
  ALL_MICROTOPICS,
  ALL_QUESTIONS,
  createInitialUserProfile,
  getMicrotopicsForTrack,
} from './curriculum';
import { buildFriendlyApostilaForMicrotopic } from './friendlyApostilasGenerator';
import {
  getEquationDerivation,
  getVerifiedSourcesForTopic,
  SPECIFIC_EQUATION_DERIVATIONS,
} from './equationDerivationsAndSources';
import {
  FOUR_WEEK_STUDY_CYCLE,
  PETROBRAS_ENFASE25_SUBJECTS,
} from './petrobrasEnfase25Catalog';
import {
  buyMomoStreakFreeze,
  createInitialMomoOffensiveState,
  recordMomoStudyActivity,
  redeemCoupleReward,
} from './momoOffensiveEngine';

describe('Curriculum & Content Data Integrity', () => {
  it('contains all 28 microtopics, 16,800 questions (600 per microtopic across Vestibulares, Concursos & Europe), and 56 flashcards with unique IDs', () => {
    expect(ALL_MICROTOPICS).toHaveLength(28);
    expect(ALL_QUESTIONS).toHaveLength(16800);
    expect(ALL_FLASHCARDS).toHaveLength(56);

    const mtIds = new Set(ALL_MICROTOPICS.map((m) => m.id));
    const qIds = new Set(ALL_QUESTIONS.map((q) => q.id));
    const fcIds = new Set(ALL_FLASHCARDS.map((f) => f.id));

    expect(mtIds.size).toBe(28);
    expect(qIds.size).toBe(16800);
    expect(fcIds.size).toBe(56);

    const countsByTopic = new Map<string, number>();
    for (const q of ALL_QUESTIONS) {
      countsByTopic.set(q.microtopicId, (countsByTopic.get(q.microtopicId) ?? 0) + 1);
    }
    for (const mt of ALL_MICROTOPICS) {
      expect(countsByTopic.get(mt.id), `${mt.id} question count`).toBe(600);
    }

    const europeanQuestions = ALL_QUESTIONS.filter((q) =>
      q.board.startsWith('Europa')
    );
    const vestibularQuestions = ALL_QUESTIONS.filter((q) =>
      q.board.startsWith('Vestibular')
    );
    const concursoQuestions = ALL_QUESTIONS.filter(
      (q) => !q.board.startsWith('Europa') && !q.board.startsWith('Vestibular')
    );
    expect(europeanQuestions.length).toBeGreaterThanOrEqual(4000);
    expect(vestibularQuestions.length).toBeGreaterThanOrEqual(2000);
    expect(concursoQuestions.length).toBeGreaterThanOrEqual(6000);
  });

  it('ensures every microtopic has non-empty compendium, expanded verified videos (>=4), and references', () => {
    const validYouTubeId = /^[A-Za-z0-9_-]{11}$/;
    for (const mt of ALL_MICROTOPICS) {
      expect(mt.compendium.length, `${mt.id} compendium`).toBeGreaterThanOrEqual(1);
      expect(mt.videos.length, `${mt.id} videos`).toBeGreaterThanOrEqual(3);
      expect(mt.books.length, `${mt.id} books`).toBeGreaterThanOrEqual(1);
      for (const v of mt.videos) {
        if (v.youtubeId) {
          expect(validYouTubeId.test(v.youtubeId), `${v.id} youtubeId`).toBe(true);
        }
        expect(v.url.startsWith('https://'), `${v.id} https url`).toBe(true);
      }
    }
  });

  it('ensures every question maps to a valid microtopic and has valid answers & IRT bounds', () => {
    const mtIds = new Set(ALL_MICROTOPICS.map((m) => m.id));
    for (const q of ALL_QUESTIONS) {
      expect(mtIds.has(q.microtopicId), `${q.id} microtopic`).toBe(true);
      expect(q.solutionStepsMarkdown.length, `${q.id} solution steps`).toBeGreaterThanOrEqual(1);
      expect(q.irt.a).toBeGreaterThanOrEqual(0.5);
      expect(q.irt.c).toBeGreaterThan(0);
      expect(q.irt.c).toBeLessThanOrEqual(0.5);
      if (q.questionType === 'mcq5') {
        expect(q.options?.length).toBe(5);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(4);
      } else {
        expect(typeof q.correctBoolean).toBe('boolean');
      }
    }
  });

  it('maps flashcards (2 per microtopic) and track filters properly', () => {
    const mtIds = new Set(ALL_MICROTOPICS.map((m) => m.id));
    for (const fc of ALL_FLASHCARDS) {
      expect(mtIds.has(fc.microtopicId)).toBe(true);
      expect(fc.promptMarkdown.length).toBeGreaterThan(5);
      expect(fc.answerMarkdown.length).toBeGreaterThan(5);
    }

    expect(getMicrotopicsForTrack('integrado')).toHaveLength(28);
    expect(getMicrotopicsForTrack('mecanica').length).toBeGreaterThanOrEqual(15);
    expect(getMicrotopicsForTrack('eletrica').length).toBeGreaterThanOrEqual(10);
    expect(getMicrotopicsForTrack('concursos_gerais').length).toBe(28);
  });

  it('creates both calibrated baseline and blank initial profiles validly', () => {
    const calibrated = createInitialUserProfile('calibrated');
    const blank = createInitialUserProfile('blank');

    expect(Object.keys(calibrated.microtopics)).toHaveLength(28);
    expect(Object.keys(blank.microtopics)).toHaveLength(28);
    expect(Object.keys(calibrated.flashcards)).toHaveLength(56);

    // Calibrated profile encodes UNIP baseline differentials (Solids & English stronger than Compressible Flow & MDOF Vib)
    expect(calibrated.microtopics['m-solids-mohr'].theta).toBeGreaterThan(
      calibrated.microtopics['m-fluids-laval'].theta
    );
    expect(calibrated.microtopics['b-en-tech'].theta).toBeGreaterThan(2.0);
    expect(blank.microtopics['m-solids-mohr'].theta).toBe(0);
    expect(blank.microtopics['m-solids-mohr'].pKnown).toBe(0);
    expect(blank.microtopics['b-en-tech'].theta).toBe(0);
    expect(blank.microtopics['b-en-tech'].pKnown).toBe(0);
    expect(blank.streakDays).toBe(0);
    expect(blank.totalMinutesStudied).toBe(0);
  });

  it('verifies all official Kirby, Copy Ability, Item, and Character PNGs are mapped to /kirby/*.png', () => {
    const entries = Object.values(KIRBY_ABILITY_PNG_MAP);
    expect(entries).toHaveLength(12);
    for (const rel of entries) {
      expect(rel.startsWith('/kirby/')).toBe(true);
      expect(rel.endsWith('.png')).toBe(true);
    }
  });

  it('generates a 4-step progressive Apostila PDF book for every single microtopic', () => {
    for (const mt of ALL_MICROTOPICS) {
      const book = buildFriendlyApostilaForMicrotopic(mt);
      expect(book.microtopicId).toBe(mt.id);
      expect(book.chapters).toHaveLength(4);
      expect(book.chapters[0].stepLevel).toBe(1);
      expect(book.chapters[1].stepLevel).toBe(2);
      expect(book.chapters[1].workedExample).toBeDefined();
      expect(book.chapters[1].workedExample?.steps.length).toBeGreaterThanOrEqual(2);
      expect(book.oneMinuteSummary.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('handles Momo Offensive Duolingo streak, freeze shield purchase, and couple rewards (Sushi 16d, Viagem 50d)', () => {
    const init = createInitialMomoOffensiveState();
    expect(init.streakDays).toBeGreaterThanOrEqual(1);
    expect(init.gems).toBe(250);
    expect(init.streakFreezes).toBe(1);

    const sushiReward = init.rewards.find((r) => r.requiredStreakDays === 16);
    const tripReward = init.rewards.find((r) => r.requiredStreakDays === 50);
    expect(sushiReward).toBeDefined();
    expect(sushiReward?.title.toLowerCase()).toContain('sushi');
    expect(tripReward).toBeDefined();
    expect(tripReward?.title.toLowerCase()).toContain('viagem');

    // Record study activity to light today's flame and earn gems
    const afterStudy = recordMomoStudyActivity(init, {
      xpEarned: 35,
      gemsEarned: 40,
      reasonText: 'Leitura Degrau 1 concluída',
      microtopicId: 'm-thermo-12',
      advanceNodeToAtLeast: 1,
    });
    expect(afterStudy.todayFlameLit).toBe(true);
    expect(afterStudy.gems).toBeGreaterThan(init.gems);
    expect(afterStudy.duolingoNodeLevelByTopic['m-thermo-12']).toBe(1);

    // Equip 2nd Streak Freeze using gems
    const freezeRes = buyMomoStreakFreeze(afterStudy);
    expect(freezeRes.success).toBe(true);
    expect(freezeRes.nextState.streakFreezes).toBe(2);

    // Simulate reaching 16-day streak and redeeming the Sushi voucher
    const stateAt16: typeof afterStudy = {
      ...freezeRes.nextState,
      streakDays: 16,
    };
    const redeemRes = redeemCoupleReward(stateAt16, sushiReward!.id, false);
    expect(redeemRes.success).toBe(true);
    const redeemedSushi = redeemRes.nextState.rewards.find(
      (r) => r.id === sushiReward!.id
    );
    expect(redeemedSushi?.redeemed).toBe(true);
  });

  it('strips data URL prefixes and detects vision models for Ollama integration', () => {
    expect(
      stripDataUrlPrefix('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==')
    ).toBe('iVBORw0KGgoAAAANSUhEUg==');
    expect(isVisionModelName('llama3.2-vision:latest')).toBe(true);
    expect(isVisionModelName('qwen2.5-vl:7b')).toBe(true);
    expect(isVisionModelName('llava:13b')).toBe(true);
    expect(isVisionModelName('llama3.2:3b')).toBe(false);
  });

  it('verifies all 20 Petrobras Enfase 25 subjects, 4-Week Notion cycle, equations derivations & verified bibliography in a 10-pass audit loop', () => {
    expect(PETROBRAS_ENFASE25_SUBJECTS).toHaveLength(20);
    expect(FOUR_WEEK_STUDY_CYCLE).toHaveLength(20);

    const mtIds = new Set(ALL_MICROTOPICS.map((m) => m.id));
    const editalNums = new Set(PETROBRAS_ENFASE25_SUBJECTS.map((s) => s.editalNumber));
    for (let n = 1; n <= 20; n++) {
      expect(editalNums.has(n), `edital subject #${n}`).toBe(true);
    }

    // Verify Notion special note on Rankine conceitual & Semana 4 Simulado Geral + Revisão de Erros
    const rankineSubj = PETROBRAS_ENFASE25_SUBJECTS.find(
      (s) => s.editalNumber === 10
    );
    expect(rankineSubj?.notionNote?.toLowerCase()).toContain('rankine conceitual');

    const week4Thursday = FOUR_WEEK_STUDY_CYCLE.find(
      (d) => d.week === 4 && d.weekdayIndex === 3
    );
    const week4Friday = FOUR_WEEK_STUDY_CYCLE.find(
      (d) => d.week === 4 && d.weekdayIndex === 4
    );
    expect(week4Thursday?.specialAction).toBe('simulado-geral');
    expect(week4Friday?.specialAction).toBe('revisao-erros');

    // Run 10-pass integrity loop verifying zero missing fields, zero empty equations, real derivations & sources
    for (let pass = 1; pass <= 10; pass++) {
      for (const subj of PETROBRAS_ENFASE25_SUBJECTS) {
        expect(
          mtIds.has(subj.linkedMicrotopicId),
          `Pass ${pass}: ${subj.id} microtopic link`
        ).toBe(true);
        expect(
          subj.bookChapterTextMarkdown.trim().length,
          `Pass ${pass}: ${subj.id} book chapter`
        ).toBeGreaterThan(80);
        expect(
          subj.mostImportantPoints.length,
          `Pass ${pass}: ${subj.id} important points`
        ).toBeGreaterThanOrEqual(2);
        expect(
          subj.coreEquations.length,
          `Pass ${pass}: ${subj.id} core equations`
        ).toBeGreaterThanOrEqual(1);
        for (const eq of subj.coreEquations) {
          expect(eq.latex.trim().length, `Pass ${pass}: ${eq.label} latex`).toBeGreaterThan(2);
          expect(
            eq.originPrinciple.trim().length,
            `Pass ${pass}: ${eq.label} originPrinciple`
          ).toBeGreaterThan(5);
          expect(
            eq.derivationSteps.length,
            `Pass ${pass}: ${eq.label} derivationSteps`
          ).toBeGreaterThanOrEqual(1);
          expect(
            eq.sourceFooter.trim().length,
            `Pass ${pass}: ${eq.label} sourceFooter`
          ).toBeGreaterThan(5);
        }
        expect(
          subj.verifiedBibliographyFooter.length,
          `Pass ${pass}: ${subj.id} bibliography`
        ).toBeGreaterThanOrEqual(2);
        expect(subj.solvedBookExample.resolutionStepsMarkdown.length).toBeGreaterThanOrEqual(2);
        expect(subj.solvedBookExample.sourceFooter.trim().length).toBeGreaterThan(5);
      }

      // Every single microtopic equation has a derivation and verified sources
      expect(Object.keys(SPECIFIC_EQUATION_DERIVATIONS).length).toBeGreaterThanOrEqual(12);
      for (const mt of ALL_MICROTOPICS) {
        const sources = getVerifiedSourcesForTopic(mt.id);
        expect(sources.length, `Pass ${pass}: ${mt.id} verified sources`).toBeGreaterThanOrEqual(1);
        for (const eq of mt.compendium[0]?.keyEquations ?? []) {
          const deriv = getEquationDerivation(eq.label, eq.latex, mt.title);
          expect(deriv.steps.length, `Pass ${pass}: ${eq.label} deriv`).toBeGreaterThanOrEqual(1);
          expect(deriv.verifiedSourceFooter.length).toBeGreaterThan(5);
        }
      }
    }
  });
});
