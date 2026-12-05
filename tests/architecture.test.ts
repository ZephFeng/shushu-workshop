import { describe, expect, it } from "vitest";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const coreDir = fileURLToPath(new URL("../src/core", import.meta.url));

async function listTsFiles(dir: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await listTsFiles(path));
    else if (entry.isFile() && entry.name.endsWith(".ts")) result.push(path);
  }
  return result;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

describe("核心层边界", () => {
  it("核心文件存在且不依赖 Obsidian、Electron 或 DOM", async () => {
    const files = await listTsFiles(coreDir);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = stripComments(await readFile(file, "utf8"));
      expect(source, file).not.toMatch(/from\s+["']obsidian["']/);
      expect(source, file).not.toMatch(/require\(\s*["']obsidian["']\s*\)/);
      expect(source, file).not.toMatch(/from\s+["']electron["']/);
      expect(source, file).not.toMatch(/\bdocument\b|\bwindow\b|\bHTMLElement\b/);
    }
  });
});
