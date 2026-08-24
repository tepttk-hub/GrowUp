# Arquitetura atual — baseline 209759e

## Visão geral

O Grow a Life usa React/Electron na apresentação, Zustand no estado da sessão, serviços de aplicação para as regras e tipos de domínio persistidos pelo `SaveManager`. O motor está estável, mas conteúdo de era e regras centrais ainda se cruzam em filtros e condicionais distribuídas.

## Fluxos principais

- **Nova vida:** `MainMenuScreen` grava modo/era na sessão, `NewLifeScreen` monta o rascunho e `NewLifeService` cria o `GameState`.
- **Tempo:** `TimeAdvanceService` avança datas, idade, rotinas, mundo, carreira, educação, saúde e mortalidade.
- **Eventos:** catálogos convergem em `GAME_EVENTS`; `EventEngine` filtra contexto, sorteia por peso e aplica escolhas, flags, eventos agendados, memórias e efeitos no mundo.
- **Carreira:** `LaborMarketService` cria vagas; `CareerService` valida requisitos, conduz entrevistas e progressão; serviços específicos ampliam futebol.
- **Relações:** NPCs persistem personalidade, memória, afinidade e diálogo. `RelationshipService` e `NarrativeEffectsService` alteram vínculos.
- **Persistência:** `SaveManager` serializa `GameState`, aplica defaults e migrações defensivas. O schema do baseline é 10.

## Sistemas e dependências

| Sistema              | Fonte principal                                  | Dependências relevantes                            |
| -------------------- | ------------------------------------------------ | -------------------------------------------------- |
| Personagem/atributos | `domain/GameState.ts`                            | eventos, saúde, atividades, carreira               |
| Eras                 | `domain/eras/EraDefinition.ts`                   | criação, eventos, empregos, economia, notícias, UI |
| Eventos              | `EventEngine.ts`, `data/events/`                 | idade, era, modo, país, flags, NPCs, carreira      |
| Memória narrativa    | `domain/memories/LifeMemory.ts`                  | escolhas e `NarrativeEffectsService`               |
| Educação             | `EducationService.ts`                            | idade, era, cursos, carreira                       |
| Carreira             | `CareerService.ts`, `jobs-seed.ts`               | idade, educação, habilidades, mercado              |
| Relações             | `NPC.ts`, `RelationshipService.ts`               | família, escola, trabalho, eventos                 |
| Economia/empresas    | `FinanceRules.ts`, `CompanySimulationService.ts` | era, país, carreira, tempo                         |
| Mundo                | viagem, migração, notícias e leis                | idade, país, tecnologia e era                      |
| UI                   | `GameScreen.tsx` e painéis                       | praticamente todo o estado                         |

## Riscos constatados

1. O relatório de auditoria diz simultaneamente que 100% terminou corretamente e que apenas 16.659 de 100.000 vidas foram concluídas; 83.341 aparecem como falhas. O baseline deve ser usado como evidência de execução, não como prova absoluta de correção.
2. Modos e eras históricos aparecem no fluxo comercial principal, aumentando escopo e complexidade do 1.0.
3. A navegação expõe treze áreas de mesmo peso e se aproxima de um dashboard.
4. Memórias já existem, mas são pouco estruturadas e ainda influenciam pouco a seleção futura.
5. Personalidade detalhada existe para NPCs, mas não para o personagem jogável.
6. A consulta de caminho profissional existe, porém o rótulo e a ação primária bloqueada ainda deixam os requisitos pouco claros.
