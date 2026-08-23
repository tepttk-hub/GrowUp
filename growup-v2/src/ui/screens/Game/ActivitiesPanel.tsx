import { useState } from 'react'
import type { GameState } from '../../../domain/GameState'
import type { RoutinePresetId } from '../../../application/services/WellbeingService'
import { getLifePressure, getWellbeingAverage } from '../../../application/services/WellbeingService'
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

export function ActivitiesPanel({ state, translate, onActivity, onRoutinePreset, disabled }: Props) {
  const [view, setView] = useState<'recommended' | 'available' | 'locked' | 'all'>('recommended')
  const pressure = getLifePressure(state)
  const average = getWellbeingAverage(state.wellbeing)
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
      <div><span>CENTRO DE VIDA</span><h2>Equilíbrio, rotina e desenvolvimento</h2><p>Suas prioridades alteram saúde, estresse, relações, segurança e desempenho ao longo dos anos.</p></div>
      <div className={`${styles.pulse} ${styles[pressure]}`}><small>ÍNDICE DE VIDA</small><strong>{average.toFixed(0)}</strong><span>{pressure === 'stable' ? 'Estável' : pressure === 'strained' ? 'Sob pressão' : 'Crítico'}</span></div>
    </header>

    <section className={styles.needs}>
      {NEEDS.map(([key, icon, title]) => {
        const value = state.wellbeing[key]
        return <article key={key}><div><span>{icon} {title}</span><strong>{value.toFixed(0)}%</strong></div><i><b style={{ width: `${value}%` }} /></i></article>
      })}
    </section>

    <section>
      <div className={styles.sectionTitle}><div><span>PLANO DE ROTINA</span><h3>Escolha o que esta fase da vida prioriza</h3></div><small>O plano produz consequências sempre que o tempo avança.</small></div>
      <div className={styles.presets}>{PRESETS.map(preset => <button key={preset.id} disabled={disabled} onClick={() => onRoutinePreset(preset.id)}><span>{preset.icon}</span><b>{preset.title}</b><small>{preset.text}</small></button>)}</div>
    </section>

    <section>
      <div className={styles.sectionTitle}><div><span>AÇÕES DISPONÍVEIS</span><h3>Desenvolva habilidades com custo real</h3></div><small>Energia atual: {state.character.attributes.energy.toFixed(0)}</small></div>
      <nav className={styles.filters} aria-label="Filtros de atividades">
        <button className={view === 'recommended' ? styles.activeFilter : ''} onClick={() => setView('recommended')}>Para você</button>
        <button className={view === 'available' ? styles.activeFilter : ''} onClick={() => setView('available')}>Disponíveis ({rows.filter(row => !row.locked).length})</button>
        <button className={view === 'locked' ? styles.activeFilter : ''} onClick={() => setView('locked')}>Próximas ({rows.filter(row => row.locked).length})</button>
        <button className={view === 'all' ? styles.activeFilter : ''} onClick={() => setView('all')}>Todas</button>
      </nav>
      {visibleRows.length === 0 ? <div className={styles.emptyState}><span>🌙</span><strong>Nenhuma atividade disponível agora</strong><small>Descanse, avance o tempo ou desenvolva os requisitos indicados.</small></div> : <div className={styles.activities}>{visibleRows.map(({ activity, locked, reason }) => {
        return <article key={activity.id}>
          <div className={styles.activityTop}><span>⚡ {activity.energyCost}</span><span>💰 {activity.moneyCost}</span><span>⏱ {activity.timeCostDays}d</span></div>
          <h4>{label(translate, activity.titleKey)}</h4><p>{label(translate, activity.descriptionKey)}</p>
          <div className={styles.privateEffects}>Os resultados aparecem naturalmente no desenvolvimento da personagem.</div>
          <button className="btn btn-primary" disabled={disabled || locked} title={reason} onClick={() => onActivity(activity.id)}>{locked ? reason || 'Bloqueada' : 'Realizar atividade'}</button>
        </article>
      })}</div>}
    </section>
  </div>
}
