# Baseline Inventory — Grow a Life (growup-v2)

**Date of Audit**: August 23, 2026  
**Repository Location**: `C:\Users\pablo\Documents\Codex\2026-08-08\bu\GrowUp\growup-v2`  
**Game Version**: 6.0.0  

---

## 1. Engine & Architecture Overview

The codebase is structured in a domain-driven architectural pattern with clear separation between domain definitions, application services, state management, localization, and React/CSS components.

### Core Engines & Services
1. **Simulation & Time Advancement Engine**:
   - [`src/application/services/TimeAdvanceService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/TimeAdvanceService.ts): Handles day-by-day and multi-month time progression, aging, mortality triggers, routine execution, and periodic checks.
   - [`src/domain/time/SimulationDate.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/domain/time/SimulationDate.ts) & [`ExactAge.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/domain/time/ExactAge.ts): Implements exact day, month, and year age tracking without January 1 reset bugs.

2. **Life Initialization**:
   - [`src/application/services/NewLifeService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/NewLifeService.ts): Creates initial state for normal, random, famous, or WWII modes. Initializes appearance, attributes, family members, starting location, and era rules.

3. **Event Engine & Catalogs**:
   - [`src/application/services/EventEngine.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/EventEngine.ts): Evaluation, weighted random selection, trigger condition filtering, and choice resolution.
   - [`src/application/services/VirtualEventCatalog.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/VirtualEventCatalog.ts): Procedurally generates contextual events when static catalogs are empty.
   - Event Catalogs: [`GameEventCatalog.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/GameEventCatalog.ts), [`GroundedStoryEvents.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/GroundedStoryEvents.ts), [`HistoricalEventCatalog.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/HistoricalEventCatalog.ts), [`WorldWarTwoCountryEvents.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/WorldWarTwoCountryEvents.ts), [`contemporary/`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/contemporary), [`LifeStoryArcs.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/LifeStoryArcs.ts), [`butterfly-events.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/butterfly-events.ts), [`early-life-events.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/events/early-life-events.ts).

4. **Career & Labor Engine**:
   - [`src/application/services/CareerService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/CareerService.ts): Application validation, interview system, promotions, resignation, salary payments, performance calculation.
   - [`src/application/services/FootballCareerService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/FootballCareerService.ts): Interactive football match mini-game, penalty kicks, free kicks, performance, fitness, injuries.
   - [`src/application/services/LaborMarketService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/LaborMarketService.ts): Refreshes available job vacancies based on era, country, and player age.

5. **Education & School System**:
   - [`src/application/services/EducationService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/EducationService.ts): Enrollment in early childhood, primary, secondary, and higher education (medicine, law, engineering, business, education, nursing, psychology). Manages attendance, study habits, exams, clubs.

6. **Family & Relationships**:
   - [`src/application/services/FamilyLifeService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/FamilyLifeService.ts): Marriage, child bearing, adoption, heir selection, estate inheritance, family interactions.
   - [`src/application/services/RelationshipService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/RelationshipService.ts) & [`RelationshipInitiativeService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/RelationshipInitiativeService.ts): Dating, friendship, breakups, relationship maintenance.

7. **Economy, Finances & Businesses**:
   - [`src/application/services/CompanySimulationService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/CompanySimulationService.ts): Creating, operating, and managing equity in businesses.
   - [`src/domain/finances/FinanceRules.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/domain/finances/FinanceRules.ts): Currency display, inflation by era, annual expenses, taxes.

8. **Migration, Travel & World State**:
   - [`src/application/services/MigrationService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/MigrationService.ts): Moving to new countries, visas, passports, naturalization.
   - [`src/application/services/TravelService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/TravelService.ts): Short-term travel, vacations, business trips.
   - [`src/domain/world/CityCatalog.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/domain/world/CityCatalog.ts): City database per country.

9. **Health & Mortality**:
   - [`src/application/services/MortalityService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/MortalityService.ts): Age-dependent death risk calculation, terminal illness, fatal event check.
   - [`src/application/services/WellbeingService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/WellbeingService.ts): Physical, mental, belonging, security, purpose meters (0-100).

10. **Crimes, Law & Underworld**:
    - [`src/application/services/CivicActionService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/CivicActionService.ts): Committing illegal actions, legal heat, trial, fines, incarceration sentences.

