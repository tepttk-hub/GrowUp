import { v4 as uuidv4 } from "uuid";
import type { CharacterAppearance, GameState } from "../../domain/GameState";
import { NPCSchema, type NPC } from "../../domain/characters/NPC";
import {
  COUNTRY_NAME_POOLS,
  CULTURE_BY_COUNTRY,
  NAME_POOLS,
} from "../../domain/characters/NamePools";
import { addMonths, compareDates } from "../../domain/time/SimulationDate";

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const interactionCount = (npc: NPC) =>
  npc.memories.filter((memory) => memory.eventId.startsWith("friend.action."))
    .length;

function inheritChildAppearance(
  player: CharacterAppearance,
  partner: CharacterAppearance | undefined,
  gender: 'male' | 'female',
  random: () => number,
): CharacterAppearance {
  const other = partner ?? player
  const choose = <T,>(left: T, right: T) => random() < .5 ? left : right
  const styles: CharacterAppearance['hairStyle'][] = gender === 'female'
    ? ['long', 'curly', 'braids', 'bob', 'waves', 'locs']
    : ['short', 'curly', 'fade', 'sidepart', 'waves', 'locs']
  return {
    skinTone: clamp(Math.round((player.skinTone + other.skinTone) / 2 + (random() < .16 ? (random() < .5 ? -1 : 1) : 0)), 0, 4),
    eyeColor: choose(player.eyeColor ?? 'dark_brown', other.eyeColor ?? 'dark_brown'),
    hairColor: choose(player.hairColor, other.hairColor),
    hairStyle: styles[Math.floor(random() * styles.length)]!,
    faceShape: choose(player.faceShape ?? 'oval', other.faceShape ?? 'oval'),
    eyeShape: choose(player.eyeShape ?? 'soft', other.eyeShape ?? 'soft'),
    browStyle: choose(player.browStyle ?? 'natural', other.browStyle ?? 'natural'),
    noseStyle: choose(player.noseStyle ?? 'straight', other.noseStyle ?? 'straight'),
    mouthStyle: choose(player.mouthStyle ?? 'soft', other.mouthStyle ?? 'soft'),
    freckles: player.freckles || other.freckles ? random() < .55 : random() < .08,
  }
}

export function startDating(
  state: GameState,
  npcId: string,
): { state: GameState; success: boolean; reason?: string } {
  const npc = state.npcs.find((item) => item.id === npcId);
  if (!npc || npc.status !== "alive")
    return { state, success: false, reason: "Pessoa indisponível." };
  if (state.simulation.exactAge.years < 16)
    return {
      state,
      success: false,
      reason: "Namoros ficam disponíveis a partir dos 16 anos.",
    };
  if (
    state.relationships.romanticPartnerId ||
    state.relationships.datingPartnerId
  )
    return {
      state,
      success: false,
      reason: "Você já está em um relacionamento.",
    };
  if (npc.affinity < 55)
    return {
      state,
      success: false,
      reason: "Conversem mais: a afinidade precisa chegar a 55.",
    };
  if (interactionCount(npc) < 3)
    return {
      state,
      success: false,
      reason:
        "Vocês precisam compartilhar ao menos três interações antes de namorar.",
    };
  const date = { ...state.simulation.currentDate };
  return {
    success: true,
    state: {
      ...state,
      relationships: {
        ...state.relationships,
        datingPartnerId: npc.id,
        datingStartedAt: date,
      },
      timeline: [
        ...state.timeline,
        {
          id: uuidv4(),
          lifeId: state.lifeId,
          occurredAt: date,
          category: "relationship",
          titleKey: `Você e ${npc.name} começaram a namorar`,
          descriptionKey:
            "Depois de conversas e momentos compartilhados, vocês decidiram tentar uma relação.",
        },
      ],
    },
  };
}

