// 장면 폴더, 장면 목록(registry.tsx), 레슨 글이 서로 빠짐없이 맞는지 (ADR-0022).
// 글의 <Scene of="..." /> 는 타입 검사가 보지 않으므로 여기서 본다.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { publishedLessons } from "@/content/catalog";

const SRC = join(process.cwd(), "src");
const folders = readdirSync(join(SRC, "animations")).filter((name) =>
  existsSync(join(SRC, "animations", name, "scene.tsx")),
);
const registry = readFileSync(join(SRC, "animations", "registry.tsx"), "utf8");
const lines = [
  ...registry.matchAll(
    /^ {2}"?([a-z0-9-]+)"?: dynamic\(\s*\(\) =>\s+import\("\.\/([a-z0-9-]+)\/scene"\),?\s*\),$/gm,
  ),
].map(([, name, folder]) => ({ name, folder }));

describe("장면 목록", () => {
  it("장면 폴더마다 한 줄이 있고, 이름 차례다", () => {
    expect(lines.map((line) => line.name)).toEqual([...folders].sort());
    // 정규식이 놓친 줄이 없다
    expect(registry.match(/: dynamic\(/g)).toHaveLength(lines.length);
  });

  it("줄마다 제 폴더의 장면을 부른다", () => {
    expect(lines.filter(({ name, folder }) => name !== folder)).toEqual([]);
  });

  it("공개한 레슨의 글은 두 언어 모두 목록에 있는 장면 하나를 그린다", () => {
    const names = new Set(folders);
    const wrong: string[] = [];
    for (const { topic, lesson } of publishedLessons()) {
      const drawn = (["ko", "en"] as const).map((locale) => {
        const file = join(SRC, "content", topic.id, `${lesson.slug}.${locale}.mdx`);
        return [...readFileSync(file, "utf8").matchAll(/<Scene\b[^>]*>/g)].map(([tag]) => tag);
      });
      const [ko, en] = drawn;
      const name = /^<Scene of="([a-z0-9-]+)" \/>$/.exec(ko[0] ?? "")?.[1];
      if (ko.length !== 1 || en.length !== 1 || ko[0] !== en[0] || !name || !names.has(name))
        wrong.push(`${topic.id}/${lesson.slug}: ${ko} | ${en}`);
    }
    expect(wrong).toEqual([]);
  });
});
