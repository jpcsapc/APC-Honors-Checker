import { describe, expect, it } from "vitest";
import { findGradeByAPC, findGradeByOther, findGradeByPercentage, formatApc, formatOther, formatPercentage } from "./grade-converter";

describe("grade converter", () => {
  it.each([
    [95, 100, "4.0", "1.00"], [91, 94, "3.5", "1.25"], [87, 90, "3.0", "1.50"], [83, 86, "2.5", "1.75"],
    [79, 82, "2.0", "2.00"], [75, 78, "1.5", "2.50"], [70, 74, "1.0", "3.00"],
  ])("%i to %i percent is %s", (min, max, apc, other) => {
    for (let percentage = min; percentage <= max; percentage++) {
      expect(formatApc(findGradeByPercentage(percentage)!)).toBe(apc);
    }
    expect(formatApc(findGradeByOther(Number(other))!)).toBe(apc);
    expect(formatOther(findGradeByAPC(apc)!)).toBe(other);
    expect(formatPercentage(findGradeByAPC(apc)!)).toBe(`${min}–${max}%`);
  });

  it("handles repeats, failing grades and withdrawals", () => {
    expect([0, 69].map((percentage) => formatApc(findGradeByPercentage(percentage)!))).toEqual(["R", "R"]);
    expect(formatPercentage(findGradeByAPC("R")!)).toBe("< 70%");
    expect(formatApc(findGradeByOther(5)!)).toBe("0.0");
    expect(findGradeByAPC("AW")?.description).toBe("Authorized Withdrawal");
  });

  it("returns nothing for grades that do not exist", () => {
    expect([findGradeByPercentage(101), findGradeByOther(4), findGradeByOther(0.5), findGradeByAPC("5"), findGradeByAPC("")]).toEqual(Array(5).fill(null));
  });
});
