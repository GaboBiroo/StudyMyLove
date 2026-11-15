import type { Microtopic } from '../types/study';

export type CognitiveStepLevel = 1 | 2 | 3 | 4;

export interface WorkedExampleStep {
  stepNumber: number;
  title: string;
  explanation: string;
  formulaOrMath?: string;
}

export interface FriendlyWorkedExample {
  title: string;
  contextBadge: string;
  problemStatement: string;
  givenData: string[];
  steps: WorkedExampleStep[];
  finalAnswer: string;
  takeawayTip: string;
}

export interface FriendlyApostilaChapter {
  stepLevel: CognitiveStepLevel;
  badge: string;
  title: string;
  subtitle: string;
  readingMinutes: number;
  warmIntroMarkdown: string;
  realWorldAnalogy: {
    title: string;
    analogyText: string;
    petrobrasConnection: string;
  };
  simpleConcepts: Array<{
    term: string;
    plainMeaning: string;
    unitHint: string;
  }>;
  workedExample?: FriendlyWorkedExample;
  examShortcutChecklist?: string[];
}

export interface FriendlyApostilaBook {
  microtopicId: string;
  code: string;
  bookTitle: string;
  friendlyTagline: string;
  totalEstimatedPages: number;
  chapters: FriendlyApostilaChapter[];
  oneMinuteSummary: string[];
}

interface CustomApostilaSeed {
  analogyTitle: string;
  analogyText: string;
  petrobrasConnection: string;
  warmIntro: string;
  concepts: Array<{ term: string; plainMeaning: string; unitHint: string }>;
  workedExample: FriendlyWorkedExample;
  shortcuts: string[];
}

