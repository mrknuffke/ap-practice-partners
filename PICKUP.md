# SAS AP Practice Partners — Project Pickup Prompt

Use this to resume work in a new conversation.

---

## Project Summary

**SAS AP Practice Partners** is a Next.js (App Router) AI tutoring app for Singapore American School students preparing for AP exams. Each tutor is scoped to the official College Board CED for its course, enforces active-learning pedagogy, and uses Gemini Helium for streaming responses (centralized in `src/lib/ai-config.ts`; override with the `GEMINI_MODEL` env var).

**Repo:** `mrknuffke/ap-practice-partners` (the Next.js app is at the repo root)  
**Tech stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, Framer Motion, KaTeX, Google Gemini Helium  
**Auth:** Google OAuth via Auth.js v5, restricted to the `ALLOWED_DOMAINS` env var (supports comma-separated domains like `sas.edu.sg`) — see `src/auth.ts`, `src/components/Gatekeeper.tsx`  
**AI proxy:** `/src/app/api/tutor/route.ts` — streaming POST endpoint, no timeout issues

---

## Courses Supported (21 total)

All CED JSON files are in `src/constants/extracted-ceds/`. The course registry is in `src/constants/courses.ts`.

| Subject | Courses |
|---|---|
| Science | Biology, Chemistry, Environmental Science, Physics 1, Physics 2, Physics C (combined card) |
| Math | Calculus AB/BC, Statistics |
| History | US History |
| Gov/Politics | US Government & Politics, Comparative Government & Politics |
| English | English Language & Comp, English Literature & Comp |
| CS | Computer Science A |
| Economics | Macroeconomics, Microeconomics |
| Language | Spanish, French, Chinese Language & Culture |
| Other | African American Studies |

**AP Physics C** uses a combined course card — user selects Mechanics or E&M via a modal, then the URL param `?exam=mechanics` or `?exam=em` routes to the correct CED JSON pair.

**AP Calculus AB/BC** uses a single JSON (`ap-calculus-ab-and-bc.json`) covering both exams — the bot asks which sub-exam at session start.

**AP African American Studies** CED was hand-curated (PDF was incompatible with Gemini File API). File: `src/constants/extracted-ceds/ap-african-american-studies.json`.

**AP Statistics** CED was hand-curated (Nov 2026) from the **revised 2026-27 CED** (5 units, 4 Statistical Practices, 42 MCQ with 4 choices, 4 × 10-pt FRQs, no investigative task). Its `antiPatterns` lists the topics the revision removed (combining random variables, geometric, chi-square GOF, slope inference, departures from linearity, influential points), because Gemini's own knowledge follows the old 9-unit CED. It is in `MANUAL_CURATED` in `extractCeds.mjs`; the old PDF is in `SAS AP CEDs/archive/`.

---

## Key Files

