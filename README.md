# GROWUP — Simulador de Vida Através da História (v4.0.0)

**GROWUP** é um simulador de vida através das eras da humanidade com a identidade visual **"2D Life Sim Premium"** (estilo *simulador de vida + documentário histórico interativo*), empacotado como um **aplicativo Desktop executável real em Electron** para Windows.

> **Atualização v4.0:** O jogo deixou de ser puramente aleatório para se tornar uma simulação narrativa procedural. Tempo e história agora fluem organicamente. Famílias possuem linhagem genealógica e NPCs possuem memória.

---

## 🌟 Sistema Global de Nacionalidades, Etnias, Nomes e Imigração

O jogo possui um **Motor Demográfico Inteligente e Realista** (`name_system.js`) responsável pela geração de nomes, sobrenomes, nacionalidades e combinações culturais ao longo de toda a história humana.

### 🎯 Princípios do Motor Demográfico e Linhagem (v4.0):
1. **Linhagem Ancestral Progressiva (`FamilyLineageSystem`)**:
   - A identidade do personagem NÃO é sorteada aleatoriamente. O motor gera **primeiro os avós**, consultando dados censitários históricos do ano e local exatos de seus nascimentos. A identidade cultural e genética é herdada avós → pais → jogador.
2. **Motor de Interpolação Histórica por Ano**:
   - O jogo sabe exatamente qual era a demografia de um país em qualquer ano. (ex: EUA em 1850 tem alta migração irlandesa/alemã; Japão em 1942 tem quase 0% de diversidade; Brasil contemporâneo possui imigração boliviana/venezuelana).
3. **Causas Históricas de Migração Autênticas**:
   - Todo ancestral imigrante carrega a causa histórica exata de sua viagem, como "Fuga dos pogroms da Rússia Czarista", "Trabalho nas lavouras de café", "Programa Bracero" ou "Dekassegui de retorno".
3. **Evolução Demográfica por Eras**:
   - **Idade da Pedra**: Tribos e Clãs (Tribo do Urso, Povo do Rio, Clã da Neve, etc.).
   - **Idade Média**: Reinos, Feudos e Ducados (Reino Franco, Sacro Império, Al-Andalus, Wessex, Bizâncio).
   - **Eras Modernas (1850 - 2026+)**: Países modernos com fluxos contínuos de imigração e diásporas.
5. **Assimilação Cultural e Memória Familiar (`AssimilationSystem`)**:
   - Rastreamento geracional da família (`G0` nativo, `G1` imigrante direto, `G2` filho, `G3+` assimilados).
   - O primeiro nome adapta-se mais rápido à cultura local, enquanto o sobrenome (e sua convenção) persiste.
6. **Prevenção de Duplicidades e Convenções (`IdentityConsistencyValidator`)**:
   - Memória de nomes bloqueia totalmente repetições na mesma família (pai/filho ou avôs).
   - Nomes asiáticos usam o formato "Sobrenome + Nome", enquanto culturas ibéricas usam "Nome + Materno + Paterno", com validação anti-duplicidade em caso de endogamia cultural.

---

## 🎭 Motor Narrativo e Sistema de NPCs (Novidade v4.0!)

- **Eventos Narrativos Emergentes (`narrative_engine.js`)**: O jogo não exibe textos baseados puramente em RNG de um JSON. Eventos surgem de forma procedural baseando-se no contexto atual (idade, etnia, país, eventos históricos da era, dinheiro e reputação).
- **NPCs Inteligentes com Memória (`npc_system.js`)**: Parentes, amigos e colegas não são mais nomes descartáveis. Eles possuem:
  - Matrizes de personalidade únicas (ex: ambicioso, cauteloso).
  - Traços comportamentais (`behavioral_traits.js`).
  - Memória permanente das suas interações, guardando rancor ou gratidão por decisões passadas, o que afeta eventos futuros.

---

## 🏛️ Sistema de Dinastia e Herança Intergeracional

- **Continuidade de Partida (Encarnar Herdeiro)**: Quando seu personagem envelhece e morre, a tela de morte permite que você escolha continuar a partida na pele de um dos seus filhos vivos.
- **Herança Patrimonial**: O herdeiro assume a partida trazendo **75% das moedas acumuladas** e bônus de reputação da família.
- **Árvore Genealógica Ancestral**: Cada antepassado falecido fica gravado no histórico da linhagem ancestral (*Geração I*, *Geração II*, *Geração III*...), permitindo jogar por séculos com a mesma dinastia.

---

## 👨‍👩‍👧‍👦 Nova Interface Familiar e Dinastia (Aba Família)

