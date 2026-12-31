import { describe, expect, it } from "vitest";
import releases from "../../updates.json";
import { findUpdateMistakes } from "./updates";

const update = { title: "Title", description: "Description" };

describe("updates.json", () => {
  it("has no mistakes", () => {
    expect(findUpdateMistakes(releases)).toEqual([]);
  });
});

describe("findUpdateMistakes", () => {
  it("accepts the newest release first", () => {
    expect(
      findUpdateMistakes([
        { date: "2027-02-01", updates: [update] },
        { date: "2027-01-01", updates: [update, update] },
      ])
    ).toEqual([]);
  });

  it.each([
    ["an empty file", [], "at least one release"],
    ["an impossible date", [{ date: "2027-02-30", updates: [update] }], "real date"],
    ["another date format", [{ date: "01/31/2027", updates: [update] }], "real date"],
    ["no updates", [{ date: "2027-01-01", updates: [] }], "at least one update"],
    ["a missing title", [{ date: "2027-01-01", updates: [{ description: "Text" }] }], "missing its title"],
    ["a blank description", [{ date: "2027-01-01", updates: [{ title: "Title", description: " " }] }], "missing its description"],
    ["a misspelled field", [{ date: "2027-01-01", updates: [{ ...update, titel: "Title" }] }], 'unknown field "titel"'],
    [
      "the newest release at the bottom",
      [{ date: "2027-01-01", updates: [update] }, { date: "2027-02-01", updates: [update] }],
      "newest release first",
    ],
    [
      "a repeated date",
      [{ date: "2027-01-01", updates: [update] }, { date: "2027-01-01", updates: [update] }],
      "use each date only once",
    ],
  ])("explains %s", (_name, file, message) => {
    const mistakes = findUpdateMistakes(file);
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]).toContain(message);
  });
});
