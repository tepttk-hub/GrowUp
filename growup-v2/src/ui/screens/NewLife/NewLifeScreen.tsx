import { useState } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { SAMPLE_EVENTS } from '../../../data/events/sample-events'
import { ERA_DEFINITIONS } from '../../../domain/eras/EraDefinition'
import { useTranslation } from 'react-i18next'
import styles from './NewLifeScreen.module.css'

const COUNTRY_FLAGS: Record<string, string> = {
  brazil: '🇧🇷', usa: '🇺🇸', uk: '🇬🇧', france: '🇫🇷', germany: '🇩🇪',
  japan: '🇯🇵', china: '🇨🇳', russia: '🇷🇺', spain: '🇪🇸', portugal: '🇵🇹',
  italy: '🇮🇹', canada: '🇨🇦', australia: '🇦🇺', ussr: '☭', egypt: '🇪🇬',
  rome: '🏛️', greece: '🇬🇷', persia: '⚔️', generic: '🌍',
}

const SKIN_TONES = ['🏻', '🏼', '🏽', '🏾', '🏿']

type LifeMode = 'custom' | 'random' | 'famous' | 'ww2'

const FAMOUS_CHARACTERS = [
  { id: 'napoleon', name: 'Napoleon Bonaparte', country: 'france', era: 'modern_age', year: 1769, bio: 'famous.napoleon.bio' },
  { id: 'cleopatra', name: 'Cleopatra VII', country: 'egypt', era: 'ancient_age', year: -69, bio: 'famous.cleopatra.bio' },
  { id: 'vinci', name: 'Leonardo da Vinci', country: 'italy', era: 'exploration_age', year: 1452, bio: 'famous.vinci.bio' },
  { id: 'einstein', name: 'Albert Einstein', country: 'germany', era: 'contemporary_age', year: 1879, bio: 'famous.einstein.bio' },
  { id: 'zheng_he', name: 'Zheng He', country: 'china', era: 'exploration_age', year: 1371, bio: 'famous.zhenghe.bio' },
]

const WW2_COUNTRIES = [
  'japan', 'germany', 'italy', 'brazil', 'uk', 'usa', 'china', 'ussr', 'france'
]

interface NewLifeScreenProps {
  onNavigate: (screen: string) => void
}

