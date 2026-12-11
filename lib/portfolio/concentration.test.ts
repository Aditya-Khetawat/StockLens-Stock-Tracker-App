import { describe, expect, it } from "vitest";
import { concentrationLevel } from "./concentration";

describe("concentrationLevel", () => {
  it("rates the account by its largest position's share of equity", () => {
    expect(concentrationLevel(9.1)).toBe("LOW");
    expect(concentrationLevel(25)).toBe("LOW");
    expect(concentrationLevel(25.01)).toBe("MEDIUM");
    expect(concentrationLevel(40)).toBe("MEDIUM");
    expect(concentrationLevel(40.5)).toBe("HIGH");
  });

  it("treats an all-cash account as low", () => {
    expect(concentrationLevel(0)).toBe("LOW");
  });
});
