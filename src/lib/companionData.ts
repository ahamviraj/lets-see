import type { CompanionCardResponse } from "@/types/career";

export interface CompanionStarterChip {
  id: string;
  label: string;
  question: string;
  card: CompanionCardResponse;
}

export const COMPANION_STARTERS: readonly CompanionStarterChip[] = [
  {
    id: "not-sure",
    label: "Not sure which track fits me?",
    question: "I don't know which tech career track fits me yet.",
    card: {
      title: "Start with 'Not Sure' Career Discovery",
      answer:
        "You don't need to guess a job title before starting. Pick 'Not sure — Help me pick' in Step 1 and Gemini will score your interests, background, and weekly hours against 3 core tracks plus custom roles.",
      why: "Students who lock into the wrong track early waste weeks on mismatched tutorials. Ranked fit scores show why each path fits before you commit.",
      tips: [
        "Select 2–3 genuine interests in Step 1 (even non-coding ones like Problem Solving).",
        "Compare the top 2 starter actions before taking the 5-Q calibration check.",
      ],
      actionLabel: "Open Undecided Career Explorer →",
      actionType: "start-not-sure",
      source: "preset",
      modelUsed: "instant-guide",
    },
  },
  {
    id: "low-hours",
    label: "Only have 6 hrs/week?",
    question: "I only have 6 hrs/week — can I still follow a real roadmap?",
    card: {
      title: "Budget-Locked Roadmaps for Tight Schedules",
      answer:
        "Every weekly block inside Let's See is strictly clamped to your exact hours/week slider. At 6 hrs/week, Gemini trims low-leverage topics and stretches capstone milestones across realistic weeks instead of overloading you.",
      why: "Generic 40-hour/week bootcamps cause burnout alongside classes or exams. Knowing what to cut is just as important as knowing what to study.",
      tips: [
        "Set your honest Weekly Time slider to 6 hrs/wk in Step 1.",
        "Start with Full Stack Developer or Data Analyst — both yield portfolio proof fast.",
      ],
      actionLabel: "Explore Full Stack (Time-Budgeted) →",
      actionType: "select-curated-role",
      actionPayload: "full-stack-developer",
      source: "preset",
      modelUsed: "instant-guide",
    },
  },
  {
    id: "why-quiz",
    label: "Why take the 5-Q calibration?",
    question: "Why take a 5-Q calibration quiz instead of picking Beginner or Intermediate?",
    card: {
      title: "Self-Rating Alone Misleads Roadmaps",
      answer:
        "Most learners either under-rate skills they know or over-rate tutorial familiarity as production readiness. Our 5 scenario MCQs calibrate your self-rating against real answers and explain every adjustment.",
      why: "Saying 'you rated Python Intermediate, scored 2/2 on basics, and missed ML evaluation' prevents wasting Week 1 repeating syntax or jumping straight into debugging bugs you can't spot yet.",
      tips: [
        "Takes under 90 seconds and covers core role scenarios — zero trivia.",
        "You can skip anytime cleanly if you just want a fast baseline.",
      ],
      actionLabel: "Try AI/ML Engineer Calibration →",
      actionType: "select-curated-role",
      actionPayload: "ai-ml-engineer",
      source: "preset",
      modelUsed: "instant-guide",
    },
  },
  {
    id: "missed-weeks",
    label: "Missed 2 weeks of study?",
    question: "What happens if college exams or life derail my plan for 2 weeks?",
    card: {
      title: "Adaptive Re-Planning Keeps Your Progress",
      answer:
        "In Step 3's 'Adjust My Plan' panel, click 'I missed 2 weeks' or lower your weekly hours. Gemini keeps every task you already ticked and re-compresses only the remaining work with a plain-English diff.",
      why: "One missed week breaks static PDFs and causes students to quit. An adaptive plan treats schedule shifts as normal and protects your readiness momentum.",
      tips: [
        "Load Persona 2 to test pre-ticked progress + 'I missed 2 weeks' right away.",
        "Export your updated plan to JSON anytime as a backup.",
      ],
      actionLabel: "Try Persona 2 (Pre-Ticked Progress) →",
      actionType: "load-persona",
      actionPayload: "persona-fullstack",
      source: "preset",
      modelUsed: "instant-guide",
    },
  },
];

