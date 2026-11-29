<div align="center">

<img src="./public/brand/readme-banner.png" alt="Let's See — What will you do next?" width="100%" />

# Let's See — *What will you do next?*

**An honest, time-calibrated AI Career Development Companion** built for students and early-career builders who are tired of generic, one-size-fits-all roadmaps.

<p>
  <a href="https://lets-see-ai.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App on Vercel" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Google%20Gemini-@google/genai-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
</p>

<p>
  <a href="#1-project-overview--problem-solved">Overview</a> •
  <a href="#2-key-features">Features</a> •
  <a href="#3-screenshots">Screenshots</a> •
  <a href="#4-tech-stack-used">Tech Stack</a> •
  <a href="#5-how-to-run-the-project">Run Locally</a> •
  <a href="#6-ai-tools-used--their-contribution">AI Architecture</a> •
  <a href="#7-demo-link--live-preview">Demo & Live Link</a>
</p>

</div>

> [!IMPORTANT]
> **Live Preview (Vercel):** [https://lets-see-ai.vercel.app/](https://lets-see-ai.vercel.app/)  
> **Demo Video (Google Drive):** `[TODO: Add public "Anyone with the link" Google Drive video URL before 8:15 PM]`

---

## 1. Project Overview & Problem Solved

Students and early-career developers rarely stall from a shortage of tutorials—they stall because generic 6-month checklists ignore **where they actually stand today**, **how many real hours a week they have**, and **what happens when life interrupts their schedule**.

**Let's See** replaces vague aspiration lists with an **honest, mathematically calibrated career workspace**:

| Traditional Roadmaps | **Let's See** Approach |
| :--- | :--- |
| Assume everyone starts from zero or knows their target role | Supports curated tracks, custom roles, and **"Not sure — Help me pick"** AI career exploration |
| Inflate readiness based on self-reported checklists | Verifies baseline via a **5-question diagnostic micro-quiz** before computing Readiness % |
| Ignore real weekly schedules (`4 hrs/wk` vs `25 hrs/wk`) | Packs milestones strictly inside **`hrs/wk × horizon weeks`** with a **Start Tomorrow Morning** action |
| Break permanently when you fall behind | **Dynamic Re-Planning** recalculates remaining weeks and explains **What Changed & Why** |

---

## 2. Key Features

### The 3-Step Calibrated Journey
1. **Step 1 — Where do I stand? (`Honest Baseline & Quiz`)**
   - Capture education stream (with searchable stream suggestions), current stage, interests (with quick-add suggestions), weekly hour budget, and target horizon.
   - Pick a curated track (`AI / ML Engineer`, `Full Stack Developer`, `Data Scientist / Analyst`), enter any custom role, or choose **"Not sure — Help me pick"** for Gemini-guided career discovery.
   - Complete a 5-question Skill Calibration Quiz to ground your readiness score.
2. **Step 2 — What do I need? (`Skill Gap & Diagnosis`)**
   - Displays a transparent **Readiness %** ring, a plain-language **"Why" Diagnosis**, and a concrete **Start Tomorrow Morning** micro-action.
   - Breaks down skills into three actionable columns: **Mastered**, **In Progress**, and **Missing Priority Gaps**.
3. **Step 3 — What do I do next? (`Adaptive Weekly Roadmap`)**
   - Interactive weekly milestone cards with curated learning resources and task checkboxes that **dynamically update Readiness %** in real time.
   - Includes **2 Portfolio Projects** sized to your exact hour budget.
   - **Dynamic Adjustment Panel:** Trigger one-click constraints (e.g., *"I missed 2 weeks"*, *"Only 4 hrs/wk now"*) to rebalance remaining weeks with a **"What Changed & Why"** diff card.

### Platform & UX Highlights
- **Floating AI Companion & Support Drawer (`Ask Let's See`):** Context-aware floating assistant that reads your active page, role, readiness %, and roadmap—plus an integrated **Report Problem / Support** tab with file/screenshot attachments and ticket logging, also accessible from the navbar.
- **Personalized User Dashboard & Cloud Sync:** Optional **Supabase Auth** (Email & Password) syncs your active workspace, saved personas, and completed milestones across devices via Postgres `public.user_workspaces` with Row-Level Security.
- **Saved Personas & Safe Switching:** Auto-saves AI-discovered `"Not Sure"` personas, includes **3 One-Click Evaluator Personas** for instant testing, warns before overwriting unsaved work, and supports **JSON Export**.
- **5 Curated Color Themes & Adaptive Logo:** Switch anytime between **Warm Daylight Studio**, **Midnight Obsidian**, **Executive Slate**, **Botanical Sage**, and **Editorial Rose & Plum**.

---

## 3. Screenshots

<details open>
<summary><strong>Click to expand / collapse the 5 production screenshots (1280×800)</strong></summary>
<br />

#### 1. Landing Hero & Live Preview Card *(Warm Daylight Studio)*
<img src="./public/screenshots/01-landing-hero.png" alt="Landing Hero — Warm Daylight Studio" width="100%" />

#### 2. Interactive Track Sampler, AI Companion & Support Drawer *(Midnight Obsidian)*
<img src="./public/screenshots/02-dark-tracks-companion.png" alt="Interactive Track Sampler & Floating AI Companion" width="100%" />

#### 3. Onboarding Baseline with Searchable Stream & Interest Suggestions
<img src="./public/screenshots/03-onboarding-suggestions.png" alt="Onboarding Baseline with Searchable Suggestions" width="100%" />

#### 4. Skill Gap Diagnosis & Readiness Calibration
<img src="./public/screenshots/04-skill-gap-readiness.png" alt="Skill Gap Diagnosis & Readiness Calibration" width="100%" />

#### 5. Adaptive Weekly Roadmap & Dynamic Re-Planning Diff
<img src="./public/screenshots/05-roadmap-adjust.png" alt="Adaptive Weekly Roadmap & Dynamic Re-Planning" width="100%" />

</details>

---

## 4. Tech Stack Used

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | `Next.js 16` (App Router, Turbopack), `React 19`, `TypeScript 5` |
| **Styling & Design System** | `Tailwind CSS v4`, 5 semantic CSS variable themes, `lucide-react` |
| **AI & Schema Validation** | Google Gemini API (`@google/genai`), `zod` strict schema validation & JSON repair |
| **Auth & Cloud Persistence** | Supabase Auth (`@supabase/supabase-js`) + Postgres (`user_workspaces` with RLS) + `localStorage` guest fallback |
| **Hosting & CI/CD** | Vercel (auto-deployed from `main`) |

---

## 5. How to Run the Project

### Prerequisites
- **Node.js 20+** and **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional)* A **Supabase** project for cloud auth & cross-device sync (guest local mode works out of the box)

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

   # Optional — enables Supabase Auth & Cloud Sync
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

