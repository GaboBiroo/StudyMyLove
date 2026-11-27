import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_FLASHCARDS, ALL_MICROTOPICS, ALL_QUESTIONS } from './curriculum';
import { buildFriendlyApostilaForMicrotopic } from './friendlyApostilasGenerator';
import { SPECIFIC_EQUATION_DERIVATIONS } from './equationDerivationsAndSources';

function cleanLatex(tex: string): string {
  let cleaned = tex.trim();
  // Recover unescaped JS control chars that were meant to be LaTeX commands
  cleaned = cleaned
    .replace(/\x08eta/g, '\\beta')
    .replace(/\x0crac/g, '\\frac')
    .replace(/\x09au/g, '\\tau')
    .replace(/\x09heta/g, '\\theta')
    .replace(/\x09imes/g, '\\times')
    .replace(/\x09ext/g, '\\text')
    .replace(/\x09an/g, '\\tan')
    .replace(/\r(?=ho)/g, '\\r');

  // Fix double backslash before latex commands (e.g. \\frac -> \frac)
  cleaned = cleaned.replace(/\\\\([a-zA-Z]+)/g, (_, cmd) => '\\' + cmd);
  // Fix double backslash before symbols (e.g. \\, -> \,)
  cleaned = cleaned.replace(/\\\\([,;: %&_#{}`~^])/g, (_, sym) => '\\' + sym);
  // Fix quote inside braces in subscript/superscript like W_{\alpha'}
  cleaned = cleaned.replace(/\\([a-zA-Z]+)\\'/g, "\\$1'");
  return cleaned;
}

const mathRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

describe('KaTeX End-to-End Runtime Validation', () => {
  it('validates all LaTeX in ALL_FLASHCARDS', () => {
    const errors: Array<{ id: string; field: string; tex: string; err: string }> = [];
    for (const fc of ALL_FLASHCARDS) {
      for (const field of ['promptMarkdown', 'answerMarkdown'] as const) {
        const text = fc[field];
        let m: RegExpExecArray | null;
        mathRegex.lastIndex = 0;
        while ((m = mathRegex.exec(text)) !== null) {
          const raw = m[0];
          const tex = raw.startsWith('$$') ? raw.slice(2, -2) : raw.slice(1, -1);
          try {
            katex.renderToString(cleanLatex(tex), { throwOnError: true, strict: 'ignore' });
          } catch (e: any) {
            errors.push({ id: fc.id, field, tex, err: e.message });
          }
        }
      }
    }
    if (errors.length > 0) {
      console.log('FLASHCARD ERRORS:', errors);
    }
    expect(errors).toHaveLength(0);
  });

  it('validates all LaTeX in SPECIFIC_EQUATION_DERIVATIONS', () => {
    const errors: Array<{ name: string; eq: string; err: string }> = [];
    for (const [name, d] of Object.entries(SPECIFIC_EQUATION_DERIVATIONS)) {
      for (const step of d.steps) {
        try {
          katex.renderToString(cleanLatex(step.latex), { displayMode: true, throwOnError: true, strict: 'ignore' });
        } catch (e: any) {
          errors.push({ name, eq: step.latex, err: e.message });
        }
      }
      try {
        katex.renderToString(cleanLatex(d.finalEquationLatex), { displayMode: true, throwOnError: true, strict: 'ignore' });
      } catch (e: any) {
        errors.push({ name, eq: d.finalEquationLatex, err: e.message });
      }
    }
    if (errors.length > 0) {
      console.log('DERIVATION ERRORS:', errors);
    }
    expect(errors).toHaveLength(0);
  });

  it('validates all LaTeX in ALL_MICROTOPICS compendiums', () => {
    const errors: Array<{ mt: string; label: string; err: string }> = [];
    for (const mt of ALL_MICROTOPICS) {
      for (const sec of mt.compendium) {
        for (const eq of sec.keyEquations) {
          try {
            katex.renderToString(cleanLatex(eq.latex), { displayMode: true, throwOnError: true, strict: 'ignore' });
          } catch (e: any) {
            errors.push({ mt: mt.id, label: eq.label, err: e.message });
          }
        }
      }
    }
    if (errors.length > 0) {
      console.log('COMPENDIUM ERRORS:', errors);
    }
    expect(errors).toHaveLength(0);
  });

  it('validates all LaTeX in friendly apostilas', () => {
    const errors: Array<{ mt: string; err: string; tex: string }> = [];
    for (const mt of ALL_MICROTOPICS) {
      const book = buildFriendlyApostilaForMicrotopic(mt);
      for (const ch of book.chapters) {
        if (ch.workedExample) {
          for (const step of ch.workedExample.steps) {
            if (step.formulaOrMath) {
              try {
                katex.renderToString(cleanLatex(step.formulaOrMath), { displayMode: true, throwOnError: true, strict: 'ignore' });
              } catch (e: any) {
                errors.push({ mt: mt.id, tex: step.formulaOrMath, err: e.message });
              }
            }
          }
        }
      }
    }
    if (errors.length > 0) {
      console.log('APOSTILA ERRORS:', errors);
    }
    expect(errors).toHaveLength(0);
  });

  it('validates LaTeX in ALL 16,800 questions from ALL_QUESTIONS', { timeout: 45000 }, () => {
    const errors: Array<{ qId: string; tex: string; err: string }> = [];
    for (const q of ALL_QUESTIONS) {
      const textsToTest = [
        q.statementMarkdown,
        ...(q.options ?? []),
        ...q.solutionStepsMarkdown,
      ];
      for (const t of textsToTest) {
        let m: RegExpExecArray | null;
        mathRegex.lastIndex = 0;
        while ((m = mathRegex.exec(t)) !== null) {
          const raw = m[0];
          const tex = raw.startsWith('$$') ? raw.slice(2, -2) : raw.slice(1, -1);
          try {
            katex.renderToString(cleanLatex(tex), { throwOnError: true, strict: 'ignore' });
          } catch (e: any) {
            errors.push({ qId: q.id, tex, err: e.message });
            if (errors.length > 50) break;
          }
        }
        if (errors.length > 50) break;
      }
      if (errors.length > 50) break;
    }
    if (errors.length > 0) {
      console.log('QUESTION ERRORS FOUND:', errors);
    }
    expect(errors).toHaveLength(0);
  });
});
