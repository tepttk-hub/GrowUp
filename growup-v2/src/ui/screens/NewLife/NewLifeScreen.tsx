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
const WW2_COUNTRIES = MODE_DEFINITIONS.ww2.availableCountryIds ?? []

const FAMOUS_CHARACTERS = [
  { id: 'napoleon', name: 'Napoleon Bonaparte', country: 'france', era: 'modern_age', year: 1769, bio: 'famous.napoleon.bio' },
  { id: 'cleopatra', name: 'Cleopatra VII', country: 'egypt', era: 'ancient_age', year: -69, bio: 'famous.cleopatra.bio' },
  { id: 'vinci', name: 'Leonardo da Vinci', country: 'italy', era: 'exploration_age', year: 1452, bio: 'famous.vinci.bio' },
  { id: 'einstein', name: 'Albert Einstein', country: 'germany', era: 'contemporary_age', year: 1879, bio: 'famous.einstein.bio' },
  { id: 'zheng_he', name: 'Zheng He', country: 'china', era: 'exploration_age', year: 1371, bio: 'famous.zhenghe.bio' },
]

function formatHistoricalYear(year: number): string {
  if (year < 0) {
    return `${Math.abs(year).toLocaleString()} a.C.`
  }
  return `${year} d.C.`
}

interface QuickYearChip {
  label: string
  year: number
}

