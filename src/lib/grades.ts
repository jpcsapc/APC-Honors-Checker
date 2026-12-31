// Grade rules from the APC Student Handbook (2024), pages 37-39, 44-45 and 48.
// Page numbers below refer to that edition.

export interface SubjectGrade {
  subjectCode: string;
  unit: number;
  grade: string;
}

export const MIN_YEARLY_UNITS = 36;
export const MAX_YEARLY_REPEATS = 2;
export const MAX_TOTAL_REPEATS = 6;
export const MIN_HONORS_GPA = 3.0;
export const LATIN_HONOR_CUTOFFS = [
  { label: "Summa Cum Laude", min: 3.8 },
  { label: "Magna Cum Laude", min: 3.6 },
  { label: "Cum Laude", min: 3.4 },
  { label: "Academic Distinction", min: 3.0 },
] as const;

/** Allows complete grades and anything on the way to one, such as "3." or "N". */
const GRADE_INPUT = /^(4(\.0{0,2})?|[123](\.([05]0?)?)?|0(\.0{0,2})?|R|NG?|P)?$/i;
const COLLEGE_SCALE = [4, 3.5, 3, 2.5, 2, 1.5, 1, 0];

const text = (value: unknown): string => String(value ?? "").trim();

export const isGradeInput = (value: string): boolean => GRADE_INPUT.test(value);

/** NATSER subjects are not part of the GPA (p. 39). */
export const isNatSer = (code: string): boolean => text(code).toUpperCase().startsWith("NATSER");

export const isRepeat = (grade: string): boolean => text(grade).toUpperCase() === "R";

/**
 * Grades without points, which stay out of the GPA (they are not on the scale on p. 37).
 * NG: the requirements are not complete yet (p. 43). P: passed without a numeric grade.
 */
export const hasNoPoints = (grade: string): boolean => ["NG", "P"].includes(text(grade).toUpperCase());

/** The grade's points, or null if it has none (R, NG, P, blank, unfinished, or not on the APC scale). */
export function gradePoints(grade: string): number | null {
  const value = text(grade);
  if (!/^\d+(\.\d*)?$/.test(value)) return null;
  const points = Number(value);
  return COLLEGE_SCALE.includes(points) ? points : null;
}

/** True for a filled-in grade that is left out of the results because it isn't an APC grade. */
export function isUnknownGrade(grade: string): boolean {
  const value = text(grade).toUpperCase();
  return value !== "" && value !== "N" && !hasNoPoints(value) && !isRepeat(value) && gradePoints(value) === null;
}

/** Any 0.0 disqualifies a student from graduation honors (p. 48). */
export function isFailingGrade(grade: string): boolean {
  const value = text(grade);
  return value !== "" && Number(value) === 0;
}

export function honorPoints(row: SubjectGrade): number {
  if (isNatSer(row.subjectCode)) return 0;
  return (gradePoints(row.grade) ?? 0) * (Number(row.unit) || 0);
}

export interface GradeSummary {
  honorPoints: number;
  /** Units used to compute the GPA. Excludes R (p. 38), NG and P subjects. */
  gpaUnits: number;
  /** Units taken, including R, NG and P subjects. The yearly minimum is 36 "units of load" (p. 45). */
  loadUnits: number;
  repeats: number;
}

export function summarizeGrades(rows: SubjectGrade[]): GradeSummary {
  const summary: GradeSummary = { honorPoints: 0, gpaUnits: 0, loadUnits: 0, repeats: 0 };
  for (const row of rows) {
    if (!row || text(row.subjectCode) === "" || isNatSer(row.subjectCode)) continue;
    const units = Number(row.unit) || 0;
    if (units <= 0) continue;

    if (isRepeat(row.grade)) {
      summary.repeats += 1;
      summary.loadUnits += units;
    } else if (hasNoPoints(row.grade)) {
      summary.loadUnits += units;
    } else if (gradePoints(row.grade) !== null) {
      summary.honorPoints += honorPoints(row);
      summary.gpaUnits += units;
      summary.loadUnits += units;
    }
  }
  return summary;
}

/** GPA to four decimals. Whole-number rounding keeps results like 3.7999999 from missing a cutoff. */
export function preciseGpa(points: number, units: number): number {
  return units > 0 ? Math.round((points / units) * 10000) / 10000 : 0;
}

/** Official GPA: four decimals, then rounded to two (p. 38). */
export function officialGpa(points: number, units: number): number {
  return Math.round(Math.round(preciseGpa(points, units) * 10000) / 100) / 100;
}

/** Expects an official (two-decimal) GPA. Returns null below 3.00. */
export function latinHonorFor(gpa: number): string | null {
  return LATIN_HONOR_CUTOFFS.find((cutoff) => gpa >= cutoff.min)?.label ?? null;
}

/** A Lite Mode term average from 0 to 4.00 with up to two decimals, or null if blank or invalid. */
export function parseTermAverage(value: string): number | null {
  const input = text(value);
  if (!/^\d+(\.\d{0,2})?$/.test(input)) return null;
  const average = Number(input);
  return average <= 4 ? average : null;
}

export interface TermAverage {
  average: string;
  units: string;
}

/**
 * Combines term averages. They are weighted by units only when every filled-in
 * term has units; otherwise each term counts equally.
 */
export function combineTermAverages(terms: TermAverage[], useUnits: boolean) {
  const filled = terms.flatMap((term) => {
    const average = parseTermAverage(term.average);
    return average === null ? [] : [{ average, units: Math.max(0, parseFloat(term.units) || 0) }];
  });
  const weighted = useUnits && filled.length > 0 && filled.every((term) => term.units > 0);
  const weight = (term: { units: number }) => (weighted ? term.units : 1);
  return {
    points: filled.reduce((sum, term) => sum + term.average * weight(term), 0),
    weight: filled.reduce((sum, term) => sum + weight(term), 0),
    weighted,
  };
}

/** A senior high school grade from 0 to 100, or null if blank, unfinished or out of range. */
export function parseShsGrade(value: string): number | null {
  const input = text(value);
  if (!/^(\d+\.?\d*|\.\d+)$/.test(input)) return null;
  const grade = Number(input);
  return grade <= 100 ? grade : null;
}
