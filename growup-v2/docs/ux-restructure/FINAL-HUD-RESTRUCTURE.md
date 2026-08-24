# Reestruturação final de UX/HUD

Data: 24 de agosto de 2026

## Resultado

O Grow a Life mantém a mesma simulação, o mesmo estado e os mesmos quatro pilares, mas agora apresenta primeiro as ações que o jogador procura. A navegação foi testada jogando uma vida do nascimento à idade adulta.

## Problemas encontrados

- Vida abria diretamente na timeline e funcionava como container de subabas.
- Atividades estava escondida e começava por índice, cinco porcentagens e quatro rotinas.
- Trabalho desempregado parecia um portal de recrutamento, com blocos repetidos, mercado e adequação percentual.
- Escola apresentava decisões administrativas antes da ação de estudar.
- Trocar de tela preservava a posição de rolagem anterior e podia esconder o início da nova página.
- Mundo tratava viagem, imigração e notícias como linhas de importância semelhante.
- Cards grandes e informações numéricas competiam com o loop de ação e passagem de tempo.

## Navegação anterior

- Clicar em Vida abria Linha do Tempo.
- Atividades, Escola e Aparência dependiam da descoberta de uma subnavegação horizontal.
- Clicar em Trabalho abria imediatamente cabeçalho de mercado, recomendação, estado de desemprego, filtros e vagas.
- Atividades começava por estatísticas e rotina.

## Navegação nova

### Vida

- Vida abre uma Home contextual do personagem.
- A Home mostra nome, fase, situação, localização e uma frase adequada à idade.
- A pergunta central é “O que você quer fazer?”.
- Atividades é a ação de maior destaque.
- Estudos, Aparência e Minha história aparecem como caminhos imediatos.
- A subnavegação continua disponível como atalho secundário.

### Atividades

- A primeira pergunta é “O que você quer fazer hoje?”.
- Atividades disponíveis aparecem antes de qualquer sistema secundário.
- Cada ação usa uma linha escaneável com nome, descrição, duração e botão Fazer.
- Filtros não exibem contagens.
- Bem-estar foi traduzido para frases humanas e movido para um painel expansível.
- Plano de rotina foi preservado integralmente em um painel expansível secundário.

### Trabalho

- Desempregado vê apenas situação, Encontrar emprego, Explorar carreiras e histórico profissional.
- A lista de vagas abre sob demanda.
- Vagas são linhas compactas, não uma grade de grandes cards.
- Adequação percentual foi removida e convertida em frases como “Combina com suas habilidades” e “Preparação necessária”.
- Filtros viraram Para você, Disponíveis e Todas, sem contagens.
- Toda carreira mantém Ver detalhes, mesmo quando a candidatura está bloqueada.
- Detalhes de requisitos continuam mostrando o caminho necessário, sem expor a fórmula de pontuação.
- Emprego atual, entrevista, futebol, jornada, promoção, aumento e aposentadoria foram preservados.

### Escola

- Cabeçalho responde “O que você quer aprender?” ou apresenta a vida de estudante.
- Ordem visual: etapa/curso, andamento, ação disponível e conteúdos secundários.
- Desempenho e energia passaram a usar linguagem qualitativa.
- Frequência e histórico acadêmico foram movidos para detalhes expansíveis.
- Mudar de curso virou ação secundária recolhida.
- Quando ainda não existe matrícula, a escolha do curso continua em destaque porque é necessária para avançar.
- Provas, clubes, currículo, progresso e consequências acadêmicas permanecem funcionando.

### Relações

- A abertura foi reduzida para uma orientação curta.
- Pessoas, vínculo, conversa e ações continuam sendo o foco.
- Afinidade permanece qualitativa, sem números internos.

### Mundo

- Na vida adulta, “Quero viajar” e “Quero morar em outro país” aparecem antes da notícia.
- Viagem e imigração possuem ações diretas: Ver destinos e Ver caminhos.
- Navegação continua contextual à idade.

## Componentes alterados

- `GameScreen.tsx` e `GameScreen.module.css`.
- `ActivitiesPanel.tsx` e `ActivitiesPanel.module.css`.
- `CareerPanel.tsx` e `CareerPanel.module.css`.
- `EducationPanel.tsx` e `EducationPanel.module.css`.
- `RelationshipsPanel.tsx` e `RelationshipsPanel.module.css`.
- `HudRestructure.test.tsx`.

## Informações escondidas ou simplificadas

- Índice numérico de Vida.
- Cinco porcentagens de bem-estar.
- Adequação profissional percentual.
- Contagens em filtros de atividades e vagas.
- Desemprego como destaque principal.
- Pontuação numérica de requisitos profissionais na interface resumida.
- Frequência escolar permanente na tela principal.

Todos esses dados continuam disponíveis internamente quando fazem parte da simulação.

## Sistemas preservados

- Saves e schema de `GameState`.
- Event Director, eventos e decisões marcantes.
- LifeMemory, personalidade e consequências ocultas.
- Bem-estar e rotinas.
- Atividades, custos, idade, cooldown e efeitos.
- Educação, cursos, provas, progresso e clubes.
- Adequação profissional, vagas, entrevistas e requisitos.
- Relações, conversas e memórias compartilhadas.
- Viagem, imigração, cidadania, notícias e leis.
- Timeline narrativa e aparência.
- Controle inferior de passagem do tempo.

## Bugs corrigidos

- Ao trocar de aba, a área central agora retorna ao topo. Antes, a rolagem da tela anterior podia esconder o título e a ação principal da nova tela.
- Trabalho não repete mais o estado “Em busca de oportunidade” dentro da listagem de vagas.

## Testes executados

- Compilação TypeScript após cada fase.
- Testes direcionados de HUD, saves, atividades, bem-estar, carreira, mercado, escola, relações, viagens e imigração.
- Testes novos verificam que Atividades aparece antes dos detalhes de bem-estar e que Trabalho abre com Encontrar emprego e Explorar carreiras sem adequação percentual.
- Suíte completa: 56 arquivos e 318 testes aprovados.
- `npx tsc --noEmit`: aprovado.
- `npm run build`: aprovado.
- Frontend Vite e processo Electron: compilados.
- `npm run pack`: aprovado; pacote Windows renovado.
- Executável empacotado iniciado e encerrado corretamente na validação.
- Quatro atalhos existentes da Área de Trabalho/barra de tarefas foram atualizados para o pacote novo.
- Inspeção visual da Home de Vida, Atividades, Trabalho desempregado, vagas, Escola e Mundo.
- Simulação manual pela interface do nascimento aos 18 anos, incluindo resolução de eventos.

## Riscos restantes

- Em resoluções verticais pequenas, listas longas continuam exigindo rolagem; a barra de tempo permanece fixa.
- A subnavegação horizontal ainda precisa de uma futura adaptação específica para telas muito estreitas.
- O bundle principal continua acima do aviso de tamanho recomendado pelo Vite; isso não afeta a correção funcional desta entrega.

## Sugestões futuras

- Criar ícones vetoriais próprios para substituir gradualmente emojis sem alterar a hierarquia atual.
- Adicionar busca textual às listas muito extensas de atividades e carreiras somente se testes com jogadores indicarem necessidade.
- Medir telemetria local de primeiro clique para confirmar a descoberta de Atividades, Trabalho e Viagem em testes externos.

## Evidências visuais

Capturas em 1920×1080 estão em `docs/ux-restructure/screenshots/` para Vida, Atividades, Trabalho, vagas, Escola e Mundo.
