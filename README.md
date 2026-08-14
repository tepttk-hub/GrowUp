# GROWLIFE — Simulador de Vida Através da História (v4.2.0)

**GROWLIFE** (GrowUp v2) é um simulador de vida imersivo e procedural através das grandes eras da humanidade, empacotado como um **aplicativo Desktop nativo em Electron** com suporte completo a **Tela Cheia (Fullscreen API)** e arquitetura TypeScript / React moderna.

---

## 🌟 Principais Novidades & Arquitetura (v4.2.0)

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

O projeto possui **174 testes unitários automatizados** cobrindo 27 suítes de integridade:
```bash
 Test Files  27 passed (27)
      Tests  174 passed (174)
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
