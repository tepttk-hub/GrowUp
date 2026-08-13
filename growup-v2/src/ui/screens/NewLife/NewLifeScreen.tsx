import { useState, useMemo } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { SAMPLE_EVENTS } from '../../../data/events/sample-events'
import { CONTEMPORARY_EVENTS } from '../../../data/events/EventDatabase'
import { EMERGENT_LIFE_EVENTS } from '../../../data/events/emergent-life-events'
import { ERA_DEFINITIONS } from '../../../domain/eras/EraDefinition'
import { useTranslation } from 'react-i18next'
import { CountryFlag } from '../../components/Flag/CountryFlag'
import { MODE_DEFINITIONS } from '../../../domain/modes/ModeDefinition'
import type { NewLifeDraftState } from '../../../domain/modes/ModeDefinition'
import styles from './NewLifeScreen.module.css'

const SKIN_TONES = ['🏻', '🏼', '🏽', '🏾', '🏿']

const FAMOUS_CHARACTERS = [
  { id: 'napoleon', name: 'Napoleon Bonaparte', country: 'france', era: 'modern_age', year: 1769, bio: 'famous.napoleon.bio' },
  { id: 'cleopatra', name: 'Cleopatra VII', country: 'egypt', era: 'ancient_age', year: -69, bio: 'famous.cleopatra.bio' },
  { id: 'vinci', name: 'Leonardo da Vinci', country: 'italy', era: 'exploration_age', year: 1452, bio: 'famous.vinci.bio' },
  { id: 'einstein', name: 'Albert Einstein', country: 'germany', era: 'contemporary_age', year: 1879, bio: 'famous.einstein.bio' },
  { id: 'zheng_he', name: 'Zheng He', country: 'china', era: 'exploration_age', year: 1371, bio: 'famous.zhenghe.bio' },
]

const WW2_COUNTRIES = MODE_DEFINITIONS.ww2.availableCountryIds ?? []

interface NewLifeScreenProps {
  onNavigate: (screen: string) => void
}

