# Let's See — Step-by-Step Build Plan

> **Tagline:** *"What will you do next?"*  
> **Hackathon:** UnsaidTalks AI-Powered Career Development Platform (29 Nov 2026)  
> **Mode:** Solo Builder | **Current Phase:** Home v2, Multi-Theme, Floating AI & About Enhancements | **Hard Freeze:** 6:00 PM | **Target Submit:** 8:15 PM (Closes 8:30 PM)

---

## 1. Product Identity & Design System

| Attribute | Locked / Proposed Choice |
|---|---|
| **Name** | **Let's See** |
| **Tagline** | *"What will you do next?"* |
| **Stack & Hosting** | Next.js 16 (App Router, Turbopack) + React 19 + Tailwind CSS v4 on Vercel (`https://lets-see-ai.vercel.app/`) |
| **AI Engine** | Google Gemini (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen` fallback chain, verified on free tier) via server-side API routes |
| **Color Palette (v1 Default)** | **Warm Daylight Studio** — Canvas `#FAF8F5`, Cards `#FFFFFF`, Ink `#111827`, Primary Accent `#D97706` (Amber), Secondary/Progress `#0F766E` (Teal) |
| **Multi-Theme System (v2 — `✅ LOCKED`)** | CSS custom properties via `[data-theme="..."]` + Tailwind v4 `@theme inline` semantic tokens persisted in `localStorage`: **1. Warm Daylight Studio** (Default, light) · **2. Midnight Obsidian** (dark) · **3. Executive Slate** (dark) · **4. Botanical Sage** (light) · **5. Editorial Rose & Plum** (`#FFF5F7` canvas, `#BE185D` plum-rose, `#4C0519` ink — light). Compact Theme Swatch Pill in Header/Navbar on both Home & Workspace. |
| **Typography** | `Plus Jakarta Sans` (UI & headings) + `JetBrains Mono` (percentages, skill badges, hour budgets) |
| **Layout** | Dedicated Landing Experience (`/`, view-state `"landing"`) transitioning into the Single-Page Progressive Reveal Workspace (`"workspace"`) with a pinned 3-question stepper:<br>**1. Where do I stand?** → **2. What do I need?** → **3. What do I do next?** |

### Locked UI/UX Interaction Rules
- **Progressive Reveal:** Onboarding collapses into a compact editable Profile Pill on submit, smoothly auto-scrolls to the newly unlocked section, and lets the pinned top stepper jump/expand any completed stage.
- **Skill Picker:** Role-suggested quick-toggle chips + custom skill input + 3-level segmented buttons (`Beginner` / `Intermediate` / `Advanced`).
- **Adjust My Plan:** Sticky right-hand card on desktop (with quick presets like *"I missed 2 weeks"*) + slide-over sheet/button on mobile, showing a **"What Changed & Why"** diff card.
- **AI Loading States:** Theme-aware skeleton cards paired with a phased status ticker (*"Calibrating quiz..." → "Scoring role gaps..." → "Budgeting weekly hours..."*).
- **Evaluator Switching:** 3 hero persona pills on Step 1 **plus** a persistent **Demo Personas** switcher in the top navbar for 1-click switching from any stage.
- **Scoped Floating AI Companion (`✅ LOCKED`):** Inspired by Sapia.ai's Phai widget — a bottom-right orb FAB across both Home & Workspace with a dismissible whisper badge (`"Unsure where to start? Ask AI"`) on Landing. Starter chips return instant cards; custom questions hit `POST /api/companion` (Gemini fallback chain + deterministic fallback) and output **Structured Action Cards + `"why"` + 1-click CTAs** into Onboarding, Curated Roles, or Demo Personas — strictly adhering to Slide 11 (*"cards, not a chat blob"*).

---

## 2. Curated Data Architecture (3 Core Roles + Custom Role Path)

### The 3 Deeply Curated Roles (Mapped 1:1 to Brief Examples 1–3)
1. **AI/ML Engineer**
2. **Full Stack Developer**
3. **Data Scientist / Analyst**

Each curated role entry in `src/data/curatedBank.ts` includes:
- **10 core skills** with expected target levels (`Beginner` / `Intermediate` / `Advanced`) and priority weights.
- **Verified free resources** linking **only to stable landing pages** (official docs, MDN, roadmap/course homepages — never brittle deep links).
- **5 diagnostic MCQs** tied directly to the role's top skills (scenario/concept checks with code snippets).
- **3 level-matched project templates** (`Beginner`, `Intermediate`, `Advanced`) with step-by-step milestones and portfolio pitch.

### Custom Roles (e.g., Backend/Cloud, Cybersecurity, etc.)
- Routed through the dynamic Gemini custom-role path.
- Displayed with an explicit transparency badge: **`"AI-generated plan, not from our curated bank"`**.
- Skips the curated diagnostic quiz cleanly and relies on calibrated self-rating + AI gap reasoning.

---

## 3. Feature Build Status & Roadmap

### Phase 1 — Core Product (`✅ BUILT & VERIFIED ON VERCEL`)
0. **Step 0 — Home / Landing Page Baseline (`✅ BUILT` — commits `85eedf7`, `3cf6c77`)**
   - Split editorial hero (`LandingHero.tsx`), `HowItWorks.tsx` 3-step strip, `ResumeBanner.tsx`, and `LandingFooter.tsx`.
1. **Step 1 — Onboarding & Profile Pill (`✅ BUILT` — commit `81c6690`)**
   - `OnboardingForm.tsx` + `ProfilePill.tsx` + `Navbar.tsx` + 3 Demo Personas.
2. **Step 2 — "Not Sure" Career Discovery (`✅ BUILT` — commit `7c01f7f`)**
   - `POST /api/explore` + `CareerExplorer.tsx`.
3. **Step 3 — Hybrid Micro-Diagnostic Quiz (`✅ BUILT` — commit `7c01f7f`)**
   - `MicroQuiz.tsx` + `calibration.ts` comparing self-rating vs. 5-Q score with per-skill `why`.
4. **Step 4 — AI Skill-Gap & Readiness Diagnosis (`✅ BUILT` — commit `034d0b5`)**
   - `POST /api/plan` + `SkillGapView.tsx` (SVG readiness ring, Tomorrow Action, Have/Partial/Missing matrix).
5. **Steps 5–8 — Roadmap, Projects, Live Ticks & Adjust My Plan (`✅ BUILT` — commits `034d0b5`, `f070f68`)**
   - `RoadmapWorkspace.tsx` + `POST /api/adjust` + `planFallback.ts` + live readiness ticks + `localStorage` (`v4`) + JSON export.

---

### Phase 2 — Research-Backed Home v2, Multi-Theme & About Enhancements (`✅ LOCKED VIA 3-ROUND GRILL`)

- **0A. Site-Wide 5-Theme System (`3 Light + 2 Dark`, `Warm Daylight Studio` Default)**
  - Refactor existing hardcoded color tokens across `src/components/*.tsx` and `src/app/*.tsx` into CSS custom properties (`[data-theme="..."]` + Tailwind v4 `@theme inline`).
  - **5 Curated Themes:**
    1. **Warm Daylight Studio** *(Default, Light)*: `#FAF8F5` canvas · `#FFFFFF` surface · `#111827` ink · `#D97706` amber · `#0F766E` teal.
    2. **Midnight Obsidian** *(Dark)*: `#090D16` canvas · `#111827` surface · `#F3F4F6` ink · `#F59E0B` amber · `#10B981` emerald.
    3. **Executive Slate** *(Dark)*: `#0F172A` canvas · `#1E293B` surface · `#F8FAFC` ink · `#38BDF8` sky cyan · `#F59E0B` amber.
    4. **Botanical Sage** *(Light)*: `#F4F6F4` canvas · `#FFFFFF` surface · `#1C2E24` ink · `#2D6A4F` botanical green · `#B45309` ochre.
    5. **Editorial Rose & Plum** *(Light)*: `#FFF5F7` canvas · `#FFFFFF` surface · `#4C0519` deep plum ink · `#BE185D` rose-plum · `#9D174D` secondary.
  - Compact Theme Swatch Pill placed inside the sticky Header/Navbar on both Home and Workspace, persisted safely in `localStorage` (`lets-see:theme`) with pre-paint anti-FOUC handling and theme-adaptive SVG charts.

- **0B. Floating AI Career Companion (`Ask Let's See` FAB + `/api/companion`)**
  - Bottom-right persistent orb FAB visible across Home & Workspace, paired with a dismissible whisper badge (*"Unsure where to start? Ask AI"*) on landing.
  - Drawer with 4 instant starter chips (cached card responses) + custom question input powered by `POST /api/companion` (Gemini fallback chain + deterministic fallback).
  - Returns structured cards (`title`, `answer`, `why`, `tips`, `actionLabel`, `actionType`, `actionPayload`) with 1-click workspace deep-links.

- **0C. Enhanced Home Layout, Bento Cards & Interactive Sample**
  - **Sleek Header:** Brand Logo + Compact Theme Switcher Pill + subtle `"About"` jump link + `"Start My Plan →"` CTA.
  - **Bento Capabilities Grid:** 4 modular cards (*5-Q Calibration Diff*, *Exact Hour Budget Guardrail*, *Live "Adjust My Plan" Simulator*, *Curated Verified Docs*).
  - **Interactive Curated Tracks & Live Sample Mini-Quiz Card:** Tabbed switcher (*AI/ML Engineer · Full Stack Dev · Data Scientist*) with an interactive 1-question diagnostic sampler that reveals calibrated `"Why"` feedback + `"Continue Full 5-Q Check →"` CTA into Workspace.
  - **Student FAQ Accordion:** Zero-login, privacy, custom roles, and missed-week re-planning Q&A above the footer.

- **0D. About the Author Card (`#about`)**
  - **3-Layer Structured Profile Card:**
    - *Header:* GitHub profile photo (`avatars.githubusercontent.com/u/180491776?v=4`) + **Viraj Dayal** + `Solo Builder · UnsaidTalks Hackathon 2026` badge.
    - *Ordered Metadata Strip:* `Age: ~16` · `Lucknow, India` · `Senior Secondary (PCM · Fresher) · NIOS`.
    - *Builder Skill Tags:* `Python` · `HTML5 & CSS3` · `JavaScript` · `Kotlin` · `Android Development`.
    - *Bio & Mission:* Quote `"Jus'a li'l nerd try'n to do something..."` paired with 1-line mission (*"Built Let's See solo to replace scattered tabs with calibrated, time-budgeted roadmaps."*) + `Next.js 16 · Gemini Fallback · Tailwind v4` tech strip.
    - *Links:* GitHub (`github.com/ahamviraj`), Source Repo (`ahamviraj/lets-see`), Email (`ahamviraj@gmail.com`), Instagram (`@static_viraj`).

- **0E. Onboarding Accessibility Polish (`src/data/roles.ts`)**
  - Expand `YEAR_OPTIONS` with pre-college tracks: `"Middle School (~Class 8)"`, `"Secondary (Class 9–10)"`, `"Senior Secondary (Class 11–12)"`.

---

## 4. Mandatory Engineering Guardrails

- [x] **`why` field on every AI output**: Every calibration, gap, role fit, and re-plan item includes a visible `why` explanation on the card *(extend this rule strictly to `POST /api/companion` as well)*.
- [x] **Profile-hash caching**: Cache AI responses by normalized profile hash (pre-warmed for Demo Personas) via `src/lib/cache.ts`.
- [x] **Strict JSON Schema + Validation**: Enforce Gemini structured JSON (`responseMimeType: "application/json"` + Zod) + deterministic rule-based fallback (`planFallback.ts`).
- [ ] **Theme Contrast Integrity**: Zero unreadable text/border combos across all enabled light and dark themes (must check at 1280px desktop and 390px mobile).
- [x] **Zero Secrets in Repo**: `.env.local` in `.gitignore`, `.env.example` committed, `GEMINI_API_KEY` stored only in local `.env.local` and Vercel Environment Variables.

---

## 5. API Route Contracts

| Route | Status | Responsibility | Output Shape (Structured JSON) |
|---|---|---|---|
| `POST /api/explore` | ✅ Live | Rank 2–3 roles for `"Not sure"` users | `{ roles: [{ role, fitScore, why, starterAction }] }` |
| `POST /api/plan` | ✅ Live | Calibrate quiz + gap analysis + weekly roadmap + projects | `{ calibration, readinessPct, skillsHave, skillsPartial, skillsMissing, tomorrowAction, weeks, projects, why }` |
| `POST /api/adjust` | ✅ Live | Re-balance remaining weeks from ticks/missed time | `{ summaryOfChanges, why, updatedWeeks }` |
| `POST /api/companion` | 🔲 Planned | Scoped AI companion card responses from Home/Workspace FAB | `{ title, answer, why, tips, actionLabel, actionType, actionPayload }` |

---

## 6. Afternoon Execution Schedule (2:35 PM → 8:15 PM IST)

| Time | Milestone |
|---|---|
| **02:35 – 02:55** | Complete Interactive Grill (Home, Multi-Theme, Floating AI, About Author) & lock Phase 2 spec |
| **02:55 – 03:50** | Build Site-Wide Multi-Theme CSS Variable Architecture + Refactor components + Theme Switcher |
| **03:50 – 04:35** | Build `POST /api/companion` + Floating AI Companion FAB & Drawer |
| **04:35 – 05:25** | Build Expanded Home Bento Capabilities, Interactive Track Sampler, FAQ & About Card |
| **05:25 – 06:00** | Full multi-theme desktop + mobile (390px) browser audit + live preview + clean production build |
| **06:00** | **HARD FEATURE FREEZE** — cut anything unfinished |
| **06:00 – 07:15** | Deploy final build to Vercel, capture README screenshots, finalize `README.md` |
| **07:15 – 08:05** | Dry run → record 3–4 min demo (Windows 11 Snipping Tool + voiceover) → upload to Google Drive (*Anyone with link*) → paste URL in `README.md` |
| **08:05 – 08:15** | Run Pre-Submission Audit in incognito & submit public GitHub link on Unstop (Deadline: 8:30 PM) |

---

## 7. Demo Video Script (3–4 Minutes, Live Voiceover)

| Timestamp | Beat |
|---|---|
| `0:00` | Landing Hero showcase (highlight theme switcher + Floating AI teaser + 3 pains) |
| `0:30` | **1. Where do I stand?** — Load profile + 5-Q diagnostic quiz → calibrated skill level |
| `1:15` | **2. What do I need?** — Gap analysis with explicit `"why"` reasoning & readiness % |
| `2:00` | **3. What do I do next?** — Time-budgeted roadmap + level-matched projects |
| `2:45` | Tick completed tasks → Readiness % and milestones update live |
| `3:10` | **"Adjust My Plan"** (*"I missed two weeks"*) → AI re-plans and explains what changed |
| `3:40` | Switch to **Second Persona** (*"Not sure"* / different hours) → visibly different output + show scoped Floating AI Coach CTA |
| `4:00` | Tech stack, Gemini AI architecture, closing tagline: *"Let's See — What will you do next?"* |

---

## 8. Pre-Submission Audit (8:00 – 8:15 PM)

- [ ] GitHub repository is **PUBLIC** (verified in an incognito browser)
- [ ] **Zero API keys** in code, `.env`, or git commit history
- [ ] `README.md` has **Google Drive demo link** at the top and opens **without login**
- [ ] `README.md` documents all AI models (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-4-hydrogen`), routes (`/api/explore`, `/api/plan`, `/api/adjust`, `/api/companion`), and screenshots
- [ ] Live **Vercel URL** works cleanly on desktop and mobile across all themes
- [ ] Two distinct personas produce visibly different, sensible roadmaps
- [ ] Repo link submitted on **Unstop**, then re-opened to verify
