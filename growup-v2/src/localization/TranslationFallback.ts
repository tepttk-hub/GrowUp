const KNOWN_FALLBACKS: Record<string, Record<string, string>> = {
  en: {
    'timeline.citizenship.title': 'New citizenship acquired',
    'timeline.citizenship.description': 'A new citizenship became part of your story.',
    'timeline.migration.title': 'Move to another country',
    'timeline.migration.description': 'Your residence and migration history were updated.',
    'friend.action.study_together': 'Studied together', 'friend.action.study': 'Studied together',
    'friend.action.talk': 'Talked together', 'friend.action.play': 'Spent leisure time together',
    'friend.action.invite_club': 'Invitation to join a group', 'friend.action.help': 'An act of help',
    'friend.action.apologize': 'An apology', 'friend.action.defend': 'Defended someone important',
    'friend.action.ignore': 'Kept their distance', 'friend.action.end_friendship': 'The friendship ended',
  },
  es: {
    'timeline.citizenship.title': 'Nueva ciudadanía adquirida',
    'timeline.citizenship.description': 'Una nueva ciudadanía pasó a formar parte de tu historia.',
    'timeline.migration.title': 'Mudanza a otro país',
    'timeline.migration.description': 'Tu residencia y tu historial migratorio fueron actualizados.',
    'friend.action.study_together': 'Estudiaron juntos', 'friend.action.study': 'Estudiaron juntos',
    'friend.action.talk': 'Conversaron', 'friend.action.play': 'Pasaron tiempo libre juntos',
    'friend.action.invite_club': 'Invitación a unirse a un grupo', 'friend.action.help': 'Un gesto de ayuda',
    'friend.action.apologize': 'Una disculpa', 'friend.action.defend': 'Defendió a alguien importante',
    'friend.action.ignore': 'Mantuvo distancia', 'friend.action.end_friendship': 'La amistad terminó',
  },
  pt: {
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
  },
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
export function translateOrFallback(value: string, translate: (key: string) => string, language = 'pt'): string {
  const translated = translate(value)
  if (translated && translated !== value) return translated
  const languageCode = language.split('-')[0] ?? 'en'
  const dictionary = KNOWN_FALLBACKS[languageCode] ?? KNOWN_FALLBACKS.en
  if (dictionary[value]) return dictionary[value]
  return /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(value) ? humanizeKey(value) : value
}
