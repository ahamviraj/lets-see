import type {
  AdjustPlanResponse,
  CareerPlanResponse,
  CuratedRoleId,
  GapSkillHave,
  GapSkillMissing,
  GapSkillPartial,
  QuizCalibrationSummary,
  RoadmapBlock,
  SkillLevel,
  StudentProfile,
} from "@/types/career";
import { CURATED_ROLE_BANK } from "@/data/curatedBank";
import { getProfileRoleLabel } from "@/data/roles";

const LEVEL_RANK: Record<SkillLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function computeWeekRanges(totalWeeks: number): { label: string; weeksCount: number }[] {
  const numBlocks = totalWeeks <= 6 ? 2 : totalWeeks <= 9 ? 3 : 4;
  const baseSize = Math.floor(totalWeeks / numBlocks);
  let remainder = totalWeeks % numBlocks;

  const ranges: { label: string; weeksCount: number }[] = [];
  let cursor = 1;
  for (let i = 0; i < numBlocks; i++) {
    const count = baseSize + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    const end = cursor + count - 1;
    ranges.push({
      label: cursor === end ? `Week ${cursor}` : `Weeks ${cursor}–${end}`,
      weeksCount: count,
    });
    cursor = end + 1;
  }
  return ranges;
}

export function clampBlockHours(
  blocks: RoadmapBlock[],
  hoursPerWeek: number
): RoadmapBlock[] {
  return blocks.map((block) => {
    const match = block.range.match(/(\d+)\D+(\d+)/);
    const single = block.range.match(/(\d+)/);
    const weeksCount = match
      ? Math.max(1, Number(match[2]) - Number(match[1]) + 1)
      : single
      ? 1
      : 3;
    const maxBudget = hoursPerWeek * weeksCount;
    const sumTasks = block.tasks.reduce((acc, t) => acc + t.estimatedHours, 0);

    if (sumTasks <= maxBudget || sumTasks === 0) {
      return {
        ...block,
        hoursPerWeek,
        totalHours: Math.min(maxBudget, sumTasks || maxBudget),
      };
    }

    const scale = maxBudget / sumTasks;
    const scaledTasks = block.tasks.map((t) => ({
      ...t,
      estimatedHours: Math.max(1, Math.round(t.estimatedHours * scale)),
    }));
    const adjustedTotal = scaledTasks.reduce((a, b) => a + b.estimatedHours, 0);

    return {
      ...block,
      hoursPerWeek,
      totalHours: Math.min(maxBudget, adjustedTotal),
      tasks: scaledTasks,
    };
  });
}

function getEffectiveSkillLevel(
  skillName: string,
  profile: StudentProfile,
  calibration: QuizCalibrationSummary | null
): { level: SkillLevel | null; whySource: string } {
  const sLower = skillName.toLowerCase();

  if (calibration && !calibration.skipped) {
    const calMatch = calibration.calibratedSkills.find((c) => {
      const cLower = c.skill.toLowerCase();
      return (
        sLower === cLower ||
        sLower.includes(cLower) ||
        cLower.includes(sLower)
      );
    });
    if (calMatch) {
      return { level: calMatch.calibratedLevel, whySource: calMatch.why };
    }
  }

  const selfMatch = profile.skills.find((s) => {
    const selfLower = s.name.toLowerCase();
    return (
      sLower === selfLower ||
      sLower.includes(selfLower) ||
      selfLower.includes(sLower) ||
      (selfLower.includes("math") && sLower.includes("algebra")) ||
      (selfLower.includes("math") && sLower.includes("stat"))
    );
  });

  if (selfMatch) {
    return {
      level: selfMatch.level,
      whySource: `Self-rated ${selfMatch.level} on ${selfMatch.name} during onboarding.`,
    };
  }

  return { level: null, whySource: "" };
}

