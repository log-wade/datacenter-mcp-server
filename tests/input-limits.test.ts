import { executeTool } from "../src/engines.js";
import { CoolingLoadSchema } from "../src/schemas/cooling.js";
import { CommissioningPlanSchema } from "../src/schemas/commissioning.js";
import { RackDensitySchema } from "../src/schemas/rack-density.js";
import {
  MAX_COOLING_TYPE_LENGTH,
  MAX_CUSTOM_SYSTEMS,
  MAX_INCLUDE_LEVELS,
  MAX_LIGHTING_AREA_SQFT,
  MAX_SYSTEM_NAME_LENGTH,
} from "../src/schemas/limits.js";

const HUGE = 5_000_000;
const MAX_REJECT_MS = 250;

const hugeNumbers = new Array(HUGE).fill(1);
const hugeInvalid = new Array(HUGE).fill("x");
const hugeSystems = new Array(HUGE).fill("UPS");

const base = { facility_size_kw: 1000, tier_level: 3 as const };

function timedSafeParse(run: () => { success: boolean }): { success: boolean; ms: number } {
  const start = performance.now();
  const result = run();
  return { success: result.success, ms: performance.now() - start };
}

describe("input limits: oversized arrays are rejected quickly", () => {
  it("rejects a huge include_levels array", () => {
    const { success, ms } = timedSafeParse(() =>
      CommissioningPlanSchema.safeParse({ ...base, include_levels: hugeNumbers })
    );
    expect(success).toBe(false);
    expect(ms).toBeLessThan(MAX_REJECT_MS);
  });

  it("rejects a huge include_levels array of invalid items without validating each item", () => {
    const { success, ms } = timedSafeParse(() =>
      CommissioningPlanSchema.safeParse({ ...base, include_levels: hugeInvalid })
    );
    expect(success).toBe(false);
    expect(ms).toBeLessThan(MAX_REJECT_MS);
  });

  it("rejects a huge custom_systems array", () => {
    const { success, ms } = timedSafeParse(() =>
      CommissioningPlanSchema.safeParse({
        ...base,
        include_levels: [1],
        custom_systems: hugeSystems,
      })
    );
    expect(success).toBe(false);
    expect(ms).toBeLessThan(MAX_REJECT_MS);
  });

  it("executeTool throws on oversized arrays", () => {
    expect(() =>
      executeTool("dc_generate_commissioning_plan", {
        ...base,
        include_levels: hugeNumbers,
      })
    ).toThrow();
  });
});

describe("input limits: boundaries", () => {
  it("accepts include_levels at the maximum and rejects one more", () => {
    const at = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: new Array(MAX_INCLUDE_LEVELS).fill(1),
    });
    const over = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: new Array(MAX_INCLUDE_LEVELS + 1).fill(1),
    });
    expect(at.success).toBe(true);
    expect(over.success).toBe(false);
  });

  it("accepts custom_systems at the maximum and rejects one more", () => {
    const at = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: [1],
      custom_systems: new Array(MAX_CUSTOM_SYSTEMS).fill("UPS"),
    });
    const over = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: [1],
      custom_systems: new Array(MAX_CUSTOM_SYSTEMS + 1).fill("UPS"),
    });
    expect(at.success).toBe(true);
    expect(over.success).toBe(false);
  });

  it("bounds custom system names", () => {
    const at = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: [1],
      custom_systems: ["a".repeat(MAX_SYSTEM_NAME_LENGTH)],
    });
    const over = CommissioningPlanSchema.safeParse({
      ...base,
      include_levels: [1],
      custom_systems: ["a".repeat(MAX_SYSTEM_NAME_LENGTH + 1)],
    });
    expect(at.success).toBe(true);
    expect(over.success).toBe(false);
  });

  it("bounds cooling lighting_area_sqft", () => {
    const cooling = { it_load_kw: 100, pue: 1.5 };
    expect(
      CoolingLoadSchema.safeParse({ ...cooling, lighting_area_sqft: MAX_LIGHTING_AREA_SQFT }).success
    ).toBe(true);
    expect(
      CoolingLoadSchema.safeParse({ ...cooling, lighting_area_sqft: MAX_LIGHTING_AREA_SQFT + 1 }).success
    ).toBe(false);
  });

  it("bounds rack density cooling_type", () => {
    const rack = { rack_count: 10, avg_kw_per_rack: 10 };
    expect(
      RackDensitySchema.safeParse({ ...rack, cooling_type: "a".repeat(MAX_COOLING_TYPE_LENGTH) }).success
    ).toBe(true);
    expect(
      RackDensitySchema.safeParse({ ...rack, cooling_type: "a".repeat(MAX_COOLING_TYPE_LENGTH + 1) }).success
    ).toBe(false);
  });
});
