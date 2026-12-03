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
      expect(plan.upToDate).toBe(false);
      const ids = plan.steps.map((x) => x.id);
      expect(ids).toContain("launchers");
      expect(ids).toContain("language-config");
      expect(ids).toContain("template-files");
      const files = plan.steps.find((x) => x.id === "template-files")!;
      expect(files.details.join("\n")).toContain("NEW.md");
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

describe("migration registry", () => {
  test("every migration is a well-formed, independent object", async () => {
    const { MIGRATIONS } = await import("../src/migrations/index.ts");
    expect(MIGRATIONS.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const m of MIGRATIONS) {
      expect(typeof m.id).toBe("string");
      expect(m.id.length).toBeGreaterThan(0);
      expect(ids.has(m.id)).toBe(false); // ids are unique
      ids.add(m.id);
      expect(typeof m.title).toBe("string");
      expect(typeof m.needs).toBe("function");
      expect(typeof m.describe).toBe("function");
      expect(typeof m.apply).toBe("function");
    }
  });

  test("an up-to-date workspace needs no migrations", async () => {
    const sb = await makeSandbox();
    try {
      await writeConfig(sb.root, "01_a", { id: "01_a", type: "file_compare", file: "a.txt", expected: "a\n", next: null });
      const tpl = path.join(sb.root, "data", "templates", "01_a");
      await mkdir(tpl, { recursive: true });
      await writeFile(path.join(tpl, "README"), "x\n");
      await runCli(sb.root, ["init", sb.ws], sb.root);
      const r = await runCli(sb.root, ["upgrade"], sb.ws);
      expect(r.stdout).toContain("already up to date");
    } finally {
      await sb.cleanup();
    }
  });

  test("each migration reports its own details", async () => {
    const sb = await fixture();
    try {
      const plan = await planUpgrade(sb.root, sb.ws);
      // The report is grouped by migration, not by a hardcoded list.
      for (const step of plan.steps) {
        expect(step.title.length).toBeGreaterThan(0);
        expect(Array.isArray(step.details)).toBe(true);
        expect(step.details.length).toBeGreaterThan(0);
      }
    } finally {
      await sb.cleanup();
    }
  });
});
