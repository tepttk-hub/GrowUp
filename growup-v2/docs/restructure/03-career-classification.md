# Classificação das carreiras

Fonte: `src/data/careers/jobs-seed.ts`. A classificação controla exposição no 1.0; nenhum emprego foi removido.

## Contemporâneas — lançamento 1.0

`programmer`, `atendente`, `caixa`, `garçom`, `cozinheiro`, `motorista_app`, `motoboy`, `nurse`, `designer`, `lawyer`, `police_officer`, `firefighter`, `salesperson`, `entrepreneur`, `football_player`, `musician`, `actor`, `influencer`, `electrician`, `mechanic`, `psychologist`, `veterinarian`, `data_analyst`, `game_developer`, `filmmaker`, `esports_player`, `renewable_technician`, `marketing_analyst`, `paramedic`, `airline_pilot` e `social_worker`.

## Compartilhadas com a era contemporânea

`teacher`, `journalist`, `doctor`, `soldier_modern`, `photographer_modern`, `artist`, `athlete`, `civil_engineer`, `architect`, `accountant`, `researcher`, `translator`, `librarian`, `archaeologist` e `logistics_coordinator`.

Essas profissões permanecem no 1.0 quando `contemporary_age` consta em `eraIds` ou quando o catálogo declara compatibilidade global.

## Históricas preservadas

`hunter`, `gatherer`, `craftsman_stone`, `shaman`, `tribe_warrior`, `fire_keeper`, `clan_healer`, `oral_storyteller`, `soldier_rome`, `scribe`, `merchant_ancient`, `farmer_ancient`, `philosopher`, `ancient_architect`, `ancient_physician`, `potter`, `blacksmith`, `knight`, `monk`, `baker`, `court_jester`, `herbalist_medieval`, `midwife`, `manuscript_illuminator`, `sailor`, `cartographer`, `tradesman`, `missionary`, `ship_carpenter`, `port_interpreter`, `ship_surgeon`, `printer`, `factory_worker`, `railway_engineer` e `telegraph_operator`.

Elas continuam disponíveis nos pacotes históricos, mas não aparecem no mercado contemporâneo.

## Especiais

- `football_player`: possui treinamento, partidas, lesões e minigame próprios.
- `soldier_modern`: também atende ao modo especial `ww2`.
- `entrepreneur`: funciona como porta narrativa para negócios; não substitui o sistema de empresas.

## Regras de UX

1. Toda vaga deve permitir abrir **Ver requisitos**, mesmo quando bloqueada.
2. Apenas **Iniciar candidatura** fica desabilitado quando requisitos faltam.
3. A lista explica idade, formação, habilidade, talento e rota prática.
4. A era e o país incompatíveis devem ser explicados sem expor cálculos internos.
