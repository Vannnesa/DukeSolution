/**
 * Fill in template files that newer releases added.
 *
 * Each release can add files to an assignment's starting state - a recovered
 * driver in C, a note explaining a platform difference. A workspace created
 * before that release is missing them, and the tool's note about being unable
 * to build a provided object is the only symptom.
 *
 * Only files that are absent get copied. Anything already there is left exactly
 * as it is, because in an assignment folder "already there" usually means the
 * student wrote it.
 */

import { cp, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { templateFor } from "../paths.ts";
import { listAssignmentIds } from "../config.ts";
import type { Migration, MigrationContext } from "./types.ts";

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

/** Assignment folders in the workspace that are missing template files. */
export async function missingTemplateFiles(
  root: string,
  workspace: string,
): Promise<{ id: string; files: string[] }[]> {
  const ids = new Set(await listAssignmentIds(root));
  const out: { id: string; files: string[] }[] = [];
  for (const entry of await readdir(workspace, { withFileTypes: true })) {
    if (!entry.isDirectory() || !ids.has(entry.name)) continue;
    const target = path.join(workspace, entry.name);
    const template = templateFor(root, entry.name);
    if (!existsSync(template)) continue;
    const missing: string[] = [];
    for (const rel of await listRelative(template)) {
      if (!existsSync(path.join(target, rel))) missing.push(rel);
    }
    if (missing.length > 0) out.push({ id: entry.name, files: missing });
  }
  return out;
}

export const templateFilesMigration: Migration = {
  id: "template-files",
  title: "template files",
  async needs(ctx: MigrationContext): Promise<boolean> {
    return (await missingTemplateFiles(ctx.root, ctx.workspace)).length > 0;
  },
  async describe(ctx: MigrationContext): Promise<string[]> {
    const groups = await missingTemplateFiles(ctx.root, ctx.workspace);
    return groups.flatMap((g) => [
      `${g.id}: ${g.files.length} file(s) to add`,
      ...g.files.map((f) => `    + ${f}`),
    ]);
  },
  async apply(ctx: MigrationContext): Promise<void> {
    for (const group of await missingTemplateFiles(ctx.root, ctx.workspace)) {
      const target = path.join(ctx.workspace, group.id);
      for (const rel of group.files) {
        const to = path.join(target, rel);
        await mkdir(path.dirname(to), { recursive: true });
        await cp(path.join(templateFor(ctx.root, group.id), rel), to);
      }
    }
  },
};
