import type { CSSProperties } from "react";
import type { CharacterAppearance, Gender } from "../../../domain/GameState";
import styles from "./CharacterPortrait.module.css";

const SKINS = ["#f4d4bd", "#dfad86", "#b97850", "#7e482f", "#43271f"];
const HAIR = {
  black: "#171717",
  brown: "#4b3023",
  blonde: "#c99545",
  red: "#873d25",
  gray: "#9aa1a3",
};
const OUTFITS: Record<
  string,
  { label: string; primary: string; secondary: string; accessory: string }
> = {
  stone_age: {
    label: "Peles e fibras do clã",
    primary: "#65513b",
    secondary: "#b39363",
    accessory: "tooth",
  },
  ancient_age: {
    label: "Túnica da Antiguidade",
    primary: "#eee1bd",
    secondary: "#b79a49",
    accessory: "brooch",
  },
  middle_ages: {
    label: "Traje medieval",
    primary: "#4f2940",
    secondary: "#c5a353",
    accessory: "cape",
  },
  exploration_age: {
    label: "Vestuário das navegações",
    primary: "#244964",
    secondary: "#e2d2ad",
    accessory: "collar",
  },
  modern_age: {
    label: "Roupa da era industrial",
    primary: "#3d4148",
    secondary: "#8a6745",
    accessory: "vest",
  },
  contemporary_age: {
    label: "Roupa contemporânea",
    primary: "#315f4b",
    secondary: "#8bc06d",
    accessory: "zip",
  },
  ww2: {
    label: "Vestuário civil dos anos 1940",
    primary: "#5e6047",
    secondary: "#b59c64",
    accessory: "lapel",
  },
};

interface Props {
  appearance: CharacterAppearance;
  gender: Gender;
  eraId?: string;
  className?: string;
  showOutfitLabel?: boolean;
}

export function getEraOutfit(eraId?: string) {
  return OUTFITS[eraId ?? "contemporary_age"] ?? OUTFITS.contemporary_age!;
}

export function CharacterPortrait({
  appearance,
  gender,
  eraId,
  className = "",
  showOutfitLabel = false,
}: Props) {
  const outfit = getEraOutfit(eraId);
  const style = {
    "--skin": SKINS[Math.max(0, Math.min(4, appearance.skinTone))],
    "--hair": HAIR[appearance.hairColor],
    "--cloth": outfit.primary,
    "--trim": outfit.secondary,
  } as CSSProperties;
  return (
    <div
      className={`${styles.frame} ${className}`}
      style={style}
      title={outfit.label}
    >
      <div
        className={`${styles.person} ${styles[appearance.hairStyle]} ${gender === "female" ? styles.female : ""} ${styles[outfit.accessory]}`}
      >
        <i className={styles.backHair} />
        <i className={styles.ear} />
        <i className={styles.neck} />
        <i className={styles.body} />
        <i className={styles.outfitDetail} />
        <i className={styles.head} />
        <i className={styles.frontHair} />
        <i className={styles.face} />
      </div>
      {showOutfitLabel && (
        <span className={styles.outfitLabel}>{outfit.label}</span>
      )}
    </div>
  );
}