- **Linha do Tempo Migratória Visual**: Um novo painel de identidade familiar na interface permite clicar em ancestrais imigrantes para ver seu ano de imigração, origem, destino (com bandeiras em emoji) e a causa histórica de migração.
- **Árvore de Avós Interativos**: Pela primeira vez, os avós estão mapeados na interface. O jogador pode inspecionar toda a árvore genealógica imediata que fundamentou seu nascimento.
- **Medidor de Afinidade com Consequências**: Relações altas não são apenas números; elas impactam a chance daquele NPC ajudar você ativamente num evento emergente.
- **Reencarnação na Linha do Tempo**: Quando morrer, jogue como seu filho, herdando os bens, mas também lidando com as inimizades ou glórias construídas na vida anterior.

---

## 🏠 Sistema de Imóveis e Moradias por Era (Aba Finanças)

Catálogo completo de moradias históricas para cada uma das 6 Eras que concedem bônus passivos diários de **Saúde**, **Energia** e **Reputação**:

- **Idade da Pedra**: *Abrigo Aberto* ($0), *Cabana de Peles* ($40), *Caverna Protegida de Pedra* ($120).
- **Idade Média**: *Choupana de Palha* ($0), *Casa de Madeira* ($150), *Sobrado Feudal* ($600), *Castelo / Fortaleza Feudal* ($2.500).
- **Revolução Industrial**: *Cortiço Operário* ($0), *Casa Geminada de Tijolos* ($200), *Residência Vitoriana* ($800), *Palacete da Elite* ($3.000).
- **1ª Guerra Mundial**: *Apartamento de Cortiço* ($0), *Casa de Cidade Confortável* ($300), *Palacete da Belle Époque* ($1.500).
- **2ª Guerra Mundial**: *Quarto Alugado* ($0), *Casa Familiar Confortável* ($400), *Mansão com Abrigo* ($2.000).
- **Era Contemporânea**: *Studio Simples* ($0), *Apartamento Residencial 2Q* ($500), *Casa em Condomínio Fechado* ($1.800), *Cobertura Penthouse de Luxo* ($5.000).

---

## 📜 Eventos Culturais & Históricos por Diáspora

Eventos narrativos dinâmicos com gatilhos baseados na origem cultural do personagem:
- `🇮🇹 Festa Tradicional da Comunidade Italiana`
- `🇩🇿 Reunião da Diáspora Argelina`
- `🇯🇵 Festival Cultural Tradicional (Matsuri)`
- `🇲🇦 Celebração Comunitária e Culinária`
- `🇱🇧 Feira de Comércio da Comunidade Levantina`
- `🇩🇪 Encontro da Associação Cultural Germânica`
- `🇭🇹 Círculo de Solidariedade da Diáspora`
- `🇧🇴 Festa Comunitária Folclórica`
- `🇻🇪 Encontro Cultural e Gastronômico`

---

## 🧪 Suíte de QA, Auditoria e Testes de Estresse

O repositório inclui uma suíte automatizada de auditoria (`scripts/mega_audit_suite.js`) contendo **60 testes de integridade e simulação de estresse**:
- **Desempenho**: Simulação de 10.000 vidas geradas em apenas 53ms (0.005ms por personagem).
- **Paridade**: 100% de paridade entre o estado e a interface gráfica (HTML/JS).

---

## 🚀 Como Instalar e Rodar o Aplicativo Desktop

### 1. Instalar Dependências
Navegue até a pasta `app/` e instale o Electron:
```bash
cd app
npm install
```

### 2. Rodar o Aplicativo (Janela Desktop)
Para abrir a janela do GROWUP diretamente no desktop:
```bash
npm start
```

### 3. Gerar o Executável Final (.exe)
Para compilar e gerar o arquivo executável `.exe` instalável no Windows:
```bash
npm run build
```
O executável `.exe` será gerado na pasta `dist/` do projeto.

---

## 📂 Estrutura do Repositório (Expandida v4.0)

```
growup-life-simulator/
├── data/                       # Banco de dados (demographics.json, eras.json, events.json, jobs.json)
├── app/                        # Aplicativo Desktop Executável (Electron)
│   ├── main.js                 # Processo principal Electron (1280x800 window, IPC Save/Load)
│   ├── package.json            # Script de inicialização e build do .exe
│   └── renderer/
│       ├── index.html          # SPA com interface de painéis
│       ├── style.css           # Design System premium
│       ├── engine.js           # Orquestrador Central da Simulação
│       ├── name_system.js      # Motor de Linhagem (FamilyLineageSystem) e Interpolação Histórica
│       ├── narrative_engine.js # Motor de Eventos Procedurais e Consequências
│       ├── npc_system.js       # Gerenciamento de Memória, Personalidade e Relações de NPCs
│       ├── behavioral_traits.js# Sistema de traços e modificadores comportamentais
│       ├── portrait.js         # Gerenciador de Retratos
│       └── event_cards.js      # Componentes UI de cartas de eventos
├── test_demographics.js        # Script de simulação de árvore familiar em massa
├── scripts/                    # Testes Automatizados e QA
└── README.md
```
