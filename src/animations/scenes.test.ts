// 장면 도구로 그린 모든 장면의 공통 규칙 (DESIGN.md 17.4, ADR-0015). 폴더에 scene.tsx 가 있으면 저절로 검사한다.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { readInput, startOf, type Input } from "@/lib/player/input";
import { typed } from "@/lib/player/typed";

const ROOT = join(process.cwd(), "src", "animations");
const names = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, "scene.tsx")));

interface FramesModule {
  scenarios: (locale: Locale) => Scenario<unknown>[];
  describe: (state: unknown) => string;
  input?: Input<unknown>;
}

/** 시나리오와, 직접 입력에 아무 값이나 넣어 만든 단계들 */
const everything = ({ scenarios, input }: FramesModule, locale: Locale) => [
  ...scenarios(locale),
  ...(input ? typed(input, locale) : []),
];

/** 한 단계 설명의 길이: 짧아야 그림을 볼 틈이 있다 */
const CAPTION = { ko: 60, en: 115 } as const;
const STEPS = { min: 3, max: 14 } as const;
/** 직접 입력은 값에 따라 길어진다. 그래도 진행 막대로 훑을 수 있는 만큼만 */
const OWN_FRAMES = 25;
/** 읽다가 걸리는 말: 소수로 읽히는 두 수("number 11. 58 is"), 둘인데 all, 칸의 번호로 읽히는 횟수 "1번" */
const STUMBLE = {
  ko: /(^|[^\d.])1번 (견|바꾸|바꿔|바꿨|밀)/,
  en: /\d\. \d|\ball 2 [a-z]{2}/i,
} as const;
/** 화살표, 긴 줄표, 원문자, 이모지 */
const BANNED = /[–—←-⇿①-⓿☀-➿\u{1f000}-\u{1faff}]/u;

describe.each(names)("장면 %s", (name) => {
  const load = () => import(`./${name}/frames.ts`) as Promise<FramesModule>;

  it("두 언어의 시나리오와 단계가 같고, 시나리오는 셋까지, 단계는 3 ~ 14", async () => {
    const { scenarios } = await load();
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko.length).toBeGreaterThan(0);
    expect(ko.length).toBeLessThanOrEqual(3);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
    for (const s of ko) {
      // 단계 0 을 뺀 수가 진행 막대의 끝 값이다
      expect(s.frames.length - 1, s.label).toBeGreaterThanOrEqual(STEPS.min);
      expect(s.frames.length - 1, s.label).toBeLessThanOrEqual(STEPS.max);
    }
  });

  it("직접 입력은 처음 글을 읽고, 보기를 셋 이상 갖고, 두 언어의 단계 수가 같다", async () => {
    const { input } = await load();
    if (!input) return;
    expect(readInput(input.fields, startOf(input)).values).not.toBeNull();
    expect(input.samples.length).toBeGreaterThanOrEqual(3);
    const counts = (locale: Locale) => typed(input, locale).map((s) => s.frames.length);
    expect(counts("ko")).toEqual(counts("en"));
    expect(Math.min(...counts("ko"))).toBeGreaterThan(1);
    expect(Math.max(...counts("ko"))).toBeLessThanOrEqual(OWN_FRAMES);
  });

  it("단계 설명은 짧고(한국어 60자, 영어 115자) 문장으로 끝나며 금지 글자와 걸리는 말이 없다", async () => {
    const parts = await load();
    for (const locale of ["ko", "en"] as const)
      for (const s of everything(parts, locale))
        for (const [i, f] of s.frames.entries()) {
          const where = `${locale} ${s.label} ${i}: ${f.caption}`;
          expect(f.caption.length, where).toBeLessThanOrEqual(CAPTION[locale]);
          expect(f.caption, where).toMatch(/[.?]$/);
          expect(f.caption, where).not.toMatch(BANNED);
          expect(f.caption, where).not.toMatch(STUMBLE[locale]);
        }
  });

  it("단계마다 장면을 말로 옮긴 글이 있고, 이웃한 두 단계는 무언가 다르다", async () => {
    const parts = await load();
    const { describe: say } = parts;
    for (const s of everything(parts, "ko"))
      for (const [i, f] of s.frames.entries()) {
        expect(say(f.state), `${s.label} ${i}`).not.toBe("");
        if (i > 0)
          expect(JSON.stringify(f.state), `${s.label} ${i} 는 앞 단계와 같은 그림이다`).not.toBe(
            JSON.stringify(s.frames[i - 1].state),
          );
      }
  });
});

it("직접 입력이 있는 장면의 레슨은 사용법 레슨이 두 언어로 모두 알려 준다", async () => {
  const CONTENT = join(process.cwd(), "src", "content");
  const read = (file: string) => readFileSync(join(CONTENT, file), "utf8");
  const files = readdirSync(CONTENT, { recursive: true, encoding: "utf8" }).map((file) =>
    file.replaceAll("\\", "/"),
  );
  for (const locale of ["ko", "en"] as const) {
    const guide = `start/how-to-read.${locale}.mdx`;
    const lessons = files.filter((file) => file.endsWith(`.${locale}.mdx`) && file !== guide);
    const texts = new Map(lessons.map((file) => [file, read(file)]));
    for (const name of names) {
      const { input } = (await import(`./${name}/frames.ts`)) as FramesModule;
      if (!input) continue;
      for (const [file, text] of texts) {
        if (!text.includes(`<Scene of="${name}" />`)) continue;
        const path = file.replace(`.${locale}.mdx`, "/");
        expect(read(guide), `${name}: ${path}`).toContain(
          `(${locale === "en" ? "/en" : ""}/learn/${path})`,
        );
      }
    }
  }
});
