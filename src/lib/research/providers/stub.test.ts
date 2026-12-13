import { describe, expect, it } from "vitest";

import { createStubProvider } from "./stub";

describe("stub research provider", () => {
  it("returns a simulated grounded answer", async () => {
    const provider = createStubProvider("openai");
    const result = await provider.runQuery({
      query: "Who are the best plumbers in London?",
      location: "London",
    });

    expect(result.answerText).toContain("Stub openai");
    expect(result.model).toBe("stub-openai");
    expect(result.groundingEnabled).toBe(false);
  });
});