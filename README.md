# GROWUP — Simulador de Vida Através da História (v2.1.0)

**GROWUP** é um simulador de vida através das eras da humanidade com a identidade visual **"2D Life Sim Premium"** (estilo *simulador de vida + documentário histórico interativo*), empacotado como um **aplicativo Desktop executável real em Electron** para Windows.

---

## 🌟 Sistema Global de Nacionalidades, Etnias, Nomes e Imigração

O jogo possui um **Motor Demográfico Inteligente e Realista** (`name_system.js`) responsável pela geração de nomes, sobrenomes, nacionalidades e combinações culturais ao longo de toda a história humana.

### 🎯 Princípios do Motor Demográfico:
1. **Sem Regras 100% Determinísticas**: O sistema não assume que 100% dos habitantes nasceram naquele país nem obriga nomes puramente locais. A geração é totalmente probabilística e baseada em peso.
2. **Perfis Demográficos Próprios por País e Época**: A origem dos pais leva em consideração:
   - País de nascimento e regiões vizinhas;
   - Fluxos migratórios históricos e recentes de diásporas (ex: Argelinos na França, Italianos e Japoneses no Brasil, Turcos na Alemanha);
   - Comunidades tradicionais de imigrantes e laços culturais;
   - Pequena chance mundial para diversidade e vidas únicas.
3. **Evolução Demográfica por Eras**:
   - **Idade da Pedra**: Tribos e Clãs (Tribo do Urso, Povo do Rio, Clã da Neve, etc.).
   - **Idade Média**: Reinos, Feudos e Ducados (Reino Franco, Sacro Império, Al-Andalus, Wessex, Bizâncio).
   - **Eras Modernas (1850 - 2026+)**: Países modernos com fluxos contínuos de imigração e diásporas.
4. **Globalização Progressiva (`GlobalizationSystem`)**:
   - A globalização varia continuamente conforme o ano em uma curva suave (de -3000 até 2026+), sem interruptores artificiais "antes/depois de 1945".
5. **Assimilação Cultural e Memória Familiar (`AssimilationSystem`)**:
   - Rastreamento geracional da família (`G0` nativo, `G1` imigrante direto, `G2` filho, `G3+` assimilados).
   - **Inércia de Sobrenomes**: O primeiro nome adapta-se mais rápido à cultura local/global, enquanto o sobrenome é altamente conservador e persiste na linhagem familiar por gerações.
6. **Prevenção de Duplicidades e Autenticidade**:
   - Garantia de que pai, mãe e jogador não repitam primeiros nomes na mesma família imediata.
   - Respeito estrito às convenções de sobrenomes de cada cultura (ex: Paternal + Maternal na Espanha/América Latina, Surname + First no Japão).

---

## 🏛️ Sistema de Dinastia e Herança Intergeracional

- **Continuidade de Partida (Encarnar Herdeiro)**: Quando seu personagem envelhece e morre, a tela de morte permite que você escolha continuar a partida na pele de um dos seus filhos vivos.
- **Herança Patrimonial**: O herdeiro assume a partida trazendo **75% das moedas acumuladas** e bônus de reputação da família.
- **Árvore Genealógica Ancestral**: Cada antepassado falecido fica gravado no histórico da linhagem ancestral (*Geração I*, *Geração II*, *Geração III*...), permitindo jogar por séculos com a mesma dinastia.

---

## 👨‍👩‍👧‍👦 Sistema de Interações Familiares Reais (Aba Família)

- **Medidor de Afinidade (0% a 100%)**:
  - Cada membro da família (Pai, Mãe, Filhos) possui uma afinidade dinâmica.
- **Ações Interativas**:
  - `💬 Conversar`: Aumenta +5% de Afinidade e +5 de Felicidade.
  - `💵 Pedir Ajuda Financeira`: Parentes com alta afinidade concedem moedas de apoio.
  - `🎁 Presentear ($30)`: Custa $30 moedas e concede +15% de Afinidade e +10 de Felicidade.
  - `🍗 Reunião Familiar ($60)`: Grande celebração que melhora a afinidade de toda a família em +12%.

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

## 📂 Estrutura do Repositório

```
growup-life-simulator/
├── data/                       # Banco de dados (demographics.json, eras.json, events.json, jobs.json)
├── app/                        # Aplicativo Desktop Executável (Electron)
│   ├── main.js                 # Processo principal Electron (1280x800 window, IPC Save/Load)
│   ├── package.json            # Script de inicialização e build do .exe
│   └── renderer/
│       ├── index.html          # SPA com Menu Inicial, Catálogo de Eras, Customização e Simulação
│       ├── style.css           # Design System "2D Life Sim Premium" + Temas visuais por era
│       ├── engine.js           # Orquestrador Principal do Jogo
│       ├── name_system.js      # Motor Demográfico Inteligente e Realista de Nomes
│       ├── portrait.js         # Gerenciador de Retratos Modulares 2D Canvas
│       └── event_cards.js      # Sistema de renderização de Cards Narrativos
├── scripts/                    # Suíte de Testes Automatizados e QA (mega_audit_suite.js)
└── README.md
```
