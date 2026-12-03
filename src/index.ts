#!/usr/bin/env bun
/**
 * `grade` -- local grading for the Duke "Programming Practice" assignments.
 *
 * The package (this checkout) is a read-only index: configs, templates, the
 * reconstructed drivers and the reference solutions. Your work happens in a
 * *workspace* somewhere else entirely.
 *
 *   grade init ~/duke-homework     create a workspace, hand out 00_hello
 *   cd ~/duke-homework/00_hello
 *   grade                          grade it; on a pass, unlock 01_apple
 *
 * Everything is local: no daemon, no git push, no network.
 */

import path from "node:path";
import { existsSync } from "node:fs";
import { ConfigError, readConfig, compareAssignmentIds, listAssignmentIds } from "./config.ts";
import {
  ENV_PACKAGE,
  ENV_WORKSPACE,
  configFile,
  configsDir,
  dataDir,
  findWorkspace,
  packageRoot,
  referenceFor,
  stateFile,
} from "./paths.ts";
import { buildResult, summarize, writeGradeTxt } from "./output.ts";
import {
  diagnose,
  installCommand,
  pathLineFor,
  shellRcFile,
  uninstallCommand,
} from "./install.ts";
import { UpgradeError, upgradeContext } from "./upgrade.ts";
import { applyMigrations, planMigrations } from "./migrations/index.ts";
import {
  RebuildError,
  allIds,
  applyRebuild,
  askYesNo,
  describePlan,
  lossyFiles,
  planRebuild,
  resolveId,
} from "./rebuild.ts";
import { strategyFor } from "./strategies/index.ts";
import { writeAnswerDir } from "./answer.ts";
import {
  WorkspaceError,
  advance,
  buildProvidedObjects,
  initWorkspace,
  progress,
  readState,
  resolveAssignment,
  scaffoldAssignment,
} from "./workspace.ts";
import type { AssignmentConfig, CaseResult } from "./types.ts";
import { LANGS, isLang, messagesFor, type Lang, type Messages } from "./i18n.ts";
import { configPath as workspaceConfigPath, resolveLanguage } from "./settings.ts";

/**
 * The catalog for the language chosen by `-l`. Set once, right after argument
 * parsing, before anything writes to the terminal. A module-level binding keeps
 * every output site from having to thread a parameter through.
 */
let M: Messages = messagesFor("en");
/** Set when a workspace config had to be written; printed once by doGrade. */
let pendingLangNote: string | null = null;
/** Language resolved for this run, so `upgrade` can own the config file. */
let resolvedLangCode: Lang = "en";

type Command =
  | "grade"
  | "init"
  | "status"
  | "list"
  | "check"
  | "install"
  | "uninstall"
  | "doctor"
  | "rebuild"
  | "upgrade"
  | "new"
  | "help"
  | "version";

interface Args {
  command: Command;
  target?: string;
  workspace?: string;
  id?: string;
  dir?: string;
  repair: boolean;
  yes: boolean;
  dryRun: boolean;
  /** Positional argument for \`rebuild <id>\`. */
  target2?: string;
  /** Output language, from -l/--lang. */
  lang?: Lang;
  explain: boolean;
  quiet: boolean;
  noAnswer: boolean;
  noScaffold: boolean;
}

const HELP = `grade -- local grading for the Duke Programming Practice assignments

The package is a read-only index. Your work happens in a workspace elsewhere.

usage:
  grade                   grade the assignment you are in (or the current one)
  grade init [dir]        create a workspace and hand out the first assignment
  grade                   grade the assignment you are in (or the current one)
  grade status            show which assignments are done / current / locked
  grade list              list every assignment and its strategy
  grade new <id>          copy assignment <id> into the workspace, untouched
  grade rebuild <id>      put an assignment back to its starting state
  grade check             validate every config in the package
  grade install           put \`grade\` on your PATH so it runs from anywhere
  grade uninstall         remove the installed launcher
  grade doctor            report anything that would stop grading working

options:
  --dir <dir>         with \`install\`: where to put the launcher
  --workspace <dir>   the workspace (default: nearest one above the cwd)
  --id <id>           which assignment (default: the cwd's name, else state)
  --dir <dir>         grade this directory instead of the resolved assignment
  -y, --yes           skip the confirmation prompt (for rebuild)
  --repair            with \`init\`: rewrite package.json and the ./grade shim
  --explain           print the assignment's config before grading
  --quiet, -q         write grade.txt only; print nothing on success
  --no-answer         skip the answer/ comparison folder
  --no-scaffold       do not unlock the next assignment
  --version, -v       print the version
  --help, -h          print this message

environment:
  ${ENV_PACKAGE}    package location, if it is not where it was cloned
  ${ENV_WORKSPACE}  workspace location, instead of discovering it

exit status:
  0  PASSED / A          2  usage or configuration error
  1  FAILED              3  NOT GRADED (cannot be checked on this platform)
`;

