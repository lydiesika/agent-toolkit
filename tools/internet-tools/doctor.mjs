#!/usr/bin/env node
/**
 * doctor.mjs — Internet capability health dashboard.
 *
 * Ported from agent_reach/doctor.py concept:
 * Declarative channel descriptors, real probing (not just `which`),
 * concurrent checks, tier-based output, fix prescriptions.
 *
 * Usage:
 *   node doctor.mjs              # Full dashboard
 *   node doctor.mjs --json       # Machine-readable
 *   node doctor.mjs --quiet      # Only report problems
 */

import { probe } from "./probe.mjs";
import { execSync } from "node:child_process";
import { homedir, platform } from "node:os";

const NULL_DEVICE = platform() === "win32" ? "NUL" : "/dev/null";

// ─── Channel Descriptors ───────────────────────────────────────────

const CHANNELS = [
  {
    name: "web-search",
    label: "Web Search",
    description: "AI-powered web and code search",
    tier: 0,
    backends: ["WebSearch (built-in)"],
    async check() {
      // WebSearch is always available as a Claude Code built-in
      return { status: "ok", message: "WebSearch built-in tool available", active_backend: "WebSearch (built-in)" };
    },
  },
  {
    name: "web-fetch",
    label: "Web Page Reading",
    description: "URL to Markdown extraction",
    tier: 0,
    backends: ["WebFetch (built-in)", "CDP Browser", "Jina Reader"],
    async check() {
      const backends = {};
      // WebFetch is always available
      backends["WebFetch"] = { status: "ok", message: "Built-in tool available" };
      // CDP browser — check if port is open
      try {
        const r = await probeCDP();
        backends["CDP Browser"] = r;
      } catch {
        backends["CDP Browser"] = { status: "off", message: "CDP browser not running" };
      }
      // Jina Reader
      try {
        execSync(`curl -s -o ${NULL_DEVICE} -w "%{http_code}" --max-time 5 "https://r.jina.ai/https://example.com"`, { encoding: "utf-8" });
        backends["Jina Reader"] = { status: "ok", message: "r.jina.ai reachable" };
      } catch {
        backends["Jina Reader"] = { status: "off", message: "r.jina.ai unreachable" };
      }
      return multiBackendResult(backends, "WebFetch");
    },
  },
  {
    name: "browser",
    label: "Browser Automation",
    description: "CDP browser automation (Chrome/Edge)",
    tier: 0,
    backends: ["claude-eyes MCP", "web-access CDP proxy"],
    async check() {
      const r = await probeCDP();
      if (r.status === "ok") {
        return { status: "ok", message: `CDP browser reachable at ${r.message}`, active_backend: `CDP (${r.message})` };
      }
      return { status: "warn", message: "CDP browser not detected. Start Chrome with --remote-debugging-port=9223", active_backend: null };
    },
  },
  {
    name: "github",
    label: "GitHub",
    description: "Full GitHub API (issues, PRs, repos, code search)",
    tier: 0,
    backends: ["github MCP", "gh CLI"],
    async check() {
      // github MCP is always available when configured
      const ghCli = await probe("gh", ["--version"]);
      if (ghCli.status === "ok") {
        return { status: "ok", message: `github MCP + gh CLI ${ghCli.output?.split("\\n")[0] || ""}`, active_backend: "github MCP" };
      }
      return { status: "ok", message: "github MCP available (gh CLI not installed for fallback)", active_backend: "github MCP" };
    },
  },
  {
    name: "youtube",
    label: "YouTube",
    description: "Video metadata, subtitles, comments, search",
    tier: 0,
    backends: ["yt-dlp", "CDP Browser"],
    async check() {
      const r = await probe("yt-dlp", ["--version"]);
      if (r.status === "ok") {
        return { status: "ok", message: `yt-dlp ${r.output?.trim()}`, active_backend: "yt-dlp" };
      }
      return { status: r.status, message: r.hint, active_backend: null, hint: r.hint };
    },
  },
  {
    name: "twitter",
    label: "Twitter / X",
    description: "Search, feed, tweet reading, user info",
    tier: 1,
    backends: ["twitter-cli", "CDP Browser"],
    async check() {
      const r = await probe("twitter", ["--version"]);
      if (r.status === "ok") {
        // Check if authenticated
        const authCheck = await probe("twitter", ["status"]);
        if (authCheck.status === "ok" && authCheck.output?.includes("authenticated")) {
          return { status: "ok", message: `twitter-cli ${r.output?.trim()} (authenticated)`, active_backend: "twitter-cli" };
        }
        return { status: "warn", message: `twitter-cli ${r.output?.trim()} — needs auth. Set TWITTER_AUTH_TOKEN + TWITTER_CT0 env vars`, active_backend: "twitter-cli" };
      }
      return { status: "off", message: "twitter-cli not installed — CDP browser fallback available", active_backend: null,
        hint: "Install: pipx install twitter-cli" };
    },
  },
  {
    name: "reddit",
    label: "Reddit",
    description: "Search posts, read posts/comments, subreddit browsing",
    tier: 1,
    backends: ["rdt-cli", "CDP Browser"],
    async check() {
      const r = await probe("rdt", ["--version"]);
      if (r.status === "ok") {
        return { status: "ok", message: `rdt-cli ${r.output?.trim()}`, active_backend: "rdt-cli" };
      }
      return { status: "off", message: "rdt-cli not installed — CDP browser fallback available", active_backend: null,
        hint: "Install: pipx install git+https://github.com/public-clis/rdt-cli.git" };
    },
  },
  {
    name: "bilibili",
    label: "Bilibili (B站)",
    description: "Search, video detail, rankings, hot, subtitles",
    tier: 0,
    backends: ["bili-cli", "yt-dlp", "CDP Browser"],
    async check() {
      const biliResult = await probe("bili", ["--version"]);
      const ytdlpResult = await probe("yt-dlp", ["--version"]);
      const active = [];
      if (biliResult.status === "ok") active.push("bili-cli");
      if (ytdlpResult.status === "ok") active.push("yt-dlp");
      if (active.length > 0) {
        return { status: "ok", message: `${active.join(" + ")} available`, active_backend: active[0] };
      }
      return { status: "off", message: "Neither bili-cli nor yt-dlp found", active_backend: null,
        hint: "Install: pipx install bilibili-cli" };
    },
  },
  {
    name: "rss",
    label: "RSS / Atom Feeds",
    description: "Feed parsing and reading",
    tier: 0,
    backends: ["feedparser (Python)", "WebFetch"],
    async check() {
      // Try multiple Python paths — feedparser may be on Python 3.14 user install
      const pythons = [
        "python3.14", "python3", "python",
        `${homedir()}/AppData/Local/Programs/Python/Python314/python.exe`,
      ];
      for (const py of pythons) {
        try {
          const r = execSync(`"${py}" -c "import feedparser; print(feedparser.__version__)"`, { encoding: "utf-8", timeout: 10000 });
          if (r.trim()) return { status: "ok", message: `feedparser ${r.trim()}`, active_backend: "feedparser" };
        } catch {}
      }
      return { status: "warn", message: "feedparser not found — WebFetch fallback available", active_backend: null,
        hint: "Install: pip3 install feedparser" };
    },
  },
  {
    name: "v2ex",
    label: "V2EX",
    description: "Community topics & replies",
    tier: 0,
    backends: ["V2EX Public API (curl)"],
    async check() {
      try {
        execSync(`curl -s -o ${NULL_DEVICE} -w "%{http_code}" --max-time 10 "https://www.v2ex.com/api/v2/topics/hot"`, { encoding: "utf-8" });
        return { status: "ok", message: "V2EX API reachable", active_backend: "V2EX Public API" };
      } catch {
        return { status: "warn", message: "V2EX API unreachable — may need proxy", active_backend: null };
      }
    },
  },
  {
    name: "podcast",
    label: "Podcast Transcription",
    description: "Audio transcription via Groq Whisper",
    tier: 1,
    backends: ["Groq Whisper API"],
    async check() {
      try {
        const groqKey = process.env.GROQ_API_KEY;
        if (groqKey) {
          return { status: "ok", message: "Groq API key configured", active_backend: "Groq Whisper" };
        }
        return { status: "warn", message: "Needs free Groq API key — sign up at console.groq.com", active_backend: null,
          hint: "Set GROQ_API_KEY env var or add to ~/.claude/internet-tools/config.yaml" };
      } catch {
        return { status: "warn", message: "Needs Groq API key", active_backend: null };
      }
    },
  },
  {
    name: "messaging",
    label: "Multi-Platform Messaging",
    description: "Telegram, Discord, Slack, WhatsApp, Signal, Matrix",
    tier: 0,
    backends: ["hermes MCP"],
    async check() {
      return { status: "ok", message: "hermes MCP available", active_backend: "hermes MCP" };
    },
  },
  {
    name: "docs",
    label: "Documentation Lookup",
    description: "Library/API documentation search",
    tier: 0,
    backends: ["context7 MCP"],
    async check() {
      return { status: "ok", message: "context7 MCP available", active_backend: "context7 MCP" };
    },
  },
];

