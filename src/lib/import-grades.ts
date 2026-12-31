// Turns the grades response from RAMS into rows for the calculators.
// Every subject in the file ends up either in the rows or in `skipped`.
import { gradePoints, honorPoints, isNatSer, isRepeat, parseShsGrade, type SubjectGrade } from "./grades";

const FINAL_PERIOD = 6;
const MIDTERM_PERIOD = 5;
const TERMS = ["1", "2", "3"];

export interface SkippedSubjects {
  reason: string;
  subjects: string[];
}

export interface ImportSummary {
  imported: number;
  schoolYears: number;
  skipped: SkippedSubjects[];
  notes: string[];
}

export type CollegeRow = SubjectGrade & { honorPoints: number };
export interface ShsRow {
  subjectCode: string;
  grade: string;
}
export type PeGrades = Record<"pe1" | "pe2" | "pe3" | "pe4", string>;

interface Entry {
  code: string;
  name: string;
  subjectId: string;
  units: number;
  grade: string;
  period: number;
  schoolYear: string;
  term: string;
}

type Failure = { error: string };

const text = (value: unknown): string => String(value ?? "").trim();
const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

class SkippedList {
  private reasons = new Map<string, Set<string>>();

  add(entry: Entry, reason: string) {
    const where = [entry.schoolYear, entry.term && `Term ${entry.term}`].filter(Boolean).join(" ");
    const label = `${entry.code || entry.name || "Unnamed subject"}${where && ` (${where})`}`;
    this.reasons.set(reason, (this.reasons.get(reason) ?? new Set()).add(label));
  }

  toList(): SkippedSubjects[] {
    return [...this.reasons].map(([reason, subjects]) => ({ reason, subjects: [...subjects] }));
  }
}

function readEntries(json: unknown, skipped: SkippedList): { entries: Entry[]; schoolYears: string[] } | Failure {
  const grades = (json as { grades?: unknown } | null)?.grades;
  if (!Array.isArray(grades) || grades.length === 0) {
    return { error: "No grades found in the JSON. Make sure you copied the full response from the RAMS gradesviewer network request." };
  }

  const entries: Entry[] = [];
  for (const raw of grades) {
    const entry: Entry = {
      code: text(raw?.subject_code),
      name: text(raw?.subject?.name),
      subjectId: text(raw?.subject_id ?? raw?.subject?.id),
      units: parseFloat(raw?.units) || 0,
      grade: text(raw?.grade),
      period: Number(raw?.period_id) || 0,
      schoolYear: text(raw?.term?.school_year),
      term: text(raw?.term?.term),
    };
    if (!/^\d/.test(entry.schoolYear) || entry.term === "") skipped.add(entry, "No school year or term in the file");
    else entries.push(entry);
  }

  const schoolYears = [...new Set(entries.map((entry) => entry.schoolYear))].sort();
  if (schoolYears.length === 0) return { error: "No valid school years found in the JSON." };
  return { entries, schoolYears };
}

/** Rewrites "3.50" as "3.5" and leaves anything that isn't a positive number as it is. */
const tidyGrade = (grade: string) => (/^\d+(\.\d+)?$/.test(grade) && Number(grade) > 0 ? String(Number(grade)) : grade);

export function importCollegeGrades(json: unknown): { terms: Record<string, CollegeRow[]>; summary: ImportSummary } | Failure {
  const skipped = new SkippedList();
  const read = readEntries(json, skipped);
  if ("error" in read) return read;
  const { entries, schoolYears } = read;

  // Keep one entry per subject and term. The final grade wins over the midterm grade.
  const kept = new Map<string, Entry>();
  for (const entry of entries) {
    if (entry.code === "") {
      skipped.add(entry, "No subject code in the file");
      continue;
    }
    const key = JSON.stringify([entry.schoolYear, entry.term, entry.code]);
    const existing = kept.get(key);
    if (!existing || entry.period > existing.period) kept.set(key, entry);
    else if (entry.period === existing.period && entry.grade !== existing.grade) {
      skipped.add({ ...entry, code: `${entry.code}, grade ${entry.grade || "blank"}` }, "Listed twice in the same term, so only the first grade was used");
    }
  }

  const terms: Record<string, CollegeRow[]> = {};
  const midtermOnly: string[] = [];
  let uncounted = 0;
  for (const entry of kept.values()) {
    const row = { subjectCode: entry.code, unit: entry.units, grade: tidyGrade(entry.grade) };
    const termKey = `Year ${schoolYears.indexOf(entry.schoolYear) + 1} Term ${entry.term}`;
    (terms[termKey] ??= []).push({ ...row, honorPoints: honorPoints(row) });
    if (!isNatSer(row.subjectCode) && (row.unit <= 0 || (!isRepeat(row.grade) && gradePoints(row.grade) === null))) uncounted += 1;
    if (!isNatSer(row.subjectCode) && row.grade !== "" && entry.period === MIDTERM_PERIOD) midtermOnly.push(entry.code);
  }

  const notes: string[] = [];
  if (midtermOnly.length > 0) {
    notes.push(`${midtermOnly.length} ${plural(midtermOnly.length, "subject has", "subjects have")} only a midterm grade so far: ${midtermOnly.join(", ")}. Your GPA and honors may change once the final grades are posted.`);
  }
  if (uncounted > 0) {
    notes.push(`${uncounted} ${plural(uncounted, "subject is", "subjects are")} shown but not counted, because of missing units, or a missing, NG, P or unknown grade.`);
  }
  return { terms, summary: { imported: kept.size, schoolYears: schoolYears.length, skipped: skipped.toList(), notes } };
}

