// 레슨 본문 안 링크 검사: 언어 접두사와 가리키는 주소. 영어 레슨이 한국어 페이지로 잇던 사고(v0.11.0 BFS 레슨) 재발 방지.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readInput, startOf, type Input } from "@/lib/player/input";
import { parseStepLink } from "@/lib/player/step-link";
import { findLegacySection, findLesson, findSection } from "./catalog";
import { galleryTopics } from "./gallery";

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

/**
 * 모든 레슨 글. 시험마다 다시 읽지 않고 여기서 한 번만 읽는다. 시험 밖이라 디스크 캐시가 빈 때(PC 를 막 켰을 때)
 * 오래 걸려도 시험 하나의 제한 시간 5초에 걸리지 않는다
 */
const LESSONS = mdxFiles().map((file) => ({
  name: file.slice(ROOT.length + 1),
  english: file.endsWith(".en.mdx"),
  text: readFileSync(file, "utf8"),
}));

/** 안쪽 링크 하나를 검사해 문제를 돌려준다 (없으면 null) */
export function checkLink(href: string, english: boolean): string | null {
  if (english !== href.startsWith("/en/")) return "언어 접두사";
  const [pathname] = (english ? href.slice(3) : href).split("#");
  if (!pathname.endsWith("/")) return "끝 슬래시";
  const [first, topic, ...rest] = pathname.split("/").filter(Boolean);
  // 애니메이션 모음의 첫 쪽과 주제 쪽 (ADR-0025)
  if (
    first === "gallery" &&
    rest.length === 0 &&
    (!topic || galleryTopics().some((t) => t.id === topic))
  )
    return null;
  if (first !== "learn" || !topic) return "레슨 주소 아님";
  const lesson = rest.length === 1 ? findLesson(topic, rest[0]) : undefined;
  if (lesson?.lesson.status === "published") return null;
  if (rest.length === 1 && findLegacySection(topic, rest[0])) return null;
  return findSection(topic, rest) ? null : "없는 주소";
}

/**
 * 단계 링크 하나를 검사해 문제를 돌려준다 (없으면 null). counts 는 시나리오마다의 프레임 수,
 * typed 는 직접 입력한 글로 만든 프레임 수(읽지 못하거나 직접 입력이 없는 장면이면 null)
 */
export function checkStep(
  href: string,
  counts: readonly number[],
  typed: (texts: readonly string[] | undefined) => number | null,
): string | null {
  const at = href.indexOf("#");
  const link = parseStepLink(href.slice(0, at), href.slice(at));
  if (!link || link.figure !== 1) return "재생기 번호";
  const s = link.scenario ?? 0;
  if (link.texts && s !== counts.length) return "직접 입력의 글인데 시나리오가 직접 입력이 아님";
  const frames = s === counts.length ? typed(link.texts) : (counts[s] ?? null);
  if (frames === null) return `시나리오 ${s} 를 열 수 없음(${counts.length}개)`;
  return (link.step ?? 0) < frames ? null : `단계 ${link.step}, 마지막 ${frames - 1}`;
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
    for (const { name, text } of LESSONS)
      for (const m of text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g))
        for (const kind of unpinned(m[1])) bad.push(`${name}: ${m[1]} (${kind})`);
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
    for (const { name, english, text } of LESSONS)
      for (const m of text.matchAll(LINK)) {
        const problem = checkLink(m[1], english);
        if (problem) bad.push(`${name}: ${m[1]} (${problem})`);
      }
    expect(bad).toEqual([]);
  });

  it("검사 함수가 잘못된 링크를 잡는다", () => {
    expect(checkLink("/learn/dsa/dfs/", true)).toBe("언어 접두사");
    expect(checkLink("/en/learn/dsa/dfs/", false)).toBe("언어 접두사");
    expect(checkLink("/learn/dsa/dfs", false)).toBe("끝 슬래시");
    expect(checkLink("/learn/dsa/no-such/", false)).toBe("없는 주소");
    expect(checkLink("/learn/os/linux/filesystem/", false)).toBeNull();
    expect(checkLink("/gallery/", false)).toBeNull();
    expect(checkLink("/en/gallery/dsa/", true)).toBeNull();
    expect(checkLink("/gallery/start/", false)).toBe("레슨 주소 아님");
    expect(checkLink("/en/learn/dsa/bfs/#bfs-와-dfs", true)).toBeNull();
  });
});

