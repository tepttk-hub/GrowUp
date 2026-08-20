import type { GameState } from "../../domain/GameState";
import type { NPC } from "../../domain/characters/NPC";
import { NPCSchema } from "../../domain/characters/NPC";
import type { FriendAction } from "../../domain/relationships/RelationshipDefinition";
import { FRIEND_ACTIONS } from "../../domain/relationships/RelationshipDefinition";
import { getNPCResponse } from "../services/FamilyGeneratorService";
import { v4 as uuidv4 } from "uuid";

export interface FriendActionResult {
  success: boolean;
  responseKey: string;
  affinityDelta: number;
  newState: GameState;
}

const ACTION_TITLES: Record<FriendAction, string> = {
  talk: "Conversa entre amigos",
  play: "Tempo de lazer juntos",
  study_together: "Estudo em conjunto",
  invite_club: "Convite para um grupo",
  help: "Ajuda a uma pessoa próxima",
  apologize: "Pedido de desculpas",
  defend: "Defesa de um amigo",
  ignore: "Distanciamento",
  end_friendship: "Fim de uma amizade",
};

export function friendshipStage(affinity: number): {
  label: string;
  nextAt?: number;
} {
  if (affinity < 0) return { label: "Relação difícil", nextAt: 0 };
  if (affinity < 20) return { label: "Conhecido", nextAt: 20 };
  if (affinity < 45) return { label: "Colega", nextAt: 45 };
  if (affinity < 70) return { label: "Amigo", nextAt: 70 };
  if (affinity < 90) return { label: "Amigo próximo", nextAt: 90 };
  return { label: "Melhor amizade" };
}

export function performFriendAction(
  state: GameState,
  npc: NPC,
  action: FriendAction,
): FriendActionResult {
  const definition = FRIEND_ACTIONS.find((item) => item.id === action);
  if (!definition || state.character.attributes.energy < definition.energyCost)
    return {
      success: false,
      responseKey: "friend.action.no_energy",
      affinityDelta: 0,
      newState: state,
    };
  const alreadyInteractedToday = npc.memories.some(
    (memory) =>
      memory.eventId.startsWith("friend.action.") &&
      memory.occurredAt.year === state.simulation.currentDate.year &&
      memory.occurredAt.month === state.simulation.currentDate.month &&
      memory.occurredAt.day === state.simulation.currentDate.day,
  );
  if (alreadyInteractedToday)
    return {
      success: false,
      responseKey:
        "Você já passou tempo com esta pessoa hoje. Avance o tempo para criar uma nova lembrança.",
      affinityDelta: 0,
      newState: state,
    };
  const response = getNPCResponse(npc, action, {
    currentAge: state.simulation.exactAge.years,
    eraId: state.eraId,
    currentDate: state.simulation.currentDate,
  });
  const newAffinity = Math.max(
    -100,
    Math.min(100, npc.affinity + response.affinityDelta),
  );

  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "relationship",
    titleKey: ACTION_TITLES[action],
    descriptionKey: response.text,
    metadata: { npcId: npc.id, action, affinityDelta: response.affinityDelta },
  };

  return {
    success: true,
    responseKey: response.text,
    affinityDelta: response.affinityDelta,
    newState: {
      ...state,
      npcs: state.npcs.map((existing) =>
        existing.id === npc.id
          ? {
              ...existing,
              affinity: newAffinity,
              memories: [
                ...existing.memories,
                {
                  eventId: `friend.action.${action}`,
                  sentiment:
                    response.affinityDelta > 0
                      ? "positive"
                      : response.affinityDelta < 0
                        ? "negative"
                        : "neutral",
                  occurredAt: { ...state.simulation.currentDate },
                },
              ],
            }
          : existing,
      ),
      character: {
        ...state.character,
        attributes: {
          ...state.character.attributes,
          energy: Math.max(
            0,
            state.character.attributes.energy - definition.energyCost,
          ),
          happiness: Math.max(
            0,
            Math.min(
              100,
              state.character.attributes.happiness +
                Math.sign(response.affinityDelta),
            ),
          ),
        },
      },
      relationships: {
        ...state.relationships,
        friends:
          action === "end_friendship"
            ? state.relationships.friends.filter((id) => id !== npc.id)
            : newAffinity >= 45 && !state.relationships.friends.includes(npc.id)
              ? [...state.relationships.friends, npc.id]
              : state.relationships.friends,
        records: state.relationships.records.map((record) =>
          record.npcId === npc.id
            ? {
                ...record,
                type:
                  newAffinity >= 90
                    ? "best_friend"
                    : newAffinity >= 45
                      ? "friend"
                      : record.type,
                affinity: newAffinity,
                lastInteraction: { ...state.simulation.currentDate },
                isActive: action === "end_friendship" ? false : record.isActive,
              }
            : record,
        ),
      },
      timeline: [...state.timeline, timelineEntry],
    },
  };
}

export function addFriendFromSchool(state: GameState, npc: NPC): GameState {
  const persistentNpc = NPCSchema.parse(npc);
  // School friends persist after graduation — stored in relationships
  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "relationship",
    titleKey: "timeline.new_friend",
    descriptionKey: "timeline.new_friend.desc",
    metadata: {
      npcId: npc.id,
      name: `${npc.name} ${npc.surname}`,
      origin: "school",
    },
  };
  return {
    ...state,
    npcs: state.npcs.some((existing) => existing.id === npc.id)
      ? state.npcs
      : [...state.npcs, persistentNpc],
    relationships: {
      ...state.relationships,
      friends: [...state.relationships.friends, npc.id],
      records: [
        ...state.relationships.records,
        {
          npcId: npc.id,
          type: "friend",
          affinity: npc.affinity,
          metAt: { ...state.simulation.currentDate },
          isActive: true,
          lastInteraction: { ...state.simulation.currentDate },
          origin: "school",
        },
      ],
    },
    contacts: state.contacts.some((contact) => contact.npcId === npc.id)
      ? state.contacts
      : [
          ...state.contacts,
          {
            npcId: npc.id,
            areas: ["school"],
            strength: Math.max(1, npc.affinity),
          },
        ],
    timeline: [...state.timeline, timelineEntry],
  };
}
