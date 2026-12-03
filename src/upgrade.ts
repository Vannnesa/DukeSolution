/**
 * `grade upgrade` — bring a workspace made by an older version up to date.
 *
 * This module only gathers the context and calls the runner; the actual work
 * lives in `migrations/`, one file per concern. That split is the point: a
 * future breaking change is a new migration file plus one line in the registry,
 * not edits scattered through `init`, `grade` and the upgrade command.
 */

import { existsSync } from "node:fs";
import path from "node:path";
import { readState } from "./workspace.ts";
import { readConfig } from "./settings.ts";
import { applyMigrations, planMigrations, type MigrationContext, type UpgradePlan } from "./migrations/index.ts";
import type { Lang } from "./i18n.ts";

export type { UpgradePlan } from "./migrations/index.ts";

export class UpgradeError extends Error {}

/** Build the context the migrations operate on. */
export async function upgradeContext(
  root: string,
  workspace: string,
  opts: { lang?: Lang; dryRun?: boolean } = {},
): Promise<MigrationContext> {
  if (!existsSync(workspace)) {
    throw new UpgradeError(`workspace not found: ${workspace}`);
  }
  const state = await readState(workspace);
  const configured = readConfig(workspace)?.language;
  const lang = opts.lang ?? configured ?? state?.lang ?? "en";
  return { root, workspace: path.resolve(workspace), state, lang, dryRun: opts.dryRun ?? false };
}

export async function planUpgrade(root: string, workspace: string, opts: { lang?: Lang } = {}): Promise<UpgradePlan> {
  return planMigrations(await upgradeContext(root, workspace, opts));
}

export async function applyUpgrade(root: string, workspace: string, opts: { lang?: Lang } = {}) {
  const ctx = await upgradeContext(root, workspace, opts);
  // The chosen language is part of the context, so the language migration
  // writes it without needing to be told separately.
  return applyMigrations(ctx);
}
