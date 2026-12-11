import { describe, expect, it } from "vitest";
import { addCan, boxCount, fitToSize } from "@/lib/flavors";

describe("box rules", () => {
  it("cannot add beyond box size", () => {
    let items: Record<string, number> = {};
    for (let i = 0; i < 15; i++) items = addCan(items, "cola-classic", 12);
    expect(boxCount(items)).toBe(12);
  });
  it("shrinking 24 to 12 trims cans to fit", () => {
    expect(boxCount(fitToSize({ "cola-classic": 20 }, 12))).toBe(12);
  });
});