describe("단계 링크 (ADR-0010)", () => {
  it("검사 함수가 범위를 벗어난 링크와 읽히지 않는 글을 잡는다", () => {
    const typed = (texts: readonly string[] | undefined) => (texts?.[0] === "x" ? null : 3);
    const of = (href: string) => checkStep(href, [5, 4], typed);
    expect(of("?s=1&step=3#anim-1")).toBeNull();
    expect(of("#anim-1")).toBeNull();
    expect(of("?s=2&step=2&v=1+2#anim-1")).toBeNull();
    expect(of("?s=1&step=4#anim-1")).toBe("단계 4, 마지막 3");
    expect(of("?s=2&step=3&v=1+2#anim-1")).toBe("단계 3, 마지막 2");
    expect(of("?s=2&step=0&v=x#anim-1")).toBe("시나리오 2 를 열 수 없음(2개)");
    expect(of("?s=3&step=0#anim-1")).toBe("시나리오 3 를 열 수 없음(2개)");
    expect(of("?s=1&step=0&v=1#anim-1")).toBe("직접 입력의 글인데 시나리오가 직접 입력이 아님");
    expect(of("?s=0&step=0#anim-2")).toBe("재생기 번호");
  });

  const STEP_LINK = /\]\((\?(?:s=[\d-]+&)?step=\d+(?:&v=[^#&)\s]*)*#anim-\d+|#anim-\d+)\)/g;
  it("한 레슨의 두 언어 글은 같은 재생기, 시나리오, 단계를 같은 차례로 가리킨다", () => {
    const bad: string[] = [];
    const steps = new Map(
      LESSONS.map(({ name, text }) => [name, [...text.matchAll(STEP_LINK)].map((m) => m[1])]),
    );
    for (const { name } of LESSONS.filter((lesson) => !lesson.english)) {
      const ko = steps.get(name)!;
      const en = steps.get(name.replace(/\.ko\.mdx$/, ".en.mdx")) ?? [];
      if (ko.join(" ") !== en.join(" ")) bad.push(`${name}: ko ${ko.length}, en ${en.length}`);
    }
    expect(bad).toEqual([]);
  });

  // 레슨마다 장면 기록을 하나씩 불러오므로 레슨 수만큼 길어진다. 낮은 우선순위(scripts/light.sh)에서도 기다리게 한다.
  it("장면 도구 레슨의 모든 단계 링크는 실제 시나리오와 단계 범위 안이고, 직접 입력의 글은 읽힌다 (ADR-0010, ADR-0024)", async () => {
    const bad: string[] = [];
    let checked = 0;
    for (const { name, english, text } of LESSONS) {
      const sceneMatch = /<Scene of="([a-z0-9-]+)"/.exec(text);
      if (!sceneMatch) continue;
      const locale = english ? "en" : "ko";
      const mod = (await import(`../animations/${sceneMatch[1]}/frames.ts`)) as {
        scenarios: (l: "ko" | "en") => { frames: readonly unknown[] }[];
        input?: Input<unknown>;
      };
      const list = mod.scenarios(locale).map(({ frames }) => frames.length);
      for (const m of text.matchAll(STEP_LINK)) {
        const href = m[1];
        checked++;
        const problem = checkStep(href, list, (texts) => {
          if (!mod.input) return null;
          const { values } = readInput(mod.input.fields, texts ?? startOf(mod.input));
          return values && mod.input.frames(locale, values).length;
        });
        if (problem) bad.push(`${name} ${href}: ${problem}`);
      }
    }
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(500);
  }, 30_000);
});
