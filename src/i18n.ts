/**
 * Terminal messages, in English and Chinese.
 *
 * What is translated and what is not matters here. `grade.txt` reproduces the
 * original 2024 transcripts line for line — that is what `tools/verify.py`
 * checks — so the grading report itself is always English, whatever `-l` says.
 * Only the guidance printed around it, the prompts, the errors and the help
 * text follow the flag.
 */

export type Lang = "en" | "zh";

export const LANGS: readonly Lang[] = ["en", "zh"] as const;

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

/** Long-form text (help) is stored whole rather than assembled from fragments. */
const HELP_EN = `grade -- local grading for the Duke Programming Practice assignments

The package is a read-only index. Your work happens in a workspace elsewhere.

usage:
  grade -l <en|zh>                 grade the assignment you are in
  grade init [dir] -l <en|zh>      create a workspace, hand out the first assignment
  grade status -l <en|zh>          show which assignments are done / current / locked
  grade list -l <en|zh>            list every assignment and its strategy
  grade rebuild <id> -l <en|zh>    reset an assignment to its starting state
  grade new <id> -l <en|zh>        copy assignment <id> into the workspace
  grade check -l <en|zh>           validate every config in the package
  grade install -l <en|zh>         put grade on your PATH
  grade uninstall -l <en|zh>       remove the launcher
  grade doctor -l <en|zh>          report anything that would stop grading working

options:
  -l, --lang <en|zh>  language for the messages below (required)
  --workspace <dir>   the workspace (default: nearest one above the cwd)
  --id <id>           which assignment (default: the cwd's name, else state)
  --dir <dir>         grade this directory instead of the resolved assignment
  -y, --yes           skip the confirmation prompt (for rebuild)
  --repair            with init: rewrite package.json and the ./grade shim
  --explain           print the assignment's config before grading
  --quiet, -q         write grade.txt only; print nothing on success
  --no-answer         skip the answer/ comparison folder
  --no-scaffold       do not unlock the next assignment
  --version, -v       print the version
  --help, -h          print this message

The grading report written to grade.txt is always English: it reproduces the
original course transcripts verbatim.

environment:
  GRADE_PACKAGE    package location, if it is not where it was cloned
  GRADE_WORKSPACE  workspace location, instead of discovering it

exit status:
  0  PASSED / A          2  usage or configuration error
  1  FAILED              3  NOT GRADED (cannot be checked on this platform)
`;

const HELP_ZH = `grade —— 杜克大学 Programming Practice 作业的本地评分工具

包是只读的资料库，你的作业放在另一个工作区里。

用法：
  grade -l <en|zh>                 给当前作业评分
  grade init [目录] -l <en|zh>     建工作区并发第一个作业
  grade status -l <en|zh>          哪些做完了、当前在哪、哪些还没解锁
  grade list -l <en|zh>            列出全部作业和各自的评分方式
  grade rebuild <作业号> -l <en|zh> 把某个作业重置回初始状态
  grade new <作业号> -l <en|zh>    把某个作业复制进工作区
  grade check -l <en|zh>           校验所有配置
  grade install -l <en|zh>         把 grade 装进 PATH
  grade uninstall -l <en|zh>       卸载启动脚本
  grade doctor -l <en|zh>          检查运行需要的东西齐不齐

选项：
  -l, --lang <en|zh>  下面这些提示信息的语言（必填）
  --workspace <目录>  工作区位置（默认：从当前目录往上找）
  --id <作业号>       指定作业（默认：当前目录名，其次读状态文件）
  --dir <目录>        直接评这个目录，而不是解析出来的作业
  -y, --yes           跳过确认提示（用于 rebuild）
  --repair            配合 init：重写 package.json 和 ./grade
  --explain           评分前打印该作业的配置
  --quiet, -q         只写 grade.txt，通过时不打印
  --no-answer         不生成 answer/ 对比文件夹
  --no-scaffold       不解锁下一个作业
  --version, -v       打印版本
  --help, -h          打印这条帮助

写入 grade.txt 的评分报告始终是英文，因为它要逐字复现原版课程的输出。

环境变量：
  GRADE_PACKAGE    包的位置，如果它不在当初克隆的路径上
  GRADE_WORKSPACE  工作区位置，不需要自动探测时使用

退出码：
  0  通过（PASSED / A）        2  用法或配置错误
  1  未通过（FAILED）          3  本机无法评分（NOT GRADED）
`;

