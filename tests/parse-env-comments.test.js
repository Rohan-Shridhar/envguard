import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEnv } from "../src/utils.js";

test("parseEnv strips inline comments from unquoted values", () => {
  assert.deepEqual(parseEnv("COLOR=blue # basic note"), { COLOR: "blue" });
  assert.deepEqual(parseEnv("LABEL=warm    # several spaces"), { LABEL: "warm" });
  assert.deepEqual(parseEnv("COLOR=green\t# tab note"), { COLOR: "green" });
  assert.deepEqual(parseEnv("LABEL=don't # trailing note"), { LABEL: "don't" });
  assert.deepEqual(parseEnv("LABEL=# only a comment"), { LABEL: "" });
  assert.deepEqual(parseEnv("ENDPOINT=https://example.test/room#section"), {
    ENDPOINT: "https://example.test/room#section",
  });
  assert.deepEqual(parseEnv("COLOR=blue # first note # second note"), { COLOR: "blue" });
  assert.deepEqual(parseEnv('LABEL="warm # quoted tone"'), {
    LABEL: "warm # quoted tone",
  });
  assert.deepEqual(parseEnv('LABEL="warm # quoted tone" # trailing note'), {
    LABEL: "warm # quoted tone",
  });
  assert.deepEqual(parseEnv("ENDPOINT='cool # quoted tone'"), {
    ENDPOINT: "cool # quoted tone",
  });
  assert.deepEqual(parseEnv("ENDPOINT='cool # quoted tone' # trailing note"), {
    ENDPOINT: "cool # quoted tone",
  });
  assert.deepEqual(parseEnv('LABEL="warm # quoted tone'), {
    LABEL: '"warm # quoted tone',
  });
  assert.deepEqual(parseEnv("ENDPOINT='cool # quoted tone"), {
    ENDPOINT: "'cool # quoted tone",
  });
  assert.deepEqual(parseEnv("COLOR=\r\nLABEL=yellow # note\r\n"), {
    COLOR: "",
    LABEL: "yellow",
  });
});
