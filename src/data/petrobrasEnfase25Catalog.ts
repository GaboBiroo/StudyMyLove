export interface Enfase25EquationItem {
  label: string;
  latex: string;
  originPrinciple: string;
  derivationSteps: Array<{
    stepTitle: string;
    explanation: string;
    latex: string;
  }>;
  siUnitsNote: string;
  sourceFooter: string;
}

export interface Enfase25SubjectChapter {
  id: string;
  editalNumber: number; // 1..18 for Específicas, 19 = Português, 20 = Inglês
  blockType: 'especifico' | 'geral';
  title: string;
  editalVerbatimText: string;
  notionNote?: string;
  linkedMicrotopicId: string;
  secondaryMicrotopicIds?: string[];
  weekNumber: 1 | 2 | 3 | 4;
  weekdayName: 'Segunda-feira' | 'Terça-feira' | 'Quarta-feira' | 'Quinta-feira' | 'Sexta-feira';
  bookChapterTextMarkdown: string;
  mostImportantPoints: string[];
  coreEquations: Enfase25EquationItem[];
  solvedBookExample: {
    title: string;
    statementMarkdown: string;
    resolutionStepsMarkdown: string[];
    finalAnswer: string;
    sourceFooter: string;
  };
  verifiedBibliographyFooter: string[];
}

export interface FourWeekScheduleDay {
  week: 1 | 2 | 3 | 4;
  weekdayIndex: 0 | 1 | 2 | 3 | 4; // 0 = Segunda .. 4 = Sexta
  weekdayLabel: 'Segunda-feira' | 'Terça-feira' | 'Quarta-feira' | 'Quinta-feira' | 'Sexta-feira';
  subjectTitle: string;
  editalSubjectId?: string;
  linkedMicrotopicId?: string;
  specialAction?: 'simulado-geral' | 'revisao-erros';
  subtitle: string;
}

export const FOUR_WEEK_STUDY_CYCLE: FourWeekScheduleDay[] = [
  // SEMANA 1
  {
    week: 1,
    weekdayIndex: 0,
    weekdayLabel: 'Segunda-feira',
    subjectTitle: '1. Termodinâmica',
    editalSubjectId: 'enf25-01-termodinamica',
    linkedMicrotopicId: 'm-thermo-cycles',
    subtitle: 'Estado, 1ª e 2ª Leis, Gases Perfeitos, Ciclos de Potência e Refrigeração (Livro: Yunus A. Çengel)',
  },
  {
    week: 1,
    weekdayIndex: 1,
    weekdayLabel: 'Terça-feira',
    subjectTitle: '2. Mecânica dos Fluidos',
    editalSubjectId: 'enf25-02-fluidos',
    linkedMicrotopicId: 'm-fluids-ns',
    subtitle: 'Hidrostática, Equações Constitutivas, Semelhança, Tubulações, Bocais e Perdas de Carga',
  },
  {
    week: 1,
    weekdayIndex: 2,
    weekdayLabel: 'Quarta-feira',
    subjectTitle: '3. Transmissão do Calor',
    editalSubjectId: 'enf25-03-calor',
    linkedMicrotopicId: 'm-heat-transfer',
    subtitle: 'Condução (Fourier), Convecção, Radiação e Trocadores de Calor (LMTD e ε-NTU)',
  },
  {
    week: 1,
    weekdayIndex: 3,
    weekdayLabel: 'Quinta-feira',
    subjectTitle: '4. Resistência dos Materiais',
    editalSubjectId: 'enf25-04-resmat',
    linkedMicrotopicId: 'm-solids-mohr',
    subtitle: 'Tração, Flexão, Torção, Diagramas V-M, Inércia, Mohr, Hiperestáticos, Flambagem, Extensômetros e Hooke',
  },
  {
    week: 1,
    weekdayIndex: 4,
    weekdayLabel: 'Sexta-feira',
    subjectTitle: '6. Fundamentos da Dinâmica',
    editalSubjectId: 'enf25-06-dinamica',
    linkedMicrotopicId: 'm-dynamics-rigid',
    subtitle: 'Dinâmica das Partículas, Sistemas de Partículas e Dinâmica de Corpos Rígidos',
  },

  // SEMANA 2
  {
    week: 2,
    weekdayIndex: 0,
    weekdayLabel: 'Segunda-feira',
    subjectTitle: '7. Vibrações Mecânicas',
    editalSubjectId: 'enf25-07-vibracoes',
    linkedMicrotopicId: 'm-vib-mdof',
    subtitle: '1 GDL (Livre, Forçada, Transiente, Amortecida), Múltiplos GDL (Modos Naturais) e Transdutores',
  },
  {
    week: 2,
    weekdayIndex: 1,
    weekdayLabel: 'Terça-feira',
    subjectTitle: '5. Elementos de Máquinas',
    editalSubjectId: 'enf25-05-elementos',
    linkedMicrotopicId: 'm-solids-torsion',
    subtitle: 'Dimensionamento de Eixos, Engrenagens, Mancais (Rolamento L10 e Deslizamento) e Fadiga',
  },
  {
    week: 2,
    weekdayIndex: 2,
    weekdayLabel: 'Quarta-feira',
    subjectTitle: '8. Máquinas de Fluxo',
    editalSubjectId: 'enf25-08-maquinas-fluxo',
    linkedMicrotopicId: 'm-turbo-pumps',
    subtitle: 'Bombas Centrífugas e Deslocamento Positivo, Compressores (Alternativos, Centrífugos, Axiais) e Turbinas',
  },
  {
    week: 2,
    weekdayIndex: 3,
    weekdayLabel: 'Quinta-feira',
    subjectTitle: '10. Ciclos de Geração de Potência',
    editalSubjectId: 'enf25-10-ciclos-potencia',
    linkedMicrotopicId: 'm-thermo-rankine',
    subtitle: 'Rankine e Brayton Conceituais, Balanço Energético, Fatores de Perda e Equipamentos Auxiliares',
  },
  {
    week: 2,
    weekdayIndex: 4,
    weekdayLabel: 'Sexta-feira',
    subjectTitle: '9. Motores de Combustão Interna',
    editalSubjectId: 'enf25-09-mci',
    linkedMicrotopicId: 'm-ic-engines',
    subtitle: 'Otto e Diesel, P×V e P×Ângulo, 2T vs 4T, ICE vs ICO, Cilindrada, Potências, CEC e Óleo Lubrificante',
  },

  // SEMANA 3
  {
    week: 3,
    weekdayIndex: 0,
    weekdayLabel: 'Segunda-feira',
    subjectTitle: '13. Metalurgia',
    editalSubjectId: 'enf25-13-metalurgia',
    linkedMicrotopicId: 'm-materials-fe',
    subtitle: 'Estrutura Cristalina, Propriedades Mecânicas, Diagrama Fe-Fe₃C, Tratamentos Térmicos e Tenacidade',
  },
  {
    week: 3,
    weekdayIndex: 1,
    weekdayLabel: 'Terça-feira',
    subjectTitle: '12. Seleção de Materiais',
    editalSubjectId: 'enf25-12-selecao-materiais',
    linkedMicrotopicId: 'm-materials-fe',
    subtitle: 'Fatores de Seleção, Materiais Metálicos e Não-Metálicos de Uso Industrial e Indicações',
  },
  {
    week: 3,
    weekdayIndex: 2,
    weekdayLabel: 'Quarta-feira',
    subjectTitle: '11. Corrosão',
    editalSubjectId: 'enf25-11-corrosao',
    linkedMicrotopicId: 'm-materials-fe',
    subtitle: 'Corrosão Química e Eletroquímica, Pilhas Galvânicas, Passivação e Proteção Anticorrosiva',
  },
  {
    week: 3,
    weekdayIndex: 3,
    weekdayLabel: 'Quinta-feira',
    subjectTitle: '14. Processos de Fabricação Mecânica',
    editalSubjectId: 'enf25-14-fabricacao',
    linkedMicrotopicId: 'm-mfg-welding',
    subtitle: 'Conformação Mecânica, Torneamento, Fresamento, Furação e Retífica',
  },
  {
    week: 3,
    weekdayIndex: 4,
    weekdayLabel: 'Sexta-feira',
    subjectTitle: '15. Soldagem',
    editalSubjectId: 'enf25-15-soldagem',
    linkedMicrotopicId: 'm-mfg-welding',
    subtitle: 'Ciclo Térmico, Pré/Pós-aquecimento, Fissuração a Quente, Decoesão Interlamelar, SMAW, TIG, MIG/MAG e SAW',
  },

  // SEMANA 4
  {
    week: 4,
    weekdayIndex: 0,
    weekdayLabel: 'Segunda-feira',
    subjectTitle: '17. Eletrotécnica',
    editalSubjectId: 'enf25-17-eletrotecnica',
    linkedMicrotopicId: 'e-mach-mit',
    subtitle: 'Princípios de Funcionamento de Geradores e Motores Elétricos (CC, Síncronos e Indução Trifásicos)',
  },
  {
    week: 4,
    weekdayIndex: 1,
    weekdayLabel: 'Terça-feira',
    subjectTitle: '18. Segurança do Trabalho e Meio Ambiente',
    editalSubjectId: 'enf25-18-seguranca',
    linkedMicrotopicId: 'm-equip-nr13',
    subtitle: 'Normas Regulamentadoras sobre EPI (NR-06), PPRA/PGR, Máquinas e Equipamentos (NR-12/NR-13) e Periculosidade (NR-16)',
  },
  {
    week: 4,
    weekdayIndex: 2,
    weekdayLabel: 'Quarta-feira',
    subjectTitle: '16. Estatística e Probabilidade em Engenharia',
    editalSubjectId: 'enf25-16-estatistica',
    linkedMicrotopicId: 'm-maint-reliability',
    subtitle: 'Média, Variância, Probabilidade Condicional, Bayes, Distribuições Normal/Binomial/Poisson/Weibull e Confiabilidade',
  },
  {
    week: 4,
    weekdayIndex: 3,
    weekdayLabel: 'Quinta-feira',
    subjectTitle: 'Simulado Geral Petrobras (Misturado)',
    specialAction: 'simulado-geral',
    subtitle: 'Prova Objetiva Completa: 20 Questões Gerais (10 Português + 10 Inglês) + 50 Questões Específicas Ênfase 25',
  },
  {
    week: 4,
    weekdayIndex: 4,
    weekdayLabel: 'Sexta-feira',
    subjectTitle: 'Revisão de Erros da Semana',
    specialAction: 'revisao-erros',
    linkedMicrotopicId: 'm-thermo-cycles',
    subtitle: 'Caderno TEC filtrado nas questões erradas e marcadas para consolidar 100% dos pontos fracos',
  },
];

