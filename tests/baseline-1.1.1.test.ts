// Fixtures in tests/fixtures/v1.1.1-baseline.json were generated from the published
// 1.1.1 build (zod 3). They pin tool outputs and the programmatic tool definitions
// so the zod 4 upgrade cannot change behaviour.

import { readFileSync } from "node:fs";
import { executeTool, TOOL_DEFINITIONS, type ToolArgs } from "../src/engines.js";

type Baseline = {
  tool_definitions: unknown;
  cases: Array<{ tool: string; args: ToolArgs; output: unknown }>;
};

const baseline = JSON.parse(
  readFileSync(new URL("./fixtures/v1.1.1-baseline.json", import.meta.url), "utf8")
) as Baseline;

describe("byte-identical to 1.1.1", () => {
  it("TOOL_DEFINITIONS serialize identically", () => {
    expect(JSON.stringify(TOOL_DEFINITIONS, null, 2)).toBe(
      JSON.stringify(baseline.tool_definitions, null, 2)
    );
  });

  it.each(baseline.cases.map((c, i) => [`${i}: ${c.tool}`, c] as const))(
    "%s output matches",
    (_label, c) => {
      expect(JSON.stringify(executeTool(c.tool, c.args), null, 2)).toBe(
        JSON.stringify(c.output, null, 2)
      );
    }
  );
});
