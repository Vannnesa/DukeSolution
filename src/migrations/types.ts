/**
 * What a migration is.
 *
 * A migration is a self-contained, idempotent reconciliation: it answers "is
 * this workspace out of date in some way I know how to fix?" and, if so, fixes
 * it. Nothing here knows about the others, and the runner has no idea what any
 * particular migration does — adding a new one is one new file and one line in
 * the registry.
 *
 * `needs()` is evaluated on every run rather than guarded by a version stamp,
 * so a workspace that drifted (hand-edited launchers, a file deleted, a config
 * removed) is repaired instead of being assumed fine. Migrations that cannot be
 * re-derived keep `always: false` and record completion in the state file.
 */

import type { Lang } from "../i18n.ts";
import type { WorkspaceState } from "../workspace.ts";

export interface MigrationContext {
  /** The package (read-only index). */
  root: string;
  /** The workspace being upgraded. */
  workspace: string;
  state: WorkspaceState | null;
  /** Language resolved for this run. */
  lang: Lang;
  /** When true, nothing may be written. */
  dryRun: boolean;
}

export interface Migration {
  /** Stable id, used in the report and in `completedMigrations`. */
  id: string;
  /** Short title shown in the upgrade report. */
  title: string;
  /** What this migration fixes, in one line per item, for the report. */
  needs(ctx: MigrationContext): Promise<boolean>;
  describe(ctx: MigrationContext): Promise<string[]>;
  /** Must be safe to run twice. */
  apply(ctx: MigrationContext): Promise<void>;
}