export function buildFallbackPlan(
  profile: StudentProfile,
  calibration: QuizCalibrationSummary | null
): CareerPlanResponse {
  const isCustomRole = profile.targetRoleMode === "custom";
  const roleId: CuratedRoleId =
    !isCustomRole && profile.targetRoleId
      ? profile.targetRoleId
      : "full-stack-developer";
  const roleTitle = getProfileRoleLabel(profile);

  if (isCustomRole) {
    const ranges = computeWeekRanges(profile.timelineWeeks);
    const have: GapSkillHave[] = profile.skills.slice(0, 4).map((s) => ({
      name: s.name,
      level: s.level,
      why: `Existing ${s.level} proficiency reported in your onboarding profile.`,
    }));

    const partial: GapSkillPartial[] = [
      {
        name: `${roleTitle} Core Foundations`,
        targetLevel: "Intermediate",
        why: `Connects your ${profile.education} background to daily workflows in ${roleTitle}.`,
      },
      {
        name: "Testing, Debugging & Tooling",
        targetLevel: "Intermediate",
        why: "Essential for reliable production delivery in any engineering role.",
      },
    ];

    const missing: GapSkillMissing[] = [
      {
        priorityRank: 1,
        name: `${roleTitle} Production Architecture`,
        targetLevel: "Intermediate",
        why: `Core competency employers expect first for ${roleTitle} internships and junior roles.`,
      },
      {
        priorityRank: 2,
        name: "End-to-End Portfolio Capstone",
        targetLevel: "Intermediate",
        why: "Demonstrates real execution beyond coursework or tutorials.",
      },
    ];

    const weeks: RoadmapBlock[] = ranges.map((r, idx) => {
      const budget = r.weeksCount * profile.hoursPerWeek;
      const t1 = Math.max(2, Math.round(budget * 0.45));
      const t2 = Math.max(2, budget - t1);
      const focusNames = [
        `${roleTitle} Core Foundations`,
        `Hands-on Tooling & Workflows`,
        `Applied Systems & Security`,
        `Capstone Build & Interview Prep`,
      ];
      return {
        id: `custom-w${idx + 1}`,
        range: r.label,
        focus: focusNames[idx] ?? `Applied ${roleTitle} Sprint`,
        hoursPerWeek: profile.hoursPerWeek,
        totalHours: budget,
        milestone: `Ship a documented milestone artifact for ${r.label}.`,
        tasks: [
          {
            id: `custom-w${idx + 1}-t1`,
            title: `Study & practice ${focusNames[idx] ?? roleTitle} fundamentals with hands-on labs`,
            estimatedHours: t1,
            resourceLabel: "roadmap.sh",
            resourceUrl: "https://roadmap.sh/",
          },
          {
            id: `custom-w${idx + 1}-t2`,
            title: `Build and document a mini-deliverable applying ${focusNames[idx] ?? roleTitle}`,
            estimatedHours: t2,
            resourceLabel: "Git Docs",
            resourceUrl: "https://git-scm.com/doc",
          },
        ],
      };
    });

    const readinessPct = Math.min(72, Math.max(22, 24 + have.length * 11));

    return {
      roleTitle,
      isCustomRole: true,
      readinessPct,
      readinessHeadline: `Estimated ${readinessPct}% Baseline for ${roleTitle}`,
      readinessSummary: `AI-generated plan (custom role outside our curated bank). Built around ${profile.hoursPerWeek} hrs/week over ${profile.timelineWeeks} weeks.`,
      why: `Quiz was skipped transparently for custom role "${roleTitle}". Readiness reflects your ${have.length} listed skills and ${profile.year} background.`,
      tomorrowAction: {
        title: `Map 3 Core Workflows for ${roleTitle}`,
        description: `Review the role skill map on roadmap.sh and set up a clean GitHub starter repo for your first ${roleTitle} mini-lab.`,
        estimatedMinutes: 45,
        resourceLabel: "roadmap.sh",
        resourceUrl: "https://roadmap.sh/",
      },
      skillsHave: have,
      skillsPartial: partial,
      skillsMissing: missing,
      weeks,
      projects: [
        {
          id: "custom-p1",
          title: `${roleTitle} Starter Lab`,
          level: "Beginner",
          summary: `Practical foundational project demonstrating core ${roleTitle} workflows.`,
          milestones: [
            "Define problem scope and environment setup",
            "Implement core feature with reproducible test steps",
            "Publish clean README with architecture notes",
          ],
        },
        {
          id: "custom-p2",
          title: `End-to-End ${roleTitle} Capstone`,
          level: "Intermediate",
          summary: `Portfolio-ready project showcasing real-world deployment and reliability.`,
          milestones: [
            "Design modular architecture and error handling",
            "Add automated verification and metrics",
            "Record demo walkthrough for recruiters",
          ],
        },
      ],
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
  }

  // Curated role deterministic path
  const bank = CURATED_ROLE_BANK[roleId];
  const skillsHave: GapSkillHave[] = [];
  const skillsPartial: GapSkillPartial[] = [];
  const skillsMissing: GapSkillMissing[] = [];

  let earnedWeight = 0;
  let totalWeight = 0;

  for (const spec of bank.skills) {
    totalWeight += spec.weight;
    const { level, whySource } = getEffectiveSkillLevel(
      spec.name,
      profile,
      calibration
    );

    if (!level) {
      skillsMissing.push({
        priorityRank: skillsMissing.length + 1,
        name: spec.name,
        targetLevel: spec.targetLevel,
        why: `Core ${bank.title} skill (${spec.targetLevel} target) not yet in your current skill set.`,
      });
    } else if (LEVEL_RANK[level] >= LEVEL_RANK[spec.targetLevel]) {
      earnedWeight += spec.weight;
      skillsHave.push({
        name: spec.name,
        level,
        why: whySource || `Meets ${spec.targetLevel} target for ${bank.title}.`,
      });
    } else {
      earnedWeight += spec.weight * 0.5;
      skillsPartial.push({
        name: spec.name,
        targetLevel: spec.targetLevel,
        why: `${whySource} Needs growth from ${level} to ${spec.targetLevel}.`,
      });
    }
  }

  const readinessPct = Math.max(
    18,
    Math.min(92, Math.round((earnedWeight / Math.max(1, totalWeight)) * 100))
  );

  const firstGapSpec =
    bank.skills.find((s) =>
      skillsMissing.some((m) => m.name === s.name)
    ) ??
    bank.skills.find((s) =>
      skillsPartial.some((p) => p.name === s.name)
    ) ??
    bank.skills[0];

  const ranges = computeWeekRanges(profile.timelineWeeks);
  const gapSpecs = bank.skills.filter(
    (s) =>
      skillsMissing.some((m) => m.name === s.name) ||
      skillsPartial.some((p) => p.name === s.name)
  );
  const orderedSpecs =
    gapSpecs.length >= 4
      ? gapSpecs
      : [...gapSpecs, ...bank.skills.filter((s) => !gapSpecs.includes(s))];

  const prefix = roleId === "full-stack-developer" ? "fs" : roleId === "ai-ml-engineer" ? "aiml" : "ds";

  const weeks: RoadmapBlock[] = ranges.map((r, idx) => {
    const budget = r.weeksCount * profile.hoursPerWeek;
    const specA = orderedSpecs[(idx * 2) % orderedSpecs.length];
    const specB = orderedSpecs[(idx * 2 + 1) % orderedSpecs.length];
    const h1 = Math.max(2, Math.round(budget * 0.45));
    const h2 = Math.max(2, budget - h1);

    const isFinalBlock = idx === ranges.length - 1;
    const focus = isFinalBlock
      ? `Capstone Project & Portfolio Polish`
      : `${specA.name} & ${specB.name}`;

    return {
      id: `${prefix}-w${idx + 1}`,
      range: r.label,
      focus,
      hoursPerWeek: profile.hoursPerWeek,
      totalHours: budget,
      milestone: isFinalBlock
        ? `Complete and document your ${bank.projects[0]?.title ?? bank.title} portfolio project.`
        : `Ship working exercises for ${specA.name} and ${specB.name}.`,
      tasks: [
        {
          id: `${prefix}-w${idx + 1}-t1`,
          title: specA.tomorrowTask,
          estimatedHours: h1,
          resourceLabel: specA.resource.label,
          resourceUrl: specA.resource.url,
        },
        {
          id: `${prefix}-w${idx + 1}-t2`,
          title: specB.tomorrowTask,
          estimatedHours: h2,
          resourceLabel: specB.resource.label,
          resourceUrl: specB.resource.url,
        },
      ],
    };
  });

  return {
    roleTitle: bank.title,
    isCustomRole: false,
    readinessPct,
    readinessHeadline:
      skillsMissing.length === 0
        ? `Strong ${readinessPct}% Readiness — Focus on Portfolio Depth`
        : `${readinessPct}% Ready — ${skillsMissing.length} Priority Gaps to Close`,
    readinessSummary: `Grounded in ${bank.title}'s ${bank.skills.length} core competencies and tailored to ${profile.hoursPerWeek} hrs/week over ${profile.timelineWeeks} weeks.`,
    why:
      calibration?.overallWhy ||
      `Evaluated your ${profile.skills.length} listed skills against the curated ${bank.title} matrix.`,
    tomorrowAction: {
      title: `Start ${firstGapSpec.name} Tomorrow Morning`,
      description: firstGapSpec.tomorrowTask,
      estimatedMinutes: 45,
      resourceLabel: firstGapSpec.resource.label,
      resourceUrl: firstGapSpec.resource.url,
    },
    skillsHave,
    skillsPartial,
    skillsMissing: skillsMissing.slice(0, 6),
    weeks,
    projects: bank.projects.slice(0, 3),
    source: "fallback",
    modelUsed: "deterministic-fallback",
  };
}

export function buildFallbackAdjust(params: {
  profile: StudentProfile;
  currentWeeks: RoadmapBlock[];
  completedTaskIds: string[];
  newHoursPerWeek: number;
  missedWeeks: number;
  note: string;
}): AdjustPlanResponse {
  const completedSet = new Set(params.completedTaskIds);
  const remainingTasks = params.currentWeeks.flatMap((w) =>
    w.tasks.filter((t) => !completedSet.has(t.id))
  );

  const effectiveWeeks = Math.max(
    2,
    params.profile.timelineWeeks - params.missedWeeks
  );
  const ranges = computeWeekRanges(effectiveWeeks);

  const updatedWeeks: RoadmapBlock[] = params.currentWeeks.map((block, idx) => {
    const hasUnfinished = block.tasks.some((t) => !completedSet.has(t.id));
    if (!hasUnfinished) {
      return block;
    }

    const r = ranges[Math.min(idx, ranges.length - 1)];
    const maxBudget = r.weeksCount * params.newHoursPerWeek;
    const unfinishedInBlock = block.tasks.filter((t) => !completedSet.has(t.id));
    const finishedInBlock = block.tasks.filter((t) => completedSet.has(t.id));

    const totalUnfinishedHours = unfinishedInBlock.reduce(
      (s, t) => s + t.estimatedHours,
      0
    );
    const scale =
      totalUnfinishedHours > maxBudget && totalUnfinishedHours > 0
        ? maxBudget / totalUnfinishedHours
        : 1;

    const rebalancedTasks = [
      ...finishedInBlock,
      ...unfinishedInBlock.map((t) => ({
        ...t,
        estimatedHours: Math.max(1, Math.round(t.estimatedHours * scale)),
      })),
    ];

    return {
      ...block,
      hoursPerWeek: params.newHoursPerWeek,
      totalHours: rebalancedTasks.reduce((a, b) => a + b.estimatedHours, 0),
      tasks: rebalancedTasks,
    };
  });

  const changes: string[] = [];
  if (params.missedWeeks > 0) {
    changes.push(`compressed ${remainingTasks.length} remaining tasks after ${params.missedWeeks} missed week(s)`);
  }
  if (params.newHoursPerWeek !== params.profile.hoursPerWeek) {
    changes.push(`adjusted weekly budget from ${params.profile.hoursPerWeek} to ${params.newHoursPerWeek} hrs/wk`);
  }
  if (params.completedTaskIds.length > 0) {
    changes.push(`preserved ${params.completedTaskIds.length} completed task(s)`);
  }
  if (params.note.trim()) {
    changes.push(`applied note: "${params.note.trim()}"`);
  }

  const summaryOfChanges =
    changes.length > 0
      ? `Re-balanced your roadmap: ${changes.join("; ")}.`
      : `Refreshed task pacing across ${updatedWeeks.length} blocks at ${params.newHoursPerWeek} hrs/wk.`;

  return {
    summaryOfChanges,
    why: `Kept all ${params.completedTaskIds.length} completed tasks intact and scaled ${remainingTasks.length} remaining tasks so no block exceeds ${params.newHoursPerWeek} hrs/wk.`,
    updatedHoursPerWeek: params.newHoursPerWeek,
    updatedWeeks: clampBlockHours(updatedWeeks, params.newHoursPerWeek),
    source: "fallback",
    modelUsed: "deterministic-fallback",
  };
}
