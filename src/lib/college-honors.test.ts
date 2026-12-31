import { describe, expect, it } from "vitest";
import { computeLatinHonors, computeLiteLatinHonors, computeLiteStats, computeYearStats, isNearLatinCutoff } from "./college-honors";

const subject = (unit: number, grade: string, subjectCode = "SUB") => ({ subjectCode, unit, grade });
const repeats = (count: number) => Array.from({ length: count }, () => subject(3, "R"));
const eligible = (...rows: ReturnType<typeof subject>[]) => computeYearStats({ "Year 1 Term 1": rows })["Year 1"].eligible;
const honor = (...rows: ReturnType<typeof subject>[]) => computeLatinHonors({ "Year 1 Term 1": rows }, true).latinHonor;

describe("yearly Honors List", () => {
  it("needs a 3.00 GPA", () => {
    expect(eligible(subject(36, "3.0"))).toBe("Yes");
    expect(eligible(subject(50, "3.0"), subject(50, "3.5"))).toBe("Yes");
    // 2.99
    expect(eligible(subject(98, "3.0"), subject(2, "2.5"))).toBe("No");
  });

  it("needs 36 units", () => {
    expect(eligible(subject(35, "4.0"))).toMatch("not enough units");
    expect(eligible(subject(36, "4.0"))).toBe("Yes");
    expect(computeYearStats({ "Year 4 Term 1": [subject(35, "4.0")] })["Year 4"].eligible).toMatch("internship");
  });

  it("allows two R grades", () => {
    expect(eligible(subject(36, "4.0"), ...repeats(2))).toBe("Yes");
    expect(eligible(subject(36, "4.0"), ...repeats(3))).toMatch("more than 2 R");
  });
});

describe("graduation honors", () => {
  // `high` units of 4.0 and the rest of 3.0 give a GPA of 3 + high / 100
  const gpa = (high: number) => [subject(high, "4.0"), subject(100 - high, "3.0")];

  it.each([
    [81, "Summa Cum Laude"], [80, "Summa Cum Laude"], [79, "Magna Cum Laude"],
    [61, "Magna Cum Laude"], [60, "Magna Cum Laude"], [59, "Cum Laude"],
    [41, "Cum Laude"], [40, "Cum Laude"], [39, "Academic Distinction"],
    [1, "Academic Distinction"],
  ])("3 + %i/100 is %s", (high, expected) => expect(honor(...gpa(high))).toBe(expected));

  it("stops below 3.00", () => {
    expect(honor(subject(36, "3.0"))).toBe("Academic Distinction");
    expect(honor(subject(98, "3.0"), subject(2, "2.5"))).toMatch("below 3.0");
  });

  it("allows six R grades, no failing grade, and needs residency", () => {
    expect(honor(...gpa(80), ...repeats(6))).toBe("Summa Cum Laude");
    expect(honor(...gpa(80), ...repeats(7))).toMatch("more than 6 R");
    expect(honor(...gpa(99), subject(1, "0.0"))).toMatch("failing grade");
    expect(computeLatinHonors({ "Year 1 Term 1": gpa(80) }, false).latinHonor).toMatch("70%");
  });

  it("weights the CGPA by units across years", () => {
    const result = computeLatinHonors({ "Year 1 Term 1": [subject(30, "4.0")], "Year 2 Term 1": [subject(10, "2.0")] }, true);
    expect(result).toMatchObject({ overallGPA: "3.50", preciseGPA: "3.5000" });
  });

  it("handles no grades", () => expect(honor()).toBe("-"));
});

describe("Lite Mode", () => {
  const year = (term1: string, units1 = "") => ({ term1, term2: "", term3: "", units1, units2: "", units3: "" });
  const passed = { residency: true, noFails: true, noExcessRepeats: true };

  it("applies the same cutoffs", () => {
    const honorOf = (average: string) => computeLiteLatinHonors({ "Year 1": year(average) }, false, passed).latinHonor;
    expect(["3.80", "3.79", "3.60", "3.59", "3.40", "3.39", "3.00", "2.99"].map(honorOf)).toEqual([
      "Summa Cum Laude", "Magna Cum Laude", "Magna Cum Laude", "Cum Laude", "Cum Laude",
      "Academic Distinction", "Academic Distinction", "No, CGPA below 3.0",
    ]);
  });

  it("follows the checklist", () => {
    for (const check of ["residency", "noFails", "noExcessRepeats"]) {
      const { latinHonor } = computeLiteLatinHonors({ "Year 1": year("4.00") }, false, { ...passed, [check]: false });
      expect(latinHonor).toMatch(/^No,/);
    }
  });

  it("checks units only when they are shown", () => {
    expect(computeLiteStats({ "Year 1": year("4.00", "35") }, true)["Year 1"].eligible).toMatch("not enough units");
    expect(computeLiteStats({ "Year 1": year("4.00", "35") }, false)["Year 1"].eligible).toBe("Yes");
  });

  it("warns within 0.02 of a cutoff", () => {
    expect([3.77, 3.78, 3.82, 3.83].map(isNearLatinCutoff)).toEqual([false, true, true, false]);
  });
});
