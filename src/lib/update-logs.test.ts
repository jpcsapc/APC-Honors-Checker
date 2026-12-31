import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/changelog/route";
import updateLogs from "./update-logs.json";

describe("What's new entries", () => {
  it("have unique ids that increase", () => {
    const ids = updateLogs.map((entry) => entry.id);
    expect(ids).toEqual([...new Set(ids)].sort((a, b) => a - b));
  });

  it("are complete", () => {
    for (const entry of updateLogs) {
      expect(entry.title.trim(), `title of ${entry.id}`).not.toBe("");
      expect(entry.description.trim(), `description of ${entry.id}`).not.toBe("");
      expect(Number.isNaN(Date.parse(entry.created_at)), `date of ${entry.id}`).toBe(false);
    }
  });

  it("are served exactly as written, without hidden ones", async () => {
    const { entries } = await (await GET()).json();
    expect(entries).toEqual(updateLogs.filter((entry) => entry.is_visible));
  });
});
