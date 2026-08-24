import { startNewLife } from "../src/application/services/NewLifeService";
import { canApplyForJob } from "../src/application/services/CareerService";
import { performActivity } from "../src/application/services/ActivityService";
import {
  applyForForeignJobOffer,
  meetNewPerson,
} from "../src/application/services/PhoneService";
import { getContextualVirtualEvents } from "../src/application/services/VirtualEventCatalog";
import { JOBS_SEED } from "../src/data/careers/jobs-seed";
import { ACTIVITIES_SEED } from "../src/data/activities/activities-seed";
import {
  enrollInEducation,
  joinEducationClub,
  practiceEducationClub,
} from "../src/application/services/EducationService";
import { refreshJobMarket } from "../src/application/services/LaborMarketService";
import { getEventTriggerProbability } from "../src/application/services/EventDirectorService";
import fs from "node:fs";
import path from "node:path";

const football = JOBS_SEED.find((job) => job.id === "football_player")!;
const teamSports = ACTIVITIES_SEED.find(
  (activity) => activity.id === "team_sports",
)!;
const countries = [
  "brazil",
  "usa",
  "uk",
  "france",
  "germany",
  "italy",
  "japan",
  "china",
  "russia",
  "spain",
  "portugal",
];
const counters: Record<string, number> = {
  lives: 0,
  footballEligibleWithoutPreparation: 0,
  footballMissingAthleticism: 0,
  footballMissingTalent: 0,
  footballVacancyVisible: 0,
  freeSportBlockedWhenInDebt: 0,
  freeSportAvailableAtZero: 0,
  foreignOfferFromBlankProfile: 0,
  phoneSocialContactAt13: 0,
  infantVirtualWorkScenario: 0,
  footballEligibleAfterSchoolRoute: 0,
  footballVisibleAfterSchoolRoute: 0,
  nonContemporaryLives: 0,
  invalidSchema: 0,
  invalidPersonality: 0,
  firstEventNotGuaranteed: 0,
  lockedCareerWithoutExplanation: 0,
};
const careersCovered = new Set<string>();
const totalLives = Number.parseInt(process.argv[2] ?? "100000", 10);
if (!Number.isFinite(totalLives) || totalLives < 1)
  throw new Error("Informe uma quantidade de vidas maior que zero.");

const seeded = (seed: number) => {
  let value = seed || 1;
  return () => (value = (value * 1664525 + 1013904223) >>> 0) / 0x100000000;
};

for (let index = 0; index < totalLives; index++) {
  const random = seeded(index + 77);
  const life = startNewLife({
    modeId: "normal",
    eraId: "contemporary_age",
    birthYear: 2000,
    countryId: countries[index % countries.length],
    gender: index % 2 ? "female" : "male",
    random,
  });
  counters.lives++;
  if (life.eraId !== "contemporary_age") counters.nonContemporaryLives++;
  if (life.schemaVersion !== 11) counters.invalidSchema++;
  if (
    Object.values(life.character.personality).some(
      (value) => !Number.isFinite(value) || value < 0 || value > 100,
    )
  )
    counters.invalidPersonality++;
  if (getEventTriggerProbability(life, 365) !== 1)
    counters.firstEventNotGuaranteed++;
  const adult = {
    ...life,
    simulation: {
      ...life.simulation,
      currentDate: { year: 2022, month: 1, day: 1 },
      exactAge: { years: 22, months: 0, days: 0 },
    },
  };
  const sampledCareer = JOBS_SEED[index % JOBS_SEED.length]!;
  careersCovered.add(sampledCareer.id);
  const sampledEligibility = canApplyForJob(sampledCareer, adult);
  if (!sampledEligibility.canApply && !sampledEligibility.reason)
    counters.lockedCareerWithoutExplanation++;
  const eligibility = canApplyForJob(football, adult);
  if (eligibility.canApply) counters.footballEligibleWithoutPreparation++;
  else if (eligibility.reason?.includes("athleticism"))
    counters.footballMissingAthleticism++;
  else if (eligibility.reason?.includes("football"))
    counters.footballMissingTalent++;
  if (
    adult.world.jobMarket.vacancies.some(
      (vacancy) => vacancy.jobId === "football_player",
    )
  )
    counters.footballVacancyVisible++;
  if (performActivity(teamSports, adult).success)
    counters.freeSportAvailableAtZero++;
  const indebted = { ...adult, finances: { ...adult.finances, balance: -500 } };
  if (!performActivity(teamSports, indebted).success)
    counters.freeSportBlockedWhenInDebt++;
  if (
    applyForForeignJobOffer(
      adult,
      adult.character.countryId === "usa" ? "brazil" : "usa",
      random,
    ).success
  )
    counters.foreignOfferFromBlankProfile++;
  const teen = {
    ...life,
    simulation: {
      ...life.simulation,
      currentDate: { year: 2013, month: 1, day: 1 },
      exactAge: { years: 13, months: 0, days: 0 },
    },
  };
  if (meetNewPerson(teen, random).success) counters.phoneSocialContactAt13++;
  if (getContextualVirtualEvents(life, 1)[0]?.category === "trabalho")
    counters.infantVirtualWorkScenario++;
  let schoolPlayer = enrollInEducation(teen).newState!;
  schoolPlayer = joinEducationClub(schoolPlayer, "sports").newState!;
  for (let day = 1; day <= 3; day++) {
    schoolPlayer = {
      ...schoolPlayer,
      simulation: { ...schoolPlayer.simulation, dayOfSimulation: day },
    };
    schoolPlayer = practiceEducationClub(schoolPlayer, "sports").newState!;
  }
  schoolPlayer = {
    ...schoolPlayer,
    simulation: {
      ...schoolPlayer.simulation,
      currentDate: { year: 2016, month: 1, day: 1 },
      exactAge: { years: 16, months: 0, days: 0 },
    },
  };
  if (canApplyForJob(football, schoolPlayer).canApply)
    counters.footballEligibleAfterSchoolRoute++;
  const market = refreshJobMarket(schoolPlayer, random);
  if (
    market.world.jobMarket.vacancies.some(
      (vacancy) => vacancy.jobId === "football_player",
    )
  )
    counters.footballVisibleAfterSchoolRoute++;
}

const result = {
  generatedAt: new Date().toISOString(),
  deterministicSeeds: `77..${totalLives + 76}`,
  scope: "Contemporary 1.0 targeted gameplay audit",
  careersCovered: careersCovered.size,
  counters,
};
const json = JSON.stringify(result, null, 2);
console.log(json);
const outputPath = process.argv[3];
if (outputPath) {
  const resolved = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, `${json}\n`, "utf8");
}