export function marryNpc(
  state: GameState,
  npcId: string,
): { state: GameState; success: boolean; reason?: string } {
  const npc = state.npcs.find((item) => item.id === npcId);
  if (!npc || npc.status !== "alive")
    return { state, success: false, reason: "Pessoa indisponível." };
  if (state.simulation.exactAge.years < 18)
    return { state, success: false, reason: "É preciso ser maior de idade." };
  if (state.relationships.romanticPartnerId)
    return {
      state,
      success: false,
      reason: "Você já possui um casamento ativo.",
    };
  if (
    state.relationships.datingPartnerId !== npc.id ||
    !state.relationships.datingStartedAt
  )
    return {
      state,
      success: false,
      reason: "Antes do casamento, é preciso construir um namoro.",
    };
  if (
    compareDates(
      state.simulation.currentDate,
      addMonths(state.relationships.datingStartedAt, 6),
    ) < 0
  )
    return {
      state,
      success: false,
      reason: "O pedido fica disponível depois de seis meses de namoro.",
    };
  if (npc.affinity < 70 || interactionCount(npc) < 5)
    return {
      state,
      success: false,
      reason:
        "O relacionamento ainda precisa de mais confiança e momentos compartilhados.",
    };
  const date = { ...state.simulation.currentDate };
  return {
    success: true,
    state: {
      ...state,
      family: { ...state.family, marriedAt: date },
      relationships: {
        ...state.relationships,
        romanticPartnerId: npc.id,
        datingPartnerId: null,
        datingStartedAt: undefined,
        romanticAffinity: clamp(npc.affinity, 0, 100),
        records: state.relationships.records.map((record) =>
          record.npcId === npc.id
            ? {
                ...record,
                type: "partner",
                isActive: true,
                lastInteraction: date,
              }
            : record,
        ),
      },
      npcs: state.npcs.map((item) =>
        item.id === npc.id
          ? { ...item, relation: "partner" as const, partnerId: state.lifeId }
          : item,
      ),
      timeline: [
        ...state.timeline,
        {
          id: uuidv4(),
          lifeId: state.lifeId,
          occurredAt: date,
          category: "relationship",
          titleKey: `Pedido aceito por ${npc.name}`,
          descriptionKey:
            "Depois de um namoro construído com tempo e confiança, vocês decidiram se casar.",
        },
        {
          id: uuidv4(),
          lifeId: state.lifeId,
          occurredAt: date,
          category: "family",
          titleKey: "Casamento",
          descriptionKey: `Você se casou com ${npc.name} ${npc.surname}.`,
        },
      ],
    },
  };
}

