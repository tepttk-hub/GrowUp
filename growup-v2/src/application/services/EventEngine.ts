import type {
  GameState,
  PendingEvent,
  EventChoice,
} from "../../domain/GameState";
import type { EventDefinition } from "../../domain/events/EventDefinition";
import { v4 as uuidv4 } from "uuid";
import { addMonths, compareDates } from "../../domain/time/SimulationDate";
import type { ReputationContext } from "../../domain/GameState";
import { applyNarrativeWorldEffects } from "./NarrativeEffectsService";
import { applyBalanceDelta } from "../../domain/finances/FinanceRules";
import { presentEvent } from "./EventNarrationService";
import { applyEventMasteryAchievement } from "./EventMasteryService";
import { createLifeMemory, hasMemoryTag } from "./LifeMemoryService";
import { getNarrativeWeight } from "./EventDirectorService";

export interface EventEngineResult {
  triggered: boolean;
  newState: GameState;
  diagnostics: {
    totalLoaded: number;
    eligible: number;
    rejectedAge: number;
    rejectedEra: number;
    rejectedMode: number;
    rejectedCountry: number;
    rejectedRequirements: number;
    rejectedSeen: number;
    chosen?: string;
  };
}

export function getEligibleEvents(
  events: EventDefinition[],
  state: GameState,
): {
  eligible: EventDefinition[];
  rejections: {
    age: number;
    era: number;
    mode: number;
    country: number;
    requirements: number;
    seen: number;
  };
} {
  let rejectedAge = 0;
  let rejectedEra = 0;
  let rejectedMode = 0;
  let rejectedCountry = 0;
  let rejectedRequirements = 0;
  let rejectedSeen = 0;

  const currentAge = state.simulation.exactAge.years;
  const eraId = state.eraId ?? "";
  const modeId = state.modeId;
  const repeatCooldownMonths = {
    muito_comum: 1,
    comum: 3,
    incomum: 6,
    raro: 12,
    muito_raro: 24,
  } as const;

  const eligible = events.filter((evt) => {
    // The bulk contemporary database is written for autonomous adolescents/adults.
    // Infants and children use curated events whose choices match their development.
    if (evt.id.startsWith("contemporary_") && currentAge < 13) {
      rejectedAge++;
      return false;
    }
    if (
      eraId === "stone_age" &&
      [
        "escola",
        "universidade",
        "carreira",
        "negocios",
        "tecnologia",
        "fama",
      ].includes(evt.category)
    ) {
      rejectedEra++;
      return false;
    }
    // Age filter
    if (currentAge < evt.minimumAge || currentAge > evt.maximumAge) {
      rejectedAge++;
      return false;
    }

    // Era filter (empty array = all eras)
    if (evt.eraIds.length > 0 && !evt.eraIds.includes(eraId)) {
      rejectedEra++;
      return false;
    }

    // Mode filter (empty array = all modes)
    if (evt.modeIds.length > 0 && !evt.modeIds.includes(modeId)) {
      rejectedMode++;
      return false;
    }

    if (
      evt.countryIds.length > 0 &&
      !evt.countryIds.includes(state.character.countryId)
    ) {
      rejectedCountry++;
      return false;
    }

    const requirements = evt.requirements;
    const classRank = { poor: 0, middle: 1, wealthy: 2, nobility: 3 } as const;
    const failsRequirements =
      (requirements.minYear !== undefined &&
        state.simulation.currentDate.year < requirements.minYear) ||
      (requirements.maxYear !== undefined &&
        state.simulation.currentDate.year > requirements.maxYear) ||
      (requirements.jobIds?.length &&
        (!state.career.jobId ||
          !requirements.jobIds.includes(state.career.jobId))) ||
      (requirements.cityIds?.length &&
        !requirements.cityIds.includes(
          state.migration?.currentCityId ?? state.character.birthCityId ?? "",
        )) ||
      (requirements.currentCourseIds?.length &&
        !requirements.currentCourseIds.includes(
          state.education.currentCourseId ?? "",
        )) ||
      (requirements.minNpcAffinity &&
        !state.npcs.some(
          (npc) =>
            npc.id === requirements.minNpcAffinity!.npcId &&
            npc.status === "alive" &&
            npc.affinity >= requirements.minNpcAffinity!.value,
        )) ||
      (requirements.eraIds?.length && !requirements.eraIds.includes(eraId)) ||
      (requirements.minSocialClass &&
        classRank[state.character.socialClass] <
          classRank[requirements.minSocialClass]) ||
      requirements.requiredEventIds?.some(
        (id) => !state.seenEventIds.includes(id),
      ) ||
      requirements.blockedEventIds?.some((id) =>
        state.seenEventIds.includes(id),
      ) ||
      (requirements.employed != null &&
        requirements.employed !== Boolean(state.career.jobId)) ||
      (requirements.studying != null &&
        requirements.studying !== state.education.isEnrolled) ||
      (requirements.educationLevels?.length &&
        !requirements.educationLevels.includes(state.education.level)) ||
      requirements.blockedJobIds?.includes(state.career.jobId ?? "") ||
      (requirements.relationshipRequired != null &&
        requirements.relationshipRequired !==
          Boolean(state.relationships.romanticPartnerId)) ||
      (requirements.childrenRequired === true &&
        !state.family.members.some((member) => member.relation === "child")) ||
      (requirements.childrenRequired === false &&
        state.family.members.some((member) => member.relation === "child")) ||
      (requirements.minMoney != null &&
        state.finances.balance < requirements.minMoney) ||
      (requirements.minCareerPerformance != null &&
        state.career.performance < requirements.minCareerPerformance) ||
      requirements.requiredFlags?.some(
        (flag) => !state.eventFlags.includes(flag),
      ) ||
      requirements.blockedFlags?.some((flag) =>
        state.eventFlags.includes(flag),
      ) ||
      requirements.npcIds?.some(
        (id) =>
          !state.npcs.some((npc) => npc.id === id && npc.status === "alive"),
      ) ||
      (requirements.minContactStrength &&
        !state.contacts.some(
          (contact) =>
            contact.areas.includes(requirements.minContactStrength!.area) &&
            contact.strength >= requirements.minContactStrength!.value,
        )) ||
      (requirements.minReputations &&
        Object.entries(requirements.minReputations).some(
          ([context, value]) =>
            state.reputations[context as ReputationContext] < value,
        )) ||
      (requirements.minTalents &&
        Object.entries(requirements.minTalents).some(
          ([talent, value]) => (state.talents[talent] ?? 0) < value,
        )) ||
      requirements.availableTechnologies?.some(
        (technology) => !state.world.availableTechnologies.includes(technology),
      ) ||
      requirements.dreamIds?.some(
        (id) =>
          !state.narrative.dreams.some(
            (dream) => dream.id === id && dream.status === "active",
          ),
      ) ||
      requirements.requiredMemoryTags?.some(
        (tag) => !hasMemoryTag(state, tag),
      ) ||
      requirements.blockedMemoryTags?.some((tag) => hasMemoryTag(state, tag));

    if (failsRequirements) {
      rejectedRequirements++;
      return false;
    }

    // Seen filter (non-repeatable)
    if (!evt.repeatable && state.seenEventIds.includes(evt.id)) {
      rejectedSeen++;
      return false;
    }
    if (evt.repeatable) {
      const lastOccurrence = [...state.timeline]
        .reverse()
        .find((entry) => entry.metadata?.eventId === evt.id);
      if (lastOccurrence) {
        const elapsedMonths =
          (state.simulation.currentDate.year - lastOccurrence.occurredAt.year) *
            12 +
          state.simulation.currentDate.month -
          lastOccurrence.occurredAt.month;
        if (elapsedMonths < repeatCooldownMonths[evt.frequency]) {
          rejectedSeen++;
          return false;
        }
      }
    }

    return true;
  });

  return {
    eligible,
    rejections: {
      age: rejectedAge,
      era: rejectedEra,
      mode: rejectedMode,
      country: rejectedCountry,
      requirements: rejectedRequirements,
      seen: rejectedSeen,
    },
  };
}