function parseArgs(argv: string[]): Args {
  const a: Args = {
    command: "grade",
    repair: false,
    yes: false,
    dryRun: false,
    explain: false,
    quiet: false,
    noAnswer: false,
    noScaffold: false,
  };
  const words: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    switch (arg) {
      case "--workspace": a.workspace = argv[++i]; break;
      case "--id": a.id = argv[++i]; break;
      case "--dir": a.dir = argv[++i]; break;
      case "--repair": a.repair = true; break;
      case "--yes": case "-y": a.yes = true; break;
      case "--upgrade": a.command = "upgrade"; break;
      case "--dry-run": a.dryRun = true; break;
      case "--lang": case "-l": {
        const v = argv[++i];
        if (v === undefined) fail("the -l/--lang option needs a value", 2, "en");
        a.lang = isLang(v) ? v : (fail(`-l expects en or zh, got "${v}"`, 2, "en"));
        break;
      }
      case "--explain": a.explain = true; break;
      case "--quiet": case "-q": a.quiet = true; break;
      case "--no-answer": a.noAnswer = true; break;
      case "--no-scaffold": a.noScaffold = true; break;
      case "--version": case "-v": a.command = "version"; break;
      case "--help": case "-h": a.command = "help"; break;
      default:
        if (arg.startsWith("-")) fail(`unknown option: ${arg}`);
        words.push(arg);
    }
  }

  const first = words[0];
  if (first && ["init", "status", "list", "check", "install", "uninstall", "doctor", "upgrade"].includes(first)) {
    a.command = first as Command;
    a.target = words[1];
  } else if (first === "rebuild") {
    a.command = "rebuild";
    a.target2 = words[1];
  } else if (first === "new") {
    a.command = "new";
    a.id = words[1] ?? a.id;
  } else if (first) {
    fail(`unknown command: ${first}\n\n${HELP}`);
  }
  return a;
}

/**
 * Report a usage error and exit.
 *
 * `lang` is passed explicitly because failures can happen before `-l` has been
 * read, and the message should still come out in whichever language the user
 * asked for if we managed to parse it.
 */
