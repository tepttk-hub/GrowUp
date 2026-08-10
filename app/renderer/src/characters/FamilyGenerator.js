/**
 * FamilyGenerator.js
 * Generates initial procedural family members for a new life.
 */

import { NameGenerator } from "./NameGenerator.js";

export class FamilyGenerator {
  static generateFamily(character, eraId = "contemporary_age", seed = null) {
    const familyNames = [character.firstName];
    const surname = character.lastName || NameGenerator.generateSurname(eraId, seed);

    // Generate Father
    const fatherFirstName = NameGenerator.generateFirstName("male", eraId, familyNames, seed ? `${seed}_father` : null);
    familyNames.push(fatherFirstName);
    
    const fatherAge = 25 + Math.floor(Math.random() * 10);
    const father = {
      id: `npc_father_${Math.random().toString(36).substring(2, 7)}`,
      relation: "Pai",
      firstName: fatherFirstName,
      lastName: surname,
      gender: "male",
      age: fatherAge,
      affinity: 80 + Math.floor(Math.random() * 20),
      isAlive: true
    };

    // Generate Mother
    const motherFirstName = NameGenerator.generateFirstName("female", eraId, familyNames, seed ? `${seed}_mother` : null);
    familyNames.push(motherFirstName);

    const motherAge = fatherAge - 2 + Math.floor(Math.random() * 4);
    const mother = {
      id: `npc_mother_${Math.random().toString(36).substring(2, 7)}`,
      relation: "Mãe",
      firstName: motherFirstName,
      lastName: surname,
      gender: "female",
      age: motherAge,
      affinity: 85 + Math.floor(Math.random() * 15),
      isAlive: true
    };

    // Generate Siblings (0 to 2 siblings)
    const siblings = [];
    const numSiblings = Math.floor(Math.random() * 3);
    for (let i = 0; i < numSiblings; i++) {
      const sibGender = Math.random() > 0.5 ? "male" : "female";
      const sibFirstName = NameGenerator.generateFirstName(sibGender, eraId, familyNames, seed ? `${seed}_sib_${i}` : null);
      familyNames.push(sibFirstName);

      siblings.push({
        id: `npc_sib_${i}_${Math.random().toString(36).substring(2, 7)}`,
        relation: sibGender === "male" ? "Irmão" : "Irmã",
        firstName: sibFirstName,
        lastName: surname,
        gender: sibGender,
        age: 1 + Math.floor(Math.random() * 5),
        affinity: 60 + Math.floor(Math.random() * 30),
        isAlive: true
      });
    }

    return {
      parents: [father, mother],
      siblings,
      children: [],
      ancestors: []
    };
  }
}
