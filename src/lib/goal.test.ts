import { describe, expect, it } from "vitest";
import { parseAverage, parseYearUnits, planGoal, roundUp } from "./goal";

const equalYears = (averages: (number | null)[]) => averages.map((average) => ({ average, units: 1 }));

describe("planGoal", () => {
  it("rounds the required GPA up", () => {
    expect(planGoal(3.6, 4, equalYears([3.01, null, null, null])).required).toBe(3.8);
  });

  it("does not round up exact answers", () => {
    expect(roundUp(3.8000000000000003)).toBe(3.8);
    expect(planGoal(3.6, 4, equalYears([3.6, null, null, null])).required).toBe(3.6);
  });

  it("weights years by units", () => {
    const years = [
      { average: 3, units: 60 },
      { average: null, units: 40 },
      { average: null, units: 40 },
      { average: null, units: 20 },
    ];
    // (3.4 x 160 - 180) / 100 = 3.64, while equal years would need 3.54
    expect(planGoal(3.4, 4, years).required).toBe(3.64);
    expect(planGoal(3.4, 4, equalYears([3, null, null, null])).required).toBe(3.54);
  });

  it("checks whether the goal is reachable after rounding up", () => {
    // Needs 4.0001
    expect(planGoal(3.80005, 4, equalYears([3.6, null]))).toMatchObject({ required: 4.01, reachable: false });
    expect(planGoal(3.8, 4, equalYears([3.6, null]))).toMatchObject({ required: 4, reachable: true });
  });

  it("asks for the target itself when no year is finished", () => {
    expect(planGoal(3.8, 4, equalYears([null, null, null, null]))).toEqual({
      required: 3.8, reachable: true, current: null, remainingYears: 4,
    });
  });

  it("never asks for less than zero", () => {
    const years = [{ average: 4, units: 150 }, { average: null, units: 10 }];
    expect(planGoal(3, 4, years)).toMatchObject({ required: 0, reachable: true });
  });

  it("always reaches the target when the required grade is earned", () => {
    // Whole hundredths, so the check itself has no floating-point error
    for (const target of [300, 340, 360, 380]) {
      for (let past = 0; past <= 400; past++) {
        for (const [done, left] of [[1, 3], [2, 2], [3, 1], [47, 113], [101, 38]]) {
          const { required } = planGoal(target / 100, 4, [
            { average: past / 100, units: done },
            { average: null, units: left },
          ]);
          const total = (grade: number) => past * done + grade * left;
          const grade = Math.round(required * 100);
          expect(total(grade)).toBeGreaterThanOrEqual(target * (done + left));
          if (grade > 0) expect(total(grade - 1)).toBeLessThan(target * (done + left));
        }
      }
    }
  });

  it("works for senior high school", () => {
    expect(planGoal(93, 100, equalYears([90.55, null])).required).toBe(95.45);
    expect(planGoal(97, 100, equalYears([93.99, null]))).toMatchObject({ required: 100.01, reachable: false });
  });
});

describe("goal inputs", () => {
  it("rejects blank, unfinished and out-of-range averages", () => {
    expect(["", " ", ".", "4.01", "abc"].map((value) => parseAverage(value, 4))).toEqual(Array(5).fill(null));
    expect(["0", "3.", "3.55"].map((value) => parseAverage(value, 4))).toEqual([0, 3, 3.55]);
  });

  it("uses units only when every year has them", () => {
    expect(parseYearUnits(["40", "41.5"])).toEqual([40, 41.5]);
    expect(parseYearUnits(["40", ""])).toBeNull();
    expect(parseYearUnits(["40", "0"])).toBeNull();
  });
});
