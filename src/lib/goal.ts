export interface GoalYear {
  /** The year's GPA or general average, or null for a year that isn't finished yet. */
  average: number | null;
  units: number;
}

export interface GoalPlan {
  /** Average needed across the unfinished years, rounded up to two decimals. */
  required: number;
  reachable: boolean;
  /** Average of the finished years, or null if there are none. */
  current: number | null;
  remainingYears: number;
}

/** Rounds up to two decimals, ignoring floating-point noise such as 3.8000000000000003. */
export const roundUp = (value: number): number => Math.ceil(value * 100 - 1e-9) / 100;

/** A finished average from 0 to `max`, or null if blank or invalid. */
export function parseAverage(value: string, max: number): number | null {
  const input = value.trim();
  if (!/^\d+(\.\d*)?$/.test(input)) return null;
  const average = Number(input);
  return average <= max ? average : null;
}

/** Units for each year, or null unless every year has them. */
export function parseYearUnits(values: string[]): number[] | null {
  const units = values.map((value) => Number(value.trim()));
  return units.every((unit) => Number.isFinite(unit) && unit > 0) ? units : null;
}

/** Works out the average needed in the unfinished years to end up at `target`. */
export function planGoal(target: number, max: number, years: GoalYear[]): GoalPlan {
  let earned = 0;
  let doneUnits = 0;
  let totalUnits = 0;
  let remainingYears = 0;
  for (const { average, units } of years) {
    totalUnits += units;
    if (average === null) {
      remainingYears += 1;
    } else {
      earned += average * units;
      doneUnits += units;
    }
  }

  const required = doneUnits === 0
    ? target
    : Math.max(0, roundUp((target * totalUnits - earned) / (totalUnits - doneUnits)));
  return {
    required,
    reachable: required <= max,
    current: doneUnits === 0 ? null : earned / doneUnits,
    remainingYears,
  };
}