function fail(message: string, code = 2, lang?: Lang): never {
  const prefix = lang === "zh" ? "grade：" : "grade: ";
  process.stderr.write(`${prefix}${message}\n`);
  process.exit(code);
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));

  // The language comes from the workspace config, with `-l` as a one-off
  // override. `init` still insists on `-l` because it is creating that config;
  // every other command works in a workspace that already has one, including
  // workspaces made before this feature existed.
  const wsForLang = peekWorkspace(args);
  const resolvedLang = resolveLanguage({
    flag: args.lang,
    workspace: wsForLang,
    stateLang: wsForLang ? (await readState(wsForLang))?.lang : undefined,
    persist: !args.dryRun && args.command !== "upgrade",
  });
  M = messagesFor(resolvedLang.lang);
  resolvedLangCode = resolvedLang.lang;

  // `-l` is only needed when nothing else can supply a language: a brand-new
  // directory with no workspace config. An existing workspace already has one,
  // and `grade new` into it must not demand the flag again.
  const languageKnown =
    resolvedLang.source === "config" ||
    resolvedLang.source === "state" ||
    resolvedLang.migrated;
  if (args.command === "init" && !args.lang && !languageKnown) {
    fail(M.missingLang, 2, resolvedLang.lang);
  }

  // Tell a migrating user once, so a suddenly-Chinese response is explained.
  pendingLangNote =
    resolvedLang.migrated && resolvedLang.source !== "flag"
      ? resolvedLang.lang === "zh"
        ? `（已为这个工作区记录语言偏好：中文。配置文件：${workspaceConfigPath(wsForLang!)}\n  想改成 English 就把 language 改成 \"en\"）`
        : `(Recorded this workspace's language as English in ${workspaceConfigPath(wsForLang!)}.\n  Set language = \"zh\" there for Chinese.)`
      : null;

  const root = packageRoot();

  if (args.command !== "help" && !existsSync(dataDir(root))) {
    fail(M.packageNotFound(dataDir(root)), 2, args.lang);
  }

  switch (args.command) {
    case "help":
      process.stdout.write(M.help);
      return 0;
    case "version": {
      const pkg = (await Bun.file(path.join(root, "package.json")).json()) as { version?: string };
      process.stdout.write(M.version(pkg.version ?? "0.0.0", root));
      return 0;
    }
    case "check":
      return await checkConfigs(root);
    case "list":
      return await listAssignments(root);
    case "init":
      return await doInit(root, args);
    case "status":
      return await doStatus(root, args);
    case "install":
      return await doInstall(args);
    case "uninstall":
      return await doUninstall(args);
    case "doctor":
      return await doDoctor();
    case "rebuild":
      return await doRebuild(root, args);
    case "upgrade":
      return await doUpgrade(root, args);
    case "new":
      return await doNew(root, args);
    case "grade":
      return await doGrade(root, args);
  }
}

/**
 * Where `grade init` puts a workspace when no directory is given.
 *
 * Using the current directory is predictable, but when that is `$HOME` the
 * result would be 42 assignment folders scattered through the home directory.
 * In that one case a named subdirectory is used, and the choice is reported.
 */
function defaultWorkspaceDir(): { dir: string; because: string | null } {
  const cwd = process.cwd();
  const home = process.env.HOME ?? "";
  if (home && path.resolve(cwd) === path.resolve(home)) {
    return {
      dir: path.join(home, "duke-homework"),
      because: "You are in your home directory, so the workspace goes in ~/duke-homework instead.",
    };
  }
  return { dir: cwd, because: null };
}

async function doInit(root: string, args: Args): Promise<number> {
  const ids = (await listAssignmentIds(root)).sort(compareAssignmentIds);
  const explicit = args.target ?? args.workspace;
  const fallback = explicit ? null : defaultWorkspaceDir();
  const dir = path.resolve(explicit ?? fallback!.dir);
  if (fallback?.because && !args.quiet) process.stdout.write(`${M.initHomeHint}\n`);
  const startAt = args.id ?? ids[0]!;

  try {
    const outcome = await initWorkspace({ dir, startAt, repair: args.repair, lang: args.lang });
    process.stdout.write(`${M.initReady(outcome.workspace)}\n\n`);
    process.stdout.write(`${M.initFirstAssignment(outcome.assignment)}\n`);
    for (const f of outcome.files) process.stdout.write(`  ${f}\n`);
    process.stdout.write(`\n${M.initNext(path.join(outcome.workspace, outcome.assignment))}\n`);
    return 0;
  } catch (err) {
    if (err instanceof WorkspaceError) fail(err.message);
    throw err;
  }
}

async function doStatus(root: string, args: Args): Promise<number> {
  const workspace = resolveWorkspace(args);
  if (!workspace) {
    fail(`no workspace found above ${process.cwd()}.\nCreate one with:  grade init <dir>`);
  }
  const state = await readState(workspace);
  const rows = await progress(root, state);

  process.stdout.write(`${M.statusWorkspace(workspace)}\n`);
  process.stdout.write(`${M.statusState(existsSync(stateFile(workspace)) ? stateFile(workspace) : "-")}\n\n`);

  const mark = { done: "[x]", current: "[>]", locked: "[ ]" } as const;
  for (const r of rows) process.stdout.write(`  ${mark[r.status]} ${r.id}\n`);

  const done = rows.filter((r) => r.status === "done").length;
  process.stdout.write(`\n${M.statusSummary(done, rows.length, state?.current ?? null)}\n`);
  return 0;
}

