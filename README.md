# Grow a Life — Simulador de Vida Através da História (v5.2.0)

## 🦋 Atualização v5.2 — Efeito Borboleta

- Carreiras não aparecem antes dos 16 anos; a infância forma capacidades e, dos 13 aos 15, mostra apenas uma bússola vocacional.
- Seis eventos-borboleta infantis conectam escolhas a talentos, habilidades, memórias e oportunidades futuras.
- Perfis de aprendizagem não diagnósticos são revelados aos 9 anos, sempre com forças e desafios.
- Prova escolar anual opcional com três estratégias, nota, conhecimento, energia e histórico.
- Botão **Próximo evento** prioriza provas, eventos narrativos e compromissos jogáveis da carreira.
- Futebol é a primeira carreira interativa: agenda, partidas simuladas, gols, assistências, condição, lesões e finalização contra o goleiro.
- Saves antigos migram automaticamente para o schema 6.

**Grow a Life** é um simulador de vida imersivo e procedural através das grandes eras da humanidade, empacotado como um **aplicativo Desktop nativo em Electron** com suporte completo a **Tela Cheia (Fullscreen API)** e arquitetura TypeScript / React moderna.

## 🌿 Atualização v5.1 — Equilíbrio & Propósito

- Cinco dimensões persistentes: corpo, mente, pertencimento, segurança e propósito.
- Planos de rotina com consequências de longo prazo: equilibrada, ambiciosa, conectada e recuperação.
- Atividades agora consomem energia e recursos, desenvolvem habilidades e afetam o bem-estar.
- Central de carreira com adequação de vagas, filtros, recomendação de próximo passo e entrevista visual.
- Migração automática de saves para o schema 6.
- Regras etárias realistas: recém-nascidos não viajam, migram nem possuem amigos; relações sociais surgem na escola e adolescência.
- Viagens contemporâneas agora calculam distância desde a residência e detalham transporte, hospedagem, gastos diários, seguro e acompanhante.
- Migração individual exige 18 anos; naturalização exige maioridade e cinco anos completos de residência.
- Árvore genealógica visual conectando avós, pais, personagem, irmãos, cônjuge e filhos.
- O menu carrega o banco validado de 1.000 eventos contemporâneos, além dos eventos históricos.
- Teste automatizado de 100 vidas longas para detectar valores inválidos e falhas de progressão.

---

## 🚀 Grande Atualização v5.0 — Carreiras & Viagens

### 💼 Carreiras 2.0
- **Entrevistas interativas** antes da contratação, com perguntas, respostas e avaliação do candidato.
- **Progressão profissional real** por níveis, experiência, tempo no cargo, desempenho e reputação.
- **Decisões no trabalho**: trabalhar mais, ajustar a jornada semanal, pedir aumento ou promoção e pedir demissão.
- **Aposentadoria e pensão**, com histórico de rendimentos acumulados ao longo da vida.
- **Mercado de trabalho integrado** às vagas, requisitos, salário e trajetória do personagem.

### ✈️ Viagens 1.0
- Nova aba **Viajar**, separada de imigração e integrada ao menu Mundo.
- **14 destinos históricos** liberados conforme a era, da Antiguidade ao mundo contemporâneo.
- Planejamento por **motivo, duração, conforto e acompanhante**, com preço e risco calculados em tempo real.
- Resultados de viagem que afetam **felicidade, saúde, estresse, finanças e relacionamentos**.
- **Passaporte e diário de viagens** com países visitados, distância total e histórico persistente.

### 🧱 Fundação técnica
- Saves migrados automaticamente para o **schema 6**, preservando partidas antigas.
- Novos motores de domínio para carreira e viagem, integrados à passagem de tempo e à biografia.
- Correção da tela branca de inicialização e do texto do botão **Começar Vida**.

---

## 🌟 Atualização anterior & Arquitetura (v4.2.0)

