// 장면 도구로 그린 모든 장면의 공통 규칙 (DESIGN.md 17.4, ADR-0015). 폴더에 scene.tsx 가 있으면 저절로 검사한다.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";

const ROOT = join(process.cwd(), "src", "animations");
const names = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, "scene.tsx")));

interface FramesModule {
  scenarios: (locale: Locale) => Scenario<unknown>[];
  describe: (state: unknown) => string;
}

/** 한 단계 설명의 길이: 짧아야 그림을 볼 틈이 있다 */
const CAPTION = { ko: 60, en: 115 } as const;
const STEPS = { min: 3, max: 14 } as const;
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

  it("단계 설명은 짧고(한국어 60자, 영어 115자) 문장으로 끝나며 금지 글자가 없다", async () => {
    const { scenarios } = await load();
    for (const locale of ["ko", "en"] as const)
      for (const s of scenarios(locale))
        for (const [i, f] of s.frames.entries()) {
          const where = `${locale} ${s.label} ${i}: ${f.caption}`;
          expect(f.caption.length, where).toBeLessThanOrEqual(CAPTION[locale]);
          expect(f.caption, where).toMatch(/[.?]$/);
          expect(f.caption, where).not.toMatch(BANNED);
        }
  });

  it("단계마다 장면을 말로 옮긴 글이 있고, 이웃한 두 단계는 무언가 다르다", async () => {
    const { scenarios, describe: say } = await load();
    for (const s of scenarios("ko"))
      for (const [i, f] of s.frames.entries()) {
        expect(say(f.state), `${s.label} ${i}`).not.toBe("");
        if (i > 0)
          expect(JSON.stringify(f.state), `${s.label} ${i} 는 앞 단계와 같은 그림이다`).not.toBe(
            JSON.stringify(s.frames[i - 1].state),
          );
      }
  });
});