export function pickAndTriggerEvent(
  events: EventDefinition[],
  state: GameState,
  randomSource: () => number = Math.random,
): EventEngineResult {
  if (state.pendingEvent) {
    return {
      triggered: false,
      newState: state,
      diagnostics: {
        totalLoaded: events.length,
        eligible: 0,
        rejectedAge: 0,
        rejectedEra: 0,
        rejectedMode: 0,
        rejectedCountry: 0,
        rejectedRequirements: 0,
        rejectedSeen: 0,
      },
    };
  }

  const { eligible, rejections } = getEligibleEvents(events, state);

  if (eligible.length === 0) {
    return {
      triggered: false,
      newState: state,
      diagnostics: {
        totalLoaded: events.length,
        eligible: 0,
        rejectedAge: rejections.age,
        rejectedEra: rejections.era,
        rejectedMode: rejections.mode,
        rejectedCountry: rejections.country,
        rejectedRequirements: rejections.requirements,
        rejectedSeen: rejections.seen,
      },
    };
  }

  // Procedural catalogs keep age/era coverage, but should never drown out a
  // concrete authored scene. They enter the draw only when no curated event
  // is currently eligible.
  const curated = eligible.filter(
    (event) =>
      !event.id.startsWith("historical_") &&
      !event.id.startsWith("contemporary_"),
  );
  const selectionPool = curated.length > 0 ? curated : eligible;

  // Weighted random selection
  const weightedPool = selectionPool.map((event) => ({
    event,
    weight: getNarrativeWeight(event, state),
  }));
  const totalWeight = weightedPool.reduce((sum, item) => sum + item.weight, 0);
  let random = randomSource() * totalWeight;
  let chosen = weightedPool[0]!.event;
  for (const item of weightedPool) {
    random -= item.weight;
    if (random <= 0) {
      chosen = item.event;
      break;
    }
  }

  const presentation = presentEvent(chosen, state);
  const pendingEvent: PendingEvent = {
    eventId: chosen.id,
    titleKey: presentation.titleKey,
    descriptionKey: presentation.descriptionKey,
    tone: chosen.tone,
    category: chosen.category,
    importance: chosen.importance,
    frequency: chosen.frequency,
    choices: presentation.choices.map((c) => ({
      id: c.id,
      textKey: c.textKey,
      consequences: c.consequences,
      flagsAdd: c.flagsAdd,
      flagsRemove: c.flagsRemove,
      futureEvent: c.futureEvent,
      worldEffects: c.worldEffects,
    })),
    triggeredAt: { ...state.simulation.currentDate },
  };

  return {
    triggered: true,
    newState: { ...state, pendingEvent },
    diagnostics: {
      totalLoaded: events.length,
      eligible: eligible.length,
      rejectedAge: rejections.age,
      rejectedEra: rejections.era,
      rejectedMode: rejections.mode,
      rejectedCountry: rejections.country,
      rejectedRequirements: rejections.requirements,
      rejectedSeen: rejections.seen,
      chosen: chosen.id,
    },
  };
}

