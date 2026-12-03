/**
 * Per-workspace language settings in `.grade/config.toml`, and the migration
 * path for workspaces created before the language feature existed.
 */

import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { configPath, localeLanguage, readConfig, resolveLanguage, writeConfig } from "../src/settings.ts";

async function ws() {
  return mkdtemp(path.join(tmpdir(), "settings-"));
}

describe("config.toml", () => {
  test("round trips a language", async () => {
    const dir = await ws();
    try {
      writeConfig(dir, { language: "zh" });
      expect(readConfig(dir)?.language).toBe("zh");
      writeConfig(dir, { language: "en" });
      expect(readConfig(dir)?.language).toBe("en");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("is valid TOML", async () => {
    const dir = await ws();
    try {
      writeConfig(dir, { language: "zh" });
      const parsed = Bun.TOML.parse(await Bun.file(configPath(dir)).text()) as Record<string, unknown>;
      expect(parsed["language"]).toBe("zh");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("a malformed file is survivable", async () => {
    const dir = await ws();
    try {
      await mkdir(path.join(dir, ".grade"), { recursive: true });
      await writeFile(configPath(dir), "not = [valid\n");
      expect(readConfig(dir)).toEqual({});
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("an unknown language is ignored", async () => {
    const dir = await ws();
    try {
      await mkdir(path.join(dir, ".grade"), { recursive: true });
      await writeFile(configPath(dir), 'language = "fr"\n');
      expect(readConfig(dir)?.language).toBeUndefined();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("missing file reads as null", async () => {
    const dir = await ws();
    try {
      expect(readConfig(dir)).toBeNull();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("localeLanguage", () => {
  test("detects Chinese locales", () => {
    expect(localeLanguage({ LANG: "zh_CN.UTF-8" } as never)).toBe("zh");
    expect(localeLanguage({ LANG: "zh_TW.UTF-8" } as never)).toBe("zh");
    expect(localeLanguage({ LANG: "en_US.UTF-8" } as never)).toBe("en");
    expect(localeLanguage({} as never)).toBe("en");
  });

  test("LC_ALL wins over LANG", () => {
    expect(localeLanguage({ LC_ALL: "zh_CN.UTF-8", LANG: "en_US.UTF-8" } as never)).toBe("zh");
  });
});

describe("resolveLanguage", () => {
  test("-l wins and seeds a workspace that has no config yet", async () => {
    const dir = await ws();
    try {
      const r = resolveLanguage({ flag: "zh", workspace: dir });
      expect(r.lang).toBe("zh");
      expect(r.source).toBe("flag");
      expect(r.migrated).toBe(true);
      expect(readConfig(dir)?.language).toBe("zh");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("the workspace config beats the locale", async () => {
    const dir = await ws();
    try {
      writeConfig(dir, { language: "en" });
      const r = resolveLanguage({ workspace: dir, env: { LANG: "zh_CN.UTF-8" } as never });
      expect(r.lang).toBe("en");
      expect(r.source).toBe("config");
      expect(r.migrated).toBe(false);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("an old workspace without a config is migrated, not broken", async () => {
    const dir = await ws();
    try {
      await mkdir(path.join(dir, ".grade"), { recursive: true });
      const r = resolveLanguage({ workspace: dir, env: {} as never });
      expect(r.migrated).toBe(true);
      expect(existsSync(configPath(dir))).toBe(true);
      expect(r.lang).toBe("en");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("migration prefers the language init recorded", async () => {
    const dir = await ws();
    try {
      await mkdir(path.join(dir, ".grade"), { recursive: true });
      const r = resolveLanguage({ workspace: dir, stateLang: "zh", env: {} as never });
      expect(r.lang).toBe("zh");
      expect(r.source).toBe("state");
      expect(readConfig(dir)?.language).toBe("zh");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("with no workspace, the locale decides", () => {
    const r = resolveLanguage({ workspace: null, env: { LANG: "zh_CN.UTF-8" } as never });
    expect(r.lang).toBe("zh");
    expect(r.source).toBe("locale");
    expect(r.migrated).toBe(false);
  });
});
