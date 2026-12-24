# Session notes (2026-12-24)

**Branch:** `claude/nifty-goodall-4uscpa`, commits ahead of origin, NOT pushed, NOT merged; main/prod unchanged. Preflight green.
**Done:** App default model is `gemini-helium` (3e3976a); extract scripts stay on `gemini-4-hydrogen` (Helium drops PDF text layer). Fixes: source/oral triggers + course limits, source doc attribution, topic MCQs (7751ef4); grader feedback renders markdown (27de98f); greeting offers Source/DBQ only in APUSH/English, Progress labels topic MCQs + tests, PICKUP updated (1fae2b4).
**Checked on Helium by David:** MCQ, FRQ gen + grading, tutor calculus at LOW, mentor tip. **Not run on Helium:** source gen/grade, oral grade (audio), summary (recorded in PICKUP Known Gaps).
**Also done:** Vercel has no GEMINI_MODEL. About page rewritten; Site Updates log at /about/updates (src/constants/site-updates.ts, full history); release protocol in CLAUDE.md + preflight check-site-updates.mjs ([no-log] in commit subject exempts).
**Next step:** David reviews /about and /about/updates signed in, and the log wording. Open question: PICKUP.md says 21 courses (there are 20). Push / PR / merge only when David asks; set the top log entry's date to the release day.
**Gotcha:** iCloud " 2" duplicates in .next/ break tsc: `find .next -name '* 2.*' -delete`.
**Uncommitted:** nothing.