export function resolveEventChoice(
  state: GameState,
  choiceId: string,
): GameState {
  const evt = state.pendingEvent;
  if (!evt) return state;

  const choice: EventChoice | undefined = evt.choices.find(
    (c) => c.id === choiceId,
  );
  if (!choice) return state;

  // Apply consequences exactly once
  const attrs = { ...state.character.attributes };
  const { consequences } = choice;

  if (consequences.health !== undefined)
    attrs.health = Math.max(
      0,
      Math.min(100, attrs.health + consequences.health),
    );
  if (consequences.happiness !== undefined)
    attrs.happiness = Math.max(
      0,
      Math.min(100, attrs.happiness + consequences.happiness),
    );
  if (consequences.intelligence !== undefined)
    attrs.intelligence = Math.max(
      0,
      Math.min(100, attrs.intelligence + consequences.intelligence),
    );
  if (consequences.looks !== undefined)
    attrs.looks = Math.max(0, Math.min(100, attrs.looks + consequences.looks));
  if (consequences.fame !== undefined)
    attrs.fame = Math.max(0, Math.min(100, attrs.fame + consequences.fame));
  const boundedAttributes = [
    "energy",
    "stress",
    "discipline",
    "reputation",
    "morality",
    "confidence",
  ] as const;
  for (const key of boundedAttributes) {
    const delta = consequences[key];
    if (delta !== undefined)
      attrs[key] = Math.max(0, Math.min(100, attrs[key] + delta));
  }

  let balance = state.finances.balance;
  if (consequences.money !== undefined) {
    balance = applyBalanceDelta(
      balance,
      consequences.money,
      state.simulation.exactAge.years,
    );
  }

  const career = { ...state.career };
  if (consequences.career !== undefined)
    career.performance = Math.max(
      0,
      Math.min(100, career.performance + consequences.career),
    );
  if (consequences.professionalExperience !== undefined)
    career.experience = Math.max(
      0,
      career.experience + consequences.professionalExperience,
    );
  const education = { ...state.education };
  if (consequences.schoolPerformance !== undefined)
    education.performance = Math.max(
      0,
      Math.min(100, education.performance + consequences.schoolPerformance),
    );
  const relationships = { ...state.relationships };
  if (consequences.relationship !== undefined)
    relationships.romanticAffinity = Math.max(
      0,
      Math.min(100, relationships.romanticAffinity + consequences.relationship),
    );
  if (consequences.friendship !== undefined)
    relationships.friendshipAffinity = Math.max(
      0,
      Math.min(100, relationships.friendshipAffinity + consequences.friendship),
    );
  if (consequences.familyRelationship !== undefined)
    relationships.familyAffinity = Math.max(
      0,
      Math.min(
        100,
        relationships.familyAffinity + consequences.familyRelationship,
      ),
    );
  const reputationContext: ReputationContext =
    evt.category === "carreira"
      ? "professional"
      : evt.category === "escola" || evt.category === "universidade"
        ? "academic"
        : evt.category === "familia" || evt.category === "relacionamentos"
          ? "family"
          : evt.category === "tecnologia"
            ? "online"
            : evt.category === "esportes"
              ? "sports"
              : evt.category === "fama" || evt.category === "sociedade"
                ? "public"
                : "social";
  const reputations = { ...state.reputations };
  if (consequences.reputation !== undefined)
    reputations[reputationContext] = Math.max(
      -100,
      Math.min(100, reputations[reputationContext] + consequences.reputation),
    );
  const talents = { ...state.talents };
  Object.entries(consequences.talents ?? {}).forEach(([talent, delta]) => {
    talents[talent] = Math.max(
      0,
      Math.min(100, (talents[talent] ?? 0) + delta),
    );
  });
  const skills = { ...state.skills.skills };
  Object.entries(consequences.skills ?? {}).forEach(([skill, delta]) => {
    const current = skills[skill] ?? { level: 0, xp: 0 };
    skills[skill] = {
      ...current,
      level: Math.max(0, Math.min(100, current.level + delta)),
    };
  });

  const status =
    consequences.isFatal || attrs.health <= 0 ? "dead" : state.status;

  // Record in timeline
  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...evt.triggeredAt },
    category: "event",
    titleKey: evt.titleKey,
    descriptionKey: `${choice.textKey}`,
    metadata: { eventId: evt.eventId, choiceId, eventCategory: evt.category },
  };

  const newSeenEventIds = state.seenEventIds.includes(evt.eventId)
    ? state.seenEventIds
    : [...state.seenEventIds, evt.eventId];

  const flags = new Set(state.eventFlags);
  choice.flagsAdd?.forEach((flag) => flags.add(flag));
  choice.flagsRemove?.forEach((flag) => flags.delete(flag));
  const scheduledEvents = [...state.scheduledEvents];
  if (choice.futureEvent && Math.random() * 100 < choice.futureEvent.chance) {
    const delayRange =
      choice.futureEvent.delayMonthsMax - choice.futureEvent.delayMonthsMin;
    const delay =
      choice.futureEvent.delayMonthsMin +
      Math.floor(Math.random() * (delayRange + 1));
    scheduledEvents.push({
      eventId: choice.futureEvent.eventId,
      dueAt: addMonths(evt.triggeredAt, delay),
    });
  }
  const shouldRemember =
    evt.importance === "alta" ||
    evt.importance === "critica" ||
    Boolean(choice.futureEvent);
  const memories = shouldRemember
    ? [
        ...state.narrative.memories,
        createLifeMemory(state, {
          category: evt.category ?? "event",
          importance: evt.importance ?? "media",
          description: evt.titleKey,
          consequence: choice.textKey,
          emotion:
            consequences.happiness && consequences.happiness > 0
              ? "alegria"
              : consequences.happiness && consequences.happiness < 0
                ? "tristeza"
                : "neutra",
          permanent: evt.importance === "critica",
          sourceEventId: evt.eventId,
          tags: [
            evt.category ?? "event",
            ...newSeenEventIds.slice(-3),
            ...(choice.flagsAdd ?? []),
          ],
          strength:
            evt.importance === "critica"
              ? 100
              : evt.importance === "alta"
                ? 75
                : 50,
        }),
      ]
    : state.narrative.memories;

  const died = status === "dead";
  const deathDescription = consequences.isFatal
    ? "Uma decisão fatal encerrou sua vida."
    : "Sua saúde chegou a zero e sua vida chegou ao fim.";
  const resolvedState: GameState = {
    ...state,
    character: { ...state.character, attributes: attrs },
    finances: { ...state.finances, balance },
    career,
    education,
    relationships,
    skills: { skills },
    talents,
    development: Object.keys(consequences.talents ?? {}).length
      ? {
          ...state.development,
          butterflyMoments: [
            ...state.development.butterflyMoments,
            {
              eventId: evt.eventId,
              choiceId,
              occurredAt: { ...evt.triggeredAt },
              effects: { ...(consequences.talents ?? {}) },
            },
          ],
        }
      : state.development,
    reputations,
    narrative: { ...state.narrative, memories },
    timeline: [...state.timeline, timelineEntry],
    seenEventIds: newSeenEventIds,
    eventFlags: [...flags],
    scheduledEvents,
    pendingEvent: undefined,
    status,
    lifeEnd: died
      ? {
          date: { ...evt.triggeredAt },
          age: state.simulation.exactAge.years,
          cause: "event",
          description: deathDescription,
        }
      : state.lifeEnd,
  };
  return applyEventMasteryAchievement(
    applyNarrativeWorldEffects(
      resolvedState,
      choice,
      evt.eventId,
      evt.category ?? "event",
      evt.importance ?? "media",
    ),
  );
}