export interface Messages {
  help: string;

  // generic
  unknownOption(opt: string): string;
  unknownCommand(cmd: string): string;
  missingLang: string;
  badLang(value: string): string;
  packageNotFound(dir: string): string;
  noWorkspace(cwd: string): string;
  configError(message: string): string;

  // version
  version(ver: string, pkg: string): string;

  // one-line terminal summary (never written to grade.txt)
  summaryOk(verdict: string): string;
  summaryFail(verdict: string, failed: number, total: number, reasons: string): string;

  // init
  initHomeHint: string;
  initReady(workspace: string): string;
  initFirstAssignment(id: string): string;
  initNext(cdPath: string): string;
  initExists(workspace: string, current: string): string;

  // status
  statusWorkspace(path: string): string;
  statusState(path: string): string;
  statusSummary(done: number, total: number, current: string | null): string;

  // list / check
  listHeader(count: number, where: string): string;
  listCannotGrade: string;
  checkAllValid(count: number): string;
  checkProblems(bad: number, total: number): string;
  checkInvalid(id: string, why: string): string;

  // grade
  gradeWrote(file: string): string;
  gradeFixAndRetry: string;
  gradeNotGraded: string;
  gradeAnswerWritten: string;
  gradeDiffHint: string;
  gradeNoReference: string;
  gradeNextReady(id: string, cdPath: string): string;
  gradeNextExists(id: string): string;
  gradeLastAssignment: string;
  gradeAnswerFailed(why: string): string;
  gradeScaffoldFailed(why: string): string;

  // rebuild
  rebuildNeedsId: string;
  rebuildPlanCreate(id: string, where: string): string;
  rebuildPlanRefresh(id: string, where: string): string;
  rebuildWouldOverwrite: string;
  rebuildWouldRestore: string;
  rebuildWouldDelete: string;
  rebuildWouldLeave: string;
  rebuildNothingToLose: string;
  rebuildAsk: string;
  rebuildCancelled: string;
  rebuildDone(action: string, where: string, count: number): string;
  rebuildRemoved(list: string): string;
  rebuildCd(path: string): string;

  // install
  installDone(shim: string): string;
  installRunAnywhere: string;
  installAddPath(dir: string, rcFile: string, line: string): string;
  installForeignFile(shim: string): string;
  uninstallDone(shim: string): string;
  uninstallNothing(shim: string): string;

  // upgrade
  upgradeHeader(ws: string): string;
  upgradeWouldAdd(id: string, n: number): string;
  upgradeWouldAddFile(file: string): string;
  upgradeRepairLaunchers: string;
  upgradeWriteConfig(lang: string): string;
  upgradeNothing: string;
  upgradeDone(added: number, repaired: boolean): string;
  upgradeDryRun: string;
  upgradeNoWorkspace: string;
  upgradeLangHint(file: string, lang: string): string;

  // doctor
  doctorAllGood: string;
  doctorNeedsAttention(n: number): string;
  doctorLabel(key: "package" | "bun" | "cc" | "grade" | "leaks" | "valgrind" | "lineEndings"): string;
  doctorMissingCC: string;
  doctorMissingLeaks: string;
  doctorMissingValgrind: string;
  doctorGradeMissing: string;
  doctorLineEndingsOk: string;
  doctorLineEndingsMissing: string;
}

