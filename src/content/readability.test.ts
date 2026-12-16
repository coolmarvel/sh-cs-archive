// 레슨 문단 길이 검사 (docs/writing-guide.md "레슨 글"). 한 문단에 생각 하나만 담아 화면에서 글 벽이 생기지 않게 한다.
// 표, 목록, 인용, 코드, 출처 절은 빼고 링크는 보이는 글자만 센다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src", "content");
const LIMIT = { ko: 260, en: 520 } as const;

export function longParagraphs(mdx: string, limit: number): string[] {
  return mdx
    .split(/\n## (?:출처|Sources)\n/)[0]
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\]\([^)]*\)/g, "]")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p !== "" && !/^(?:[#|>\-<]|\d+\. |import )/.test(p) && p.length > limit);
}

const lessons = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) =>
    readdirSync(join(ROOT, d.name))
      .filter((f) => f.endsWith(".ko.mdx"))
      .map((f) => `${d.name}/${f.slice(0, -".ko.mdx".length)}`),
  );

const long = (slug: string) =>
  (["ko", "en"] as const).flatMap((locale) =>
    longParagraphs(readFileSync(join(ROOT, `${slug}.${locale}.mdx`), "utf8"), LIMIT[locale]),
  );

describe("레슨 문단 길이", () => {
  it.each(lessons)("%s", (slug) => {
    expect(long(slug)).toEqual([]);
  });
});
