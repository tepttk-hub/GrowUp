import { describe, expect, it } from 'vitest'
import { analyzeDialogueMessage, sendFreeformMessage } from '../application/services/FreeformDialogueService'
import { startNewLife } from '../application/services/NewLifeService'

function conversationalState(age = 20) {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2000, random: () => .4 })
  return { ...state, simulation: { ...state.simulation, exactAge: { years: age, months: 0, days: 0 } } }
}

describe('FreeformDialogueService', () => {
  it('classifies common intentions and tone locally', () => {
    expect(analyzeDialogueMessage('Me desculpa pelo que fiz').intent).toBe('apology')
    expect(analyzeDialogueMessage('Você é um idiota').tone).toBe('hostile')
    expect(analyzeDialogueMessage('Prometo que vou ajudar').intent).toBe('promise')
  })

  it('recognizes requests and suspicious denials as persistent conversation context', () => {
    expect(analyzeDialogueMessage('Você pode me ajudar com isso?').intent).toBe('request')
    expect(analyzeDialogueMessage('Eu juro que não fui eu.').intent).toBe('lie')
    const state = conversationalState()
    const npcId = state.npcs[0]!.id
    const first = sendFreeformMessage(state, npcId, 'Prometo que vou ajudar você.')
    const later = sendFreeformMessage({ ...first.state, simulation: { ...first.state.simulation, currentDate: { ...first.state.simulation.currentDate, day: first.state.simulation.currentDate.day + 1 } } }, npcId, 'Prometo que não vou esquecer.')
    expect(later.response).toContain('promessa antes')
    expect(later.state.eventFlags).toContain(`conversation_promise_${npcId}`)
  })

  it('creates a contextual response and persistent conversation memory', () => {
    const state = conversationalState()
    const npc = state.npcs[0]!
    const result = sendFreeformMessage(state, npc.id, 'Oi, eu admiro muito você')
    expect(result.success).toBe(true)
    expect(result.response.length).toBeGreaterThan(10)
    expect(result.state.npcs[0]?.dialogueHistory).toHaveLength(1)
    expect(result.state.npcs[0]?.affinity).toBeGreaterThan(npc.affinity)
  })

  it('does not reward repeating the same phrase and limits daily spam', () => {
    let state = conversationalState()
    const npcId = state.npcs[0]!.id
    const first = sendFreeformMessage(state, npcId, 'Olá, tudo bem?')
    const second = sendFreeformMessage(first.state, npcId, 'Olá, tudo bem?')
    expect(second.affinityDelta).toBe(0)
    state = sendFreeformMessage(second.state, npcId, 'Como foi seu dia?').state
    expect(sendFreeformMessage(state, npcId, 'Quer conversar mais?').success).toBe(false)
  })

  it('blocks written conversation for young children', () => {
    const state = conversationalState(5)
    expect(sendFreeformMessage(state, state.npcs[0]!.id, 'Oi').success).toBe(false)
  })
})
