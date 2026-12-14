import { describe, expect, it } from "vitest";

import {
  customerFacingProviderList,
  PROVIDER_METHODOLOGY,
  shortMeasurementDisclaimer,
} from "./methodology";

describe("methodology", () => {
  it("lists only OpenAI and Gemini for customers", () => {
    expect(customerFacingProviderList()).toMatch(/ChatGPT/);
    expect(customerFacingProviderList()).toMatch(/Gemini/);
    expect(customerFacingProviderList()).not.toMatch(/Perplexity/i);
  });

  it("states Gemini API is not Google AI Overviews", () => {
    expect(PROVIDER_METHODOLOGY.gemini.doesNotMeasure).toMatch(/AI Overviews/i);
  });

  it("labels stub mode honestly", () => {
    expect(shortMeasurementDisclaimer(false)).toMatch(/Simulated stub/i);
    expect(shortMeasurementDisclaimer(true)).toMatch(/Live API/i);
  });
});