const EN: Messages = {
  help: HELP_EN,
  unknownOption: (opt) => `unknown option: ${opt}`,
  unknownCommand: (cmd) => `unknown command: ${cmd}`,
  missingLang: "the -l/--lang option is required, and must be either en or zh",
  badLang: (v) => `-l expects en or zh, got "${v}"`,
  packageNotFound: (dir) =>
    `cannot find the package index (looked for ${dir}).\n` +
    `Set GRADE_PACKAGE to the checkout directory if it has moved.`,
  noWorkspace: (cwd) => `no workspace found above ${cwd}.\nCreate one with:  grade init <dir>`,
  configError: (m) => m,
  version: (ver, pkg) => `grade ${ver}\npackage: ${pkg}\n`,
  summaryOk: (v) => `Overall Grade: ${v}`,
  summaryFail: (v, f, t, r) => `Overall Grade: ${v} (${f}/${t} checks failed: ${r})`,

  initHomeHint: "You are in your home directory, so the workspace goes in ~/duke-homework instead.\n",
  initReady: (ws) => `Workspace ready: ${ws}`,
  initFirstAssignment: (id) => `Your first assignment is ${id}/:`,
  initNext: (p) => `Next:\n  cd ${p}\n  bun grade            (or ./grade from the workspace root)`,
  initExists: (ws, cur) =>
    `${ws} is already a grade workspace (current: ${cur}).\n` +
    `Use --repair to rewrite the launcher files, or pick another directory.`,

  statusWorkspace: (p) => `workspace: ${p}`,
  statusState: (p) => `state:     ${p}`,
  statusSummary: (done, total, cur) =>
    `${done}/${total} complete${cur ? `, currently on ${cur}` : ""}`,

  listHeader: (n, where) => `${n} assignment(s) in ${where}`,
  listCannotGrade: "cannot be graded on this platform",
  checkAllValid: (n) => `${n} assignment config(s) are all valid.`,
  checkProblems: (bad, total) => `${bad} of ${total} config(s) have problems.`,
  checkInvalid: (id, why) => `  ${id.padEnd(26)} INVALID: ${why}`,

  gradeWrote: (f) => `Wrote ${f}`,
  gradeFixAndRetry: "Fix the problems above and run grade again.",
  gradeNotGraded: "This assignment could not be graded on this platform; nothing is unlocked.",
  gradeAnswerWritten: "Your code is in answer/user_code/; the reference is in answer/reference/.",
  gradeDiffHint: "Read answer/diff.txt to see how your solution differs.",
  gradeNoReference: "No reference solution is packaged for this assignment.",
  gradeNextReady: (id, p) => `Your next assignment is ready: ${id}/\n  cd ${p}`,
  gradeNextExists: (id) => `${id}/ already exists, so it was left untouched.`,
  gradeLastAssignment: "That was the last assignment. Congratulations!",
  gradeAnswerFailed: (why) => `could not build answer/: ${why}`,
  gradeScaffoldFailed: (why) => `could not create the next assignment: ${why}`,

  rebuildNeedsId:
    "rebuild needs an assignment.\n" +
    "  grade rebuild 01          rebuild 01_apple\n" +
    "  grade rebuild 05_squares  the long form works too\n" +
    "  grade list                to see them all",
  rebuildPlanCreate: (id, where) => `${id}: create ${where}`,
  rebuildPlanRefresh: (id, where) => `${id}: refresh ${where}`,
  rebuildWouldOverwrite: "These files differ from the starting template and would be overwritten:",
  rebuildWouldRestore: "These are missing and would be restored:",
  rebuildWouldDelete: "These generated files would be deleted:",
  rebuildWouldLeave: "These are not part of the assignment and would be left alone:",
  rebuildNothingToLose: "Already matches the starting template; nothing to lose.",
  rebuildAsk: "Overwrite and lose those changes? (y/n) ",
  rebuildCancelled: "Cancelled. Nothing was changed.",
  rebuildDone: (action, where, n) => `${action} ${where} (${n} file(s))`,
  rebuildRemoved: (list) => `Removed ${list}`,
  rebuildCd: (p) => `cd ${p}`,

  installDone: (shim) => `Installed ${shim}\n`,
  installRunAnywhere: "Run it from anywhere:\n  cd ~ && grade init -l zh",
  installAddPath: (dir, rc, line) =>
    `${dir} is not on your PATH yet. Add this line to ${rc}:\n\n  ${line}\n\n` +
    `then open a new terminal (or run the line now) and try:\n  grade init -l zh`,
  installForeignFile: (shim) => `${shim} already exists and was not created by grade install`,
  uninstallDone: (shim) => `Removed ${shim}`,
  uninstallNothing: (shim) => `Nothing to remove at ${shim}`,

  upgradeHeader: (ws) => `Upgrading workspace ${ws}`,
  upgradeWouldAdd: (id, n) => `  ${id}: ${n} file(s) to add from the current template`,
  upgradeWouldAddFile: (f) => `      + ${f}`,
  upgradeRepairLaunchers: "  launchers (package.json, ./grade) are out of date",
  upgradeWriteConfig: (lang) => `  language config will be written as "${lang}"`,
  upgradeNothing: "  nothing to do, this workspace is already up to date",
  upgradeDone: (n, repaired) =>
    `Upgraded: ${n} file(s) added${repaired ? ", launchers rewritten" : ""}. Progress untouched.`,
  upgradeDryRun: "Dry run: nothing was written.",
  upgradeNoWorkspace: "no workspace found above this directory; pass --workspace <dir>",
  upgradeLangHint: (file, lang) =>
    `Language set to "${lang}" in ${file}. Edit that file to change it.`,
  doctorAllGood: "Everything looks usable.",
  doctorNeedsAttention: (n) => `${n} item(s) need attention.`,
  doctorLabel: (k) =>
    ({ package: "package", bun: "bun", cc: "C compiler", grade: "grade on PATH",
       leaks: "leak checker", valgrind: "leak checker", lineEndings: "line endings" })[k],
  doctorMissingCC:
    "not found — most assignments compile C. macOS: xcode-select --install; " +
    "Windows: install gcc via MSYS2 and set CC=gcc (MSVC is not supported)",
  doctorMissingLeaks: "missing; memory_check cannot detect leaks",
  doctorMissingValgrind: "valgrind missing; falling back to ASan only",
  doctorGradeMissing: "not installed — run: grade install -l en",
  doctorLineEndingsOk: ".gitattributes present (no EOL conversion)",
  doctorLineEndingsMissing:
    "MISSING — a Windows checkout would convert fixtures to CRLF and break grading",
};

