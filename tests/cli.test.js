import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cliPath = fileURLToPath(new URL("../bin/envguard.js", import.meta.url));

async function getFreePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(child, port) {
  return new Promise((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(() => reject(new Error("dev server did not start")), 5000);
    child.stdout.on("data", (chunk) => {
      output += chunk;
      if (output.includes(`http://localhost:${port}`)) {
        clearTimeout(timeout);
        resolve();
      }
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`dev server exited before starting (code ${code}): ${output}`));
    });
  });
}

describe("CLI help", () => {
  for (const flag of ["--help", "-h"]) {
    it(`prints usage and skips the scan for ${flag}`, (t) => {
      const cwd = mkdtempSync(join(tmpdir(), "envguard-cli-"));
      t.after(() => rmSync(cwd, { recursive: true, force: true }));
      writeFileSync(join(cwd, ".env"), "DEMO_UNUSED=hello\n");
      writeFileSync(join(cwd, "example.js"), "process.env.DEMO_MISSING;\n");

      const result = spawnSync(process.execPath, [cliPath, flag], {
        cwd,
        env: {},
        encoding: "utf8",
        timeout: 5000,
      });

      assert.ifError(result.error);
      assert.equal(result.status, 0);
      assert.equal(result.stderr, "");
      assert.match(result.stdout, /^Usage:/);
      assert.match(result.stdout, /^  envguard +Scan/m);
      assert.match(result.stdout, /^  envguard dev-ui +Start/m);
      assert.match(result.stdout, /--help/);
      assert.match(result.stdout, /-h\b/);
      assert.doesNotMatch(result.stdout, /Environment Variable Report|DEMO_UNUSED|DEMO_MISSING/);
    });
  }
});

describe("CLI dev-ui port", () => {
  it("starts on the port passed with --port", async () => {
    const port = await getFreePort();
    const child = spawn(process.execPath, [cliPath, "dev-ui", "--port", String(port)], {
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    try {
      await waitForServer(child, port);
    } finally {
      const exited = new Promise((resolve) => child.once("exit", resolve));
      child.kill();
      await exited;
    }
  });

  it("uses PORT when --port is not provided", async () => {
    const port = await getFreePort();
    const child = spawn(process.execPath, [cliPath, "dev-ui"], {
      env: { ...process.env, PORT: String(port) },
      stdio: ["ignore", "pipe", "pipe"],
    });

    try {
      await waitForServer(child, port);
    } finally {
      const exited = new Promise((resolve) => child.once("exit", resolve));
      child.kill();
      await exited;
    }
  });

  it("reports invalid port values clearly", () => {
    for (const { args, env } of [
      { args: ["dev-ui", "--port", "abc"], env: {} },
      { args: ["dev-ui", "--port"], env: {} },
      { args: ["dev-ui"], env: { PORT: "70000" } },
    ]) {
      const result = spawnSync(process.execPath, [cliPath, ...args], {
        env,
        encoding: "utf8",
        timeout: 5000,
      });

      assert.equal(result.status, 1);
      assert.match(result.stderr, /Invalid port/);
      assert.match(result.stderr, /1 and 65535/);
    }
  });
});

describe("CLI version", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  for (const flag of ["--version", "-v"]) {
    it(`prints the package version and skips the scan for ${flag}`, () => {
      const result = spawnSync(process.execPath, [cliPath, flag], { env: {}, encoding: "utf8", timeout: 5000 });
      assert.ifError(result.error);
      assert.equal(result.status, 0);
      assert.equal(result.stderr, "");
      assert.equal(result.stdout.trim(), version);
    });
  }
});
