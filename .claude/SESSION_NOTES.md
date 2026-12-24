# Session notes (2026-12-24)

**Branch:** `claude/nifty-goodall-4uscpa` (local commits ahead of origin; NOT pushed, NOT merged; main/prod unchanged).
**Done:** Google docs checked (Hydrogen/Helium IDs, levels, audio, price). Checks 5a (MCQ) and 5b (FRQ, source) passed on Hydrogen. Fixes in 7751ef4: :::source/:::oral trigger formats in tutor prompt (course-limited), source viewer shows Document N/title/source, MCQ `topic` in tag + confirm screen + generator. 3e3976a: app default model -> `gemini-helium`; extract scripts stay on `gemini-4-hydrogen` (Helium drops PDF text layer by default).
**In progress:** signed-in checks on Helium. Re-run 5a/5b quickly, then 5c FRQ grading vs David's scores, 5d tutor calculus/physics at LOW, 5e source/oral grading + summary, 5f mentor tip (fallback text "Focus on understanding the *why*" = API failure).
**Next step:** David re-runs 5a on Helium; read dev log (scratchpad dev.log) for timings/errors.
**Open before push:** greeting in src/app/api/tutor/route.ts:147 offers Source/DBQ to all 21 courses; PICKUP.md tag table (lines ~122-125) says "APUSH only" and lacks MCQ `topic`. Ask David whether to match. Then PICKUP Known Gaps entry (step 6) and David checks GEMINI_MODEL in Vercel (step 7).
**Gotcha:** iCloud " 2" duplicates in .next/ break tsc: `find .next -name '* 2.*' -delete`.
**Uncommitted:** this file only.
