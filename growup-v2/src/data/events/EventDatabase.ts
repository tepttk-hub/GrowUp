import type { EventDefinition } from '../../domain/events/EventDefinition'
import { EventDefinitionSchema } from '../../domain/events/EventDefinition'
import cotidiano from './contemporary/cotidiano.json'
import familia from './contemporary/familia.json'
import escola from './contemporary/escola.json'
import universidade from './contemporary/universidade.json'
import carreira from './contemporary/carreira.json'
import dinheiro from './contemporary/dinheiro.json'
import social from './contemporary/social.json'
import relacionamentos from './contemporary/relacionamentos.json'
import tecnologia from './contemporary/tecnologia.json'
import esportes from './contemporary/esportes.json'
import fama from './contemporary/fama.json'
import sociedade from './contemporary/sociedade.json'
import viagens from './contemporary/viagens.json'
import negocios from './contemporary/negocios.json'
import lifeEvents from './contemporary/life_events.json'
import rareEvents from './contemporary/rare_events.json'

const RAW_EVENTS: unknown[] = [
  ...cotidiano, ...familia, ...escola, ...universidade, ...carreira, ...dinheiro,
  ...social, ...relacionamentos, ...tecnologia, ...esportes, ...fama, ...sociedade,
  ...viagens, ...negocios, ...lifeEvents, ...rareEvents,
]

export interface EventValidationReport {
  valid: boolean
  total: number
  errors: string[]
  warnings: string[]
}

const normalizedWords = (value: string) => new Set(value.toLocaleLowerCase('pt-BR')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ')
  .split(/\s+/).filter(word => word.length > 3))

const similarity = (a: string, b: string) => {
  const left = normalizedWords(a)
  const right = normalizedWords(b)
  const intersection = [...left].filter(word => right.has(word)).length
  return intersection / Math.max(1, new Set([...left, ...right]).size)
}

export class EventDatabase {
  private static cache: EventDefinition[] | undefined

  static load(): EventDefinition[] {
    if (this.cache) return this.cache
    const report = this.validate(RAW_EVENTS)
    if (!report.valid) {
      console.error('[EventDatabase] Eventos contemporâneos inválidos:\n' + report.errors.join('\n'))
      throw new Error(`EventDatabase inválido: ${report.errors.length} erro(s)`)
    }
    if (report.warnings.length) console.warn('[EventDatabase] Avisos:\n' + report.warnings.join('\n'))
    this.cache = RAW_EVENTS.map(raw => EventDefinitionSchema.parse(raw))
    return this.cache
  }

  static validate(rawEvents: unknown[] = RAW_EVENTS): EventValidationReport {
    const errors: string[] = []
    const warnings: string[] = []
    const parsed: EventDefinition[] = []
    const ids = new Set<string>()

    rawEvents.forEach((raw, index) => {
      const result = EventDefinitionSchema.safeParse(raw)
      if (!result.success) {
        const rawId = typeof raw === 'object' && raw !== null && 'id' in raw ? String(raw.id) : `índice ${index}`
        result.error.errors.forEach(error => errors.push(`${rawId}: ${error.path.join('.')} — ${error.message}`))
        return
      }
      if (ids.has(result.data.id)) errors.push(`${result.data.id}: ID duplicado`)
      if (!/^contemporary_(?:\d{3}|1000)$/.test(result.data.id)) errors.push(`${result.data.id}: formato de ID contemporâneo inválido`)
      if (result.data.choices.length !== 4) errors.push(`${result.data.id}: deve possuir exatamente 4 opções`)
      ids.add(result.data.id)
      parsed.push(result.data)
    })

    parsed.forEach(event => event.choices.forEach(choice => {
      const futureId = choice.futureEvent?.eventId
      if (futureId && !ids.has(futureId)) errors.push(`${event.id}/${choice.id}: evento futuro inexistente ${futureId}`)
    }))

    const signatureOwner = new Map<string, string>()
    parsed.forEach(event => {
      const signature = `${event.titleKey}|${event.descriptionKey}`.toLocaleLowerCase('pt-BR')
      const owner = signatureOwner.get(signature)
      if (owner) errors.push(`${event.id}: conteúdo duplicado de ${owner}`)
      signatureOwner.set(signature, event.id)
    })

    for (let i = 0; i < parsed.length; i++) {
      for (let j = i + 1; j < parsed.length; j++) {
        if (parsed[i]!.category !== parsed[j]!.category) continue
        const score = similarity(`${parsed[i]!.titleKey} ${parsed[i]!.descriptionKey}`, `${parsed[j]!.titleKey} ${parsed[j]!.descriptionKey}`)
        if (score >= 0.92) warnings.push(`${parsed[i]!.id} e ${parsed[j]!.id}: similaridade ${(score * 100).toFixed(0)}%`)
      }
    }

    if (rawEvents.length !== 1000) errors.push(`Quantidade incorreta: esperado 1000, recebido ${rawEvents.length}`)
    return { valid: errors.length === 0, total: rawEvents.length, errors, warnings }
  }
}

export const CONTEMPORARY_EVENTS = EventDatabase.load()