async function listAssignments(root: string): Promise<number> {
  const ids = await listAssignmentIds(root);
  process.stdout.write(`${M.listHeader(ids.length, path.relative(process.cwd(), configsDir(root)))}\n`);
  for (const id of ids) {
    const cfg = await readConfig(root, id);
    const n = cfg.tests?.length ?? 0;
    const detail =
      cfg.type === "unsupported"
        ? M.listCannotGrade
        : n > 0
          ? `${n} case(s)`
          : (cfg.file ?? cfg.source ?? "");
    process.stdout.write(`  ${id.padEnd(26)} ${cfg.type.padEnd(16)} ${detail}\n`);
  }
  return 0;
}

async function checkConfigs(root: string): Promise<number> {
  const ids = await listAssignmentIds(root);
  if (ids.length === 0) {
    process.stderr.write(`${configsDir(root)}\n`);
    return 2;
  }
  let problems = 0;
  for (const id of ids) {
    try {
      await readConfig(root, id);
    } catch (err) {
      problems++;
      process.stdout.write(`${M.checkInvalid(id, (err as Error).message.split("\n")[0]!)}\n`);
    }
  }
  process.stdout.write(
    problems === 0 ? `${M.checkAllValid(ids.length)}\n` : `\n${M.checkProblems(problems, ids.length)}\n`,
  );
  return problems === 0 ? 0 : 2;
}

async function doInstall(args: Args): Promise<number> {
  const { location, shim, installed, reason } = await installCommand(args.dir);
  if (!installed) {
    fail(reason ?? "", 2, args.lang);

  }
  process.stdout.write(`${M.installDone(shim)}\n`);
  if (location.onPath) {
    process.stdout.write(`${M.installRunAnywhere}\n`);
  } else {
    process.stdout.write(
      `${M.installAddPath(location.dir, shellRcFile(), pathLineFor(location.dir))}\n`,
    );
  }
  return 0;
}

async function doUninstall(args: Args): Promise<number> {
  const { shim, removed } = await uninstallCommand(args.dir);
  process.stdout.write(`${removed ? M.uninstallDone(shim) : M.uninstallNothing(shim)}\n`);
  return 0;
}

/**
 * `grade rebuild <id>`.
 *
 * Overwrites an assignment with its starting template. Destructive by nature,
 * so the plan is printed first and the student has to agree to it.
 */
async function doRebuild(root: string, args: Args): Promise<number> {
  if (!args.target2) {
    fail(M.rebuildNeedsId, 2, args.lang);
  }

  let id: string;
  try {
    id = resolveId(args.target2, await allIds(root));
  } catch (err) {
    if (err instanceof RebuildError) fail(err.message);
    throw err;
  }

  // The workspace is wherever the student is: inside an assignment, that is its
  // parent; at the root, it is the root itself.
  const cwd = process.cwd();
  const resolvedW = resolveWorkspace(args);
  const workspace = resolvedW ?? (path.basename(cwd) === id ? path.dirname(cwd) : cwd);

  let plan;
  try {
    plan = await planRebuild(root, id, cwd, workspace);
  } catch (err) {
    if (err instanceof RebuildError) fail(err.message);
    throw err;
  }

  for (const line of describePlan(plan, M)) process.stdout.write(line + "\n");

  const lossy = lossyFiles(plan);
  const destructive = lossy.length > 0 || plan.removed.length > 0;

  if (destructive && !args.yes) {
    // Always ask. When stdin is empty or closed the read returns EOF, which
    // `askYesNo` treats as "no", so the safe outcome needs no special case.
    process.stdout.write("\n");
    const ok = await askYesNo(M.rebuildAsk);
    if (!ok) return 1;
  }

  const outcome = await applyRebuild(root, plan);
  const shown = plan.inPlace ? `${plan.id}/` : path.basename(outcome.plan.target) + "/";
  const action = plan.exists ? (args.lang === "zh" ? "刷新" : "Refreshed") : (args.lang === "zh" ? "新建" : "Created");
  process.stdout.write(`\n${M.rebuildDone(action, shown, outcome.written)}\n`);
  if (outcome.removed.length > 0) {
    process.stdout.write(`${M.rebuildRemoved(outcome.removed.join(", "))}\n`);
  }
  process.stdout.write(`\n${M.rebuildCd(outcome.plan.target)}\n`);
  return 0;
}