| File | Purpose |
|---|---|
| `src/constants/courses.ts` | Course registry — all 21 courses, slugs, colors, subject areas, `COLOR_CLASSES` for Tailwind |
| `src/constants/activeLearning.ts` | `AP_PREP_ACTIVE_LEARNING_RULES`, `INTERACTION_MODES_INTRO`, `PEDAGOGY_ADAPTATIONS`, `CONTEXTUAL_METADATA_INSTRUCTION` |
| `src/lib/prompt-fragments.ts` | Shared prompt rules (`FORMATTING_RULES`, `STIMULUS_RULES`, `CED_SCOPE_RULES`) |
| `src/lib/math-sanitizer.ts` | Post-processing utility converting stray LaTeX to clean Unicode notation |
| `src/app/api/tutor/route.ts` | API route — loads CED JSON, assembles 6-section system prompt, streams Gemini response |
| `src/app/api/mentor-tip/route.ts` | Generates a fresh AI-powered mentor tip each session (no cache) |
| `src/app/api/mcq/generate/route.ts` | Generates 5 AP-style MCQ questions for a given unit/topic (grading is client-side; there is no MCQ grade route) |
| `src/app/api/mcq/units/route.ts` | Lists a course's units for the MCQ setup picker |
| `src/app/api/frq/generate/route.ts` | Generates multi-part FRQ questions |
| `src/app/api/frq/grade/route.ts` | Grades FRQ responses per-part with rubric |
| `src/app/api/source/generate/route.ts` | Generates DBQ/source-based exercises |
| `src/app/api/source/grade/route.ts` | Grades source-based essay responses |
| `src/app/api/oral/grade/route.ts` | Grades oral practice audio via Gemini |
| `src/app/api/summary/route.ts` | Generates end-of-session summary |
| `src/app/page.tsx` | Landing page — dashboard, mentor tip, study insights, pinned/starred courses, course grid |
| `src/app/tutor/[course]/page.tsx` | Chat interface — AI greeting, streaming, MCQ/FRQ/Source/Oral modules, live sidebar |
| `src/app/settings/page.tsx` | Settings — preferred name, appearance, Google account / sign out, role, voice, danger zone |
| `src/lib/metrics.ts` | Computes dashboard metrics (sessions, recent wins, current focus) from localStorage |
| `src/lib/useCollapsiblePanel.ts` | Collapse state + localStorage persistence + optional keyboard shortcut, used by the sidebar and tutor context pane |
| `src/components/Sidebar.tsx` | Left nav — real-time student name, navigation links, collapsible to an icon rail |
| `src/components/Gatekeeper.tsx` | Auth gate |
| `src/lib/auth-guard.ts` | `requireAuth()` — every API route calls it first and gets the session back |
| `src/lib/rate-limit.ts` | Per-user (email-keyed) hourly limits per route family; in-memory per server instance |
| `scripts/extractCeds.mjs` | CED extraction script — uploads PDFs to Gemini File API, extracts structured JSON |

---

## CED JSON Schema

Each file in `extracted-ceds/` follows this schema:

```json
{
  "courseName": "AP Biology",
  "courseSlug": "ap-biology",
  "practicesLabel": "Science Practices",
  "practices": "Detailed paragraph on assessed skills and weightings...",
  "units": [
    {
      "unitNumber": "1",
      "unitTitle": "Chemistry of Life",
      "examWeight": "8-11%",
      "keyTopics": ["Specific CED topic 1", "Specific CED topic 2", "..."]
    }
  ],
  "examFormat": {
    "multipleChoice": "60 questions, 1 hr 30 mins, 50% of total score",
    "freeResponse": "6 questions, 1 hr 30 mins, 50% of total score"
  },
  "antiPatterns": "What's explicitly out of scope..."
}
```

---

## System Prompt Architecture

The API route assembles a **6-section** system prompt (sections joined with `\n\n---\n\n`):

1. **Role + scope declaration** — course name, CED-only constraint
2. **CED block** — units with weightings + keyTopics, practices, exam format, anti-patterns
3. **`AP_PREP_ACTIVE_LEARNING_RULES`** — max 1 paragraph, mandatory question after every exchange, Bloom's progression, 6 modes, MCQ/FRQ style rules, `:::mcq:::` / `:::frq:::` / `:::source:::` / `:::oral:::` trigger format
4. **`PEDAGOGY_ADAPTATIONS[subjectArea]`** — subject-specific rules (science uses SP framing, history uses DBQ/LEQ/SAQ, CS uses Java only, language uses target language, etc.)
5. **`INTERACTION_MODES_INTRO` + `OFF_TOPIC_RULES`** — session opening instruction + scope enforcement
6. **`CONTEXTUAL_METADATA_INSTRUCTION`** — instructs the AI to append a `:::context{...}:::` block after EVERY response with `mode`, `alignmentScore`, `alignmentNote`, `currentObjective`, `currentUnit` — powers the live right-side sidebar

---

## Sidebar Tag System

The AI uses `:::tag {json} :::` blocks at the end of responses to trigger interactive modes or send metadata:

