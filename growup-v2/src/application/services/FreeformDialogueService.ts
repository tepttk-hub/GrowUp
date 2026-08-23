import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export type DialogueIntent = 'greeting' | 'compliment' | 'apology' | 'insult' | 'promise' | 'request' | 'lie' | 'invitation' | 'question' | 'secret' | 'support' | 'farewell' | 'generic'
export type DialogueTone = 'kind' | 'neutral' | 'hostile'

export interface FreeformDialogueResult {
  success: boolean
  state: GameState
  response: string
  intent?: DialogueIntent
  affinityDelta: number
}

const contains = (text: string, words: string[]) => words.some(word => text.includes(word))
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const clamp = (value: number) => Math.max(-100, Math.min(100, value))

export function analyzeDialogueMessage(raw: string): { intent: DialogueIntent; tone: DialogueTone } {
  const text = normalize(raw)
  if (contains(text, ['idiota', 'burro', 'odeio', 'inutil', 'ridiculo', 'cale a boca'])) return { intent: 'insult', tone: 'hostile' }
  if (contains(text, ['desculpa', 'me perdoa', 'perdao', 'sinto muito'])) return { intent: 'apology', tone: 'kind' }
  if (contains(text, ['prometo', 'minha palavra', 'pode confiar'])) return { intent: 'promise', tone: 'kind' }
  if (contains(text, ['eu juro que nao', 'nao fui eu', 'nunca fiz isso', 'estou falando a verdade'])) return { intent: 'lie', tone: 'neutral' }
  if (contains(text, ['voce pode', 'pode me ajudar', 'preciso que', 'me empresta', 'faz isso por mim'])) return { intent: 'request', tone: 'neutral' }
  if (contains(text, ['segredo', 'me conta algo', 'confia em mim'])) return { intent: 'secret', tone: 'neutral' }
  if (contains(text, ['quer sair', 'vamos ', 'te convido', 'quer ir'])) return { intent: 'invitation', tone: 'kind' }
  if (contains(text, ['parabens', 'admiro', 'incrivel', 'bonito', 'bonita', 'orgulho'])) return { intent: 'compliment', tone: 'kind' }
  if (contains(text, ['estou aqui', 'posso ajudar', 'conte comigo', 'vai ficar tudo bem'])) return { intent: 'support', tone: 'kind' }
  if (contains(text, ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite'])) return { intent: 'greeting', tone: 'neutral' }
  if (contains(text, ['tchau', 'ate mais', 'adeus'])) return { intent: 'farewell', tone: 'neutral' }
  if (text.includes('?') || contains(text, ['por que', 'como voce', 'o que voce'])) return { intent: 'question', tone: 'neutral' }
  return { intent: 'generic', tone: 'neutral' }
}

function responseFor(intent: DialogueIntent, name: string, affinity: number, extraversion: number, secret?: string): string {
  const guarded = affinity < 20
  const lines: Record<DialogueIntent, string[]> = {
    greeting: guarded ? ['Oi. Aconteceu alguma coisa?', 'Olá. Estou ouvindo.'] : [`Oi! Que bom falar com você.`, `Olá. Eu estava pensando em como você está.`],
    compliment: guarded ? ['Obrigado. Ainda não sei muito bem como responder a isso.'] : ['Isso foi gentil. Eu vou lembrar do que você disse.', 'Obrigado. Você conseguiu melhorar meu dia.'],
    apology: affinity < 0 ? ['Eu ouvi seu pedido, mas recuperar a confiança vai levar tempo.', 'Não consigo fingir que nada aconteceu. Podemos começar devagar.'] : ['Obrigado por reconhecer o que aconteceu. Vamos tentar fazer diferente.', 'Eu aceito suas desculpas. Prefiro que a gente converse com sinceridade.'],
    insult: ['Não vou continuar esta conversa enquanto você falar comigo assim.', 'Isso me machucou. Preciso de distância agora.'],
    promise: guarded ? ['Promessas são fáceis. Quero ver o que você fará depois.'] : ['Vou guardar essa promessa. Espero poder confiar nela.', 'Certo. Isso importa para mim, então não esqueça.'],
    request: guarded ? ['Antes de aceitar, preciso entender por que você está pedindo isso.'] : ['Posso tentar ajudar, mas quero que você também seja sincero comigo.', 'Vou pensar com cuidado. Se eu puder, estarei ao seu lado.'],
    lie: affinity < 35 ? ['Sua história não parece combinar com o que eu sei. Não vou fingir que acredito.'] : ['Quero confiar em você, mas alguma coisa nessa história não parece certa.', 'Se houver algo escondido, prefiro que você conte agora.'],
    invitation: extraversion > 60 ? ['Eu topo. Vamos combinar os detalhes.', 'Parece divertido. Pode contar comigo.'] : ['Talvez. Prefiro algo tranquilo e sem muita gente.', 'Eu gostaria, mas preciso saber melhor como vai ser.'],
    question: guarded ? ['Ainda não me sinto à vontade para responder tudo.'] : [`É uma boa pergunta. Minha resposta não é simples, mas posso tentar explicar.`, `${name} pensa por alguns instantes antes de responder com cuidado.`],
    secret: secret && affinity >= 65 ? [`Eu nunca contei isso para quase ninguém: ${secret}`] : ['Ainda não confio o bastante para falar disso.', 'Talvez um dia. Hoje eu prefiro guardar isso comigo.'],
    support: ['Obrigado por ficar. Às vezes eu precisava apenas saber que não estava sozinho.', 'Sua ajuda importa mais do que parece.'],
    farewell: ['Até mais. A gente continua essa conversa depois.', 'Cuide-se. Nos falamos em outro momento.'],
    generic: guarded ? ['Não entendi exatamente o que você quis dizer. Pode explicar de outro jeito?'] : ['Entendi. Quero ouvir mais sobre isso.', 'Eu não tinha pensado dessa forma. Continue.'],
  }
  const pool = lines[intent]
  const seed = [...`${name}:${intent}:${affinity}`].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return pool[seed % pool.length]!
}

export function sendFreeformMessage(state: GameState, npcId: string, rawMessage: string): FreeformDialogueResult {
  const message = rawMessage.trim().replace(/\s+/g, ' ')
  const npc = state.npcs.find(item => item.id === npcId)
  if (!npc || npc.status !== 'alive') return { success: false, state, response: 'Esta pessoa não está disponível.', affinityDelta: 0 }
  if (state.simulation.exactAge.years < 7) return { success: false, state, response: 'Conversas escritas são liberadas aos 7 anos. Antes disso, use interações simples.', affinityDelta: 0 }
  if (!message) return { success: false, state, response: 'Escreva alguma coisa antes de enviar.', affinityDelta: 0 }
  if (message.length > 240) return { success: false, state, response: 'A mensagem pode ter no máximo 240 caracteres.', affinityDelta: 0 }
  if ((npc.availability ?? 'available') === 'distant') return { success: false, state, response: `${npc.name} não quer conversar neste momento.`, affinityDelta: 0 }

  const today = (npc.dialogueHistory ?? []).filter(entry => entry.occurredAt.year === state.simulation.currentDate.year && entry.occurredAt.month === state.simulation.currentDate.month && entry.occurredAt.day === state.simulation.currentDate.day)
  if (today.length >= 3) return { success: false, state, response: `${npc.name} precisa encerrar a conversa por hoje.`, affinityDelta: 0 }
  const { intent, tone } = analyzeDialogueMessage(message)
  const repeated = today.some(entry => normalize(entry.playerText) === normalize(message))
  const baseDelta: Record<DialogueIntent, number> = { greeting: 1, compliment: 2, apology: 3, insult: -10, promise: 1, request: 0, lie: -3, invitation: 2, question: 1, secret: 0, support: 3, farewell: 0, generic: 1 }
  let affinityDelta = repeated ? 0 : baseDelta[intent]
  if (intent === 'apology' && !npc.memories.some(memory => memory.sentiment === 'negative')) affinityDelta = 1
  if (intent === 'invitation' && (npc.personality.extraversion ?? 50) < 30) affinityDelta = 0
  const earlierSameIntent = (npc.dialogueHistory ?? []).find(entry => entry.intent === intent)
  const contextualPrefix = earlierSameIntent && ['promise', 'apology', 'request', 'lie'].includes(intent)
    ? intent === 'promise' ? 'Você já me fez uma promessa antes. ' : intent === 'apology' ? 'Nós já conversamos sobre algo parecido. ' : intent === 'request' ? 'Não é a primeira vez que você me pede algo. ' : 'Essa história me lembra o que você disse antes. '
    : ''
  const response = repeated ? 'Você acabou de dizer praticamente a mesma coisa. Prefiro uma conversa de verdade.' : contextualPrefix + responseFor(intent, npc.name, npc.affinity, npc.personality.extraversion, npc.secrets?.[0])
  const newAffinity = clamp(npc.affinity + affinityDelta)
  const important = ['apology', 'insult', 'promise', 'request', 'lie', 'secret'].includes(intent)
  const date = { ...state.simulation.currentDate }
  const dialogueEntry = { playerText: message, npcText: response, intent, tone, occurredAt: date, affinityDelta }
  const mood = intent === 'insult' ? 'angry' as const : affinityDelta > 1 ? 'happy' as const : newAffinity < 20 ? 'guarded' as const : 'calm' as const
  const nextState: GameState = {
    ...state,
    character: { ...state.character, attributes: { ...state.character.attributes, energy: Math.max(0, state.character.attributes.energy - 2) } },
    npcs: state.npcs.map(item => item.id === npc.id ? {
      ...item,
      affinity: newAffinity,
      opinionOfPlayer: clamp((item.opinionOfPlayer ?? 0) + affinityDelta),
      mood,
      dialogueHistory: [...(item.dialogueHistory ?? []), dialogueEntry].slice(-40),
      memories: important ? [...item.memories, { eventId: `conversation.${intent}.${state.simulation.dayOfSimulation}`, sentiment: affinityDelta > 0 ? 'positive' as const : affinityDelta < 0 ? 'negative' as const : 'neutral' as const, occurredAt: date }] : item.memories,
    } : item),
    relationships: { ...state.relationships, records: state.relationships.records.map(record => record.npcId === npc.id ? { ...record, affinity: newAffinity, lastInteraction: date } : record) },
    eventFlags: important ? [...new Set([...state.eventFlags, `conversation_${intent}_${npc.id}`])] : state.eventFlags,
    timeline: important ? [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: date, category: 'relationship', titleKey: intent === 'promise' ? `Uma promessa para ${npc.name}` : intent === 'apology' ? `Um pedido de desculpas a ${npc.name}` : intent === 'insult' ? `Uma conversa que feriu ${npc.name}` : `Uma confidência de ${npc.name}`, descriptionKey: response, metadata: { npcId, intent, affinityDelta } }] : state.timeline,
  }
  return { success: true, state: nextState, response, intent, affinityDelta }
}
