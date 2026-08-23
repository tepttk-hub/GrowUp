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
  npc.memories.filter((memory) => memory.eventId.startsWith("friend.action.") || memory.eventId.startsWith("conversation."))
    .length + (npc.dialogueHistory?.length ?? 0);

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
  if (["parent", "grandparent", "sibling", "child"].includes(npc.relation))
    return { state, success: false, reason: "Relações familiares não podem se tornar romances." };
  const npcAge = state.simulation.currentDate.year - npc.birthYear;
  if (state.simulation.exactAge.years < 18 && Math.abs(npcAge - state.simulation.exactAge.years) > 3)
    return { state, success: false, reason: "A diferença de idade torna este namoro inadequado nesta fase." };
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

export function separateFromPartner(
  state: GameState,
): { state: GameState; success: boolean; reason?: string } {
  const partnerId = state.relationships.romanticPartnerId;
  const partner = state.npcs.find((item) => item.id === partnerId && item.status === "alive");
  if (!partner)
    return { state, success: false, reason: "Não existe um casamento ativo para encerrar." };

  const date = { ...state.simulation.currentDate };
  const hasChildren = state.npcs.some((item) => item.relation === "child" && item.status === "alive");
  const settlement = Math.min(
    Math.max(0, state.finances.balance),
    Math.round(Math.max(0, state.finances.balance) * (hasChildren ? 0.18 : 0.1)),
  );
  return {
    success: true,
    state: {
      ...state,
      character: {
        ...state.character,
        attributes: {
          ...state.character.attributes,
          happiness: clamp(state.character.attributes.happiness - 8, 0, 100),
          stress: clamp(state.character.attributes.stress + 10, 0, 100),
        },
      },
      family: {
        ...state.family,
        marriedAt: undefined,
        expectingChildAt: undefined,
        plannedChildName: undefined,
        expectingMethod: undefined,
        custodyArrangement: hasChildren ? "shared" : undefined,
      },
      relationships: {
        ...state.relationships,
        romanticPartnerId: null,
        datingPartnerId: null,
        datingStartedAt: undefined,
        romanticAffinity: 0,
        records: state.relationships.records.map((record) =>
          record.npcId === partner.id
            ? { ...record, type: "friend", affinity: Math.min(record.affinity, 25), lastInteraction: date }
            : record,
        ),
      },
      npcs: state.npcs.map((item) =>
        item.id === partner.id
          ? { ...item, relation: "friend" as const, partnerId: null, affinity: Math.min(item.affinity, 25) }
          : item,
      ),
      finances: {
        ...state.finances,
        balance: state.finances.balance - settlement,
        annualExpenses: state.finances.annualExpenses + settlement,
        transactions: settlement
          ? [...state.finances.transactions, { date, description: "Acordo de separação", amount: -settlement, type: "expense" as const }]
          : state.finances.transactions,
      },
      timeline: [...state.timeline, {
        id: uuidv4(), lifeId: state.lifeId, occurredAt: date, category: "relationship",
        titleKey: `Fim do casamento com ${partner.name}`,
        descriptionKey: hasChildren
          ? `Vocês encerraram a união e organizaram guarda compartilhada. O acordo custou recursos e abalou a rotina familiar.`
          : `Vocês encerraram a união depois de reconhecer que a convivência não deveria continuar.`,
        metadata: { npcId: partner.id, settlement, custody: hasChildren ? "shared" : undefined },
      }],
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
  const siblingIds = state.npcs.filter((item) => item.relation === "child" && item.status === "alive").map((item) => item.id);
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
    siblingIds,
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
            : siblingIds.includes(npc.id)
              ? { ...npc, siblingIds: [...new Set([...(npc.siblingIds ?? []), child.id])] }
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

export function planChild(
  state: GameState,
  chosenName: string,
): { state: GameState; success: boolean; reason?: string } {
  const partner = state.npcs.find(item => item.id === state.relationships.romanticPartnerId && item.status === 'alive');
  if (!partner) return { state, success: false, reason: 'É necessário construir uma união estável antes de planejar um filho.' };
  if (state.simulation.exactAge.years < 18) return { state, success: false, reason: 'É preciso ser maior de idade.' };
  if (state.family.expectingChildAt) return { state, success: false, reason: 'A família já está aguardando a chegada de uma criança.' };
  const normalizedName = chosenName.trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}][\p{L}' -]{1,29}$/u.test(normalizedName)) return { state, success: false, reason: 'Escolha um nome com 2 a 30 letras.' };
  if (state.npcs.some(item => item.relation === 'child' && item.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase())) return { state, success: false, reason: 'Já existe um filho com esse nome.' };
  if (state.family.lastChildBornAt && compareDates(state.simulation.currentDate, addMonths(state.family.lastChildBornAt, 18)) < 0) return { state, success: false, reason: 'A família ainda está no intervalo de cuidado e recuperação de 18 meses.' };
  const partnerAge = state.simulation.currentDate.year - partner.birthYear;
  const biologicalPossible = (state.character.gender === 'female' && state.simulation.exactAge.years <= 45) || (partner.gender === 'female' && partnerAge <= 45);
  const method = biologicalPossible ? 'biological' : 'adoption';
  const months = method === 'biological' ? 9 : 6;
  const preparationReserve = ['modern_age', 'contemporary_age'].includes(state.eraId ?? 'contemporary_age') ? 2_000 : 0;
  if (state.finances.balance < preparationReserve) return { state, success: false, reason: 'A família precisa montar uma reserva mínima para cuidados, moradia e alimentação antes desta decisão.' };
  const dueAt = addMonths(state.simulation.currentDate, months);
  return {
    success: true,
    state: {
      ...state,
      family: { ...state.family, expectingChildAt: dueAt, plannedChildName: normalizedName, expectingMethod: method },
      timeline: [...state.timeline, {
        id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'family',
        titleKey: method === 'biological' ? 'Um filho foi planejado' : 'Processo de adoção iniciado',
        descriptionKey: method === 'biological' ? `A família começou a se preparar para a chegada de ${normalizedName}.` : `A família iniciou um processo responsável para acolher ${normalizedName}.`,
        metadata: { dueAt, method },
      }],
    },
  };
}

export function simulateFamilyLife(
  state: GameState,
  days: number,
  random: () => number = Math.random,
): GameState {
  let workingState = state;
  if (state.family.expectingChildAt && compareDates(state.simulation.currentDate, state.family.expectingChildAt) >= 0) {
    const cleared = { ...state, family: { ...state.family, expectingChildAt: undefined, expectingMethod: undefined } };
    const arrival = haveChild(cleared, state.family.plannedChildName, random);
    workingState = arrival.success
      ? { ...arrival.state, family: { ...arrival.state.family, plannedChildName: undefined } }
      : { ...cleared, family: { ...cleared.family, plannedChildName: undefined } };
  }
  const dependentChildren = workingState.npcs.filter((npc) =>
    npc.relation === "child" && npc.status === "alive" && yearAge(npc.birthYear, workingState.simulation.currentDate.year) < 18,
  );
  if (dependentChildren.length && ["modern_age", "contemporary_age"].includes(workingState.eraId ?? "contemporary_age")) {
    const months = days / 30;
    const monthlyCost = dependentChildren.reduce((total, child) => {
      const age = yearAge(child.birthYear, workingState.simulation.currentDate.year);
      return total + (age < 3 ? 520 : age < 13 ? 410 : 560);
    }, 0);
    const cost = Math.round(monthlyCost * months);
    const care = workingState.routine.family;
    const affinityDelta = care >= 15 ? Math.max(1, Math.round(months * 0.6)) : -Math.max(1, Math.round(months * 0.8));
    workingState = {
      ...workingState,
      character: {
        ...workingState.character,
        attributes: {
          ...workingState.character.attributes,
          stress: clamp(workingState.character.attributes.stress + (care < 10 ? 4 : 1), 0, 100),
        },
      },
      finances: {
        ...workingState.finances,
        balance: workingState.finances.balance - cost,
        annualExpenses: workingState.finances.annualExpenses + cost,
        transactions: cost ? [...workingState.finances.transactions, {
          date: { ...workingState.simulation.currentDate }, description: `Cuidados de ${dependentChildren.length} filho${dependentChildren.length === 1 ? "" : "s"}`, amount: -cost, type: "expense" as const,
        }] : workingState.finances.transactions,
      },
      npcs: workingState.npcs.map((npc) => dependentChildren.some((child) => child.id === npc.id)
        ? { ...npc, affinity: clamp(npc.affinity + affinityDelta, -100, 100) }
        : npc),
    };
  }
  if (days < 180) return workingState;
  let inheritance = 0;
  const year = workingState.simulation.currentDate.year;
  const npcs = workingState.npcs.map((npc: NPC) => {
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
  if (!inheritance) return { ...workingState, npcs };
  return {
    ...workingState,
    npcs,
    family: {
      ...workingState.family,
      inheritanceReceived: workingState.family.inheritanceReceived + inheritance,
    },
    finances: {
      ...workingState.finances,
      balance: workingState.finances.balance + inheritance,
      transactions: [
        ...workingState.finances.transactions,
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

const yearAge = (birthYear: number, currentYear: number) => Math.max(0, currentYear - birthYear);