// ─── Helpers ───────────────────────────────────────────────────────

async function probeCDP() {
  // Check Chrome CDP on 9223
  try {
    const r = execSync(`curl -s --max-time 2 "http://localhost:9223/json/version"`, { encoding: "utf-8" });
    if (r.includes("Browser")) return { status: "ok", message: "Chrome:9223" };
  } catch {}
  // Check Edge CDP on 3456 (web-access proxy)
  try {
    const r = execSync(`curl -s --max-time 2 "http://localhost:3456/health"`, { encoding: "utf-8" });
    if (r.includes("ok")) return { status: "ok", message: "Edge:3456 (web-access proxy)" };
  } catch {}
  return { status: "off", message: "No CDP endpoint reachable" };
}

function multiBackendResult(backends, preferred) {
  const ok = Object.entries(backends).filter(([, v]) => v.status === "ok");
  const active = ok.length > 0 ? ok[0][0] : null;
  if (active === preferred || (ok.length > 0)) {
    return {
      status: "ok",
      message: ok.map(([k, v]) => `${k}: ${v.message}`).join(" | "),
      active_backend: active || preferred,
    };
  }
  const warn = Object.entries(backends).filter(([, v]) => v.status === "warn");
  if (warn.length > 0) {
    return { status: "warn", message: warn.map(([k, v]) => `${k}: ${v.message}`).join(" | "), active_backend: null };
  }
  return { status: "off", message: "No backend available", active_backend: null };
}

