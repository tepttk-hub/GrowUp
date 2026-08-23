import type { GameState, PendingEvent } from '../../domain/GameState'
import type { EventDefinition } from '../../domain/events/EventDefinition'
import { JOBS_SEED } from '../../data/careers/jobs-seed'

const CHOICES: Record<string, string[]> = {
  carreira: ['Manter a calma e agir de acordo com o trabalho', 'Pedir apoio e registrar o que aconteceu', 'Conversar diretamente para buscar uma solução', 'Proteger seus limites e não assumir um risco desnecessário'],
  escola: ['Conversar com quem está envolvido antes de decidir', 'Pedir orientação a um professor', 'Propor uma solução justa para a turma', 'Não participar e preservar sua rotina de estudos'],
  universidade: ['Verificar as regras e reunir informações', 'Conversar com colegas e docentes', 'Apresentar uma alternativa bem fundamentada', 'Recusar sem prejudicar seus objetivos acadêmicos'],
  familia: ['Ouvir cada pessoa antes de responder', 'Falar com sinceridade sobre como isso afeta você', 'Propor um acordo prático para a família', 'Pedir tempo para pensar antes de decidir'],
  relacionamentos: ['Conversar sem esconder o que você sente', 'Ouvir o outro lado e procurar um acordo', 'Estabelecer um limite claro', 'Pedir um tempo para evitar uma decisão impulsiva'],
  social: ['Perguntar diretamente o que aconteceu', 'Apoiar a pessoa sem prometer o impossível', 'Chamar outras pessoas para ajudar', 'Manter distância sem alimentar o conflito'],
  dinheiro: ['Revisar valores e documentos antes de agir', 'Negociar um prazo ou condição melhor', 'Pedir orientação a alguém confiável', 'Recusar o risco e reorganizar o orçamento'],
  negocios: ['Revisar caixa, demanda e riscos com a equipe', 'Negociar condições antes de aceitar', 'Testar a ideia em pequena escala', 'Recuar e preservar a sobrevivência da empresa'],
  viagens: ['Procurar o atendimento oficial e guardar comprovantes', 'Mudar o plano para reduzir o prejuízo', 'Pedir ajuda a alguém do local', 'Interromper a viagem se a segurança estiver em risco'],
  tecnologia: ['Verificar a fonte e proteger suas contas', 'Desconectar o serviço até entender o problema', 'Pedir ajuda técnica sem compartilhar senhas', 'Ignorar a mensagem e registrar a tentativa'],
  esportes: ['Seguir o plano e respeitar sua condição física', 'Conversar com a comissão técnica', 'Tentar uma abordagem mais segura', 'Recusar para não agravar o risco'],
  fama: ['Responder com transparência e sem atacar ninguém', 'Conversar em particular com as pessoas envolvidas', 'Deixar a equipe cuidar da situação', 'Afastar-se até ter informações suficientes'],
  sociedade: ['Confirmar informações antes de participar', 'Ajudar de forma organizada e segura', 'Dialogar com a comunidade sobre alternativas', 'Não aderir enquanto os riscos não estiverem claros'],
}

const CONTEXT: Record<string, string> = {
  carreira: 'durante um turno de trabalho', escola: 'na rotina escolar', universidade: 'durante sua formação',
  familia: 'dentro da família', relacionamentos: 'na vida a dois', social: 'entre pessoas próximas',
  dinheiro: 'ao revisar suas finanças', negocios: 'na gestão da empresa', viagens: 'durante a viagem',
  tecnologia: 'ao usar tecnologia', esportes: 'em um compromisso esportivo', fama: 'diante da atenção pública',
  sociedade: 'na comunidade', cotidiano: 'em um dia comum', life_events: 'em uma mudança importante da vida',
}

function jobLabel(state: GameState): string {
  const job = JOBS_SEED.find(item => item.id === state.career.jobId)
  return job?.titleKey.startsWith('job.') ? 'sua profissão' : job?.titleKey?.toLocaleLowerCase() ?? 'seu trabalho'
}

/**
 * The large procedural catalog remains useful for coverage, but its generated
 * filler sentence must never reach the player. This adapter turns a database
 * combination into a concrete scene while preserving its tested rules/effects.
 */
export function presentEvent(event: EventDefinition, state: GameState): Pick<PendingEvent, 'titleKey' | 'descriptionKey' | 'choices'> {
  if (!event.id.startsWith('contemporary_') && !event.id.startsWith('historical_')) {
    return { titleKey: event.titleKey, descriptionKey: event.descriptionKey, choices: event.choices }
  }
  const category = event.category
  let title = event.titleKey.replace(/\s+(atendente|caixa|garçom|cozinheiro|motorista_app|motoboy|professor|doctor|nurse|programmer|designer|lawyer|police_officer|firefighter|salesperson|entrepreneur|musician|actor|influencer|journalist)$/i, '')
  title = title.replaceAll('_', ' ').replace(/\s+/g, ' ').trim()
  const context = category === 'carreira' ? `durante seu trabalho como ${jobLabel(state)}` : CONTEXT[category] ?? 'em sua rotina'
  const description = `${title} acontece ${context}. Há pessoas, responsabilidades e consequências reais envolvidas; sua resposta definirá como este momento será lembrado.`
  const choiceCopy = CHOICES[category] ?? ['Entender o que aconteceu antes de agir', 'Pedir ajuda a alguém confiável', 'Propor uma solução cuidadosa', 'Não assumir um risco que você não consegue controlar']
  return {
    titleKey: title,
    descriptionKey: description,
    choices: event.choices.map((choice, index) => ({ ...choice, textKey: choiceCopy[index] ?? choice.textKey })),
  }
}
