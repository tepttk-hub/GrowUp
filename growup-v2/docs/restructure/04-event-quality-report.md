# Qualidade do catálogo de eventos

## Diagnóstico

O número auditado de eventos únicos mistura cenas autorais com catálogos procedurais. IDs diferentes não garantem situações narrativamente diferentes. `HistoricalEventCatalog.ts` constrói séries em escala e `VirtualEventCatalog.ts` cobre lacunas; ambos são úteis como fallback, mas não devem dominar uma vida.

## Classificação

### KEEP

- `GroundedStoryEvents.ts`: cenas concretas com contexto humano.
- Eventos contemporâneos curados por idade.
- Eventos históricos datados e específicos.
- Eventos de sistemas com resultado observável.

### CONNECT

- `LifeStoryArcs.ts`: manter e ampliar o uso de memória, NPC persistente e consequências tardias.
- Eventos escolares, esportivos, profissionais e familiares que já criam flags.
- Eventos com `futureEvent` que ainda não registravam a razão narrativa da continuação.

### REWRITE

- Modelos cuja descrição poderia servir para qualquer idade ou época.
- Opções equivalentes com pequenas mudanças numéricas.
- Eventos que usam “a situação exige uma decisão” sem explicar o acontecimento.
- Cenas infantis com linguagem ou autonomia adulta.

### ARCHIVE

- Duplicatas sem diferença de situação, decisão ou consequência.
- Variações que trocam somente nome, valor ou local.
- Fallbacks procedurais quando existe uma cena autoral elegível.

### ERA_SPECIFIC

- Catálogos de `stone_age`, `ancient_age`, `middle_ages`, `exploration_age`, `modern_age` e `ww2` permanecem preservados, mas fora do fluxo 1.0.

## Regra implementada

O diretor narrativo aumenta o peso de eventos conectados a memórias, NPCs, flags e eventos anteriores; reduz repetição de categoria; considera personalidade; e mantém seleção determinística quando recebe uma fonte aleatória determinística. Catálogos procedurais continuam sendo fallback quando nenhuma cena curada está elegível.

## Trabalho editorial futuro

Uma revisão humana deve agrupar eventos por similaridade semântica e validar cada candidato antes de remover conteúdo. Esta fase não apaga o catálogo existente.
