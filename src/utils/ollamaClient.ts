import type { Microtopic, MicrotopicProgress } from '../types/study';

export interface OllamaConfig {
  baseUrl: string;
  preferredTextModel: string;
  preferredVisionModel: string;
}

export interface OllamaModelInfo {
  name: string;
  isVisionCapable: boolean;
  sizeLabel: string;
}

export interface OllamaFeedbackResponse {
  source: 'ollama-live' | 'integrated-fallback';
  modelUsed: string;
  timestampISO: string;
  markdownFeedback: string;
  checklistCovered: string[];
  suggestedNextStep: string;
}

const OLLAMA_CONFIG_STORAGE_KEY = 'studymylove_ollama_config_v2';

export const DEFAULT_OLLAMA_CONFIG: OllamaConfig = {
  baseUrl: 'http://localhost:11434',
  preferredTextModel: 'qwen2.5:3b',
  preferredVisionModel: 'moondream',
};

export function loadOllamaConfig(): OllamaConfig {
  try {
    const raw = localStorage.getItem(OLLAMA_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_OLLAMA_CONFIG;
    const parsed = JSON.parse(raw) as Partial<OllamaConfig>;
    return {
      baseUrl: (parsed.baseUrl || DEFAULT_OLLAMA_CONFIG.baseUrl).replace(/\/+$/, ''),
      preferredTextModel:
        parsed.preferredTextModel || DEFAULT_OLLAMA_CONFIG.preferredTextModel,
      preferredVisionModel:
        parsed.preferredVisionModel || DEFAULT_OLLAMA_CONFIG.preferredVisionModel,
    };
  } catch {
    return DEFAULT_OLLAMA_CONFIG;
  }
}

export function saveOllamaConfig(cfg: OllamaConfig): void {
  try {
    localStorage.setItem(
      OLLAMA_CONFIG_STORAGE_KEY,
      JSON.stringify({
        ...cfg,
        baseUrl: cfg.baseUrl.replace(/\/+$/, ''),
      })
    );
  } catch {
    // ignore
  }
}

export function isVisionModelName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('vision') ||
    lower.includes('llava') ||
    lower.includes('vl') ||
    lower.includes('minicpm') ||
    lower.includes('moondream') ||
    lower.includes('gemma3') ||
    lower.includes('pixtral')
  );
}

export async function probeOllamaServer(baseUrl: string): Promise<{
  online: boolean;
  models: OllamaModelInfo[];
  resolvedUrl?: string;
  errorHint?: string;
}> {
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  const candidateUrls = Array.from(
    new Set([
      cleanUrl,
      'http://localhost:11434',
      'http://192.168.100.67:11434',
      'http://26.65.137.67:11434',
    ])
  );

  for (const url of candidateUrls) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 2800);
    try {
      const res = await fetch(`${url}/api/tags`, {
        method: 'GET',
        signal: controller.signal,
      });
      window.clearTimeout(timeout);
      if (!res.ok) continue;

      const data = (await res.json()) as {
        models?: Array<{ name: string; size?: number }>;
      };
      const models: OllamaModelInfo[] = (data.models ?? []).map((m) => ({
        name: m.name,
        isVisionCapable: isVisionModelName(m.name),
        sizeLabel: m.size
          ? `${(m.size / (1024 * 1024 * 1024)).toFixed(1)} GB`
          : 'Local',
      }));
      return { online: true, models, resolvedUrl: url };
    } catch {
      window.clearTimeout(timeout);
    }
  }

  return {
    online: false,
    models: [],
    errorHint:
      'Ollama não detectado em execução local (ou OLLAMA_ORIGINS="*" não habilitado). Usando Motor Pedagógico Integrado!',
  };
}

export function stripDataUrlPrefix(dataUrl: string): string {
  const commaIdx = dataUrl.indexOf(',');
  return commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
}