function peNumber({ code, name }: Entry): 1 | 2 | 3 | 4 | null {
  const match = /^SHPEH0([1-4])$/.exec(code.toUpperCase()) ?? /PHYSICAL EDUCATION AND HEALTH ([1-4])/.exec(name.toUpperCase());
  return match ? (Number(match[1]) as 1 | 2 | 3 | 4) : null;
}

export function importShsGrades(json: unknown): { terms: Record<string, ShsRow[]>; pe: PeGrades; summary: ImportSummary } | Failure {
  const skipped = new SkippedList();
  const read = readEntries(json, skipped);
  if ("error" in read) return read;
  const { entries, schoolYears } = read;

  const subjects = new Map<string, { entry: Entry; midterm: number | null; final: number | null }>();
  for (const entry of entries) {
    const id = entry.subjectId || entry.code || entry.name;
    if (id === "") skipped.add(entry, "No subject code in the file");
    else if (schoolYears.indexOf(entry.schoolYear) > 1) skipped.add(entry, "Senior high school only covers the first two school years in the file");
    else if (!TERMS.includes(entry.term)) skipped.add(entry, "Only Terms 1 to 3 are supported");
    else {
      const key = JSON.stringify([entry.schoolYear, entry.term, id]);
      const subject = subjects.get(key) ?? { entry, midterm: null, final: null };
      const grade = parseShsGrade(entry.grade);
      if (grade !== null) subject[entry.period === MIDTERM_PERIOD ? "midterm" : "final"] = grade;
      if (entry.period === FINAL_PERIOD) subject.entry = entry;
      subjects.set(key, subject);
    }
  }

  const terms: Record<string, ShsRow[]> = {};
  for (const year of ["Grade 11", "Grade 12"]) for (const term of TERMS) terms[`${year} Term ${term}`] = [];
  const pe: PeGrades = { pe1: "", pe2: "", pe3: "", pe4: "" };
  const peEntries: Partial<Record<keyof PeGrades, Entry>> = {};
  let imported = 0;

  for (const { entry, midterm, final } of subjects.values()) {
    const value = midterm !== null && final !== null ? (midterm + final) / 2 : final ?? midterm;
    if (value === null) {
      skipped.add(entry, "No grade from 0 to 100 yet");
      continue;
    }

    const grade = String(Number(value.toFixed(2)));
    const number = peNumber(entry);
    if (number === null) {
      terms[`Grade ${11 + schoolYears.indexOf(entry.schoolYear)} Term ${entry.term}`].push({ subjectCode: entry.code || entry.name, grade });
      imported += 1;
      continue;
    }

    const field = `pe${number}` as const;
    const previous = peEntries[field];
    if (previous) skipped.add(previous, `PE ${number} is listed more than once, so only the last grade was used`);
    else imported += 1;
    peEntries[field] = entry;
    pe[field] = grade;
  }

  const notes: string[] = [];
  for (const [first, second] of [[1, 2], [3, 4]] as const) {
    const has = [first, second].filter((number) => pe[`pe${number}`] !== "");
    if (has.length === 1) notes.push(`PE ${has[0]} isn't counted until PE ${has[0] === first ? second : first} also has a grade.`);
  }
  return { terms, pe, summary: { imported, schoolYears: Math.min(schoolYears.length, 2), skipped: skipped.toList(), notes } };
}
