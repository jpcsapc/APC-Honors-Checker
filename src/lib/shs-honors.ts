// Senior high school honors rules (APC Student Handbook 2024, pages 44-46).
import { parseShsGrade } from "./grades";
import type { PeGrades, ShsRow } from "./import-grades";

export interface ShsLiteYear {
  term1: string;
  term2: string;
  term3: string;
  hasLowerThan85: boolean;
}

export const isCounted = (row: ShsRow) => row.subjectCode.trim() !== '' && parseShsGrade(row.grade) !== null;

/** PE counts as one subject: the midterm is PE 1 and 2, and the endterm is PE 3 and 4. */
export function computePeStats(peGrades: PeGrades) {
  const pe1Val = parseFloat(peGrades.pe1);
  const pe2Val = parseFloat(peGrades.pe2);
  const pe3Val = parseFloat(peGrades.pe3);
  const pe4Val = parseFloat(peGrades.pe4);

  const hasPE1 = !isNaN(pe1Val) && pe1Val >= 0 && peGrades.pe1 !== "";
  const hasPE2 = !isNaN(pe2Val) && pe2Val >= 0 && peGrades.pe2 !== "";
  const hasPE3 = !isNaN(pe3Val) && pe3Val >= 0 && peGrades.pe3 !== "";
  const hasPE4 = !isNaN(pe4Val) && pe4Val >= 0 && peGrades.pe4 !== "";

  let midtermPE = 0;
  let endtermPE = 0;
  let finalPE = 0;

  const hasMidterm = hasPE1 && hasPE2;
  const hasEndterm = hasPE3 && hasPE4;

  if (hasMidterm) {
    midtermPE = (pe1Val + pe2Val) / 2;
  }
  if (hasEndterm) {
    endtermPE = (pe3Val + pe4Val) / 2;
  }

  if (hasMidterm && hasEndterm) {
    finalPE = (midtermPE + endtermPE) / 2;
  } else if (hasMidterm) {
    finalPE = midtermPE;
  } else if (hasEndterm) {
    finalPE = endtermPE;
  }

  return {
    midtermPE,
    endtermPE,
    finalPE,
    hasMidterm,
    hasEndterm,
    hasPE: hasMidterm || hasEndterm,
  };
}

export type PeStats = ReturnType<typeof computePeStats>;

export function computeLiteStats(liteData: Record<string, ShsLiteYear>) {
  const stats: Record<string, { average: number; eligible: string; award: string; hasTermBelow85: boolean }> = {};

  Object.entries(liteData).forEach(([year, data]) => {
    const t1 = parseFloat(data.term1);
    const t2 = parseFloat(data.term2);
    const t3 = parseFloat(data.term3);

    const terms = [t1, t2, t3].filter(v => !isNaN(v) && v > 0);
    if (terms.length === 0) {
      stats[year] = { average: 0, eligible: "No data", award: "None", hasTermBelow85: false };
      return;
    }

    const avg = terms.reduce((a, b) => a + b, 0) / terms.length;
    const hasTermBelow85 = terms.some(v => v < 85.00);

    let award = "None";
    let eligible = "No";

    if (data.hasLowerThan85) {
      eligible = "No, has grade lower than 85.00";
    } else if (hasTermBelow85) {
      eligible = "No, term average below 85.00";
    } else if (avg >= 88.00) {
      eligible = "Yes";
      if (avg >= 97.00) award = "With Highest Honors";
      else if (avg >= 93.00) award = "With High Honors";
      else award = "With Honors";
    } else {
      eligible = "No, average below 88.00";
    }

    stats[year] = { average: avg, eligible, award, hasTermBelow85 };
  });

  return stats;
}

export function computeLiteSummary(liteData: Record<string, ShsLiteYear>, liteStats: ReturnType<typeof computeLiteStats>) {
  const years = Object.values(liteStats).filter(s => s.average > 0);
  if (years.length === 0) return { overallAverage: "0.00", overallAward: "None", reason: "No data entered" };

  const sum = years.reduce((acc, curr) => acc + curr.average, 0);
  const overallAverage = sum / years.length;

  const hasAnyLowerThan85 = Object.entries(liteData).some(([year, data]) => {
    const stats = liteStats[year];
    return data.hasLowerThan85 || stats.hasTermBelow85;
  });

  let overallAward = "None";
  let reason = "";

  if (hasAnyLowerThan85) {
    reason = "Has subject grade or term average below 85.00";
  } else if (overallAverage >= 88.00) {
    if (overallAverage >= 97.00) overallAward = "With Highest Honors";
    else if (overallAverage >= 93.00) overallAward = "With High Honors";
    else overallAward = "With Honors";
  } else {
    reason = "Overall General Average below 88.00";
  }

  return {
    overallAverage: overallAverage.toFixed(2),
    overallAward,
    reason,
    rawAverage: overallAverage
  };
}

