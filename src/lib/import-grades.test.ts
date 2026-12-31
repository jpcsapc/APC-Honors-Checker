import { describe, expect, it } from "vitest";
import { importCollegeGrades, importShsGrades } from "./import-grades";

// Made-up records in the shape of the RAMS response
const entry = (year: number, term: number | string, code: string, grade: string, period = 6, extra = {}) => ({
  subject_id: code, subject_code: code, units: "3.00", grade, period_id: period,
  term: { school_year: String(year), term: String(term) }, ...extra,
});

function college(...grades: unknown[]) {
  const result = importCollegeGrades({ grades });
  if ("error" in result) throw new Error(result.error);
  return result;
}
function shs(...grades: unknown[]) {
  const result = importShsGrades({ grades });
  if ("error" in result) throw new Error(result.error);
  return result;
}

describe("college import", () => {
  it("keeps every school year and extra terms", () => {
    const { terms, summary } = college(
      ...[2020, 2021, 2022, 2023, 2024].map((year) => entry(year, 1, `SUB${year}`, "4.00")),
      entry(2020, 4, "SUMMER1", "3.50"),
    );
    expect(Object.keys(terms).sort()).toEqual([
      "Year 1 Term 1", "Year 1 Term 4", "Year 2 Term 1", "Year 3 Term 1", "Year 4 Term 1", "Year 5 Term 1",
    ]);
    expect(terms["Year 1 Term 4"]).toEqual([{ subjectCode: "SUMMER1", unit: 3, grade: "3.5", honorPoints: 10.5 }]);
    expect(summary).toEqual({ imported: 6, schoolYears: 5, skipped: [], notes: [] });
  });

  it("uses the final grade over the midterm, in either order", () => {
    const { terms, summary } = college(
      entry(2020, 1, "A", "2.00", 5), entry(2020, 1, "A", "3.00", 6),
      entry(2020, 1, "B", "R", 6), entry(2020, 1, "B", "1.00", 5),
    );
    expect(terms["Year 1 Term 1"].map((row) => row.grade)).toEqual(["3", "R"]);
    expect(summary).toMatchObject({ imported: 2, skipped: [] });
  });

  it("names the subjects that only have a midterm grade", () => {
    const { summary } = college(
      entry(2020, 1, "DONE", "2.00", 5), entry(2020, 1, "DONE", "3.00", 6),
      entry(2020, 2, "ONGOING1", "2.00", 5), entry(2020, 2, "ONGOING2", "P", 5),
      entry(2020, 2, "BLANK", "", 5), entry(2020, 2, "NATSER1", "4.00", 5),
    );
    expect(summary.notes[0]).toMatch(/^2 subjects have only a midterm grade so far: ONGOING1, ONGOING2\./);
    expect(college(entry(2020, 1, "DONE", "3.00")).summary.notes).toEqual([]);
  });

  it("keeps 0.00 as a failing grade", () => {
    expect(college(entry(2020, 1, "A", "0.00")).terms["Year 1 Term 1"][0].grade).toBe("0.00");
  });

  it("reports what it cannot import or count", () => {
    const { summary } = college(
      entry(2020, 1, "A", "4.00"), entry(2020, 1, "A", "3.00"),
      entry(2020, 1, "", "4.00"),
      { subject_code: "LOST", grade: "4.00" },
      entry(2020, 1, "PENDING", ""),
      entry(2020, 1, "NATSER1", ""),
    );
    expect(summary.imported).toBe(3);
    expect(summary.skipped.flatMap((group) => group.subjects)).toEqual([
      "LOST", "A, grade 3.00 (2020 Term 1)", "Unnamed subject (2020 Term 1)",
    ]);
    expect(summary.notes).toHaveLength(1);
    expect(summary.notes[0]).toMatch(/^1 subject is shown but not counted/);
  });

  it("rejects files without grades", () => {
    for (const json of [null, [], {}, { grades: [] }, { grades: "x" }, { grades: [null] }]) {
      expect(importCollegeGrades(json)).toHaveProperty("error");
      expect(importShsGrades(json)).toHaveProperty("error");
    }
  });
});

describe("SHS import", () => {
  it("does not round 84.95 up to 85", () => {
    const { terms } = shs(entry(2020, 1, "MATH", "84.90", 5), entry(2020, 1, "MATH", "85.00", 6), entry(2020, 1, "SCI", "84.95"));
    expect(terms["Grade 11 Term 1"]).toEqual([
      { subjectCode: "MATH", grade: "84.95" }, { subjectCode: "SCI", grade: "84.95" },
    ]);
  });

  it("reports a third school year instead of adding it to Grade 12", () => {
    const { terms, summary } = shs(entry(2020, 1, "A", "90"), entry(2022, 1, "B", "91"), entry(2023, 1, "C", "4.00", 5), entry(2023, 1, "C", "4.00", 6));
    expect(terms["Grade 12 Term 1"]).toEqual([{ subjectCode: "B", grade: "91" }]);
    expect(summary.imported).toBe(2);
    expect(summary.skipped).toEqual([{ reason: expect.stringContaining("first two school years"), subjects: ["C (2023 Term 1)"] }]);
  });

  it("reports extra terms and missing grades", () => {
    const { summary } = shs(entry(2020, 1, "A", "90"), entry(2020, 4, "B", "90"), entry(2020, 1, "C", ""));
    expect(summary.imported).toBe(1);
    expect(summary.skipped.map((group) => group.subjects)).toEqual([["B (2020 Term 4)"], ["C (2020 Term 1)"]]);
  });

  it("moves PE grades to their own fields", () => {
    const { pe, terms, summary } = shs(
      entry(2020, 1, "SHPEH01", "90"), entry(2020, 2, "X", "95", 6, { subject: { name: "Physical Education and Health 2" } }),
      entry(2021, 1, "SHPEH03", "92"),
    );
    expect(pe).toEqual({ pe1: "90", pe2: "95", pe3: "92", pe4: "" });
    expect(Object.values(terms).flat()).toEqual([]);
    expect(summary.imported).toBe(3);
    expect(summary.notes).toEqual(["PE 3 isn't counted until PE 4 also has a grade."]);
  });
});
