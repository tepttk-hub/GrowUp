import type { EyeColor, Gender, HairColor, HairStyle } from "../GameState";

export const SKIN_COLORS = ["#f4d4bd", "#dfad86", "#b97850", "#7e482f", "#43271f"] as const;

export const EYE_COLORS: ReadonlyArray<{ id: EyeColor; color: string; label: string }> = [
  { id: "dark_brown", color: "#302019", label: "Castanho escuro" },
  { id: "brown", color: "#68432c", label: "Castanho" },
  { id: "hazel", color: "#8a713c", label: "Mel" },
  { id: "green", color: "#47705a", label: "Verde" },
  { id: "blue", color: "#497aa4", label: "Azul" },
  { id: "gray", color: "#77848a", label: "Cinza" },
];

export const HAIR_COLORS: ReadonlyArray<{ id: HairColor; color: string; label: string; natural: boolean }> = [
  { id: "black", color: "#171412", label: "Preto", natural: true },
  { id: "dark_brown", color: "#2d1c16", label: "Castanho escuro", natural: true },
  { id: "brown", color: "#5c3825", label: "Castanho", natural: true },
  { id: "light_brown", color: "#815a3b", label: "Castanho claro", natural: true },
  { id: "blonde", color: "#d4ad5c", label: "Loiro", natural: true },
  { id: "platinum", color: "#e8dfc8", label: "Platinado", natural: true },
  { id: "red", color: "#9c4428", label: "Ruivo", natural: true },
  { id: "gray", color: "#a7a5a1", label: "Grisalho", natural: true },
  { id: "blue", color: "#315d8c", label: "Azul", natural: false },
  { id: "pink", color: "#b85778", label: "Rosa", natural: false },
];

export const HAIR_STYLES: ReadonlyArray<{
  id: HairStyle;
  icon: string;
  label: string;
  genders: readonly Gender[];
}> = [
  { id: "short", icon: "✂", label: "Curto", genders: ["male", "female"] },
  { id: "long", icon: "〰", label: "Longo", genders: ["male", "female"] },
  { id: "curly", icon: "◌", label: "Cacheado", genders: ["male", "female"] },
  { id: "braids", icon: "⌁", label: "Tranças", genders: ["female"] },
  { id: "bun", icon: "●", label: "Coque", genders: ["female"] },
  { id: "bald", icon: "◯", label: "Careca", genders: ["male", "female"] },
  { id: "fade", icon: "▰", label: "Degradê", genders: ["male"] },
  { id: "sidepart", icon: "◒", label: "Lateral", genders: ["male", "female"] },
  { id: "afro", icon: "✺", label: "Afro", genders: ["male", "female"] },
  { id: "mohawk", icon: "▲", label: "Moicano", genders: ["male"] },
  { id: "bob", icon: "◉", label: "Chanel", genders: ["female"] },
  { id: "ponytail", icon: "➰", label: "Rabo de cavalo", genders: ["female"] },
  { id: "waves", icon: "≋", label: "Ondulado", genders: ["male", "female"] },
  { id: "pigtails", icon: "♊", label: "Marias-chiquinhas", genders: ["female"] },
  { id: "locs", icon: "║", label: "Locs", genders: ["male", "female"] },
];

export function hairStylesForGender(gender: Gender) {
  return HAIR_STYLES.filter((style) => style.genders.includes(gender));
}
