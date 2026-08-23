import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { GAME_EVENTS } from '../src/data/events/GameEventCatalog'
import { getVirtualEventCatalogSummary, VIRTUAL_EVENT_ERA_IDS } from '../src/application/services/VirtualEventCatalog'

const outputDirectory = resolve(process.cwd(), 'docs')
mkdirSync(outputDirectory, { recursive: true })

const escapeCsv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""').replaceAll(/\r?\n/g, ' ')}"`
const rows = GAME_EVENTS.map(event => [
  event.id,
  event.titleKey,
  event.descriptionKey,
  event.eraIds.join('|') || 'todas',
  event.modeIds.join('|') || 'todos',
  event.countryIds.join('|') || 'todos',
  event.minimumAge,
  event.maximumAge,
  event.category,
  event.tone,
  event.importance,
  event.frequency,
  event.requirements.jobIds?.join('|') ?? '',
  event.choices.map(choice => choice.textKey).join(' | '),
])
const csv = [
  ['id', 'titulo', 'descricao', 'eras', 'modos', 'paises', 'idade_minima', 'idade_maxima', 'categoria', 'tom', 'importancia', 'frequencia', 'carreiras', 'decisoes'],
  ...rows,
].map(row => row.map(escapeCsv).join(',')).join('\n')
writeFileSync(resolve(outputDirectory, 'EVENTOS_DISPONIVEIS.csv'), `\uFEFF${csv}`, 'utf8')

const summary = getVirtualEventCatalogSummary()
const byEra = Object.fromEntries(VIRTUAL_EVENT_ERA_IDS.map(era => [era, GAME_EVENTS.filter(event => !event.eraIds.length || event.eraIds.includes(era === 'ww2' ? 'contemporary_age' : era)).length]))
const markdown = `# Catálogo de eventos — Grow a Life

Gerado automaticamente. Não edite este relatório manualmente; execute \`npm run events:catalog\`.

## Catálogo materializado

- Eventos-base carregados: **${GAME_EVENTS.length.toLocaleString('pt-BR')}**
- Cada linha completa está em [EVENTOS_DISPONIVEIS.csv](./EVENTOS_DISPONIVEIS.csv).
- Contagem aproximada de eventos-base compatíveis por era: ${Object.entries(byEra).map(([era, count]) => `\`${era}\`: ${count.toLocaleString('pt-BR')}`).join('; ')}.

## Catálogo virtual contextual

O jogo não grava milhões de objetos no pacote. Ele monta apenas os candidatos relevantes para a personagem no momento do sorteio.

- Eras/contextos: **${summary.eras}** (${VIRTUAL_EVENT_ERA_IDS.join(', ')})
- Idades: **0 a 120** (${summary.ages} idades)
- Slots narrativos por idade e era: **${summary.eventsPerAgePerEra.toLocaleString('pt-BR')}**
- Gêneros considerados: **${summary.genders}**
- Contextos de carreira, incluindo “sem carreira”: **${summary.careerContexts}**
- Capacidade combinatória total: **${summary.capacity.toLocaleString('pt-BR')} eventos contextuais únicos**

Formato de ID: \`virtual_{era}_age{idade}_{genero}_{carreira}_{slot}\`.

Cada slot combina situação, local da época, complicação, risco, autonomia adequada à idade, gênero e carreira. Isso mantém o executável pequeno e permite dezenas de milhões de identificadores sem travar a inicialização.

## Conquista extrema

**Além de todas as vidas** (Steam ID: \`every_event_in_the_multiverse\`): exige registrar todas as **${summary.capacity.toLocaleString('pt-BR')}** variações contextuais. A porcentagem real de jogadores que a desbloquear será calculada pela Steam; o jogo não inventa uma raridade fixa.
`
writeFileSync(resolve(outputDirectory, 'CATALOGO_DE_EVENTOS.md'), markdown, 'utf8')
console.log(`Catálogo criado: ${GAME_EVENTS.length} eventos-base e ${summary.capacity} variações virtuais.`)
