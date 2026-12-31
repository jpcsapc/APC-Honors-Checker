import { describe, expect, it } from "vitest";
import { computeFullStats, computeFullSummary, computeLiteStats, computeLiteSummary, computePeStats, isNearShsCutoff } from "./shs-honors";

const noPe = { pe1: "", pe2: "", pe3: "", pe4: "" };

function full(terms: Record<string, string[]>, strict = false, peGrades = noPe) {
  const data = Object.fromEntries(
    Object.entries(terms).map(([term, grades]) => [term, grades.map((grade) => ({ subjectCode: "SUB", grade }))])
  );
  const pe = computePeStats(peGrades);
  const years = computeFullStats(data, strict, pe);
  return { years, summary: computeFullSummary(data, years, strict, pe) };
}
const award = (...grades: string[]) => full({ "Grade 11 Term 1": grades }).summary.overallAward;

describe("SHS awards", () => {
  it.each([
    ["97.01", "With Highest Honors"], ["97", "With Highest Honors"], ["96.99", "With High Honors"],
    ["93.01", "With High Honors"], ["93", "With High Honors"], ["92.99", "With Honors"],
    ["88.01", "With Honors"], ["88", "With Honors"], ["87.99", "None"],
  ])("an average of %s gives %s", (grade, expected) => {
    expect(award(grade)).toBe(expected);
    const lite = { "Grade 11": { term1: grade, term2: "", term3: "", hasLowerThan85: false } };
    expect(computeLiteSummary(lite, computeLiteStats(lite)).overallAward).toBe(expected);
  });

  it("needs every subject to be at least 85", () => {
    expect(award("85.01", "99")).toBe("With Honors");
    expect(award("85", "99")).toBe("With Honors");
    expect(award("84.99", "99")).toBe("None");
  });

  it("averages the two years, or all subjects in Strict Grades Mode", () => {
    const terms = { "Grade 11 Term 1": ["90", "90", "90"], "Grade 12 Term 1": ["98"] };
    expect(full(terms).summary.overallAverage).toBe("94.00");
    expect(full(terms, true).summary.overallAverage).toBe("92.00");
  });

  it("counts PE as one subject in Strict Grades Mode", () => {
    const pe = { pe1: "90", pe2: "92", pe3: "94", pe4: "96" };
    expect(computePeStats(pe)).toMatchObject({ midtermPE: 91, endtermPE: 95, finalPE: 93 });
    expect(full({ "Grade 11 Term 1": ["99"] }, true, pe).summary.overallAverage).toBe("96.00");
    expect(full({ "Grade 11 Term 1": ["99"] }, true, { pe1: "80", pe2: "80", pe3: "", pe4: "" }).summary.overallAward).toBe("None");
    expect(computePeStats({ ...noPe, pe1: "90" }).hasPE).toBe(false);
  });

  it("ignores unfinished grades", () => {
    expect(full({ "Grade 11 Term 1": ["90", "", "."] }).summary.overallAverage).toBe("90.00");
    expect(full({}).summary.overallAverage).toBe("0.00");
  });

  it("warns within 0.5 of a cutoff", () => {
    expect([undefined, 87.4, 87.5, 88.5, 88.6].map(isNearShsCutoff)).toEqual([false, false, true, true, false]);
  });
});