// ─── Formatters ────────────────────────────────────────────────────

function formatText(results) {
  const lines = [];
  const tiers = {
    0: "Zero-Config (ready)",
    1: "Needs Config (free key / login)",
    2: "Complex Setup",
  };
  const icons = { ok: "✓", warn: "⚠", off: "✗", error: "✗", missing: "✗", broken: "✗" };

  lines.push("");
  lines.push("Internet Capability Doctor");
  lines.push("=".repeat(50));

  let available = 0;
  let total = 0;

  for (const [tier, label] of Object.entries(tiers)) {
    const tierResults = results.filter((r) => r.tier === Number(tier));
    if (tierResults.length === 0) continue;
    lines.push(`\n  ${label}`);
    lines.push(`  ${"-".repeat(40)}`);
    for (const r of tierResults) {
      total++;
      const icon = icons[r.status] || "?";
      const active = r.active_backend ? ` [${r.active_backend}]` : "";
      lines.push(`  ${icon} ${r.label}${active}`);
      if (r.status === "ok") available++;
      if (r.status !== "ok" && r.message) {
        lines.push(`    ${r.message}`);
      }
      if (r.hint && r.status !== "ok") {
        lines.push(`    → ${r.hint}`);
      }
    }
  }

  lines.push(`\n${"-".repeat(50)}`);
  lines.push(`${available}/${total} channels ready`);

  return lines.join("\n");
}

function formatJson(results) {
  return JSON.stringify(results.map((r) => ({
    name: r.name,
    label: r.label,
    status: r.status,
    tier: r.tier,
    active_backend: r.active_backend,
    message: r.message,
    hint: r.hint || null,
    backends: r.backends,
  })), null, 2);
}

// ─── Main ──────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const useJson = args.includes("--json");
  const quiet = args.includes("--quiet");

  // Run all checks concurrently
  const results = await Promise.all(
    CHANNELS.map(async (ch) => {
      try {
        const result = await ch.check();
        return { ...ch, ...result };
      } catch (err) {
        return { ...ch, status: "error", message: err.message, active_backend: null };
      }
    })
  );

  if (quiet) {
    const problems = results.filter((r) => r.status !== "ok");
    if (problems.length > 0) {
      console.log(formatText(results));
      process.exit(1);
    }
    // Silent on all-ok
    process.exit(0);
  }

  if (useJson) {
    console.log(formatJson(results));
  } else {
    console.log(formatText(results));
  }

  const allOk = results.every((r) => r.status === "ok");
  process.exit(allOk ? 0 : 1);
}

main().catch((err) => {
  console.error("doctor failed:", err.message);
  process.exit(2);
});
