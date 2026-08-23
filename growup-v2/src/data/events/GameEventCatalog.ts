import type { EventDefinition } from "../../domain/events/EventDefinition";
import { SAMPLE_EVENTS } from "./sample-events";
import { EARLY_LIFE_EVENTS } from "./early-life-events";
import { BUTTERFLY_EVENTS } from "./butterfly-events";
import { EMERGENT_LIFE_EVENTS } from "./emergent-life-events";
import { CONTEMPORARY_EVENTS } from "./EventDatabase";
import { HISTORICAL_EVENTS } from "./HistoricalEventCatalog";
import { GROUNDED_STORY_EVENTS } from "./GroundedStoryEvents";
import { LIFE_STORY_ARCS } from './LifeStoryArcs'
import { WORLD_WAR_TWO_COUNTRY_EVENTS } from './WorldWarTwoCountryEvents'

/**
 * Single source of truth for every playable event. Keeping this list centralized
 * prevents the main menu and new-life flow from silently loading different games.
 */
export const GAME_EVENTS: EventDefinition[] = [
  ...SAMPLE_EVENTS,
  ...EARLY_LIFE_EVENTS,
  ...BUTTERFLY_EVENTS,
  ...GROUNDED_STORY_EVENTS,
  ...LIFE_STORY_ARCS,
  ...WORLD_WAR_TWO_COUNTRY_EVENTS,
  ...HISTORICAL_EVENTS,
  ...CONTEMPORARY_EVENTS,
  ...EMERGENT_LIFE_EVENTS,
];
