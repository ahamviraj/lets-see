import type {
  CalibratedSkillResult,
  CuratedRoleId,
  QuizCalibrationSummary,
  QuizQuestion,
  RatedSkill,
  SkillLevel,
} from "@/types/career";
import { CURATED_ROLE_BANK } from "@/data/curatedBank";

const LEVEL_RANK: Record<SkillLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function rankToLevel(rank: number): SkillLevel {
  if (rank >= 3) return "Advanced";
  if (rank === 2) return "Intermediate";
  return "Beginner";
}

function findMatchingSelfSkill(
  questionSkill: string,
  selfSkills: RatedSkill[]
): RatedSkill | undefined {
  const qLower = questionSkill.toLowerCase();
  return selfSkills.find((s) => {
    const sLower = s.name.toLowerCase();
    return (
      qLower === sLower ||
      qLower.includes(sLower) ||
      sLower.includes(qLower) ||
      (sLower.includes("math") && qLower.includes("stat")) ||
      (sLower.includes("javascript") && qLower.includes("javascript")) ||
      (sLower.includes("sql") && qLower.includes("sql")) ||
      (sLower.includes("react") && qLower.includes("react"))
    );
  });
}

export function calibrateQuizResults(params: {
  roleId: CuratedRoleId;
  selfSkills: RatedSkill[];
  answers: Record<string, number>;
  skipped?: boolean;
}): QuizCalibrationSummary {
  const bank = CURATED_ROLE_BANK[params.roleId];
  const questions: QuizQuestion[] = bank.quiz;

  if (params.skipped) {
    const calibratedSkills: CalibratedSkillResult[] = params.selfSkills.map(
      (s) => ({
        skill: s.name,
        selfLevel: s.level,
        quizCorrect: 0,
        quizTotal: 0,
        calibratedLevel: s.level,
        why: `Quiz skipped — keeping your self-rated ${s.level} level for ${s.name}.`,
      })
    );
    return {
      skipped: true,
      totalCorrect: 0,
      totalQuestions: questions.length,
      answers: {},
      calibratedSkills,
      overallWhy:
        "Diagnostic quiz was skipped, so your gap analysis relies strictly on your self-rated skill levels.",
    };
  }

  // Group questions by skill tag
  const grouped = new Map<
    string,
    { correct: number; total: number }
  >();
  let totalCorrect = 0;

  for (const q of questions) {
    const chosen = params.answers[q.id];
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) totalCorrect += 1;

    const current = grouped.get(q.skill) ?? { correct: 0, total: 0 };
    current.total += 1;
    if (isCorrect) current.correct += 1;
    grouped.set(q.skill, current);
  }

  const calibratedSkills: CalibratedSkillResult[] = [];

  for (const [skillName, stats] of grouped.entries()) {
    const matched = findMatchingSelfSkill(skillName, params.selfSkills);
    const selfLevel: SkillLevel | "Not Listed" = matched
      ? matched.level
      : "Not Listed";
    const accuracy = stats.total > 0 ? stats.correct / stats.total : 0;

    let calibratedLevel: SkillLevel;
    let why: string;

    if (!matched) {
      calibratedLevel = accuracy >= 0.8 ? "Intermediate" : "Beginner";
      why =
        accuracy >= 0.8
          ? `You didn't list ${skillName}, yet scored ${stats.correct}/${stats.total} on the check — calibrated as Intermediate.`
          : `Scored ${stats.correct}/${stats.total} on ${skillName} (not listed in profile) — calibrated as Beginner.`;
    } else {
      const selfRank = LEVEL_RANK[matched.level];
      if (accuracy === 1 && selfRank < 3) {
        calibratedLevel = rankToLevel(selfRank + 1);
        why = `You rated ${matched.name} as ${matched.level} and scored ${stats.correct}/${stats.total} — bumped up to ${calibratedLevel}.`;
      } else if (accuracy < 0.5 && selfRank > 1) {
        calibratedLevel = rankToLevel(selfRank - 1);
        why = `You rated ${matched.name} as ${matched.level} but got ${stats.correct}/${stats.total} right, so we calibrate it to ${calibratedLevel} to solidify core concepts.`;
      } else if (accuracy >= 0.5 && accuracy < 1 && selfRank === 3) {
        calibratedLevel = "Intermediate";
        why = `You rated ${matched.name} as Advanced and scored ${stats.correct}/${stats.total} — calibrated to Intermediate for targeted polish.`;
      } else {
        calibratedLevel = matched.level;
        why = `Your ${stats.correct}/${stats.total} score aligns with your ${matched.level} self-rating on ${matched.name}.`;
      }
    }

    calibratedSkills.push({
      skill: skillName,
      selfLevel,
      quizCorrect: stats.correct,
      quizTotal: stats.total,
      calibratedLevel,
      why,
    });
  }

  const overallWhy = `Diagnostic score: ${totalCorrect}/${questions.length} on ${bank.title} checks. Calibrated ${calibratedSkills.length} tested skill areas against your self-ratings so your roadmap avoids repeating mastered basics or skipping hidden gaps.`;

  return {
    skipped: false,
    totalCorrect,
    totalQuestions: questions.length,
    answers: params.answers,
    calibratedSkills,
    overallWhy,
  };
}