| Tag | Purpose |
|---|---|
| `:::mcq {"unit":"6","format":"independent","topic":"DNA replication"}:::` | Launches MCQ trainer; optional `topic` keeps all 5 questions on it and replaces the unit picker |
| `:::frq {"topic":"Cell Communication"}:::` | Launches FRQ simulator |
| `:::source {"topic":"Causation"}:::` | Launches Source/DBQ exercise (AP US History and AP English) |
| `:::oral {"topic":"¿Cómo celebras tu cumpleaños?"}:::` | Launches Oral Practice (Spanish, French, Chinese); `topic` is the graded question, which the tutor also states in chat because the oral screen does not show it |
| `:::context {"mode":"Socratic","alignmentScore":9,...}:::` | Updates live contextual sidebar (stripped from chat display) |

All tags are stripped from the displayed message content before rendering.

---

## localStorage Keys

| Key | Value |
|---|---|
| `student_name` | Student's first name |
| `starred_courses` | JSON array of starred course slugs |
| `ap_tutor_{slug}_{exam\|default}` | Full message history for a tutor session |
| `ap_metrics_cache` | Cached dashboard metrics |
| `app:role` | `"student"` or `"educator"`, set on `/welcome`; drives `FirstVisitGate` routing |
| `app:student-orientation-complete` / `app:educator-training-complete` | `"true"` once the role-specific onboarding flow is done |
| `sidebar_collapsed` / `context_pane_collapsed` | `"1"` / `"0"` — collapse state for the left nav and tutor session-context pane |

Auth is Google OAuth (Auth.js v5, `@sas.edu.sg` domain-restricted) as of commit `11c6d8c` — the classroom-code key/flow no longer exists.

---

## Dashboard Features

The landing page (`src/app/page.tsx`) includes:
- **Header**: Greeting + curriculum search bar (search is header-only)
- **Widgets row** (3-col):
  - Study Insights card — total sessions + current focus (most recently active course)
  - Recent Wins — completed MCQ/FRQ entries with scores
  - Mentor Tip — fresh AI-generated study tip per session via `/api/mentor-tip`
- **Pinned Courses** — starred courses shown at top with star icons
- **Course Grid** — all 21 courses grouped by subject, filterable by search

---

## Tutor Workspace Features

The tutor page (`src/app/tutor/[course]/page.tsx`) includes:
- **Header**: Back arrow, course badge, End & Summarize button, New Session button, Download/Email button (appears after summary)
- **Chat pane**: Streaming AI responses with markdown rendering, voice input, image attachment
- **Module system**: MCQ Trainer, FRQ Simulator, Source/DBQ Simulator, Oral Practice — all triggered by AI tags
- **MCQ results**: Per-question ✓/✗ breakdown with correct answer + explanation revealed for wrong answers
- **Right sidebar (live)**: Shows Current Mode, CED Alignment score bar + note, Current Unit, CED Objective — populated after every AI response via `:::context:::` parsing
- **Print/Download report**: Opens A4 landscape window with Download PDF + Email Teacher buttons, completed modules table, AI-generated session summary

---

## Design System

### Theme: "Cognitive Atelier" (light) + "Neon Lab" (dark)

**Light mode**
- Primary: deep emerald `oklch(0.42 0.13 163)` ≈ `#006c49`
- Background: off-white, pure white cards on subtle gray
- "No border" philosophy — tonal shifts define containers, not lines

**Dark mode**
- Primary: electric purple `oklch(0.76 0.17 302)` ≈ `#cc97ff`
- Secondary: cyan `oklch(0.83 0.13 213)` ≈ `#53ddfc`
- Background: near-black zinc `oklch(0.11 0.004 286)` ≈ `#0e0e10`
- Accent: lime `oklch(0.95 0.10 128)` ≈ `#e7ffc4`

**Typography**
- Heading font: **Plus Jakarta Sans** (`--font-plus-jakarta`)
- Body font: **Inter** (`--font-inter`)

**Token file:** `src/app/globals.css`

---

## Deployment

Deployed on Vercel from `main`: **https://ap-practice-partners.vercel.app** (production deploys since August 2026, sign-in restricted by `ALLOWED_DOMAINS`). Every push runs `npm run preflight` via the pre-push hook first; see CLAUDE.md, *Deploy Safety*.