export function haveChild(
  state: GameState,
  chosenName?: string,
  random: () => number = Math.random,
): { state: GameState; success: boolean; reason?: string } {
  const partner = state.npcs.find(
    (item) => item.id === state.relationships.romanticPartnerId,
  );
  if (!partner || partner.status !== "alive")
    return {
      state,
      success: false,
      reason: "É necessário ter um parceiro ativo.",
    };
  if (state.simulation.exactAge.years < 18)
    return { state, success: false, reason: "É preciso ser maior de idade." };
  const children = state.npcs.filter((item) => item.relation === "child");
  if (children.length >= 12)
    return {
      state,
      success: false,
      reason: "Sua família atingiu o limite de 12 filhos desta simulação.",
    };
  if (
    state.family.lastChildBornAt &&
    compareDates(
      state.simulation.currentDate,
      addMonths(state.family.lastChildBornAt, 18),
    ) < 0
  )
    return {
      state,
      success: false,
      reason:
        "A família ainda está no intervalo de cuidado e recuperação. Aguarde 18 meses após o último nascimento.",
    };
  const culture = CULTURE_BY_COUNTRY[state.character.countryId] ?? "generic";
  const gender = random() < 0.5 ? "female" : "male";
  const names = (COUNTRY_NAME_POOLS[state.character.countryId] ??
    NAME_POOLS[culture])[gender];
  const used = new Set(state.npcs.map((npc) => npc.name));
  const available = names.filter((name) => !used.has(name));
  const pool = available.length ? available : names;
  const normalizedName = chosenName?.trim().replace(/\s+/g, " ");
  if (normalizedName && !/^[\p{L}][\p{L}' -]{1,29}$/u.test(normalizedName))
    return {
      state,
      success: false,
      reason: "Escolha um nome com 2 a 30 letras.",
    };
  const name = normalizedName || pool[Math.floor(random() * pool.length)]!;
  if (
    state.npcs.some(
      (item) =>
        item.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
        item.relation === "child",
    )
  )
    return {
      state,
      success: false,
      reason: "Já existe um filho com esse nome.",
    };
  const surname = state.character.surname || partner.surname;
  const date = { ...state.simulation.currentDate };
  const partnerAppearance = partner.appearance as CharacterAppearance | undefined;
  const child = NPCSchema.parse({
    id: uuidv4(),
    name,
    surname,
    gender,
    birthYear: date.year,
    birthDate: date,
    countryId: state.character.countryId,
    cityId: state.migration?.currentCityId ?? state.character.birthCityId,
    appearance: inheritChildAppearance(state.character.appearance, partnerAppearance, gender, random),
    relation: "child",
    affinity: 80,
    personality: {
      openness: 50,
      conscientiousness: 50,
      extraversion: 50,
      agreeableness: 50,
      neuroticism: 50,
    },
    memories: [],
    status: "alive",
    personalEvents: [],
    partnerId: null,
    simulationTier: "close",
  });
  return {
    success: true,
    state: {
      ...state,
      family: {
        ...state.family,
        members: [
          ...state.family.members,
          {
            id: child.id,
            name: `${name} ${surname}`,
            relation: "child",
            affinity: 80,
          },
        ],
        heirId: state.family.heirId ?? child.id,
        lastChildBornAt: date,
      },
      relationships: {
        ...state.relationships,
        records: [
          ...state.relationships.records,
          {
            npcId: child.id,
            type: "child",
            affinity: 80,
            metAt: date,
            isActive: true,
            origin: "family",
          },
        ],
      },
      npcs: [
        ...state.npcs.map((npc) =>
          npc.id === partner.id
            ? { ...npc, childrenIds: [...(npc.childrenIds ?? []), child.id] }
            : npc,
        ),
        child,
      ],
      timeline: [
        ...state.timeline,
        {
          id: uuidv4(),
          lifeId: state.lifeId,
          occurredAt: date,
          category: "family",
          titleKey: "Nascimento na família",
          descriptionKey: `${name} ${surname} nasceu. O nome foi escolhido pela família.`,
        },
      ],
    },
  };
}

export function simulateFamilyLife(
  state: GameState,
  days: number,
  random: () => number = Math.random,
): GameState {
  if (days < 180) return state;
  let inheritance = 0;
  const year = state.simulation.currentDate.year;
  const npcs = state.npcs.map((npc: NPC) => {
    if (
      npc.status !== "alive" ||
      !["parent", "grandparent"].includes(npc.relation)
    )
      return npc;
    const age = year - npc.birthYear;
    const annualRisk =
      age < 60 ? 0.002 : age < 75 ? 0.015 : age < 90 ? 0.07 : 0.2;
    if (random() >= (annualRisk * days) / 365) return npc;
    inheritance += Math.round(
      (npc.financialSituation ?? 50) * (npc.relation === "parent" ? 12 : 5),
    );
    return {
      ...npc,
      status: "dead" as const,
      personalEvents: [...npc.personalEvents, `death_${year}`],
    };
  });
  if (!inheritance) return { ...state, npcs };
  return {
    ...state,
    npcs,
    family: {
      ...state.family,
      inheritanceReceived: state.family.inheritanceReceived + inheritance,
    },
    finances: {
      ...state.finances,
      balance: state.finances.balance + inheritance,
      transactions: [
        ...state.finances.transactions,
        {
          date: { ...state.simulation.currentDate },
          description: "Herança familiar",
          amount: inheritance,
          type: "income",
        },
      ],
    },
  };
}
