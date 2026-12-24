# Session notes (2026-12-24)

**Branch:** `claude/nifty-goodall-4uscpa`, commits ahead of origin, NOT pushed, NOT merged; main/prod unchanged. Preflight green at 1fae2b4.
**Done:** App default model is `gemini-helium` (3e3976a); extract scripts stay on `gemini-4-hydrogen` (Helium drops PDF text layer). Fixes: source/oral triggers + course limits, source doc attribution, topic MCQs (7751ef4); grader feedback renders markdown (27de98f); greeting offers Source/DBQ only in APUSH/English, Progress labels topic MCQs + tests, PICKUP updated (1fae2b4).
**Checked on Helium by David:** MCQ, FRQ gen + grading, tutor calculus at LOW, mentor tip. **Not run on Helium:** source gen/grade, oral grade (audio), summary (recorded in PICKUP Known Gaps).
**Next step:** step 7: David checks whether GEMINI_MODEL is set in Vercel (it would override gemini-helium). Then push the branch / open a PR / merge only when David asks.
**Gotcha:** iCloud " 2" duplicates in .next/ break tsc: `find .next -name '* 2.*' -delete`.
**Uncommitted:** nothing.
