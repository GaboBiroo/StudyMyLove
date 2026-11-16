# DESIGN.md — Constituição Visual Canônica do StudyMyLove

> **Regra Suprema para Agentes de I.A.:** Este documento é a constituição de design fechada do StudyMyLove. Toda e qualquer alteração de interface deve obedecer estritamente aos 8 Mandamentos de Exclusão e aos tokens canônicos aqui definidos. É expressamente proibido adicionar novos cartões, gradientes ou badges fora do orçamento visual estabelecido.

---

## 1. Os 8 Mandamentos de Exclusão (Regras Anti-Poluição)

1. **Zero Sombras Borradas:**
   - Proibido o uso de `shadow-md`, `shadow-lg`, `shadow-xl` ou `backdrop-blur` empilhados sobre fundos coloridos.
   - Toda separação estrutural usa borda sólida de 2px (`border-2 border-[#E5E5E5]`).
   - Interatividade e fisicalidade utilizam borda inferior sólida de 4px (`border-b-4`) com afundamento tátil `translateY(4px)` ao clicar.

2. **Zero Gradientes de Fundo (Regra 80-15-5):**
   - Proibido aplicar gradientes decorativos rosa, roxo ou azul em cartões, listas de questões ou wrappers de página.
   - **80% Mínimo:** Superfície branca pura (`#FFFFFF`) e neutro polar (`#F7F7F7`).
   - **15% Máximo:** Bordas estruturais (`#E5E5E5`) e fundos pálidos pedagógicos (`#DBF8C5`, `#DDF4FF`, `#FFDFE0`).
   - **5% Máximo:** Acentos de alta saturação (`#58CC02`, `#1CB0F6`, `#FF9600`, `#FF4B4B`, `#FFC800`, `#CE82FF`, `#FF6FAE`) reservados exclusivamente para o botão principal, nó ativo da trilha e diagnósticos imediatos.

3. **Orçamento de Tela e Badges:**
   - Máximo de 3 cartões no painel lateral direito da Trilha.
   - Máximo de 2 selos (badges) por linha ou cartão.
   - Telas cotidianas não podem exibir mais de 4 a 7 blocos funcionais concorrentes (Lei de Miller & Carga Cognitiva Extrínseca). Métricas secundárias pertencem a popovers, gavetas recolhíveis ou à visão Progresso.

4. **Único CTA Primário:**
   - Proibido renderizar dois ou mais botões verdes (`#58CC02`) competindo na mesma dobra de visualização.
   - Apenas a ação principal de avanço pedagógico recebe `#58CC02`. Ações secundárias utilizam botões neutros brancos com borda sólida ou azuis informativos (`#1CB0F6`).

5. **Isolamento Tipográfico:**
   - Proibido usar fontes arredondadas (Nunito / Varela Round) em textos longos de leitura de teoria, enunciados ou fórmulas KaTeX.
   - Títulos, contadores numéricos de ofensiva e botões táteis em caixa alta usam a família arredondada (`Nunito`, `Varela Round`, `DIN Round Pro`, sans-serif em peso 800).
   - Corpo de texto, apostilas, alternativas e notas usam exclusivamente `Inter` (15–18px, entrelinha 1.5–1.65, largura travada em `max-width: 68ch`).
   - Fórmulas matemáticas usam KaTeX com overflow horizontal limpo. Códigos e normas usam `JetBrains Mono`.

6. **Aninhamento Zero:**
   - Proibido colocar `DuoCard` dentro de `DuoCard` (cartões com bordas grossas dentro de outros cartões).
   - Subdivisões internas de um cartão usam apenas fundo sutil `#F7F7F7` sem borda externa adicional ou divisória sutil `border-t-2 border-[#E5E5E5]`.

7. **Proteção de Área Útil no iPad (Ergonomia Apple Pencil):**
   - Proibido manter barra fixa superior somada a menu fixo inferior e caixas de IA abertas por padrão na Lousa.
   - A Lousa técnica opera em Modo Foco Zero-Chrome ocupando 90%+ da tela, com uma única paleta flutuante arrastável (`FloatingPencilDock`, estilo `PKToolPicker`) e o Tutor IA em gaveta lateral recolhível por padrão.

8. **Blindagem de Motor Psicométrico e Testes:**
   - Proibido alterar contratos ou assinaturas matemáticas em `psychometrics.ts`, nos geradores de dados de currículo/questões ou em `storage.ts` por conveniência visual.
   - Toda refatoração deve manter 100% da suíte de testes Vitest aprovada (`npm test`).

---

## 2. Tokens de Design Canônicos

### Paleta Semântica
```css
/* Core Neutrals */
--color-sml-canvas: #ffffff;
--color-sml-subtle: #f7f7f7;
--color-sml-inset: #e5e5e5;
--color-sml-border: #e5e5e5;
--color-sml-border-strong: #afafaf;
--color-sml-ink: #3c3c3c;
--color-sml-ink-display: #042c60;
--color-sml-ink-muted: #777777;
--color-sml-ink-disabled: #afafaf;

/* Learning Semantics */
--color-sml-instructive: #58cc02;
--color-sml-instructive-hover: #89e219;
--color-sml-instructive-deep: #58a700;
--color-sml-instructive-pale: #dbf8c5;

--color-sml-info: #1cb0f6;
--color-sml-info-deep: #1899d6;
--color-sml-info-pale: #ddf4ff;

--color-sml-critical: #ff4b4b;
--color-sml-critical-deep: #cc3b3b;
--color-sml-critical-pale: #ffdfe0;

/* Gamification & Kirby */
--color-sml-streak: #ff9600;
--color-sml-streak-deep: #cc7a00;
--color-sml-mastery: #ffc800;
--color-sml-mastery-deep: #e5a400;
--color-sml-kirby-gem: #ce82ff;
--color-sml-kirby-gem-deep: #a560d4;
--color-sml-kirby-rose: #ff6fae;
--color-sml-kirby-rose-deep: #d94d8b;
```

---

## 3. Os 5 Destinos Canônicos da Interface
1. **Trilha (Início):** Caminho linear estilo Duolingo em coluna central de 320px, UnitBanner com botão Guia, nós 80×72px táteis e painel lateral direito estritamente limitado a 3 cartões.
2. **Apostilas:** Leitura editorial de alta legibilidade em Inter travada em 68ch sobre `#FFFFFF`, controle segmentado dos 4 Degraus (1 por vez), Split-View 50/50 com lousa no iPad, gaveta lateral de vídeos/compêndio e impressão PDF A4.
3. **Praticar:** Lobby 2×2 (Escada de Questões, Revisões FSRS-5, Caderno de Erros, Flashcards + Simulados) levando a um Executor Zero-Chrome com 1 questão por tela, ChoiceTile e FeedbackSheet deslizante com diagnóstico de erro triplo.
4. **Lousa:** Estúdio técnico Apple Pencil a 240Hz em tela cheia com FloatingPencilDock arrastável, rejeição de palma e gaveta deslizante para o Tutor IA Ollama.
5. **Progresso:** Central consolidada em 4 sub-abas: Domínio BKT/TRI, Cofre de Vales do Casal, Loja de Ofensiva e Sistema & Backup.
