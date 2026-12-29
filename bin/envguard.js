#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { analyzeEnv, startDevServer } from "../src/index.js";

/**
 * CLI entry point for envguard.
 * Supports:
 * - default: Run analysis and print report to console.
 * - dev-ui: Start a local HTTP server for the dashboard.
 * - dev-ui --port <number>: Choose the dashboard server port.
 * - --help, -h: Print usage.
 * - --version, -v: Print the package version.
 */
async function run() {
  const command = process.argv[2];

  if (command === "--version" || command === "-v") {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    console.log(pkg.version);
    return;
  }

  if (command === "--help" || command === "-h") {
    console.log(`Usage:
  envguard             Scan the current project and report .env discrepancies
  envguard dev-ui      Start the local dashboard (default port: 3000)
  envguard dev-ui --port <number>  Choose the dashboard port (or set PORT)
  envguard --help, -h  Show this help
  envguard --version, -v  Show the version`);
    return;
  }

  if (command === "dev-ui") {
    const portArgs = process.argv.slice(3);
    let portValue = process.env.PORT ?? "3000";
    const portFlag = portArgs.indexOf("--port");

    if (portFlag !== -1) {
      if (portFlag + 1 >= portArgs.length || portArgs[portFlag + 1].startsWith("--")) {
        console.error("Invalid port: --port requires a number between 1 and 65535.");
        process.exitCode = 1;
        return;
      }
      portValue = portArgs[portFlag + 1];
    }

    if (!/^\d+$/.test(portValue) || Number(portValue) < 1 || Number(portValue) > 65535) {
      console.error(`Invalid port "${portValue}": expected a number between 1 and 65535.`);
      process.exitCode = 1;
      return;
    }

    await startDevServer(Number(portValue));
  } else {
    // Default: Scan and report
    await analyzeEnv({
      envPath: ".env",
      rootDir: "."
    });
  }
}

run();
