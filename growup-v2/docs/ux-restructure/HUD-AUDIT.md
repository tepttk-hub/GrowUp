# Auditoria de UX/HUD — simplificação da navegação

Data: 24 de agosto de 2026

## Objetivo

Reduzir a sensação de dashboard sem reduzir a profundidade da simulação. A arquitetura permanente de quatro pilares — Vida, Relações, Trabalho e Mundo — será preservada. A mudança acontece na descoberta interna, na prioridade das ações e na linguagem apresentada.

## Estrutura atual

### Shell permanente

- `GameScreen.tsx`: topbar, personagem, data, estado, quatro pilares, subnavegação contextual, área de conteúdo, evento pendente e controle de tempo.
- `GameScreen.module.css`: composição geral, sidebar, cabeçalho de área, timeline, Mundo e barra inferior.
- Estado: `gameStore` entrega `GameState` e todas as ações. Nenhum painel contém regras centrais; os painéis apenas consultam estado e disparam serviços existentes.

### Vida

- Timeline: renderizada diretamente em `GameScreen.tsx`; já possui linguagem de capítulos e memórias.
- Atividades: `ActivitiesPanel.tsx`; expõe índice agregado, cinco necessidades com porcentagens, quatro rotinas e só depois as ações.
- Escola: `EducationPanel.tsx`; expõe cabeçalho administrativo, recomendação, curso, quatro indicadores numéricos, cursos, ações, prova e clubes.
- Aparência: `AppearancePanel.tsx`; preview, características permanentes, cabelo, cor, custo e restrições.

### Relações

- `RelationshipsPanel.tsx`: pessoas persistentes, perfil, conversa, vínculo qualitativo, ações e memórias.
- `FamilyPanel.tsx`: árvore familiar e ações familiares.
- `SocialStatusPanel.tsx`: reputações e rede; possui números e barras de sistema de baixa frequência.

### Trabalho

- `CareerPanel.tsx`: conteúdo por idade, emprego atual, entrevista, futebol, ações, filtros, vagas e requisitos.
- `BusinessPanel.tsx`: empreendimento próprio e mercado de empresas.
- A tela desempregada mostra simultaneamente mercado, recomendação, estado, filtros e muitos cards; a ação essencial de procurar emprego perde prioridade.
- Adequação percentual e demanda expõem o algoritmo de seleção.

### Mundo

- Home em `GameScreen.tsx`; localização e entradas para notícia, viagem e imigração.
- `TravelPanel`, `MigrationPanel`, `NewsPanel` e `LawPanel` preservam regras próprias.
- A home já é contextual por idade, mas suas ações ainda podem ficar visualmente semelhantes a itens informativos.

## Classificação da informação

### A. Essencial

- Personagem, idade, situação, localização e data.
- Ações disponíveis agora.
- Atividades, estudo quando aplicável, pessoas, busca de emprego e viagem.
- Evento pendente e decisão.
- Controle de passagem de tempo.

### B. Útil

- Curso atual e andamento.
- Emprego atual, salário e jornada.
- Motivo de bloqueio de vaga.
- Qualidade humana de bem-estar e vínculo.
- Manchete e contexto local.

### C. Secundária

- Mudar de curso, rotina, aparência, empresas, reputação detalhada, histórico profissional e filtros avançados.
- Deve permanecer acessível, mas não disputar o primeiro olhar.

### D. Ruído

- Adequação em porcentagem.
- Índice de Vida e cinco porcentagens acima das atividades.
- Contagens nos filtros.
- Mercado e desemprego como destaque principal.
- Repetição de “central”, “próximo passo”, “em busca”, “vagas abertas” e “oportunidades disponíveis”.
- Números internos de habilidade quando uma frase de requisito é suficiente.

## Hierarquia proposta

### Vida como Home

Ao clicar em Vida, abrir uma Home contextual com identidade, fase e pergunta “O que você quer fazer?”. Atividades será a ação de maior destaque; Escola, Aparência e Minha História aparecem como destinos claros. A subnavegação continua disponível como atalho secundário.

### Atividades

As ações aparecem primeiro. Bem-estar vira uma frase qualitativa compacta. Rotina passa para um bloco expansível secundário. Custos necessários continuam visíveis, efeitos internos continuam ocultos.

### Trabalho

Desempregado: estado simples, ações “Encontrar emprego” e “Explorar carreiras”, e histórico. A lista de vagas abre sob demanda e usa linhas compactas. Adequação vira linguagem humana. Detalhes sempre abrem; candidatura permanece bloqueada quando requisitos não são atendidos.

### Escola

Ordem: o que estudo, como estou indo, o que posso fazer agora. A ação Estudar domina. Troca de curso fica recolhida. Cursos só dominam quando ainda é necessário escolher uma formação.

### Relações e Mundo

Preservar estruturas, retirar linguagem de sistema e reforçar ações óbvias. Mundo deve destacar Viajar e Morar em outro país sem despejar todos os subsistemas na Home.

## Componentes preservados

- `gameStore`, serviços e domínio.
- Event Director, LifeMemory, personalidade, bem-estar e adequação profissional.
- Saves e formato de `GameState`.
- Regras de atividades, estudo, carreira, entrevistas, viagens, relações e tempo.
- Sidebar com quatro pilares, topbar, avatar e barra inferior.
- Timeline narrativa e modal de eventos.

## Componentes modificados

- `GameScreen.tsx` e `GameScreen.module.css`.
- `ActivitiesPanel.tsx` e seu CSS.
- `CareerPanel.tsx` e seu CSS.
- `EducationPanel.tsx` e seu CSS.
- Ajustes pontuais em Relações, Mundo e Aparência apenas quando necessários à hierarquia.
- Testes de descoberta/navegação da HUD.

## Riscos

- Esconder informação demais pode dificultar jogadores avançados; detalhes e expansores serão preservados.
- Subnavegação dependente da idade precisa continuar compatível com saves antigos.
- Vagas bloqueadas devem manter detalhes acessíveis e ação de candidatura desabilitada.
- Cursos e rotinas recolhidos não podem perder suas ações existentes.
- Mudanças são estritamente de apresentação; nenhum schema de save ou regra de simulação será alterado.
