// 모든 장면의 모든 단계에 놓인 물건을 본다. 그리지 않고 목록만 보므로 빠르다.
// 한 단계 안에서 둘이 같은 key 를 쓰면 처음 그림은 멀쩡하지만 단계를 넘길 때 앞의 물건이 남아 겹친다
// (v1.72.0 의 LSN 장면). 영어 장면의 물건에 한글이 남으면 안 된다.
// 장면 안에서 만든 부품은 무대가 함수로 부른다(stage.tsx 의 flatten). 훅을 쓰면 여기서 오류가 난다.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { scene } from "@/components/stage";
import { flatten } from "@/components/stage/stage";
import { VIEWS } from "@/components/stage/view";

const ROOT = join(process.cwd(), "src", "animations");
const names = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, "scene.tsx")));
// 하나씩 기다리지 않고 한꺼번에 불러온다
const files = await Promise.all(
  names.map((name) => import(`./${name}/scene.tsx`) as Promise<{ default: Drawn }>),
);
type Drawn = ReturnType<typeof scene<unknown>>;
const scenes = names.map((name, i) => ({ name, ...files[i].default.parts }));
/** 한글 자체가 보기인 곳: 글자의 바이트, 문자 집합 */
const SAMPLES = ["가", "안녕"];
const foreign = (value: unknown) =>
  (JSON.stringify(value).match(/[가-힣]+/g) ?? []).filter((word) => !SAMPLES.includes(word));

it.each(scenes)("장면 $name: key 가 겹치지 않고 영어 화면에 한글이 없다", (parts) => {
  const { title, scenarios, draw } = parts;
  const wrong: string[] = [];
  let drawn = 0;
  for (const locale of ["ko", "en"] as const)
    for (const { label, frames } of scenarios(locale))
      for (const [i, { state, caption }] of frames.entries())
        for (const view of VIEWS) {
          const actors = flatten(draw(state, view, locale === "ko"), view);
          const keys = actors.map((actor) => actor.key);
          const twins = keys.filter((key, at) => keys.indexOf(key) !== at);
          const where = `${label} ${i} ${view.narrow ? "좁은" : "넓은"} 화면`;
          wrong.push(...twins.map((key) => `${where}: 같은 key ${key}`));
          if (locale === "en")
            for (const word of foreign([
              title.en,
              label,
              caption,
              actors.map(({ el }) => el.props),
            ]))
              wrong.push(`${where}: 영어 화면의 한글 ${word}`);
          drawn += actors.length;
        }
  expect(drawn).toBeGreaterThan(0);
  expect(wrong).toEqual([]);
});
