/**
 * `grade upgrade` — syncing a workspace made by an older version.
 */

import { describe, expect, test } from "bun:test";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { makeSandbox, runCli, writeConfig } from "./harness.ts";
import { planUpgrade } from "../src/upgrade.ts";

async function fixture() {
  const sb = await makeSandbox();
  await writeConfig(sb.root, "01_a", { id: "01_a", type: "file_compare", file: "a.txt", expected: "a\n", next: null });
  const tpl = path.join(sb.root, "data", "templates", "01_a");
  await mkdir(tpl, { recursive: true });
  await writeFile(path.join(tpl, "README"), "assignment\n");
  await writeFile(path.join(tpl, "a.txt"), "");
  await writeFile(path.join(tpl, "NEW.md"), "added later\n");

  // An old workspace: no config.toml, stale launcher, assignment missing NEW.md.
  await mkdir(path.join(sb.ws, ".grade"), { recursive: true });
  await writeFile(
    path.join(sb.ws, ".grade", "state.json"),
    JSON.stringify({ version: 1, initialized: "2026-01-01T00:00:00Z", current: "01_a", completed: [], packageRoot: "/old" }),
  );
  await writeFile(path.join(sb.ws, "package.json"), '{"scripts":{"grade":"bun \\"/old/index.ts\\""}}');
  await mkdir(path.join(sb.ws, "01_a"), { recursive: true });
  await writeFile(path.join(sb.ws, "01_a", "README"), "assignment\n");
  await writeFile(path.join(sb.ws, "01_a", "a.txt"), "student answer\n");
  return sb;
}

describe("planUpgrade", () => {
  test("finds template files the folder lacks, and leaves existing ones", async () => {
    const sb = await fixture();
    try {
      const plan = await planUpgrade(sb.root, sb.ws);
      expect(plan.present).toEqual(["01_a"]);
      expect(plan.additions).toHaveLength(1);
      expect(plan.additions[0]!.files).toEqual(["NEW.md"]);
      expect(plan.repairLaunchers).toBe(true);
      expect(plan.writeConfig).toBe(true);
    } finally {
      await sb.cleanup();
    }
  });
});

describe("upgrade command", () => {
  test("adds the missing file, keeps the student's work, preserves progress", async () => {
    const sb = await fixture();
    try {
      const r = await runCli(sb.root, ["upgrade"], sb.ws);
      expect(r.exitCode).toBe(0);
      expect(existsSync(path.join(sb.ws, "01_a", "NEW.md"))).toBe(true);
      expect(await readFile(path.join(sb.ws, "01_a", "a.txt"), "utf8")).toBe("student answer\n");

      const state = JSON.parse(await readFile(path.join(sb.ws, ".grade", "state.json"), "utf8"));
      expect(state.current).toBe("01_a");
      expect(existsSync(path.join(sb.ws, ".grade", "config.toml"))).toBe(true);
      const pkg = await readFile(path.join(sb.ws, "package.json"), "utf8");
      expect(pkg).toContain(path.join(sb.root, "src", "index.ts"));
    } finally {
      await sb.cleanup();
    }
  });

  test("--dry-run writes nothing", async () => {
    const sb = await fixture();
    try {
      const r = await runCli(sb.root, ["--upgrade", "--dry-run"], sb.ws);
      expect(r.exitCode).toBe(0);
      expect(existsSync(path.join(sb.ws, "01_a", "NEW.md"))).toBe(false);
      expect(existsSync(path.join(sb.ws, ".grade", "config.toml"))).toBe(false);
    } finally {
      await sb.cleanup();
    }
  });

  test("a second run reports nothing to do", async () => {
    const sb = await fixture();
    try {
      await runCli(sb.root, ["upgrade"], sb.ws);
      const again = await runCli(sb.root, ["upgrade"], sb.ws);
      expect(again.stdout).toContain("already up to date");
    } finally {
      await sb.cleanup();
    }
  });

  test("works as a subcommand and as a flag", async () => {
    const sb = await fixture();
    try {
      const sub = await runCli(sb.root, ["upgrade", "--dry-run"], sb.ws);
      const flag = await runCli(sb.root, ["--upgrade", "--dry-run"], sb.ws);
      expect(sub.stdout).toBe(flag.stdout);
    } finally {
      await sb.cleanup();
    }
  });
});

describe("upgrade needs no arguments", () => {
  test("bare `grade upgrade` works and reports where the language went", async () => {
    const sb = await makeSandbox();
    try {
      await writeConfig(sb.root, "01_a", { id: "01_a", type: "file_compare", file: "a.txt", expected: "a\n", next: null });
      const tpl = path.join(sb.root, "data", "templates", "01_a");
      await mkdir(tpl, { recursive: true });
      await writeFile(path.join(tpl, "README"), "assignment\n");

      await mkdir(path.join(sb.ws, ".grade"), { recursive: true });
      await writeFile(
        path.join(sb.ws, ".grade", "state.json"),
        JSON.stringify({ version: 1, initialized: "2026-01-01T00:00:00Z", current: "01_a", completed: [], packageRoot: "/old" }),
      );
      await mkdir(path.join(sb.ws, "01_a"), { recursive: true });
      await writeFile(path.join(sb.ws, "01_a", "README"), "assignment\n");

      // No -l, no --workspace, no anything: exactly what a user who just ran
      // `git pull` would type.
      const r = await runCli(sb.root, ["upgrade"], sb.ws);
      expect(r.exitCode).toBe(0);
      expect(existsSync(path.join(sb.ws, ".grade", "config.toml"))).toBe(true);
      expect(r.stdout).toContain("config.toml");
    } finally {
      await sb.cleanup();
    }
  });
});
