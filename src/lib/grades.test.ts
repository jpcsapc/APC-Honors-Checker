import { describe, expect, it } from "vitest";
import {
  combineTermAverages,
  gradePoints,
  isFailingGrade,
  isGradeInput,
  isUnknownGrade,
  latinHonorFor,
  officialGpa,
  parseShsGrade,
  parseTermAverage,
  preciseGpa,
  summarizeGrades,
} from "./grades";

const subject = (grade: string, unit = 3, subjectCode = "SUBJ") => ({ subjectCode, unit, grade });
const gpaOf = (rows: ReturnType<typeof subject>[]) => {
  const { honorPoints, gpaUnits } = summarizeGrades(rows);
  return officialGpa(honorPoints, gpaUnits);
};

describe("college GPA", () => {
  it("matches the handbook sample without repeats (p. 38)", () => {
    expect(gpaOf(["2.5", "3.5", "3.0", "2.5", "1.5"].map((g) => subject(g)))).toBe(2.6);
  });

  it("matches the handbook sample with repeats and a failing grade (p. 39)", () => {
    const rows = ["2.0", "R", "1.5", "0.0", "R"].map((g) => subject(g));
    expect(summarizeGrades(rows)).toEqual({ honorPoints: 10.5, gpaUnits: 9, loadUnits: 15, repeats: 2 });
    expect(gpaOf(rows)).toBe(1.17);
  });

  it("does not lower the GPA for an R", () => {
    expect(gpaOf([subject("4.0"), subject("4.0"), subject("R")])).toBe(4);
  });

  it("weights the overall GPA by units, not by year", () => {
    // Three 36-unit years at 3.9 and one 12-unit year at 3.0
    expect(officialGpa(3.9 * 108 + 3.0 * 12, 120)).toBe(3.81);
  });

  it("ignores NATSER, blank, unfinished and off-scale rows", () => {
    expect(
      gpaOf([
        subject("4"),
        subject("1.0", 3, "natser1"),
        subject(""),
        subject("N"),
        subject("3.7"),
        subject("1.0", 0),
        subject("1.0", 3, " "),
      ])
    ).toBe(4);
  });

  it("returns 0 when nothing counts", () => {
    expect(gpaOf([])).toBe(0);
    expect(gpaOf([subject("R")])).toBe(0);
  });
});

describe("rounding and Latin honors", () => {
  it("rounds to four decimals, then two", () => {
    expect(officialGpa(3.795, 1)).toBe(3.8);
    expect(officialGpa(3.7949, 1)).toBe(3.79);
    expect(officialGpa(3.79495, 1)).toBe(3.8);
    expect(preciseGpa(10.5, 9)).toBe(1.1667);
  });

  it.each([
    [4.0, "Summa Cum Laude"],
    [3.8, "Summa Cum Laude"],
    [3.79, "Magna Cum Laude"],
    [3.6, "Magna Cum Laude"],
    [3.59, "Cum Laude"],
    [3.4, "Cum Laude"],
    [3.39, "Academic Distinction"],
    [3.0, "Academic Distinction"],
    [2.99, null],
  ])("classifies %s as %s", (gpa, honor) => {
    expect(latinHonorFor(gpa)).toBe(honor);
  });

  it("never misses a cutoff because of floating-point error", () => {
    for (const cutoff of [300, 340, 360, 380]) {
      for (let a = 200; a <= 400; a++) {
        for (let b = a; b <= 400; b++) {
          const c = 3 * cutoff - a - b;
          if (c < b || c > 400) continue;
          expect(officialGpa(a / 100 + b / 100 + c / 100, 3)).toBe(cutoff / 100);
        }
      }
    }
  });
});

describe("grade input", () => {
  it("accepts APC grades and partial typing", () => {
    for (const value of ["", "4", "4.", "4.0", "4.00", "3", "3.", "3.0", "3.00", "3.5", "3.50", "0.00", "r", "N", "ng"]) {
      expect(isGradeInput(value), value).toBe(true);
    }
  });

  it("rejects grades that are not on the APC scale", () => {
    for (const value of ["3.7", "4.5", "5", "95", "-1", "0.5", "3.05", "."]) {
      expect(isGradeInput(value), value).toBe(false);
    }
  });

  it("reads grades the same with or without trailing zeros", () => {
    expect(["3", "3.0", "3.00"].map(gradePoints)).toEqual([3, 3, 3]);
  });

  it("leaves NG and P out of the GPA but keeps their units in the yearly load", () => {
    const rows = [
      { subjectCode: "A", unit: 3, grade: "3.5" },
      { subjectCode: "B", unit: 3, grade: "NG" },
      { subjectCode: "C", unit: 3, grade: "P" },
    ];
    expect(summarizeGrades(rows)).toEqual({ honorPoints: 10.5, gpaUnits: 3, loadUnits: 9, repeats: 0 });
    expect(gradePoints("ng")).toBeNull();
    expect(isGradeInput("P")).toBe(true);
  });

  it("detects every way of writing a failing grade", () => {
    expect(["0", "0.0", "0.00", " 0 "].every(isFailingGrade)).toBe(true);
    expect(["", "R", "NG", ".", "1.0"].some(isFailingGrade)).toBe(false);
  });

  it("flags saved or imported grades that cannot be used", () => {
    expect(["3.7", "95", "INC"].every(isUnknownGrade)).toBe(true);
    expect(["", "N", "NG", "P", "R", "3.50"].some(isUnknownGrade)).toBe(false);
  });
});

describe("Lite Mode", () => {
  it("only accepts averages from 0 to 4.00", () => {
    expect(["3.7", "4", "4.00", "0"].map(parseTermAverage)).toEqual([3.7, 4, 4, 0]);
    expect(["", "5", "95", "-1", "4.01", "3.456", "1e1", "."].map(parseTermAverage)).toEqual(Array(8).fill(null));
  });

  it("weights by units only when every filled-in term has them", () => {
    const terms = [
      { average: "4.0", units: "18" },
      { average: "3.0", units: "6" },
      { average: "", units: "12" },
    ];
    const weighted = combineTermAverages(terms, true);
    expect(weighted.weighted).toBe(true);
    expect(officialGpa(weighted.points, weighted.weight)).toBe(3.75);

    const unweighted = combineTermAverages(terms, false);
    expect(officialGpa(unweighted.points, unweighted.weight)).toBe(3.5);

    const missing = combineTermAverages([terms[0], { average: "3.0", units: "" }], true);
    expect(missing.weighted).toBe(false);
    expect(officialGpa(missing.points, missing.weight)).toBe(3.5);
  });
});

describe("SHS grades", () => {
  it("ignores unfinished and out-of-range input", () => {
    expect(["90", "84.95", "100", "90.", ".5"].map(parseShsGrade)).toEqual([90, 84.95, 100, 90, 0.5]);
    expect(["", ".", "101", "-1", "abc"].map(parseShsGrade)).toEqual(Array(5).fill(null));
  });
});
