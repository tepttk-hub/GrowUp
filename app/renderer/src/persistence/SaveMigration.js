/**
 * SaveMigration.js
 * Handles data migration from legacy save files (v1 / unversioned) to v2.0.0.
 */

import { CURRENT_SAVE_VERSION, SaveData } from "./SaveData.js";

export class SaveMigration {
  static migrate(rawSave) {
    if (!rawSave) return null;

    // If already v2.0.0, return as-is
    if (rawSave.version === CURRENT_SAVE_VERSION) {
      return rawSave;
    }

    console.log(`[SaveMigration] Migrando salvamento de versão ${rawSave.version || 'v1'} para ${CURRENT_SAVE_VERSION}...`);

    let migratedState = rawSave.activeState || rawSave.gameState || rawSave;

    // Normalize character attributes if missing
    if (migratedState.character) {
      migratedState.character.attributes = {
        health: migratedState.character.health ?? migratedState.character.attributes?.health ?? 100,
        energy: migratedState.character.energy ?? migratedState.character.attributes?.energy ?? 100,
        happiness: migratedState.character.happiness ?? migratedState.character.attributes?.happiness ?? 75,
        intelligence: migratedState.character.intelligence ?? migratedState.character.attributes?.intelligence ?? 50,
        looks: migratedState.character.looks ?? migratedState.character.attributes?.looks ?? 50,
        karma: migratedState.character.karma ?? migratedState.character.attributes?.karma ?? 50
      };
    }

    // Wrap in standard v2 container
    return SaveData.createContainer(
      migratedState,
      rawSave.globalSettings || {},
      rawSave.achievements || []
    );
  }
}
