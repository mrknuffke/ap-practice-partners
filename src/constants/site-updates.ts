/**
 * The site update log, shown at /about/updates (linked from the About page only).
 *
 * Newest entry first. Every release that changes what students or teachers see
 * adds an entry here: see "Release protocol" in CLAUDE.md. Preflight
 * (scripts/preflight/check-site-updates.mjs) fails a push that changes src/ or
 * public/ without touching this file, unless a commit says [no-log].
 *
 * Write for students and teachers: what changed for them, in plain language,
 * no file names or code. `teacherNotes` holds what teachers and admins need
 * on top of that: AI model changes, privacy, known issues.
 */

export interface SiteUpdate {
  /** Release date, YYYY-MM-DD (the day it went live). */
  date: string;
  title: string;
  changes: string[];
  teacherNotes?: string[];
}

export const SITE_UPDATES: SiteUpdate[] = [
  {
    date: "2026-12-24",
    title: "A new AI model, topic-focused practice, and Source/DBQ fixes",
    changes: [
      "Ask the tutor for multiple-choice questions on one topic (for example, “DNA replication”) and all five questions stay on that topic.",
      "Source/DBQ exercises (AP US History and AP English) and Oral Practice (Spanish, French, Chinese) now open when you ask for them. Before, most requests opened an FRQ instead.",
      "Each document in a Source/DBQ exercise now shows its number, title and source line, so you can source it the way the exam expects.",
      "Grading feedback shows italics and subscripts properly instead of stray asterisks.",
      "The Progress page labels topic-focused question sets with their unit and topic.",
      "A new About page and this update log.",
    ],
    teacherNotes: [
      "The AI model is now Google Gemini Helium (previously Gemini 3.5 Flash). In testing, question sets loaded in about 9–13 seconds and tutor replies in 2–5 seconds.",
      "FRQ grading was spot-checked against teacher scores and judged fair. Source/DBQ grading and Oral Practice grading have not yet been re-checked on the new model; please report anything that looks wrong.",
      "The tutor's greeting now offers Source/DBQ exercises only in AP US History and the AP English courses.",
    ],
  },
  {
    date: "2026-11-06",
    title: "AP Statistics update and May 2027 exam dates",
    changes: [
      "AP Statistics follows the revised 2026–27 Course and Exam Description, including its new FRQ types.",
      "Pre-exam wellness mode uses the May 2027 AP exam dates.",
      "Fixed: fractions and prices sometimes displayed wrongly in questions and summaries.",
      "Fixed: the session sidebar could briefly show raw code while a reply was arriving.",
      "Fixed: a practice module could crash if the AI sent back an unexpected reply.",
    ],
  },
  {
    date: "2026-11-03",
    title: "Fairer usage limits and Chief Reader guidance in grading",
    changes: [
      "Usage limits now apply to each student, not to the whole school network, so classmates no longer share one budget.",
      "AP Biology FRQ grading draws on guidance from College Board Chief Reader Reports.",
      "AP Physics C FRQs follow the exam you choose (Mechanics or Electricity & Magnetism).",
      "Starting a new session clears the session sidebar.",
    ],
  },
  {
    date: "2026-10-28",
    title: "Sign out and role switching",
    changes: [
      "Sign Out is in the sidebar. Signing out also clears your name, so the next person on a shared computer isn't greeted as you.",
      "Switch between the student and teacher role in Settings.",
    ],
  },
  {
    date: "2026-10-14",
    title: "A natural speaking voice and smoother updates",
    changes: [
      "Voice Mode reads tutor replies aloud in a natural-sounding voice, with voice choices in Settings.",
      "A loading screen shows each step while your practice questions are being written.",
      "Saved sessions repair themselves if they become damaged.",
      "Clearer messages when your sign-in has expired or you've reached a usage limit.",
      "The app refreshes itself after an update, so you're never left on an old version.",
    ],
  },
  {
    date: "2026-09-18",
    title: "Pick up where you left off",
    changes: [
      "When you return to a course, choose to continue your last tutor chat or start fresh.",
      "MCQ and FRQ setup screens fit on phones without hiding behind the bottom bar (October 8).",
    ],
    teacherNotes: [
      "Every release is now checked automatically before it goes live: the site builds, every page loads, and every AI feature refuses visitors who aren't signed in.",
    ],
  },
  {
    date: "2026-08-25",
    title: "School Google sign-in and practice setup choices",
    changes: [
      "Sign in with your school Google account. Classroom codes are retired.",
      "Before a practice set starts, choose the unit and question format (independent or passage-based) for MCQs, and the question type for FRQs.",
      "Side panels collapse, and layouts adjust when you open or close them.",
      "Math displays properly in questions, feedback and chat, with no raw code.",
      "Better layouts on phones.",
      "If the AI service has a problem, the tutor tells you plainly instead of failing silently (August 29).",
    ],
    teacherNotes: [
      "Access is limited to school Google accounts.",
    ],
  },
  {
    date: "2026-08-04",
    title: "A faster AI model and Chief Reader notes",
    changes: [
      "A faster, more capable AI model behind every tutor.",
      "The AP Biology tutor uses a more detailed list of CED topics and guidance from College Board Chief Reader Reports (2021–2025).",
    ],
    teacherNotes: [
      "The AI model changed from Google Gemini 2.5 Flash to Gemini 3.5 Flash.",
    ],
  },
  {
    date: "2026-05-01",
    title: "Pre-exam wellness mode",
    changes: [
      "In the 24 hours before your AP exam, the tutor keeps answers short, adds rest and sleep tips, and nudges you to log off. A banner at the top of the chat shows it's on.",
      "Onboarding remembers how far you got, and you can skip it.",
      "Fixed: onboarding buttons on phones were covered or didn't advance.",
    ],
  },
  {
    date: "2026-04-19",
    title: "Onboarding for students and teachers",
    changes: [
      "A new welcome screen: choose student or teacher, then take a short orientation (students) or a seven-step training module (teachers).",
      "Species names, gene symbols and titles appear in italics, as in AP materials.",
      "FRQ feedback shows the question and your answer next to the grader's comments.",
      "Voice typing keeps listening through short pauses until you press stop.",
    ],
    teacherNotes: [
      "Usage limits and size limits were added to every AI feature to protect the service.",
    ],
  },
  {
    date: "2026-04-11",
    title: "The AP Study Bots dashboard",
    changes: [
      "A new home dashboard: star your courses, and see Study Insights, Recent Wins and a mentor tip.",
      "New Progress and Settings pages.",
      "A live session sidebar shows how your conversation lines up with the course's CED.",
      "MCQ results show a question-by-question breakdown.",
      "Download a session report as a PDF.",
      "Start Review jumps straight into a pinned or searched course.",
      "Tutor replies appear smoothly instead of in jumps.",
      "An interactive tutorial shows good and bad ways to use the tutor.",
    ],
  },
  {
    date: "2026-04-07",
    title: "A new look, light and dark mode",
    changes: [
      "A redesigned look with light and dark themes.",
      "Tutors praise the specific things you said, not a generic “great job”.",
      "Tutors support your thinking instead of doing it for you, with guidance for educators on how to use them well.",
      "A “Use it well” section in the student tutorial.",
    ],
  },
  {
    date: "2026-04-05",
    title: "AP Practice Partners launches",
    changes: [
      "AI tutors for 21 AP courses, each limited to its College Board Course and Exam Description (CED). AP Physics C: Mechanics and Electricity & Magnetism share one tutor.",
      "Practice modules: AP-style multiple choice, an FRQ simulator, Source/DBQ exercises and Oral Practice.",
      "End & Summarize gives you a summary of the session.",
      "Each course tutor has its own link you can share.",
      "Diagrams and tables display in the chat.",
      "Access with a classroom code.",
    ],
    teacherNotes: [
      "Tutors were powered by Google Gemini 2.5 Flash.",
    ],
  },
];