---

## What's Working

- ✅ 21 courses, each with CED JSON, scoped tutor, and correct pedagogy
- ✅ Active-learning protocol enforced system-wide
- ✅ 6 interaction modes (Explain, Practice, Review, Visualize, Quick Review, Explanation Partner)
- ✅ Phase 2 interactive modules: MCQ Trainer, FRQ Simulator, Source/DBQ Simulator, Oral Practice
- ✅ MCQ per-question breakdown in results (✓/✗, correct answer + explanation for misses)
- ✅ FRQ results show per-part points (earned / max, colour-coded) with feedback for each part
- ✅ Live contextual sidebar: pedagogical mode, CED alignment score, current unit, CED objective
- ✅ Dashboard with Study Insights, Recent Wins, AI Mentor Tip (fresh per session)
- ✅ Starred/pinned courses on landing page
- ✅ AP Statistics on the revised 2026-27 CED, with an FRQ-type picker for the 4 new 10-point FRQ types (types defined in `PEDAGOGY_ADAPTATIONS.math`)
- ✅ Pre-exam mode keyed to the May 2027 AP exam dates (`AP_EXAM_DATES_2027` in `src/constants/examDates.ts`)
- ✅ Student name real-time sync across sidebar + settings
- ✅ Session summary (End & Summarize)
- ✅ Print/Download report: A4 landscape, Download PDF + Email Teacher, completed modules table
- ✅ Settings: preferred name, appearance, Google account / sign out, role, voice, danger zone
- ✅ Sign Out in the sidebar and in Settings (`src/lib/sign-out.ts`): clears the preferred name so the next person on a shared computer gets the name prompt; role, orientation progress and history stay
- ✅ Role (Student / Educator) switchable in Settings; the first switch to a role opens that role's orientation
- ✅ Physics C combined card with Mechanics/E&M selector
- ✅ Calculus AB/BC sub-selection
- ✅ Voice input (Web Speech API) on chat + FRQ textarea with animated soundwave indicator
- ✅ Natural spoken voice engine (`src/lib/speechSynthesis.ts`) with smart neural voice selection, LaTeX/Markdown text cleaning, and sentence chunking
- ✅ Per-message AI speech button (`TutorSpeechButton`) with animated audio wave playback
- ✅ Hands-free Voice Mode toggle in tutor workspace (automatically speaks replies upon stream completion)
- ✅ Voice preferences in Settings (`/settings`): voice selector with quality badges, test preview, speed slider, auto-speak default
- ✅ Dynamic multi-phase question loading experience (`PracticeQuestionLoadingState`) with 4-step generation tracker, elapsed timer, and rotating AP study strategies
- ✅ Optimized question generation latency: unit-scoped CED context and a low thinking level (`FAST_THINKING` in `src/lib/ai-config.ts`) for rapid structured JSON generation
- ✅ Image attachment support on FRQ submissions
- ✅ Theme toggle (light/dark)
- ✅ Tutorial, About, Feedback, Progress, Educator Guide pages
- ✅ Mobile view responsive layout for MCQ & FRQ setup confirmation modals and practice modules with safe clearance above MobileNav
- ✅ Resilient session persistence & storage self-healing: corrupted/legacy cached sessions auto-cleared, non-string message safety guards, transient error responses excluded from persistent storage, and distinct user messaging for expired auth (`401`) and rate limiting (`429`)
- ✅ API rate limits are per signed-in user, not per IP, so students behind one school network address don't share a single budget
- ✅ Chief Reader notes (`chiefReaderNotes` in a course's CED JSON) inform the tutor, question generation, and FRQ scoring: the grader uses them to judge whether wording meets each rubric point, without deducting for anything the rubric doesn't assess
- ✅ FRQ generation and grading use the selected Physics C exam (Mechanics vs. E&M)
- ✅ Unit tests (`npm test`, also run by preflight) for tag parsing (`src/lib/tutor-tags.ts`), model-JSON parsing (`src/lib/safe-json.ts`) and the math sanitizer
- ✅ Starting a new session from the resume prompt clears the session-context sidebar
- ✅ Source/DBQ and Oral Practice open from chat (their trigger formats are in the tutor prompt, limited to the courses their generators and graders are written for); source documents show "Document N", title and source line
- ✅ Topic-focused MCQ sets: asking the tutor for MCQs on a topic ("DNA replication") keeps all five questions on it
- ✅ Grader feedback on FRQ and source results renders markdown (italic alleles and species, subscripts)
- ✅ About page reflects current sign-in, privacy (paid Gemini tier, no app database), practice modules and course list (generated from `COURSES`); Site Updates log at `/about/updates`, linked from About only, kept current by the release protocol in `CLAUDE.md` and a preflight check
- ✅ Automated production deploy updater & error recovery: client-side deployment version detector (`AppVersionManager`) auto-reloads clients on new deployments and catches chunk load errors; custom `global-error.tsx` auto-recovers from client render crashes

---

## Known Gaps / Active Development

- **Rate limits are approximate** — counts are in-memory per Vercel instance, so a user can exceed a limit when requests land on different instances. A shared store (Upstash / Vercel KV) would make them exact
- **Context sidebar is empty after resuming a session** — `:::context:::` data isn't saved with the messages, so the sidebar stays blank until the tutor's next reply
- **Tutor page size** — `src/app/tutor/[course]/page.tsx` (~1,900 lines) holds the chat plus all four practice modules; splitting the modules out would make changes there safer
- **Gemini Helium only partly checked signed in** (2026-12-24, local dev): MCQ and FRQ generation, FRQ grading (MEDIUM thinking, ~7 s, scores judged fair by David), tutor chat on calculus at LOW thinking and the mentor tip all worked. **Not yet run on Helium:** source generation and grading, oral grading (the only route that sends audio; untested on any model since Gemini 3.5 Flash) and the session summary. Times on Helium: MCQ set ~9–13 s, FRQ 6–11 s, tutor replies 2–5 s
- **Chief Reader notes cover only AP Biology** — the other 20 courses have no `chiefReaderNotes` yet (`scripts/extractChiefReaderNotes.mjs` builds them from Chief Reader Report PDFs). PR #3 is still open; its remaining piece is the optional Claude tutor backend
- **Oral Practice** — MVP-level; could add audio playback, waveform visualization, more detailed per-criterion rubric display
- **Teacher dashboard** — no aggregate view across students (would require backend/database — out of current scope)

---

## Workflow Notes

- **Push gate:** `npm run preflight` must be green; it runs automatically in the pre-push hook and in CI. See CLAUDE.md, *Deploy Safety*, for the full sequence and the post-deploy checks.
- Commands run from the repo root: `npm run dev`, `npm run build`, `npm run preflight`
- Everything except the sign-in gate is behind Google sign-in and there is no test-auth fixture; signed-in behaviour is checked by hand (see CLAUDE.md, *Verification*)

---

## Re-Extraction Script Notes

`scripts/extractCeds.mjs` — run from the repo root:

```bash
node scripts/extractCeds.mjs
```

- Set `FORCE_REEXTRACT = false` for normal runs (skip already-extracted files)
- Set `FORCE_REEXTRACT = true` only to overwrite all files (e.g., after schema changes)
- `MANUAL_CURATED = ['ap-african-american-studies']` — always skipped regardless of flag
- 15s delay between files; 3x retry with backoff for rate limits
- Uses Gemini 4 Hydrogen for document reasoning (the app uses Gemini Helium, which reads PDFs as page images only unless told to keep the text layer)
- PDFs live in a `SAS AP CEDs/` folder next to the repo checkout (`../../SAS AP CEDs` relative to `scripts/`); they are not committed

---

## Environment Variables (`.env.local`)

```
GEMINI_API_KEY=...
AUTH_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
ALLOWED_DOMAINS=sas.edu.sg
```
