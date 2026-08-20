import { v4 as uuidv4 } from "uuid";
import type { GameState, HairColor, HairStyle } from "../../domain/GameState";
import { HAIR_COLORS, HAIR_STYLES } from "../../domain/appearance/AppearanceCatalog";

export interface AppearanceChangeInput {
  hairStyle: HairStyle;
  hairColor: HairColor;
}

export interface AppearanceChangeResult {
  success: boolean;
  state: GameState;
  reason: string;
}

export function getAppearanceChangeCost(state: GameState): number {
  if (state.simulation.exactAge.years < 16) return 0;
  const prices: Record<string, number> = {
    stone_age: 0,
    ancient_age: 2,
    middle_ages: 5,
    exploration_age: 12,
    modern_age: 35,
    contemporary_age: 90,
    ww2: 18,
  };
  return prices[state.eraId ?? "contemporary_age"] ?? 90;
}

export function getAppearanceChangeEligibility(
  state: GameState,
  input?: AppearanceChangeInput,
): { allowed: boolean; reason?: string } {
  const age = state.simulation.exactAge.years;
  if (state.status !== "active") return { allowed: false, reason: "Esta vida já terminou." };
  if (age < 4) return { allowed: false, reason: "Até os 3 anos, cabelo e roupas são cuidados pelos responsáveis." };
  if (input) {
    if (!HAIR_STYLES.some((style) => style.id === input.hairStyle)) {
      return { allowed: false, reason: "Corte de cabelo desconhecido." };
    }
    const color = HAIR_COLORS.find((item) => item.id === input.hairColor);
    if (!color) return { allowed: false, reason: "Cor de cabelo desconhecida." };
    if (!color.natural && (age < 13 || state.eraId !== "contemporary_age")) {
      return { allowed: false, reason: "Cores fantasia são liberadas aos 13 anos apenas na era contemporânea." };
    }
  }
  const lastChange = [...state.timeline].reverse().find((entry) => entry.category === "appearance");
  const lastDay = Number(lastChange?.metadata?.simulationDay ?? -1000);
  const cooldown = age < 16 ? 120 : 30;
  const remaining = cooldown - (state.simulation.dayOfSimulation - lastDay);
  if (remaining > 0) return { allowed: false, reason: `Espere mais ${remaining} dia(s) antes de mudar o estilo novamente.` };
  const cost = getAppearanceChangeCost(state);
  if (state.finances.balance < cost) return { allowed: false, reason: "Você ainda não consegue pagar por essa mudança de estilo." };
  return { allowed: true };
}

export function changeCharacterAppearance(
  state: GameState,
  input: AppearanceChangeInput,
): AppearanceChangeResult {
  const eligibility = getAppearanceChangeEligibility(state, input);
  if (!eligibility.allowed) return { success: false, state, reason: eligibility.reason ?? "Mudança indisponível." };
  const cost = getAppearanceChangeCost(state);
  const age = state.simulation.exactAge.years;
  const description = age < 16
    ? "Seus responsáveis ajudaram a escolher um novo penteado adequado à sua idade."
    : "Você visitou um espaço de cuidados pessoais e escolheu um novo visual.";
  const next: GameState = {
    ...state,
    character: {
      ...state.character,
      appearance: { ...state.character.appearance, ...input },
    },
    finances: {
      ...state.finances,
      balance: state.finances.balance - cost,
      annualExpenses: state.finances.annualExpenses + cost,
      transactions: cost > 0
        ? [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: "appearance.style_change", amount: -cost, type: "expense" }]
        : state.finances.transactions,
    },
    timeline: [...state.timeline, {
      id: uuidv4(),
      lifeId: state.lifeId,
      occurredAt: { ...state.simulation.currentDate },
      category: "appearance",
      titleKey: "Um novo visual",
      descriptionKey: description,
      metadata: { simulationDay: state.simulation.dayOfSimulation, hairStyle: input.hairStyle, hairColor: input.hairColor, cost },
    }],
  };
  return { success: true, state: next, reason: description };
}