/**
 * `grade new <id>` — copy one assignment into the existing workspace.
 *
 * Distinct from `init`, which creates the workspace itself. This only adds the
 * one folder, and refuses if it is already there.
 */
async function doNew(root: string, args: Args): Promise<number> {
  if (!args.id) fail(M.newNeedsId, 2, args.lang);
  const workspace = resolveWorkspace(args);
  if (!workspace) fail(M.upgradeNoWorkspace, 2, args.lang);

  let id: string;
  try {
    id = resolveId(args.id, await allIds(root));
  } catch (err) {
    if (err instanceof RebuildError) fail(err.message, 2, args.lang);
    throw err;
  }

  const target = path.join(workspace, id);
  if (existsSync(target)) fail(M.newExists(id), 2, args.lang);

  const files = await scaffoldAssignment(root, workspace, id);
  process.stdout.write(`${M.newDone(id, target)}\n`);
  for (const f of files) process.stdout.write(`  ${f}\n`);
  return 0;
}

/**
 * `grade upgrade` / `grade --upgrade`.
 *
 * The command itself does no work: it resolves the workspace, asks the
 * migration registry what applies, prints that, and hands over. Every actual
 * change is a migration object in `src/migrations/`.
 */
async function doUpgrade(root: string, args: Args): Promise<number> {
  const workspace = resolveWorkspace(args);
  if (!workspace) fail(M.upgradeNoWorkspace, 2, args.lang);

  let planned;
  try {
    planned = await planMigrations(await upgradeContext(root, workspace, { lang: resolvedLangCode, dryRun: args.dryRun }));
  } catch (err) {
    if (err instanceof UpgradeError) fail(err.message, 2, args.lang);
    throw err;
  }

  process.stdout.write(`${M.upgradeHeader(planned.workspace)}\n`);
  if (planned.upToDate) {
    process.stdout.write(`${M.upgradeNothing}\n`);
    return 0;
  }

  for (const step of planned.steps) {
    process.stdout.write(`${M.upgradeStep(step.title)}\n`);
    for (const line of step.details) process.stdout.write(`    ${line}\n`);
  }

  if (args.dryRun) {
    process.stdout.write(`\n${M.upgradeDryRun}\n`);
    return 0;
  }

  const outcome = await applyMigrations(
    await upgradeContext(root, planned.workspace, { lang: resolvedLangCode }),
  );
  process.stdout.write(`\n${M.upgradeDone(outcome.applied.length)}\n`);
  process.stdout.write(`${M.upgradeLangHint(path.join(planned.workspace, ".grade", "config.toml"), resolvedLangCode)}\n`);
  return 0;
}

async function doDoctor(): Promise<number> {
  const rows = await diagnose(M);
  for (const r of rows) {
    process.stdout.write(`  ${r.ok ? "ok  " : "FAIL"}  ${r.label.padEnd(16)} ${r.detail}\n`);
  }
  const bad = rows.filter((r) => !r.ok);
  process.stdout.write(
    bad.length === 0 ? `\n${M.doctorAllGood}\n` : `\n${M.doctorNeedsAttention(bad.length)}\n`,
  );
  return bad.length === 0 ? 0 : 1;
}

