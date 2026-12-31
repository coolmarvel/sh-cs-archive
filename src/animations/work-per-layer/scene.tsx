"use client";

// 나누어 푸는 일의 걸음을 층마다 더하기 (DSA-011). 한 줄이 한 층이고 조각 하나가 문제 하나다. 조각 안의 수와 길이가 그 문제의
// 크기, 곧 걸음의 수다. 주황은 방금 보인 층, 파랑은 앞의 층, 초록은 답을 정하는 층이다.
import { Bars, Pill, barsHeight, scene, type StageView } from "@/components/stage";
import { input, layersOf, ruling, scenarios, sumOf, type LayerState } from "./frames";

function draw(s: LayerState, v: StageView, ko: boolean) {
  const layers = layersOf(s.split, s.solve);
  const rules = ruling(s.split, s.solve);
  const bar = { h: v.pick(58, 42), gap: v.pick(28, 24) };
  const top = v.pick(84, 74);
  const open = layers.slice(0, s.shown);
  return (
    <>
      <Bars
        id="layer"
        top={top}
        {...bar}
        size={v.pick(21, 13.5)}
        full={Math.max(...layers.map((layer) => layer.work))}
        widest={{ name: ko ? "4층" : "layer 4", note: "64" }}
        rows={layers.map(({ count, size, work }, i) => {
          const seen = i < s.shown;
          const decides = rules === "all" || (rules === "top" ? i === 0 : i === layers.length - 1);
          const tone = s.done
            ? decides
              ? ("done" as const)
              : ("active" as const)
            : i >= s.shown - s.fresh
              ? ("focus" as const)
              : ("active" as const);
          return {
            id: String(i),
            name: ko ? `${i + 1}층` : `layer ${i + 1}`,
            dim: !seen,
            note: seen ? String(work) : "",
            parts: seen
              ? Array.from({ length: count }, (_, k) => ({
                  id: String(k),
                  size,
                  tone,
                  label: String(size),
                }))
              : [],
          };
        })}
      />
      <Pill
        key="sum"
        x={v.cx}
        y={top + barsHeight(layers.length, bar.h, bar.gap) + v.pick(62, 48)}
        text={
          open.length > 1
            ? `${open.map((layer) => layer.work).join(" + ")} = ${sumOf(open)}`
            : String(sumOf(open))
        }
        size={v.pick(24, 16)}
        tone={s.done ? "done" : "focus"}
      />
    </>
  );
}

export default scene(
  {
    ko: "나누어 푸는 일의 걸음을 층마다 더하기",
    en: "Adding up a divided problem, layer by layer",
  },
  { scenarios, input },
  draw,
);
