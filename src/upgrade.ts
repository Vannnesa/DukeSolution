/**
 * `grade upgrade` — bring a workspace created by an older version up to date.
 *
 * Updating the package does not change a workspace that already exists, so a
 * workspace from an old commit can be missing template files added since, have
 * launchers pointing at the package's previous location, and have no language
 * config. This command fixes all three without touching progress or the
 * student's work:
 *
 *   - files the current template has but the folder lacks are copied in
 *   - files that already exist are left alone, whatever they contain
 *   - package.json, the ./grade shim and .grade/config.toml are rewritten
 *   - .grade/state.json keeps its `current` and `completed` untouched
 *
 * Nothing is deleted. `--dry-run` reports the same thing without writing.
 */

import { cp, mkdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { templateFor } from "./paths.ts";
import { listAssignmentIds } from "./config.ts";
import { readState, writeState } from "./workspace.ts";
import { readConfig as readWorkspaceConfig, writeConfig } from "./settings.ts";
import type { Lang } from "./i18n.ts";

export interface UpgradePlan {
  workspace: string;
  /** Files that would be added, grouped by assignment. */
  additions: { id: string; files: string[] }[];
  /** True when the launchers are missing or point at a stale package path. */
  repairLaunchers: boolean;
  /** The language that will be written to config.toml. */
  lang: Lang;
  /** True when config.toml does not exist or has no usable language. */
  writeConfig: boolean;
  /** Assignment directories present in the workspace. */
  present: string[];
}

async function listRelative(dir: string, prefix = ""): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await readdir(path.join(dir, prefix), { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const rel = prefix ? path.join(prefix, e.name) : e.name;
    if (e.isDirectory()) out.push(...(await listRelative(dir, rel)));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}

/** Does the workspace's launcher still point at this package? */
function launchersAreStale(workspace: string, root: string): boolean {
  const pkg = path.join(workspace, "package.json");
  const shim = path.join(workspace, "grade");
  if (!existsSync(pkg) || !existsSync(shim)) return true;
  try {
    const text = readFileSync(pkg, "utf8");
    return !text.includes(path.join(root, "src", "index.ts"));
  } catch {
    return true;
  }
}

export async function planUpgrade(
  root: string,
  workspace: string,
  opts: { lang?: Lang } = {},
): Promise<UpgradePlan> {
  const ids = new Set(await listAssignmentIds(root));
  const present: string[] = [];
  const additions: UpgradePlan["additions"] = [];

  for (const entry of await readdir(workspace, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (!ids.has(entry.name)) continue;
    present.push(entry.name);

    const target = path.join(workspace, entry.name);
    const template = templateFor(root, entry.name);
    if (!existsSync(template)) continue;

    const missing: string[] = [];
    for (const rel of await listRelative(template)) {
      if (!existsSync(path.join(target, rel))) missing.push(rel);
    }
    if (missing.length > 0) additions.push({ id: entry.name, files: missing });
  }

  const state = await readState(workspace);
  const cfg = readWorkspaceConfig(workspace);
  const lang = opts.lang ?? cfg?.language ?? state?.lang ?? "en";

  return {
    workspace,
    additions,
    repairLaunchers: launchersAreStale(workspace, root),
    lang,
    writeConfig: cfg?.language === undefined,
    present,
  };
}

export interface UpgradeOutcome {
  plan: UpgradePlan;
  added: number;
}

export async function applyUpgrade(root: string, plan: UpgradePlan): Promise<UpgradeOutcome> {
  let added = 0;
  for (const group of plan.additions) {
    const target = path.join(plan.workspace, group.id);
    for (const rel of group.files) {
      const from = path.join(templateFor(root, group.id), rel);
      const to = path.join(target, rel);
      await mkdir(path.dirname(to), { recursive: true });
      await cp(from, to);
      added++;
    }
  }

  // Launchers and config. Progress stays exactly as it was.
  if (plan.repairLaunchers || plan.writeConfig) {
    await rewriteLaunchers(plan.workspace, root, plan.lang);
    writeConfig(plan.workspace, { language: plan.lang });
    const state = await readState(plan.workspace);
    if (state) await writeState(plan.workspace, { ...state, packageRoot: root, lang: plan.lang });
  }

  return { plan, added };
}

/**
 * Recreate the two launcher files and the language config.
 * Kept here so upgrade owns everything it writes.
 */
async function rewriteLaunchers(workspace: string, root: string, lang: Lang): Promise<void> {
  const entry = path.join(root, "src", "index.ts");
  await Bun.write(
    path.join(workspace, "package.json"),
    JSON.stringify(
      {
        name: "duke-homework",
        private: true,
        description: "Assignments for the Duke Programming Practice specialization",
        scripts: { grade: `bun ${JSON.stringify(entry)}` },
      },
      null,
      2,
    ) + "\n",
  );
  const shim = path.join(workspace, "grade");
  await Bun.write(
    shim,
    `#!/bin/sh\n# Generated by \`grade init\`. Runs the grader from the package checkout.\nexec bun ${JSON.stringify(entry)} "$@"\n`,
  );
  await Bun.$`chmod +x ${shim}`.quiet().nothrow();
  void lang;
}
