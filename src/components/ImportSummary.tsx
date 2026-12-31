import type { ImportSummary as Summary } from "@/lib/import-grades";

const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? "" : "s"}`;

export function ImportSummary({ summary, onDismiss }: { summary: Summary; onDismiss: () => void }) {
  const skippedCount = summary.skipped.reduce((sum, group) => sum + group.subjects.length, 0);

  return (
    <div role="status" className="flex items-start gap-3 w-full max-w-md text-left text-xs leading-relaxed text-muted-foreground bg-card border border-border rounded-md px-3 py-2">
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="font-medium text-foreground">
          Imported {count(summary.imported, "subject")} from {count(summary.schoolYears, "school year")}.
        </p>
        {summary.notes.map((note) => <p key={note}>{note}</p>)}
        {skippedCount > 0 && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            <p className="font-medium text-amber-600 dark:text-amber-400">Not imported ({skippedCount}):</p>
            {summary.skipped.map((group) => (
              <p key={group.reason} className="break-words">
                <span className="text-foreground">{group.reason}:</span> {group.subjects.join("; ")}
              </p>
            ))}
          </div>
        )}
      </div>
      <button onClick={onDismiss} aria-label="Dismiss import summary" className="hover:text-foreground shrink-0 text-base leading-none">×</button>
    </div>
  );
}
