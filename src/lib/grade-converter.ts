export interface GradeData {
  apcGrade: number | "R" | "A.W."
  /** null where the APC reference table lists no equivalent */
  otherGrade: number | null
  letterGrade: string | null
  percentageMin: number | null
  percentageMax: number | null
  description: string
}

// Source: APC grading system table (Student Handbook)
export const gradeConversionTable: GradeData[] = [
  { apcGrade: 4.0, otherGrade: 1.0, letterGrade: "A", percentageMin: 95, percentageMax: 100, description: "Excellent" },
  { apcGrade: 3.5, otherGrade: 1.25, letterGrade: "A", percentageMin: 91, percentageMax: 94, description: "Very Good" },
  { apcGrade: 3.0, otherGrade: 1.5, letterGrade: "B+", percentageMin: 87, percentageMax: 90, description: "Good" },
  { apcGrade: 2.5, otherGrade: 1.75, letterGrade: "B", percentageMin: 83, percentageMax: 86, description: "Above Satisfactory" },
  { apcGrade: 2.0, otherGrade: 2.0, letterGrade: "B-", percentageMin: 79, percentageMax: 82, description: "Satisfactory" },
  { apcGrade: 1.5, otherGrade: 2.5, letterGrade: "C", percentageMin: 75, percentageMax: 78, description: "Fair" },
  { apcGrade: 1.0, otherGrade: 3.0, letterGrade: "D", percentageMin: 70, percentageMax: 74, description: "Pass" },
  { apcGrade: "R", otherGrade: null, letterGrade: null, percentageMin: 0, percentageMax: 69, description: "Repeat" },
  { apcGrade: 0.0, otherGrade: 5.0, letterGrade: "F", percentageMin: null, percentageMax: null, description: "Fail" },
  { apcGrade: "A.W.", otherGrade: 6.0, letterGrade: null, percentageMin: null, percentageMax: null, description: "Authorized Withdrawal" },
]

export const formatApc = (grade: GradeData): string =>
  typeof grade.apcGrade === "number" ? grade.apcGrade.toFixed(1) : grade.apcGrade

export const formatOther = (grade: GradeData): string => grade.otherGrade?.toFixed(2) ?? ""

export const formatPercentage = (grade: GradeData): string => {
  if (grade.percentageMin === null || grade.percentageMax === null) return ""
  if (grade.apcGrade === "R") return "< 70%"
  return `${grade.percentageMin}–${grade.percentageMax}%`
}

export const findGradeByAPC = (input: string): GradeData | null => {
  if (input === "R") return gradeConversionTable.find((row) => row.apcGrade === "R") ?? null
  if (input === "A.W." || input === "A.W" || input === "AW") {
    return gradeConversionTable.find((row) => row.apcGrade === "A.W.") ?? null
  }

  const grade = parseFloat(input)
  if (isNaN(grade) || grade < 0 || grade > 4.0) return null

  // Find exact match or closest match
  let closest: GradeData | null = null
  let closestDiff = Infinity

  for (const row of gradeConversionTable) {
    if (typeof row.apcGrade === "number") {
      const diff = Math.abs(row.apcGrade - grade)
      if (diff < closestDiff) {
        closestDiff = diff
        closest = row
      }
    }
  }

  return closest
}

export const findGradeByOther = (grade: number): GradeData | null => {
  // Beyond 3.00 only 5.00 (Fail) and 6.00 (A.W.) exist, so never round to a neighbour there
  if (grade > 3.0) return gradeConversionTable.find((row) => row.otherGrade === grade) ?? null
  if (isNaN(grade) || grade < 1.0) return null

  // Find exact match or closest match
  let closest: GradeData | null = null
  let closestDiff = Infinity

  for (const row of gradeConversionTable) {
    if (row.otherGrade === null) continue
    const diff = Math.abs(row.otherGrade - grade)
    if (diff < closestDiff) {
      closestDiff = diff
      closest = row
    }
  }

  return closest
}

export const findGradeByPercentage = (percentage: number): GradeData | null => {
  return gradeConversionTable.find((row) =>
    row.percentageMin !== null && row.percentageMax !== null &&
    percentage >= row.percentageMin && percentage <= row.percentageMax
  ) ?? null
}
