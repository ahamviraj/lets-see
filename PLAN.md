# Let's See — Step-by-Step Build Plan

> **Tagline:** *"What will you do next?"*  
> **Hackathon:** UnsaidTalks AI-Powered Career Development Platform (29 Nov 2026)  
> **Mode:** Solo Builder | **Target Freeze:** 6:00 PM | **Target Submit:** 8:15 PM (Closes 8:30 PM)

---

## 1. Product Identity & Design System

| Attribute | Locked Choice |
|---|---|
| **Name** | **Let's See** |
| **Tagline** | *"What will you do next?"* |
| **Stack & Hosting** | Next.js (App Router + Tailwind CSS) on Vercel |
| **AI Engine** | Google Gemini (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen` fallback chain, verified on free tier) via server-side API routes |
| **Color Palette** | **Warm Daylight Studio** — Canvas `#FAF8F5`, Cards `#FFFFFF`, Ink `#111827`, Primary Accent `#D97706` (Amber), Secondary/Progress `#0F766E` (Teal) |
| **Typography** | `Plus Jakarta Sans` (UI & headings) + `JetBrains Mono` (percentages, skill badges, hour budgets) |
| **Layout** | Single-page progressive reveal with a pinned 3-question stepper at the top:<br>**1. Where do I stand?** → **2. What do I need?** → **3. What do I do next?** |

### Locked UI/UX Interaction Rules (Post-Grill)
- **Progressive Reveal:** Onboarding collapses into a compact editable Profile Pill on submit, smoothly auto-scrolls to the newly unlocked section, and lets the pinned top stepper jump/expand any completed stage.
- **Skill Picker:** Role-suggested quick-toggle chips + custom skill input + 3-level segmented buttons (`Beginner` / `Intermediate` / `Advanced`).
- **Adjust My Plan:** Sticky right-hand card on desktop (with quick presets like *"I missed 2 weeks"*) + slide-over sheet/button on mobile, showing a **"What Changed & Why"** diff card.
- **AI Loading States:** Warm Daylight skeleton cards paired with a phased status ticker (*"Calibrating quiz..." → "Scoring role gaps..." → "Budgeting weekly hours..."*).
- **Evaluator Switching:** 3 hero persona pills on Step 1 **plus** a persistent **Demo Personas** switcher in the top navbar for 1-click switching from any stage.

---

## 2. Curated Data Architecture (3 Core Roles + Custom Role Path)

### The 3 Deeply Curated Roles (Mapped 1:1 to Brief Examples 1–3)
1. **AI/ML Engineer**
2. **Full Stack Developer**
3. **Data Scientist / Analyst**

Each curated role JSON entry must include:
- **8–12 core skills** with expected target levels (`Beginner` / `Intermediate` / `Advanced`) and priority weights.
- **Verified free resources** linking **only to stable landing pages** (official docs, MDN, roadmap/course homepages — never brittle deep links).
- **5+ diagnostic MCQs** tied directly to the role's top skills (scenario/concept checks, not trivia).
- **2–3 level-matched project templates** (`Beginner`, `Intermediate`, `Advanced`) with step-by-step milestones and portfolio pitch.

### Custom Roles (e.g., Backend/Cloud, Cybersecurity, etc.)
- Routed through the dynamic Gemini custom-role path.
- Displayed with an explicit transparency badge: **`"AI-generated plan, not from our curated bank"`**.
- Skips the curated diagnostic quiz cleanly and relies on calibrated self-rating + AI gap reasoning.

---

## 3. Feature Build Order (Step-by-Step)

0. **Step 0 — Dedicated Home / Landing Page** (`/` entry view)
   - **Architecture:** Dedicated Landing Hero view at `/` that smoothly transitions into the 3-step interactive workspace on CTA click (`"Start My Plan →"` or 1-click Demo Persona); clicking the **"Let's See"** logo in the navbar returns home without losing saved progress.
   - **Returning Users:** Always land cleanly on the Landing Hero with a crisp **"Resume your saved plan →"** banner at the top whenever `localStorage` holds an existing profile/plan (keeps demo recordings clean from frame 1).
   - **Above-the-Fold Editorial Split Hero:** Headline (*"Stop guessing. See where you stand — and what to do next."*), 2 CTAs (`"Start My Plan →"` + `"Try Demo Persona"`), and a right-side Warm Daylight live UI preview card (Readiness ring + `"Why"` snippet + `"Adjust My Plan"` preview).
   - **Below-the-Fold Value Proof:** 3-Step **"How It Works"** strip mapped 1:1 to Slide 2 (`01 Calibrated 5-Q Check` → `02 Honest Gap + Why` → `03 Adaptive Roadmap`) + 3 Curated Role badges + Custom Role support.
   - **Footer:** Clean Warm Daylight footer (*"Let's See · UnsaidTalks Hackathon · Powered by Gemini"*) + public GitHub repository link.
1. **Step 1 — Onboarding & Profile Pill** (`Where do I stand?`)
   - Inputs: Education & Year, Interests, Current Skills + Self-Level (`Beginner` / `Intermediate` / `Advanced`), Weekly Hours (`hrs/week`), Target Timeline (`weeks`), Target Role **or** `"Not sure"`.
   - Collapses into a compact, editable profile pill at the top once submitted.
2. **Step 2 — "Not Sure" Career Discovery** (`/api/explore`)
   - Integrated toggle in Step 1.
   - Returns **2–3 AI-ranked roles** with fit %, a **"why this fits you"** explanation, and a 1-click **"Select & Continue"** action.
3. **Step 3 — Hybrid Micro-Diagnostic Quiz**
   - 5 curated MCQs for the selected curated role.
   - Gemini compares `self-rating` vs. `quiz score` to output a **calibrated skill level** + explicit **`why`** card (e.g., *"You rated Python 4/5 but got 1/3 right, so we treat it as Intermediate"*).
4. **Step 4 — AI Skill-Gap & Readiness Diagnosis** (`What do I need?` via `/api/plan`)
   - Outputs structured cards: **Readiness %**, **Have / Partial / Missing** breakdown, **Top Priority Gaps** (with `why`), and one **"Start Tomorrow Morning"** concrete action.
5. **Step 5 — Time-Budgeted Roadmap** (`What do I do next?` via `/api/plan`)
   - Weekly blocks strictly respecting `hours/week × weeks`.
   - Concrete micro-deliverables (no vague advice) + **1 milestone per block** + stable resource links.
6. **Step 6 — Level-Matched Project Recommendations**
   - 2–3 practical projects tailored to calibrated skill level, each with build milestones.
7. **Step 7 — Interactive Progress Tracking**
   - Task checkboxes update **Readiness %** and **Milestone Progress** live in UI + `localStorage` (plus JSON Export/Import).
8. **Step 8 — "Adjust My Plan" Adaptive Loop** (`/api/adjust`)
   - Sends completed/skipped tasks + updated `hours/week` or *"I missed 2 weeks"* scenario back to Gemini.
   - Re-plans remaining weeks and renders a clear **"What changed & why"** summary card.
9. **Step 9 — 3 One-Click Demo Personas**
   - Pre-seeded from Brief Examples 1–3:
     - **Persona 1:** B.Tech CSE 2nd Yr · AI & Problem Solving · Python, Basic Maths · Goal: *"Not sure"*
     - **Persona 2:** Full Stack Developer · HTML, CSS, JS · Beginner (includes pre-ticked tasks for instant *"Adjust My Plan"* demo)
     - **Persona 3:** AI/ML Engineer · Python, Basic Maths · `10 hrs/week` · `12 weeks`

---

## 4. Mandatory Engineering Guardrails

- [ ] **`why` field on every AI output**: Every calibration, gap, role fit, and re-plan item includes a visible `why` explanation on the card.
- [ ] **Profile-hash caching**: Cache AI responses by normalized profile hash (pre-warmed for the 3 Demo Personas) so demos load instantly and survive API rate limits.
- [ ] **Strict JSON Schema + Validation**: Enforce Gemini structured JSON (`responseMimeType: "application/json"` + schema), validate server-side, set `maxDuration` on Vercel routes, and fall back to deterministic rule-based generation on error/timeout.
- [ ] **Route Splitting Contingency**: Start with `/api/explore`, `/api/plan`, `/api/adjust`; if `/api/plan` approaches Vercel timeout, split cleanly into `/api/gap` and `/api/roadmap`.
- [ ] **Zero Secrets in Repo**: `.env.local` in `.gitignore`, `.env.example` committed, `GEMINI_API_KEY` stored only in local `.env.local` and Vercel Environment Variables.

---

## 5. API Route Contracts

| Route | Responsibility | Output Shape (Structured JSON) |
|---|---|---|
| `POST /api/explore` | Rank 2–3 roles for `"Not sure"` users | `{ roles: [{ role, fitScore, why, starterAction }] }` |
| `POST /api/plan` | Calibrate quiz + gap analysis + weekly roadmap + projects | `{ calibration, readinessPct, skillsHave, skillsPartial, skillsMissing, tomorrowAction, weeks, projects, why }` |
| `POST /api/adjust` | Re-balance remaining weeks from ticks/missed time | `{ summaryOfChanges, why, updatedWeeks }` |

---

## 6. 4:00 PM Supabase Persistence Gate

Add **Supabase Postgres (Guest/Profile ID only — zero login wall)** **ONLY IF ALL** are true at **4:00 PM**:
- [ ] Full end-to-end loop works on the **deployed Vercel URL** (`onboarding → quiz → gap → roadmap → ticks → adjust`)
- [ ] All **3 Demo Personas** load and run cleanly
- [ ] **Zero known bugs** in the core flow

> **Rules:** Hard **45-minute cap**. If Supabase is not working cleanly by **4:45 PM**, revert to `localStorage` + JSON Export/Import and do not look back. If any box is unchecked at 4:00 PM, skip Supabase and invest that time in polish and testing.

---

## 7. Sprint Schedule (Today, 29 Nov 2026)

| Time | Milestone |
|---|---|
| **12:25 – 12:45** | Scaffold Next.js App Router + Tailwind inside `Let's See/`, verify `gemini-2.5-flash` JSON call in `/api/plan`, test 10s Windows 11 Snipping Tool clip + mic audio |
| **12:45 – 03:30** | Build curated data for 3 roles, `/api/plan` + deterministic fallback, progressive-reveal UI cards, and 3 Demo Personas |
| **03:30 – 04:00** | Wire 5-Q Micro-Diagnostic Quiz, live progress ticks, `/api/adjust`, `localStorage` + JSON export |
| **04:00** | **GATE CHECK:** Supabase yes/no (see Section 6) |
| **04:00 – 06:00** | `/api/explore` ("Not sure"), cached persona outputs, Warm Daylight Studio polish, mobile responsiveness |
| **06:00** | **HARD FEATURE FREEZE** — cut anything unfinished |
| **06:00 – 07:15** | Deploy to Vercel, test in incognito + phone, finalize `README.md` with screenshots |
| **07:15 – 08:05** | Dry run → record 3–4 min demo (live voiceover) → upload to Google Drive (*Anyone with link*) → paste link in `README.md` |
| **08:05 – 08:15** | Run Pre-Submission Audit & submit public GitHub link on Unstop |

---

## 8. Demo Video Script (3–4 Minutes, Live Voiceover)

| Timestamp | Beat |
|---|---|
| `0:00` | Problem in one line: scattered resources, generic advice, no sense of progress |
| `0:30` | **1. Where do I stand?** — Load profile + 5-Q diagnostic quiz → calibrated skill level |
| `1:15` | **2. What do I need?** — Gap analysis with explicit `"why"` reasoning & readiness % |
| `2:00` | **3. What do I do next?** — Time-budgeted roadmap + level-matched projects |
| `2:45` | Tick completed tasks → Readiness % and milestones update live |
| `3:10` | **"Adjust My Plan"** (*"I missed two weeks"*) → AI re-plans and explains what changed |
| `3:40` | Switch to **Second Persona** (*"Not sure"* / different hours) → visibly different output |
| `4:00` | Tech stack, Gemini AI architecture, closing tagline: *"Let's See — What will you do next?"* |

---

## 9. Pre-Submission Audit (8:00 – 8:15 PM)

- [ ] GitHub repository is **PUBLIC** (verified in an incognito browser)
- [ ] **Zero API keys** in code, `.env`, or git commit history
- [ ] `README.md` has **Google Drive demo link** at the top and opens **without login**
- [ ] Live **Vercel URL** works on desktop and mobile
- [ ] Two distinct personas produce visibly different, sensible roadmaps
- [ ] Every AI tool, model (`gemini-2.5-flash`), and third-party service is listed in `README.md`
- [ ] Repo link submitted on **Unstop**, then re-opened to confirm
