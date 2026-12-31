// College honors rules (APC Student Handbook 2024, pages 44-45 and 48).
import {
  LATIN_HONOR_CUTOFFS,
  MAX_TOTAL_REPEATS,
  MAX_YEARLY_REPEATS,
  MIN_HONORS_GPA,
  MIN_YEARLY_UNITS,
  combineTermAverages,
  isFailingGrade,
  latinHonorFor,
  officialGpa,
  preciseGpa,
  summarizeGrades,
  type SubjectGrade,
} from "./grades";

/** Rows for each term, with keys such as "Year 1 Term 2". */
export type TermsData = Record<string, SubjectGrade[]>;

export interface YearStats {
  gpa: number;
  rGrades: number;
  eligible: string;
}

// Lite Mode: per-year general averages (3 terms each)
export interface LiteYearData {
  term1: string;
  term2: string;
  term3: string;
  units1: string;
  units2: string;
  units3: string;
}

const liteTerms = (data: LiteYearData) =>
  ([1, 2, 3] as const).map(n => ({ average: data[`term${n}`] ?? "", units: data[`units${n}`] ?? "" }));

function calcLiteStats(data: LiteYearData, showUnits: boolean, yearKey: string): { gpa: number; eligible: string; hasData: boolean } {
  const terms = liteTerms(data);
  const totalUnits = terms.reduce((sum, term) => sum + (parseFloat(term.units) || 0), 0);
  const { points, weight } = combineTermAverages(terms, showUnits);
  if (weight === 0) return { gpa: 0, eligible: '-', hasData: false };

  const gpa = officialGpa(points, weight);

  let eligible: string;
  if (gpa >= MIN_HONORS_GPA) {
    if (!showUnits || totalUnits >= MIN_YEARLY_UNITS) {
      eligible = "Yes";
    } else {
      eligible = yearKey === "Year 4"
        ? "You're on internship mode, see you on Grad!"
        : `No, not enough units (need ${MIN_YEARLY_UNITS})`;
    }
  } else {
    eligible = "No";
  }

  return { gpa, eligible, hasData: true };
}

export function computeYearStats(termsData: TermsData): Record<string, YearStats> {
  const groupedByYear: Record<string, SubjectGrade[][]> = {};
  Object.entries(termsData).forEach(([term, rows]) => {
    if (!Array.isArray(rows)) return;
    const year = term.split(' ').slice(0, 2).join(' ');
    if (!groupedByYear[year]) groupedByYear[year] = [];
    groupedByYear[year].push(rows);
  });

  const nextYearStats: Record<string, YearStats> = {};
  Object.entries(groupedByYear).forEach(([year, termRows]) => {
    const summary = summarizeGrades(termRows.flat());

    if (summary.loadUnits === 0) { nextYearStats[year] = { gpa: 0, rGrades: 0, eligible: '-' }; return; }

    const gpa = officialGpa(summary.honorPoints, summary.gpaUnits);

    let eligible: string;
    if (summary.loadUnits < MIN_YEARLY_UNITS) {
      eligible = year === "Year 4"
        ? "You're on internship mode, see you on Grad!"
        : `No, not enough units (need ${MIN_YEARLY_UNITS})`;
    }
    else if (summary.repeats > MAX_YEARLY_REPEATS) eligible = `No, more than ${MAX_YEARLY_REPEATS} R grades`;
    else if (gpa >= MIN_HONORS_GPA) eligible = "Yes";
    else eligible = "No";

    nextYearStats[year] = { gpa, rGrades: summary.repeats, eligible };
  });

  return nextYearStats;
}

export function countRepeats(yearStats: Record<string, YearStats>): number {
  return Object.values(yearStats).reduce((sum, year) => sum + year.rGrades, 0);
}

/** True for any 0, 0.0 or 0.00. */
export function hasAnyFailingGrade(termsData: TermsData): boolean {
  return Object.values(termsData).some(term =>
    Array.isArray(term) && term.some(row => isFailingGrade(row?.grade))
  );
}

/** The CGPA covers all subjects, weighted by units. It is not an average of the yearly GPAs. */
export function computeLatinHonors(termsData: TermsData, residencyChecked: boolean) {
  const { honorPoints: points, gpaUnits } = summarizeGrades(
    Object.values(termsData).filter(Array.isArray).flat()
  );
  if (gpaUnits === 0) return { overallGPA: "0.00", preciseGPA: null, latinHonor: "-" };

  const gpa = officialGpa(points, gpaUnits);

  let latinHonor: string;
  if (!residencyChecked) latinHonor = "No, did not complete 70% of courses at APC";
  else if (hasAnyFailingGrade(termsData)) latinHonor = "No, has failing grade (0.0)";
  else if (countRepeats(computeYearStats(termsData)) > MAX_TOTAL_REPEATS) latinHonor = `No, more than ${MAX_TOTAL_REPEATS} R grades`;
  else latinHonor = latinHonorFor(gpa) ?? "No, CGPA below 3.0";

  return { overallGPA: gpa.toFixed(2), preciseGPA: preciseGpa(points, gpaUnits).toFixed(4), latinHonor };
}

export function computeLiteStats(liteData: Record<string, LiteYearData>, showUnits: boolean) {
  const stats: Record<string, ReturnType<typeof calcLiteStats>> = {};
  Object.entries(liteData).forEach(([year, data]) => {
    stats[year] = calcLiteStats(data, showUnits, year);
  });
  return stats;
}

export function computeLiteLatinHonors(
  liteData: Record<string, LiteYearData>,
  showUnits: boolean,
  checks: { residency: boolean; noFails: boolean; noExcessRepeats: boolean }
) {
  const { points, weight, weighted } = combineTermAverages(Object.values(liteData).flatMap(liteTerms), showUnits);
  if (weight === 0) return { overallGPA: "0.00", preciseGPA: null, latinHonor: "-", gpa: 0, weighted };

  const gpa = officialGpa(points, weight);

  let latinHonor: string;
  if (!checks.residency) latinHonor = "No, did not complete 70% of courses at APC";
  else if (!checks.noFails) latinHonor = "No, has failing grade (0.0)";
  else if (!checks.noExcessRepeats) latinHonor = `No, more than ${MAX_TOTAL_REPEATS} R grades`;
  else latinHonor = latinHonorFor(gpa) ?? "No, CGPA below 3.0";

  return { overallGPA: gpa.toFixed(2), preciseGPA: preciseGpa(points, weight).toFixed(4), latinHonor, gpa, weighted };
}

/** True within 0.02 of a cutoff, where averaging terms instead of subjects may change the result. */
export function isNearLatinCutoff(gpa: number): boolean {
  return LATIN_HONOR_CUTOFFS.some(({ min }) => Math.abs(gpa - min) <= 0.02 + 1e-9);
}