function getEraQuickChips(eraId: string): QuickYearChip[] {
  switch (eraId) {
    case 'stone_age':
      return [
        { label: 'Cavernas', year: -10000 },
        { label: 'Paleolítico', year: -7000 },
        { label: 'Mesolítico', year: -5000 },
        { label: 'Neolítico', year: -3500 },
      ]
    case 'ancient_age':
      return [
        { label: 'Egito / Mesopotâmia', year: -3000 },
        { label: 'Grécia Clássica', year: -500 },
        { label: 'Roma Antiga', year: -100 },
        { label: 'Império Romano', year: 300 },
      ]
    case 'middle_ages':
      return [
        { label: 'Alta Idade Média', year: 600 },
        { label: 'Feudalismo', year: 1000 },
        { label: 'Era dos Cavaleiros', year: 1200 },
        { label: 'Baixa Idade Média', year: 1350 },
      ]
    case 'exploration_age':
      return [
        { label: 'Descobrimento', year: 1500 },
        { label: 'Navegações', year: 1550 },
        { label: 'Século XVII', year: 1650 },
        { label: 'Século XVIII', year: 1720 },
      ]
    case 'modern_age':
      return [
        { label: 'Revolução Industrial', year: 1750 },
        { label: 'Independência', year: 1822 },
        { label: 'Abolição', year: 1888 },
        { label: 'Fim da Era Moderna', year: 1899 },
      ]
    case 'contemporary_age':
    default:
      return [
        { label: 'Anos 50', year: 1950 },
        { label: 'Anos 80', year: 1980 },
        { label: 'Anos 90', year: 1990 },
        { label: 'Ano 2000', year: 2000 },
        { label: '2020', year: 2020 },
        { label: '2026 (Ano Atual)', year: 2026 },
      ]
  }
}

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
      birthYear: 2026,
      socialClass: 'middle',
      familyType: 'small'
    },
    famous: { selectedFamousId: 'napoleon' },
    worldWarTwo: { countryId: 'brazil' }
  })

  const [famousSearch, setFamousSearch] = useState('')

  const currentEraObj = useMemo(() => {
    return ERA_DEFINITIONS.find(e => e.id === draft.custom.eraId) ?? ERA_DEFINITIONS[0]!
  }, [draft.custom.eraId])

  const currentEraMin = currentEraObj.birthYearRange.minimumBirthYear
  const currentEraMax = currentEraObj.birthYearRange.maximumBirthYear

  const handleEraChange = (newEraId: string) => {
    const era = ERA_DEFINITIONS.find(e => e.id === newEraId)
    if (era) {
      const min = era.birthYearRange.minimumBirthYear
      const max = era.birthYearRange.maximumBirthYear
      let newYear = draft.custom.birthYear
      if (newYear < min || newYear > max) {
        newYear = max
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
    let year = parseInt(yearStr)
    if (isNaN(year)) return
    year = Math.max(currentEraMin, Math.min(currentEraMax, year))
    setDraft(prev => ({ ...prev, custom: { ...prev.custom, birthYear: year } }))
  }

  const stepYear = (delta: number) => {
    const nextYear = Math.max(currentEraMin, Math.min(currentEraMax, draft.custom.birthYear + delta))
    setDraft(prev => ({ ...prev, custom: { ...prev.custom, birthYear: nextYear } }))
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

  const availableCountries = currentEraObj.availableCountryIds ?? ['brazil']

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

            <div className="form-group">
              <label className="form-label">{t('newlife.era')}</label>
              <select className="select" value={draft.custom.eraId} onChange={e => handleEraChange(e.target.value)}>
                {ERA_DEFINITIONS.map(era => (
                  <option key={era.id} value={era.id}>{t(era.localizationKey)}</option>
                ))}
              </select>
            </div>

            {/* SELETOR INTERATIVO E MODERNO DE ANO HISTÓRICO (ATÉ 2026) */}
            <div className={styles.interactiveYearCard}>
              <div className={styles.yearCardHeader}>
                <div className={styles.yearHeroBox}>
                  <span className={styles.yearEyebrow}>🗓️ ESCOLHA O ANO DE NASCIMENTO ({formatHistoricalYear(currentEraMin)} A {formatHistoricalYear(currentEraMax)})</span>
                  <div className={styles.yearControlsRow}>
                    <button className={styles.yearDialBtn} onClick={() => stepYear(-1)} title="Voltar 1 ano">-</button>
                    <h2 className={styles.yearDisplay}>{formatHistoricalYear(draft.custom.birthYear)}</h2>
                    <button className={styles.yearDialBtn} onClick={() => stepYear(1)} title="Avançar 1 ano">+</button>
                  </div>
                </div>

                <div className={styles.yearInputGroup}>
                  <label>Digitar Ano Exato:</label>
                  <input
                    type="number"
                    className={styles.yearDirectInput}
                    value={draft.custom.birthYear}
                    min={currentEraMin}
                    max={currentEraMax}
                    onChange={e => handleYearChange(e.target.value)}
                  />
                </div>
              </div>

              {/* BOTÕES DE SALTO DE DÉCADAS E SÉCULOS */}
              <div className={styles.yearSteppersGroup}>
                <button className={styles.stepperBtn} onClick={() => stepYear(-50)}>-50 Anos</button>
                <button className={styles.stepperBtn} onClick={() => stepYear(-10)}>-10 Anos</button>
                <button className={styles.stepperBtn} onClick={() => stepYear(-5)}>-5 Anos</button>
                <button className={styles.stepperBtn} onClick={() => stepYear(5)}>+5 Anos</button>
                <button className={styles.stepperBtn} onClick={() => stepYear(10)}>+10 Anos</button>
                <button className={styles.stepperBtn} onClick={() => stepYear(50)}>+50 Anos</button>
              </div>

              {/* SLIDER DE ANO FLUIDO */}
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  className={styles.yearSlider}
                  min={currentEraMin}
                  max={currentEraMax}
                  value={draft.custom.birthYear}
                  onChange={e => handleYearChange(e.target.value)}
                />
                <div className={styles.sliderLabels}>
                  <span>{formatHistoricalYear(currentEraMin)}</span>
                  <span>{formatHistoricalYear(Math.round((currentEraMin + currentEraMax) / 2))}</span>
                  <span>{formatHistoricalYear(currentEraMax)}</span>
                </div>
              </div>

              {/* CHIPS DE ATALHO PARA ÉPOCAS MARCANTES */}
              <div className={styles.quickYearChips}>
                {getEraQuickChips(draft.custom.eraId).map(chip => (
                  <button
                    key={chip.label}
                    type="button"
                    className={`${styles.chipBtn} ${draft.custom.birthYear === chip.year ? styles.chipActive : ''}`}
                    onClick={() => handleYearChange(chip.year.toString())}
                  >
                    <span className={styles.chipLabel}>{chip.label}</span>
                    <small className={styles.chipYear}>{formatHistoricalYear(chip.year)}</small>
                  </button>
                ))}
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
                  onClick={() => setDraft(prev => ({...prev, famous: {selectedFamousId: char.id}}))}>
                  <div className={styles.famousName}>{char.name}</div>
                  <div className={styles.famousMeta}>
                    <CountryFlag countryId={char.country} className={styles.flagIcon} />
                    <span>{formatHistoricalYear(char.year)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {draft.selectedModeId === 'ww2' && (
          <div className={styles.ww2Container}>
            <h2>{t('ww2.mode.title')}</h2>
            <p>{t('ww2.mode.description')}</p>
            <label className="form-label">{t('newlife.country')}</label>
            <div className={styles.countryGrid}>
              {WW2_COUNTRIES.map(cid => (
                <button key={cid}
                  className={`${styles.countryBtn} ${draft.worldWarTwo.countryId===cid?styles.countryActive:''}`}
                  onClick={() => setDraft(prev => ({...prev, worldWarTwo: {countryId: cid}}))}>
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
          {t('newlife.start')} →
        </button>
      </div>
    </div>
  )
}
