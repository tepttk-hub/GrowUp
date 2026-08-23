import { describe, it, expect } from "vitest";
import {
  getEducationModel,
  getAgeStage,
  EDUCATION_MODELS,
} from "../domain/education/EducationDefinition";
import {
  enrollInEducation,
  getAvailableActivitiesForAge,
  changeEducationCourse,
  joinEducationClub,
  practiceEducationClub,
  isActivityAllowedByAge,
  leaveEducation,
  simulateEducationProgress,
  skipSchoolDay,
  studyAtSchool,
  takeAnnualExam,
} from "../application/services/EducationService";
import { startNewLife } from "../application/services/NewLifeService";
import { canApplyForJob } from "../application/services/CareerService";
import { JOBS_SEED } from "../data/careers/jobs-seed";

function stateWithAge(age: number, eraId = "contemporary_age") {
  const state = startNewLife({ modeId: "normal", eraId, birthYear: 1990 });
  return {
    ...state,
    eraId,
    simulation: {
      ...state.simulation,
      exactAge: { years: age, months: 0, days: 0 },
    },
  };
}

describe("Education System", () => {
  it("creates a short, playable school route into professional football", () => {
    const base = stateWithAge(10);
    const enrolled = enrollInEducation(base).newState!;
    let player = joinEducationClub(enrolled, "sports").newState!;
    for (let day = 1; day <= 3; day++) {
      player = { ...player, simulation: { ...player.simulation, dayOfSimulation: day } };
      player = practiceEducationClub(player, "sports").newState!;
    }
    player = { ...player, simulation: { ...player.simulation, exactAge: { years: 16, months: 0, days: 0 } } };
    const football = JOBS_SEED.find(job => job.id === "football_player")!;
    expect(player.skills.skills.athleticism?.level).toBeGreaterThanOrEqual(6);
    expect(player.talents.football).toBeGreaterThanOrEqual(6);
    expect(canApplyForJob(football, player).canApply).toBe(true);
  });
  it("returns modern model for contemporary_age", () => {
    const model = getEducationModel("contemporary_age");
    expect(model.id).toBe("modern");
  });

  it("returns medieval model for middle_ages", () => {
    const model = getEducationModel("middle_ages");
    expect(model.id).toBe("medieval");
  });

  it("infants (age 0-3) have no activities", () => {
    const model = EDUCATION_MODELS.modern;
    const stage = getAgeStage(model, 2);
    expect(stage.isAutomatic).toBe(true);
    expect(stage.activities).toHaveLength(0);
  });

  it("ages 4-5 have play activities", () => {
    const state = stateWithAge(5);
    const activities = getAvailableActivitiesForAge(state);
    expect(activities).toContain("play");
  });

  it("ages 9-12 have team_sports", () => {
    const state = stateWithAge(10);
    const activities = getAvailableActivitiesForAge(state);
    expect(activities).toContain("team_sports");
  });

  it("reading not available before age 6", () => {
    const state = stateWithAge(5);
    const result = isActivityAllowedByAge("reading", state);
    expect(result.allowed).toBe(false);
  });

  it("reading available at age 6", () => {
    const state = stateWithAge(6);
    const activities = getAvailableActivitiesForAge(state);
    expect(activities).toContain("reading");
  });

  it("medieval era has religious_reading not team_sports", () => {
    const state = stateWithAge(10, "middle_ages");
    const activities = getAvailableActivitiesForAge(state);
    expect(activities).toContain("religious_reading");
    expect(activities).not.toContain("team_sports");
  });

  it("lock reason explains why activity is blocked", () => {
    const state = stateWithAge(4);
    const result = isActivityAllowedByAge("team_sports", state);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBeTruthy();
  });

  it("enrolls a school-age character in the matching level", () => {
    const result = enrollInEducation(stateWithAge(14));
    expect(result.success).toBe(true);
    expect(result.newState?.education).toMatchObject({
      isEnrolled: true,
      level: "secondary",
      progress: 0,
    });
  });

  it("blocks formal enrollment before age 4", () => {
    const result = enrollInEducation(stateWithAge(3));
    expect(result.success).toBe(false);
    expect(result.reason).toBe("edu.too_young");
  });

  it("supports early-childhood enrollment at ages 4 and 5", () => {
    expect(enrollInEducation(stateWithAge(5)).newState?.education.level).toBe(
      "early_childhood",
    );
  });

  it("studying consumes energy and raises educational progress", () => {
    const enrolled = enrollInEducation(stateWithAge(16)).newState!;
    const result = studyAtSchool(enrolled);
    expect(result.success).toBe(true);
    expect(result.newState?.education.progress).toBeGreaterThan(0);
    expect(result.newState?.character.attributes.energy).toBeLessThan(
      enrolled.character.attributes.energy,
    );
    expect(result.newState?.timeline.at(-1)?.category).toBe("education");
  });

  it("allows a student to leave education", () => {
    const enrolled = enrollInEducation(
      stateWithAge(18),
      "computer_science",
    ).newState!;
    expect(leaveEducation(enrolled).newState?.education.isEnrolled).toBe(false);
  });

  it("requires an adult student to choose a course", () => {
    expect(enrollInEducation(stateWithAge(18)).reason).toContain(
      "Escolha um curso",
    );
    expect(
      enrollInEducation(stateWithAge(18), "medicine").newState?.education
        .currentCourseId,
    ).toBe("medicine");
  });

  it("allows a university course to progress and graduate through elapsed time", () => {
    const enrolled = enrollInEducation(
      stateWithAge(18),
      "computer_science",
    ).newState!;
    const graduated = simulateEducationProgress(
      {
        ...enrolled,
        education: { ...enrolled.education, progress: 99.9, performance: 80 },
        routine: { ...enrolled.routine, study: 30 },
      },
      30,
    );
    expect(graduated.education.isEnrolled).toBe(false);
    expect(graduated.education.completedCourseIds).toContain("computer_science");
    expect(graduated.timeline.at(-1)?.titleKey).toContain("Formatura");
    expect(graduated.skills.skills.programming?.level).toBeGreaterThan(0);
  });

  it("makes a medicine graduate academically eligible for the medical career", () => {
    const enrolled = enrollInEducation(stateWithAge(18), "medicine").newState!;
    const graduated = simulateEducationProgress(
      { ...enrolled, routine: { ...enrolled.routine, study: 40 }, education: { ...enrolled.education, performance: 90 } },
      365 * 8,
    );
    expect(graduated.education.completedCourseIds).toContain("medicine");
    expect(graduated.skills.skills.science?.level).toBeGreaterThanOrEqual(70);
    expect(graduated.skills.skills.healing?.level).toBeGreaterThanOrEqual(50);
  });

  it("supports clubs and course changes without granting free graduation", () => {
    const enrolled = enrollInEducation(stateWithAge(18), "computer_science").newState!;
    const club = joinEducationClub(enrolled, 'science');
    expect(club.success).toBe(true);
    expect(club.newState?.education.clubIds).toContain('science');
    const changed = changeEducationCourse({ ...club.newState!, education: { ...club.newState!.education, progress: 60 } }, 'business');
    expect(changed.success).toBe(true);
    expect(changed.newState?.education.currentCourseId).toBe('business');
    expect(changed.newState?.education.progress).toBeLessThanOrEqual(20);
  });

  it("does not allow study sessions to be spammed without time passing", () => {
    const enrolled = enrollInEducation(stateWithAge(10)).newState!;
    const first = studyAtSchool(enrolled);
    expect(first.success).toBe(true);
    expect(studyAtSchool(first.newState!).success).toBe(false);
    expect(first.newState?.education.attendanceDays).toBe(1);
    expect(skipSchoolDay(first.newState!).success).toBe(false);
  });

  it("records absences and allows repeated poor exams to cause academic setbacks", () => {
    const enrolled = enrollInEducation(stateWithAge(10)).newState!;
    const absent = skipSchoolDay(enrolled).newState!;
    expect(absent.education.absenceDays).toBe(1);
    expect(absent.education.performance).toBeLessThan(enrolled.education.performance);
    const examState = { ...absent, education: { ...absent.education, lastExamYear: undefined, failedYears: 1, progress: 50, performance: 0 }, character: { ...absent.character, attributes: { ...absent.character.attributes, intelligence: 0, discipline: 0, confidence: 0 } } };
    const failed = takeAnnualExam(examState, 'prepared', () => 0).newState!;
    expect(failed.education.failedYears).toBe(2);
    expect(failed.education.progress).toBeLessThan(50);
  });
});
