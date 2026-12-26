// 레슨 본문 안 링크 검사: 언어 접두사와 가리키는 주소. 영어 레슨이 한국어 페이지로 잇던 사고(v0.11.0 BFS 레슨) 재발 방지.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findLegacySection, findLesson, findSection } from "./catalog";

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
  if (rest.length === 1 && findLegacySection(topic, rest[0])) return null;
  return findSection(topic, rest) ? null : "없는 주소";
}

/** 판이 바뀌면 절과 문장이 옮겨 가는 바깥 주소. 레슨을 쓸 때 읽은 판의 주소(숫자 판, 커밋)로 고정한다 */
const UNPINNED: readonly [string, RegExp][] = [
  ["PostgreSQL 문서", /postgresql\.org\/docs\/(?!\d+\/)[^/)\s]+\//],
  ["GitHub 가지 이름", /github\.com\/[^/)\s]+\/[^/)\s]+\/(?:blob|tree)\/(?:master|main|HEAD)\//],
  ["systemd man latest", /freedesktop\.org\/software\/systemd\/man\/latest\//],
  ["Spring 문서 current", /docs\.spring\.io\/[^)\s]*\/(?:current|snapshot)\//],
  ["Read the Docs latest", /readthedocs\.io\/[a-z-]+\/(?:latest|stable)\//],
  ["커널 문서 판 없음", /docs\.kernel\.org\/|kernel\.org\/doc\/html\/(?:latest|next)\//],
];

export function unpinned(text: string): string[] {
  return UNPINNED.filter(([, re]) => re.test(text)).map(([name]) => name);
}

describe("바깥 문서 링크의 판", () => {
  it("판이 바뀌는 주소(current, latest, master, main)를 쓰지 않는다. 읽은 판의 숫자나 커밋으로 고정", () => {
    const bad: string[] = [];
    for (const file of mdxFiles()) {
      for (const m of readFileSync(file, "utf8").matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
        for (const name of unpinned(m[1]))
          bad.push(`${file.slice(ROOT.length + 1)}: ${m[1]} (${name})`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("검사 함수가 고정하지 않은 주소를 잡고 고정한 주소는 넘긴다", () => {
    expect(unpinned("https://www.postgresql.org/docs/current/sql-select.html")).toEqual([
      "PostgreSQL 문서",
    ]);
    expect(unpinned("https://www.postgresql.org/docs/devel/sql-select.html")).toEqual([
      "PostgreSQL 문서",
    ]);
    expect(unpinned("https://www.postgresql.org/docs/17/sql-select.html")).toEqual([]);
    expect(unpinned("https://github.com/torvalds/linux/blob/master/net/ipv4/route.c")).toEqual([
      "GitHub 가지 이름",
    ]);
    expect(unpinned("https://github.com/torvalds/linux/blob/v6.12/net/ipv4/route.c")).toEqual([]);
    expect(
      unpinned(
        "https://github.com/hibernate/hibernate-orm/blob/6.6/hibernate-core/src/main/java/A.java",
      ),
    ).toEqual([]);
    expect(
      unpinned("https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html"),
    ).toEqual(["systemd man latest"]);
    expect(
      unpinned("https://docs.spring.io/spring-framework/docs/current/javadoc-api/X.html"),
    ).toEqual(["Spring 문서 current"]);
    expect(unpinned("https://bind9.readthedocs.io/en/latest/manpages.html")).toEqual([
      "Read the Docs latest",
    ]);
    expect(unpinned("https://bind9.readthedocs.io/en/v9.20.31/manpages.html")).toEqual([]);
    expect(unpinned("https://docs.kernel.org/networking/ip-sysctl.html")).toEqual([
      "커널 문서 판 없음",
    ]);
    expect(unpinned("https://www.kernel.org/doc/html/latest/mm/page_tables.html")).toEqual([
      "커널 문서 판 없음",
    ]);
    expect(unpinned("https://www.kernel.org/doc/html/v7.3/mm/page_tables.html")).toEqual([]);
  });
});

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

describe("단계 링크 (ADR-0010)", () => {
  const STEP_LINK = /\]\((\?(?:s=[\d-]+&)?step=\d+#anim-\d+|#anim-\d+)\)/g;
  it("한 레슨의 두 언어 글은 같은 재생기, 시나리오, 단계를 같은 차례로 가리킨다", () => {
    const bad: string[] = [];
    for (const ko of mdxFiles().filter((f) => f.endsWith(".ko.mdx"))) {
      const en = ko.replace(/\.ko\.mdx$/, ".en.mdx");
      const a = [...readFileSync(ko, "utf8").matchAll(STEP_LINK)].map((m) => m[1]);
      const b = [...readFileSync(en, "utf8").matchAll(STEP_LINK)].map((m) => m[1]);
      if (a.join(" ") !== b.join(" "))
        bad.push(`${ko.slice(ROOT.length + 1)}: ko ${a.length}, en ${b.length}`);
    }
    expect(bad).toEqual([]);
  });

  // 레슨마다 장면 기록을 하나씩 불러오므로 레슨 수만큼 길어진다. 낮은 우선순위(scripts/light.sh)에서도 기다리게 한다.
  it("장면 도구 레슨의 모든 단계 링크는 실제 시나리오와 단계 범위 안이다 (ADR-0010, ADR-0017)", async () => {
    const bad: string[] = [];
    let checked = 0;
    for (const file of mdxFiles()) {
      const text = readFileSync(file, "utf8");
      const sceneMatch = /@\/animations\/([a-z0-9-]+)\/scene"/.exec(text);
      if (!sceneMatch) continue;
      const locale = file.endsWith(".en.mdx") ? "en" : "ko";
      const mod = (await import(`../animations/${sceneMatch[1]}/frames.ts`)) as {
        scenarios: (l: "ko" | "en") => { frames: readonly unknown[] }[];
      };
      const list = mod.scenarios(locale);
      for (const m of text.matchAll(STEP_LINK)) {
        const href = m[1];
        checked++;
        const at = href.indexOf("#");
        const k = Number(/^#anim-(\d+)$/.exec(href.slice(at))?.[1] ?? 0);
        if (k !== 1) {
          bad.push(`${file.slice(ROOT.length + 1)} ${href}: 재생기 번호 ${k}`);
          continue;
        }
        const params = new URLSearchParams(href.slice(0, at));
        const sRaw = params.get("s");
        const s = sRaw === null ? 0 : Number(sRaw);
        if (Number.isNaN(s) || s < 0 || s >= list.length) {
          bad.push(
            `${file.slice(ROOT.length + 1)} ${href}: 시나리오 ${sRaw} 범위 밖(${list.length}개)`,
          );
          continue;
        }
        const stepRaw = params.get("step");
        if (stepRaw !== null) {
          const step = Number(stepRaw);
          const last = list[s].frames.length - 1;
          if (Number.isNaN(step) || step < 0 || step > last) {
            bad.push(`${file.slice(ROOT.length + 1)} ${href}: 단계 ${step}, 마지막 ${last}`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(500);
  }, 30_000);
});
