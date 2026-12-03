/**
 * Per-workspace settings, stored as TOML in `.grade/config.toml`.
 *
 * Why a file instead of a flag: a workspace outlives the CLI invocation that
 * created it. Someone who made a workspace before the language feature existed
 * has a `package.json` and a `grade` launcher with no `-l` in them, so after
 * upgrading every `bun grade` in that folder would fail. Keeping the choice in
 * the workspace fixes that in one place and lets it be edited by hand.
 *
 * Precedence, most specific first:
 *   1. `-l` on the command line          (a one-off override)
 *   2. `.grade/config.toml` `language`   (this workspace)
 *   3. `.grade/state.json` `lang`        (written by earlier versions)
 *   4. the system locale                 (LANG / LC_ALL starting with zh)
 *   5. English
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { STATE_DIR } from "./paths.ts";
import type { Lang } from "./i18n.ts";

export const CONFIG_FILE = "config.toml";

export function configPath(workspace: string): string {
  return path.join(workspace, STATE_DIR, CONFIG_FILE);
}

export interface WorkspaceSettings {
  language?: Lang;
}

/** What the file looks like when generated. */
export function renderConfig(settings: WorkspaceSettings): string {
  return `# Workspace settings for \`grade\`.
#
# Edit \`language\` to switch between "zh" (Chinese) and "en" (English).
# \`grade -l zh\` on the command line overrides this for a single run.

language = "${settings.language ?? "en"}"
`;
}

export function readConfig(workspace: string): WorkspaceSettings | null {
  const file = configPath(workspace);
  if (!existsSync(file)) return null;
  try {
    const parsed = Bun.TOML.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    const raw = parsed["language"];
    const language = raw === "zh" || raw === "en" ? raw : undefined;
    return { language };
  } catch {
    // A malformed file must not stop grading; fall through to the defaults.
    return {};
  }
}

export function writeConfig(workspace: string, settings: WorkspaceSettings): void {
  mkdirSync(path.join(workspace, STATE_DIR), { recursive: true });
  writeFileSync(configPath(workspace), renderConfig(settings));
}

/** Guess a language from the environment. */
export function localeLanguage(env: NodeJS.ProcessEnv = process.env): Lang {
  const raw = env.LC_ALL ?? env.LC_MESSAGES ?? env.LANG ?? "";
  return raw.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export interface ResolvedLanguage {
  lang: Lang;
  /** Where it came from, for the one-line note printed once. */
  source: "flag" | "config" | "state" | "locale" | "default";
  /** True when a config file was written during resolution (migration). */
  migrated: boolean;
}

/**
 * Decide the output language for this run.
 *
 * `flag` is whatever `-l` supplied, if anything. When there is a workspace but
 * no config file yet — the case for every workspace made before this feature —
 * one is written so the choice sticks, and the caller can tell the user once.
 */
export function resolveLanguage(opts: {
  flag?: Lang;
  workspace: string | null;
  stateLang?: Lang;
  env?: NodeJS.ProcessEnv;
  /** Set false for --dry-run so a preview writes nothing at all. */
  persist?: boolean;
}): ResolvedLanguage {
  const persist = opts.persist ?? true;
  const fromLocale = localeLanguage(opts.env ?? process.env);

  if (opts.flag) {
    // Persist a flag-supplied language only if this workspace has no opinion
    // yet, so `-l` starts a workspace off rather than silently rewriting it.
    let migrated = false;
    if (persist && opts.workspace && existsSync(opts.workspace)) {
      const existing = readConfig(opts.workspace);
      if (existing?.language === undefined) {
        writeConfig(opts.workspace, { language: opts.flag });
        migrated = true;
      }
    }
    return { lang: opts.flag, source: "flag", migrated };
  }

  if (opts.workspace && existsSync(opts.workspace)) {
    const file = readConfig(opts.workspace);
    if (file?.language) {
      return { lang: file.language, source: "config", migrated: false };
    }
    // No config file: migrate. Prefer what init recorded, then the locale.
    const lang = opts.stateLang ?? fromLocale;
    if (persist) writeConfig(opts.workspace, { language: lang });
    return { lang, source: opts.stateLang ? "state" : "locale", migrated: persist };
  }

  if (opts.stateLang) return { lang: opts.stateLang, source: "state", migrated: false };

  return { lang: fromLocale, source: fromLocale === "zh" ? "locale" : "default", migrated: false };
}
