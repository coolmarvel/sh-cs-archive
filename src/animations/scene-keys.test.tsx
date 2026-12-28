// 한 단계의 물건들은 key 가 모두 달라야 한다. 둘이 같은 key 를 쓰면 처음 그림은 멀쩡하지만 단계를 넘길 때 앞의 물건이
// 남아 겹친다(v1.72.0 의 LSN 장면). 단계마다 새로 그리는 미리 보기에서는 보이지 않으므로 모든 장면의 key 를 여기서 센다.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { Scenario, StageView } from "@/components/stage";
import { flattenActors } from "@/components/stage/stage";
import { NARROW_VIEW, WIDE_VIEW } from "@/components/stage/view";
import { LocaleProvider } from "@/lib/i18n/locale-context";

const seen = vi.hoisted(() => ({ twins: [] as string[], drawn: 0 }));

/** 재생기 대신, 모든 단계를 두 캔버스로 그려 key 만 세는 대역 */
function CountKeys({
  scenarios,
  children,
}: {
  scenarios: readonly Scenario<unknown>[];
  children: (state: unknown, view: StageView) => ReactNode;
}) {
  for (const scenario of scenarios)
    for (const [i, frame] of scenario.frames.entries())
      for (const view of [WIDE_VIEW, NARROW_VIEW]) {
        const keys = flattenActors(children(frame.state, view)).map((actor) => actor.key);
        seen.drawn += 1;
        for (const key of new Set(keys.filter((k, at) => keys.indexOf(k) !== at)))
          seen.twins.push(`${scenario.label} ${i} ${view.narrow ? "좁은" : "넓은"} 화면: ${key}`);
      }
  return null;
}

vi.mock("@/components/stage", async (original) => ({
  ...(await original<typeof import("@/components/stage")>()),
  ScenePlayer: CountKeys,
}));

const ROOT = join(process.cwd(), "src", "animations");
const names = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, "scene.tsx")));
// 하나씩 기다리지 않고 한꺼번에 불러온다
const files = await Promise.all(
  names.map((name) => import(`./${name}/scene.tsx`) as Promise<Record<string, ComponentType>>),
);
// 장면 부품만 고른다. 소문자로 시작하는 것은 이웃 장면이 함께 쓰는 그리기 함수다
const scenes = names.map((name, i) => ({
  name,
  parts: Object.entries(files[i]).flatMap(([key, part]) => (/^[A-Z]/.test(key) ? [part] : [])),
}));

it.each(scenes)("장면 $name: 한 단계 안에서 같은 key 를 쓰는 물건이 없다", ({ parts }) => {
  Object.assign(seen, { twins: [], drawn: 0 });
  for (const locale of ["ko", "en"] as const)
    for (const Scene of parts)
      renderToStaticMarkup(
        <LocaleProvider locale={locale}>
          <Scene />
        </LocaleProvider>,
      );
  expect(seen.drawn).toBeGreaterThan(0);
  expect(seen.twins).toEqual([]);
});