/** Best guess at the workspace before the assignment is resolved. */
function peekWorkspace(args: Args): string | null {
  if (args.workspace) return path.resolve(args.workspace);
  const fromEnv = process.env[ENV_WORKSPACE];
  if (fromEnv) return path.resolve(fromEnv);
  let dir = path.resolve(process.cwd());
  for (;;) {
    if (existsSync(path.join(dir, ".grade"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function resolveWorkspace(args: Args): string | null {
  if (args.workspace) return path.resolve(args.workspace);
  const fromEnv = process.env[ENV_WORKSPACE];
  if (fromEnv) return path.resolve(fromEnv);
  return findWorkspace(process.cwd(), []);
}

async function doGrade(root: string, args: Args): Promise<number> {
  const found = resolveWorkspace(args);
  const fallback = path.resolve(args.dir ?? process.cwd());

  let resolved;
  try {
    resolved = await resolveAssignment({
      workspace: found ?? fallback,
      cwd: process.cwd(),
      id: args.id,
      dir: args.dir,
    });
  } catch (err) {
    if (err instanceof ConfigError) fail(err.message);
    throw err;
  }

  // Grading a bare directory (no workspace around it) still has to put the next
  // assignment *beside* this one, the way the original tool did — not nested
  // inside it.
  if (!found) resolved.workspace = path.dirname(resolved.assignmentDir);

  const { assignmentDir, id } = resolved;

  if (!existsSync(assignmentDir)) {
    fail(`${id}/ does not exist in the workspace.\nCreate it with:  grade new ${id}`);
  }

  let config: AssignmentConfig;
  try {
    config = await readConfig(root, id);
  } catch (err) {
    if (err instanceof ConfigError) fail(err.message);
    throw err;
  }

  if (pendingLangNote && !args.quiet) process.stdout.write(`${pendingLangNote}\n\n`);

  if (args.explain) {
    process.stdout.write(`# ${path.relative(root, configFile(root, id))}\n`);
    process.stdout.write(JSON.stringify(config, null, 2) + "\n\n");
  }

  const startedAt = new Date();
  const lines: string[] = [];

  // Safety net for a workspace created before this existed, or one where the
  // student deleted the object: rebuild it for this platform before grading.
  await buildProvidedObjects(assignmentDir, id, (line) => {
    lines.push(line);
    if (!args.quiet) process.stdout.write(line + "\n");
  });

  const report = (line: string) => {
    lines.push(line);
    if (!args.quiet) process.stdout.write(line + "\n");
  };

  let cases: CaseResult[];
  try {
    cases = await strategyFor(config.type).run({ root, assignmentDir, config, report });
  } catch (err) {
    const message = (err as Error).message;
    report(`Internal grading error: ${message}`);
    cases = [
      { label: "internal", passed: false, reason: message, lines: [`Internal grading error: ${message}`] },
    ];
  }

  const result = buildResult(id, cases, lines, startedAt);
  if (result.passed) {
    result.verdict = config.successVerdict ?? "PASSED";
  } else if (config.type === "unsupported") {
    result.verdict = "NOT GRADED";
  }

  await writeGradeTxt(assignmentDir, result);
  if (!args.quiet) process.stdout.write(`\n${summarize(result, M)}\n`);

  if (config.type === "unsupported") {
    if (!args.quiet) process.stdout.write(`${M.gradeNotGraded}\n`);
    return 3;
  }

  if (!result.passed) {
    if (!args.quiet) process.stdout.write(`${M.gradeWrote("grade.txt")}\n${M.gradeFixAndRetry}\n`);
    return 1;
  }

  if (!args.noAnswer) {
    try {
      const outcome = await writeAnswerDir(assignmentDir, referenceFor(root, id));
      if (!args.quiet) {
        process.stdout.write(`${M.gradeAnswerWritten}\n`);
        const hint = outcome.referenceAvailable ? M.gradeDiffHint : M.gradeNoReference;
        process.stdout.write(`${hint}\n`);
      }
    } catch (err) {
      process.stdout.write(`${M.gradeAnswerFailed((err as Error).message)}\n`);
    }
  }

  const next = args.noScaffold ? null : (config.next ?? null);
  try {
    const { unlocked, skipped } = await advance(root, resolved.workspace, id, resolved.state, next);
    if (!args.quiet) {
      if (unlocked) {
        const cdPath = path.join(resolved.workspace, unlocked);
        process.stdout.write(`\n${M.gradeNextReady(unlocked, cdPath)}\n`);
      } else if (next && skipped) {
        process.stdout.write(`\n${M.gradeNextExists(next)}\n`);
      } else if (!next && !args.noScaffold) {
        process.stdout.write(`\n${M.gradeLastAssignment}\n`);
      }
    }
  } catch (err) {
    process.stdout.write(`${M.gradeScaffoldFailed((err as Error).message)}\n`);
  }

  return 0;
}

process.exit(await main());
