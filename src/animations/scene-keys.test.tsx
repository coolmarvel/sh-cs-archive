// 모든 장면의 모든 단계에 놓인 물건을 본다. 그리지 않고 목록만 보므로 빠르다.
// 한 단계 안에서 둘이 같은 key 를 쓰면 처음 그림은 멀쩡하지만 단계를 넘길 때 앞의 물건이 남아 겹친다
// (v1.72.0 의 LSN 장면). 영어 장면의 물건에 한글이 남으면 안 된다.
// 이웃한 두 단계도 견준다. 단계 사이의 움직임은 멈춘 그림의 검사(scripts/scenes/audit.mjs)가 못 보기 때문이다.
// 장면 안에서 만든 부품은 무대가 함수로 부른다(stage.tsx 의 flatten). 훅을 쓰면 여기서 오류가 난다.
// 글자 틀이 풀리지 않은 채 보이는 글도 찾는다. String.raw 안에서 역슬래시 바로 뒤의 ${...} 는 풀리지 않는다.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { Wire, type Point, type StageView, type scene } from "@/components/stage";
import type { Actor } from "@/components/stage/canvas";
import { flatten, solidsOf } from "@/components/stage/stage";
import { VIEWS } from "@/components/stage/view";
import { sampleScenarios } from "@/lib/player/input";

const ROOT = join(process.cwd(), "src", "animations");
const names = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, "scene.tsx")));
// 하나씩 기다리지 않고 한꺼번에 불러온다
const files = await Promise.all(
  names.map((name) => import(`./${name}/scene.tsx`) as Promise<{ default: Drawn }>),
);
type Drawn = ReturnType<typeof scene<unknown>>;
const scenes = names.map((name, i) => ({ name, ...files[i].default.parts }));
/** 한글 자체가 보기인 곳: 글자의 바이트, 문자 집합 */
const SAMPLES = [
  "가",
  "안녕",
  "한",
  "글",
  "똠",
  "방",
  "각",
  "하",
  "돌",
  "아",
  "온",
  "다",
  "돌아온다",
  "뭬",
  "틸",
  "쨈",
  "똠방각하",
  "보고서",
  "안",
  "녕",
  "가나다",
  "나",
  "쏙옙",
  "쏙",
  "옙",
  "싫놂옙",
  "덈뀞",
];
const foreign = (value: unknown) =>
  (JSON.stringify(value).match(/[가-힣]+/g) ?? []).filter((word) => !SAMPLES.includes(word));

/** 풀리지 않은 글자 틀(`${s.link}`)이나 빈 값이 그대로 보이는 글. 셸의 `${HOME}` 과 배열 `${opts[@]}` 는 걸지 않는다 */
const leaks = (value: unknown) =>
  JSON.stringify(value).match(
    /\$\{\w+(?!\[[@*]\])[.([][^}]*\}|\bundefined\b|\bNaN\b|\[object \w+\]/g,
  ) ?? [];

const gap = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);

/** 선의 두 끝이 닿은 물건의 key. 아무것도 겨누지 않으면 null */
function partners({ from, to }: Ends, actors: readonly Actor[], view: StageView) {
  const solids = solidsOf(actors, view);
  return [from, to].map((p) => {
    const near = solids
      .map((s) => ({
        key: actors[s.order].key,
        off: gap(p, {
          x: Math.min(s.x + s.w / 2, Math.max(s.x - s.w / 2, p.x)),
          y: Math.min(s.y + s.h / 2, Math.max(s.y - s.h / 2, p.y)),
        }),
      }))
      .sort((a, b) => a.off - b.off)[0];
    return near && near.off <= view.pick(46, 26) ? near.key : null;
  });
}
interface Ends {
  from: Point;
  to: Point;
}

/** 앞 단계에서 이어지지 않는 움직임 */
function oddMoves(old: readonly Actor[], now: readonly Actor[], view: StageView): string[] {
  const before = new Map(old.map((actor) => [actor.key, actor.el]));
  return now.flatMap(({ key, el }) => {
    const was = before.get(key);
    if (was?.type !== el.type) return [];
    if (el.type === Wire) {
      const a = was.props as Ends;
      const b = el.props as Ends;
      const lean = gap(
        { x: b.from.x - a.from.x, y: b.from.y - a.from.y },
        { x: b.to.x - a.to.x, y: b.to.y - a.to.y },
      );
      // 나란히 미끄러지는 선은 줄에서 줄로 옮겨 가는 화살표다
      if (lean < view.pick(90, 40)) return [];
      const [held, holds] = [partners(a, old, view), partners(b, now, view)];
      const kept = [...held, ...holds].includes(null) || holds.some((one) => held.includes(one));
      return kept ? [] : [`${key} 는 두 끝이 모두 다른 물건으로 갔다. 다른 선이니 key 를 바꾼다`];
    }
    const { via } = el.props as { via?: readonly Point[] };
    const last = was.props as Point & { via?: readonly Point[] };
    if (!via || JSON.stringify(via) === JSON.stringify(last.via) || gap(via[0], last) <= 6)
      return [];
    return [`${key} 의 길(via)이 앞 단계의 자리에서 떠나지 않는다`];
  });
}

it.each(scenes)("장면 $name: key 가 겹치지 않고, 단계가 이어지고, 영어에 한글이 없다", (parts) => {
  const { title, scenarios, input, draw } = parts;
  const wrong: string[] = [];
  let drawn = 0;
  for (const locale of ["ko", "en"] as const)
    for (const { label, frames } of [...scenarios(locale), ...sampleScenarios(input, locale)]) {
      const last = new Map<StageView, Actor[]>();
      for (const [i, { state, caption }] of frames.entries())
        for (const view of VIEWS) {
          const actors = flatten(draw(state, view, locale === "ko"), view);
          const keys = actors.map((actor) => actor.key);
          const twins = keys.filter((key, at) => keys.indexOf(key) !== at);
          const where = `${label} ${i} ${view.narrow ? "좁은" : "넓은"} 화면`;
          wrong.push(...twins.map((key) => `${where}: 같은 key ${key}`));
          const shown = [
            title[locale],
            input?.samples ? "" : label,
            caption,
            actors.map(({ el }) => el.props),
          ];
          wrong.push(...leaks(shown).map((text) => `${where}: 풀리지 않은 글 ${text}`));
          if (locale === "en")
            for (const word of foreign(shown)) wrong.push(`${where}: 영어 화면의 한글 ${word}`);
          if (locale === "ko")
            wrong.push(
              ...oddMoves(last.get(view) ?? [], actors, view).map((m) => `${where}: ${m}`),
            );
          last.set(view, actors);
          drawn += actors.length;
        }
    }
  expect(drawn).toBeGreaterThan(0);
  expect(wrong).toEqual([]);
});