export function NewLifeScreen({ onNavigate }: NewLifeScreenProps) {
  const { t } = useTranslation()
  const { newLife, loadEvents } = useGameStore()
  const [mode, setMode] = useState<LifeMode>('custom')

  // Custom Life form
  const [name, setName] = useState('')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [skinTone, setSkinTone] = useState(0)
  const [selectedEra, setSelectedEra] = useState('contemporary_age')
  const [selectedCountry, setSelectedCountry] = useState('brazil')
  const [birthYear, setBirthYear] = useState(1990)
  const [socialClass, setSocialClass] = useState<'poor' | 'middle' | 'wealthy' | 'nobility'>('middle')
  const [familyType, setFamilyType] = useState<'small' | 'large'>('small')

  // WW2
  const [ww2Country, setWw2Country] = useState('brazil')

  // Famous
  const [famousId, setFamousId] = useState('napoleon')

  const startLife = () => {
    loadEvents(SAMPLE_EVENTS)
    if (mode === 'custom') {
      const era = ERA_DEFINITIONS.find(e => e.id === selectedEra)
      const year = birthYear > 0
        ? Math.max(era?.startYear ?? -100000, Math.min(era?.endYear ?? 2100, birthYear))
        : birthYear
      newLife({ modeId: 'normal', eraId: selectedEra, characterName: name || undefined,
        gender, countryId: selectedCountry, socialClass, familyType, birthYear: year })
    } else if (mode === 'random') {
      const randomEra = ERA_DEFINITIONS[Math.floor(Math.random() * ERA_DEFINITIONS.length)]!
      newLife({ modeId: 'random', eraId: randomEra.id })
    } else if (mode === 'famous') {
      const char = FAMOUS_CHARACTERS.find(c => c.id === famousId)!
      newLife({ modeId: 'famous', eraId: char.era, countryId: char.country,
        characterName: char.name.split(' ')[0], birthYear: char.year })
    } else if (mode === 'ww2') {
      newLife({ modeId: 'ww2', countryId: ww2Country })
    }
    onNavigate('game')
  }

  const availableCountries = ERA_DEFINITIONS.find(e => e.id === selectedEra)?.availableCountryIds ?? ['brazil']

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('menu')}>← {t('nav.back')}</button>
        <h1 className={styles.title}>{t('newlife.title')}</h1>
      </div>

      {/* Mode Tabs */}
      <div className={`tabs ${styles.modeTabs}`}>
        {(['custom','random','famous','ww2'] as LifeMode[]).map(m => (
          <button
            key={m}
            id={`tab-${m}`}
            className={`tab ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}
          >
            {{ custom:'⚙️ Custom', random:'🎲 Random', famous:'⭐ Famous', ww2:'💣 WW2' }[m]}
          </button>
        ))}
      </div>

      <div className={styles.content}>
        {/* CUSTOM LIFE */}
        {mode === 'custom' && (
          <div className={styles.form}>
            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.name')}</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)}
                  placeholder={t('newlife.name.placeholder')} maxLength={30} />
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.gender')}</label>
                <div className={styles.genderBtns}>
                  <button id="btn-male" className={`btn btn-sm ${gender==='male'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setGender('male')}>♂ {t('newlife.gender.male')}</button>
                  <button id="btn-female" className={`btn btn-sm ${gender==='female'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setGender('female')}>♀ {t('newlife.gender.female')}</button>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('newlife.skin_tone')}</label>
              <div className={styles.skinTones}>
                {SKIN_TONES.map((tone, i) => (
                  <button key={i} className={`${styles.skinBtn} ${skinTone===i?styles.skinActive:''}`}
                    onClick={() => setSkinTone(i)}>{`🧑${tone}`}</button>
                ))}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.era')}</label>
                <select className="select" value={selectedEra} onChange={e => setSelectedEra(e.target.value)}>
                  {ERA_DEFINITIONS.map(era => (
                    <option key={era.id} value={era.id}>{t(era.localizationKey)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.birth_year')}</label>
                <input className="input" type="number" value={birthYear}
                  onChange={e => setBirthYear(parseInt(e.target.value) || 1990)}
                  style={{ width: 100 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('newlife.country')}</label>
              <div className={styles.countryGrid}>
                {availableCountries.map(cid => (
                  <button key={cid} id={`country-${cid}`}
                    className={`${styles.countryBtn} ${selectedCountry===cid?styles.countryActive:''}`}
                    onClick={() => setSelectedCountry(cid)}>
                    <span>{COUNTRY_FLAGS[cid] ?? '🌍'}</span>
                    <span>{t(`country.${cid}`)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.social_class')}</label>
                <select className="select" value={socialClass}
                  onChange={e => setSocialClass(e.target.value as typeof socialClass)}>
                  <option value="poor">{t('class.poor')}</option>
                  <option value="middle">{t('class.middle')}</option>
                  <option value="wealthy">{t('class.wealthy')}</option>
                  <option value="nobility">{t('class.nobility')}</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.family')}</label>
                <div className={styles.genderBtns}>
                  <button className={`btn btn-sm ${familyType==='small'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setFamilyType('small')}>👨👩👦 {t('family.small')}</button>
                  <button className={`btn btn-sm ${familyType==='large'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setFamilyType('large')}>👨👩👧👦 {t('family.large')}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RANDOM LIFE */}
        {mode === 'random' && (
          <div className={styles.randomCard}>
            <div className={styles.randomIcon}>🎲</div>
            <h2>{t('newlife.random.title')}</h2>
            <p>{t('newlife.random.desc')}</p>
          </div>
        )}

        {/* FAMOUS LIFE */}
        {mode === 'famous' && (
          <div className={styles.famousGrid}>
            {FAMOUS_CHARACTERS.map(char => (
              <button key={char.id}
                id={`famous-${char.id}`}
                className={`${styles.famousCard} ${famousId===char.id?styles.famousActive:''}`}
                onClick={() => setFamousId(char.id)}>
                <div className={styles.famousPortrait}>
                  {COUNTRY_FLAGS[char.country] ?? '🌍'}
                </div>
                <div className={styles.famousInfo}>
                  <div className={styles.famousName}>{char.name}</div>
                  <div className={styles.famousMeta}>
                    <span className="badge badge-gold">{t(`era.${char.era.replace('_age','')}_age`)}</span>
                    <span className="badge badge-blue">{char.year > 0 ? char.year : `${Math.abs(char.year)} BCE`}</span>
                  </div>
                  <p className={styles.famousBio}>{t(char.bio)}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* WW2 */}
        {mode === 'ww2' && (
          <div className={styles.ww2Panel}>
            <div className={styles.ww2Header}>
              <h2>1939 — 1945</h2>
              <p>{t('newlife.ww2.desc')}</p>
            </div>
            <div className={styles.countryGrid}>
              {WW2_COUNTRIES.map(cid => (
                <button key={cid} id={`ww2-country-${cid}`}
                  className={`${styles.countryBtn} ${ww2Country===cid?styles.countryActive:''}`}
                  onClick={() => setWw2Country(cid)}>
                  <span style={{ fontSize: 28 }}>{COUNTRY_FLAGS[cid] ?? '🌍'}</span>
                  <span>{t(`country.${cid}`)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button id="btn-start-life" className="btn btn-primary btn-lg" onClick={startLife}>
          🌱 {t('newlife.start')}
        </button>
      </div>
    </div>
  )
}
