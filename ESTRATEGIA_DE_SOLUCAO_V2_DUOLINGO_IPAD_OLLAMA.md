# Pesquisa Científica & Estratégia de Solução — StudyMyLove 2.0 (Edição Thaisa)

**Documento de Arquitetura Pedagógica, Economia Comportamental (Gamificação Duolingo), Ergonomia iPadOS/Apple Pencil e Inteligência Artificial Multimodal (Ollama LLM/Vision)**  
*Padrão de Referência: Harvard Project Zero • MIT Open Learning • Cambridge Assessment • USP Escola Politécnica*

---

## 1. Diagnóstico Executivo dos 5 Pilares Solicitados

1. **Escada Cognitiva Progressiva ("Do Bem Básico ao Nível Atual"):** Elimina a sensação de "tudo de uma vez" aplicando a *Teoria da Carga Cognitiva de Sweller* e *Faded Worked Examples* em 4 degraus por matéria: **Degrau 1 (Do Zero & Intuição Física)** → **Degrau 2 (Base Faculdade UNIP & Exemplo Passo a Passo)** → **Degrau 3 (Ponte Concursos)** → **Degrau 4 (Rigor Petrobras/Europa)**.
2. **Biblioteca de Apostilas & Leitor Editorial Estilo PDF:** Transforma o estudo teórico em um **Leitor de Apostilas Ilustradas (28 Volumes PDF/Livro)** com linguagem acolhedora, exemplos resolvidos linha por linha no papel, marca-texto de 4 cores, exportação/impressão nativa em PDF A4 e botão direto para treinar questões básicas do capítulo lido.
3. **Vibe Duolingo + "Ofensiva do Momo" & Loja de Recompensas Reais do Casal:** Implementa a **Trilha em Curva S estilo Duolingo**, o contador de **Foguinho da Ofensiva do Momo (🔥)**, **Gemas Estelares (💎)** ganhas por metas batidas, **Bloqueio de Ofensiva (Streak Freeze 🧊)** comprável com gemas (até 2 escudos ativos), **Animações Expressivas do Kirby** (estilo coruja Duo) e o **Cofre de Vales Reais do Momo** (3d Açaí, 7d Filme, 10d Lanche, 14d iFood, **16d Sushi**, 25d Dia de Mimo, 35d Fim de Semana de Compras, **50d Viagem Romântica**).
4. **Adaptação Sob Medida PC vs. iPadOS + Apple Pencil Studio:** Detecção automática de iPad e Apple Pencil (`navigator.maxTouchPoints`, `PointerEvent.pointerType === 'pen'`), layout adaptado com **Split-View (Apostila/Questão + Caderno Apple Pencil lado a lado)** e **Estúdio de Desenho & Resumos Manuscritos** com amostragem de 240Hz (`getCoalescedEvents()`), pressão (`e.pressure`), inclinação (`e.tiltX/Y`), *palm rejection* e papéis pontilhado/quadriculado/Cornell.
5. **Tutor IA Multimodal com Ollama (LLM + Vision):** Integração com `http://localhost:11434/api/chat` (ou IP LAN para o iPad) suportando modelos Vision (`llama3.2-vision`, `qwen2.5-vl`, `llava`) e Texto (`llama3.2`, `qwen2.5`, `deepseek-r1`) para ler os resumos desenhados no iPad em Base64, absorver o progresso psicométrico TRI/BKT da Thaisa e devolver feedback pedagógico personalizado (com fallback inteligente offline).
