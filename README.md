# GROWUP — Simulador de Vida Através da História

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

## 🎨 Identidade Visual "2D Life Sim Premium"

- **Visual Documental Interativo**: Interface escura e elegante, tipografia moderna legível, micro-animações suaves e visual adaptável por era.
- **Retrato 2D Modular (`portrait.js`)**: Composição dinâmica em camadas no Canvas que reage à idade (bebê a idoso), tom de pele, roupas da profissão/era, estado de humor/saúde e situação familiar (casado, bebê no colo, coroa de líder).
- **Cards Narrativos de Eventos (`event_cards.js`)**: Todos os acontecimentos são apresentados em formato de Cards Visuais (ícone, título, narrativa curta e escolhas com impactos em atributos).
- **Linha do Tempo (Timeline Bar)**: Indicador visual do ciclo biológico e histórico de vida.

---

## 📂 Estrutura do Repositório

```
growup-life-simulator/
├── core/                       # [Rust] Motor de simulação temporal (lib.rs & sim_engine.rs)
├── engine/Shaders/             # [HLSL/GLSL] Shaders de transição cromática documental
├── narrative/                  # [Python] Validador e gerador de cards narrativos JSON
├── scripts/                    # [Lua] Conteúdo moddável (Idade da Pedra, 5 profissões, 20 eventos)
├── data/                       # JSONs estruturados (eras.json, events.json, jobs.json)
├── backend/                    # [TypeScript/Node] Mock de servidor de saves e telemetria
├── app/                        # Aplicativo Desktop Executável (Electron)
│   ├── main.js                 # Processo principal Electron (1280x800 window, IPC Save/Load em disco)
│   ├── preload.js              # Ponte de API segura window.electronAPI
│   ├── package.json            # Script de inicialização e build do .exe
│   └── renderer/
│       ├── index.html          # SPA com Menu Inicial, Catálogo de Eras, Customização e Simulação
│       ├── style.css           # Design System "2D Life Sim Premium" + Temas visuais por era
│       ├── engine.js           # Orquestrador de Managers e 8 Atributos de Vida
│       ├── portrait.js         # Gerenciador de Retratos Modulares 2D Canvas
│       └── event_cards.js      # System de renderização de Cards Narrativos
└── README.md
```

---

## 🎮 Funcionalidades do MVP (Idade da Pedra)

- **Menu Principal**:
  - *Jogar*: Submenu com **Vida Aleatória** (geração com 8 atributos) e **Criar Minha Vida** (customização manual de nome, tom de pele, classe e família).
  - *Eras*: Catálogo com a **Idade da Pedra 100% jogável** e pré-visualizações visuais das eras futuras (*Idade Média*, *Idade Moderna*, *1ª Guerra Mundial*, *2ª Guerra Mundial*, *Idade Contemporânea*).
  - *Personagens Históricos*: Catálogo com indicação "Em Breve".
  - *Configurações*: Save e Load persistidos diretamente em arquivo `.json` no disco local via IPC do Electron.
- **8 Atributos de Vida**: Saúde, Inteligência, Felicidade, Aparência, Energia, Reputação, Disciplina e Sorte.
- **5 Profissões Funcionais**: Caçador de Mamutes, Coletor de Frutas, Artesão de Pedra, Xamã Tribais, Construtor de Abrigos.
- **20 Cards Narrativos**: Fila sem repetição com consequências para relacionamentos, liderança e sobrevivência.
- **Resumo de Óbito Visual**: Cartão documental *In Memoriam* ao falecer.
