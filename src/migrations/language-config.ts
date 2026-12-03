/**
 * Make sure the workspace has a language preference.
 *
 * Workspaces created before the language feature have none, and so does a
 * workspace somebody deleted `.grade/config.toml` from. The choice comes from
 * the state file (what `init` recorded), then the locale, then English.
 */

import { existsSync } from "node:fs";
import { configPath, readConfig, writeConfig } from "../settings.ts";
import type { Migration, MigrationContext } from "./types.ts";

export const languageConfigMigration: Migration = {
  id: "language-config",
  title: "language config",
  async needs(ctx: MigrationContext): Promise<boolean> {
    return readConfig(ctx.workspace)?.language === undefined;
  },
  async describe(ctx: MigrationContext): Promise<string[]> {
    const action = existsSync(configPath(ctx.workspace)) ? "repair" : "write";
    return [`${action} .grade/config.toml with language = "${ctx.lang}"`];
  },
  async apply(ctx: MigrationContext): Promise<void> {
    writeConfig(ctx.workspace, { language: ctx.lang });
    if (ctx.state) ctx.state.lang = ctx.lang;
  },
};