export const PETROBRAS_ENFASE25_SUBJECTS: Enfase25SubjectChapter[] = [
  {
    id: 'enf25-01-termodinamica',
    editalNumber: 1,
    blockType: 'especifico',
    title: '1. Termodinâmica',
    editalVerbatimText:
      'Estado termodinâmico e propriedades termodinâmicas. Primeira Lei e a conservação de energia. Segunda Lei aplicada a ciclos e processos. Gases perfeitos. Ciclos teóricos de geração de potência e refrigeração.',
    notionNote: 'Livro base: Termodinâmica — Yunus A. Çengel & Michael A. Boles.',
    linkedMicrotopicId: 'm-thermo-cycles',
    secondaryMicrotopicIds: ['m-thermo-rankine', 'm-ic-engines'],
    weekNumber: 1,
    weekdayName: 'Segunda-feira',
    bookChapterTextMarkdown: `### 1.1 Estado Termodinâmico, Propriedades e Postulado de Estado
Um **estado termodinâmico** é a condição macroscópica de equilíbrio de uma substância, descrita por suas **propriedades intensivas** (independentes da massa, como pressão $P$, temperatura $T$, volume específico $v$, energia interna específica $u$, entalpia específica $h = u + Pv$ e entropia específica $s$) e **extensivas** (proporcionais à massa, como $V, U, H, S$). Pelo **Postulado de Estado** para substâncias compressíveis simples, o estado é completamente fixado por **duas propriedades intensivas independentes** (ex.: $P$ e $T$ na região de vapor superaquecido; $P$ e título $x = m_{\\text{vapor}}/m_{\\text{total}}$ dentro do domo de saturação líquido-vapor, onde $P$ e $T$ são dependentes).

### 1.2 Primeira Lei da Termodinâmica (Sistemas Fechados e Volumes de Controle)
Em um **sistema fechado** (massa de controle fixa), a variação de energia total deve-se ao calor transferido através da fronteira ($Q$) menos o trabalho realizado pelo sistema ($W = \\int P\\,dV + W_{\\text{eixo/elét}}$): $\\Delta U + \\Delta EC + \\Delta EP = Q - W$. Em **volumes de controle** em regime permanente (turbinas, compressores, bombas, bocais, válvulas e trocadores de calor), a soma da energia interna $u$ com o trabalho de fluxo $Pv$ define a **entalpia** $h = u + Pv$, resultando em $\\dot{Q}_{vc} - \\dot{W}_{vc} = \\sum \\dot{m}_s (h_s + V_s^2/2 + gz_s) - \\sum \\dot{m}_e (h_e + V_e^2/2 + gz_e)$.

### 1.3 Gases Perfeitos e Transformações Politrópicas
Para um gás ideal, $Pv = RT$ (com $R = R_u / M$, onde $R_u = 8{,}314\\text{ kJ/(kmol}\\cdot\\text{K)}$), a energia interna e a entalpia dependem exclusivamente da temperatura ($du = c_v\\,dT$, $dh = c_p\\,dT$), valendo a **Relação de Mayer** $c_p - c_v = R$ e a razão de calores específicos $k = c_p / c_v$. Em processos isentrópicos ($s = \\text{constante}$, reversíveis e adiabáticos) com calores específicos constantes, $P v^k = \\text{cte}$ e $T_2/T_1 = (P_2/P_1)^{(k-1)/k} = (v_1/v_2)^{k-1}$.

### 1.4 Segunda Lei da Termodinâmica, Entropia e Ciclos de Carnot
Pelos enunciados de **Kelvin-Planck** (nenhuma máquina térmica pode converter 100% do calor absorvido em trabalho líquido em um ciclo) e de **Clausius** (calor não flui espontaneamente de um corpo frio para um corpo quente sem insumo de trabalho), estabelece-se a **Desigualdade de Clausius** $\\oint \\delta Q / T \\le 0$ e a propriedade **Entropia** ($ds \\ge \\delta q / T$). O rendimento máximo de qualquer ciclo de potência operando entre $T_H$ e $T_L$ (em Kelvin) é o **Rendimento de Carnot** $\\eta_{\\text{Carnot}} = 1 - T_L / T_H$, e para ciclos de refrigeração $\\text{COP}_{R,\\text{Carnot}} = T_L / (T_H - T_L)$.`,
    mostImportantPoints: [
      'Dentro do domo de saturação (mistura líquido + vapor), pressão e temperatura NÃO são independentes: para fixar o estado exige-se o título x = (v - vf)/(vg - vf) = (h - hf)/hfg.',
      'No estrangulamento adiabático em válvulas de expansão ou redutoras de pressão (processo de Joule-Thomson), a entalpia permanece constante (h1 = h2), mas a entropia aumenta (s2 > s1).',
      'Em qualquer cálculo envolvendo a 2ª Lei (Carnot, entropia, exergia ou equação dos gases ideais Pv = RT), a temperatura DEVE estar em Kelvin (K = °C + 273,15).',
      'Para bombas de calor e refrigeradores vale sempre a identidade da 1ª Lei: COP_BC = COP_R + 1.',
    ],
    coreEquations: [
      {
        label: '1ª Lei em Regime Permanente (Volume de Controle)',
        latex: String.raw`\dot{Q}_{vc} - \dot{W}_{vc} = \dot{m}\left[(h_2 - h_1) + \frac{V_2^2 - V_1^2}{2} + g(z_2 - z_1)\right]`,
        originPrinciple: 'Conservação da Energia + Definição de Entalpia h = u + Pv.',
        derivationSteps: [
          {
            stepTitle: '1. Soma da Energia Interna com o Trabalho de Fluxo',
            explanation: 'O fluido ao entrar no volume de controle traz energia interna u1 e recebe trabalho de empurrão P1·v1 da massa a montante, totalizando h1 = u1 + P1·v1:',
            latex: String.raw`e_{\text{fluxo}} = u + Pv + \frac{V^2}{2} + gz = h + \frac{V^2}{2} + gz`,
          },
          {
            stepTitle: '2. Regime Permanente (dE_vc/dt = 0)',
            explanation: 'Igualando a taxa de energia que entra à taxa que sai para uma única corrente de vazão mássica m_dot:',
            latex: String.raw`\dot{Q}_{vc} - \dot{W}_{vc} = \dot{m}\left[(h_2 - h_1) + \frac{V_2^2 - V_1^2}{2} + g(z_2 - z_1)\right]`,
          },
        ],
        siUnitsNote: 'Atenção: (V2² - V1²)/2 em m²/s² deve ser dividido por 1000 para ser somado a (h2 - h1) em kJ/kg!',
        sourceFooter: 'ÇENGEL, Y. A.; BOLES, M. A. Termodinâmica, 9ª ed., McGraw-Hill, Cap. 5, p. 228.',
      },
      {
        label: 'Variação de Entropia de Gás Ideal (Relação T ds)',
        latex: String.raw`s_2 - s_1 = c_p \ln\left(\frac{T_2}{T_1}\right) - R \ln\left(\frac{P_2}{P_1}\right) = c_v \ln\left(\frac{T_2}{T_1}\right) + R \ln\left(\frac{v_2}{v_1}\right)`,
        originPrinciple: 'Equações fundamentais de Gibbs (T ds = dh - v dP e T ds = du + P dv).',
        derivationSteps: [
          {
            stepTitle: '1. Divisão da Equação de Gibbs por T',
            explanation: 'De T ds = dh - v dP, dividimos por T e substituímos dh = c_p dT e v/T = R/P:',
            latex: String.raw`ds = \frac{dh}{T} - \frac{v}{T}dP = c_p\frac{dT}{T} - R\frac{dP}{P}`,
          },
          {
            stepTitle: '2. Integração Definida de 1 a 2 (Calores Específicos Constantes)',
            explanation: 'Integrando ambos os termos entre os estados 1 e 2:',
            latex: String.raw`s_2 - s_1 = c_p \ln\left(\frac{T_2}{T_1}\right) - R \ln\left(\frac{P_2}{P_1}\right)`,
          },
        ],
        siUnitsNote: 'Quando s2 = s1 (processo isentrópico), obtém-se T2/T1 = (P2/P1)^{(k-1)/k}.',
        sourceFooter: 'ÇENGEL, Y. A.; BOLES, M. A. Termodinâmica, 9ª ed., McGraw-Hill, Cap. 7, Seção 7-8.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de Eficiência de Ciclo de Potência e Limite de Carnot (Padrão Cesgranrio)',
      statementMarkdown:
        'Uma máquina térmica recebe $\\dot{Q}_H = 600\\text{ kW}$ de uma fonte a $T_H = 900\\text{ K}$ e rejeita calor para um sumidouro a $T_L = 300\\text{ K}$. Sabendo que a potência real produzida pela máquina é $\\dot{W}_{\\text{real}} = 240\\text{ kW}$, determine: (a) o rendimento térmico real $\\eta_{\\text{th}}$; (b) o rendimento máximo de Carnot $\\eta_{\\text{Carnot}}$; e (c) a taxa de geração de entropia $\\dot{S}_{\\text{ger}}$ do ciclo.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Rendimento Real — 1ª Lei):** $\\eta_{\\text{th}} = \\frac{\\dot{W}_{\\text{real}}}{\\dot{Q}_H} = \\frac{240}{600} = 0{,}40 = 40\\%$. O calor rejeitado para a fonte fria é $\\dot{Q}_L = \\dot{Q}_H - \\dot{W}_{\\text{real}} = 600 - 240 = 360\\text{ kW}$.',
        '**Passo 2 (Rendimento Máximo de Carnot — 2ª Lei):** $\\eta_{\\text{Carnot}} = 1 - \\frac{T_L}{T_H} = 1 - \\frac{300}{900} = 1 - 0{,}3333 = 66{,}67\\%$. Como $\\eta_{\\text{th}} < \\eta_{\\text{Carnot}}$, o ciclo é termodinamicamente possível e irreversível.',
        '**Passo 3 (Geração de Entropia no Ciclo):** $\\dot{S}_{\\text{ger}} = \\frac{\\dot{Q}_L}{T_L} - \\frac{\\dot{Q}_H}{T_H} = \\frac{360}{300} - \\frac{600}{900} = 1{,}200 - 0{,}667 = 0{,}533\\text{ kW/K}$.',
      ],
      finalAnswer: 'η_real = 40%, η_Carnot = 66,67% e S_ger = 0,533 kW/K.',
      sourceFooter: 'Baseado em ÇENGEL, Y. A.; BOLES, M. A. Termodinâmica, 9ª ed., McGraw-Hill, Cap. 6 e Cap. 7.',
    },
    verifiedBibliographyFooter: [
      'ÇENGEL, Yunus A.; BOLES, Michael A. Termodinâmica. 9ª ed. Porto Alegre: AMGH / McGraw-Hill, Caps. 1 a 11.',
      'MORAN, Michael J.; SHAPIRO, Howard N. Princípios de Termodinâmica para Engenharia. 8ª ed. Rio de Janeiro: LTC, Caps. 1 a 10.',
      'VAN WYLEN, Gordon J.; SONNTAG, Richard E.; BORGNAKKE, Claus. Fundamentos da Termodinâmica. 8ª ed. São Paulo: Blucher.',
    ],
  },
  {
    id: 'enf25-02-fluidos',
    editalNumber: 2,
    blockType: 'especifico',
    title: '2. Mecânica dos Fluidos',
    editalVerbatimText:
      'Propriedades e natureza dos fluidos. Hidrostática. Equações constitutivas da dinâmica dos fluidos. Análise dimensional e relações de semelhança. Escoamento em tubulações. Noções de escoamento compressível em bocais. Perdas de carga.',
    linkedMicrotopicId: 'm-fluids-ns',
    secondaryMicrotopicIds: ['m-fluids-laval'],
    weekNumber: 1,
    weekdayName: 'Terça-feira',
    bookChapterTextMarkdown: `### 2.1 Natureza dos Fluidos, Viscosidade e Hidrostática
Um **fluido** deforma-se continuamente sob a ação de qualquer tensão de cisalhamento. Em **fluidos newtonianos**, a tensão de cisalhamento é proporcional à taxa de deformação angular: $\\tau = \\mu\\,(du/dy)$ (Lei da Viscosidade de Newton), sendo $\\nu = \\mu / \\rho$ a viscosidade cinemática ($\\text{m}^2/\\text{s}$). Na **Hidrostática** ($\\mathbf{V} = 0$), $\\nabla P = \\rho \\mathbf{g}$, fornecendo a Lei de Stevin ($\\Delta P = \\rho g h$), empuxo de Arquimedes ($E = \\rho_f g V_{\\text{sub}}$) e força sobre superfícies planas submersas $F_R = P_{CG} A = \\rho g h_{CG} A$ aplicada no **Centro de Pressão** ($y_{CP} = y_{CG} + I_{xc}/(y_{CG} A)$, sempre abaixo do centroide).

### 2.2 Equações Constitutivas, Bernoulli, Tubulações e Perdas de Carga
As equações governantes no Volume de Controle (Teorema de Transporte de Reynolds) são **Continuidade** ($\\rho_1 A_1 V_1 = \\rho_2 A_2 V_2$), **Quantidade de Movimento Linear** ($\\sum \\mathbf{F} = \\dot{m}(\\mathbf{V}_2 - \\mathbf{V}_1)$) e **Energia / Bernoulli Generalizada**: $\\frac{P_1}{\\rho g} + \\alpha_1 \\frac{V_1^2}{2g} + z_1 + H_B = \\frac{P_2}{\\rho g} + \\alpha_2 \\frac{V_2^2}{2g} + z_2 + h_f + h_m$. A **perda de carga distribuída** segue a Equação de Darcy-Weisbach $h_f = f (L/D) (V^2/2g)$ (com $f = 64/\\text{Re}$ no regime laminar $\\text{Re} < 2300$, ou Diagrama de Moody / Colebrook-White no turbulento) e as perdas localizadas somam $h_m = K_L V^2/(2g)$. Para seções não circulares, usa-se o **Diâmetro Hidráulico** $D_h = 4A/\\mathcal{P}$.

### 2.3 Análise Dimensional (Buckingham Π) e Escoamento Compressível em Bocais
Pelo **Teorema Π de Buckingham**, $n$ variáveis com $k$ dimensões primárias reduzem-se a $n - k$ grupos adimensionais: **Reynolds** ($\\text{Re} = \\rho V D / \\mu$, inércia/viscosa), **Froude** ($\\text{Fr} = V / \\sqrt{g L}$, inércia/gravitacional) e **Mach** ($M = V / a$, $a = \\sqrt{kRT}$). Em bocais convergente-divergentes (de Laval), o escoamento só atinge $M > 1$ no trecho divergente se estiver bloqueado na garganta ($M^* = 1$ quando $P/P_0 \\le 0{,}528$ para ar com $k = 1{,}4$).`,
    mostImportantPoints: [
      'A força hidrostática sobre uma comporta plana é FR = γ · h_CG · A, mas atua no Centro de Pressão (sempre ABAIXO do centroide para placas inclinadas/verticais).',
      'Fator de atrito de Darcy f = 64/Re no regime laminar é 4× maior que o fator de Fanning (f_F = 16/Re).',
      'No diagrama de Moody (região totalmente rugosa à direita), f independe de Re e depende apenas de ε/D.',
      'Através de uma onda de choque normal adiabática, T0 (temperatura de estagnação) permanece constante, mas P0 cai devido à irreversibilidade.',
    ],
    coreEquations: [
      {
        label: 'Equação de Darcy-Weisbach (Perda de Carga Distribuída)',
        latex: String.raw`h_f = f \frac{L}{D} \frac{V^2}{2g}`,
        originPrinciple: 'Balanço de Quantidade de Movimento em duto horizontal equilibrando queda de pressão ΔP com tensão cisalhante parietal τ_w.',
        derivationSteps: [
          {
            stepTitle: '1. Equilíbrio de Forças no Elemento Cilíndrico de Fluido',
            explanation: 'A diferença de pressão na área circular iguala a força de atrito na parede lateral molhada:',
            latex: String.raw`\Delta P \left(\frac{\pi D^2}{4}\right) = \tau_w (\pi D L) \implies \Delta P = 4 \tau_w \frac{L}{D}`,
          },
          {
            stepTitle: '2. Definição do Fator de Atrito de Darcy (f ≡ 8 τ_w / ρV²)',
            explanation: 'Substituindo τ_w = (f/8)ρV² e dividindo pelo peso específico ρg para expressar em metros de coluna:',
            latex: String.raw`h_f = \frac{\Delta P}{\rho g} = f \frac{L}{D} \frac{V^2}{2g}`,
          },
        ],
        siUnitsNote: 'h_f em metros (m); usar Diâmetro Hidráulico D_h = 4A/Perímetro para dutos retangulares/anulares.',
        sourceFooter: 'FOX, R. W.; McDONALD, A. T. Introdução à Mecânica dos Fluidos, 8ª ed., LTC, Cap. 8, Seção 8.4.',
      },
      {
        label: 'Razão Crítica de Pressão em Bocais (Choked Flow)',
        latex: String.raw`\frac{P^*}{P_0} = \left(\frac{2}{k + 1}\right)^{\frac{k}{k - 1}} \approx 0{,}5283 \quad (\text{para } k = 1{,}4)`,
        originPrinciple: 'Relação isentrópica P0/P = [1 + ((k-1)/2) M²]^{k/(k-1)} avaliada na condição sônica M = 1.',
        derivationSteps: [
          {
            stepTitle: '1. Equação da Energia Adiabática em Bocal (h0 = h + V²/2)',
            explanation: 'Para gás ideal (h = c_p T) e velocidade do som a² = kRT = (k-1)c_p T:',
            latex: String.raw`\frac{T_0}{T} = 1 + \frac{k-1}{2}M^2`,
          },
          {
            stepTitle: '2. Relação Isentrópica para Pressão com M = 1 na Garganta',
            explanation: 'Elevando (T0/T) ao expoente k/(k-1) e impondo M = 1:',
            latex: String.raw`\frac{P^*}{P_0} = \left(1 + \frac{k-1}{2}(1)^2\right)^{-\frac{k}{k-1}} = \left(\frac{2}{k+1}\right)^{\frac{k}{k-1}}`,
          },
        ],
        siUnitsNote: 'Pressões P* e P0 devem ser usadas em escala ABSOLUTA (kPa abs ou bar abs).',
        sourceFooter: 'FOX, R. W.; McDONALD, A. T. Introdução à Mecânica dos Fluidos, 8ª ed., LTC, Cap. 12, Seção 12.3.',
      },
    ],
    solvedBookExample: {
      title: 'Perda de Carga em Tubulação + Escoamento Laminar (Padrão Petrobras)',
      statementMarkdown:
        'Óleo escoa em regime laminar plenamente desenvolvido ($\\text{Re} = 1600$) por um tubo circular horizontal de diâmetro $D = 0{,}10\\text{ m}$ e comprimento $L = 100\\text{ m}$ com velocidade média $V = 1{,}0\\text{ m/s}$ e $g = 10\\text{ m/s}^2$. Calcule a perda de carga distribuída $h_f$ em metros.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Fator de Atrito Laminar):** Como $\\text{Re} = 1600 < 2300$, o regime é laminar e o fator de atrito de Darcy vale exatamente $f = \\frac{64}{\\text{Re}} = \\frac{64}{1600} = 0{,}040$.',
        '**Passo 2 (Darcy-Weisbach):** $h_f = f \\frac{L}{D} \\frac{V^2}{2g} = 0{,}040 \\times \\frac{100}{0{,}10} \\times \\frac{1{,}0^2}{2 \\times 10}$.',
        '**Passo 3 (Cálculo Numérico):** $h_f = 0{,}040 \\times 1000 \\times 0{,}05 = 2{,}0\\text{ m}$ de coluna de óleo.',
      ],
      finalAnswer: 'h_f = 2,0 m.',
      sourceFooter: 'FOX, R. W.; McDONALD, A. T.; PRITCHARD, P. J. Introdução à Mecânica dos Fluidos, 8ª ed., LTC, Cap. 8.',
    },
    verifiedBibliographyFooter: [
      'FOX, Robert W.; McDONALD, Alan T.; PRITCHARD, Philip J. Introdução à Mecânica dos Fluidos. 8ª ed. LTC.',
      'WHITE, Frank M. Mecânica dos Fluidos. 8ª ed. McGraw-Hill / AMGH.',
      'MUNSON, Bruce R. et al. Fundamentos da Mecânica dos Fluidos. Blucher.',
    ],
  },
  {
    id: 'enf25-03-calor',
    editalNumber: 3,
    blockType: 'especifico',
    title: '3. Transmissão do Calor',
    editalVerbatimText:
      'Fundamentos e mecanismos de transferência de calor. Abordagem elementar dos processos de condução, convecção e radiação. Princípios de operação dos trocadores de calor.',
    linkedMicrotopicId: 'm-heat-transfer',
    weekNumber: 1,
    weekdayName: 'Quarta-feira',
    bookChapterTextMarkdown: `### 3.1 Condução (Lei de Fourier) e Analogia de Resistências Térmicas
Na **condução**, o calor difunde-se do maior para o menor potencial térmico conforme a **Lei de Fourier**: $q''_x = -k\\,(dT/dx)$. Em regime permanente unidimensional sem geração interna, aplicam-se resistências em série/paralelo: parede plana $R_{\\text{cond,plana}} = L/(kA)$; casca cilíndrica $R_{\\text{cond,cil}} = \\ln(r_2/r_1)/(2\\pi k L)$; convecção $R_{\\text{conv}} = 1/(hA)$. Ao isolar um cilindro fino, existe o **Raio Crítico de Isolamento** $r_{\\text{cr}} = k_{\\text{isol}} / h_{\\text{ext}}$ (para esfera, $2k/h$), no qual a perda de calor é máxima! Para condução transiente com $\\text{Bi} = h L_c / k_s \\le 0{,}1$, utiliza-se o método da capacitância global (temperatura espacialmente uniforme).

### 3.2 Convecção (Lei de Resfriamento de Newton) e Correlações Adimensionais
Na **convecção**, $q = h A (T_s - T_\\infty)$, onde $h$ é determinado via **Número de Nusselt** ($\text{Nu} = h L_c / k_{\\text{fluido}}$). Na convecção forçada interna turbulenta em tubos lisos ($\text{Re}_D > 10^4$), aplica-se **Dittus-Boelter** ($\\text{Nu}_D = 0{,}023\\,\\text{Re}_D^{0{,}8}\\,\\text{Pr}^n$, com $n = 0{,}4$ no aquecimento e $0{,}3$ no resfriamento). Na convecção natural, $\\text{Nu}$ depende do número de Rayleigh ($\text{Ra} = \\text{Gr}\\cdot\\text{Pr}$).

### 3.3 Radiação Térmica e Trocadores de Calor (LMTD e ε-NTU)
Toda superfície acima do zero absoluto emite radiação segundo a **Lei de Stefan-Boltzmann**: $E = \\varepsilon \\sigma T^4$ ($\sigma = 5{,}67 \\times 10^{-8}\\text{ W/(m}^2\\cdot\\text{K}^4)$). Em trocadores de calor casco-e-tubos (**TEMA / API 660**), $q = U A F \\Delta T_{\\text{lm}}$, onde o arranjo **contracorrente** sempre proporciona maior LMTD e menor área para os mesmos terminais do que o arranjo em correntes paralelas. Quando há mudança de fase ($C_r = 0$), $\\varepsilon = 1 - e^{-\\text{NTU}}$.`,
    mostImportantPoints: [
      'Em parede plana composta em série, a taxa de calor q é a mesma em todas as camadas, e a maior queda de temperatura ΔT ocorre na camada de maior resistência térmica (menor k ou maior L).',
      'No Número de Biot (Bi = h·Lc/k_s) usa-se a condutividade do SÓLIDO; no Número de Nusselt (Nu = h·Lc/k_f) usa-se a condutividade do FLUIDO.',
      'Na Lei de Stefan-Boltzmann (E = ε σ T⁴), a temperatura T é obrigatoriamente em Kelvin (K).',
      'Um escudo de radiação com mesma emissividade ε das placas reduz o fluxo líquido radiativo exatamente pela metade.',
    ],
    coreEquations: [
      {
        label: 'Diferença Média Logarítmica de Temperatura (LMTD)',
        latex: String.raw`q = U A \Delta T_{lm}, \qquad \Delta T_{lm} = \frac{\Delta T_1 - \Delta T_2}{\ln(\Delta T_1 / \Delta T_2)}`,
        originPrinciple: 'Balanço diferencial de energia dq = U ΔT dA integrado ao longo da superfície do trocador.',
        derivationSteps: [
          {
            stepTitle: '1. Variação da Diferença de Temperatura ΔT = Th - Tc',
            explanation: 'Pela 1ª Lei nos dois fluidos (dq = -Ch dTh = ±Cc dTc), obtemos d(ΔT)/ΔT proporcional a U dA:',
            latex: String.raw`\frac{d(\Delta T)}{\Delta T} = -U\left(\frac{1}{C_h} \pm \frac{1}{C_c}\right) dA`,
          },
          {
            stepTitle: '2. Integração de Terminal 1 a Terminal 2 e Substituição de (1/Ch ± 1/Cc)',
            explanation: 'Integrando de ΔT1 até ΔT2 e substituindo (1/Ch ± 1/Cc) = (ΔT1 - ΔT2)/q:',
            latex: String.raw`\ln\left(\frac{\Delta T_2}{\Delta T_1}\right) = -U A \frac{\Delta T_1 - \Delta T_2}{q} \implies \Delta T_{lm} = \frac{\Delta T_1 - \Delta T_2}{\ln(\Delta T_1 / \Delta T_2)}`,
          },
        ],
        siUnitsNote: 'Para escoamento contracorrente: ΔT1 = T_h,ent - T_c,sai e ΔT2 = T_h,sai - T_c,ent.',
        sourceFooter: 'INCROPERA, F. P. et al. Fundamentos de Transferência de Calor e de Massa, 7ª ed., LTC, Cap. 11, Seção 11.3.',
      },
      {
        label: 'Raio Crítico de Isolamento Cilíndrico',
        latex: String.raw`r_{\text{cr,cil}} = \frac{k_{\text{isol}}}{h_{\text{ext}}}, \qquad r_{\text{cr,esf}} = \frac{2 k_{\text{isol}}}{h_{\text{ext}}}`,
        originPrinciple: 'Minimização da resistência térmica total R_tot(r) = ln(r/r1)/(2πkL) + 1/(2πrLh) em relação ao raio externo r.',
        derivationSteps: [
          {
            stepTitle: '1. Escrita da Resistência Térmica Total por Unidade de Comprimento',
            explanation: 'Somando a resistência condutiva do isolante com a resistência convectiva externa:',
            latex: String.raw`R'_{\text{tot}}(r) = \frac{\ln(r/r_1)}{2\pi k} + \frac{1}{2\pi r h}`,
          },
          {
            stepTitle: '2. Derivada em Relação a r Igual a Zero (dR′/dr = 0)',
            explanation: 'Igualando dR′/dr a zero para achar o mínimo de resistência (máxima perda de calor):',
            latex: String.raw`\frac{1}{2\pi k r} - \frac{1}{2\pi h r^2} = 0 \implies r_{\text{cr}} = \frac{k}{h}`,
          },
        ],
        siUnitsNote: 'k em W/(m·K) e h em W/(m²·K) fornecem r_cr em metros (m).',
        sourceFooter: 'INCROPERA, F. P. et al. Fundamentos de Transferência de Calor e de Massa, 7ª ed., LTC, Cap. 3, Seção 3.3.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de LMTD e Área de Trocador Contracorrente (Padrão TEMA)',
      statementMarkdown:
        'Óleo quente entra em um trocador contracorrente a $160\\text{ }^\\circ\\text{C}$ e sai a $100\\text{ }^\\circ\\text{C}$, aquecendo água de $20\\text{ }^\\circ\\text{C}$ até $80\\text{ }^\\circ\\text{C}$. Calcule a LMTD desse trocador.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Diferenças nos Terminais em Contracorrente):** No terminal A (entrada do óleo / saída da água): $\\Delta T_1 = 160 - 80 = 80\\text{ }^\\circ\\text{C}$. No terminal B (saída do óleo / entrada da água): $\\Delta T_2 = 100 - 20 = 80\\text{ }^\\circ\\text{C}$.',
        '**Passo 2 (Caso Limite $\\Delta T_1 = \\Delta T_2$):** Quando $\\Delta T_1 = \\Delta T_2$, o perfil de temperatura é paralelo entre as duas correntes e o limite de L’Hôpital da LMTD resulta exatamente em $\\Delta T_{\\text{lm}} = \\Delta T_1 = \\Delta T_2 = 80\\text{ }^\\circ\\text{C}$.',
      ],
      finalAnswer: 'LMTD = 80 °C (perfil linear paralelo em contracorrente balanceada C_h = C_c).',
      sourceFooter: 'INCROPERA, F. P. et al. Fundamentos de Transferência de Calor e de Massa, 7ª ed., LTC, Cap. 11.',
    },
    verifiedBibliographyFooter: [
      'INCROPERA, F. P.; DeWITT, D. P.; BERGMAN, T. L.; LAVINE, A. S. Fundamentos de Transferência de Calor e de Massa. 7ª ed. LTC.',
      'ÇENGEL, Y. A.; GHAJAR, A. J. Transferência de Calor e Massa: Uma Abordagem Prática. 4ª ed. McGraw-Hill.',
    ],
  },
  {
    id: 'enf25-04-resmat',
    editalNumber: 4,
    blockType: 'especifico',
    title: '4. Resistência dos Materiais',
    editalVerbatimText:
      'Solicitações axiais, flexão e torção. Diagramas de força cortante e momento fletor. Momento de inércia das figuras planas. Análise das tensões e deformações. Estado plano de tensões. Tensões/deformações em vigas carregadas transversalmente. Problemas de flexão estaticamente indeterminados. Flambagem. Medições de deformações com extensômetros. Lei de Hooke.',
    linkedMicrotopicId: 'm-solids-mohr',
    secondaryMicrotopicIds: ['m-solids-torsion'],
    weekNumber: 1,
    weekdayName: 'Quinta-feira',
    bookChapterTextMarkdown: `### 4.1 Esforços Axiais, Lei de Hooke Generalizada e Extensômetros (Strain Gages)
Sob carregamento axial ($N$), a tensão normal média é $\\sigma = N/A$ e o deslocamento é $\\delta = NL/(EA)$. Pela **Lei de Hooke Generalizada 3D**, em materiais isotrópicos com módulo de elasticidade $E$ e coeficiente de Poisson $\\nu$, $\\varepsilon_x = \\frac{1}{E}[\\sigma_x - \\nu(\\sigma_y + \\sigma_z)]$, valendo entre as constantes elásticas a identidade $G = \\frac{E}{2(1+\\nu)}$. Na medição experimental de deformações com **rosetas de extensômetros (strain gages)** a $0^\\circ, 45^\\circ, 90^\\circ$, as deformações principais e o cisalhamento no plano ($\gamma_{xy} = 2\\varepsilon_{45^\\circ} - \\varepsilon_a - \\varepsilon_c$) permitem reconstruir todo o tensor de tensões.

### 4.2 Flexão, Torção, Diagramas V-M, Inércia e Vigas Hiperestáticas
Na montagem dos diagramas de esforços internos, $dV/dx = q(x)$ (ou $-q$, conforme convenção) e $dM/dx = V(x)$ — ou seja, **onde o cortante $V$ cruza o zero, o momento fletor $M$ atinge um extremo (máximo ou mínimo)**. A tensão normal de flexão segue a Fórmula da Flexão $\\sigma = -M y / I$ (com $I = bh^3/12$ para retângulo e Teorema de Steiner $I = I_{CM} + A d^2$); a tensão de cisalhamento transversal segue Jourawski $\\tau = V Q / (I t)$ ($1{,}5\\,V/A$ na linha neutra retangular); e a torção segue $\\tau = T\\rho/J$, $\\phi = TL/(GJ)$. Em **vigas estaticamente indeterminadas (hiperestáticas)**, somam-se às equações da estática as condições de compatibilidade geométrica da linha elástica ($EI v'' = M(x)$ ou superposição de flechas).

### 4.3 Estado Plano de Tensões (Círculo de Mohr), Critérios de Falha e Flambagem
Pelo **Círculo de Mohr**, $\\sigma_{1,2} = \\frac{\\sigma_x+\\sigma_y}{2} \\pm \\sqrt{(\\frac{\\sigma_x-\\sigma_y}{2})^2 + \\tau_{xy}^2}$ e $\\tau_{\\text{máx,plano}} = R$. Cuidado no espaço 3D ($\sigma_3 = 0$): se $\\sigma_1$ e $\\sigma_2$ tiverem o mesmo sinal, $\\tau_{\\text{máx,abs}} = \\sigma_1 / 2$! A **Flambagem Elástica de Euler** limita a carga axial de compressão a $P_{cr} = \\pi^2 E I_{\\text{mín}} / (KL)^2$.`,
    mostImportantPoints: [
      'Relação diferencial fundamental em vigas: a derivada do Momento Fletor é o Cortante (dM/dx = V). Carga concentrada causa salto em V; binário concentrado causa salto em M.',
      'Roseta retangular (0°, 45°, 90°): ε_x = ε_a, ε_y = ε_c e γ_xy = 2·ε_b - (ε_a + ε_c).',
      'Viga bi-engastada ou engastada-apoiada (hiperestática): usar condição de contorno v = 0 no apoio redundante para achar a reação por superposição (ex.: reação no apoio livre de viga engastada-apoiada sob carga uniforme q vale 3qL/8).',
      'Fatores de comprimento efetivo K de Euler: bi-rotulada K = 1,0; engastada-livre K = 2,0; bi-engastada K = 0,5; engastada-rotulada K ≈ 0,7.',
    ],
    coreEquations: [
      {
        label: 'Tensões Principais e Cisalhamento Máximo no Plano (Círculo de Mohr)',
        latex: String.raw`\sigma_{1,2} = \frac{\sigma_x + \sigma_y}{2} \pm \sqrt{\left(\frac{\sigma_x - \sigma_y}{2}\right)^2 + \tau_{xy}^2}, \qquad \tau_{\text{máx,plano}} = R`,
        originPrinciple: 'Equilíbrio estático em cunha prismática infinitesimal cortada a um ângulo θ.',
        derivationSteps: [
          {
            stepTitle: '1. Equações de Transformação Paramétricas',
            explanation: 'Equilibrando as forças normal e tangencial na face inclinada de área dA e usando identidades trigonométricas de 2θ:',
            latex: String.raw`\sigma_n - \frac{\sigma_x+\sigma_y}{2} = \frac{\sigma_x-\sigma_y}{2}\cos(2\theta) + \tau_{xy}\sin(2\theta)`,
          },
          {
            stepTitle: '2. Soma dos Quadrados (Equação da Circunferência)',
            explanation: 'Elevando ao quadrado σ_n - σ_méd e τ_nt e somando, elimina-se 2θ:',
            latex: String.raw`\left(\sigma_n - \sigma_{\text{méd}}\right)^2 + \tau_{nt}^2 = \left(\frac{\sigma_x-\sigma_y}{2}\right)^2 + \tau_{xy}^2 = R^2`,
          },
        ],
        siUnitsNote: 'Lembrar sempre de verificar o 3º eixo σ3 = 0 para calcular τ_máx,abs = (σ_máx - σ_mín)/2.',
        sourceFooter: 'HIBBELER, R. C. Resistência dos Materiais, 10ª ed., Pearson, Cap. 9, Seções 9.2 a 9.4.',
      },
      {
        label: 'Carga Crítica de Flambagem Elástica de Colunas (Euler)',
        latex: String.raw`P_{cr} = \frac{\pi^2 E I_{\text{mín}}}{(K L)^2}`,
        originPrinciple: 'Autovalor da EDO da linha elástica EI v″ + P v = 0.',
        derivationSteps: [
          {
            stepTitle: '1. EDO da Coluna Defletida',
            explanation: 'Com M(x) = -P v(x), tem-se EI d²v/dx² + P v = 0 cuja solução harmônica satisfaz sin(L√(P/EI)) = 0:',
            latex: String.raw`\sqrt{\frac{P}{EI}}\,L = n\pi \implies P_{cr} = \frac{\pi^2 E I_{\text{mín}}}{(KL)^2} \quad (n = 1)`,
          },
        ],
        siUnitsNote: 'Usar sempre o MENOR momento de inércia I_mín da seção transversal.',
        sourceFooter: 'HIBBELER, R. C. Resistência dos Materiais, 10ª ed., Pearson, Cap. 13, Seção 13.2.',
      },
    ],
    solvedBookExample: {
      title: 'Círculo de Mohr 3D e Critério de Tresca em Vaso Fino',
      statementMarkdown:
        'Em um ponto da parede externa de um duto pressurizado ($\sigma_3 = 0$), as tensões principais no plano valem $\\sigma_1 = 160\\text{ MPa}$ e $\\sigma_2 = 80\\text{ MPa}$. Determine $\\tau_{\\text{máx,plano}}$ e $\\tau_{\\text{máx,absoluta}}$.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Cisalhamento Máximo no Plano):** $\\tau_{\\text{máx,plano}} = \\frac{\\sigma_1 - \\sigma_2}{2} = \\frac{160 - 80}{2} = 40\\text{ MPa}$.',
        '**Passo 2 (Cisalhamento Máximo Absoluto 3D):** Como $\\sigma_1 = 160$, $\\sigma_2 = 80$ e $\\sigma_3 = 0$ na superfície livre, a maior diferença entre tensões principais é $\\sigma_1 - \\sigma_3 = 160\\text{ MPa}$. Logo, $\\tau_{\\text{máx,abs}} = \\frac{160 - 0}{2} = 80\\text{ MPa}$ (em planos inclinados a $45^\\circ$ fora do plano tangente!).',
      ],
      finalAnswer: 'τ_máx,plano = 40 MPa; τ_máx,absoluta = 80 MPa (esta última governa Tresca!).',
      sourceFooter: 'HIBBELER, R. C. Resistência dos Materiais, 10ª ed., Pearson, Cap. 9 e Cap. 10.',
    },
    verifiedBibliographyFooter: [
      'HIBBELER, Russell C. Resistência dos Materiais. 10ª ed. Pearson Education.',
      'BEER, F. P.; JOHNSTON, E. R. Resistência dos Materiais. 7ª ed. McGraw-Hill.',
      'GERE, J. M.; GOODNO, B. J. Mecânica dos Materiais. 8ª ed. Cengage Learning.',
    ],
  },
  {
    id: 'enf25-05-elementos',
    editalNumber: 5,
    blockType: 'especifico',
    title: '5. Elementos de Máquinas',
    editalVerbatimText: 'Eixos, engrenagens, mancais e fadiga.',
    linkedMicrotopicId: 'm-solids-torsion',
    secondaryMicrotopicIds: ['m-maint-reliability'],
    weekNumber: 2,
    weekdayName: 'Terça-feira',
    bookChapterTextMarkdown: `### 5.1 Fadiga sob Carregamento Variável (Curva S-N e Goodman Modificado)
Mais de 80% das falhas em serviço de componentes rotativos decorrem de **fadiga** sob tensões cíclicas inferiores ao limite de escoamento $S_y$. Aços carbono possuem um joelho nítido definindo o **limite de resistência à fadiga** $S_e$ corrigido pelos fatores de Marin ($S_e = k_a k_b k_c k_d k_e S'_e$), ao passo que ligas de alumínio não apresentam patamar infinito. Quando existe tensão alternada $\\sigma_a = (\\sigma_{\\text{máx}} - \\sigma_{\\text{mín}})/2$ sobreposta a uma tensão média $\\sigma_m = (\\sigma_{\\text{máx}} + \\sigma_{\\text{mín}})/2$, aplica-se o **Critério de Goodman Modificado**: $\\sigma_a / S_e + \\sigma_m / S_{ut} = 1/n$ (enquanto Soderberg usa $S_y$ e a Regra de Miner soma danos $\\sum n_i/N_i = 1$).

### 5.2 Projeto de Eixos, Engrenagens e Mancais (Rolamento e Deslizamento)
No dimensionamento de **eixos de transmissão (ASME)** submetidos a flexão alternada ($M_a$) e torque médio ($T_m$), combinam-se as solicitações via Von Mises e Goodman. Em **engrenagens cilíndricas de dentes retos** (perfil evolvente), vale a relação fundamental do passo $m = d/Z$ (módulo = diâmetro primitivo / número de dentes), velocidade tangencial igual no engrenamento ($r_1\\omega_1 = r_2\\omega_2$), e força radial $W_r = W_t \\tan\\phi$ (onde $\\phi = 20^\\circ$ é o ângulo de pressão). Em **mancais de rolamento (ISO 281)**, a vida nominal $L_{10}$ (para 90% de confiabilidade, em milhões de rotações) varia inversamente ao cubo da carga radial equivalente em rolamentos de esferas ($a = 3$): $L_{10} = (C/P)^a$ (e $a = 10/3$ para rolos). Em **mancais hidrodinâmicos**, a lubrificação por cunha convergente é governada pela Equação de Reynolds e pelo Número de Sommerfeld.`,
    mostImportantPoints: [
      'A vida de um rolamento de esferas cai por 8× (2³) quando a carga radial equivalente P dobra!',
      'Em engrenagens acopladas em engrenamento externo, o número de dentes Z1+Z2 define a distância entre centros C = m(Z1 + Z2)/2 e a razão de velocidades i = ω1/ω2 = Z2/Z1.',
      'Goodman usa S_ut (limite de resistência última); Soderberg (mais conservador contra escoamento no primeiro ciclo) usa S_y.',
      'Concentradores de tensão em fadiga usam Kf = 1 + q(Kt - 1), onde q ∈ [0, 1] é a sensibilidade ao entalhe do material.',
    ],
    coreEquations: [
      {
        label: 'Vida Nominal de Mancais de Rolamento (ISO 281 — L10)',
        latex: String.raw`L_{10} = \left(\frac{C}{P}\right)^a \times 10^6 \text{ rev}, \qquad a = \begin{cases} 3 & \text{(esferas)} \\ 10/3 & \text{(rolos)} \end{cases}`,
        originPrinciple: 'Teoria estatística de fadiga subsuperficial de contacto de Lundberg-Palmgren (distribuição de Weibull).',
        derivationSteps: [
          {
            stepTitle: '1. Relação Empírica Capacidade de Carga × Ciclos de Rolagem (Lundberg-Palmgren)',
            explanation: 'A capacidade dinâmica C é definida por norma como a carga constante que 90% dos rolamentos suportam por exatamente 1 milhão de rotações. Por semelhança de tensões hertzianas:',
            latex: String.raw`P^a \cdot L_{10} = C^a \cdot 10^6 \implies L_{10} (\text{milhões rev}) = \left(\frac{C}{P}\right)^a`,
          },
          {
            stepTitle: '2. Conversão para Vida em Horas L_10h',
            explanation: 'Dividindo o número total de rotações por 60·n (n em rpm):',
            latex: String.raw`L_{10h} = \frac{10^6}{60\,n}\left(\frac{C}{P}\right)^a`,
          },
        ],
        siUnitsNote: 'C e P sempre na mesma unidade de força (kN ou N).',
        sourceFooter: 'BUDYNAS, R. G.; NISBETT, J. K. Elementos de Máquinas de Shigley, 10ª ed., McGraw-Hill, Cap. 11, Seção 11-2.',
      },
      {
        label: 'Critério de Goodman Modificado (Fadiga com Tensão Média)',
        latex: String.raw`\frac{\sigma_a}{S_e} + \frac{\sigma_m}{S_{ut}} = \frac{1}{n_f}`,
        originPrinciple: 'Interpolação linear entre fadiga puramente alternada (σ_a = S_e em σ_m = 0) e tração estática pura (σ_m = S_ut em σ_a = 0).',
        derivationSteps: [
          {
            stepTitle: '1. Equação da Reta no Diagrama (σ_m, σ_a)',
            explanation: 'A reta que liga o ponto (0, S_e) no eixo vertical ao ponto (S_ut, 0) no eixo horizontal escreve-se na forma segmentária:',
            latex: String.raw`\frac{\sigma_a}{S_e} + \frac{\sigma_m}{S_{ut}} = 1 \xrightarrow{\text{Fator de Segurança } n_f} \frac{\sigma_a}{S_e} + \frac{\sigma_m}{S_{ut}} = \frac{1}{n_f}`,
          },
        ],
        siUnitsNote: 'Tensões e resistências em MPa.',
        sourceFooter: 'BUDYNAS, R. G.; NISBETT, J. K. Elementos de Máquinas de Shigley, 10ª ed., McGraw-Hill, Cap. 6, Seção 6-12.',
      },
    ],
    solvedBookExample: {
      title: 'Impacto de Redução de Carga na Vida L10 de Rolamento de Esferas',
      statementMarkdown:
        'Um rolamento rígido de esferas suportando carga radial $P_1 = 10\\text{ kN}$ apresenta vida $L_{10,1} = 4000\\text{ horas}$. Se a carga radial for reduzida pela metade ($P_2 = 5\\text{ kN}$) na mesma rotação, qual será a nova vida $L_{10,2}$?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Expoente de Rolamento de Esferas):** $a = 3$.',
        '**Passo 2 (Proporcionalidade Inversa Cúbica):** $\\frac{L_{10,2}}{L_{10,1}} = \\left(\\frac{P_1}{P_2}\\right)^3 = \\left(\\frac{10}{5}\\right)^3 = 2^3 = 8$.',
        '**Passo 3 (Nova Vida em Horas):** $L_{10,2} = 8 \\times 4000 = 32.000\\text{ horas}$.',
      ],
      finalAnswer: '32.000 horas (8 vezes maior).',
      sourceFooter: 'BUDYNAS, R. G.; NISBETT, J. K. Elementos de Máquinas de Shigley, 10ª ed., McGraw-Hill, Cap. 11.',
    },
    verifiedBibliographyFooter: [
      'BUDYNAS, R. G.; NISBETT, J. K. Elementos de Máquinas de Shigley. 10ª ed. McGraw-Hill.',
      'NORTON, Robert L. Projeto de Máquinas: Uma Abordagem Integrada. 4ª ed. Bookman.',
    ],
  },
  {
    id: 'enf25-06-dinamica',
    editalNumber: 6,
    blockType: 'especifico',
    title: '6. Fundamentos da Dinâmica',
    editalVerbatimText:
      'Dinâmica das partículas. Dinâmica de sistemas de partículas. Dinâmica de corpos rígidos.',
    linkedMicrotopicId: 'm-dynamics-rigid',
    weekNumber: 1,
    weekdayName: 'Sexta-feira',
    bookChapterTextMarkdown: `### 6.1 Dinâmica das Partículas e Sistemas de Partículas
Na cinemática curvilínea (coordenadas normal-tangencial $n$-$t$), a aceleração possui componente tangencial $a_t = \\dot{v}$ e normal centrípeta $a_n = v^2 / \\rho$. Pela **2ª Lei de Newton**, $\\sum \\mathbf{F} = m \\mathbf{a}$ integra-se no espaço formando o **Princípio Trabalho-Energia** ($T_1 + U_{1\\to 2} = T_2$) e no tempo formando **Impulso e Quantidade de Movimento Linear** ($m\\mathbf{v}_1 + \\int \\mathbf{F}\\,dt = m\\mathbf{v}_2$). Para um **sistema de $N$ partículas** ($M = \\sum m_i$), as forças internas cancelam-se aos pares ($\\sum \\mathbf{F}_{\\text{ext}} = M \\mathbf{a}_{CM}$). Nas colisões, usa-se o **Coeficiente de Restituição** $e = (v_{B2} - v_{A2})/(v_{A1} - v_{B1})$ ($e = 1$ perfeitamente elástica; $e = 0$ plástica).

### 6.2 Dinâmica de Corpos Rígidos (Translação + Rotação)
Um corpo rígido plano possui 3 graus de liberdade e obedece às equações de movimento de Euler-Newton: $\\sum \\mathbf{F} = m \\mathbf{a}_G$ e $\\sum M_G = I_G \\alpha$ (ou $\\sum M_O = I_O \\alpha$ se $O$ for ponto fixo). O momento de inércia de massa transfere-se pelo **Teorema de Steiner**: $I_O = I_G + m d^2$. A energia cinética total combina translação do centro de massa e rotação: $T = \\frac{1}{2}m v_G^2 + \\frac{1}{2} I_G \\omega^2$. Em movimento relativo em referenciais girantes ($\boldsymbol{\\omega}$), surge a **Aceleração de Coriolis** $\\mathbf{a}_{\\text{cor}} = 2\\boldsymbol{\\omega} \\times \\mathbf{v}_{\\text{rel}}$ (crucial em pás de turbinas e bombas!).`,
    mostImportantPoints: [
      'No rolamento sem deslizamento de um cilindro ou esfera, o ponto de contato instantâneo tem velocidade nula (v_C = 0), logo o atrito estático gera torque mas NÃO realiza trabalho (conservação de energia mecânica válida!).',
      'Coriolis: não esquecer o fator 2 em a_cor = 2·(ω × v_rel).',
      'O Teorema dos Eixos Paralelos I_O = I_G + m d² sempre parte do eixo que passa pelo Centro de Massa G.',
    ],
    coreEquations: [
      {
        label: 'Energia Cinética de Corpo Rígido em Movimento Plano Geral',
        latex: String.raw`T = \frac{1}{2} m v_G^2 + \frac{1}{2} I_G \omega^2`,
        originPrinciple: 'Somatório da energia cinética ½ m_i v_i² de todas as partículas do corpo rígido usando v_i = v_G + ω × r_{i/G}.',
        derivationSteps: [
          {
            stepTitle: '1. Campo de Velocidades em Relação ao Centro de Massa G',
            explanation: 'Escrevendo v_i = v_G + ω × r_i e somando ½ m_i (v_i · v_i), o termo cruzado 2 v_G · (ω × ∑ m_i r_i) anula-se pois ∑ m_i r_i = 0 no centro de massa G:',
            latex: String.raw`T = \frac{1}{2}\left(\sum m_i\right) v_G^2 + \frac{1}{2}\left(\sum m_i r_i^2\right)\omega^2 = \frac{1}{2} m v_G^2 + \frac{1}{2} I_G \omega^2`,
          },
        ],
        siUnitsNote: 'm em kg, v_G em m/s, I_G em kg·m², ω em rad/s → T em Joules (J).',
        sourceFooter: 'HIBBELER, R. C. Dinâmica: Mecânica para Engenharia, 14ª ed., Pearson, Cap. 18, Seção 18.1.',
      },
    ],
    solvedBookExample: {
      title: 'Cilindro Maciço Descendo Plano Inclinado sem Deslizar (Energia Mecânica)',
      statementMarkdown:
        'Um cilindro maciço homogêneo ($I_G = \\frac{1}{2}mR^2$) parte do repouso no topo de uma rampa de altura $h = 3{,}0\\text{ m}$ ($g = 10\\text{ m/s}^2$) e rola sem escorregar até a base. Determine a velocidade do centro de massa $v_G$ na base.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Vínculo de Rolamento Puro):** $\\omega = v_G / R$ e trabalho do atrito estático é zero ($W_{at} = 0$).',
        '**Passo 2 (Conservação da Energia):** $m g h = \\frac{1}{2} m v_G^2 + \\frac{1}{2} I_G \\omega^2 = \\frac{1}{2} m v_G^2 + \\frac{1}{2}\\left(\\frac{1}{2} m R^2\\right)\\left(\\frac{v_G}{R}\\right)^2 = \\frac{3}{4} m v_G^2$.',
        '**Passo 3 (Cálculo de v_G):** $v_G = \\sqrt{\\frac{4}{3} g h} = \\sqrt{\\frac{4}{3} \\times 10 \\times 3} = \\sqrt{40} \\approx 6{,}32\\text{ m/s}$.',
      ],
      finalAnswer: 'v_G = √40 ≈ 6,32 m/s (note que depende da geometria: esfera maciça chegaria mais rápido!).',
      sourceFooter: 'HIBBELER, R. C. Dinâmica: Mecânica para Engenharia, 14ª ed., Pearson, Cap. 18.',
    },
    verifiedBibliographyFooter: [
      'HIBBELER, Russell C. Dinâmica: Mecânica para Engenharia. 14ª ed. Pearson.',
      'MERIAM, J. L.; KRAIGE, L. G. Mecânica para Engenharia — Dinâmica. 7ª ed. LTC.',
    ],
  },
  {
    id: 'enf25-07-vibracoes',
    editalNumber: 7,
    blockType: 'especifico',
    title: '7. Vibrações Mecânicas',
    editalVerbatimText:
      'Sistemas com um grau de liberdade: vibração livre, vibração forçada periódica, vibração transiente, vibrações amortecidas e não-amortecidas. Sistemas com múltiplos graus de liberdade: frequências e modos naturais, vibração livre e vibração forçada. Medições de vibrações: transdutores.',
    linkedMicrotopicId: 'm-vib-mdof',
    weekNumber: 2,
    weekdayName: 'Segunda-feira',
    bookChapterTextMarkdown: `### 7.1 Sistemas de 1 GDL (Livre, Amortecida, Forçada Periódica e Transiente)
Para um oscilador massa-mola-amortecedor ($m\\ddot{x} + c\\dot{x} + kx = F(t)$): a frequência natural não amortecida é $\\omega_n = \\sqrt{k/m}$; o amortecimento crítico é $c_c = 2\\sqrt{km} = 2m\\omega_n$; e o fator de amortecimento é $\\zeta = c / c_c$. Se $\\zeta < 1$ (subamortecido), a frequência amortecida é $\\omega_d = \\omega_n\\sqrt{1 - \\zeta^2}$ e o decaimento sucessivo é medido pelo **Decremento Logarítmico** $\\delta = \\frac{1}{n}\\ln(x_0/x_n) = \\frac{2\\pi\\zeta}{\\sqrt{1-\\zeta^2}}$. Na vibração **forçada harmônica**, a transmissibilidade de força é $TR = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}$ ($r = \\omega / \\omega_n$), obtendo-se **isolamento ($TR < 1$) apenas quando $r > \\sqrt{2}$**. A resposta **transiente** a impulsos/choques ($F(t) = \\hat{F}\\delta(t)$) e degraus resolve-se via Integral de Convolução (Duhamel) ou Laplace.

### 7.2 Sistemas com Múltiplos GDL e Transdutores de Medição
Em $n$ graus de liberdade ($[M]\\ddot{\\mathbf{x}} + [K]\\mathbf{x} = \\mathbf{0}$), as $n$ frequências naturais e seus **modos naturais de vibrar** (autovetores ortogonais em relação a $[M]$ e $[K]$) são obtidos pelo problema generalizado de autovalor $\\det([K] - \\omega^2 [M]) = 0$. Para **medição de vibrações**, usam-se **três transdutores** principais: (1) **Proxímetro (Eddy-Current)** sem contato para deslocamento relativo do eixo ($f$ baixa/média); (2) **Velômetro sísmico (bobina móvel)** para velocidade absoluta ($\omega > \omega_{\\text{sensor}}$); e (3) **Acelerômetro piezoelétrico** (altíssima frequência natural $\\omega_{\\text{sensor}} \\gg \\omega_{\\text{medida}}$, excelente resposta em alta frequência).`,
    mostImportantPoints: [
      'Isoladores de vibração (coxins) SÓ funcionam para r = ω/ω_n > √2 ≈ 1,414; nessa faixa, aumentar demais o amortecimento ζ AUMENTA a transmissibilidade indesejada!',
      'Acelerômetro piezoelétrico tem frequência natural altíssima (opera na faixa ω ≪ ω_n_sensor); sismômetro/velômetro tem frequência natural muito baixa (opera em ω ≫ ω_n_sensor).',
      'Absorvedor Dinâmico de Vibrações (Frahm): sintonizar ω2 = √(k2/m2) = ω_excitação anula a vibração da máquina principal naquela frequência fixa.',
    ],
    coreEquations: [
      {
        label: 'Frequência Natural, Fator de Amortecimento e Decremento Logarítmico',
        latex: String.raw`\omega_n = \sqrt{\frac{k}{m}}, \quad \zeta = \frac{c}{2\sqrt{km}}, \quad \delta = \ln\left(\frac{x_i}{x_{i+1}}\right) = \frac{2\pi\zeta}{\sqrt{1-\zeta^2}}`,
        originPrinciple: 'Solução característica da EDO linear homogênea de 2ª ordem m ẍ + c ẋ + k x = 0.',
        derivationSteps: [
          {
            stepTitle: '1. Solução Subamortecida x(t) = X e^{-ζω_n t} cos(ω_d t - φ)',
            explanation: 'Avaliando dois picos separados exatamente de um período amortecido τ_d = 2π / ω_d:',
            latex: String.raw`\frac{x(t)}{x(t + \tau_d)} = e^{\zeta \omega_n \tau_d} \implies \delta = \ln\left(\frac{x_i}{x_{i+1}}\right) = \zeta \omega_n \frac{2\pi}{\omega_n\sqrt{1-\zeta^2}} = \frac{2\pi\zeta}{\sqrt{1-\zeta^2}}`,
          },
        ],
        siUnitsNote: 'Para pequeno amortecimento (ζ < 0,1), vale a aproximação rápida δ ≈ 2πζ.',
        sourceFooter: 'RAO, Singiresu S. Vibrações Mecânicas, 4ª ed., Pearson, Cap. 2, Seção 2.6.',
      },
      {
        label: 'Problema de Autovalor para Múltiplos Graus de Liberdade (MDOF)',
        latex: String.raw`\det\left([K] - \omega^2 [M]\right) = 0, \qquad \left([K] - \omega_r^2 [M]\right)\mathbf{\Phi}_r = \mathbf{0}`,
        originPrinciple: 'Substituição de solução síncrona harmônica x(t) = Φ cos(ωt) na equação matricial [M]ẍ + [K]x = 0.',
        derivationSteps: [
          {
            stepTitle: '1. Substituição Harmônica na Equação Matricial',
            explanation: 'Com ẍ = -ω² Φ cos(ωt), obtemos o sistema linear homogêneo:',
            latex: String.raw`(-\omega^2 [M] + [K])\mathbf{\Phi} = \mathbf{0} \xrightarrow{\text{solução não-trivial}} \det([K] - \omega^2 [M]) = 0`,
          },
        ],
        siUnitsNote: 'As matrizes modais são ortogonais: Φ_i^T [M] Φ_j = 0 para ω_i ≠ ω_j.',
        sourceFooter: 'RAO, Singiresu S. Vibrações Mecânicas, 4ª ed., Pearson, Cap. 5 e Cap. 6.',
      },
    ],
    solvedBookExample: {
      title: 'Identificação de Amortecimento por Decremento Logarítmico (Rao)',
      statementMarkdown:
        'Em um ensaio de vibração livre de uma máquina de massa $m = 50\\text{ kg}$, a amplitude cai de $x_0 = 12\\text{ mm}$ para $x_2 = 1{,}77\\text{ mm}$ após $n = 2$ ciclos completos ($\ln(12/1{,}77) = 1{,}914$). Estime o fator de amortecimento $\\zeta$.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Decremento Logarítmico):** $\\delta = \\frac{1}{n}\\ln\\left(\\frac{x_0}{x_n}\\right) = \\frac{1}{2}(1{,}914) = 0{,}957$.',
        '**Passo 2 (Fator de Amortecimento):** $\\zeta = \\frac{\\delta}{\\sqrt{(2\\pi)^2 + \\delta^2}} = \\frac{0{,}957}{\\sqrt{39{,}48 + 0{,}916}} = \\frac{0{,}957}{6{,}356} \\approx 0{,}151$ ($15{,}1\\%$).',
      ],
      finalAnswer: 'ζ ≈ 0,151 (sistema subamortecido com 15,1% do crítico).',
      sourceFooter: 'RAO, Singiresu S. Vibrações Mecânicas, 4ª ed., Pearson, Cap. 2.',
    },
    verifiedBibliographyFooter: [
      'RAO, Singiresu S. Vibrações Mecânicas. 4ª ed. Pearson Education.',
      'INMAN, Daniel J. Engineering Vibration. 4ª ed. Prentice Hall.',
    ],
  },
  {
    id: 'enf25-08-maquinas-fluxo',
    editalNumber: 8,
    blockType: 'especifico',
    title: '8. Máquinas de Fluxo',
    editalVerbatimText:
      'Princípios de funcionamento e operação de bombas centrífugas e de deslocamento positivo, compressores alternativos, compressores centrífugos, compressores axiais, turbinas a vapor e a gás. Aspectos termodinâmicos associados a essas máquinas. Influência das condições do serviço efetuado por essas máquinas sobre o desempenho das mesmas e cálculo de potência de operação.',
    linkedMicrotopicId: 'm-turbo-pumps',
    weekNumber: 2,
    weekdayName: 'Quarta-feira',
    bookChapterTextMarkdown: `### 8.1 Bombas Centrífugas (Dinâmicas) vs. Bombas de Deslocamento Positivo
**Bombas Centrífugas (API 610)** transferem energia cinética e de pressão de forma contínua pelo rotor (Equação de Euler $H = (U_2 V_{u2} - U_1 V_{u1})/g$): sua vazão varia fortemente com a altura manométrica do sistema e obedecem às **Leis de Afinidade** ($Q \\propto N$, $H \\propto N^2$, $P \\propto N^3$). Deve-se garantir $\\text{NPSH}_{\\text{disp}} > \\text{NPSH}_{\\text{req}}$ para impedir **cavitação**. **Bombas de Deslocamento Positivo** (alternativas de pistão/êmbolo ou rotativas de engrenagens/parafusos, API 674/676) entregam vazão praticamente independente da pressão de recalque (curva quase vertical!) — exigem obrigatoriamente **válvula de alívio (PSV)** na descarga para evitar ruptura caso a linha seja bloqueada, sendo ideais para fluidos viscosos e altas pressões/baixas vazões.

### 8.2 Compressores (Alternativos, Centrífugos e Axiais) e Turbinas
- **Compressores Alternativos (API 618)**: deslocamento positivo, altíssimas razões de pressão com baixas vazões; possuem **volume morto** que reduz a eficiência volumétrica $\\eta_v = 1 + C - C(P_2/P_1)^{1/n}$. Compressão com múltiplos estágios e resfriamento intermediário (*intercooling*) reduz drasticamente o trabalho ($w_{\\text{isotérmico}} < w_{\\text{politrópico}} < w_{\\text{isentrópico}}$).
- **Compressores Centrífugos e Axiais (API 617)**: máquinas dinâmicas de alta vazão. Limitados à esquerda pelo fenômeno instável de **Surge** (reversão violenta de fluxo em baixa vazão — prevenido com reciclo anti-surge) e à direita por **Stonewall / Choke** (blocagem sônica $M = 1$). Compressores **axiais** têm vazões ainda maiores, menor área frontal e curva mais íngreme que os centrífugos.
- **Potência de Operação**: em bombas $P_{\\text{eixo}} = \\rho g Q H / \\eta_{\\text{tot}}$; em compressores $\\dot{W} = \\dot{m}(h_{2s} - h_1)/\\eta_c = \\frac{\\dot{m} k R T_1}{(k-1)\\eta_c}[(P_2/P_1)^{(k-1)/k} - 1]$.`,
    mostImportantPoints: [
      'Partida de bomba centrífuga radial: válvula de recalque FECHADA (menor corrente/potência no motor). Partida de bomba axial: válvula de recalque ABERTA. Partida de bomba de deslocamento positivo: SEMPRE com recalque ABERTO e PSV desbloqueada!',
      'Associação em SÉRIE soma as alturas manométricas (H_tot = H1 + H2) para a mesma vazão; associação em PARALELO soma as vazões (Q_tot = Q1 + Q2) para a mesma altura.',
      'Surge ocorre em baixa vazão/alta pressão; Stonewall (Choke) ocorre em altíssima vazão/baixa pressão.',
      'Mudança de viscosidade em bomba centrífuga: fluido mais viscoso reduz Q, reduz H, reduz η e AUMENTA a potência consumida no eixo.',
    ],
    coreEquations: [
      {
        label: 'Potência de Eixo e NPSH Disponível de Bombas',
        latex: String.raw`P_{\text{eixo}} = \frac{\rho g Q H}{\eta_{\text{tot}}}, \qquad \text{NPSH}_{\text{disp}} = \frac{P_{\text{res}} - P_v}{\rho g} \pm z_s - h_{f,s}`,
        originPrinciple: 'Energia hidráulica útil por unidade de tempo dividida pelo rendimento global; Bernoulli na sucção.',
        derivationSteps: [
          {
            stepTitle: '1. Potência Hidráulica × Rendimento Global',
            explanation: 'Elevar uma vazão mássica ρQ a uma carga H requer potência útil P_h = ρ g Q H. Dividindo pelo rendimento global η_tot = η_h · η_v · η_m:',
            latex: String.raw`P_{\text{eixo}} = \frac{\rho g Q H}{\eta_{\text{tot}}}`,
          },
        ],
        siUnitsNote: 'Q em m³/s (dividir m³/h por 3600!), ρ em kg/m³, H em m → P_eixo em Watts (W).',
        sourceFooter: 'MACINTYRE, A. J. Bombas e Instalações de Bombeamento, 2ª ed., LTC, Caps. 3 e 4; API 610.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de Potência de Bomba Centrífuga e Mudança de Rotação (Afinidade)',
      statementMarkdown:
        'Uma bomba recalca $Q_1 = 360\\text{ m}^3/\\text{h}$ ($0{,}10\\text{ m}^3/\\text{s}$) de água ($\\rho = 1000\\text{ kg/m}^3$, $g = 10\\text{ m/s}^2$) a $H_1 = 40\\text{ m}$ com eficiência $\\eta = 80\\%$ a $1800\\text{ rpm}$. Calcule $P_{\\text{eixo},1}$ e a nova potência caso a rotação suba $10\\%$ ($1980\\text{ rpm}$).',
      resolutionStepsMarkdown: [
        '**Passo 1 (Potência Original):** $P_{\\text{eixo},1} = \\frac{1000 \\times 10 \\times 0{,}10 \\times 40}{0{,}80} = 50.000\\text{ W} = 50\\text{ kW}$.',
        '**Passo 2 (Lei de Afinidade para Potência):** Como $P \\propto N^3$, multiplicar a rotação por $1{,}10$ multiplica a potência por $1{,}10^3 = 1{,}331$.',
        '**Passo 3 (Nova Potência):** $P_{\\text{eixo},2} = 50 \\times 1{,}331 = 66{,}55\\text{ kW}$.',
      ],
      finalAnswer: 'P1 = 50 kW; com +10% de rotação, a potência salta +33,1% para 66,55 kW.',
      sourceFooter: 'MACINTYRE, A. J. Bombas e Instalações de Bombeamento, 2ª ed., LTC, Cap. 3; Norma API 610.',
    },
    verifiedBibliographyFooter: [
      'MACINTYRE, Archibald Joseph. Bombas e Instalações de Bombeamento. 2ª ed. LTC.',
      'FOX, R. W.; McDONALD, A. T. Introdução à Mecânica dos Fluidos. 8ª ed. LTC, Cap. 10.',
      'NORMAS API 610 (Centrifugal Pumps), API 617 (Compressors) e API 618 (Reciprocating Compressors).',
    ],
  },
  {
    id: 'enf25-09-mci',
    editalNumber: 9,
    blockType: 'especifico',
    title: '9. Motores de Combustão Interna',
    editalVerbatimText:
      'Ciclos ar-combustível e real: diagramas pressão x volume dos ciclos Otto e Diesel, diagrama pressão x ângulo de manivela. Motores de dois e de quatro tempos. Comparações entre motores ICE e ICO. Parâmetros do motor de combustão interna: cilindrada unitária, cilindrada total, taxa de compressão, diâmetro e curso do cilindro, rendimento térmico, rendimento mecânico, torque, potência indicada, potência de atrito, potência líquida, consumo horário de combustível, consumo específico de combustível, razão de corte. Motores a álcool, diesel, gasolina, GNV e combustíveis alternativos. Propriedades do óleo lubrificante usado em motores de combustão interna.',
    linkedMicrotopicId: 'm-ic-engines',
    weekNumber: 2,
    weekdayName: 'Sexta-feira',
    bookChapterTextMarkdown: `### 9.1 Ciclos Otto/Diesel, Diagramas P×V e P×θ, Motores 2T vs 4T e ICE vs ICO
- **Motor 4 Tempos (4T)** completa um ciclo termodinâmico a cada **2 voltas do virabrequim** ($720^\\circ$, fator $z = 2$): Admissão, Compressão, Combustão/Expansão e Escapamento. **Motor 2 Tempos (2T)** realiza um ciclo a cada **1 volta** ($360^\\circ$, $z = 1$), tendo maior potência por peso mas pior eficiência de lavagem e emissões.
- **ICE (Ignição por Centelha — Ciclo Otto)**: aspira mistura ar+combustível, inflamada por **vela**, combustão rápida (aprox. isocórica $V = \\text{cte}$); limitado na taxa de compressão ($r \\approx 8\\text{ a }12$) pela **detonação (knock)** — exigindo **alta Octanagem (RON/MON)** na gasolina/etanol/GNV.
- **ICO (Ignição por Compressão — Ciclo Diesel)**: aspira **somente ar** na admissão, comprime a altas taxas ($r \\approx 16\\text{ a }22$), injetando diesel próximo ao PMS com combustão aproximadamente isobárica governada pela **razão de corte** $r_c = V_3/V_2$ — exigindo **alto Número de Cetano** (menor atraso de ignição para evitar batida de pino diesel). No diagrama $P \\times \\theta$ (ângulo de manivela), o pico máximo de pressão real ocorre cerca de $10^\\circ\\text{ a }15^\\circ$ **após o PMS**.

### 9.2 Parâmetros Geométricos, Potências, Consumo Específico e Lubrificantes
- **Cilindrada unitária**: $V_u = (\\pi D^2 / 4)\\cdot S$ (diâmetro $D$, curso $S = 2 R_{\\text{manivela}}$); **Cilindrada total**: $V_t = N_{\\text{cil}} \\cdot V_u$; **Taxa de compressão**: $r = (V_u + V_c)/V_c$.
- **Potência Indicada ($\\dot{W}_i$)** vem da área líquida do diagrama $P \\times V$ dentro do cilindro ($\\text{PMI} \\cdot V_t \\cdot N / (60 z)$). Subtraindo a **Potência de Atrito ($\\dot{W}_a$)** obtém-se a **Potência Efetiva/Líquida no Eixo ($\\dot{W}_e = T \\cdot \\omega$)**, sendo o **rendimento mecânico** $\\eta_m = \\dot{W}_e / \\dot{W}_i$. O **Consumo Específico de Combustível** relaciona consumo horário $\\dot{m}_c$ [g/h] à potência [kW]: $\\text{CEC} = \\dot{m}_c / \\dot{W}_e = 1 / (\\eta_t \\cdot \\eta_m \\cdot \\text{PCI})$.
- **Óleo Lubrificante**: deve apresentar viscosidade adequada (SAE multiviscoso ex. 15W-40), **Alto Índice de Viscosidade (IV)** (pouca queda com a temperatura), aditivação **TBN** (reserva alcalina para neutralizar ácidos da combustão) e classificação de serviço **API** (**S** = centelha/Spark; **C** = compressão/Commercial Diesel).`,
    mostImportantPoints: [
      'A uma MESMA taxa de compressão r, η_Otto > η_Dual > η_Diesel; porém na prática o motor Diesel tem rendimento global maior por operar com taxa de compressão r muito mais alta sem risco de detonação!',
      'Etanol/Álcool tem menor PCI mássico (~27 MJ/kg) que a gasolina (~44 MJ/kg), porém possui altíssima octanagem (~105 RON) e alto calor latente de vaporização (esfria a carga admitida).',
      'Fator de rotação z em potência: motor 4T realiza n_ciclos = N / 2 por segundo; motor 2T realiza n_ciclos = N.',
      'CEC (Consumo Específico de Combustível em g/kWh) é inversamente proporcional ao rendimento global (CEC = 3600 / (η_global · PCI_kJ/kg)).',
    ],
    coreEquations: [
      {
        label: 'Eficiência Térmica Padrão a Ar — Otto e Diesel',
        latex: String.raw`\eta_{\text{Otto}} = 1 - \frac{1}{r^{k-1}}, \qquad \eta_{\text{Diesel}} = 1 - \frac{1}{r^{k-1}}\left[\frac{r_c^k - 1}{k(r_c - 1)}\right]`,
        originPrinciple: '1ª Lei η = 1 - q_out/q_in com compressão e expansão isentrópicas e razão de corte r_c = V3/V2.',
        derivationSteps: [
          {
            stepTitle: '1. Calores Trocados e Relações Isentrópicas',
            explanation: 'No ciclo Diesel, q_in = c_p(T3 - T2) e q_out = c_v(T4 - T1). Expressando T2, T3 e T4 em função de T1, r e r_c:',
            latex: String.raw`T_2 = T_1 r^{k-1}, \quad T_3 = r_c T_2 = r_c r^{k-1} T_1, \quad T_4 = r_c^k T_1`,
          },
          {
            stepTitle: '2. Substituição em η = 1 - (T4 - T1)/[k(T3 - T2)]',
            explanation: 'Fatorando T1 no numerador e k · r^{k-1} T1 no denominador:',
            latex: String.raw`\eta_{\text{Diesel}} = 1 - \frac{1}{r^{k-1}}\left[\frac{r_c^k - 1}{k(r_c - 1)}\right]`,
          },
        ],
        siUnitsNote: 'Quanto menor a carga (menor r_c → 1), mais a eficiência Diesel aproxima-se da curva de Otto (porém em alta r!).',
        sourceFooter: 'HEYWOOD, J. B. Internal Combustion Engine Fundamentals, Cap. 5; BRUNETTI, F. Motores de Combustão Interna, Vol. 1.',
      },
      {
        label: 'Cilindrada, Potência Efetiva e Rendimento Mecânico',
        latex: String.raw`V_t = N_{\text{cil}}\frac{\pi D^2}{4}S, \qquad \dot{W}_e = \dot{W}_i - \dot{W}_a = T\,\omega, \qquad \eta_m = \frac{\dot{W}_e}{\dot{W}_i}`,
        originPrinciple: 'Definição geométrica de volume deslocado e balanço mecânico entre pressão média indicada e torque no volante.',
        derivationSteps: [
          {
            stepTitle: '1. Integração do Diagrama Indicado (P × V) para Potência Efetiva',
            explanation: 'Multiplicando o trabalho indicado por ciclo pela frequência de ciclos (N / 60z) obtém-se W_i_dot; descontando as perdas por atrito e bombeamento W_a_dot, obtém-se W_e_dot:',
            latex: String.raw`\dot{W}_e = \frac{\text{PME} \cdot V_t \cdot N}{60\,z} = \frac{2\pi N \cdot T}{60} \quad (z=2 \text{ p/ 4T}, \; z=1 \text{ p/ 2T})`,
          },
        ],
        siUnitsNote: 'T em N·m e ω = 2πN/60 em rad/s fornecem potência em Watts.',
        sourceFooter: 'BRUNETTI, Franco. Motores de Combustão Interna, Vol. 1, Ed. Blucher, Caps. 2 e 3.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de Eficiência Térmica e Potência Efetiva de Motor Diesel 4T (Brunetti)',
      statementMarkdown:
        'Um motor Diesel 4 tempos consome $\\dot{m}_c = 20\\text{ kg/h}$ de óleo diesel com $\\text{PCI} = 42.000\\text{ kJ/kg}$, desenvolvendo torque $T = 500\\text{ N}\\cdot\\text{m}$ a $1800\\text{ rpm}$ ($\\pi \\approx 3$). Calcule a potência efetiva $\\dot{W}_e$, o consumo específico ($\\text{CEC}$) e o rendimento global.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Potência Efetiva no Eixo):** $\\omega = \\frac{2\\pi N}{60} = \\frac{2 \\times 3 \\times 1800}{60} = 180\\text{ rad/s}$. Logo, $\\dot{W}_e = T\\cdot\\omega = 500 \\times 180 = 90.000\\text{ W} = 90\\text{ kW}$.',
        '**Passo 2 (Consumo Específico — CEC):** $\\text{CEC} = \\frac{20.000\\text{ g/h}}{90\\text{ kW}} = 222{,}2\\text{ g/(kW}\\cdot\\text{h)}$.',
        '**Passo 3 (Rendimento Global):** $\\dot{Q}_{\\text{comb}} = \\frac{20}{3600} \\times 42.000 = 233{,}3\\text{ kW} \\implies \\eta_{\\text{global}} = \\frac{90}{233{,}3} \\approx 38{,}6\\%$.',
      ],
      finalAnswer: 'W_e = 90 kW, CEC = 222,2 g/kWh e η_global = 38,6%.',
      sourceFooter: 'BRUNETTI, Franco. Motores de Combustão Interna, Vol. 1, Blucher, Cap. 2.',
    },
    verifiedBibliographyFooter: [
      'BRUNETTI, Franco. Motores de Combustão Interna. Vols. 1 e 2. São Paulo: Editora Blucher.',
      'HEYWOOD, John B. Internal Combustion Engine Fundamentals. 2nd ed. McGraw-Hill.',
    ],
  },
  {
    id: 'enf25-10-ciclos-potencia',
    editalNumber: 10,
    blockType: 'especifico',
    title: '10. Ciclos de Geração de Potência',
    editalVerbatimText:
      'Conceitos práticos relativos aos ciclos de Rankine e Brayton. Balanço energético e cálculo de eficiência do ciclo. Principais fatores da perda de eficiência. Equipamentos auxiliares para implementação desses ciclos.',
    notionNote:
      'Nota do Notion dela: "Ciclo de geração de Potência é Rankine conceitual — estudar conceitos de eficiência e máquinas auxiliares."',
    linkedMicrotopicId: 'm-thermo-rankine',
    secondaryMicrotopicIds: ['m-thermo-cycles'],
    weekNumber: 2,
    weekdayName: 'Quinta-feira',
    bookChapterTextMarkdown: `### 10.1 Ciclo de Rankine Conceitual (A Vapor) e Equipamentos Auxiliares
Em centrais termelétricas e utilidades de refinarias, o **Ciclo Rankine** opera com vapor d'água através de 4 equipamentos principais: **(1) Bomba de Alimentação** (eleva pressão da água líquida com trabalho mínimo $w_p \\approx v_f\\Delta P$); **(2) Caldeira / Gerador de Vapor** (com **Economizador** para pré-aquecer água, **Superaquecedor** para elevar $T_3$, **Reaquecedor** e **Pré-aquecedor de Ar Ljungström**); **(3) Turbina a Vapor** (expansão produzindo potência $w_t = h_3 - h_4$); e **(4) Condensador** (rejeita calor latente em vácuo usando água de torre de resfriamento). Equipamentos auxiliares críticos incluem o **Desaerador** (aquecedor aberto que remove $\\text{O}_2$ e $\\text{CO}_2$ dissolvidos evitando corrosão nos tubos da caldeira) e **Ejetores/Bombas de Vácuo**.

### 10.2 Como Aumentar a Eficiência do Rankine & Fatores Práticos de Perda
Aumenta-se $\\eta_{\\text{Rankine}}$ elevando a temperatura média de adição de calor (via **Superaquecimento** e **Pressão da Caldeira**), reduzindo a pressão do **Condensador** (vácuo — porém atente que abaixa o título de saída!), aplicando **Reaquecimento** (evita umidade excessiva $x < 0{,}88$ nas pás de baixa pressão) e **Regeneração** (sangrias de vapor para aquecer a água de alimentação, elevando a eficiência sem precisar superaquecer mais). **Principais perdas reais**: irreversibilidades (rendimento isentrópico) da turbina e bomba, queda de pressão nas linhas, perda de calor pelos gases de chaminé na caldeira, incrustação (*fouling*) no condensador e entrada de ar falso reduzindo o vácuo. Em **Ciclos Combinados (Brayton-Rankine)**, os gases quentes da turbina a gás alimentam uma **Caldeira de Recuperação (HRSG)**, elevando a eficiência global para $\\sim 58\\text{ a }62\\%$.`,
    mostImportantPoints: [
      'Atenção à nota do Notion: O Edital destaca fortemente os CONCEITOS PRÁTICOS de Rankine: papel do Desaerador (remoção de gases não-condensáveis O2/CO2 + regeneração), Economizador, Superaquecedor e Pré-aquecedor de ar.',
      'Reduzir a pressão do condensador AUMENTA a eficiência térmica do ciclo Rankine, mas REDUZ o título do vapor na saída da turbina (maior risco de erosão nas últimas palhetas!).',
      'O trabalho consumido pela bomba d’água (líquido, v_f muito pequeno) é tipicamente inferior a 1%–2% do trabalho da turbina (já no Brayton a gás o compressor consome 40%–70% da turbina!).',
    ],
    coreEquations: [
      {
        label: 'Eficiência Térmica do Ciclo Rankine e Trabalho de Bomba',
        latex: String.raw`\eta_{\text{Rankine}} = \frac{(h_3 - h_4) - (h_2 - h_1)}{h_3 - h_2}, \qquad w_p = h_{2s} - h_1 \approx v_f (P_2 - P_1)`,
        originPrinciple: '1ª Lei aplicada separadamente à turbina, bomba e caldeira em regime permanente.',
        derivationSteps: [
          {
            stepTitle: '1. Trabalho Líquido Dividido pelo Calor Fornecido na Caldeira',
            explanation: 'Com estados 1 (saída condensador), 2 (saída bomba), 3 (entrada turbina) e 4 (saída turbina):',
            latex: String.raw`\eta_{\text{th}} = \frac{w_{\text{turb}} - w_{\text{bomba}}}{q_{\text{caldeira}}} = \frac{(h_3 - h_4) - (h_2 - h_1)}{h_3 - h_2}`,
          },
        ],
        siUnitsNote: 'Entalpias em kJ/kg; em desaerador aberto, a fração de vapor sangrado vale y = (h_sai - h_fria)/(h_vapor - h_fria).',
        sourceFooter: 'ÇENGEL, Y. A.; BOLES, M. A. Termodinâmica, 9ª ed., McGraw-Hill, Cap. 10, Seções 10-1 a 10-7.',
      },
    ],
    solvedBookExample: {
      title: 'Balanço de Massa e Energia em Desaerador Aberto (Regenerativo Petrobras)',
      statementMarkdown:
        'Em uma termelétrica, um desaerador aberto recebe água da bomba de condensado a $h_2 = 200\\text{ kJ/kg}$ e mistura com vapor sangrado da turbina a $h_6 = 2900\\text{ kJ/kg}$, entregando água desaerada saturada a $h_3 = 740\\text{ kJ/kg}$. Qual fração mássica $y$ de vapor deve ser sangrada?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Balanço de Energia Adiabático no Tanque de Mistura):** $y\\,h_6 + (1 - y)\\,h_2 = 1\\cdot h_3$.',
        '**Passo 2 (Isolamento de y):** $y = \\frac{h_3 - h_2}{h_6 - h_2} = \\frac{740 - 200}{2900 - 200} = \\frac{540}{2700} = 0{,}20 = 20\\%$.',
      ],
      finalAnswer: '20% da vazão de vapor da turbina é sangrada para o desaerador.',
      sourceFooter: 'ÇENGEL, Y. A.; BOLES, M. A. Termodinâmica, 9ª ed., McGraw-Hill, Cap. 10, Exemplo 10-5.',
    },
    verifiedBibliographyFooter: [
      'ÇENGEL, Yunus A.; BOLES, Michael A. Termodinâmica. 9ª ed. McGraw-Hill, Cap. 10.',
      'MORAN, M. J.; SHAPIRO, H. N. Princípios de Termodinâmica para Engenharia. 8ª ed. LTC, Cap. 8.',
    ],
  },
  {
    id: 'enf25-11-corrosao',
    editalNumber: 11,
    blockType: 'especifico',
    title: '11. Corrosão',
    editalVerbatimText: 'Corrosão química e eletroquímica. Métodos de proteção anticorrosiva.',
    linkedMicrotopicId: 'm-materials-fe',
    secondaryMicrotopicIds: ['m-equip-nr13'],
    weekNumber: 3,
    weekdayName: 'Quarta-feira',
    bookChapterTextMarkdown: `### 11.1 Corrosão Química vs. Corrosão Eletroquímica
- **Corrosão Química (Seca / Oxidação Direta)**: ocorre na ausência de eletrólito líquido (ex.: oxidação de aços ao $\\text{O}_2$ ou $\\text{H}_2\\text{S}$ em alta temperatura de fornos petroquímicos), formando filmes de óxido regidos pela relação de Pilling-Bedworth ($R_{\\text{PB}}$).
- **Corrosão Eletroquímica**: exige quatro elementos formando uma pilha: **Ânodo** (onde ocorre oxidação $M \\to M^{n+} + n e^-$ e **desgaste do metal**), **Cátodo** (onde ocorre redução de $\\text{O}_2$ ou $\\text{H}^+$, ficando protegido), **Eletrólito** (meio condutor iônico) e **Ligação metálica** (condução de elétrons). Na **Corrosão Galvânica**, ao acoplar dois metais distintos, o de **menor potencial padrão ($E^0$ mais negativo/menos nobre)** atua como ânodo e corrói-se aceleradamente — cuidado com o **efeito de área**: pequeno ânodo + grande cátodo gera corrosão severa! Formas críticas em dutos e refinarias incluem **pite** (rompimento localizado da película passiva por $\\text{Cl}^-$), **fresta** (aeração diferencial sob juntas), **intergranular** (sensitização em aços inox por precipitação de $\\text{Cr}_{23}\\text{C}_6$) e **CST / SSC** (*Stress Corrosion Cracking* e *Sulfide Stress Cracking*).

### 11.2 Métodos de Proteção Anticorrosiva
**(1) Seleção de Materiais e Inibidores** (anódicos/passivadores ou catódicos/adsorção); **(2) Revestimentos e Pintura** (barreira epóxi, poliuretano ou inibição com primer rico em Zn); e **(3) Proteção Catódica**: transforma toda a estrutura metálica protegida em **cátodo** de uma pilha artificial, por **Anodos de Sacrifício (Galvânica)** (ligas de Mg, Zn ou Al acopladas ao aço sem fonte externa) ou por **Corrente Impressa** (retificador CC conectado a leito de anodos inertes de Fe-Si-Cr ou grafite para grandes dutos terrestres).`,
    mostImportantPoints: [
      'Regra de ouro das pilhas: ÂNODO = Oxidação = Perde elétrons = CORRÓI. CÁTODO = Redução = Recebe elétrons = PROTEGIDO.',
      'Proteção Catódica Galvânica usa anodos mais ativos que o aço carbono (Magnésio para solos de maior resistividade, Zinco e Alumínio para água do mar).',
      'Passivação em aços inoxidáveis deve-se à película finíssima e aderente de óxido de cromo (Cr2O3), que exige no mínimo ~10,5% a 12% de Cr.',
      'Corrosão por pites em meio cloreto é avaliada pelo índice PREN = %Cr + 3,3(%Mo) + 16(%N).',
    ],
    coreEquations: [
      {
        label: 'Equação de Nernst e Índice de Resistência ao Pite (PREN)',
        latex: String.raw`\Delta E = E_{\text{cátodo}} - E_{\text{ânodo}} > 0, \qquad \text{PREN} = \%Cr + 3{,}3(\%Mo) + 16(\%N)`,
        originPrinciple: 'Termodinâmica eletroquímica (ΔG = -n F ΔE < 0 para reação espontânea de corrosão) e correlação ASTM G48.',
        derivationSteps: [
          {
            stepTitle: '1. Espontaneidade da Pilha Eletroquímica',
            explanation: 'Como ΔG = -n·F·ΔE, a corrosão é termodinamicamente espontânea quando ΔE = E_cátodo - E_ânodo > 0 (metal menos nobre oxida-se):',
            latex: String.raw`\Delta G = -n F (E_{\text{cat}} - E_{\text{an}}) < 0 \iff E_{\text{an}} < E_{\text{cat}}`,
          },
        ],
        siUnitsNote: 'F = 96.485 C/mol (Constante de Faraday); taxa mássica perdida segue a Lei de Faraday m = (I·t·M)/(n·F).',
        sourceFooter: 'GENTIL, Vicente. Corrosão, 6ª/7ª ed., LTC, Caps. 4, 15 e 16; ASTM G48.',
      },
    ],
    solvedBookExample: {
      title: 'Seleção de Anodo de Sacrifício para Duto Submarino (Vicente Gentil)',
      statementMarkdown:
        'Em uma tubulação de aço carbono ($E^0_{\\text{Fe}} = -0{,}44\\text{ V}$) enterrada, acopla-se um anodo de zinco ($E^0_{\\text{Zn}} = -0{,}76\\text{ V}$) para proteção catódica. Qual metal atua como ânodo e qual fica protegido?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Comparação dos Potenciais):** O Zinco possui potencial padrão mais negativo ($-0{,}76\\text{ V} < -0{,}44\\text{ V}$).',
        '**Passo 2 (Definição dos Polos):** Portanto, o **Zinco é o ânodo** (sofre oxidação $\\text{Zn} \\to \\text{Zn}^{2+} + 2e^-$ e se consome sacrificando-se) e o **duto de aço torna-se o cátodo**, permanecendo protegido contra a corrosão!',
      ],
      finalAnswer: 'O zinco atua como ânodo de sacrifício; o aço fica polarizado catodicamente (protegido).',
      sourceFooter: 'GENTIL, Vicente. Corrosão, 7ª ed., LTC, Cap. 16 (Proteção Catódica).',
    },
    verifiedBibliographyFooter: [
      'GENTIL, Vicente. Corrosão. 6ª ou 7ª ed. Rio de Janeiro: LTC.',
      'CALLISTER, W. D.; RETHWISCH, D. G. Ciência e Engenharia de Materiais, Cap. 17 (Corrosão e Degradação).',
    ],
  },
  {
    id: 'enf25-12-selecao-materiais',
    editalNumber: 12,
    blockType: 'especifico',
    title: '12. Seleção de Materiais',
    editalVerbatimText:
      'Fatores gerais de influência na seleção de materiais. Principais materiais metálicos e não metálicos de uso industrial e respectivas indicações ao uso.',
    linkedMicrotopicId: 'm-materials-fe',
    weekNumber: 3,
    weekdayName: 'Terça-feira',
    bookChapterTextMarkdown: `### 12.1 Fatores Gerais da Metodologia de Ashby na Seleção de Materiais
A seleção sistemática de um material de engenharia (metodologia de Michael Ashby) equilibra **quatro pilares**: **(1) Requisitos Mecânicos** (rigidez $E$, resistência $\\sigma_y/S_{ut}$, tenacidade à fratura $K_{Ic}$ — critério LBB *Leak-Before-Break*); **(2) Ambiente de Serviço e Temperatura** (fluência/creep em altas temperaturas $T > 0{,}4\\,T_f$, transição dúctil-frágil em temperaturas criogênicas, resistência à corrosão/$\\text{H}_2\\text{S}$ pela NACE MR0175); **(3) Processabilidade** (soldabilidade, usinabilidade, conformabilidade); e **(4) Custo e Disponibilidade**. Na minimização de massa de tirantes, maximiza-se o índice $\\sigma_y / \\rho$; para vigas à flexão, maximiza-se $E^{1/2}/\\rho$ ou $\\sigma_y^{2/3}/\\rho$.

### 12.2 Principais Materiais Metálicos e Não-Metálicos Industriais
- **Metálicos Ferrosos**: Aços Carbono (ASTM A36, API 5L para oleodutos, ASTM A516 Gr. 70 para vasos de pressão); Aços Inoxidáveis **Austeníticos** (AISI 304/316L — estrutura CFC, não magnéticos, sem temperatura de transição dúctil-frágil, excelentes para criogenia GNL, porém suscetíveis a CST por cloretos); **Ferríticos** (430 — CCC, magnéticos); **Martensíticos** (410/420 — temperáveis, facas/válvulas); **Duplex / Superduplex** (2205 / 2507 — ~50% ferrita + 50% austenita, altíssima resistência à corrosão sob tensão e pites em plataformas offshore); **Ferros Fundidos** (cinzento com grafita em veios/boa absorção de vibração; nodular/dúctil com grafita esferoidal e alta tenacidade).
- **Metálicos Não-Ferrosos**: Ligas de Alumínio (baixa massa específica, alta condutividade), Cobre/Latões/Cuproníquel (trocadores marinhos), Níquel/Inconel (altíssima resistência a fluência e corrosão ácida) e Titânio (alta razão resistência/peso e passivação marinha).
- **Não-Metálicos**: **Polímeros** (Termoplásticos como PTFE/Teflon para vedações químicas e PEAD para dutos baixa P; Termofixos como Epóxi; Elastômeros como Viton/Buna-N para O-rings), **Cerâmicas/Refratários** (altíssima dureza e estabilidade térmica em revestimentos de fornos catalíticos FCC) e **Compósitos** (PRFV/fibra de vidro ou carbono em dutos leves anticorrosivos).`,
    mostImportantPoints: [
      'Aço Inoxidável Austenítico (304L, 316L) NÃO tem transição dúctil-frágil em baixas temperaturas (rede CFC!) → material obrigatório para serviço criogênico (GNL a -162 °C).',
      'Ferro Fundido Cinzento possui grafita em lamelas (frágil à tração, excelente amortecimento de vibrações para carcaças de máquinas); Ferro Fundido Nodular possui grafita esferoidal (alta ductilidade e tenacidade).',
      'Índices de desempenho de Ashby para peso mínimo: tração = σ_y/ρ; flexão em viga (rigidez) = E^{1/2}/ρ; flambagem de coluna = E^{1/2}/ρ.',
    ],
    coreEquations: [
      {
        label: 'Índices de Mérito de Ashby (Massa Mínima) e Fratura (K_Ic)',
        latex: String.raw`M_{\text{tração}} = \frac{\sigma_y}{\rho}, \quad M_{\text{viga,rigidez}} = \frac{E^{1/2}}{\rho}, \qquad K_{Ic} = Y\,\sigma\,\sqrt{\pi a_c}`,
        originPrinciple: 'Eliminação da variável livre de área/espessura geométrica na função objetivo massa m = ρ A L sob restrição funcional de resistência ou rigidez.',
        derivationSteps: [
          {
            stepTitle: '1. Tirante de Comprimento L Sob Tração F (Restrição: σ = F/A ≤ σ_y)',
            explanation: 'Eliminando a área livre A ≥ F/σ_y na massa m = ρ A L:',
            latex: String.raw`m \ge (F L)\left(\frac{\rho}{\sigma_y}\right) \implies \text{Minimizar } m \iff \text{Maximizar } M = \frac{\sigma_y}{\rho}`,
          },
          {
            stepTitle: '2. Viga de Seção Quadrada b × b sob Rigidez Fixa (I = b⁴/12 = A²/12)',
            explanation: 'Como a rigidez exige I ≥ C_0 ⇒ A ≥ √(12 C_0), e para I ∝ A² tem-se S = E·I ⇒ A ∝ (1/E)^{1/2}:',
            latex: String.raw`m = \rho A L \propto \frac{\rho}{E^{1/2}} \implies \text{Maximizar } M = \frac{E^{1/2}}{\rho}`,
          },
        ],
        siUnitsNote: 'Na MFLE: se σ dobrar, o tamanho crítico de trinca a_c cai para 1/4!',
        sourceFooter: 'ASHBY, Michael F. Seleção de Materiais no Projeto Mecânico, 4ª ed., Elsevier, Caps. 4 e 5.',
      },
    ],
    solvedBookExample: {
      title: 'Seleção de Aço para Ambiente Criogênico vs. Ambiente Ácido (H₂S)',
      statementMarkdown:
        'Para armazenar Gás Natural Liquefeito (GNL a $-162\\text{ }^\\circ\\text{C}$), por que um aço carbono comum (CCC) é reprovado e indica-se aço inoxidável austenítico AISI 304L (CFC)?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Estrutura Cristalina e Transição Dúctil-Frágil):** Metais de estrutura Cúbica de Corpo Centrado (CCC), como os aços carbono, sofrem queda abrupta da energia absorvida no ensaio Charpy abaixo da Temperatura de Transição Dúctil-Frágil (TTDF), rompendo-se fragilmente sem aviso.',
        '**Passo 2 (Comportamento CFC):** O aço AISI 304L tem matriz austenítica Cúbica de Face Centrada (CFC) com grande número de sistemas de escorregamento ativos mesmo a $-196\\text{ }^\\circ\\text{C}$, preservando elevada tenacidade ao impacto até temperaturas criogênicas.',
      ],
      finalAnswer: 'Redes CFC (inox austenítico 304L/316L, Al, Cu, Ni) não apresentam transição dúctil-frágil brusca.',
      sourceFooter: 'CALLISTER, W. D. Ciência e Engenharia de Materiais, 9ª ed., LTC, Cap. 8 (Fratura e Ensaio Charpy).',
    },
    verifiedBibliographyFooter: [
      'ASHBY, Michael F. Seleção de Materiais no Projeto Mecânico. 4ª ed. Elsevier.',
      'CALLISTER, W. D.; RETHWISCH, D. G. Ciência e Engenharia de Materiais. 9ª ed. LTC.',
    ],
  },
  {
    id: 'enf25-13-metalurgia',
    editalNumber: 13,
    blockType: 'especifico',
    title: '13. Metalurgia',
    editalVerbatimText:
      'Estrutura cristalina dos metais. Propriedades mecânicas dos materiais. Transformações de fase. Diagramas de equilíbrio. Ligas ferro-carbono. Tratamentos térmicos. Mecanismos para aumento da resistência mecânica e tenacidade dos aços-carbono.',
    linkedMicrotopicId: 'm-materials-fe',
    weekNumber: 3,
    weekdayName: 'Segunda-feira',
    bookChapterTextMarkdown: `### 13.1 Estruturas Cristalinas e Propriedades Mecânicas
Os metais cristalizam principalmente em três redes: **CCC** (Ferro-$\\alpha$ ferrita abaixo de $912\\text{ }^\\circ\\text{C}$, Cromo, Tungstênio — $2$ átomos/célula, $FEA = 0{,}68$, $NC = 8$), **CFC** (Ferro-$\\gamma$ austenita entre $912$ e $1394\\text{ }^\\circ\\text{C}$, Al, Cu, Ni — $4$ átomos/célula, $FEA = 0{,}74$, $NC = 12$) e **HC** (Mg, Zn, Ti — $FEA = 0{,}74$, menor ductilidade). No ensaio de tração (ASTM E8), extraem-se o módulo de Young $E$ (rigidez), limite de escoamento ($0{,}2\\%$ offset), limite de resistência à tração ($LRT$), ductilidade (alongamento $\\Delta L/L_0$), **resiliência** (área sob a região elástica) e **tenacidade** (área total até a fratura).

### 13.2 Diagrama Fe-Fe₃C, Curvas TTT/CCT e Tratamentos Térmicos
No sistema **$\text{Fe-Fe}_3\\text{C}$**: aços vão até $2{,}14\\%\\text{ C}$; ferros fundidos de $2{,}14\\%$ a $6{,}70\\%\\text{ C}$. A **reação eutetóide** a $727\\text{ }^\\circ\\text{C}$ transforma Austenita ($\\gamma$, $0{,}76\\%\\text{ C}$) em **Perlita** ($\\alpha + \\text{Fe}_3\\text{C}$ lamelar). Pelo resfriamento fora do equilíbrio (curvas TTT/CCT): resfriamento rápido (têmpera em água/óleo evitando o joelho da curva TTT) gera **Martensita** (estrutura Tetragonal de Corpo Centrado — TCC, transformação **adifusional**, altíssima dureza e fragilidade). Tratamentos térmicos principais: **Recozimento** (resfriamento no forno → baixa dureza, alívio de tensões), **Normalização** (ao ar → grão refinado uniforme), **Têmpera** (resfriamento rápido → martensita dura) e **Revenido** (reaquecimento após têmpera abaixo de $A_1$, essencial para restaurar tenacidade!). **Mecanismos de endurecimento**: **(1)** Solução sólida; **(2)** Encruamento por deformação a frio; **(3)** Precipitação (envelhecimento); e **(4)** **Refino de grão (Hall-Petch $\\sigma_y = \\sigma_0 + k_y d^{-1/2}$)** — único mecanismo que eleva simultaneamente resistência e tenacidade!`,
    mostImportantPoints: [
      'Transformação martensítica é ADIFUSIONAL (não depende de difusão de átomos de carbono, apenas da temperatura entre Ms e Mf). Nunca usar peça temperada sem fazer REVENIMENTO!',
      'Solubilidade máxima de carbono na Ferrita α é minúscula (0,022% C a 727 °C); na Austenita γ chega a 2,14% C (a 1147 °C).',
      'Refino de Grão (Hall-Petch): aumenta o limite de escoamento E também aumenta a tenacidade ao impacto (diminui a temperatura de transição dúctil-frágil)!',
    ],
    coreEquations: [
      {
        label: 'Regra da Alavanca (Diagramas de Equilíbrio) e Equação de Hall-Petch',
        latex: String.raw`W_\alpha = \frac{C_{\text{Fe}_3\text{C}} - C_0}{C_{\text{Fe}_3\text{C}} - C_\alpha}, \qquad \sigma_y = \sigma_0 + k_y\,d^{-1/2}`,
        originPrinciple: 'Balanço de massa de soluto entre fases em equilíbrio isotérmico; empilhamento de discordâncias em contornos de grão.',
        derivationSteps: [
          {
            stepTitle: '1. Conservação de Massa de Carbono para a Regra da Alavanca',
            explanation: 'Sendo W_α + W_β = 1 e a massa total de carbono C0 = W_α C_α + W_β C_β:',
            latex: String.raw`C_0 = W_\alpha C_\alpha + (1 - W_\alpha) C_\beta \implies W_\alpha = \frac{C_\beta - C_0}{C_\beta - C_\alpha}`,
          },
        ],
        siUnitsNote: 'Na Regra da Alavanca para fração de Perlita (eutetóide) logo abaixo de 727 °C, o segmento total da tie-line vai de 0,022% até 0,76% C.',
        sourceFooter: 'CALLISTER, W. D.; RETHWISCH, D. G. Ciência e Engenharia de Materiais, 9ª ed., LTC, Caps. 7, 9 e 10.',
      },
    ],
    solvedBookExample: {
      title: 'Fração de Ferrita Pró-eutetóide e Perlita em Aço AISI 1040 (Callister)',
      statementMarkdown:
        'Considere um aço carbono hipoeutetoide com $C_0 = 0{,}40\\%\\text{ C}$ resfriado lentamente até $726\\text{ }^\\circ\\text{C}$ (onde $C_\\alpha = 0{,}02\\%\\text{ C}$ e $C_{\\text{perlita}} = 0{,}76\\%\\text{ C}$). Calcule a fração mássica de perlita e de ferrita pró-eutetóide.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Fração de Perlita / ex-Austenita a 728 °C):** $W_P = \\frac{C_0 - 0{,}02}{0{,}76 - 0{,}02} = \\frac{0{,}40 - 0{,}02}{0{,}74} = \\frac{0{,}38}{0{,}74} \\approx 51{,}4\\%$.',
        '**Passo 2 (Fração de Ferrita Pró-eutetóide):** $W_{\\alpha,\\text{pró}} = 1 - 0{,}514 = 48{,}6\\%$.',
      ],
      finalAnswer: '51,4% de Perlita e 48,6% de Ferrita pró-eutetóide.',
      sourceFooter: 'CALLISTER, W. D. Ciência e Engenharia de Materiais, 9ª ed., LTC, Cap. 9, Seção 9.19.',
    },
    verifiedBibliographyFooter: [
      'CALLISTER, William D.; RETHWISCH, David G. Ciência e Engenharia de Materiais: Uma Introdução. 9ª ed. LTC.',
      'CHIAVERINI, Vicente. Aços e Ferros Fundidos. 7ª ed. ABM.',
    ],
  },
  {
    id: 'enf25-14-fabricacao',
    editalNumber: 14,
    blockType: 'especifico',
    title: '14. Processos de Fabricação Mecânica',
    editalVerbatimText: 'Conformação mecânica, torneamento, fresamento, furação e retífica.',
    linkedMicrotopicId: 'm-mfg-welding',
    weekNumber: 3,
    weekdayName: 'Quinta-feira',
    bookChapterTextMarkdown: `### 14.1 Conformação Mecânica (Trabalho a Quente vs. Trabalho a Frio)
Processos plásticos deformam o metal com conservação de volume ($A_0 L_0 = A_f L_f$). A fronteira entre **Trabalho a Frio** e **Trabalho a Quente** é a **Temperatura de Recristalização** ($T_{\\text{rec}} \\approx 0{,}4\\text{ a }0{,}5\\,T_f$ em Kelvin): a frio ($T < T_{\\text{rec}}$) ocorre **encruamento** (eleva resistência, piora ductilidade, ótimo acabamento e tolerância dimensional); a quente ($T > T_{\\text{rec}}$) a recristalização dinâmica elimina o encruamento permitindo grandes deformações com menores esforços de prensa, porém gera carepa/oxidação. Principais operações: **Laminação** (chapas/perfis entre cilindros), **Forjamento** (matriz aberta/fechada, ótimo alinhamento de fibras e tenacidade), **Extrusão** (direta/inversa através de matriz por compressão), **Trefilação** (tração através de fieira para fios/arames) e **Estampagem/Embutimento** (chapas finas).

### 14.2 Processos de Usinagem: Torneamento, Fresamento, Furação e Retífica
- **Torneamento**: peça gira em torno do eixo principal ($v_c = \\pi d n / 1000$ [m/min]) e ferramenta monocortante translada em avanço $f$ [mm/rev] com profundidade $a_p$ [mm]. Taxa de remoção $\\text{MRR} = v_c \\cdot f \\cdot a_p$ [cm³/min].
- **Fresamento**: ferramenta multicortante gira enquanto a peça avança. **Fresamento Discordante** (corte contra o avanço, espessura de cavaco cresce de zero ao máximo, puxa a peça) vs. **Fresamento Concordante** (ferramenta gira no sentido do avanço, melhor acabamento e vida útil em máquinas CNC sem folga).
- **Furação**: broca helicoidal com duas arestas; velocidade de corte varia radialmente (zero no centro da broca!).
- **Retificação**: processo por abrasão com rebolo rotativo (grãos de $\\text{Al}_2\\text{O}_3$, $\\text{SiC}$ ou CBN/diamante) de geometria não definida, usado para acabamento de altíssima precisão ($R_a$) e aços já temperados. Vida da ferramenta rege-se pela **Equação de Taylor** $V\\,T^n = C$.`,
    mostImportantPoints: [
      'A distinção entre Trabalho a Frio e Trabalho a Quente NÃO é a temperatura ambiente (25 °C), e sim estar abaixo ou acima da Temperatura de Recristalização do metal (~0,4 T_fusão em K)!',
      'Extrusão empurra o tarugo sob compressão; Trefilação PUXA o fio/barra sob tração através da fieira.',
      'A Equação de Taylor (V · T^n = C) mostra que aumentar a velocidade de corte V reduz drasticamente a vida T da ferramenta (para metal duro, n ≈ 0,25 ⇒ dobrar V reduz T em 16 vezes!).',
    ],
    coreEquations: [
      {
        label: 'Equação de Vida da Ferramenta de Taylor e Taxa de Remoção (Torneamento)',
        latex: String.raw`V \cdot T^n = C, \qquad v_c = \frac{\pi\,d\,n}{1000}\;[\text{m/min}], \qquad \text{MRR} = v_c \cdot f \cdot a_p\;[\text{cm}^3/\text{min}]`,
        originPrinciple: 'Ajuste log-log experimental de desgaste de flanco V_B versus velocidade de corte V; geometria de remoção cilíndrica.',
        derivationSteps: [
          {
            stepTitle: '1. Comparação entre Duas Velocidades de Corte (V1, T1) e (V2, T2)',
            explanation: 'Como o produto V·T^n é uma constante do par ferramenta-peça:',
            latex: String.raw`V_1 T_1^n = V_2 T_2^n \implies T_2 = T_1 \left(\frac{V_1}{V_2}\right)^{1/n}`,
          },
        ],
        siUnitsNote: 'Na fórmula de MRR, usar v_c em m/min, f em mm e a_p em mm: o resultado sai direto em cm³/min!',
        sourceFooter: 'MACHADO, A. R. et al. Teoria da Usinagem dos Materiais, 3ª ed., Blucher; CHIAVERINI, V. Tecnologia Mecânica.',
      },
    ],
    solvedBookExample: {
      title: 'Impacto da Velocidade de Corte pela Equação de Taylor (Machado)',
      statementMarkdown:
        'Em torneamento com inserto de metal duro ($n = 0{,}25$), uma velocidade de corte $V_1 = 200\\text{ m/min}$ propicia vida útil de aresta $T_1 = 32\\text{ min}$. Qual deve ser a nova vida $T_2$ se a velocidade for reduzida para $V_2 = 100\\text{ m/min}$?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Relação de Taylor):** $T_2 = T_1 \\left(\\frac{V_1}{V_2}\\right)^{1/n}$.',
        '**Passo 2 (Expoente $1/n$):** Para $n = 0{,}25$, $1/n = 4$. Logo, $T_2 = 32 \\times \\left(\\frac{200}{100}\\right)^4 = 32 \\times 16 = 512\\text{ min}$.',
      ],
      finalAnswer: 'T2 = 512 minutos.',
      sourceFooter: 'MACHADO, A. R. et al. Teoria da Usinagem dos Materiais, 3ª ed., Editora Blucher, Cap. 6.',
    },
    verifiedBibliographyFooter: [
      'MACHADO, Álisson R.; ABRÃO, A. M.; COELHO, R. T.; SILVA, M. B. Teoria da Usinagem dos Materiais. 3ª ed. Blucher.',
      'CHIAVERINI, Vicente. Tecnologia Mecânica — Vols. II e III. McGraw-Hill.',
      'DIETER, George E. Metalurgia Mecânica. Guanabara Dois.',
    ],
  },
  {
    id: 'enf25-15-soldagem',
    editalNumber: 15,
    blockType: 'especifico',
    title: '15. Soldagem',
    editalVerbatimText:
      'Ciclo térmico, pré-aquecimento, pós-aquecimento, tratamentos térmicos, fissuração a quente e de coesão interlamelar. Processos de Soldagem: soldagem a gás e oxicorte, soldagem elétrica com eletrodo revestido, processo TIG (“Tungsten Inert Gas”), processo MIG (“Metal Inert Gas”), processo MAG (“Metal Active Gas”), processo arco submerso.',
    linkedMicrotopicId: 'm-mfg-welding',
    weekNumber: 3,
    weekdayName: 'Sexta-feira',
    bookChapterTextMarkdown: `### 15.1 Ciclo Térmico, Pré/Pós-Aquecimento, PWHT e Mecanismos de Fissuração
O **aporte térmico (Heat Input)** $H = \\eta V I / v$ [kJ/mm] determina a taxa de resfriamento e a extensão da **Zona Termicamente Afetada (ZTA)**. Em aços de alto **Carbono Equivalente ($\\text{CE}_{\\text{IIW}}$)**, o **Pré-aquecimento** reduz o gradiente térmico e desacelera o resfriamento (evitando formação de martensita frágil na ZTA). O **Pós-aquecimento** ($150\\text{ a }250\\text{ }^\\circ\\text{C}$ logo após soldar) promove a **efusão do hidrogênio difusível** antes de trincar; já o **TTAT / PWHT** (Tratamento Térmico de Alívio de Tensões, ex. $600\\text{ }^\\circ\\text{C}$ na ASME VIII) reduz tensões residuais e reverte martensita.
- **Trincas / Fissuração**:
  1. **Fissuração a Quente** (de solidificação): ocorre na Zona Fundida durante a solidificação por filmes líquidos de **baixo ponto de fusão** ricos em Enxofre ($\\text{S}$) e Fósforo ($\\text{P}$) — mitigada por Mn (forma $\\text{MnS}$ de alto ponto de fusão) e controle do teor de ferrita delta.
  2. **Fissuração a Frio** (por Hidrogênio): ocorre horas após a solda na ZTA quando coincidem **Microestrutura frágil (Martensita) + Hidrogênio difusível + Tensões residuais de tração**.
  3. **Decoesão Interlamelar (Lamellar Tearing)**: ocorre em juntas tipo T/canto em chapas espessas devido a **inclusões não-metálicas alongadas na laminação (MnS)** paralelas à superfície submetidas a tração na direção da **espessura** (direção Z).

### 15.2 Processos de Soldagem & Oxicorte (ASME IX / AWS)
- **Oxicorte & Soldagem a Gás**: usa oxiacetileno (chama neutra, oxidante ou redutora). No oxicorte, o corte do aço carbono é feito por **reação química exotérmica** do jato de $\\text{O}_2$ puro com o ferro aquecido ao rubro formando óxido líquido (inaplicável a aços inox e alumínio porque $\\text{Cr}_2\\text{O}_3$ e $\\text{Al}_2\\text{O}_3$ têm ponto de fusão maior que o metal base!).
- **Eletrodo Revestido (SMAW)**: eletrodo consumível revestido (celulósico E6010 — alta penetração em raiz de oleodutos; rutílico E6013 — fácil arco; **básico E7018** — baixíssimo hidrogênio, exige estufa de secagem para evitar trinca a frio!).
- **TIG (GTAW)**: eletrodo **não consumível** de tungstênio, gás **inerte** (Ar ou He), máxima qualidade e controle (usado em passe de raiz de tubulações e aços inox/ligas especiais).
- **MIG / MAG (GMAW)**: arame maciço **consumível** contínuo. **MIG** usa gás puramente inerte (Ar/He, para Al/Cu/Inox); **MAG** usa gás **ativo** ($\\text{CO}_2$ puro ou $\\text{Ar} + \\text{CO}_2 / \\text{O}_2$, para aços carbono e baixa liga).
- **Arco Submerso (SAW)**: arame contínuo sob camada espessa de **fluxo granular** (arco oculto sem radiação visível), altíssima taxa de deposição e penetração — restrito às posições plana e horizontal (vasos de pressão e estaleiros).`,
    mostImportantPoints: [
      'Trinca a Quente = Filme líquido de S/P nos contornos durante solidificação. Trinca a Frio = Martensita + Hidrogênio + Tensão residual. Decoesão Interlamelar = Tração na espessura (eixo Z) + inclusões alongadas em juntas T.',
      'Eletrodos básicos (E7018) produzem metal de solda com baixíssimo hidrogênio e alta tenacidade ao impacto, mas são higroscópicos e DEVEM ser armazenados/ressacados em estufas.',
      'TIG usa eletrodo NÃO consumível de Tungstênio + Gás INERTE; MIG usa arame consumível + Gás INERTE; MAG usa arame consumível + Gás ATIVO (CO2).',
      'Oxicorte convencional NÃO corta aço inox ou alumínio devido aos óxidos refratários de cromo e alumínio.',
    ],
    coreEquations: [
      {
        label: 'Aporte Térmico (Heat Input) e Carbono Equivalente (IIW)',
        latex: String.raw`H = \frac{\eta\,V\,I}{v}\;[\text{kJ/mm}], \qquad \text{CE}_{\text{IIW}} = \%C + \frac{\%Mn}{6} + \frac{\%Cr + \%Mo + \%V}{5} + \frac{\%Ni + \%Cu}{15}`,
        originPrinciple: 'Energia elétrica do arco por unidade de comprimento soldado; contribuição relativa dos elementos de liga para temperabilidade.',
        derivationSteps: [
          {
            stepTitle: '1. Balanço de Potência por Comprimento Soldado',
            explanation: 'A potência elétrica total V·I multiplicada pela eficiência térmica do processo η e dividida pela velocidade linear v [mm/s] fornece a energia por mm:',
            latex: String.raw`H = \frac{\eta \cdot V \cdot I}{1000 \cdot v_{[\text{mm/s}]}}\;[\text{kJ/mm}]`,
          },
        ],
        siUnitsNote: 'Quanto maior CE_IIW (> 0,45%), maior a temperabilidade e a exigência de pré-aquecimento e eletrodo básico E7018.',
        sourceFooter: 'MODENESI, Paulo J.; MARQUES, Paulo V. Soldagem: Fundamentos e Tecnologia, 4ª ed., Ed. UFMG; AWS D1.1.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de Heat Input na Soldagem a Arco Submerso (ASME IX)',
      statementMarkdown:
        'Uma costura longitudinal de vaso de pressão é soldada por **Arco Submerso (SAW)** ($\\eta = 0{,}95$) com tensão $V = 30\\text{ V}$, corrente $I = 500\\text{ A}$ e velocidade $v = 7{,}5\\text{ mm/s}$. Qual o aporte térmico $H$ em $\\text{kJ/mm}$?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Potência útil transferida):** $P_u = 0{,}95 \\times 30 \\times 500 = 14.250\\text{ W} = 14{,}25\\text{ kW}$ ($14{,}25\\text{ kJ/s}$).',
        '**Passo 2 (Divisão pela Velocidade):** $H = \\frac{14{,}25\\text{ kJ/s}}{7{,}5\\text{ mm/s}} = 1{,}90\\text{ kJ/mm}$.',
      ],
      finalAnswer: 'H = 1,90 kJ/mm.',
      sourceFooter: 'MODENESI, Paulo J.; MARQUES, Paulo V. Soldagem: Fundamentos e Tecnologia, 4ª ed., Editora UFMG.',
    },
    verifiedBibliographyFooter: [
      'MARQUES, Paulo V.; MODENESI, Paulo J.; BRACARENSE, Alexandre Q. Soldagem: Fundamentos e Tecnologia. 4ª ed. Editora UFMG.',
      'Código ASME Boiler and Pressure Vessel Code (BPVC) Section IX — Welding and Brazing Qualifications.',
    ],
  },
  {
    id: 'enf25-16-estatistica',
    editalNumber: 16,
    blockType: 'especifico',
    title: '16. Estatística e Probabilidade em Engenharia',
    editalVerbatimText:
      'Noções de Estatística e Probabilidade com aplicações em Engenharia.',
    linkedMicrotopicId: 'm-maint-reliability',
    weekNumber: 4,
    weekdayName: 'Quarta-feira',
    bookChapterTextMarkdown: `### 16.1 Estatística Descritiva, Probabilidade Condicional e Teorema de Bayes
Medidas de posição central: **Média** ($\\bar{x} = \\frac{1}{n}\\sum x_i$), **Mediana** (robusta a *outliers*) e **Moda**. Medidas de dispersão: **Variância Amostral** $s^2 = \\frac{1}{n-1}\\sum(x_i - \\bar{x})^2$, **Desvio Padrão** ($s$) e **Coeficiente de Variação** $CV = s / \\bar{x}$ (adimensional!). Na teoria das probabilidades: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$; **Probabilidade Condicional** $P(A|B) = P(A \\cap B) / P(B)$ (independência se $P(A \\cap B) = P(A)P(B)$); e **Teorema de Bayes**: $P(B_k | A) = \\frac{P(A|B_k)P(B_k)}{\\sum_i P(A|B_i)P(B_i)}$ (muito cobrado em inspeção de defeitos/END!).

### 16.2 Distribuições Discretas e Contínuas Aplicadas à Engenharia e Confiabilidade
- **Binomial**: $n$ ensaios independentes com sucesso $p$: $P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}$, $\\mu = np$, $\\sigma^2 = np(1-p)$.
- **Poisson**: contagem de eventos raros (ex.: defeitos por metro de solda ou falhas por hora): $P(X=k) = e^{-\\lambda} \\lambda^k / k!$, $\\mu = \\sigma^2 = \\lambda$.
- **Normal (Gaussiana)**: simétrica em torno de $\\mu$, padronizada por $Z = (X - \\mu)/\\sigma$ (~68,3% em $\\pm 1\\sigma$; **95,4% em $\\pm 2\\sigma$**; 99,7% em $\\pm 3\\sigma$ — base das Cartas de Controle Estatístico de Processo CEP).
- **Exponencial e Weibull (Confiabilidade NBR 5462)**: $R(t) = e^{-\\lambda t}$ (taxa de falha constante, sem memória, $R(\\text{MTBF}) = e^{-1} = 36{,}8\\%$). Na distribuição de **Weibull**, o parâmetro de forma $\\beta$ descreve a **Curva da Banheira**: $\\beta < 1$ (mortalidade infantil), $\\beta = 1$ (falhas aleatórias/exponencial) e $\\beta > 1$ (desgaste/fadiga).`,
    mostImportantPoints: [
      'A variância amostral divide por (n - 1) graus de liberdade (correção de Bessel), enquanto a variância populacional divide por N.',
      'Na distribuição Normal, a soma de variáveis normais independentes X + Y tem variância igual à SOMA das variâncias: σ²_{X+Y} = σ²_X + σ²_Y (mesmo que seja subtração X - Y, a variância SOMA!).',
      'Weibull: β < 1 (taxa decrescente), β = 1 (constante = Exponencial), β > 1 (crescente = desgaste). Manutenção preventiva por tempo só reduz falha quando β > 1!',
    ],
    coreEquations: [
      {
        label: 'Teorema de Bayes e Distribuições Exponencial / Weibull de Confiabilidade',
        latex: String.raw`P(H_k|E) = \frac{P(E|H_k)P(H_k)}{\sum_i P(E|H_i)P(H_i)}, \qquad R(t) = \exp\!\left[-\left(\frac{t}{\eta}\right)^\beta\right]`,
        originPrinciple: 'Axioma da probabilidade condicional P(H ∩ E) = P(H|E)P(E) = P(E|H)P(H); função de risco de potência h(t) = (β/η)(t/η)^{β-1}.',
        derivationSteps: [
          {
            stepTitle: '1. Confiabilidade a partir da Taxa de Falhas Instantânea h(t)',
            explanation: 'Pela relação universal R(t) = exp(-∫ h(u) du), substituindo h(t) de Weibull (e fazendo β = 1, λ = 1/η para o caso exponencial):',
            latex: String.raw`R(t) = \exp\left(-\int_0^t \frac{\beta}{\eta}\left(\frac{u}{\eta}\right)^{\beta - 1} du\right) = \exp\left[-\left(\frac{t}{\eta}\right)^\beta\right]`,
          },
        ],
        siUnitsNote: 'Quando β = 1, η equivale ao MTBF = 1/λ e R(MTBF) = 1/e ≈ 36,79%.',
        sourceFooter: 'MONTGOMERY, D. C.; RUNGER, G. C. Estatística Aplicada e Probabilidade para Engenheiros, 6ª ed., LTC, Caps. 2, 4 e 15.',
      },
    ],
    solvedBookExample: {
      title: 'Aplicação do Teorema de Bayes em Ensaio Não Destrutivo de Solda (Montgomery)',
      statementMarkdown:
        'Em um lote de juntas soldadas, $2\\%$ contêm trincas reais ($P(T) = 0{,}02$). Um aparelho de ultrassom detecta corretamente $95\\%$ das trincas ($P(+|T) = 0{,}95$), mas gera $5\\%$ de falso alarme em soldas perfeitas ($P(+|T^c) = 0{,}05$). Se o ultrassom acusar alarme positivo ($+$), qual a probabilidade real de a junta ter trinca ($P(T|+)$)?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Probabilidade Total de Alarme Positivo):** $P(+) = P(+|T)P(T) + P(+|T^c)P(T^c) = (0{,}95)(0{,}02) + (0{,}05)(0{,}98) = 0{,}019 + 0{,}049 = 0{,}068$.',
        '**Passo 2 (Teorema de Bayes):** $P(T|+) = \\frac{0{,}019}{0{,}068} \\approx 27{,}94\\%$.',
      ],
      finalAnswer: '27,94% de chance real (o exame precisa de confirmação radiográfica complementar!).',
      sourceFooter: 'MONTGOMERY, D. C.; RUNGER, G. C. Estatística Aplicada e Probabilidade para Engenheiros, 6ª ed., LTC, Cap. 2.',
    },
    verifiedBibliographyFooter: [
      'MONTGOMERY, Douglas C.; RUNGER, George C. Estatística Aplicada e Probabilidade para Engenheiros. 6ª ed. LTC.',
      'LAFRAIA, João Ricardo Barusso. Manual de Confiabilidade, Mantenabilidade e Disponibilidade. Qualitymark / ABNT NBR 5462.',
    ],
  },
  {
    id: 'enf25-17-eletrotecnica',
    editalNumber: 17,
    blockType: 'especifico',
    title: '17. Eletrotécnica (Geradores e Motores Elétricos)',
    editalVerbatimText: 'Princípios de funcionamento de geradores e motores elétricos.',
    linkedMicrotopicId: 'e-mach-mit',
    secondaryMicrotopicIds: ['e-mach-sync', 'e-circuits-ac3'],
    weekNumber: 4,
    weekdayName: 'Segunda-feira',
    bookChapterTextMarkdown: `### 17.1 Fundamentos Eletromagnéticos e Sistemas Trifásicos
Toda máquina elétrica rotativa converte energia via **Lei de Faraday** ($e = -d\\lambda/dt$, ação geradora $E = B l v$) e **Força de Lorentz** ($\\mathbf{F} = I\\,\\mathbf{L} \\times \\mathbf{B}$, ação motora). Em redes industriais trifásicas ($V_L = \\sqrt{3}\\,V_f$ em estrela Y, $I_L = \\sqrt{3}\\,I_f$ em triângulo $\\Delta$), as potências são $P = \\sqrt{3} V_L I_L \\cos\\varphi$ [W], $Q = \\sqrt{3} V_L I_L \\sin\\varphi$ [VAr] e $S = \\sqrt{P^2 + Q^2}$ [VA].

### 17.2 Motores de Indução Trifásicos (MIT), Máquinas Síncronas e Máquinas CC
- **Motor de Indução Trifásico (MIT — Gaiola de Esquilo)**: é o cavalo de batalha para acionar bombas e compressores Petrobras! As correntes trifásicas do estator criam um **campo magnético girante** na velocidade síncrona $n_s = 120 f / p$ [rpm]. O rotor gira ligeiramente abaixo ($n < n_s$) caracterizando o **escorregamento** $s = (n_s - n)/n_s$ — pois se $n = n_s$, não haveria variação de fluxo nem corrente induzida ($f_2 = s f_1$)! No balanço do entreferro, $P_{j2} = s P_{\\text{ef}}$ e $P_{\\text{mec}} = (1-s)P_{\\text{ef}}$. Na **partida**, a corrente atinge $6\\text{ a }8\\times I_n$, exigindo **Chave Estrela-Triângulo** ($I_{\\text{partida}}$ e $T_{\\text{partida}}$ reduzem a **$1/3$**!), Soft-Starter ou **Inversor de Frequência** (controle escalar $V/f$ constante).
- **Geradores e Motores Síncronos**: o rotor excitado por CC (ou ímãs permanentes) gira **sincronizado** exatamente a $n = n_s = 120f/p$. No **Gerador Síncrono**, a frequência/potência ativa depende do torque mecânico da turbina e do ângulo de carga $\\delta$ ($P = \\frac{V_t E_f}{X_s}\\sin\\delta$), enquanto a **tensão e potência reativa $Q$** são controladas pela corrente de excitação de campo $I_f$ (**sobre-excitado fornece reativos / fator de potência em atraso; subexcitado absorve reativos / motor síncrono como condensador síncrono!**).
- **Máquinas de Corrente Contínua (CC)**: comutador mecânico + escovas; $E_a = K_a \\Phi \\omega$ e torque $T = K_a \\Phi I_a$. Motor CC **série** possui altíssimo torque de partida ($T \\propto I_a^2$), mas dispara a velocidade se ficar em vazio!`,
    mostImportantPoints: [
      'Na partida Estrela-Triângulo (Y-Δ), o motor DEVE possuir 6 ou 12 terminais e sua tensão nominal em Δ deve coincidir com a tensão da rede (ex.: 220/380 V em rede 220 V)! A corrente e o conjugado caem para 1/3 (33,3%).',
      'Um MIT NUNCA gira na velocidade síncrona como motor (s > 0 sempre); se for tracionado acima de ns (s < 0), passa a operar como GERADOR assíncrono!',
      'Gerador Síncrono: Turbina (governador) controla Potência Ativa P e Frequência; Corrente de Campo (AVR) controla Potência Reativa Q e Tensão.',
      'Aumentar a resistência rotórica R2 de um MIT (rotor bobinado) aumenta o escorregamento de torque máximo s_máx, mas NÃO altera o valor absoluto do conjugado máximo T_máx (Fórmula de Kloss).',
    ],
    coreEquations: [
      {
        label: 'Velocidade Síncrona, Escorregamento e Balanço no Entreferro (MIT)',
        latex: String.raw`n_s = \frac{120\,f}{p}, \quad s = \frac{n_s - n}{n_s}, \qquad P_{\text{mec}} = (1 - s)\,P_{\text{ef}}, \quad P_{j2} = s\,P_{\text{ef}}`,
        originPrinciple: 'Distribuição espacial senoidal dos p polos do estator e balanço de torque síncrono T_ind = P_ef / ω_s.',
        derivationSteps: [
          {
            stepTitle: '1. Relação entre Potência no Entreferro P_ef e Potência Mecânica P_mec',
            explanation: 'O torque eletromagnético do estator é T_ind = P_ef / ω_s, e o torque no eixo gira a ω_r = (1 - s)ω_s. Logo:',
            latex: String.raw`P_{\text{mec}} = T_{\text{ind}} \cdot \omega_r = \left(\frac{P_{\text{ef}}}{\omega_s}\right)(1 - s)\omega_s = (1 - s) P_{\text{ef}}`,
          },
          {
            stepTitle: '2. Perda Joule no Cobre do Rotor (P_j2)',
            explanation: 'Pela conservação de potência no rotor, a diferença P_ef - P_mec é dissipada em calor no rotor:',
            latex: String.raw`P_{j2} = P_{\text{ef}} - P_{\text{mec}} = s\,P_{\text{ef}}`,
          },
        ],
        siUnitsNote: 'p é sempre o número TOTAL de polos (par: 2, 4, 6, 8...); se usar pares de polos P_p = p/2, o numerador vira 60·f / P_p.',
        sourceFooter: 'CHAPMAN, Stephen J. Fundamentos de Máquinas Elétricas, 5ª ed., McGraw-Hill, Cap. 6, Seções 6.1 a 6.4.',
      },
    ],
    solvedBookExample: {
      title: 'Cálculo de Escorregamento e Frequência Rotórica de MIT (Chapman)',
      statementMarkdown:
        'Um motor de indução trifásico de $p = 4$ polos, $60\\text{ Hz}$, acoplado a uma bomba centrífuga gira a plena carga em $n = 1746\\text{ rpm}$. Calcule a velocidade síncrona $n_s$, o escorregamento $s$ e a frequência das correntes rotóricas $f_2$.',
      resolutionStepsMarkdown: [
        '**Passo 1 (Velocidade Síncrona):** $n_s = \\frac{120 \\times 60}{4} = 1800\\text{ rpm}$.',
        '**Passo 2 (Escorregamento):** $s = \\frac{1800 - 1746}{1800} = \\frac{54}{1800} = 0{,}03 = 3\\%$.',
        '**Passo 3 (Frequência no Rotor):** $f_2 = s \\cdot f_1 = 0{,}03 \\times 60 = 1{,}8\\text{ Hz}$.',
      ],
      finalAnswer: 'n_s = 1800 rpm, s = 3% e f2 = 1,8 Hz.',
      sourceFooter: 'CHAPMAN, S. J. Fundamentos de Máquinas Elétricas, 5ª ed., McGraw-Hill, Cap. 6.',
    },
    verifiedBibliographyFooter: [
      'CHAPMAN, Stephen J. Fundamentos de Máquinas Elétricas. 5ª ed. McGraw-Hill.',
      'FITZGERALD, A. E.; KINGSLEY, C.; UMANS, S. D. Máquinas Elétricas. 7ª ed. McGraw-Hill.',
    ],
  },
  {
    id: 'enf25-18-seguranca',
    editalNumber: 18,
    blockType: 'especifico',
    title: '18. Segurança do Trabalho e Meio Ambiente',
    editalVerbatimText:
      'Normas regulamentadoras sobre Equipamentos de Proteção Individual (EPI), Programa de Prevenção de Riscos Ambientais (PPRA), Segurança no Trabalho em Máquinas e Equipamentos, Atividades e Operações Perigosas.',
    linkedMicrotopicId: 'm-equip-nr13',
    secondaryMicrotopicIds: ['e-prot-nr10'],
    weekNumber: 4,
    weekdayName: 'Terça-feira',
    bookChapterTextMarkdown: `### 18.1 Hierarquia de Controle e NR-06 (Equipamentos de Proteção Individual — EPI)
Pela **NR-01 / NR-09 / NR-06**, a proteção coletiva (**EPC**) tem **prioridade obrigatória** sobre o **EPI**! O EPI só deve ser utilizado: **(a)** enquanto as medidas de proteção coletiva não oferecerem completa proteção; **(b)** enquanto estiverem sendo implantadas as medidas coletivas; ou **(c)** para atender situações de emergência. Compete ao **empregador**: adquirir apenas EPI com **Certificado de Aprovação (CA)** válido emitido pelo órgão competente, exigir seu uso, **fornecer gratuitamente** ao trabalhador e responsabilizar-se pela higienização e manutenção periódica. Compete ao **trabalhador**: usar para a finalidade a que se destina, responsabilizar-se pela **guarda e conservação**, comunicar extravio/alteração e cumprir as determinações.

### 18.2 PPRA (NR-09 antiga → PGR/GRO na NR-01 atual), Máquinas (NR-12) e Periculosidade (NR-16)
- **PPRA / PGR (NR-09 / NR-01)**: O histórico PPRA visava à preservação da saúde pela antecipação, reconhecimento, avaliação e controle de riscos ambientais (**Físicos** — ruído, vibração, calor, pressões anormais, radiações; **Químicos** — gases, vapores, poeiras, névoas; **Biológicos** — bactérias, fungos, vírus). Na norma atualizada, integra-se ao **Gerenciamento de Riscos Ocupacionais (GRO / PGR — NR-01)** somando riscos ergonômicos e de acidentes/mecânicos!
- **Segurança em Máquinas e Equipamentos (NR-12)**: exige **proteções fixas ou móveis com intertravamento** em zonas de perigo, princípio da **falha segura (fail-safe)**, dispositivos de parada de emergência monitorados em duplo canal (nunca devem ser a única proteção!), bloqueio/etiquetagem (**LOTO — Lockout/Tagout**) em manutenções e **tensão máxima de $25\\text{ V}$ CA ou $60\\text{ V}$ CC** nos circuitos de comando de partida/parada!
- **Atividades e Operações Perigosas (NR-16)**: garante **Adicional de Periculosidade de $30\\%$ sobre o salário base** (sem acréscimos de gratificações/prêmios; **não cumulativo** com adicional de insalubridade de 10%/20%/40% do salário mínimo) para exposição a **explosivos, inflamáveis, energia elétrica (Anexo 4), radiações ionizantes** e segurança pessoal/patrimonial.`,
    mostImportantPoints: [
      'Adicional de Periculosidade (NR-16) = 30% sobre o SALÁRIO-BASE. Adicional de Insalubridade (NR-15) = 10% (mínimo), 20% (médio) ou 40% (máximo) sobre o SALÁRIO MÍNIMO (ou piso conforme jurisprudência/CCT).',
      'NR-06: Empregador FORNECE gratuitamente (com CA válido) e higieniza/substitui; Empregado GUARDA, conserva e usa corretamente.',
      'Riscos Ambientais do PPRA clássico (NR-09): APENAS Físicos, Químicos e Biológicos! Riscos Ergonômicos e Mecânicos (Acidentes) integram o PGR/GRO atual (NR-01), mas não eram do PPRA estrito de 1994.',
      'NR-12 exige circuitos de comando de partida/parada alimentados em extra-baixa tensão (≤ 25 Vca ou ≤ 60 Vcc) e dispositivos de parada de emergência em categoria segura (não substituem proteções fixas/móveis!).',
    ],
    coreEquations: [
      {
        label: 'Limites Normativos NR-06, NR-12, NR-13 e NR-16',
        latex: String.raw`\text{Periculosidade} = 30\% \times \text{Salário-Base}, \qquad V_{\text{comando, NR-12}} \le 25\text{ V}_{\text{CA}} \; (60\text{ V}_{\text{CC}}), \qquad P\cdot V_{\text{NR-13}} \;[\text{MPa}\cdot\text{m}^3]`,
        originPrinciple: 'Portarias Normativas do Ministério do Trabalho e Emprego (Consolidação das Normas Regulamentadoras).',
        derivationSteps: [
          {
            stepTitle: '1. Cálculo Prático de Adicional Trabalhista (CLT / NR-16 vs. NR-15)',
            explanation: 'Trabalhador exposto simultaneamente a risco perigoso e insalubre deve optar por apenas um dos adicionais (não cumulatividade legal pela CLT Art. 193 §2º):',
            latex: String.raw`\text{Periculosidade (NR-16)} = 0{,}30 \times S_{\text{base}} \quad \text{vs.} \quad \text{Insalubridade (NR-15)} = \{0{,}10;\,0{,}20;\,0{,}40\} \times S_{\text{mín}}`,
          },
        ],
        siUnitsNote: 'Na NR-13 atualizada, vasos de pressão enquadram-se a partir de P·V > 8 kPa·m³ (0,008 MPa·m³) ou fluidos Classe A independente de P·V!',
        sourceFooter: 'MINISTÉRIO DO TRABALHO E EMPREGO (MTE). Normas Regulamentadoras NR-01, NR-06, NR-09, NR-12, NR-13 e NR-16 (gov.br/trabalho-e-emprego).',
      },
    ],
    solvedBookExample: {
      title: 'Responsabilidades na NR-06 e Enquadramento de Periculosidade (NR-16 — Cebraspe)',
      statementMarkdown:
        'Um técnico de campo recebe salário-base de $\\text{R\\$ } 5.000{,}00$ atuando em área de inflamáveis líquidos com tanques acima de $200\\text{ L}$ (NR-16 Anexo 2) e também exposto a ruído acima do limite de tolerância em grau médio (NR-15: $20\\%$, salário mínimo hipotético $\\text{R\\$ } 1.400{,}00$). Qual adicional é financeiramente mais vantajoso caso ele faça a opção legal?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Adicional de Periculosidade NR-16):** $30\\% \\times 5.000{,}00 = \\text{R\\$ } 1.500{,}00$.',
        '**Passo 2 (Adicional de Insalubridade Grau Médio NR-15):** $20\\% \\times 1.400{,}00 = \\text{R\\$ } 280{,}00$.',
        '**Passo 3 (Regra de Não-Cumulatividade CLT Art. 193 §2º):** Como os adicionais não se acumulam, o empregado opta pelo de **Periculosidade (R$ 1.500,00)**.',
      ],
      finalAnswer: 'Adicional de Periculosidade de R$ 1.500,00 (30% sobre o salário-base).',
      sourceFooter: 'BRASIL. CLT Art. 193 e Normas Regulamentadoras NR-15 e NR-16 (MTE).',
    },
    verifiedBibliographyFooter: [
      'MINISTÉRIO DO TRABALHO E EMPREGO. NR-01 (GRO/PGR), NR-06 (EPI), NR-09, NR-10, NR-12 (Máquinas), NR-13 (Caldeiras/Vasos) e NR-16 (Periculosidade).',
      'SALIBA, Tuffi Messias. Curso Básico de Segurança e Higiene Ocupacional. LTr.',
    ],
  },
  {
    id: 'enf25-19-portugues',
    editalNumber: 19,
    blockType: 'geral',
    title: 'Conhecimentos Gerais: Língua Portuguesa (10 Questões)',
    editalVerbatimText:
      'Prova Objetiva Conhecimentos Gerais Petrobras: 10 Questões de Língua Portuguesa (Compreensão e Interpretação de Textos, Coesão/Coerência, Conjunções, Regência, Crase, Concordância e Pontuação).',
    linkedMicrotopicId: 'b-pt-cesgranrio',
    weekNumber: 4,
    weekdayName: 'Quinta-feira',
    bookChapterTextMarkdown: `### G1. Conectivos Argumentativos, Crase, Regência e Concordância (Padrão Cesgranrio/Cebraspe)
- **Conjunções que mais caem**: **Concessivas** (*embora, conquanto, posto que, ainda que, malgrado, não obstante* + Subjuntivo) vs. **Causais/Explicativas** (*porquanto, visto que, já que, uma vez que, na medida em que*) vs. **Proporcionais** (*à medida que, à proporção que*). Jamais confunda **"conquanto"** (concessivo = embora) com **"porquanto"** (causal = porque)!
- **Crase**: Ocorre na fusão da preposição $a$ com o artigo $a$ ou pronome demonstrativo *aquele(s)/aquela(s)/aquilo*. **PROIBIDO** usar crase: antes de **verbo** (*a partir*), **palavra masculina** (*a prazo*), **pronomes em geral** (*a ela, a Vossa Senhoria*), **"a" no singular antes de plural** (*referente a normas*) e **expressões com palavras repetidas** (*frente a frente*).
- **Partícula SE (Voz Passiva vs. Indeterminação)**: Com VTD (*Calibraram-se os transmissores*), o verbo concorda no plural com o sujeito paciente! Com VTI/VI (*Precisa-se de engenheiros*, *Trata-se de normas*), o verbo fica obrigatoriamente na 3ª pessoa do **singular**! Verbo **Haver** (existir/tempo) e **Fazer** (tempo/clima) são **impessoais** e ficam no singular (*Houve falhas*, *Faz dois meses*).
- **Coesão Anafórica**: entre dois referentes, **este** retoma o mais **próximo** (último citado) e **aquele** retoma o mais **distante** (primeiro citado).`,
    mostImportantPoints: [
      'Tabela de Ouro dos Conectivos: "Conquanto" e "Posto que" = Concessão (embora). "Porquanto" e "Na medida em que" = Causa (porque). "À medida que" = Proporção.',
      'Regra infalível da Crase: "a" no singular + palavra no plural = CRASE NEM A PAU ("refere-se a válvulas").',
      'Retirar vírgulas de uma oração adjetiva explicativa transforma-a em restritiva, ALTERANDO o sentido global do período (muito cobrado no Cebraspe/Cesgranrio!).',
    ],
    coreEquations: [
      {
        label: 'Fórmula Lógica de Troca da Passiva Sintética pela Analítica',
        latex: String.raw`\text{VTD} + \text{se} + \text{Sujeito Plural} \iff \text{Sujeito Plural} + \text{ser} + \text{Particípio (Plural)}`,
        originPrinciple: 'Transformação sintática da voz passiva pronominal para voz passiva analítica para testar concordância verbal.',
        derivationSteps: [
          {
            stepTitle: '1. Teste Prático de Concordância em Prova',
            explanation: 'Reescreva "Devem-se testar as válvulas" na voz analítica → "As válvulas devem ser testadas". Como há sujeito paciente plural válido, a concordância no plural é obrigatória!',
            latex: String.raw`\text{Alugam-se equipamentos} \iff \text{Equipamentos são alugados}`,
          },
        ],
        siUnitsNote: 'Se houver preposição antes do núcleo (VTI, ex: "Precisa-se de técnicos"), não existe passiva analítica → verbo obrigatoriamente no SINGULAR.',
        sourceFooter: 'BECHARA, Evanildo. Moderna Gramática Portuguesa, 39ª ed., Nova Fronteira; CEGALLA, D. P. Novíssima Gramática.',
      },
    ],
    solvedBookExample: {
      title: 'Reescrita com Troca de Conectivo (Padrão Cesgranrio)',
      statementMarkdown:
        'Considere a frase: *"O compressor operou em rotação reduzida, **porquanto** havia restrição de gás combustível."* Sem alterar o sentido original, por qual conectivo **porquanto** pode ser substituído?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Classificação Semântica):** *Porquanto* introduz a **causa/explicação** da operação em baixa rotação.',
        '**Passo 2 (Substituição Equivalente):** Equivalentes exatos são **visto que**, **já que**, **porque** ou **uma vez que** (e NUNCA *conquanto*, que significa *embora*!).',
      ],
      finalAnswer: 'Substituição correta: "visto que havia restrição de gás combustível".',
      sourceFooter: 'BECHARA, Evanildo. Moderna Gramática Portuguesa, 39ª ed., Nova Fronteira.',
    },
    verifiedBibliographyFooter: [
      'BECHARA, Evanildo. Moderna Gramática Portuguesa. 39ª ed. Rio de Janeiro: Nova Fronteira.',
      'CEGALLA, Domingos Paschoal. Novíssima Gramática da Língua Portuguesa. Cia Editora Nacional.',
    ],
  },
  {
    id: 'enf25-20-ingles',
    editalNumber: 20,
    blockType: 'geral',
    title: 'Conhecimentos Gerais: Língua Inglesa (10 Questões)',
    editalVerbatimText:
      'Prova Objetiva Conhecimentos Gerais Petrobras: 10 Questões de Língua Inglesa (Compreensão de Textos Técnicos, Verbos Modais Normativos, Vocabulário Oil & Gas, Falsos Cognatos, Marcadores Discursivos e Inversões Condicionais).',
    linkedMicrotopicId: 'b-en-tech',
    weekNumber: 4,
    weekdayName: 'Sexta-feira',
    bookChapterTextMarkdown: `### G2. Inglês Técnico de Engenharia & Normas Internacionais (ASME / API / ISO)
- **Verbos Modais Normativos (ISO/IEC Directives)**: Em normas de engenharia, **SHALL** indica requisito **obrigatório** (*deve obrigatoriamente*); **SHOULD** indica **recomendação** (*convém que*); **MAY** indica **permissão** (*é permitido*); e **CAN** indica capacidade/possibilidade física.
- **Termos Polissêmicos e Falsos Cognatos de Engenharia**: *Actual* = real/efetivo (e não "atual" = *current*); *Yield strength* = limite de escoamento; *Head* = altura manométrica; *Clearance* = folga mecânica; *Trip* = desarme de proteção; *Strain* = deformação específica (enquanto *Stress* = tensão); *Comprehensive* = abrangente/completo; *Eventually* = finalmente/por fim (e não "eventualmente" = *occasionally*).
- **Marcadores Discursivos e Inversões Condicionais**: *Notwithstanding* = Despite / apesar de; *Albeit* = although / embora; *Thereby* = por meio disso / assim; *Whereas / While* = ao passo que (contraste); *Unless* = if not / a menos que. **Inversões formais**: *Had the valve failed...* = If the valve had failed (3ª condicional); *Should the pressure exceed...* = If the pressure should exceed; *Were the pump to cavitate...* = If the pump were to cavitate.`,
    mostImportantPoints: [
      'Em normas ASME/API: SHALL = obrigação normativa; SHOULD = recomendação; MAY = permissão.',
      'Falsos cognatos campeões na Petrobras: Actual (real), Pretend (fingir), Attend (participar/frequentar), Fabric (tecido/estrutura), Push (empurrar).',
      'Vocabulário de processos Oil & Gas: Upstream (E&P — poços/plataformas), Midstream (transporte/dutos/navios), Downstream (refino/petroquímica/distribuição); Relief valve (PSV), Commissioning (comissionamento), Overhaul (revisão geral com desmontagem).',
    ],
    coreEquations: [
      {
        label: 'Mapeamento Lógico de Inversões Condicionais Formais (C1/Normas)',
        latex: String.raw`\text{Had } S + V_{\text{part.}} \equiv \text{If } S + \text{had } V_{\text{part.}}, \qquad \text{Unless } A \equiv \text{If not } A`,
        originPrinciple: 'Elipse formal da conjunção condicional "If" com deslocamento do verbo auxiliar para o início da oração em inglês técnico.',
        derivationSteps: [
          {
            stepTitle: '1. Reconhecimento Rápido na Leitura de Relatórios',
            explanation: 'Sempre que uma frase começar por Had / Were / Should seguido do sujeito e houver "would/will" na oração principal, traduza mentalmente inserindo "SE":',
            latex: String.raw`\text{"Had the sensor failed, the ESD would have tripped."} \iff \text{"Se o sensor tivesse falhado, o ESD teria desarmado."}`,
          },
        ],
        siUnitsNote: 'Atenção à voz passiva com particípios pré-nominais: "a throttled flow" = escoamento estrangulado; "corroded impeller" = impelidor corroído.',
        sourceFooter: 'ISO/IEC Directives, Part 2; MURPHY, R. English Grammar in Use, Cambridge University Press; GLENDINNING, E. Oxford English for Engineering.',
      },
    ],
    solvedBookExample: {
      title: 'Interpretação Normativa API / ASME em Língua Inglesa (Cesgranrio)',
      statementMarkdown:
        'Em especificação de vaso de pressão lê-se: *"Whereas carbon steel **may** be used for sweet service, stainless steel cladding **shall** be provided where wet $\\text{H}_2\\text{S}$ corrosion is anticipated."* Qual o sentido exato dos termos destacados?',
      resolutionStepsMarkdown: [
        '**Passo 1 (Whereas):** Estabelece **contraste** (*ao passo que / enquanto que*).',
        '**Passo 2 (May vs. Shall):** Aço carbono **pode (permissão opcional)** ser usado em serviço não ácido (*sweet service*), ao passo que revestimento (*cladding*) em aço inoxidável é **obrigatório (shall)** quando prevista corrosão úmida por $\\text{H}_2\\text{S}$.',
      ],
      finalAnswer: 'Contraste + Permissão opcional (may) para serviço doce vs. Obrigação normativa estrita (shall) para serviço ácido úmido.',
      sourceFooter: 'GLENDINNING, E. H. Oxford English for Electrical and Mechanical Engineering, Oxford; ISO/IEC Directives Part 2.',
    },
    verifiedBibliographyFooter: [
      'GLENDINNING, Eric H. Oxford English for Electrical and Mechanical Engineering. Oxford University Press.',
      'MURPHY, Raymond. English Grammar in Use. 5th ed. Cambridge University Press.',
      'ISO/IEC Directives, Part 2 — Rules for the Structure and Drafting of International Standards.',
    ],
  },
];


export function getEnfase25SubjectForMicrotopic(
  microtopicId: string
): Enfase25SubjectChapter | undefined {
  return PETROBRAS_ENFASE25_SUBJECTS.find(
    (s) =>
      s.linkedMicrotopicId === microtopicId ||
      (s.secondaryMicrotopicIds ?? []).includes(microtopicId)
  );
}