export async function requestStudyAndSummaryFeedback(params: {
  config: OllamaConfig;
  microtopic: Microtopic;
  progress?: MicrotopicProgress;
  promptMode:
    | 'analyze-ipad-summary'
    | 'explain-from-zero'
    | 'worked-example-coach'
    | 'study-diagnostic';
  customUserQuestion?: string;
  writtenNotes?: string;
  canvasDataUrl?: string;
  canvasStrokeCount?: number;
}): Promise<OllamaFeedbackResponse> {
  const {
    config,
    microtopic,
    progress,
    promptMode,
    customUserQuestion,
    writtenNotes,
    canvasDataUrl,
    canvasStrokeCount = 0,
  } = params;

  const keyEqs = microtopic.compendium
    .flatMap((c) => c.keyEquations.map((eq) => `${eq.label}: $${eq.latex}$`))
    .slice(0, 6);

  const pitfalls = microtopic.compendium
    .flatMap((c) => c.examPitfalls)
    .slice(0, 4);

  const pctMastery = Math.round((progress?.pKnown ?? 0) * 100);
  const solvedCount = progress?.responses.length ?? 0;

  const systemPrompt = `Você é o Tutor Kirby de Engenharia do StudyMyLove, criado especialmente para ajudar a engenheira Thaisa (formada na UNIP, fluente em inglês, estudando para a Petrobras e concursos de Engenharia Mecânica e Elétrica).
Seja sempre muito acolhedor, didático, claro e encorajador, mas mantenha precisão técnica de altíssimo nível (USP/MIT/Cambridge).
Matéria atual: ${microtopic.code} — ${microtopic.title} (${microtopic.unipOrigin}).
Alocação Petrobras: ${microtopic.petrobrasAllocation}.
Equações-chave de referência: ${keyEqs.join(' | ')}.
Normas associadas: ${microtopic.norms.join(', ') || 'SI Padrão'}.
Domínio atual da Thaisa nesta matéria: ${pctMastery}% (${solvedCount} questões resolvidas).
Formate sua resposta em Markdown claro e bem estruturado.`;

  let userPrompt = '';
  if (promptMode === 'analyze-ipad-summary') {
    userPrompt = `Analise o resumo / esquema de estudos da Thaisa sobre "${microtopic.title}".
Notas escritas no caderno: "${writtenNotes || '(Resumo desenhado à mão com Apple Pencil na lousa digital)'}".
Traços manuscritos no canvas: ${canvasStrokeCount} traços.
${customUserQuestion ? `Pedido específico da Thaisa: ${customUserQuestion}` : ''}
Por favor, retorne:
1. **Elogio & Pontos Fortes do Resumo**: O que está bem estruturado.
2. **Checklist de Ouro (${microtopic.code})**: Confirme se as fórmulas essenciais (${keyEqs.slice(0, 3).join(', ')}) estão contempladas e explique de forma amigável qualquer uma que mereça destaque.
3. **Dica Prática de Prova (Petrobras / Cesgranrio)**: 1 pegadinha clássica para ela anotar no cantinho do resumo no iPad.`;
  } else if (promptMode === 'explain-from-zero') {
    userPrompt = `A Thaisa pediu uma explicação DO ABSOLUTO ZERO, super amigável e sem assustar, sobre "${microtopic.title}".
${customUserQuestion ? `Dúvida específica dela: "${customUserQuestion}"` : ''}
Explique em 3 passos curtos:
1. **Intuição na Vida Real** (como funciona na prática sem matemática complicada);
2. **A Fórmula Principal Traduzida** (o que cada letra significa em português simples);
3. **Um Mini-Exemplo com Números Fáceis** para ela ganhar confiança imediata.`;
  } else if (promptMode === 'worked-example-coach') {
    userPrompt = `Crie um Exemplo Resolvido Passo a Passo (estilo professor particular paciente) sobre "${microtopic.title}" nível começo de faculdade (${microtopic.unipOrigin}) preparando para ${microtopic.petrobrasAllocation}.
${customUserQuestion ? `Foco pedido por ela: "${customUserQuestion}"` : ''}`;
  } else {
    userPrompt = `Faça um diagnóstico carinhoso e estratégico dos estudos da Thaisa em "${microtopic.title}" (Domínio BKT: ${pctMastery}%, Questões feitas: ${solvedCount}, Erros conceituais: ${progress?.errorCounts.conceptual ?? 0}, Deslizes de conta: ${progress?.errorCounts.slip ?? 0}).
Indique exatamente o que ela deve fazer nos próximos 20 minutos para subir de nível sem sobrecarga.`;
  }

  const hasImage = Boolean(canvasDataUrl && canvasStrokeCount > 0);
  const cleanUrl = config.baseUrl.replace(/\/+$/, '');

  try {
    let visionObservation = '';
    if (hasImage && canvasDataUrl) {
      const visionController = new AbortController();
      const visionTimeout = window.setTimeout(() => visionController.abort(), 16000);
      try {
        const visionRes = await fetch(`${cleanUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: visionController.signal,
          body: JSON.stringify({
            model: config.preferredVisionModel || 'moondream',
            stream: false,
            messages: [
              {
                role: 'user',
                content:
                  'Describe any handwritten notes, diagrams, arrows, formulas, or sketches visible on this study notebook page.',
                images: [stripDataUrlPrefix(canvasDataUrl)],
              },
            ],
          }),
        });
        window.clearTimeout(visionTimeout);
        if (visionRes.ok) {
          const vJson = (await visionRes.json()) as {
            message?: { content?: string };
          };
          visionObservation = vJson.message?.content?.trim() || '';
        }
      } catch {
        window.clearTimeout(visionTimeout);
      }
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 22000);
    const enrichedUserPrompt = visionObservation
      ? `${userPrompt}\n\n[Leitura Visual da Lousa Apple Pencil (${config.preferredVisionModel})]: "${visionObservation}"`
      : userPrompt;

    const textModel = config.preferredTextModel || 'qwen2.5:3b';
    const res = await fetch(`${cleanUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: textModel,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: enrichedUserPrompt },
        ],
      }),
    });

    window.clearTimeout(timeout);

    if (res.ok) {
      const json = (await res.json()) as {
        message?: { content?: string };
      };
      const content = json.message?.content?.trim();
      if (content) {
        return {
          source: 'ollama-live',
          modelUsed: visionObservation
            ? `${config.preferredVisionModel} + ${textModel}`
            : textModel,
          timestampISO: new Date().toISOString(),
          markdownFeedback: content,
          checklistCovered: keyEqs.slice(0, 3),
          suggestedNextStep:
            'Resolver 5 questões no filtro "🌱 1. Aquecimento Básico" para fixar o que acabou de revisar!',
        };
      }
    }
  } catch {
    // Fallback below
  }

  // Fallback Pedagógico Inteligente Offline (funciona 100% no iPad mesmo sem servidor local ligado)
  return generateOfflinePedagogicalFeedback({
    microtopic,
    progress,
    promptMode,
    customUserQuestion,
    writtenNotes,
    canvasStrokeCount,
    keyEqs,
    pitfalls,
  });
}

