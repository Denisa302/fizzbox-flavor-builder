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

import { casePrice, oncePrice, subscriptionPrice } from "@/lib/flavors";
describe("pricing", () => {
  it("12-pack: €30 once, 15% off monthly", () => {
    expect(oncePrice(12)).toBe(30);
    expect(subscriptionPrice(12)).toBe(25.5);
  });
  it("wholesale cases get 10/15/20% off", () => {
    expect(casePrice(24)).toBe(54);
    expect(casePrice(48)).toBe(102);
    expect(casePrice(96)).toBe(192);
  });
});