const ZH: Messages = {
  help: HELP_ZH,
  unknownOption: (opt) => `未知选项：${opt}`,
  unknownCommand: (cmd) => `未知命令：${cmd}`,
  missingLang: "必须指定 -l/--lang 参数，取值为 en 或 zh",
  badLang: (v) => `-l 只接受 en 或 zh，收到的是 "${v}"`,
  packageNotFound: (dir) =>
    `找不到包的资料库目录（在找 ${dir}）。\n` +
    `如果包被移动过，请用 GRADE_PACKAGE 指出它的位置。`,
  noWorkspace: (cwd) => `从 ${cwd} 往上没找到工作区。\n先建一个：  grade init <目录>` ,
  configError: (m) => m,
  version: (ver, pkg) => `grade ${ver}\n包位置：${pkg}\n`,
  summaryOk: (v) => `总体评价：${v}`,
  summaryFail: (v, f, t, r) => `总体评价：${v}（${t} 项检查中有 ${f} 项未通过：${r}）`,

  initHomeHint: "你在家目录里，所以工作区会建在 ~/duke-homework。\n",
  initReady: (ws) => `工作区已就绪：${ws}`,
  initFirstAssignment: (id) => `第一个作业是 ${id}/：`,
  initNext: (p) => `接下来：\n  cd ${p}\n  bun grade            （或者在工作区根目录跑 ./grade）`,
  initExists: (ws, cur) =>
    `${ws} 已经是一个工作区了（当前作业：${cur}）。\n` +
    `用 --repair 只重写启动文件，或者换一个目录。`,

  statusWorkspace: (p) => `工作区：${p}`,
  statusState: (p) => `状态文件：${p}`,
  statusSummary: (done, total, cur) =>
    `完成 ${done}/${total}${cur ? `，当前作业是 ${cur}` : ""}`,

  listHeader: (n, where) => `${where} 下有 ${n} 个作业`,
  listCannotGrade: "本机无法评分",
  checkAllValid: (n) => `${n} 个作业配置全部有效。`,
  checkProblems: (bad, total) => `${total} 个配置里有 ${bad} 个有问题。`,
  checkInvalid: (id, why) => `  ${id.padEnd(26)} 无效：${why}`,

  gradeWrote: (f) => `已写入 ${f}`,
  gradeFixAndRetry: "按上面的提示改好，再跑一次 grade。",
  gradeNotGraded: "这个作业在本机没法评分，不会解锁任何东西。",
  gradeAnswerWritten: "你的代码在 answer/user_code/，标准答案在 answer/reference/。",
  gradeDiffHint: "看 answer/diff.txt 了解你的写法和标准答案差在哪。",
  gradeNoReference: "这个作业没有附带标准答案。",
  gradeNextReady: (id, p) => `下一个作业已经就绪：${id}/\n  cd ${p}`,
  gradeNextExists: (id) => `${id}/ 已经存在，没有动它。`,
  gradeLastAssignment: "这是最后一个作业，全部完成了。",
  gradeAnswerFailed: (why) => `生成 answer/ 失败：${why}`,
  gradeScaffoldFailed: (why) => `创建下一个作业失败：${why}`,

  rebuildNeedsId:
    "rebuild 需要指定作业号。\n" +
    "  grade rebuild 01          重置 01_apple\n" +
    "  grade rebuild 05_squares  写全名也可以\n" +
    "  grade list                查看全部作业",
  rebuildPlanCreate: (id, where) => `${id}：新建 ${where}`,
  rebuildPlanRefresh: (id, where) => `${id}：刷新 ${where}`,
  rebuildWouldOverwrite: "下面这些文件改了，会被覆盖回初始内容：",
  rebuildWouldRestore: "下面这些文件缺失，会被补回来：",
  rebuildWouldDelete: "下面这些生成的产物会被删除：",
  rebuildWouldLeave: "下面这些不属于作业，会保持不动：",
  rebuildNothingToLose: "和初始模板一致，没有会丢失的内容。",
  rebuildAsk: "确认覆盖并丢弃这些改动？(y/n) ",
  rebuildCancelled: "已取消，什么都没改。",
  rebuildDone: (action, where, n) => `已${action} ${where}（${n} 个文件）`,
  rebuildRemoved: (list) => `已删除 ${list}`,
  rebuildCd: (p) => `cd ${p}`,

  installDone: (shim) => `已安装到 ${shim}\n`,
  installRunAnywhere: "现在可以在任何地方运行：\n  cd ~ && grade init -l zh",
  installAddPath: (dir, rc, line) =>
    `${dir} 还不在你的 PATH 里。把这一行加到 ${rc}：\n\n  ${line}\n\n` +
    `然后开个新终端（或者直接执行这一行），再试：\n  grade init -l zh`,
  installForeignFile: (shim) => `${shim} 已经存在，且不是 grade install 创建的`,
  uninstallDone: (shim) => `已删除 ${shim}`,
  uninstallNothing: (shim) => `${shim} 处没有可删除的内容`,

  upgradeHeader: (ws) => `正在升级工作区 ${ws}`,
  upgradeWouldAdd: (id, n) => `  ${id}：将补入 ${n} 个文件`,
  upgradeWouldAddFile: (f) => `      + ${f}`,
  upgradeRepairLaunchers: "  启动器（package.json、./grade）已过时，将重写",
  upgradeWriteConfig: (lang) => `  语言配置将写入 "${lang}"`,
  upgradeNothing: "  无需改动，这个工作区已经是最新的",
  upgradeDone: (n, repaired) => `升级完成：补入 ${n} 个文件${repaired ? "，启动器已重写" : ""}。进度未受影响。`,
  upgradeDryRun: "这是预演，没有写入任何内容。",
  upgradeNoWorkspace: "当前目录往上没有找到工作区，请用 --workspace <目录> 指定",
  upgradeLangHint: (file, lang) =>
    `语言已设为 "${lang}"，写在 ${file} 里。想换语言就改这个文件。`,
  doctorAllGood: "各项检查都正常。",
  doctorNeedsAttention: (n) => `有 ${n} 项需要处理。`,
  doctorLabel: (k) =>
    ({ package: "资料库", bun: "bun", cc: "C 编译器", grade: "grade 是否在 PATH 里",
       leaks: "内存泄漏检查器", valgrind: "内存泄漏检查器", lineEndings: "换行符" })[k],
  doctorMissingCC:
    "没找到 —— 大部分作业要编译 C。macOS 装 Xcode 命令行工具：xcode-select --install；" +
    "Windows 用 MSYS2 装 gcc 并设 CC=gcc（不支持 MSVC）",
  doctorMissingLeaks: "缺失，内存检查作业查不出泄漏",
  doctorMissingValgrind: "缺 valgrind，只能用 AddressSanitizer",
  doctorGradeMissing: "未安装 —— 运行：grade install -l zh",
  doctorLineEndingsOk: ".gitattributes 已在（不做换行转换）",
  doctorLineEndingsMissing:
    "缺失 —— Windows 上签出时会把期望文件转成 CRLF，评分全部失效",
};

const CATALOGS: Record<Lang, Messages> = { en: EN, zh: ZH };

export function messagesFor(lang: Lang): Messages {
  return CATALOGS[lang];
}