11. **Phone, News & Social Media**:
    - [`src/application/services/PhoneService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/PhoneService.ts): Phone applications, social contacts, job search, international job applications.
    - [`src/application/services/WorldNewsService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/WorldNewsService.ts): Historical & dynamic headlines generation.

12. **Localization & Achievements**:
    - [`src/localization/`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/localization/): i18n support for PT, EN, ES, plus 7 extended languages via SteamLanguages.
    - [`src/application/services/DefaultNameAchievementService.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/application/services/DefaultNameAchievementService.ts): Achievement tracking and unlock logic.

---

## 2. Game Modes & Eras Inventory

### Game Modes (4)
1. **Normal (`normal`)**: Standard mode allowing full customization of character, era, country, city, and background.
2. **Random (`random`)**: Procedurally rolls era, country, social class, family structure, and appearance.
3. **Famous (`famous`)**: Play as historical personalities with pre-seeded backgrounds and traits.
4. **World War II (`ww2`)**: Dedicated 1939–1945 simulation with fine-grained time controls (days/weeks/months) across 9 participant countries (Japan, Germany, Italy, Brazil, UK, USA, China, USSR, France).

### Historical Eras (6)
| Era ID | Name Key | Period | Available Countries | Visual Theme |
|---|---|---|---|---|
| `stone_age` | Pre-História | -100,000 to -3,000 | Generic tribe | stone_age |
| `ancient_age` | Antiguidade | -3,000 to 500 | Egypt, Rome, Greece, Persia, China | ancient |
| `middle_ages` | Idade Média | 500 to 1400 | England, France, Germany, Italy, Spain, Portugal, Japan, China | medieval |
| `exploration_age` | Era das Grandes Navegações | 1400 to 1750 | Portugal, Spain, England, France, Brazil, Netherlands | exploration |
| `modern_age` | Era Moderna | 1750 to 1900 | 20 global countries | industrial |
| `contemporary_age` | Era Contemporânea | 1900 to 2100 | 23 global countries | contemporary |

---

## 3. Complete Careers Inventory (52 Careers)

Below is the exhaustive inventory of all 52 careers defined in [`src/data/careers/jobs-seed.ts`](file:///C:/Users/pablo/Documents/Codex/2026-08-08/bu/GrowUp/growup-v2/src/data/careers/jobs-seed.ts):

| Job ID | Title / Key | Era IDs | Min Age | Education Req | Skill / Talent Req | Recruitment Method | Salary |
|---|---|---|---|---|---|---|---|
| `hunter` | Caçador | stone_age | 16 | None | None | family | 0 |
| `gatherer` | Coletor | stone_age | 16 | None | None | family | 0 |
| `craftsman_stone` | Artelão de Pedra | stone_age | 16 | None | None | apprenticeship | 0 |
| `shaman` | Pajé / Xamã | stone_age | 20 | None | None | patronage | 0 |
| `tribe_warrior` | Guerreiro Tribal | stone_age | 16 | None | None | military | 0 |
| `fire_keeper` | Guardião do Fogo | stone_age | 14 | None | crafting: 8 | family | 0 |
| `clan_healer` | Curandeiro do Clã | stone_age | 18 | None | healing: 15 | apprenticeship | 0 |
| `oral_storyteller` | Contador de Histórias | stone_age | 16 | None | creativity: 12 | patronage | 0 |
| `soldier_rome` | Soldado Imperial | ancient_age | 17 | None | None | military | 50 |
| `scribe` | Escriba | ancient_age | 16 | None | literacy: 20 | apprenticeship | 40 |
| `merchant_ancient` | Mercador Antigo | ancient_age | 16 | None | None | family | 80 |
| `farmer_ancient` | Agricultor | ancient_age | 16 | None | None | family | 20 |
| `philosopher` | Filósofo | ancient_age | 25 | None | literacy: 50, intelligence: 60 | patronage | 60 |
| `ancient_architect` | Arquiteto Antigo | ancient_age | 20 | None | literacy: 30, crafting: 25 | patronage | 110 |
| `ancient_physician` | Médico da Antiguidade | ancient_age | 21 | None | healing: 30, literacy: 20 | apprenticeship | 90 |
| `potter` | Oleiro | ancient_age | 15 | None | crafting: 12 | family | 35 |
| `blacksmith` | Ferreiro | middle_ages | 16 | None | None | guild | 30 |
| `knight` | Cavaleiro | middle_ages | 18 | None | combat: 30, horsemanship: 20 | patronage | 100 |
| `monk` | Monge | middle_ages | 16 | None | None | patronage | 0 |
| `baker` | Padeiro | middle_ages | 16 | None | None | guild | 20 |
| `court_jester` | Bobo da Corte | middle_ages | 16 | None | creativity: 30 | patronage | 50 |
| `herbalist_medieval` | Ervanário | middle_ages | 16 | None | healing: 18 | apprenticeship | 28 |
| `midwife` | Parteira | middle_ages, exploration_age, modern_age | 18 | None | healing: 25 | apprenticeship | 45 |
| `manuscript_illuminator` | Iluminador de Manuscritos | middle_ages | 16 | None | literacy: 25, creativity: 25 | guild | 42 |
| `sailor` | Marinheiro | exploration_age | 16 | None | None | military | 40 |
| `cartographer` | Cartógrafo | exploration_age | 18 | None | navigation: 20, literacy: 30 | patronage | 80 |
| `tradesman` | Comerciante | exploration_age | 16 | None | None | guild | 60 |
| `missionary` | Missionário | exploration_age | 20 | None | literacy: 30 | patronage | 0 |
| `ship_carpenter` | Carpinteiro Naval | exploration_age | 16 | None | None | guild | 50 |
| `port_interpreter` | Intérprete Portuário | exploration_age | 18 | None | literacy: 35 | patronage | 75 |
| `ship_surgeon` | Cirurgião de Bordo | exploration_age | 22 | None | healing: 40, literacy: 30 | military | 120 |
| `printer` | Impressor | exploration_age, modern_age | 16 | None | literacy: 30, crafting: 12 | guild | 55 |
| `factory_worker` | Operário de Fábrica | modern_age | 16 | None | None | application | 20 |
| `teacher` | Professor | modern_age, contemporary_age | 21 | education | literacy: 60 | application | 80 |
| `journalist` | Jornalista | modern_age, contemporary_age | 18 | None | writing: 30, literacy: 50 | application | 100 |
| `doctor` | Médico | modern_age, contemporary_age | 26 | medicine | science: 70 | application | 400 |
| `soldier_modern` | Soldado | modern_age, contemporary_age, ww2 | 18 | None | None | military | 60 |
| `railway_engineer` | Engenheiro Ferroviário | modern_age | 20 | None | science: 35, crafting: 20 | application | 130 |
| `telegraph_operator` | Operador de Telégrafo | modern_age | 16 | None | literacy: 35 | application | 70 |
| `photographer_modern` | Fotógrafo | modern_age, contemporary_age | 17 | None | creativity: 25 | application | 95 |
| `programmer` | Programador | contemporary_age | 18 | None | programming: 30 | application | 600 |
| `artist` | Artista | All eras | 16 | None | creativity: 20 | application | 50 |
| `athlete` | Atleta | modern_age, contemporary_age | 18 | None | athleticism: 60 | application | 300 |
| `atendente` | Atendente | contemporary_age | 16 | None | None | application | 220 |
| `caixa` | Operador de caixa | contemporary_age | 16 | None | None | application | 230 |
| `garçom` | Garçom | contemporary_age | 16 | None | None | application | 240 |
| `cozinheiro` | Cozinheiro | contemporary_age | 18 | None | None | application | 280 |
| `motorista_app` | Motorista de aplicativo | contemporary_age | 18 | None | None | application | 320 |
| `motoboy` | Motoboy | contemporary_age | 18 | None | None | application | 290 |
| `nurse` | Enfermeiro | contemporary_age | 21 | nursing | None | application | 480 |
| `designer` | Designer | contemporary_age | 18 | None | None | application | 410 |
| `lawyer` | Advogado | contemporary_age | 23 | law | None | application | 650 |
| `police_officer` | Policial | contemporary_age | 18 | None | None | military | 500 |
| `firefighter` | Bombeiro | contemporary_age | 18 | None | None | military | 520 |
| `salesperson` | Vendedor | contemporary_age | 16 | None | None | application | 300 |
| `entrepreneur` | Empresário | contemporary_age | 18 | None | None | family | 500 |
| `football_player` | Jogador de futebol | contemporary_age | 16 | None | athleticism: 6, talent: football 6 | application | 500 |
| `musician` | Músico | contemporary_age | 16 | None | None | application | 280 |
| `actor` | Ator | contemporary_age | 16 | None | None | application | 350 |
| `influencer` | Influenciador | contemporary_age | 16 | None | None | application | 300 |
| `electrician` | Eletricista | contemporary_age | 18 | None | crafting: 20 | apprenticeship | 420 |
| `mechanic` | Mecânico | contemporary_age | 18 | None | crafting: 25 | apprenticeship | 390 |
| `psychologist` | Psicólogo | contemporary_age | 24 | psychology | science: 45, literacy: 45 | application | 680 |
| `veterinarian` | Veterinário | contemporary_age | 24 | None | science: 55, healing: 30 | application | 720 |
| `data_analyst` | Analista de Dados | contemporary_age | 20 | None | programming: 25, science: 30 | application | 650 |
| `game_developer` | Desenvolvedor de Jogos | contemporary_age | 18 | None | programming: 30, creativity: 20 | application | 620 |
| `filmmaker` | Cineasta | contemporary_age | 18 | None | creativity: 35, writing: 20 | application | 480 |
| `esports_player` | Pro Player de eSports | contemporary_age | 16 | None | programming: 10 | application | 430 |
| `renewable_technician` | Técnico em Energia Renovável | contemporary_age | 18 | None | science: 25, crafting: 20 | application | 510 |
| `civil_engineer` | Engenheiro Civil | modern_age, contemporary_age | 23 | engineering | science: 45, crafting: 30 | application | 760 |
| `architect` | Arquiteto | modern_age, contemporary_age | 22 | engineering | creativity: 30, crafting: 25 | application | 700 |
| `accountant` | Contador | modern_age, contemporary_age | 21 | business | literacy: 35 | application | 590 |
| `marketing_analyst` | Analista de Marketing | contemporary_age | 20 | business | communication: 25, creativity: 20 | application | 540 |
| `paramedic` | Paramédico | contemporary_age | 21 | nursing | healing: 35 | application | 520 |
| `researcher` | Pesquisador Científico | modern_age, contemporary_age | 23 | None | science: 55, literacy: 45 | application | 660 |
| `translator` | Tradutor | exploration_age, modern_age, contemporary_age | 18 | None | literacy: 45, communication: 30 | application | 460 |
| `librarian` | Bibliotecário | middle_ages, exploration_age, modern_age, contemporary_age | 18 | None | literacy: 50 | application | 420 |
| `airline_pilot` | Piloto de Aviação | contemporary_age | 21 | None | navigation: 45, science: 35 | application | 900 |
| `social_worker` | Assistente Social | contemporary_age | 21 | education | communication: 35 | application | 480 |
| `archaeologist` | Arqueólogo | modern_age, contemporary_age | 23 | None | science: 45, literacy: 45 | application | 610 |
| `logistics_coordinator` | Coordenador de Logística | modern_age, contemporary_age | 20 | business | navigation: 20 | application | 560 |

---

## 4. UI Accessibility Audit

In the current UI components (`src/ui/screens/Game/`):
1. **Disabled "Ver requisitos" Button**: In `CareerPanel.tsx`, when a player does not meet job criteria, the action button switches label to "Ver requisitos" but remains disabled (`disabled={true}`), blocking the player from learning what skill or degree is needed.
2. **Tab Density**: 14 navigation tabs are visible simultaneously in `GameScreen.tsx`.
3. **Debt Penalty**: Negative financial balances (`balance < 0`) unintentionally block zero-cost activities like reading and sports due to `<` check against 0.

---

## 5. Repository Initial State

- **Branch / Worktree**: Local clean workspace at `C:\Users\pablo\Documents\Codex\2026-08-08\bu\GrowUp\growup-v2`.
- **Pre-existing files preserved**: `docs/quality/CURRENT_SCORE.md`, `docs/quality/GAMEPLAY_AUDIT_2026-08-23.md`, `docs/quality/KNOWN_ISSUES.md`, `docs/quality/TESTED_LIVES.md`, `docs/research/BITLIFE_RESEARCH_AND_DECISIONS_2026-08-23.md`.
- **Build / Tooling**: Vite 5.3.1, Vitest 1.6.0, React 18.3.1, Electron 31.0.0.
