import { NextResponse } from "next/server";
import type { ChangelogEntry } from "@/lib/changelog";
import updateLogs from "@/lib/update-logs.json";

// The "What's new" popup shows exactly what is in src/lib/update-logs.json
const entries: ChangelogEntry[] = updateLogs;

export async function GET() {
  return NextResponse.json(
    { entries: entries.filter((entry) => entry.is_visible) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
