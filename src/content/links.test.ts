// 레슨 본문 안 링크 검사: 언어 접두사와 가리키는 주소. 영어 레슨이 한국어 페이지로 잇던 사고(v0.11.0 BFS 레슨) 재발 방지.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findLesson, findSection } from "./catalog";

const ROOT = join(process.cwd(), "src", "content");
const LINK = /\]\((\/[^)\s]*)\)/g;

function mdxFiles(dir = ROOT): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory()
      ? mdxFiles(join(dir, d.name))
      : d.name.endsWith(".mdx")
        ? [join(dir, d.name)]
        : [],
  );
}

/** 안쪽 링크 하나를 검사해 문제를 돌려준다 (없으면 null) */
export function checkLink(href: string, english: boolean): string | null {
  if (english !== href.startsWith("/en/")) return "언어 접두사";
  const [pathname] = (english ? href.slice(3) : href).split("#");
  if (!pathname.endsWith("/")) return "끝 슬래시";
  const [first, topic, ...rest] = pathname.split("/").filter(Boolean);
  if (first !== "learn" || !topic) return "레슨 주소 아님";
  const lesson = rest.length === 1 ? findLesson(topic, rest[0]) : undefined;
  if (lesson?.lesson.status === "published") return null;
  return findSection(topic, rest) ? null : "없는 주소";
}

describe("레슨 안 링크 (CASE-046)", () => {
  it("영어 레슨은 /en/ 주소, 한국어 레슨은 접두사 없이, 가리키는 공개 레슨이나 묶음이 있다", () => {
    const bad: string[] = [];
    for (const file of mdxFiles()) {
      const english = file.endsWith(".en.mdx");
      for (const m of readFileSync(file, "utf8").matchAll(LINK)) {
        const problem = checkLink(m[1], english);
        if (problem) bad.push(`${file.slice(ROOT.length + 1)}: ${m[1]} (${problem})`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("검사 함수가 잘못된 링크를 잡는다", () => {
    expect(checkLink("/learn/dsa/dfs/", true)).toBe("언어 접두사");
    expect(checkLink("/en/learn/dsa/dfs/", false)).toBe("언어 접두사");
    expect(checkLink("/learn/dsa/dfs", false)).toBe("끝 슬래시");
    expect(checkLink("/learn/dsa/no-such/", false)).toBe("없는 주소");
    expect(checkLink("/learn/os/linux/filesystem/", false)).toBeNull();
    expect(checkLink("/en/learn/dsa/bfs/#bfs-와-dfs", true)).toBeNull();
  });
});
