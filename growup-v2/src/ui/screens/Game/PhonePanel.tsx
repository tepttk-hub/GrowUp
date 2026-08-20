import { useState } from 'react'
import type { GameState } from '../../../domain/GameState'
import styles from './WorldPanels.module.css'

const COUNTRIES = [{id:'brazil',label:'Brasil 🇧🇷'},{id:'portugal',label:'Portugal 🇵🇹'},{id:'usa',label:'Estados Unidos 🇺🇸'},{id:'france',label:'França 🇫🇷'},{id:'germany',label:'Alemanha 🇩🇪'},{id:'italy',label:'Itália 🇮🇹'},{id:'japan',label:'Japão 🇯🇵'},{id:'canada',label:'Canadá 🇨🇦'},{id:'uk',label:'Reino Unido 🇬🇧'}]

export function PhonePanel({ state, disabled, onForeignJob, onMeetPerson }: { state: GameState; disabled: boolean; onForeignJob:(countryId:string)=>void; onMeetPerson:()=>void }) {
  const [open,setOpen]=useState(false)
  const [country,setCountry]=useState('')
  if (state.eraId !== 'contemporary_age' || state.simulation.currentDate.year < 1995 || state.simulation.exactAge.years < 13) return null
  const current = state.migration?.currentCountryId ?? state.character.countryId
  return <><button className={styles.phoneButton} title="Abrir telefone" aria-label="Abrir telefone" onClick={()=>setOpen(true)}>📱</button>{open&&<div className={styles.phoneOverlay} role="dialog" aria-modal="true"><section className={styles.phone}><header className={styles.phoneHeader}><h3>📱 Telefone</h3><button aria-label="Fechar telefone" onClick={()=>setOpen(false)}>×</button></header><div className={styles.phoneContent}><article className={styles.phoneCard}><small>CARREIRA INTERNACIONAL</small><h4>Buscar vaga no exterior</h4><p>Uma oferta aprovada é obrigatória antes de pedir visto de trabalho. Formação, experiência e reputação profissional aumentam suas chances.</p><select value={country} onChange={e=>setCountry(e.target.value)}><option value="">Escolha o país</option>{COUNTRIES.filter(item=>item.id!==current).map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select><button disabled={disabled||state.simulation.exactAge.years<18||!country} onClick={()=>onForeignJob(country)}>Enviar candidatura</button>{country&&state.eventFlags.includes(`foreign_job_offer_${country}`)&&<div className={styles.offer}>✓ Oferta ativa para este país. Agora solicite o visto em Imigração.</div>}</article><article className={styles.phoneCard}><small>VIDA SOCIAL</small><h4>Conhecer novas pessoas</h4><p>Amplie seu círculo além da primeira amizade. Um contato não vira parceiro automaticamente: converse, crie lembranças e desenvolva afinidade.</p><button disabled={disabled||state.simulation.exactAge.years<13} onClick={onMeetPerson}>Explorar novos contatos</button></article></div></section></div>}</>
}
