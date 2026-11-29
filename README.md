<p align="center">
  <img src="./public/brand/readme-banner.png" alt="Let's See — What will you do next?" width="100%" />
</p>

# Let's See — What will you do next?

**An honest, time-calibrated AI Career Development Companion** built for students and early-career builders who feel overwhelmed by generic roadmaps.

> **Live Preview (Vercel):** [https://lets-see-ai.vercel.app/](https://lets-see-ai.vercel.app/)  
> **Demo Video (Google Drive):** `[TODO: Add public "Anyone with the link" Google Drive video URL before 8:15 PM]`

---

## 1. Project Overview & Problem Solved

Students and early-career developers rarely fail from a lack of free tutorials—they stall because generic, one-size-fits-all roadmaps ignore their **actual skill baseline**, **weekly time constraints**, and **real-life schedule slips**.

**Let's See** replaces vague 6-month checklists with an **honest, mathematically calibrated career workspace**:
- **Start with Reality:** Students can pick a target role (`AI / ML Engineer`, `Full Stack Developer`, `Data Scientist / Analyst`, or any custom role) or choose **"Not sure — Help me pick"** so Gemini explores 3–4 realistic career paths tailored to their background.
- **No Inflated Progress:** Readiness is calculated transparently against required skills and verified via a curated **5-question diagnostic micro-quiz** (or AI-generated diagnostic), rather than optimistic self-reporting.
- **Time-Calibrated Execution:** Every weekly milestone fits strictly inside the student's real weekly hour budget (`hrs/wk × horizon weeks`), with concrete daily/tomorrow actions and portfolio-ready project specs.
- **Dynamic Re-Planning:** When life happens (e.g., *"I missed 2 weeks"* or *"I only have 4 hrs/week now"*), the AI re-calibrates the remaining roadmap and outputs an explicit **"What Changed & Why"** diff.

---

## 2. Key Features

- **3-Step Guided Career Flow:**
  1. **Step 1 — Where do I stand? (Baseline & Quiz):** Capture education stream, current stage, interests, weekly hour budget, horizon, target role (or `"Not Sure"` AI Career Explorer), self-rated skills, and a 5-question Skill Calibration Quiz.
  2. **Step 2 — What do I need? (Skill Gap & Diagnosis):** Displays computed Readiness %, a plain-language **"Why" Diagnosis**, a **Start Tomorrow Morning** micro-action, and a 3-column breakdown (**Mastered**, **In Progress**, **Missing**).
  3. **Step 3 — What do I do next? (Adaptive Roadmap):** Weekly milestone cards with resource links, interactive task checkboxes that dynamically update Readiness %, **Portfolio Projects**, and a **Dynamic Adjustment Panel** with `"What Changed & Why"` reasoning.
- **Scoped Floating AI Career Companion (`Ask Let's See`):** Context-aware floating assistant that reads your current page, persona, readiness %, and roadmap progress to answer questions without generic fluff.
- **Personalized User Dashboard & Saved Personas:**
  - Create an account or sign in via **Supabase Auth** (Email + Password) to sync your active workspace, saved personas, and completed milestones across devices (`public.user_workspaces` with Postgres Row-Level Security).
  - Auto-saves AI-discovered `"Not Sure"` personas and provides a safe **Persona Switch Warning** modal before overwriting an active workspace.
  - Includes **3 One-Click Evaluator Personas** (`B.Tech 2nd Yr · "Not Sure"`, `Full Stack · Beginner`, `AI/ML · 10 hrs/wk`) for instant exploration, plus **JSON Export**.
- **5 Curated Color Themes & Adaptive Brand Mark:** Switch seamlessly between **Warm Daylight Studio**, **Midnight Obsidian**, **Executive Slate**, **Botanical Sage**, and **Editorial Rose & Plum**—with automatic logo and semantic token adaptation.

---

## 3. Screenshots

### Landing Hero & Live Preview Card (Warm Daylight Studio)
![Landing Hero](./public/screenshots/01-landing-hero.png)

### Interactive Track Sampler, AI Companion & Support Drawer (Midnight Obsidian)
![Interactive Track Sampler & AI Companion](./public/screenshots/02-dark-tracks-companion.png)

### Onboarding Baseline with Searchable Stream & Interest Suggestions
![Onboarding Suggestions](./public/screenshots/03-onboarding-suggestions.png)

### Skill Gap Diagnosis & Readiness Calibration
![Skill Gap Readiness](./public/screenshots/04-skill-gap-readiness.png)

### Adaptive Weekly Roadmap & Dynamic Re-Planning Diff
![Adaptive Roadmap & Dynamic Adjust](./public/screenshots/05-roadmap-adjust.png)

---

## 4. Tech Stack Used

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4, custom CSS semantic theme variables (5 themes), `lucide-react` |
| **AI & Validation** | Google Gemini API via `@google/genai` SDK, `zod` schema validation & structured JSON repair |
| **Auth & Cloud Persistence** | Supabase Auth (`@supabase/supabase-js`) + Postgres (`public.user_workspaces` with RLS), LocalStorage fallback for guest mode |
| **Deployment** | Vercel (auto-deployed from `main`) |

---

## 5. How to Run the Project

### Prerequisites
- Node.js 20+ and npm
- A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/))
- *(Optional)* A Supabase project for cloud auth & cross-device workspace sync

### Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/ahamviraj/lets-see.git
   cd lets-see
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` in the project root (see `.env.example`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here

   # Optional — enables Supabase Auth & Cloud Sync (guest local mode works without these)
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

3. *(Optional)* **Initialize Supabase database & Auth:**
   - Run the SQL in `supabase/schema.sql` inside your Supabase SQL Editor to create `public.user_workspaces` and its 4 RLS policies.
   - Enable Email/Password signups in **Supabase Dashboard → Authentication → Providers**.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Production build & lint check:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## 6. AI Tools Used & Their Contribution

**Let's See** uses the **Google Gemini API (`@google/genai`)** with structured JSON generation, `zod` validation, and an automatic model fallback chain (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen`) across four dedicated Next.js API routes:

| API Route | AI Contribution |
| --- | --- |
| `POST /api/explore` | Powers **"Not sure — Help me pick"**: analyzes the student's stream, stage, interests, and weekly time budget to propose 3–4 realistic career paths with honest pros/cons and fit scores. |
| `POST /api/plan` | Generates the **Skill Gap Diagnosis** (`"Why"` explanation + `"Start Tomorrow Morning"` action), **time-calibrated weekly milestones**, **curated resources**, and **2 portfolio projects** sized to exact total hours. |
| `POST /api/adjust` | Handles **Dynamic Re-Planning** when a student misses weeks or changes availability, updating milestones and returning an explicit **"What Changed & Why"** diff. |
| `POST /api/companion` | Powers the **Floating AI Career Companion (`Ask Let's See`)**, answering contextual questions grounded in the user's current step, skill gaps, and roadmap state. |

*(Deterministic local fallback logic is also built in so core flows remain inspectable even if external AI quotas are exhausted.)*

---

## 7. Demo Link & Live Preview

- **Live Deployed App:** [https://lets-see-ai.vercel.app/](https://lets-see-ai.vercel.app/)
- **Demo Video (Google Drive):** `[TODO: Add public "Anyone with the link" Google Drive video URL before 8:15 PM]`
- **GitHub Repository:** [https://github.com/ahamviraj/lets-see](https://github.com/ahamviraj/lets-see)
