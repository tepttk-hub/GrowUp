import { useEffect, useMemo, useState } from "react";
import type { GameState, HairColor, HairStyle } from "../../../domain/GameState";
import { EYE_COLORS, HAIR_COLORS, hairStylesForGender, SKIN_COLORS } from "../../../domain/appearance/AppearanceCatalog";
import { getAppearanceChangeCost, getAppearanceChangeEligibility, type AppearanceChangeInput } from "../../../application/services/AppearanceService";
import { formatMoney } from "../../../application/services/EconomyPresentationService";
import { CharacterPortrait, getEraOutfit } from "../../components/Character/CharacterPortrait";
import styles from "./AppearancePanel.module.css";

interface Props {
  state: GameState;
  disabled: boolean;
  onChange: (input: AppearanceChangeInput) => void;
}

export function AppearancePanel({ state, disabled, onChange }: Props) {
  const [hairStyle, setHairStyle] = useState<HairStyle>(state.character.appearance.hairStyle);
  const [hairColor, setHairColor] = useState<HairColor>(state.character.appearance.hairColor);
  useEffect(() => {
    setHairStyle(state.character.appearance.hairStyle);
    setHairColor(state.character.appearance.hairColor);
  }, [state.character.appearance.hairColor, state.character.appearance.hairStyle]);
  const draft = useMemo(() => ({ ...state.character.appearance, hairStyle, hairColor }), [state.character.appearance, hairColor, hairStyle]);
  const input = { hairStyle, hairColor };
  const eligibility = getAppearanceChangeEligibility(state, input);
  const cost = getAppearanceChangeCost(state);
  const age = state.simulation.exactAge.years;
  const eye = EYE_COLORS.find((item) => item.id === (state.character.appearance.eyeColor ?? "dark_brown"));
  const stylesForCharacter = hairStylesForGender(state.character.gender);
  const faceLabels = { oval: 'Oval', round: 'Redondo', square: 'Quadrado', long: 'Alongado', heart: 'Coração' } as const;

  return <div className={styles.panel}>
    <header className={styles.hero}>
      <div><span>ESPELHO & ESTILO</span><h3>Sua aparência também conta uma história</h3><p>Características de nascimento permanecem. Cabelo e estilo podem mudar conforme a idade, a época e suas condições.</p></div>
      <div className={styles.ageRule}><small>FASE ATUAL</small><strong>{age < 1 ? "Recém-nascido" : age < 4 ? "Primeira infância" : age < 13 ? "Infância" : age < 18 ? "Adolescência" : "Vida adulta"}</strong><span>{getEraOutfit(state.eraId).label}</span></div>
    </header>
    <div className={styles.studio}>
      <aside className={styles.mirror}>
        <div><CharacterPortrait appearance={draft} gender={state.character.gender} eraId={state.eraId} ageYears={age} className={styles.portrait} showOutfitLabel /></div>
        <h4>{state.character.name}</h4><p>{age < 4 ? "O cabelo crescerá naturalmente com o tempo." : "Prévia do estilo escolhido"}</p>
      </aside>
      <section className={styles.controls}>
        <div className={styles.birthTraits}><div><small>TOM DE PELE</small><span style={{ background: SKIN_COLORS[state.character.appearance.skinTone] }} /><b>Definido no nascimento</b></div><div><small>COR DOS OLHOS</small><span style={{ background: eye?.color }} /><b>{eye?.label ?? "Castanho escuro"} · permanente</b></div><div><small>TRAÇOS DO ROSTO</small><span className={styles.faceGlyph}>◉</span><b>{faceLabels[state.character.appearance.faceShape ?? 'oval']} · olhar {state.character.appearance.eyeShape ?? 'soft'}{state.character.appearance.freckles ? ' · sardas' : ''}</b></div></div>
        <div className={styles.section}><header><div><small>CORTE</small><h4>Escolha o penteado</h4></div><span>{stylesForCharacter.length} opções</span></header><div className={styles.hairGrid}>{stylesForCharacter.map((item) => <button key={item.id} className={hairStyle === item.id ? styles.selected : ""} onClick={() => setHairStyle(item.id)}><i>{item.icon}</i><span>{item.label}</span></button>)}</div></div>
        <div className={styles.section}><header><div><small>COR</small><h4>Escolha o tom</h4></div><span>Cores fantasia aos 13+</span></header><div className={styles.colors}>{HAIR_COLORS.map((item) => { const locked = !item.natural && (age < 13 || state.eraId !== "contemporary_age"); return <button key={item.id} disabled={locked} title={locked ? "Indisponível nesta idade ou época" : item.label} className={hairColor === item.id ? styles.selectedColor : ""} style={{ background: item.color }} onClick={() => setHairColor(item.id)} />; })}</div></div>
        <div className={styles.checkout}><div><small>{age < 16 ? "ESCOLHA ACOMPANHADA" : "CUSTO DA MUDANÇA"}</small><strong>{cost === 0 ? "Sem custo pessoal" : formatMoney(state, cost)}</strong><p>{eligibility.allowed ? "O novo visual será salvo na linha do tempo." : eligibility.reason}</p></div><button disabled={disabled || !eligibility.allowed || (hairStyle === state.character.appearance.hairStyle && hairColor === state.character.appearance.hairColor)} onClick={() => onChange(input)}>Confirmar novo visual</button></div>
      </section>
    </div>
  </div>;
}
