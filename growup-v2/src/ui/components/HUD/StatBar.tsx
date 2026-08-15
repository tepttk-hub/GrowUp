import styles from './StatBar.module.css'

interface StatBarProps {
  label: string
  value: number
  color?: 'health' | 'happiness' | 'intelligence' | 'looks' | 'fame' | 'gold'
  icon?: string
}

export function StatBar({ label, value, color = 'health', icon }: StatBarProps) {
  const roundedValue = Math.round(value)
  return (
    <div className={styles.row}>
      <span className={styles.icon}>{icon ?? '●'}</span>
      <span className={styles.label}>{label}</span>
      <div className={styles.bar}>
        <div
          className={`${styles.fill} progress-fill-${color}`}
          style={{ width: `${Math.max(0, Math.min(100, roundedValue))}%` }}
        />
      </div>
      <span className={styles.value}>{roundedValue}</span>
    </div>
  )
}
