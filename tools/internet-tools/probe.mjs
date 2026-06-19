#!/usr/bin/env node
/**
 * probe.mjs — Real-execution command health checker.
 *
 * Ported from agent_reach/probe.py core insight:
 * `which` lies. A command can exist on PATH but fail at exec because
 * the venv shebang interpreter was deleted (stale after Python upgrade).
 *
 * Usage: node probe.mjs <command> [args...]
 * Exit: 0=ok, 1=missing, 2=broken, 3=timeout, 4=error
 */

import { spawn, execSync } from "node:child_process";
import { platform, homedir } from "node:os";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const TIMEOUT_MS = 15_000;

// Extra paths to search beyond system PATH — pipx installs here
const EXTRA_PATHS = (() => {
  const home = homedir();
  const candidates = [
    resolve(home, ".local", "bin"),
  ];
  // Windows pipx paths
  if (platform() === "win32") {
    candidates.push(
      resolve(home, "pipx", "bin"),
      resolve(home, "AppData", "Local", "Programs", "pipx", "bin"),
      resolve(home, ".local", "bin"),  // Git Bash on Windows
    );
  }
  return candidates;
})();

function which(cmd) {
  try {
    const r = execSync(
      platform() === "win32" ? `where ${cmd}` : `which ${cmd}`,
      { encoding: "utf-8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] }
    );
    return r.trim().split("\n")[0] || null;
  } catch {
    // `which` failed — try extra paths
    for (const dir of EXTRA_PATHS) {
      const exe = platform() === "win32" ? `${cmd}.exe` : cmd;
      const fullPath = resolve(dir, exe);
      if (existsSync(fullPath)) return fullPath;
      // Also try without .exe (for shell scripts)
      const fullPathNoExt = resolve(dir, cmd);
      if (existsSync(fullPathNoExt)) return fullPathNoExt;
    }
    return null;
  }
}

function buildEnv() {
  // Merge extra paths into PATH for spawn
  const env = { ...process.env };
  const extra = EXTRA_PATHS.join(platform() === "win32" ? ";" : ":");
  env.PATH = extra + (platform() === "win32" ? ";" : ":") + (env.PATH || "");
  return env;
}

function probe(cmd, args = ["--version"], opts = {}) {
  const { timeout = TIMEOUT_MS } = opts;
  return new Promise((resolve) => {
    const cmdPath = which(cmd);
    if (!cmdPath) {
      return resolve({
        status: "missing", command: cmd, path: null, output: null,
        hint: `Not on PATH. Install: pipx install ${cmd}`,
        exitCode: null, durationMs: 0,
      });
    }
    const start = Date.now();
    const child = spawn(cmd, args, {
      stdio: ["ignore", "pipe", "pipe"], timeout, windowsHide: true,
      env: buildEnv(),
    });
    let stdout = "", stderr = "", timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true; child.kill("SIGTERM");
      setTimeout(() => { try { child.kill("SIGKILL"); } catch {} }, 2000);
    }, timeout);

    child.stdout.on("data", (d) => { stdout += d.toString(); });
    child.stderr.on("data", (d) => { stderr += d.toString(); });

    child.on("close", (code, signal) => {
      clearTimeout(timer);
      const ms = Date.now() - start;
      const output = (stdout + stderr).trim();
      if (timedOut) return resolve({ status: "timeout", command: cmd, path: cmdPath, output: output || null,
        hint: `No response in ${timeout}ms.`, exitCode: null, durationMs: ms });
      if (code === 126 || code === 127) return resolve({ status: "broken", command: cmd, path: cmdPath, output: output || null,
        hint: `Stale venv (exit ${code}). Fix: pipx reinstall ${cmd}`, exitCode: code, durationMs: ms });
      if (signal && !timedOut) return resolve({ status: "broken", command: cmd, path: cmdPath, output: output || null,
        hint: `Killed by ${signal}. Fix: pipx reinstall ${cmd}`, exitCode: null, durationMs: ms });
      if (code === 0) return resolve({ status: "ok", command: cmd, path: cmdPath, output: output || null,
        hint: null, exitCode: 0, durationMs: ms });
      return resolve({ status: "error", command: cmd, path: cmdPath, output: output || null,
        hint: `Exit ${code}. ${stderr.slice(0, 200)}`, exitCode: code, durationMs: ms });
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      const ms = Date.now() - start;
      if (err.code === "ENOENT") return resolve({ status: "broken", command: cmd, path: cmdPath, output: null,
        hint: `Found at '${cmdPath}' but file gone. Fix: pipx reinstall ${cmd}`, exitCode: null, durationMs: ms });
      return resolve({ status: "error", command: cmd, path: cmdPath, output: null,
        hint: `Spawn failed: ${err.message}`, exitCode: null, durationMs: ms });
    });
  });
}

import { fileURLToPath } from "node:url";

// CLI entry — reliable cross-platform isMain using fileURLToPath
const isMain = process.argv[1] && (() => {
  try {
    const scriptPath = resolve(process.argv[1]);
    const modulePath = resolve(fileURLToPath(import.meta.url));
    return scriptPath === modulePath;
  } catch { return false; }
})();

if (isMain) {
  const cmd = process.argv[2];
  if (!cmd) { console.log("Usage: node probe.mjs <command> [args...]"); process.exit(1); }
  const result = await probe(cmd, process.argv.slice(3).length > 0 ? process.argv.slice(3) : ["--version"]);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.status === "ok" ? 0 : 1);
}

export { probe, which };