export function triggerScheduledEvent(
  events: EventDefinition[],
  state: GameState,
): EventEngineResult | undefined {
  const due = state.scheduledEvents.find(
    (item) => compareDates(item.dueAt, state.simulation.currentDate) <= 0,
  );
  if (!due || state.pendingEvent) return undefined;
  const event = events.find((item) => item.id === due.eventId);
  const cleanState = {
    ...state,
    scheduledEvents: state.scheduledEvents.filter((item) => item !== due),
  };
  if (!event) {
    return {
      triggered: false,
      newState: cleanState,
      diagnostics: {
        totalLoaded: events.length,
        eligible: 0,
        rejectedAge: 0,
        rejectedEra: 0,
        rejectedMode: 0,
        rejectedCountry: 0,
        rejectedRequirements: 1,
        rejectedSeen: 0,
      },
    };
  }
  if (state.simulation.exactAge.years < event.minimumAge) {
    const waitingState = {
      ...cleanState,
      scheduledEvents: [
        ...cleanState.scheduledEvents,
        { ...due, dueAt: addMonths(state.simulation.currentDate, 1) },
      ],
    };
    return {
      triggered: false,
      newState: waitingState,
      diagnostics: {
        totalLoaded: events.length,
        eligible: 0,
        rejectedAge: 1,
        rejectedEra: 0,
        rejectedMode: 0,
        rejectedCountry: 0,
        rejectedRequirements: 0,
        rejectedSeen: 0,
      },
    };
  }
  return pickAndTriggerEvent([event], cleanState);
}
