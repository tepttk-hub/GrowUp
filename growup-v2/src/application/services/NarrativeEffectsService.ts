import type { GameState, EventChoice } from "../../domain/GameState";
import { NPCSchema } from "../../domain/characters/NPC";
import { createPlayerVenture } from "./CompanySimulationService";
import { createLifeMemory } from "./LifeMemoryService";

const clamp = (value: number) => Math.max(-100, Math.min(100, value));

export function applyNarrativeWorldEffects(
  state: GameState,
  choice: EventChoice,
  eventId: string,
  category: string,
  importance: "baixa" | "media" | "alta" | "critica",
): GameState {
  const effects = choice.worldEffects;
  if (!effects) return state;
  let npcs = [...state.npcs];
  let contacts = [...state.contacts];
  let narrative = {
    ...state.narrative,
    memories: [...state.narrative.memories],
    dreams: [...state.narrative.dreams],
    regrets: [...state.narrative.regrets],
  };
  const reputations = { ...state.reputations };

  if (
    effects.createNpc &&
    !npcs.some((npc) => npc.id === effects.createNpc!.id)
  ) {
    const traitBoost = (trait: string) =>
      effects.createNpc!.traits.includes(trait) ? 75 : 50;
    npcs.push(
      NPCSchema.parse({
        ...effects.createNpc,
        birthYear:
          state.simulation.currentDate.year - state.simulation.exactAge.years,
        countryId: state.character.countryId,
        personality: {
          openness: traitBoost("aventureiro"),
          conscientiousness: traitBoost("responsavel"),
          extraversion: traitBoost("sociavel"),
          agreeableness: traitBoost("leal"),
          neuroticism: effects.createNpc.traits.includes("impulsivo") ? 70 : 40,
        },
        memories: [
          {
            eventId,
            sentiment: "positive",
            occurredAt: state.simulation.currentDate,
          },
        ],
        status: "alive",
        personalEvents: [],
        simulationTier: "close",
      }),
    );
  }
  if (effects.npcAffinity)
    npcs = npcs.map((npc) =>
      npc.id === effects.npcAffinity!.npcId
        ? {
            ...npc,
            affinity: clamp(npc.affinity + effects.npcAffinity!.delta),
            opinionOfPlayer: clamp(
              (npc.opinionOfPlayer ?? 0) + effects.npcAffinity!.delta,
            ),
            mood:
              effects.npcAffinity!.delta < -10
                ? ("angry" as const)
                : effects.npcAffinity!.delta > 10
                  ? ("happy" as const)
                  : npc.mood,
            memories: [
              ...npc.memories,
              {
                eventId,
                sentiment:
                  effects.npcAffinity!.delta > 0
                    ? ("positive" as const)
                    : effects.npcAffinity!.delta < 0
                      ? ("negative" as const)
                      : ("neutral" as const),
                occurredAt: { ...state.simulation.currentDate },
              },
            ].slice(-40),
          }
        : npc,
    );
  if (effects.contact) {
    const existing = contacts.find(
      (contact) => contact.npcId === effects.contact!.npcId,
    );
    contacts = existing
      ? contacts.map((contact) =>
          contact.npcId === existing.npcId
            ? {
                ...contact,
                areas: [
                  ...new Set([...contact.areas, ...effects.contact!.areas]),
                ],
                strength: Math.max(
                  0,
                  Math.min(
                    100,
                    contact.strength + effects.contact!.strengthDelta,
                  ),
                ),
              }
            : contact,
        )
      : [
          ...contacts,
          {
            npcId: effects.contact.npcId,
            areas: effects.contact.areas,
            strength: Math.max(0, Math.min(100, effects.contact.strengthDelta)),
          },
        ];
  }
  if (effects.dream) {
    const existing = narrative.dreams.find(
      (dream) => dream.id === effects.dream!.id,
    );
    narrative.dreams = existing
      ? narrative.dreams.map((dream) =>
          dream.id === existing.id
            ? { ...dream, status: effects.dream!.status }
            : dream,
        )
      : [
          ...narrative.dreams,
          { ...effects.dream, createdAt: { ...state.simulation.currentDate } },
        ];
  }
  if (effects.memory)
    narrative.memories.push(
      createLifeMemory(state, {
        category,
        importance,
        description: effects.memory.description,
        consequence: choice.textKey,
        emotion: effects.memory.emotion,
        permanent: effects.memory.permanent,
        peopleIds:
          effects.memory.peopleIds ??
          [effects.createNpc?.id, effects.npcAffinity?.npcId].filter(
            (id): id is string => Boolean(id),
          ),
        tags: effects.memory.tags ?? [category, eventId],
        strength:
          effects.memory.strength ??
          (importance === "critica" ? 100 : importance === "alta" ? 75 : 50),
        sourceEventId: eventId,
      }),
    );
  for (const [context, delta] of Object.entries(effects.reputations ?? {}))
    reputations[context as keyof typeof reputations] = clamp(
      reputations[context as keyof typeof reputations] + delta,
    );
  let nextState: GameState = {
    ...state,
    npcs,
    contacts,
    narrative,
    reputations,
  };
  if (effects.createVenture)
    nextState = createPlayerVenture(
      nextState,
      effects.createVenture.name,
      effects.createVenture.industry,
      effects.createVenture.capital,
    );
  if (effects.companyChange)
    nextState = {
      ...nextState,
      world: {
        ...nextState.world,
        companies: nextState.world.companies.map((company) =>
          company.id === effects.companyChange!.companyId
            ? {
                ...company,
                cash: company.cash + (effects.companyChange!.cash ?? 0),
                reputation: clamp(
                  company.reputation + (effects.companyChange!.reputation ?? 0),
                ),
                health: Math.max(
                  0,
                  Math.min(
                    100,
                    company.health + (effects.companyChange!.health ?? 0),
                  ),
                ),
              }
            : company,
        ),
      },
    };
  if (effects.relationshipTransition) {
    const transition = effects.relationshipTransition;
    const dating = transition.status === "dating";
    const partnered = transition.status === "partner";
    nextState = {
      ...nextState,
      relationships: {
        ...nextState.relationships,
        datingPartnerId: dating ? transition.npcId : null,
        datingStartedAt: dating
          ? { ...nextState.simulation.currentDate }
          : undefined,
        romanticPartnerId: partnered
          ? transition.npcId
          : transition.status === "separated"
            ? null
            : nextState.relationships.romanticPartnerId,
        records: nextState.relationships.records.map((record) =>
          record.npcId === transition.npcId
            ? {
                ...record,
                type: partnered
                  ? "partner"
                  : transition.status === "separated"
                    ? "friend"
                    : record.type,
                lastInteraction: { ...nextState.simulation.currentDate },
              }
            : record,
        ),
      },
      family: partnered
        ? {
            ...nextState.family,
            marriedAt: { ...nextState.simulation.currentDate },
            custodyArrangement: undefined,
          }
        : transition.status === "separated"
          ? {
              ...nextState.family,
              marriedAt: undefined,
              expectingChildAt: undefined,
              plannedChildName: undefined,
              expectingMethod: undefined,
              custodyArrangement: nextState.npcs.some(
                (npc) => npc.relation === "child" && npc.status === "alive",
              )
                ? "shared"
                : undefined,
            }
          : nextState.family,
      npcs: nextState.npcs.map((npc) =>
        npc.id === transition.npcId
          ? {
              ...npc,
              relation: partnered
                ? ("partner" as const)
                : transition.status === "separated"
                  ? ("friend" as const)
                  : npc.relation,
              partnerId: partnered
                ? nextState.lifeId
                : transition.status === "separated"
                  ? null
                  : npc.partnerId,
            }
          : npc,
      ),
    };
  }
  return nextState;
}
