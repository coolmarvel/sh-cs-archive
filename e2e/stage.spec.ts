import { expect, test as base, type Page } from "@playwright/test";
import { BENCH_URL } from "../playwright.config";
import { E2E_SCOPE, sceneOf } from "./scope";

// 장면의 그림 검사 (DESIGN.md 17.4, ADR-0022). 사이트의 쪽을 열지 않고 시험대(scripts/scenes)에서 장면만 그려 잰다.
// 모든 장면, 두 언어, 모든 시나리오, 모든 단계에서: 글자가 겹치거나 가려지거나 상자를 넘지 않고, 화살표가 물건에
// 묻히지 않고, 그림이 가장자리에 닿지 않고 가운데에 있다. 무엇을 재는지는 scripts/scenes/audit.mjs.
// desktop 은 넓은 캔버스, mobile 은 좁은 캔버스를 맡는다. 쪽에 놓인 재생기의 크기와 설명은 smoke.spec.ts 가 본다.
// 레슨 글에서 장면을 스스로 찾으므로 레슨을 더해도 이 파일은 고치지 않는다.

declare global {
  interface Window {
    bench: {
      audit: (
        name: string,
        locale: string,
        wide: boolean,
      ) => Promise<{ steps: number; problems: string[] }>;
    };
  }
}

/** 일꾼마다 시험대를 한 번만 연다 */
const test = base.extend<object, { bench: Page }>({
  bench: [
    async ({ browser }, provide) => {
      const page = await browser.newPage({
        viewport: { width: 1000, height: 600 },
        reducedMotion: "reduce",
      });
      await page.goto(BENCH_URL);
      await page.waitForFunction(() => window.bench);
      await provide(page);
      await page.close();
    },
    { scope: "worker" },
  ],
});

const scenes = new Set(
  E2E_SCOPE.lessons.flatMap(({ topic, lesson }) => sceneOf(topic.id, lesson.slug) ?? []),
);
for (const name of scenes)
  test(`장면 그림: ${name}`, async ({ bench, isMobile }) => {
    for (const locale of ["ko", "en"] as const) {
      const { steps, problems } = await bench.evaluate(
        ([scene, lang, wide]) => window.bench.audit(scene, lang, wide),
        [name, locale, !isMobile] as const,
      );
      expect(problems, locale).toEqual([]);
      expect(steps).toBeGreaterThan(0);
    }
  });
