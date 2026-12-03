/**
 * The migration registry and the runner.
 *
 * Adding a migration means writing one object (see `types.ts`) and adding it to
 * `MIGRATIONS`. Nothing in `upgrade.ts` or `init` needs to know it exists.
 *
 * Order matters when one migration depends on another; here they are
 * independent, and the list is ordered cheapest-first so a report reads well.
 *
 * Planned steps that would live here, so the shape is obvious:
 *   - `state-schema`     rewrite .grade/state.json when its version changes
 *   - `directory-layout`  move assignment folders if the naming scheme changes
 *   - `provided-objects`  delete stale build products after a template changes
 * Each is the same contract: `needs` / `describe` / `apply`, idempotent.
 */

import { launchersMigration } from "./launchers.ts";
import { languageConfigMigration } from "./language-config.ts";
import { templateFilesMigration } from "./template-files.ts";
import type { Migration, MigrationContext } from "./types.ts";

export const MIGRATIONS: readonly Migration[] = [
  launchersMigration,
  languageConfigMigration,
  templateFilesMigration,
];

export interface PlannedStep {
  id: string;
  title: string;
  details: string[];
}

export interface UpgradePlan {
  workspace: string;
  steps: PlannedStep[];
  /** True when the workspace is already up to date. */
  upToDate: boolean;
}

/** Work out which migrations apply, without changing anything. */
export async function planMigrations(ctx: MigrationContext): Promise<UpgradePlan> {
  const steps: PlannedStep[] = [];
  for (const m of MIGRATIONS) {
    if (!(await m.needs(ctx))) continue;
    steps.push({ id: m.id, title: m.title, details: await m.describe(ctx) });
  }
  return { workspace: ctx.workspace, steps, upToDate: steps.length === 0 };
}

export interface UpgradeOutcome {
  plan: UpgradePlan;
  applied: string[];
}

/**
 * Run the migrations that apply. Each `apply` is only called when its `needs`
 * said so, and each is individually idempotent, so a partial failure leaves a
 * workspace that the next run will finish repairing.
 */
export async function applyMigrations(ctx: MigrationContext): Promise<UpgradeOutcome> {
  const plan = await planMigrations(ctx);
  const applied: string[] = [];
  for (const step of plan.steps) {
    const m = MIGRATIONS.find((x) => x.id === step.id)!;
    await m.apply(ctx);
    applied.push(m.id);
  }
  return { plan, applied };
}

export { MIGRATIONS as migrations };
export type { Migration, MigrationContext } from "./types.ts";
