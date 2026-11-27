import React, { useMemo } from 'react';
import katex from 'katex';

interface MathMarkdownProps {
  text: string;
  className?: string;
}

/**
 * Sanitizes and recovers corrupted LaTeX formulas across the codebase:
 * - Recovers ASCII control characters from unescaped JS strings (\b -> \beta, \f -> \frac, \t -> \tau, etc.)
 * - Normalizes accidental double-backslashes before LaTeX command names (\\frac -> \frac, \\circ -> \circ)
 * - Normalizes double-backslashes before LaTeX spacing & symbols (\\, -> \,, \\% -> \%)
 * - Normalizes invalid quote syntax in subscripts/superscripts (W_{\alpha'} -> W_{\alpha'})
 * - Strips accidental outer delimiters if already inside a MathBlock
 */
export function cleanLatex(tex: string): string {
  if (!tex) return '';
  let cleaned = tex.trim();

  // 1. Recover unescaped JS control characters that were meant to be LaTeX commands
  cleaned = cleaned
    .replace(/\x08eta/g, '\\beta')
    .replace(/\x0crac/g, '\\frac')
    .replace(/\x09au/g, '\\tau')
    .replace(/\x09heta/g, '\\theta')
    .replace(/\x09imes/g, '\\times')
    .replace(/\x09ext/g, '\\text')
    .replace(/\x09an/g, '\\tan')
    .replace(/\r(?=ho)/g, '\\r');

  // 2. Fix double backslashes before LaTeX command names (e.g. \\frac -> \frac, \\circ -> \circ)
  cleaned = cleaned.replace(/\\\\([a-zA-Z]+)/g, (_, cmd) => '\\' + cmd);

  // 3. Fix double backslashes before LaTeX spacing & punctuation (\\, -> \,  \\; -> \;  \\% -> \%)
  cleaned = cleaned.replace(/\\\\([,;: %&_#{}`~^])/g, (_, sym) => '\\' + sym);

  // 4. Fix quote inside braces in subscript/superscript like W_{\alpha'} or W_{\alpha\'}
  cleaned = cleaned.replace(/\\([a-zA-Z]+)\\'/g, "\\$1'");
  cleaned = cleaned.replace(/\\([a-zA-Z]+)'/g, "\\$1'");

  // 5. Clean extra wrapping if a string already had $ inside MathBlock
  if (cleaned.startsWith('$$') && cleaned.endsWith('$$')) {
    cleaned = cleaned.slice(2, -2).trim();
  } else if (cleaned.startsWith('$') && cleaned.endsWith('$')) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  return cleaned;
}

function renderLatex(tex: string, displayMode: boolean): string {
  const sanitized = cleanLatex(tex);
  try {
    return katex.renderToString(sanitized, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return sanitized;
  }
}

function renderInlineSegments(line: string, keyPrefix: string): React.ReactNode[] {
  // Support both $$...$$ / \[...\] (display) and $...$ / \(...\) (inline), **bold**, and `code`
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([^\)\n]+?\\\)|\*\*[^*]+?\*\*|`[^`]+?`)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;

    // Display math embedded inline
    if (
      (part.startsWith('$$') && part.endsWith('$$')) ||
      (part.startsWith('\\[') && part.endsWith('\\]'))
    ) {
      const inner = part.startsWith('$$') ? part.slice(2, -2) : part.slice(2, -2);
      const html = renderLatex(inner, true);
      return (
        <span
          key={key}
          className="block my-3 overflow-x-auto text-center"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    // Inline math
    if (
      (part.startsWith('$') && part.endsWith('$')) ||
      (part.startsWith('\\(') && part.endsWith('\\)'))
    ) {
      const inner = part.startsWith('$') ? part.slice(1, -1) : part.slice(2, -2);
      const html = renderLatex(inner, false);
      return (
        <span
          key={key}
          className="inline-block align-middle mx-0.5 text-[1.08em]"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    // Bold text
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-[var(--color-sml-ink,#3C3C3C)]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Inline code
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-[#F7F7F7] text-[var(--color-sml-ink,#3C3C3C)] border border-[#E5E5E5] font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const MathBlock: React.FC<{
  latex: string;
  display?: boolean;
  className?: string;
}> = ({ latex, display = true, className = '' }) => {
  const html = useMemo(() => renderLatex(latex, display), [latex, display]);
  return (
    <div
      className={`${
        display
          ? 'my-3 overflow-x-auto text-base sm:text-lg text-center'
          : 'inline-block align-middle text-[1.08em]'
      } ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export const MathMarkdown: React.FC<MathMarkdownProps> = ({
  text,
  className = '',
}) => {
  const blocks = useMemo(() => {
    if (!text) return [];
    const normalized = text
      .replace(/\r\n/g, '\n')
      .replace(/\\\[([\s\S]+?)\\\]/g, '$$$$$1$$$$');
    const chunks = normalized.split(/(\$\$[\s\S]+?\$\$)/g);
    return chunks;
  }, [text]);

  if (!text) return null;

  return (
    <div className={`space-y-2.5 leading-relaxed text-[var(--color-sml-ink,#3C3C3C)] ${className}`}>
      {blocks.map((chunk, cIdx) => {
        if (chunk.startsWith('$$') && chunk.endsWith('$$')) {
          return (
            <MathBlock
              key={`disp-${cIdx}`}
              latex={chunk.slice(2, -2)}
              display
            />
          );
        }

        const lines = chunk.split('\n');
        const elements: React.ReactNode[] = [];
        let listBuffer: string[] = [];

        const flushList = (key: string) => {
          if (listBuffer.length === 0) return;
          elements.push(
            <ul key={key} className="list-disc pl-5 space-y-1.5 my-2">
              {listBuffer.map((item, li) => (
                <li key={`${key}-${li}`}>
                  {renderInlineSegments(item, `${key}-li-${li}`)}
                </li>
              ))}
            </ul>
          );
          listBuffer = [];
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trim();
          if (!line) {
            flushList(`list-${cIdx}-${lIdx}`);
            return;
          }
          if (line.startsWith('### ')) {
            flushList(`list-${cIdx}-${lIdx}`);
            elements.push(
              <h4
                key={`h4-${cIdx}-${lIdx}`}
                className="font-[var(--font-display)] font-extrabold text-base sm:text-lg text-[var(--color-sml-ink,#3C3C3C)] pt-2"
              >
                {renderInlineSegments(line.slice(4), `h4s-${cIdx}-${lIdx}`)}
              </h4>
            );
            return;
          }
          if (line.startsWith('## ')) {
            flushList(`list-${cIdx}-${lIdx}`);
            elements.push(
              <h3
                key={`h3-${cIdx}-${lIdx}`}
                className="font-[var(--font-display)] font-extrabold text-lg sm:text-xl text-[var(--color-sml-ink,#3C3C3C)] pt-2"
              >
                {renderInlineSegments(line.slice(3), `h3s-${cIdx}-${lIdx}`)}
              </h3>
            );
            return;
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            listBuffer.push(line.slice(2));
            return;
          }

          flushList(`list-${cIdx}-${lIdx}`);
          elements.push(
            <p key={`p-${cIdx}-${lIdx}`}>
              {renderInlineSegments(line, `ps-${cIdx}-${lIdx}`)}
            </p>
          );
        });

        flushList(`list-end-${cIdx}`);
        return <React.Fragment key={`chunk-${cIdx}`}>{elements}</React.Fragment>;
      })}
    </div>
  );
};
