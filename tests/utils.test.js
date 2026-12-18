import { describe, it } from "node:test";
import assert from "node:assert";
import { parseEnv } from "../src/utils.js";

describe("parseEnv", () => {
  describe("basic pairs", () => {
    it("parses simple KEY=VALUE pairs", () => {
      const input = "PORT=3000\nDB_URL=mongodb://localhost";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000", DB_URL: "mongodb://localhost" });
    });

    it("returns an empty object for empty content", () => {
      assert.deepStrictEqual(parseEnv(""), {});
    });

    it("trims spaces around keys and values", () => {
      const input = "  PORT  =  3000  ";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000" });
    });

    it("handles equal signs in values", () => {
      const input = "CONNECTION_STRING=postgres://user:pass=word@host";
      const result = parseEnv(input);
      assert.strictEqual(result.CONNECTION_STRING, "postgres://user:pass=word@host");
    });

    it("lets the last value win for duplicate keys", () => {
      const input = "PORT=3000\nPORT=4000";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "4000" });
    });
  });

  describe("comments and blank lines", () => {
    it("ignores comments and empty lines", () => {
      const input = "\n# This is a comment\nPORT=3000\n\n  # Another comment\nDEBUG=true";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000", DEBUG: "true" });
    });

    it("ignores comment lines that look like assignments", () => {
      const input = "# PORT=3000\n#DB_URL=hidden\nAPI_KEY=visible";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { API_KEY: "visible" });
    });

    it("returns an empty object when the file only has comments", () => {
      assert.deepStrictEqual(parseEnv("# a\n\n# b\n   "), {});
    });

    it("ignores whitespace-only lines and tab indentation", () => {
      const input = "   \n\t\n\tPORT=3000\n   \t  ";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000" });
    });
  });

  describe("quoted values and keys", () => {
    it("handles double quoted values", () => {
      const input = 'API_KEY="secret-123"';
      const result = parseEnv(input);
      assert.strictEqual(result.API_KEY, "secret-123");
    });

    it("handles single quoted values", () => {
      const input = "API_KEY='secret-123'";
      const result = parseEnv(input);
      assert.strictEqual(result.API_KEY, "secret-123");
    });

    it("handles quoted keys", () => {
      const input = '"QUOTED_KEY"=value';
      const result = parseEnv(input);
      assert.strictEqual(result.QUOTED_KEY, "value");
    });

    it("handles single quoted keys", () => {
      const input = "'QUOTED_KEY'=value";
      const result = parseEnv(input);
      assert.strictEqual(result.QUOTED_KEY, "value");
    });

    it("handles quoted keys with surrounding spaces", () => {
      const input = '  "QUOTED_KEY"  =  "value"  ';
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { QUOTED_KEY: "value" });
    });

    it("keeps = and # inside quoted values", () => {
      const input = 'DETAIL="token=abc # not-a-comment"\nNOTE=\'key=val\'';
      const result = parseEnv(input);
      assert.deepStrictEqual(result, {
        DETAIL: "token=abc # not-a-comment",
        NOTE: "key=val",
      });
    });

    it("preserves whitespace inside quotes", () => {
      const input = 'PADDED="  spaced  "';
      const result = parseEnv(input);
      assert.strictEqual(result.PADDED, "  spaced  ");
    });

    it("keeps quotes when they are unbalanced or mismatched", () => {
      const input = 'A="unterminated\nB=\'single"';
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { A: '"unterminated', B: '\'single"' });
    });

    it("yields an empty string for an empty quoted value", () => {
      const input = 'EMPTY=""\nALSO=\'\'';
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { EMPTY: "", ALSO: "" });
    });

    it("keeps an empty value for KEY=", () => {
      const result = parseEnv("FOO=");
      assert.deepStrictEqual(result, { FOO: "" });
    });
  });

  describe("malformed and empty lines", () => {
    it("ignores lines without =", () => {
      const input = "JUSTAWORD\nPORT=3000\nANOTHER_LINE";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000" });
    });

    it("ignores lines where only = is present or the key is empty", () => {
      const input = "=\n=value\n   =   \nPORT=3000";
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { PORT: "3000" });
    });

    it("ignores a line that only contains whitespace around an empty key and value", () => {
      assert.deepStrictEqual(parseEnv("  KEY  =  "), { KEY: "" });
    });
  });

  describe("line endings", () => {
    it("parses Unix (\\n) line breaks", () => {
      const input = "A=1\nB=2\nC=3";
      assert.deepStrictEqual(parseEnv(input), { A: "1", B: "2", C: "3" });
    });

    it("parses Windows (\\r\n) line breaks", () => {
      const input = "A=1\r\nB=2\r\nC=3";
      assert.deepStrictEqual(parseEnv(input), { A: "1", B: "2", C: "3" });
    });

    it("parses a file with mixed line breaks", () => {
      const input = "A=1\r\nB=2\nC=3\r\nD=4";
      assert.deepStrictEqual(parseEnv(input), { A: "1", B: "2", C: "3", D: "4" });
    });

    it("handles Windows line breaks with comments, quotes and blank lines", () => {
      const input = '# comment\r\n\r\nAPI_KEY="secret"\r\n  \r\nPORT=3000\r\n';
      const result = parseEnv(input);
      assert.deepStrictEqual(result, { API_KEY: "secret", PORT: "3000" });
    });

    it("does not leave a trailing \\r on the last value", () => {
      const result = parseEnv("PORT=3000\r\n");
      assert.deepStrictEqual(result, { PORT: "3000" });
      assert.strictEqual(result.PORT.endsWith("\r"), false);
    });
  });
});