export function buildFallbackCompanion(params: {
  question: string;
  activeRoleLabel?: string;
  hoursPerWeek?: number;
}): CompanionCardResponse {
  const q = params.question.toLowerCase();

  for (const starter of COMPANION_STARTERS) {
    if (q.trim() === starter.question.toLowerCase()) {
      return starter.card;
    }
  }

  if (q.includes("ai") || q.includes("ml") || q.includes("machine learning") || q.includes("pytorch")) {
    return {
      title: "Your Fast Path into AI / ML Engineering",
      answer:
        "Focus sequentially: solid Python + core probability/linear algebra → Pandas data handling → Scikit-learn modeling → PyTorch/deployment. Avoid jumping straight to LLM wrappers before data splits make sense.",
      why: `Tailored to students eyeing AI/ML${params.hoursPerWeek ? ` at ~${params.hoursPerWeek} hrs/week` : ""} — structured foundations multiply debugging speed later.`,
      tips: [
        "Use the curated AI/ML 5-Q check to pinpoint exact math vs. Python readiness.",
        "Complete 1 end-to-end tabular ML notebook before touching deep learning.",
      ],
      actionLabel: "Calibrate for AI / ML Engineer →",
      actionType: "select-curated-role",
      actionPayload: "ai-ml-engineer",
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
  }

  if (q.includes("data") || q.includes("sql") || q.includes("analytics") || q.includes("scientist")) {
    return {
      title: "Building Real Data Science Momentum",
      answer:
        "Combine SQL querying, Pandas data cleaning, and clear statistical framing before heavy algorithms. Hiring teams judge how cleanly you extract insight from messy datasets.",
      why: "Data Scientist / Analyst roles reward tangible EDA notebooks and business clarity quickly — ideal for 6–12 week student sprints.",
      tips: [
        "Start tomorrow by exploring one real CSV in Pandas + writing 3 crisp insights.",
        "Practice window functions & aggregations in PostgreSQL/SQL docs.",
      ],
      actionLabel: "Calibrate for Data Scientist →",
      actionType: "select-curated-role",
      actionPayload: "data-scientist-analyst",
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
  }

  if (q.includes("web") || q.includes("full stack") || q.includes("react") || q.includes("frontend") || q.includes("backend")) {
    return {
      title: "Full Stack Dev: Bridge Frontend to APIs & DBs",
      answer:
        "If you already know HTML/CSS/JS, your highest-leverage gap is almost always backend APIs, database schemas, and Git workflow — not another CSS framework.",
      why: "Shipping one working API + database project signals internship readiness far stronger than static landing pages.",
      tips: [
        "Inspect official MDN Web Docs & Next.js App Router docs instead of random playlists.",
        "Try Full Stack calibration to see your exact frontend vs. backend score.",
      ],
      actionLabel: "Calibrate for Full Stack Dev →",
      actionType: "select-curated-role",
      actionPayload: "full-stack-developer",
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
  }

  if (q.includes("not sure") || q.includes("confused") || q.includes("choose") || q.includes("which")) {
    return COMPANION_STARTERS[0].card;
  }

  if (q.includes("miss") || q.includes("exam") || q.includes("adjust") || q.includes("time") || q.includes("hour")) {
    return COMPANION_STARTERS[1].card;
  }

  return {
    title: params.activeRoleLabel
      ? `Next Move for ${params.activeRoleLabel}`
      : "Turn Your Question into a Calibrated Plan",
    answer:
      "Let's See works best as a 3-step loop: establish where you stand today, run a 5-question calibration to expose honest gaps, and lock tasks inside your real weekly hours.",
    why: "Structured diagnosis beats generic chat paragraphs — every skill card and weekly block connects directly to what you can finish tomorrow morning.",
    tips: [
      "Enter your education stream (from Class 8–12 to college/grad) in Step 1.",
      "Pick a curated role, or toggle 'Not sure' to let AI rank 3 roles for you.",
    ],
    actionLabel: "Go to Step 1 Baseline →",
    actionType: "open-onboarding",
    source: "fallback",
    modelUsed: "deterministic-fallback",
  };
}