function generateOfflinePedagogicalFeedback(params: {
  microtopic: Microtopic;
  progress?: MicrotopicProgress;
  promptMode:
    | 'analyze-ipad-summary'
    | 'explain-from-zero'
    | 'worked-example-coach'
    | 'study-diagnostic';
  customUserQuestion?: string;
  writtenNotes?: string;
  canvasStrokeCount: number;
  keyEqs: string[];
  pitfalls: string[];
}): OllamaFeedbackResponse {
  const {
    microtopic,
    progress,
    promptMode,
    customUserQuestion,
    writtenNotes,
    canvasStrokeCount,
    keyEqs,
    pitfalls,
  } = params;

  const pct = Math.round((progress?.pKnown ?? 0) * 100);
  const firstSec = microtopic.compendium[0];
  const firstEq = firstSec?.keyEquations[0];
  const secondEq = firstSec?.keyEquations[1] ?? microtopic.compendium[1]?.keyEquations[0];

  let markdown = '';

  if (promptMode === 'analyze-ipad-summary') {
    const strokeAssessment =
      canvasStrokeCount > 25
        ? `Detectei um esquema visual super rico com **${canvasStrokeCount} traços no Apple Pencil**! Desenhar diagramas e sublinhar fórmulas à mão ativa o córtex visuomotor e dobra a retenção de longo prazo.`
        : canvasStrokeCount > 0
          ? `Você já começou seu esboço no iPad com **${canvasStrokeCount} traços**! Continue puxando setas entre os conceitos principais.`
          : 'Você pode desenhar livremente com o Apple Pencil na folha ao lado ou enviar uma foto do seu resumo para avaliação visual!';

    const notesAssessment =
      writtenNotes && writtenNotes.trim().length > 15
        ? `Suas anotações escritas (*"${writtenNotes.trim().slice(0, 110)}..."*) mostram ótima síntese conceitual.`
        : 'Dica de ouro: adicione no cantinho da folha uma caixa com o significado físico das variáveis no SI.';

    markdown = `### 🎨 Avaliação do Seu Resumo no iPad — ${microtopic.code} (${microtopic.title})

1. **Análise Visuomotora & Estrutura do Resumo:**
   - ${strokeAssessment}
   - ${notesAssessment}

2. **Checklist das Fórmulas Essenciais para Destacar com Marca-Texto Rosa:**
   - **Equação Principal:** ${firstEq ? `**${firstEq.label}:** $${firstEq.latex}$ — *${firstEq.note ?? 'Equação de partida para 80% das questões.'}*` : microtopic.summary}
   ${secondEq ? `- **Equação Complementar:** **${secondEq.label}:** $${secondEq.latex}$` : ''}
   ${microtopic.norms.length > 0 ? `- **Normas Técnicas para puxar uma seta no resumo:** \`${microtopic.norms.join(', ')}\`` : ''}

3. **Pulo do Gato para Anotar no Cantinho da Folha (Alerta de Banca):**
   - ⚠️ ${pitfalls[0] ?? 'Confira sempre a homogeneidade dimensional (kW vs W, MPa vs Pa) antes de marcar a alternativa!'}
   ${customUserQuestion ? `\n4. **Sobre sua pergunta (*"${customUserQuestion}"*):**\n   - Na matéria de **${microtopic.unipOrigin}**, lembre-se da essência física: ${microtopic.summary}` : ''}`;
  } else if (promptMode === 'explain-from-zero') {
    markdown = `### 🌱 Explicando do Absoluto Zero (Sem Medo!) — ${microtopic.title}

Respire fundo, **Thaisa**! Vamos esquecer os nomes difíceis e entender **${microtopic.title}** como se estivéssemos conversando tomando um café:

1. **O que é isso na vida real?**
   - ${microtopic.summary}
   - Na faculdade (**${microtopic.unipOrigin}**), esse assunto serve para responder a uma pergunta prática: *como dimensionar e operar o sistema com segurança e sem desperdiçar energia?*

2. **A Fórmula Principal Traduzida em Português Claro:**
   ${
     firstEq
       ? `- Olhe com carinho para esta relação: $$${firstEq.latex}$$\n   - **O que ela quer dizer sem matemática pesada?** ${firstEq.note ?? `Ela conecta diretamente a causa e o efeito principal em ${microtopic.title}.`}`
       : `- Comece observando quem é a força motriz e quem oferece resistência no sistema.`
   }

3. **Como estudar isso hoje sem cansar:**
   - Leia apenas o **Degrau 1 e o Degrau 2** da Apostila de **${microtopic.code}** e depois resolva **5 questões no filtro "🌱 1. Aquecimento Básico"**. Você vai ver como tudo destrava naturalmente!`;
  } else if (promptMode === 'worked-example-coach') {
    markdown = `### 📖 Guia de Resolução Passo a Passo no Papel — ${microtopic.code}

Quando pegar uma questão de **${microtopic.title}**, siga sempre este roteiro de 3 linhas no seu caderno do iPad:

- **Linha 1 — Separar os Dados no SI:** Anote o que o enunciado entregou e circule a pergunta final.
- **Linha 2 — Escolher a Equação Amiga:**
  ${firstEq ? `$$${firstEq.latex}$$ *(${firstEq.label})*` : microtopic.summary}
- **Linha 3 — Checagem Anti-Pegadinha antes de Marcar:**
  - ${pitfalls[0] ?? 'Verifique se a banca pediu o valor por fase ou trifásico / manométrico ou absoluto.'}`;
  } else {
    markdown = `### 🧠 Diagnóstico Personalizado dos Seus Estudos — ${microtopic.code}

- **Seu Domínio Atual:** **${pct}%** (${progress?.responses.length ?? 0} questões praticadas).
- **Recomendação sob medida para os próximos 20 minutos:**
  1. ${pct < 40 ? 'Comece lendo o **Degrau 1 (Do Zero)** e o **Exemplo Resolvido** da Apostila para construir a base com tranquilidade.' : 'Sua base já está aquecida! Revise o **Resumo de 1 Minuto** da Apostila e faça uma bateria curta de questões.'}
  2. ${ (progress?.errorCounts.slip ?? 0) > (progress?.errorCounts.conceptual ?? 0) ? 'Notei que seus últimos erros foram mais por **deslize de conta/unidade** do que falta de teoria — use a lousa do Apple Pencil ao lado da questão para organizar cada linha!' : 'Foque primeiro nas questões de **Nivelamento Básico** para ganhar fluidez nos conceitos fundamentais.' }`;
  }

  return {
    source: 'integrated-fallback',
    modelUsed: 'Tutor Kirby Pedagógico Integrado (Offline-Ready)',
    timestampISO: new Date().toISOString(),
    markdownFeedback: markdown,
    checklistCovered: keyEqs.slice(0, 3),
    suggestedNextStep:
      'Experimente abrir a Apostila no Degrau 1 ou fazer 5 questões no modo Aquecimento Básico!',
  };
}
