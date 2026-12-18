import { describe, it } from "node:test";
import assert from "node:assert";
import { coerce, inferType } from "../src/types.js";

describe("coerce", () => {
  describe("type: number", () => {
    it("coerces integer strings", () => {
      assert.strictEqual(coerce("3000", "number"), 3000);
      assert.strictEqual(coerce("0", "number"), 0);
      assert.strictEqual(coerce("-7", "number"), -7);
    });

    it("coerces float and exponent strings", () => {
      assert.strictEqual(coerce("45.67", "number"), 45.67);
      assert.strictEqual(coerce("1e3", "number"), 1000);
    });

    it("trims surrounding whitespace before coercing", () => {
      assert.strictEqual(coerce("  42  ", "number"), 42);
    });

    it("throws for a non-numeric string", () => {
      assert.throws(() => coerce("abc", "number"), /expected number/);
    });

    it("throws for a partially numeric string", () => {
      assert.throws(() => coerce("12px", "number"), /expected number/);
    });

    it("throws for NaN", () => {
      assert.throws(() => coerce("NaN", "number"), /expected number/);
    });

    it("coerces an empty string to 0 (current behavior)", () => {
      // Number("") and Number("   ") are 0, so no coercion error is raised.
      assert.strictEqual(coerce("", "number"), 0);
      assert.strictEqual(coerce("   ", "number"), 0);
    });
  });

  describe("type: boolean", () => {
    it("coerces true/1 to true", () => {
      assert.strictEqual(coerce("true", "boolean"), true);
      assert.strictEqual(coerce("1", "boolean"), true);
    });

    it("coerces false/0 to false", () => {
      assert.strictEqual(coerce("false", "boolean"), false);
      assert.strictEqual(coerce("0", "boolean"), false);
    });

    it("throws for unsupported boolean strings", () => {
      for (const value of ["TRUE", "False", "yes", "no", "2", "", "  true  "]) {
        assert.throws(() => coerce(value, "boolean"), /expected boolean/, `expected "${value}" to throw`);
      }
    });
  });

  describe("type: string and unknown types", () => {
    it("returns strings untouched", () => {
      assert.strictEqual(coerce("hello world", "string"), "hello world");
      assert.strictEqual(coerce("3000", "string"), "3000");
      assert.strictEqual(coerce("", "string"), "");
    });

    it("falls back to the raw value for an unknown type", () => {
      assert.strictEqual(coerce("whatever", "date"), "whatever");
    });
  });
});

describe("inferType", () => {
  it('infers "true" as boolean true', () => {
    assert.strictEqual(inferType("true"), true);
  });

  it('infers "false" as boolean false', () => {
    assert.strictEqual(inferType("false"), false);
  });

  it("infers numeric strings as numbers", () => {
    assert.strictEqual(inferType("3000"), 3000);
    assert.strictEqual(inferType("45.67"), 45.67);
    assert.strictEqual(inferType("-7"), -7);
    assert.strictEqual(inferType("0"), 0);
    assert.strictEqual(inferType("1e3"), 1000);
  });

  it("keeps plain strings as strings", () => {
    assert.strictEqual(inferType("hello world"), "hello world");
    assert.strictEqual(inferType("mongodb://localhost"), "mongodb://localhost");
  });

  it("does not treat boolean-like casing or numbers as booleans", () => {
    assert.strictEqual(inferType("TRUE"), "TRUE");
    assert.strictEqual(inferType("True"), "True");
    assert.strictEqual(inferType("1"), 1);
    assert.strictEqual(inferType("0"), 0);
  });

  it("returns an empty string as a string", () => {
    assert.strictEqual(inferType(""), "");
  });
});
