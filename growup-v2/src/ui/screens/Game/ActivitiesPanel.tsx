import { useState } from 'react'
import type { GameState } from '../../../domain/GameState'
import type { RoutinePresetId } from '../../../application/services/WellbeingService'
import { getLifePressure } from '../../../application/services/WellbeingService'
import { isActivityOnCooldown } from '../../../application/services/ActivityService'
import { ACTIVITIES_SEED } from '../../../data/activities/activities-seed'
import styles from './ActivitiesPanel.module.css'

interface Props {
  state: GameState
  translate: (key: string) => string
  onActivity: (activityId: string) => void
  onRoutinePreset: (preset: RoutinePresetId) => void
  disabled: boolean
}

const NEEDS = [
  ['physical', '❤️', 'Corpo'],
  ['mental', '🧠', 'Mente'],
  ['belonging', '👥', 'Pertencimento'],
  ['security', '🛡️', 'Segurança'],
  ['purpose', '🧭', 'Propósito'],
] as const

const PRESETS: Array<{ id: RoutinePresetId; icon: string; title: string; text: string }> = [
  { id: 'balanced', icon: '⚖️', title: 'Equilibrada', text: 'Distribui esforço entre todas as áreas.' },
  { id: 'ambitious', icon: '🚀', title: 'Ambiciosa', text: 'Prioriza carreira, estudo e projetos.' },
  { id: 'connected', icon: '🤝', title: 'Conectada', text: 'Investe em família, amor e amizades.' },
  { id: 'recovery', icon: '🌿', title: 'Recuperação', text: 'Reduz pressão e recupera corpo e mente.' },
]

const label = (translate: Props['translate'], key: string) => {
  const translated = translate(key)
  return translated === key ? key.replace(/^activity\./, '').replace(/\.(title|desc)$/, '').replaceAll('_', ' ') : translated
}

const needDescription = (key: typeof NEEDS[number][0], value: number) => {
  const descriptions = {
    physical: value >= 70 ? 'Saudável' : value >= 40 ? 'Precisando se cuidar' : 'Corpo esgotado',
    mental: value >= 70 ? 'Mente tranquila' : value >= 40 ? 'Mente ocupada' : 'Sob muita pressão',
    belonging: value >= 70 ? 'Muito conectado' : value >= 40 ? 'Com algum apoio' : 'Sentindo-se sozinho',
    security: value >= 70 ? 'Sentindo-se seguro' : value >= 40 ? 'Buscando estabilidade' : 'Sentindo-se inseguro',
    purpose: value >= 70 ? 'Com um caminho claro' : value >= 40 ? 'Descobrindo seu caminho' : 'Ainda procurando seu caminho',
  }
  return descriptions[key]
}

export function ActivitiesPanel({ state, translate, onActivity, onRoutinePreset, disabled }: Props) {
  const [view, setView] = useState<'recommended' | 'available' | 'locked' | 'all'>('recommended')
  const pressure = getLifePressure(state)
  const age = state.simulation.exactAge.years
  const activities = ACTIVITIES_SEED.filter(activity =>
    (!activity.eraIds.length || !state.eraId || activity.eraIds.includes(state.eraId)) &&
    (!activity.modeIds.length || activity.modeIds.includes(state.modeId)))
  const rows = activities.map(activity => {
    const cooldown = isActivityOnCooldown(activity, state)
    const lacksMoney = activity.moneyCost > 0 && state.finances.balance < activity.moneyCost
    const locked = age < activity.minAge || age > activity.maxAge || lacksMoney || state.character.attributes.energy < activity.energyCost || cooldown
    const reason = age < activity.minAge ? `Libera aos ${activity.minAge} anos` : age > activity.maxAge ? 'Não combina mais com esta fase da vida' : cooldown ? 'Em recuperação' : state.character.attributes.energy < activity.energyCost ? 'Energia insuficiente' : lacksMoney ? 'Recursos insuficientes' : ''
    return { activity, cooldown, locked, reason }
  })
  const visibleRows = (view === 'recommended'
    ? rows.filter(row => !row.locked).slice(0, 6)
    : view === 'available'
      ? rows.filter(row => !row.locked)
      : view === 'locked'
        ? rows.filter(row => row.locked)
        : rows)

  return <div className={styles.panel}>
    <header className={styles.hero}>
      <div><span>SEU TEMPO</span><h2>O que você quer fazer hoje?</h2><p>Escolha algo que combine com este momento da sua vida.</p></div>
      <div className={`${styles.pulse} ${styles[pressure]}`}><small>COMO VOCÊ ESTÁ</small><strong>{pressure === 'stable' ? 'Bem' : pressure === 'strained' ? 'Sob pressão' : 'Precisando de cuidado'}</strong></div>
    </header>

    <section className={styles.activitySection}>
      <div className={styles.sectionTitle}><div><span>ATIVIDADES</span><h3>Escolha e faça</h3></div></div>
      <nav className={styles.filters} aria-label="Filtros de atividades">
        <button className={view === 'recommended' ? styles.activeFilter : ''} onClick={() => setView('recommended')}>Para você</button>
        <button className={view === 'available' ? styles.activeFilter : ''} onClick={() => setView('available')}>Disponíveis</button>
        <button className={view === 'locked' ? styles.activeFilter : ''} onClick={() => setView('locked')}>Para depois</button>
        <button className={view === 'all' ? styles.activeFilter : ''} onClick={() => setView('all')}>Todas</button>
      </nav>
      {visibleRows.length === 0 ? <div className={styles.emptyState}><span>🌙</span><strong>Nenhuma atividade disponível agora</strong><small>Descanse, avance o tempo ou desenvolva os requisitos indicados.</small></div> : <div className={styles.activities}>{visibleRows.map(({ activity, locked, reason }) => {
        return <article key={activity.id}>
          <div className={styles.activityCopy}><h4>{label(translate, activity.titleKey)}</h4><p>{label(translate, activity.descriptionKey)}</p><small>{activity.moneyCost > 0 ? `Custa ${activity.moneyCost} · ` : ''}{activity.timeCostDays === 1 ? 'Ocupa parte do dia' : `Leva ${activity.timeCostDays} dias`}</small></div>
          <button className="btn btn-primary" disabled={disabled || locked} title={reason} onClick={() => onActivity(activity.id)}>{locked ? reason || 'Indisponível' : 'Fazer'}</button>
        </article>
      })}</div>}
    </section>

    <details className={styles.secondaryPanel}>
      <summary><span>Seu bem-estar</span><strong>{pressure === 'stable' ? 'Você está em um bom momento' : pressure === 'strained' ? 'Algumas áreas pedem atenção' : 'É hora de cuidar de você'}</strong></summary>
      <div className={styles.needs}>
        {NEEDS.map(([key, icon, title]) => <article key={key}><span>{icon}</span><div><small>{title}</small><strong>{needDescription(key, state.wellbeing[key])}</strong></div></article>)}
      </div>
    </details>

    <details className={styles.secondaryPanel}>
      <summary><span>Plano de rotina</span><strong>Ajuste o que seus dias priorizam</strong></summary>
      <div className={styles.presets}>{PRESETS.map(preset => <button key={preset.id} disabled={disabled} onClick={() => onRoutinePreset(preset.id)}><span>{preset.icon}</span><b>{preset.title}</b><small>{preset.text}</small></button>)}</div>
    </details>
  </div>
}
