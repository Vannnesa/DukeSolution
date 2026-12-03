/**
 * Keep `package.json` and `./grade` pointing at this package.
 *
 * These drift two ways: the package can be moved or re-cloned, and the format
 * itself has changed once already (the `-l` flag was added, then moved into the
 * workspace config). Comparing against freshly rendered files catches both.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { launcherFiles } from "../layout.ts";
import type { Migration, MigrationContext } from "./types.ts";

function differs(file: string, want: string): boolean {
  if (!existsSync(file)) return true;
  try {
    return readFileSync(file, "utf8") !== want;
  } catch {
    return true;
  }
}

export const launchersMigration: Migration = {
  id: "launchers",
  title: "launchers",
  async needs(ctx: MigrationContext): Promise<boolean> {
    return launcherFiles(ctx.root).some((f) => differs(path.join(ctx.workspace, f.rel), f.content));
  },
  async describe(ctx: MigrationContext): Promise<string[]> {
    return launcherFiles(ctx.root)
      .filter((f) => differs(path.join(ctx.workspace, f.rel), f.content))
      .map((f) => `rewrite ${f.rel}`);
  },
  async apply(ctx: MigrationContext): Promise<void> {
    for (const f of launcherFiles(ctx.root)) {
      const target = path.join(ctx.workspace, f.rel);
      if (!differs(target, f.content)) continue;
      await Bun.write(target, f.content);
      if (f.executable) await Bun.$`chmod +x ${target}`.quiet().nothrow();
    }
    // The state records where the package was; keep it truthful.
    if (ctx.state) ctx.state.packageRoot = ctx.root;
  },
};
