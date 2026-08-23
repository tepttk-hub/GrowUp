const KNOWN_FALLBACKS: Record<string, string> = {
  'timeline.citizenship.title': 'Nova cidadania adquirida',
  'timeline.citizenship.description': 'Uma nova cidadania passou a fazer parte da sua história.',
  'timeline.migration.title': 'Mudança para outro país',
  'timeline.migration.description': 'Sua residência e sua trajetória migratória foram atualizadas.',
  'friend.action.study_together': 'Estudaram juntos',
  'friend.action.study': 'Estudaram juntos',
  'friend.action.talk': 'Conversaram',
  'friend.action.play': 'Passaram um tempo de lazer juntos',
  'friend.action.invite_club': 'Convite para participar de um grupo',
  'friend.action.help': 'Um gesto de ajuda',
  'friend.action.apologize': 'Um pedido de desculpas',
  'friend.action.defend': 'Defendeu uma pessoa importante',
  'friend.action.ignore': 'Manteve distância',
  'friend.action.end_friendship': 'A amizade chegou ao fim',
}

const WORDS: Record<string, string> = {
  action: 'ação', citizenship: 'cidadania', completed: 'concluído', description: 'descrição',
  friend: 'amizade', migration: 'mudança', new: 'novo', received: 'recebido', study: 'estudo',
  together: 'juntos', timeline: 'história', title: 'registro',
}

function humanizeKey(value: string): string {
  const relevant = value.split('.').slice(-2)
  const words = relevant.flatMap(part => part.split('_')).map(word => WORDS[word] ?? word)
  const sentence = words.join(' ').replace(/\s+/g, ' ').trim()
  return sentence ? sentence.charAt(0).toUpperCase() + sentence.slice(1) : 'Acontecimento registrado'
}

/** Never lets an internal localization identifier leak into player-facing UI. */
export function translateOrFallback(value: string, translate: (key: string) => string): string {
  const translated = translate(value)
  if (translated && translated !== value) return translated
  if (KNOWN_FALLBACKS[value]) return KNOWN_FALLBACKS[value]
  return /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(value) ? humanizeKey(value) : value
}