/** True within 0.5 of a cutoff, where averaging terms instead of subjects may change the result. */
export function isNearShsCutoff(average: number | undefined): boolean {
  return average !== undefined && [88, 93, 97].some(cutoff => Math.abs(average - cutoff) <= 0.5);
}

export function computeFullStats(fullData: Record<string, ShsRow[]>, strictGradesMode: boolean, peStats: PeStats) {
  const stats: Record<string, { average: number; eligible: string; award: string; hasLowerThan85: boolean; totalSubjects: number }> = {};
  const years = ["Grade 11", "Grade 12"];

  years.forEach(year => {
    const termKeys = [`${year} Term 1`, `${year} Term 2`, `${year} Term 3`];
    const validRows: ShsRow[] = [];

    termKeys.forEach(term => {
      const rows = fullData[term] || [];
      rows.forEach(row => {
        if (isCounted(row)) {
          validRows.push(row);
        }
      });
    });

    let totalGradePoints = validRows.reduce((sum, r) => sum + parseFloat(r.grade), 0);
    let totalSubjects = validRows.length;
    let hasLowerThan85 = validRows.some(r => parseFloat(r.grade) < 85.00);

    if (strictGradesMode) {
      if (year === "Grade 11" && peStats.hasMidterm) {
        totalGradePoints += peStats.midtermPE;
        totalSubjects += 1;
        if (peStats.midtermPE < 85.00) {
          hasLowerThan85 = true;
        }
      } else if (year === "Grade 12" && peStats.hasEndterm) {
        totalGradePoints += peStats.endtermPE;
        totalSubjects += 1;
        if (peStats.endtermPE < 85.00) {
          hasLowerThan85 = true;
        }
      }
    }

    if (totalSubjects === 0) {
      stats[year] = { average: 0, eligible: "No data", award: "None", hasLowerThan85: false, totalSubjects: 0 };
      return;
    }

    const average = totalGradePoints / totalSubjects;
    let award = "None";
    let eligible = "No";

    if (hasLowerThan85) {
      eligible = "No, has grade lower than 85.00";
    } else if (average >= 88.00) {
      eligible = "Yes";
      if (average >= 97.00) award = "With Highest Honors";
      else if (average >= 93.00) award = "With High Honors";
      else award = "With Honors";
    } else {
      eligible = "No, average below 88.00";
    }

    stats[year] = { average, eligible, award, hasLowerThan85, totalSubjects };
  });

  return stats;
}

export function computeFullSummary(
  fullData: Record<string, ShsRow[]>,
  fullStats: ReturnType<typeof computeFullStats>,
  strictGradesMode: boolean,
  peStats: PeStats
) {
  const activeYears = Object.keys(fullStats).filter(year => fullStats[year].totalSubjects > 0);
  if (activeYears.length === 0) return { overallAverage: "0.00", overallAward: "None", reason: "No subjects entered" };

  let overallAverage = 0;
  if (strictGradesMode) {
    let totalGradePointsAll = 0;
    let totalSubjectsAll = 0;

    // Sum all G11 and G12 subjects
    Object.values(fullData).forEach((rows) => {
      if (rows && Array.isArray(rows)) {
        rows.forEach(row => {
          if (isCounted(row)) {
            totalGradePointsAll += parseFloat(row.grade);
            totalSubjectsAll += 1;
          }
        });
      }
    });

    // Add PE if active
    if (peStats.hasPE) {
      totalGradePointsAll += peStats.finalPE;
      totalSubjectsAll += 1;
    }

    overallAverage = totalSubjectsAll > 0 ? (totalGradePointsAll / totalSubjectsAll) : 0;
  } else {
    // Overall SHS average is calculated as the simple average of Grade 11 average and Grade 12 average
    const sum = activeYears.reduce((acc, year) => acc + fullStats[year].average, 0);
    overallAverage = sum / activeYears.length;
  }

  let hasAnyLowerThan85 = false;

  // Check subjects in tables
  Object.values(fullData).forEach((rows) => {
    if (rows && Array.isArray(rows)) {
      rows.forEach(row => {
        if (isCounted(row)) {
          if (parseFloat(row.grade) < 85.00) {
            hasAnyLowerThan85 = true;
          }
        }
      });
    }
  });

  if (strictGradesMode) {
    if (peStats.hasPE && peStats.finalPE < 85.00) {
      hasAnyLowerThan85 = true;
    }
  } else {
    hasAnyLowerThan85 = activeYears.some(year => fullStats[year].hasLowerThan85);
  }

  let overallAward = "None";
  let reason = "";

  if (hasAnyLowerThan85) {
    reason = "Has subject grade below 85.00";
  } else if (overallAverage >= 88.00) {
    if (overallAverage >= 97.00) overallAward = "With Highest Honors";
    else if (overallAverage >= 93.00) overallAward = "With High Honors";
    else overallAward = "With Honors";
  } else {
    reason = "Overall General Average below 88.00";
  }

  return {
    overallAverage: overallAverage.toFixed(2),
    overallAward,
    reason
  };
}