export function NewLifeScreen({ onNavigate }: NewLifeScreenProps) {
  const { t } = useTranslation()
  const { newLife, loadEvents } = useGameStore()
  
  const [draft, setDraft] = useState<NewLifeDraftState>({
    selectedModeId: 'normal',
    custom: {
      name: '',
      gender: 'male',
      skinTone: 0,
      eraId: 'contemporary_age',
      countryId: 'brazil',
      birthYear: 1990,
      socialClass: 'middle',
      familyType: 'small'
    },
    famous: { selectedFamousId: 'napoleon' },
    worldWarTwo: { countryId: 'brazil' }
  })

  const [famousSearch, setFamousSearch] = useState('')

  const handleEraChange = (newEraId: string) => {
    const era = ERA_DEFINITIONS.find(e => e.id === newEraId)
    if (era) {
      const min = era.birthYearRange.minimumBirthYear
      const max = era.birthYearRange.maximumBirthYear
      let newYear = draft.custom.birthYear
      if (newYear < min || newYear > max) {
        newYear = min + Math.floor((max - min) / 2)
      }
      setDraft(prev => ({
        ...prev,
        custom: {
          ...prev.custom,
          eraId: newEraId,
          birthYear: newYear,
          countryId: era.availableCountryIds.includes(prev.custom.countryId)
            ? prev.custom.countryId
            : era.availableCountryIds[0]!,
        }
      }))
    }
  }

  const handleYearChange = (yearStr: string) => {
    let year = parseInt(yearStr) || 1990
    const era = ERA_DEFINITIONS.find(e => e.id === draft.custom.eraId)
    if (era) {
      const min = era.birthYearRange.minimumBirthYear
      const max = era.birthYearRange.maximumBirthYear
      year = Math.max(min, Math.min(max, year))
    }
    setDraft(prev => ({ ...prev, custom: { ...prev.custom, birthYear: year } }))
  }

  const startLife = () => {
    loadEvents([...SAMPLE_EVENTS, ...CONTEMPORARY_EVENTS, ...EMERGENT_LIFE_EVENTS])
    const mode = draft.selectedModeId
    
    if (mode === 'normal') {
      newLife({ 
        modeId: 'normal', 
        eraId: draft.custom.eraId, 
        characterName: draft.custom.name || undefined,
        gender: draft.custom.gender, 
        countryId: draft.custom.countryId, 
        socialClass: draft.custom.socialClass, 
        familyType: draft.custom.familyType, 
        birthYear: draft.custom.birthYear 
      })
    } else if (mode === 'random') {
      const randomEra = ERA_DEFINITIONS[Math.floor(Math.random() * ERA_DEFINITIONS.length)]!
      newLife({ modeId: 'random', eraId: randomEra.id })
    } else if (mode === 'famous') {
      const char = FAMOUS_CHARACTERS.find(c => c.id === draft.famous.selectedFamousId)!
      const [firstName, ...surnameParts] = char.name.split(' ')
      newLife({ 
        modeId: 'famous', 
        eraId: char.era, 
        countryId: char.country,
        characterName: firstName,
        characterSurname: surnameParts.join(' '),
        birthYear: char.year 
      })
    } else if (mode === 'ww2') {
      newLife({ modeId: 'ww2', countryId: draft.worldWarTwo.countryId })
    }
    onNavigate('game')
  }

  const availableCountries = ERA_DEFINITIONS.find(e => e.id === draft.custom.eraId)?.availableCountryIds ?? ['brazil']

  const filteredFamous = useMemo(() => {
    return FAMOUS_CHARACTERS.filter(c => c.name.toLowerCase().includes(famousSearch.toLowerCase()))
  }, [famousSearch])

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('menu')}>← {t('nav.back')}</button>
        <h1 className={styles.title}>{t('newlife.title')}</h1>
      </div>

      <div className={styles.modeCards}>
        {(['normal', 'random', 'famous', 'ww2'] as const).map(m => (
          <button
            key={m}
            className={`${styles.modeCard} ${draft.selectedModeId === m ? styles.activeCard : ''}`}
            onClick={() => setDraft(prev => ({ ...prev, selectedModeId: m }))}
          >
            <div className={styles.modeIcon}>{{ normal:'⚙️', random:'🎲', famous:'⭐', ww2:'💣' }[m]}</div>
            <h3>{t(`mode.${m}`)}</h3>
            <p>{t(`newlife.${m}.desc`)}</p>
          </button>
        ))}
      </div>

      <div className={styles.content}>
        {draft.selectedModeId === 'normal' && (
          <div className={styles.form}>
            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.name')}</label>
                <input className="input" value={draft.custom.name} 
                  onChange={e => setDraft(prev => ({...prev, custom: {...prev.custom, name: e.target.value}}))}
                  placeholder={t('newlife.name.placeholder')} maxLength={30} />
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.gender')}</label>
                <div className={styles.genderBtns}>
                  <button className={`btn btn-sm ${draft.custom.gender==='male'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, gender: 'male'}}))}>♂ {t('newlife.gender.male')}</button>
                  <button className={`btn btn-sm ${draft.custom.gender==='female'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, gender: 'female'}}))}>♀ {t('newlife.gender.female')}</button>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('newlife.skin_tone')}</label>
              <div className={styles.skinTones}>
                {SKIN_TONES.map((tone, i) => (
                  <button key={i} className={`${styles.skinBtn} ${draft.custom.skinTone===i?styles.skinActive:''}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, skinTone: i}}))}>{`🧑${tone}`}</button>
                ))}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.era')}</label>
                <select className="select" value={draft.custom.eraId} onChange={e => handleEraChange(e.target.value)}>
                  {ERA_DEFINITIONS.map(era => (
                    <option key={era.id} value={era.id}>{t(era.localizationKey)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.birth_year')}</label>
                <input className="input" type="number" value={draft.custom.birthYear}
                  min={ERA_DEFINITIONS.find(e => e.id === draft.custom.eraId)?.birthYearRange.minimumBirthYear}
                  max={ERA_DEFINITIONS.find(e => e.id === draft.custom.eraId)?.birthYearRange.maximumBirthYear}
                  onChange={e => handleYearChange(e.target.value)}
                  style={{ width: 100 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('newlife.country')}</label>
              <div className={styles.countryGrid}>
                {availableCountries.map(cid => (
                  <button key={cid} id={`country-${cid}`}
                    className={`${styles.countryBtn} ${draft.custom.countryId===cid?styles.countryActive:''}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, countryId: cid}}))}>
                    <CountryFlag countryId={cid} className={styles.flagIcon} />
                    <span>{t(`country.${cid}`)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">{t('newlife.social_class')}</label>
                <select className="select" value={draft.custom.socialClass}
                  onChange={e => setDraft(prev => ({...prev, custom: {...prev.custom, socialClass: e.target.value as any}}))}>
                  <option value="poor">{t('class.poor')}</option>
                  <option value="middle">{t('class.middle')}</option>
                  <option value="wealthy">{t('class.wealthy')}</option>
                  <option value="nobility">{t('class.nobility')}</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{t('newlife.family')}</label>
                <div className={styles.genderBtns}>
                  <button className={`btn btn-sm ${draft.custom.familyType==='small'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, familyType: 'small'}}))}>👨👩👦 {t('family.small')}</button>
                  <button className={`btn btn-sm ${draft.custom.familyType==='large'?'btn-primary':'btn-secondary'}`}
                    onClick={() => setDraft(prev => ({...prev, custom: {...prev.custom, familyType: 'large'}}))}>👨👩👧👦 {t('family.large')}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {draft.selectedModeId === 'random' && (
          <div className={styles.randomCard}>
            <div className={styles.randomIcon}>🎲</div>
            <h2>{t('newlife.random.title')}</h2>
            <p>{t('newlife.random.desc')}</p>
          </div>
        )}

        {draft.selectedModeId === 'famous' && (
          <div className={styles.famousContainer}>
            <input className="input" placeholder={t('famous.search')} value={famousSearch} onChange={e => setFamousSearch(e.target.value)} />
            <div className={styles.famousGrid}>
              {filteredFamous.map(char => (
                <button key={char.id}
                  id={`famous-${char.id}`}
                  className={`${styles.famousCard} ${draft.famous.selectedFamousId===char.id?styles.famousActive:''}`}
                  onClick={() => setDraft(prev => ({...prev, famous: { selectedFamousId: char.id }}))}>
                  <div className={styles.famousPortrait}>
                    <CountryFlag countryId={char.country} />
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
          </div>
        )}

        {draft.selectedModeId === 'ww2' && (
          <div className={styles.ww2Panel}>
            <div className={styles.ww2Header}>
              <h2>1939 — 1945</h2>
              <p>{t('newlife.ww2.desc')}</p>
            </div>
            <div className={styles.countryGrid}>
              {WW2_COUNTRIES.map(cid => (
                <button key={cid} id={`ww2-country-${cid}`}
                  className={`${styles.countryBtn} ${draft.worldWarTwo.countryId===cid?styles.countryActive:''}`}
                  onClick={() => setDraft(prev => ({...prev, worldWarTwo: { countryId: cid }}))}>
                  <CountryFlag countryId={cid} className={styles.flagIcon} />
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
