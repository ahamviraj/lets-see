<p align="center">
  <img src="./public/brand/readme-banner.png" alt="Let's See — What will you do next?" width="100%" />
</p>

# Let's See — *"What will you do next?"*

An AI-Powered Career Development Platform that turns career confusion into a calibrated, time-budgeted, and adaptable learning journey.

> **Demo Video (Google Drive):** `[TODO: Add public "Anyone with the link" Google Drive video URL before 8:15 PM]`  
> **Live App (Vercel):** [https://lets-see-ai.vercel.app/](https://lets-see-ai.vercel.app/)

---

## The Problem & Our Approach

Students trying to break into tech face three pains:
1. **Scattered resources** — dozens of open tabs and playlists with no unified path.
2. **Generic advice** — identical `"do DSA, build projects"` checklists regardless of skill level or time.
3. **No sense of progress** — months of effort without knowing if you are closer to job-ready.

**Let's See** structures the entire experience around three core questions:
1. **Where do I stand?** — Onboarding + a 5-question micro-diagnostic quiz that calibrates self-ratings against real performance.
2. **What do I need?** — Role-grounded skill-gap analysis showing Readiness %, existing/partial/missing skills, and explicit `"why"` reasoning.
3. **What do I do next?** — A weekly roadmap built strictly around your `hours/week` and timeline, level-matched portfolio projects, live progress tracking, and an **"Adjust My Plan"** adaptive re-planner.

---

## Key Features (Mapped to Hackathon Deliverables)

| Deliverable | How **Let's See** Implements It |
|---|---|
| **01. User Onboarding** | Single-page progressive profile form (education, year, interests, skills + self-level, weekly hours, timeline) + **3 one-click Demo Personas** |
| **02. Career Exploration** | Integrated **"Not sure"** discovery toggle (`/api/explore`) ranking 2–3 matching roles with fit scores and `"why"` explanations |
| **03. Skill Assessment** | Hybrid **5-question Micro-Diagnostic Quiz** from a curated skill bank that calibrates stated vs. demonstrated skill levels |
| **04. AI Skill-Gap Analysis** | Structured Readiness %, Have / Partial / Missing skill cards, and a concrete **"Start Tomorrow Morning"** action |
| **05. Personalised Roadmap** | Weekly blocks respecting exact `hours/week` and target weeks, concrete micro-deliverables, and verified stable resource links |
| **06. Project Recommendations** | 2–3 level-matched practical projects with step-by-step milestones |
| **07. Progress Dashboard** | Live task checkboxes updating Readiness % and milestone progress (`localStorage` + JSON Export/Import) |
| **08. Meaningful AI Integration** | Split structured-JSON Gemini routes + `"Adjust My Plan"` adaptive re-planning + deterministic rule-based fallback |

---

## Screenshots

`[TODO: Add 2-3 screenshots of Onboarding/Quiz, Skill-Gap Cards, and Roadmap + Adjust My Plan]`

---

## Tech Stack & AI Services Used

Every AI model, API, framework, and third-party service used in this project:
- **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **AI Model & SDK:** Google Gemini API (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-4-hydrogen` fallback chain) via official `@google/genai` server-side SDK
- **Hosting:** Vercel (Serverless API Routes)
- **Persistence:** Browser `localStorage` + JSON Export/Import *(optional Supabase Postgres if enabled at 4:00 PM gate)*

---

## How the AI Works

1. **Curated Grounding + Custom Transparency:** Three core roles (**AI/ML Engineer**, **Full Stack Developer**, **Data Scientist / Analyst**) are grounded in curated skill matrices, verified stable resource landing pages, and diagnostic MCQs. Unlisted/custom roles use dynamic Gemini generation and are clearly labelled `"AI-generated plan, not from our curated bank"`.
2. **Split Structured-JSON Routes:**
   - `POST /api/explore` — Ranks career paths for undecided students.
   - `POST /api/plan` — Calibrates quiz accuracy against self-ratings, computes skill gaps, and builds the time-budgeted weekly roadmap + projects.
   - `POST /api/adjust` — Re-balances remaining weeks when tasks are skipped/completed or weekly hours change.
3. **Reliability & Caching:** Every AI output includes a human-readable `why` field, is validated against strict JSON schemas, uses profile-hash caching for instant demo persona responses, and falls back deterministically to rule-based role templates if the API is slow or rate-limited.

---

## Local Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/ahamviraj/lets-see.git
cd lets-see

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Add your GEMINI_API_KEY inside .env.local

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Future Scope

- Curated skill banks & diagnostics for **Backend/Cloud Engineer** and **Cybersecurity**
- **Job Description (JD) Scanner** to benchmark a profile directly against live job postings
- **GitHub & Resume Auto-Import** for automatic skill extraction
- **AI Role-Specific Mock Interviewer** with rubric feedback

---

*Built for the UnsaidTalks AI-Powered Career Development Hackathon (29 November 2026).*