const CUSTOM_SEEDS_BY_ID: Record<string, CustomApostilaSeed> = {
  'mec-01': {
    analogyTitle: 'A Conta Bancária da Energia & O Imposto da Natureza',
    analogyText:
      'Pense na **1ª Lei da Termodinâmica** como o extrato bancário de um sistema: a energia que entra como calor ($Q$) menos o trabalho que o sistema realiza ($W$) é exatamente o que fica guardado lá dentro ($\Delta U$). Nenhuma energia surge do nada! Já a **2ª Lei (Entropia e Exergia)** diz que toda conversão cobra uma "taxa de desperdício" em forma de atrito ou calor espalhado: a **Exergia** é justamente a parte "nobre" da energia que você realmente consegue transformar em trabalho útil no eixo.',
    petrobrasConnection:
      'Nas plataformas offshore e refinarias da Petrobras, compressores de gás e turbinas a vapor consomem megawatts. Calcular o balanço de entalpia ($h$) e a eficiência isentrópica diz exatamente quanto combustível está virando potência útil.',
    warmIntro:
      'Bem-vinda de volta à Termodinâmica, Thaisa! Esqueça por um instante aquelas tabelas gigantes da faculdade. Antes de qualquer equação, a Termodinâmica responde a apenas duas perguntas muito simples: **(1) Para onde foi a energia?** e **(2) Qual é o limite máximo de trabalho que consigo extrair dessa máquina?** Vamos construir isso do absoluto zero, passo a passo.',
    concepts: [
      {
        term: 'Entalpia (h)',
        plainMeaning:
          'É a energia total que um fluido carrega quando está escoando por uma tubulação (energia interna + trabalho de empurrar o fluido).',
        unitHint: 'kJ/kg (quilojoules por cada 1 kg de fluido)',
      },
      {
        term: 'Processo Isentrópico (s = constante)',
        plainMeaning:
          'É o "sonho perfeito" do engenheiro: uma compressão ou expansão sem atrito e sem troca de calor com o ambiente.',
        unitHint: 'Serve como referência 100% ideal para comparar com a máquina real',
      },
      {
        term: 'Exergia (Disponibilidade)',
        plainMeaning:
          'O máximo de trabalho útil que um fluido quente/pressurizado pode entregar antes de empatar com o ambiente ($T_0, P_0$).',
        unitHint: 'kJ/kg — sempre diminui quando há irreversibilidades',
      },
    ],
    workedExample: {
      title: 'Potência de uma Turbina a Vapor Simples (Sem Susto!)',
      contextBadge: 'Exemplo Guiado Passo a Passo',
      problemStatement:
        'O vapor entra em uma turbina bem isolada ($Q = 0$) com entalpia $h_1 = 3200\\text{ kJ/kg}$ e sai mais frio com entalpia $h_2 = 2400\\text{ kJ/kg}$. Sabendo que passam $\\dot{m} = 5\\text{ kg/s}$ de vapor, qual é a potência gerada pela turbina?',
      givenData: [
        'Entalpia na entrada: $h_1 = 3200\\text{ kJ/kg}$',
        'Entalpia na saída: $h_2 = 2400\\text{ kJ/kg}$',
        'Vazão mássica: $\\dot{m} = 5\\text{ kg/s}$',
        'Turbina adiabática (bem isolada): $\\dot{Q} = 0$',
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Descobrir quanto cada 1 kg de vapor entrega de trabalho',
          explanation:
            'Se o vapor entrou com 3200 kJ/kg e saiu com 2400 kJ/kg, a diferença virou trabalho no eixo da turbina:',
          formulaOrMath: 'w = h_1 - h_2 = 3200 - 2400 = 800\\text{ kJ/kg}',
        },
        {
          stepNumber: 2,
          title: 'Multiplicar pela quantidade de vapor que passa por segundo',
          explanation:
            'Cada quilograma entrega 800 kJ. Como passam 5 kg a cada segundo:',
          formulaOrMath:
            '\\dot{W} = \\dot{m} \\cdot (h_1 - h_2) = 5 \\times 800 = 4000\\text{ kJ/s}',
        },
        {
          stepNumber: 3,
          title: 'Converter as unidades para Quilowatt ou Megawatt',
          explanation:
            'Lembrete amigo: $1\\text{ kJ/s}$ é exatamente igual a $1\\text{ kW}$!',
          formulaOrMath: '\\dot{W} = 4000\\text{ kW} = 4,0\\text{ MW}',
        },
      ],
      finalAnswer: 'A turbina gera 4.000 kW (ou 4,0 MW) de potência no eixo.',
      takeawayTip:
        'Viu como é direto? Em 90% das questões básicas de turbina ou compressor, basta fazer a diferença de entalpias $(h_1 - h_2)$ e multiplicar pela vazão mássica!',
    },
    shortcuts: [
      'Turbina gera trabalho: na máquina real você recebe MENOS do que o ideal ($w_{\\text{real}} = \\eta_T \\cdot w_s$).',
      'Compressor/Bomba consome trabalho: na máquina real você gasta MAIS do que o ideal ($w_{\\text{real}} = w_s / \\eta_C$).',
      'Válvula de estrangulamento (expansão em geladeira): a entalpia antes é igual à entalpia depois ($h_1 = h_2$), mas a entropia sobe!',
    ],
  },
  'mec-06': {
    analogyTitle: 'Puxar, Apertar e Torcer um Giz Escolar',
    analogyText:
      'Imagine segurar um pedaço de giz ou uma barra de chocolate. Quando você puxa nas pontas, cria **tensão normal ($\\sigma$)** — ela tenta afastar os átomos. Quando você desliza uma mão contra a outra como uma tesoura, cria **tensão de cisalhamento ($\\tau$)**. O **Círculo de Mohr** nada mais é do que uma "bússola gráfica" que mostra qual é a inclinação exata onde essas tensões ficam máximas antes da peça trincar!',
    petrobrasConnection:
      'Em dutos submarinos e vasos de pressão da Petrobras, a parede de aço sofre pressão interna e força axial ao mesmo tempo. Os critérios de **Tresca** e **von Mises** garantem que o aço trabalhe longe do escoamento plástico.',
    warmIntro:
      'Resistência dos Materiais é uma das matérias mais bonitas da Engenharia Mecânica quando a gente enxerga o que está acontecendo fisicamente. Vamos começar do conceito mais básico de tensão ($F/A$) até montar o Círculo de Mohr como se fosse uma receita de bolo tranquila.',
    concepts: [
      {
        term: 'Tensão Normal (σ)',
        plainMeaning:
          'Força perpendicular dividida pela área da seção. Positiva quando puxa (tração) e negativa quando aperta (compressão).',
        unitHint: 'MPa (1 MPa = 1 N/mm²)',
      },
      {
        term: 'Tensão de Cisalhamento (τ)',
        plainMeaning:
          'Força que age "raspando" paralela à superfície, como uma tesoura cortando papel ou um eixo sendo torcido.',
        unitHint: 'MPa (Megapascal)',
      },
      {
        term: 'Critério de von Mises',
        plainMeaning:
          'Transforma várias tensões combinadas ($\sigma_x, \sigma_y, \tau_{xy}$) em um único número equivalente ($\sigma_{VM}$) para comparar com o limite de escoamento do aço ($S_y$).',
        unitHint: 'Seguro quando σ_VM ≤ S_y / FS',
      },
    ],
    workedExample: {
      title: 'Cisalhamento p/ Cisalhamento Puro & von Mises de Cabeça!',
      contextBadge: 'Exemplo Guiado Passo a Passo',
      problemStatement:
        'Um eixo de aço com limite de escoamento $S_y = 300\\text{ MPa}$ está submetido apenas a uma tensão de cisalhamento puro $\\tau_{xy} = 100\\text{ MPa}$ (sem tração: $\\sigma_x = \\sigma_y = 0$). Qual é a tensão equivalente de von Mises e o fator de segurança?',
      givenData: [
        'Tensões normais: $\\sigma_x = 0$ e $\\sigma_y = 0$',
        'Cisalhamento atuante: $\\tau_{xy} = 100\\text{ MPa}$',
        'Limite de escoamento do material: $S_y = 300\\text{ MPa}$',
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Escrever a fórmula amigável de von Mises no plano',
          explanation:
            'Para o estado plano, a tensão de von Mises combina as tensões normais e 3 vezes o quadrado do cisalhamento:',
          formulaOrMath:
            '\\sigma_{VM} = \\sqrt{\\sigma_x^2 - \\sigma_x\\sigma_y + \\sigma_y^2 + 3\\tau_{xy}^2}',
        },
        {
          stepNumber: 2,
          title: 'Zerar o que não existe e calcular a raiz',
          explanation:
            'Como $\\sigma_x = 0$ e $\\sigma_y = 0$, sobra apenas o termo do cisalhamento:',
          formulaOrMath:
            '\\sigma_{VM} = \\sqrt{3 \\cdot 100^2} = 100\\sqrt{3} \\approx 173,2\\text{ MPa}',
        },
        {
          stepNumber: 3,
          title: 'Calcular o Fator de Segurança (FS)',
          explanation:
            'Basta dividir o que o aço aguenta ($300\\text{ MPa}$) pelo que está atuando ($173,2\\text{ MPa}$):',
          formulaOrMath: 'FS = \\frac{300}{100\\sqrt{3}} = \\sqrt{3} \\approx 1,73',
        },
      ],
      finalAnswer:
        'A tensão de von Mises é 173,2 MPa e o Fator de Segurança é 1,73 (peça segura!).',
      takeawayTip:
        'Guarde esse atalho de ouro para provas: em cisalhamento puro, von Mises vale sempre $\\tau\\sqrt{3}$ e Tresca vale sempre $2\\tau$!',
    },
    shortcuts: [
      'Centro do Círculo de Mohr é sempre a média das normais: $\\sigma_{med} = (\\sigma_x + \\sigma_y)/2$.',
      'Raio do Círculo de Mohr é a hipotenusa: $R = \\sqrt{[(\\sigma_x - \\sigma_y)/2]^2 + \\tau_{xy}^2}$ (e $R$ já é o $\\tau_{\\max}$ no plano!).',
      'Se a questão falar em "Critério de Tresca", basta fazer $\\sigma_1 - \\sigma_3 \\le S_y$.',
    ],
  },
  'ele-02': {
    analogyTitle: 'A Caixa d’Água, a Mangueira e a Roda d’Água (Circuitos CA/CC)',
    analogyText:
      'Em Circuitos Elétricos, a **Tensão ($V$)** é como a altura da caixa d’água (a pressão que empurra), a **Corrente ($I$)** é a vazão de água passando pelo cano, e a **Resistência ($R$)** é um aperto no cano. Na corrente alternada (CA), além da resistência que esquenta (Potência Ativa $P$ em Watts), existem o indutor e o capacitor, que funcionam como molas guardando e devolvendo energia magnética/elétrica (Potência Reativa $Q$ em VAr).',
    petrobrasConnection:
      'Todas as plataformas e refinarias operam com redes trifásicas em $13,8\\text{ kV}$, $4,16\\text{ kV}$ e $480\\text{ V}$. Entender a relação entre tensão de linha ($V_L = \\sqrt{3}V_F$) e fator de potência ($\cos\\varphi$) é a base de qualquer questão de elétrica.',
    warmIntro:
      'Circuitos Elétricos parece cheio de números complexos, mas na essência tudo nasce da boa e velha **Lei de Ohm ($V = R \\cdot I$)** e do **Triângulo de Potências**. Vamos revisar desde a intuição básica até os sistemas trifásicos equilibrados sem complicação!',
    concepts: [
      {
        term: 'Lei de Ohm & Impedância (Z)',
        plainMeaning:
          'É a oposição total à passagem da corrente. Em CC é apenas $R$; em CA é $Z = R + jX$ (combinação de resistência e reatância).',
        unitHint: 'Ohms (Ω) — V = Z · I',
      },
      {
        term: 'Potência Ativa (P) vs. Reativa (Q)',
        plainMeaning:
          '$P$ (Watts) é a potência que realmente gira o motor e ilumina; $Q$ (VAr) é a potência que mantém o campo magnético vivo nos motores e transformadores.',
        unitHint: 'P em kW | Q em kVAr | Aparente S em kVA',
      },
      {
        term: 'Fator de Potência (FP = cos φ)',
        plainMeaning:
          'Mede a eficiência do uso da rede: é a razão $P / S$. Quanto mais próximo de 1,0, menos corrente "à toa" circula nos cabos.',
        unitHint: 'Adimensional (0 a 1) — norma exige tipicamente ≥ 0,92',
      },
    ],
    workedExample: {
      title: 'Triângulo de Potências e Corrente Trifásica Passo a Passo',
      contextBadge: 'Exemplo Guiado Passo a Passo',
      problemStatement:
        'Um motor elétrico trifásico ligado em $V_L = 380\\text{ V}$ consome uma potência aparente $S = 66\\text{ kVA}$ com fator de potência $\\cos\\varphi = 0,80$ atrasado. Qual é a potência ativa $P$ em kW e a corrente de linha aproximada? (Use $\\sqrt{3} \\approx 1,73$).',
      givenData: [
        'Tensão de linha: $V_L = 380\\text{ V}$',
        'Potência aparente trifásica: $S = 66\\text{ kVA} = 66.000\\text{ VA}$',
        'Fator de potência: $\\cos\\varphi = 0,80$',
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Encontrar a Potência Ativa (P) usando o Fator de Potência',
          explanation:
            'A potência ativa que realiza trabalho é simplesmente a aparente multiplicada pelo $\\cos\\varphi$:',
          formulaOrMath: 'P = S \\cdot \\cos\\varphi = 66 \\times 0,80 = 52,8\\text{ kW}',
        },
        {
          stepNumber: 2,
          title: 'Encontrar a Potência Reativa (Q) pelo triângulo 3-4-5',
          explanation:
            'Dica clássica: quando $\\cos\\varphi = 0,80$, o $\\sin\\varphi$ vale sempre $0,60$!',
          formulaOrMath:
            'Q = S \\cdot \\sin\\varphi = 66 \\times 0,60 = 39,6\\text{ kVAr}',
        },
        {
          stepNumber: 3,
          title: 'Calcular a corrente que passa no cabo (I_L)',
          explanation:
            'Na fórmula trifásica $S = \\sqrt{3} \\cdot V_L \\cdot I_L$, isolamos a corrente $I_L$:',
          formulaOrMath:
            'I_L = \\frac{S}{\\sqrt{3} \\cdot V_L} = \\frac{66.000}{1,73 \\times 380} \\approx \\frac{66.000}{658} \\approx 100\\text{ A}',
        },
      ],
      finalAnswer:
        'O motor consome P = 52,8 kW, Q = 39,6 kVAr e uma corrente de linha de aproximadamente 100 A.',
      takeawayTip:
        'A dupla $\\cos\\varphi = 0,8$ e $\\sin\\varphi = 0,6$ (triângulo pitagórico 3-4-5) aparece em mais da metade das provas da Cesgranrio sem precisar de calculadora!',
    },
    shortcuts: [
      'Ligação Estrela (Y): a corrente de linha é igual à de fase ($I_L = I_F$), mas a tensão de linha é $\\sqrt{3}$ maior ($V_L = \\sqrt{3}V_F$).',
      'Ligação Triângulo ($\\Delta$): a tensão de linha é igual à de fase ($V_L = V_F$), mas a corrente de linha é $\\sqrt{3}$ maior ($I_L = \\sqrt{3}I_F$).',
      'Para corrigir fator de potência de motores (indutivos), instalamos sempre um banco de CAPACITORES em paralelo.',
    ],
  },
};