### 🎨 1. Reconstrução Completa da Interface e Experiência Desktop (PC / Tela Cheia)
- **Suporte Nativo a Tela Cheia (Fullscreen API)**: Abertura nativa em tela cheia via Electron, com atalho de teclado `F11` e botão utilitário no Header superior.
- **Navegação Lateral Categorizada por Grupos**:
  - **VIDA**: 📜 História da Vida (Timeline), 🌳 Família, 👥 Relações, 🎓 Estudos, 💼 Carreira, 🏢 Negócios.
  - **MUNDO**: ✈️ Imigração & Cidadania, ⚡ Atividades, 📰 Notícias.
  - **GESTÃO**: ⚖ Submundo & Leis, 💬 Redes & Status.
- **Header Superior de Identidade**: Exibição em tempo real de Nome do Personagem, Idade Exata, Ano Atual, Bandeira do País e Badges da Era/Modo de Jogo.
- **Feed Central Focal**: Área de eventos limpa e priorizada sem poluição visual, acompanhada por uma barra compacta de atributos (Saúde, Felicidade, Inteligência, Aparência e Fama) e Saldo Financeiro.

---

### 🗓️ 2. Seletor Interativo de Ano Histórico (Nascimentos até 2026)
- **Seleção de Nascimento Expandida até 2026**: A Era Contemporânea agora permite escolher anos de nascimento de **1900 até 2026**.
- **Mostrador Visual Dinâmico**: Exibe a formatação histórica exata (`10.000 a.C.`, `1.500 d.C.`, `1.888 d.C.`, `2.024 d.C.`, `2026 d.C.`).
- **Botões Directos `-` e `+` & Saltos de Época**: Altere o ano ano-a-ano com botões rápidos ou dê saltos de 5, 10 e 50 anos.
- **Atalhos Rápidos de Momentos Históricos**: Chips de atalho para momentos marcantes da humanidade (ex: *Descobrimento do Brasil*, *Revolução Industrial*, *Independência*, *Anos 80*, *Virada do Milênio*, *Dias Atuais*).

---

### 📜 3. Motor Procedural de Nomes Históricos Universais (`HistoricalNameEngine`)
- **Validação Anti-Anacronismo e Paridade Histórica**: Eliminação de fallbacks genéricos. Personagens gerados na Pré-História usam geradores silábicos autênticos da Idade da Pedra (ex: *Kael*, *Oakh*, *Thrum*), enquanto a Idade Média, Era Moderna (1750–1899) e Contemporânea (1900–2026) utilizam registros históricos certificados por etnia, país e século.
- **Enriquecimento Familiar Completo**: Avós, pais, irmãos e amigos gerados com nomes históricos fiéis ao ano exato de seus respectivos nascimentos.

---

### 💰 4. Calibragem Financeira e Proteção Contra Dívida de Subsistência
- **Custos de Vida Realistas por Era**:
  - **Pré-História & Antiguidade**: Custo $0 (subsistência natural de coleta/escambo).
  - **Idade Média & Navegações**: Custo simbólico modesto ($2/mês).
  - **Era Moderna & Contemporânea**: $8/mês para desempregados e $18/mês para empregados.
- **Isenção Total para Menores de Idade**: Bebês e crianças (0 a 17 anos) são sustentados pela família e não pagam subsistência individual.
- **Trava de Proteção (-$500)**: Custos de subsistência nunca empurram o saldo do jogador abaixo de **-$500**, impedindo que pessoas desempregadas fiquem presas em bolas de neve de dívidas infinitas.

---

## 🏛️ Estrutura das 6 Grandes Eras Históricas

1. **Pré-História** (-100.000 a.C. a -3.000 a.C.)
2. **Antiguidade** (-3.000 a.C. a 500 d.C.)
3. **Idade Média** (500 d.C. a 1400 d.C.)
4. **Era das Navegações** (1400 d.C. a 1750 d.C.)
5. **Era Moderna** (1750 d.C. a 1899 d.C.)
6. **Era Contemporânea** (1900 d.C. a 2026+ d.C.)

---

## 🧪 Suíte de Testes Automatizados (Vitest)

O projeto possui **200 testes unitários automatizados** cobrindo 32 suítes de integridade:
```bash
 Test Files  32 passed (32)
      Tests  200 passed (200)
```

---

## 🚀 Como Executar o Jogo

### No Windows (Electron Desktop):
Navegue até a pasta `growup-v2` no terminal PowerShell:
```powershell
cd growup-v2
npx electron .
```

Ou execute o script de atalho na raiz:
```cmd
GROWUP.cmd
```
