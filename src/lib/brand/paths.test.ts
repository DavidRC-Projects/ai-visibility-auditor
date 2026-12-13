import { describe, expect, it } from "vitest";

import { scoreBandForVisibility, scoreBandImagePath } from "./paths";

describe("scoreBandForVisibility", () => {
  it("maps score ranges to bands", () => {
    expect(scoreBandForVisibility(0)).toBe("low");
    expect(scoreBandForVisibility(39)).toBe("low");
    expect(scoreBandForVisibility(40)).toBe("mid");
    expect(scoreBandForVisibility(69)).toBe("mid");
    expect(scoreBandForVisibility(70)).toBe("high");
    expect(scoreBandForVisibility(100)).toBe("high");
  });

  it("exposes svg paths", () => {
    expect(scoreBandImagePath("high")).toBe("/brand/score-high.svg");
  });
});