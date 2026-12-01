import { describe, it } from "node:test";
import assert from "node:assert";
import { validateSchema } from "../src/validation.js";

describe("validateSchema", () => {
  it("reports a conflict when a variable is both required and has a default", () => {
    const result = validateSchema(
      { PORT: { type: "number", required: true, default: 3000 } },
      {},
    );

    assert.deepStrictEqual(result, {
      result: {},
      errors: ["✗ PORT → cannot have both required and default"],
    });
  });

  it("reports a missing required variable", () => {
    const result = validateSchema(
      { API_KEY: { type: "string", required: true } },
      {},
    );

    assert.deepStrictEqual(result, {
      result: {},
      errors: ["✗ API_KEY → required but not set"],
    });
  });

  it("uses the default when the variable is missing", () => {
    const result = validateSchema(
      { PORT: { type: "number", default: 3000 } },
      {},
    );

    assert.deepStrictEqual(result, { result: { PORT: 3000 }, errors: [] });
  });

  it("reports an invalid default that fails validation", () => {
    const result = validateSchema(
      { API_KEY: { type: "string", default: "short", minLength: 10 } },
      {},
    );

    assert.deepStrictEqual(result, {
      result: {},
      errors: ["✗ API_KEY → must be at least 10 characters (got 5)"],
    });
  });

  it("reports coercion errors for environment values", () => {
    const result = validateSchema(
      { PORT: { type: "number" } },
      { PORT: "not-a-number" },
    );

    assert.deepStrictEqual(result, {
      result: {},
      errors: ['✗ PORT → expected number, got "not-a-number"'],
    });
  });

  it("reports values that fail minLength validation", () => {
    const result = validateSchema(
      { API_KEY: { type: "string", minLength: 10 } },
      { API_KEY: "short" },
    );

    assert.deepStrictEqual(result, {
      result: {},
      errors: ["✗ API_KEY → must be at least 10 characters (got 5)"],
    });
  });
});