export function buildFriendlyApostilaForMicrotopic(
  mt: Microtopic
): FriendlyApostilaBook {
  const custom = CUSTOM_SEEDS_BY_ID[mt.id];
  const firstSection = mt.compendium[0];
  const secondSection = mt.compendium[1] ?? mt.compendium[0];
  const firstEq = firstSection?.keyEquations[0];
  const secondEq =
    firstSection?.keyEquations[1] ?? secondSection?.keyEquations[0] ?? firstEq;

  const macroGreeting =
    mt.macroArea === 'mec'
      ? 'Engenharia Mecânica explicada de forma leve, visual e intuitiva'
      : mt.macroArea === 'ele'
        ? 'Engenharia Elétrica traduzida do zero absoluto até o domínio de prova'
        : mt.macroArea === 'multi'
          ? 'Controle, Eletrônica e Matemática com passo a passo tranquilo'
          : 'Base Eliminatória (Português & Inglês Técnico) descomplicada';

  const concepts =
    custom?.concepts ??
    (firstSection?.keyEquations.slice(0, 3).map((eq) => ({
      term: eq.label,
      plainMeaning:
        eq.note ??
        `Relação fundamental de ${mt.title} usada para conectar as grandezas físicas do problema.`,
      unitHint: `Fórmula-base: $${eq.latex}$`,
    })) || [
      {
        term: mt.title,
        plainMeaning: mt.summary,
        unitHint: 'Unidades do Sistema Internacional (SI)',
      },
    ]);

  const workedExample: FriendlyWorkedExample = custom?.workedExample ?? {
    title: `Aplicação Guiada de ${mt.code}: ${firstEq?.label ?? mt.title}`,
    contextBadge: 'Passo a Passo Comentado no Papel',
    problemStatement: `Vamos resolver juntas um problema clássico de **${mt.title}** (${mt.unipOrigin}) aplicando diretamente o conceito de **${firstEq?.label ?? 'equilíbrio fundamental'}** antes de tentar questões difíceis.`,
    givenData: [
      `Tema central: ${mt.title} (${mt.code})`,
      firstEq
        ? `Equação principal de partida: $${firstEq.latex}$`
        : `Resumo físico: ${mt.summary}`,
      ...(mt.norms.length > 0
        ? [`Normas de referência associadas: ${mt.norms.join(', ')}`]
        : ['Unidades convertidas para o Sistema Internacional (SI)']),
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Identificar o fenômeno físico sem pressa',
        explanation: `Ao ler um enunciado de ${mt.title}, primeiro pergunte: qual grandeza está entrando e qual queremos descobrir? Na matéria de ${mt.unipOrigin}, começamos isolando o sistema principal.`,
        formulaOrMath: firstEq?.latex,
      },
      {
        stepNumber: 2,
        title: 'Conferir as unidades e condições de contorno',
        explanation:
          firstEq?.note ??
          'Antes de substituir números, convertemos todas as grandezas para unidades coerentes do SI (evitando misturar kW com W ou MPa com Pa).',
        formulaOrMath: secondEq?.latex,
      },
      {
        stepNumber: 3,
        title: 'Conectar com o que a banca realmente pergunta',
        explanation: `Em provas da Petrobras (${mt.petrobrasAllocation}), após aplicar a relação principal, verifique se a questão pede o valor absoluto, a razão percentual ou a conformidade normativa.`,
      },
    ],
    finalAnswer: `Domínio da estrutura base de ${mt.title} concluído! Agora as questões iniciais ficarão muito mais familiares.`,
    takeawayTip:
      firstSection?.examPitfalls[0] ??
      'Resolva sempre as 5 primeiras questões no filtro "1. Aquecimento Básico" antes de subir para o nível de concurso pesado!',
  };

  const shortcuts =
    custom?.shortcuts ??
    mt.compendium
      .flatMap((c) => c.examPitfalls)
      .slice(0, 4);

  const chapters: FriendlyApostilaChapter[] = [
    {
      stepLevel: 1,
      badge: 'Degrau 1 🌱 • Começando do Zero',
      title: 'Intuição Física & O Que Isso Significa na Vida Real',
      subtitle:
        'Explicação acolhedora e sem fórmulas assustadoras para você retomar o ritmo com confiança',
      readingMinutes: 5,
      warmIntroMarkdown:
        custom?.warmIntro ??
        `Olá, **Thaisa**! Antes de olharmos para qualquer equação da faculdade sobre **${mt.title}**, vamos respirar fundo e entender a ideia central de um jeito super leve.\n\nNa sua graduação (${mt.unipOrigin}), esse tema às vezes é passado rápido demais na lousa. Mas a verdade é que o coração de **${mt.title}** é muito intuitivo: ${mt.summary}`,
      realWorldAnalogy: {
        title:
          custom?.analogyTitle ??
          `Como Enxergar ${mt.title} no Dia a Dia`,
        analogyText:
          custom?.analogyText ??
          `Pense em **${mt.title}** não como matemática abstrata, mas como uma ferramenta prática para prever o comportamento de um sistema real antes de construí-lo ou operá-lo. Quando entendemos quem "empurra" (causa/força motriz) e quem "resiste" (inércia/impedância/perda), todas as fórmulas passam a fazer sentido lógico!`,
        petrobrasConnection:
          custom?.petrobrasConnection ??
          `No edital da Petrobras (**${mt.petrobrasAllocation}**) e em ${mt.generalConcursosRelevance}, esse conhecimento garante a operação segura e eficiente de equipamentos industriais (Incidência: **${mt.incidence}**).`,
      },
      simpleConcepts: concepts,
    },
    {
      stepLevel: 2,
      badge: 'Degrau 2 📖 • Base da Faculdade UNIP',
      title: 'A Estrutura da Matéria & Exemplo Passo a Passo no Papel',
      subtitle:
        'Construindo as fórmulas devagar, entendendo cada letra e acompanhando um exemplo resolvido',
      readingMinutes: 8,
      warmIntroMarkdown:
        firstSection?.contentMarkdown ??
        mt.summary,
      realWorldAnalogy: {
        title: 'Por que fazemos um Exemplo Resolvido primeiro?',
        analogyText:
          'Estudos de neurociência da aprendizagem (Sweller & Harvard) mostram que ver um exemplo resolvido linha por linha antes de tentar sozinha reduz em 70% o cansaço mental e acelera a memória de longo prazo!',
        petrobrasConnection: `Origem na grade: **${mt.unipOrigin}** • Nível de Bloom alvo: **${mt.bloomLevel}**.`,
      },
      simpleConcepts: concepts,
      workedExample,
    },
    {
      stepLevel: 3,
      badge: 'Degrau 3 🎯 • Ponte para Concursos',
      title: 'Receita de Bolo para Questões & Atalhos de Prova',
      subtitle:
        'Como transformar a teoria em pontos garantidos e desviar das pegadinhas clássicas',
      readingMinutes: 6,
      warmIntroMarkdown:
        secondSection && secondSection !== firstSection
          ? secondSection.contentMarkdown
          : `Agora que a base de **${mt.title}** já está clara na sua mente, vamos ver como as bancas transformam esse assunto em questões rápidas de múltipla escolha ou Certo/Errado.`,
      realWorldAnalogy: {
        title: 'Mapa Mental de Resolução em 3 Passos',
        analogyText:
          '1º Sublinhe as grandezas dadas e a unidade pedida na resposta; 2º Identifique qual das equações-chave conecta esses dados em 1 ou 2 linhas; 3º Confira os alertas de pegadinha abaixo antes de marcar!',
        petrobrasConnection:
          mt.norms.length > 0
            ? `Normas técnicas que costumam aparecer junto: **${mt.norms.join(', ')}**.`
            : 'Foco em interpretação física rápida e análise dimensional.',
      },
      simpleConcepts: concepts,
      examShortcutChecklist: shortcuts,
    },
    {
      stepLevel: 4,
      badge: 'Degrau 4 🚀 • Aprofundamento Completo',
      title: 'Compêndio Analítico Completo & Formulário de Alta Performance',
      subtitle:
        'O material denso de referência para consulta avançada quando você já estiver confiante na base',
      readingMinutes: 10,
      warmIntroMarkdown: mt.compendium
        .map((sec) => `### ${sec.title}\n\n${sec.contentMarkdown}`)
        .join('\n\n---\n\n'),
      realWorldAnalogy: {
        title: 'Pronta para o Nível Especialista!',
        analogyText:
          'Este capítulo reúne todas as formulações completas do seu compêndio técnico. Você não precisa decorar tudo de uma vez: consulte-o como sua enciclopédia particular sempre que resolver questões mais desafiadoras.',
        petrobrasConnection: `Cobertura 100% alinhada com ${mt.petrobrasAllocation} e ${mt.generalConcursosRelevance}.`,
      },
      simpleConcepts: concepts,
      examShortcutChecklist: shortcuts,
    },
  ];

  return {
    microtopicId: mt.id,
    code: mt.code,
    bookTitle: `Apostila ${mt.code} — ${mt.title}`,
    friendlyTagline: macroGreeting,
    totalEstimatedPages: 12,
    chapters,
    oneMinuteSummary: [
      `Ideia Central: ${mt.summary}`,
      ...(firstEq ? [`Fórmula nº 1 para lembrar hoje: $${firstEq.latex}$ (${firstEq.label})`] : []),
      ...(secondEq && secondEq !== firstEq
        ? [`Fórmula nº 2 de apoio: $${secondEq.latex}$ (${secondEq.label})`]
        : []),
      ...(shortcuts[0] ? [`Alerta de Ouro: ${shortcuts[0]}`] : []),
    ],
  };
}
