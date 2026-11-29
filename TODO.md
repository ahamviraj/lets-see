# Let's See — Project TODO & Launch Checklist

> **Deadline:** 29 Nov 2026 · **Hard Feature Freeze:** 6:00 PM IST · **Target Submit:** 8:15 PM IST (Unstop closes 8:30 PM)

---

## Phase 1: Core MVP (`✅ Done`)

- [x] Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4 scaffold (`2dd0781`)
- [x] `@google/genai` free-tier fallback chain (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen`) + schema validation
- [x] Step 1: `OnboardingForm`, `ProfilePill`, `Navbar` with 3-step stepper, 3 Demo Personas (`81c6690`)
- [x] Steps 2–3: Curated 3-role bank (`curatedBank.ts`), `POST /api/explore`, `CareerExplorer`, 5-Q `MicroQuiz` calibration (`7c01f7f`)
- [x] Steps 4–8: `POST /api/plan`, `POST /api/adjust`, deterministic `planFallback.ts`, `SkillGapView`, `RoadmapWorkspace`, live readiness ticks, JSON export (`034d0b5`)
- [x] Vercel live deploy verified (`https://lets-see-ai.vercel.app/`), mobile 390px stepper fix, `suppressHydrationWarning`, task ID normalization (`f070f68`)
- [x] Home / Landing Page baseline: `LandingHero`, `HowItWorks`, `ResumeBanner`, `LandingFooter` (`85eedf7`, `3cf6c77`)
- [x] Competitive, UI & Hackathon compliance research (`../RESEARCH_REPORT.md`)

---

## Phase 2: Home v2, 5-Theme System, Floating AI & About (`🔲 Ready to Build`)

### Step A — Interactive Grill Lock (`✅ Completed`)
- [x] Lock **Home** card sections (Bento Capabilities, Interactive Curated Tracks + Live 1-Q Sampler, About Card, FAQ Accordion) & sleek Header (`Logo · Theme Swatches · About · Start My Plan`)
- [x] Lock **Floating AI Companion** (`Ask Let's See` bottom-right orb FAB + dismissible whisper badge on Landing, instant starter cards + `/api/companion` Gemini structured cards on Home & Workspace)
- [x] Lock **5-Theme Collection** (`Warm Daylight Studio` default · `Midnight Obsidian` · `Executive Slate` · `Botanical Sage` · `Editorial Rose & Plum`) + Header Swatch Pill
- [x] Lock **About the Author** 3-layer profile card (`Viraj Dayal` · `~16` · `Lucknow` · `Senior Secondary PCM · NIOS` · GitHub photo · `Python`, `HTML5 & CSS3`, `JavaScript`, `Kotlin`, `Android Development` · `ahamviraj@gmail.com` · `@static_viraj`)
- [x] Lock **Onboarding Accessibility Polish** (add Middle School ~8th, Secondary 9–10, Senior Secondary 11–12 to `YEAR_OPTIONS`)

### Step B — Site-Wide 5-Theme Architecture & Pre-College Polish (`✅ Done`)
- [x] Define `[data-theme="..."]` CSS custom properties for all 5 themes (`daylight`, `obsidian`, `slate`, `sage`, `rose`) + `@theme inline` tokens in `src/app/globals.css`
- [x] Add hydration-safe theme persistence (`lets-see:theme`) & blocking pre-paint script in `src/app/layout.tsx` + configure `next.config.ts` `images.remotePatterns` for `avatars.githubusercontent.com`
- [x] Build `<ThemeSwitcher />` compact swatch pill (`src/components/ThemeSwitcher.tsx`) mounted inside Landing header and Workspace `Navbar.tsx`
- [x] Migrate hardcoded hex colors (~197 occurrences) across all `src/components/*.tsx` and `src/app/page.tsx` to semantic theme tokens (including SVG progress rings & chart fills)
- [x] Update `YEAR_OPTIONS` in `src/data/roles.ts` with `"Middle School (~Class 8)"`, `"Secondary (Class 9–10)"`, and `"Senior Secondary (Class 11–12)"`

### Step C — Scoped Floating AI Companion (`Ask Let's See`) (`✅ Done`)
- [x] Add `POST /api/companion` route with Zod schema, Gemini fallback chain, profile-hash cache, and deterministic quick-answer fallback
- [x] Build bottom-right Floating AI Button + dismissible whisper badge (`FloatingAICompanion.tsx`) inspired by Sapia.ai Phai FAB
- [x] Build structured AI response drawer (4 instant starter chips, custom input, Answer + `why` + tips + 1-click Action CTA jumping straight into Onboarding/Persona/Role/Explorer)

### Step D — Enhanced Home Bento Cards, Live Track Sampler, FAQ & About Viraj (`✅ Done`)
- [x] Update Home header (`Logo · Theme Swatches · About jump link · Start My Plan →`)
- [x] Build `BentoCapabilities.tsx` (4 cards: 5-Q Calibration Diff, Exact Hour Budget, Live Adjust Simulator, Verified Docs)
- [x] Build `CuratedTracksPreview.tsx` (switch AI/ML · Full Stack · Data Science tabs, answer 1 real MCQ live, reveal calibrated `"Why"` snippet + `"Continue Full 5-Q Check →"` CTA)
- [x] Build `AboutAuthor.tsx` (`#about` 3-layer card with GitHub avatar, Viraj Dayal, ~16 · Lucknow · NIOS PCM Fresher, skills, GitHub bio quote, 1-line mission, tech strip, GitHub/Repo/Email/Instagram links)
- [x] Build `HomeFaq.tsx` (accessible accordion covering zero-login, data privacy, custom roles, and missed weeks)

### Step E — QA, Build & 5-Minute Live Preview (`✅ Done`)
- [x] Run `npm run lint` (0 errors, 0 warnings)
- [x] Run `npm run build` cleanly
- [x] Verify desktop (`1280px`) and mobile (`390px`) zero overflow & zero console errors across all themes
- [x] Test Floating AI Companion fallback + live Gemini call + workspace handoff CTA
- [x] Commit & push all Phase 2 changes to `origin/main` and confirm Vercel production deploy

### Step F — Supabase Cloud Auth & Personalized User Dashboard (`✅ Built`)
- [x] Generate 2 new UI/UX inspiration mockups (`07_auth_and_account_switcher.png`, `08_personalized_user_dashboard.png`) in `../UI/UX_inspiration/`
- [x] Create `supabase/schema.sql` (`user_workspaces` table + RLS policies) & `src/lib/supabase.ts` (`fetchCloudWorkspace`, `saveCloudWorkspace`)
- [x] Build `AuthModal.tsx` (Email/Password Sign In & Sign Up + frictionless `"Continue as Guest"` bypass)
- [x] Build `UserDashboard.tsx` (Personalized Welcome card, Live Readiness ring, Task/Hours KPIs, Tomorrow's Focus, Skill Snapshot, Cloud Sync status)
- [x] Wire Dashboard tab + Sign-In account pill into `Navbar.tsx` and `page.tsx` with debounced cloud auto-sync
- [x] **Manual Setup (Viraj):** Paste `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` + Vercel Env Vars and run `supabase/schema.sql` in Supabase SQL Editor

---

## Phase 3: Mandatory Submission Sprint (`6:00 PM – 8:15 PM IST`)

- [x] **6:00 PM HARD FEATURE FREEZE** — Stop adding features; switch 100% to docs, screenshots & recording
- [x] Capture clean screenshots of updated Landing Page (light + dark theme), Quiz Calibration, Skill Gap, Roadmap + Adjust My Plan, and Floating AI Companion
- [x] Replace `[TODO: Add 2-3 screenshots...]` in `README.md` with actual images & captions
- [x] Update `README.md` with `/api/companion`, multi-theme UX, and About/Credits info
- [x] Do 1 full timed dry-run of the 3–4 min demo script (`PLAN.md` Section 7)
- [x] Clear `localStorage` so recording starts clean from frame 1 on the live Vercel URL
- [ ] Record 3–4 min demo video via Windows 11 Snipping Tool + sync/add voiceover
- [ ] Upload demo video to Google Drive → set permissions to **"Anyone with the link"** → test opening in Incognito
- [ ] Paste Google Drive link at top of `README.md` and push final commit
- [ ] Run final Pre-Submission Audit (`PLAN.md` Section 8):
  - [x] Confirm GitHub repo is **PUBLIC** in Incognito
  - [ ] Confirm zero secrets/API keys anywhere in files or git history
  - [x] Confirm Vercel URL works in Incognito & mobile
  - [ ] Submit GitHub link on **Unstop** before **8:15 PM**, then re-open submission to confirm!
