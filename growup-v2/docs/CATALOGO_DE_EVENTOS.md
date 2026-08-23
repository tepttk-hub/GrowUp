# Catálogo de eventos — Grow a Life

Gerado automaticamente. Não edite este relatório manualmente; execute `npm run events:catalog`.

## Catálogo materializado

- Eventos-base carregados: **7.060**
- Cada linha completa está em [EVENTOS_DISPONIVEIS.csv](./EVENTOS_DISPONIVEIS.csv).
- Contagem aproximada de eventos-base compatíveis por era: `stone_age`: 1.015; `ancient_age`: 1.015; `middle_ages`: 1.015; `exploration_age`: 1.018; `modern_age`: 1.019; `contemporary_age`: 2.042; `ww2`: 2.042.

## Catálogo virtual contextual

O jogo não grava milhões de objetos no pacote. Ele monta apenas os candidatos relevantes para a personagem no momento do sorteio.

- Eras/contextos: **7** (stone_age, ancient_age, middle_ages, exploration_age, modern_age, contemporary_age, ww2)
- Idades: **0 a 120** (121 idades)
- Slots narrativos por idade e era: **1.000**
- Gêneros considerados: **2**
- Contextos de carreira, incluindo “sem carreira”: **82**
- Capacidade combinatória total: **138.908.000 eventos contextuais únicos**

Formato de ID: `virtual_{era}_age{idade}_{genero}_{carreira}_{slot}`.

Cada slot combina situação, local da época, complicação, risco, autonomia adequada à idade, gênero e carreira. Isso mantém o executável pequeno e permite dezenas de milhões de identificadores sem travar a inicialização.

## Conquista extrema

**Além de todas as vidas** (Steam ID: `every_event_in_the_multiverse`): exige registrar todas as **138.908.000** variações contextuais. A porcentagem real de jogadores que a desbloquear será calculada pela Steam; o jogo não inventa uma raridade fixa.