3. *(Optional)* **Initialize Supabase Database & Auth:**
   - Run `supabase/schema.sql` inside your Supabase SQL Editor to create `public.user_workspaces` and its 4 RLS policies.
   - Enable Email/Password signups under **Supabase Dashboard → Authentication → Providers**.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Verify lint & production build:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## 6. AI Tools Used & Their Contribution

**Let's See** integrates the **Google Gemini API (`@google/genai`)** with strict `zod` schema validation and an automatic multi-model fallback chain (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen`) across four Next.js App Router endpoints:

```mermaid
flowchart LR
  UI["Next.js Client Workspace"] -->|"Not Sure Mode"| Explore["POST /api/explore"]
  UI -->|"Baseline + Quiz"| Plan["POST /api/plan"]
  UI -->|"Missed Weeks / Time Shift"| Adjust["POST /api/adjust"]
  UI -->|"Floating Ask AI Drawer"| Companion["POST /api/companion"]
  Explore & Plan & Adjust & Companion --> Chain["Gemini Fallback Chain + Zod Validation"]
  Chain -->|"Model 1"| M1["gemini-3.5-flash-lite"]
  Chain -->|"Model 2"| M2["gemini-3.1-flash-lite"]
  Chain -->|"Model 3"| M3["gemini-4-hydrogen"]
```

| API Route | AI Contribution |
| :--- | :--- |
| `POST /api/explore` | Powers **"Not sure — Help me pick"**: analyzes education, stage, interests, and weekly time to propose 3–4 realistic career paths with honest pros/cons and fit scores. |
| `POST /api/plan` | Generates the **Skill Gap Diagnosis** (`"Why"` + `"Start Tomorrow Morning"`), **time-calibrated weekly milestones**, **curated resources**, and **2 portfolio projects**. |
| `POST /api/adjust` | Powers **Dynamic Re-Planning** when availability changes or weeks are missed, returning updated weeks plus an explicit **"What Changed & Why"** diff. |
| `POST /api/companion` | Powers the **Floating AI Companion (`Ask Let's See`)**, answering contextual questions grounded in the student's current step, skill gaps, and roadmap. |

> [!TIP]
> Deterministic local fallback logic is also built into the workspace so core flows remain inspectable even if external AI quotas are temporarily exhausted.

---

## 7. Demo Link & Live Preview

| Resource | Link |
| :--- | :--- |
| **Live Deployed App (Vercel)** | [https://lets-see-ai.vercel.app/](https://lets-see-ai.vercel.app/) |
| **Demo Video (Google Drive)** | `[TODO: Add public "Anyone with the link" Google Drive video URL before 8:15 PM]` |
| **GitHub Repository** | [https://github.com/ahamviraj/lets-see](https://github.com/ahamviraj/lets-see) |

<div align="center">
  <sub>Built by <strong>Viraj Dayal</strong> (<a href="https://github.com/ahamviraj">@ahamviraj</a>)</sub>
</div>
