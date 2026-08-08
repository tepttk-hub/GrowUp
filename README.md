# GROWUP — Simulador de Vida Através da História (v2.1.0)

**GROWUP** é um simulador de vida através das eras da humanidade com a identidade visual **"2D Life Sim Premium"** (estilo *simulador de vida + documentário histórico interativo*), empacotado como um **aplicativo Desktop executável real em Electron** para Windows.

---

## 🚀 Como Instalar e Rodar o Aplicativo Desktop

### 1. Instalar Dependências
Navegue até a pasta `app/` e instale o Electron:
```bash
cd app
npm install
```

### 2. Rodar o Aplicativo (Janela Desktop)
Para abrir a janela do GROWUP diretamente no desktop (sem depender do navegador):
```bash
npm start
```

### 3. Gerar o Executável Final (.exe)
Para compilar e gerar o arquivo executável `.exe` instalável no Windows:
```bash
npm run build
```
O executável `.exe` será gerado na pasta `dist/` do projeto (`dist/GROWUP-Setup-1.0.0.exe`).

---

## 🌟 Principais Funcionalidades da Versão v2.1.0

- **Motor Demográfico Inteligente (`name_system.js`)**:
  - Geração realista e dinâmica de nomes, sobrenomes, etnias e diásporas imigratórias.
  - Curva contínua de globalização (`GlobalizationSystem`) por ano da história sem chaveamentos bruscos.
  - Preservação da inércia cultural dos sobrenomes ao longo de múltiplas gerações.

- **🏛️ Sistema de Dinastia & Herança Intergeracional**:
  - Na morte do personagem, encarne um dos seus filhos herdeiros e continue a partida.
  - Transferência de 75% da riqueza acumulada, bônus de reputação e árvore genealógica ancestral.

- **🏠 Sistema de Imóveis e Moradias por Era**:
  - Catálogo de moradias históricas para as 6 Eras (Cavernas, Choupanas, Sobrados Vitorianos, Condomínios e Coberturas) com bônus de Saúde, Energia e Reputação.

- **👨‍👩‍👧‍👦 Interações Familiares Reais**:
  - Menu interativo com membros da família para *Conversar*, *Pedir Ajuda Financeira*, *Presentear* e *Organizar Reuniões Familiares*.

- **📜 Eventos Culturais por Diáspora**:
  - Eventos de vida dinâmicos com gatilhos baseados na origem cultural do personagem (Italianos, Argelinos, Japoneses, Marroquinos, Libaneses, etc.).

---

## 🎨 Identidade Visual "2D Life Sim Premium"

- **Visual Documental Interativo**: Interface escura e elegante, tipografia moderna legível, micro-animações suaves e visual adaptável por era.
- **Retrato 2D Modular (`portrait.js`)**: Composição dinâmica em camadas no Canvas que reage à idade (bebê a idoso), tom de pele, roupas da profissão/era, estado de humor/saúde e situação familiar.
- **Cards Narrativos de Eventos (`event_cards.js`)**: Todos os acontecimentos são apresentados em formato de Cards Visuais (ícone, título, narrativa curta e escolhas com impactos em atributos).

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
