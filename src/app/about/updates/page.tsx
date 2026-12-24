import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { SITE_UPDATES } from "@/constants/site-updates";

// Linked from the About page only; it is deliberately not in any menu.

function formatDate(iso: string) {
  // Noon UTC keeps the calendar day the same in every time zone.
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function SiteUpdatesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans relative">
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[160px] pointer-events-none" />

      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/60">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link
            href="/about"
            aria-label="Back to About"
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="text-sm font-medium text-muted-foreground">About / Site Updates</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10 relative z-10 space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4 leading-tight">Site Updates</h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
            What has changed in AP Practice Partners, newest first.
          </p>
        </div>

        <ol className="space-y-6">
          {SITE_UPDATES.map(update => (
            <li key={`${update.date}-${update.title}`} className="border border-border rounded-2xl p-6 bg-card/40">
              <time dateTime={update.date} className="text-xs font-bold uppercase tracking-wider text-primary">
                {formatDate(update.date)}
              </time>
              <h2 className="font-semibold text-foreground text-lg mt-1 mb-3">{update.title}</h2>
              <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                {update.changes.map(change => (
                  <li key={change} className="flex gap-2.5">
                    <span className="mt-2 w-1 h-1 rounded-full bg-primary flex-shrink-0" />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
              {update.teacherNotes && update.teacherNotes.length > 0 && (
                <div className="mt-4 rounded-xl border border-border/60 bg-secondary/40 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    <GraduationCap className="w-3.5 h-3.5" /> For teachers
                  </p>
                  <ul className="space-y-1.5 text-sm text-muted-foreground leading-relaxed">
                    {update.teacherNotes.map(note => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
