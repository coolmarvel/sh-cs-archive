"use client";

// "이 아카이브 읽는 법" 의 예제 장면: 수를 차례로 더하기. 위는 더할 수, 아래의 보라 상자는 지금까지의 합이다.
// 회색은 아직 더하지 않은 수, 주황은 지금 더하는 수, 초록은 더한 수다.
import { Block, Pointer, ScenePlayer, Wire, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type SumState } from "./frames";

/** 더한 수를 식으로: 3 + 1 - 4 */
const formula = (values: readonly number[]) =>
  values.map((v, i) => (i === 0 ? String(v) : v < 0 ? `- ${-v}` : `+ ${v}`)).join(" ");

function draw(s: SumState, v: StageView, ko: boolean) {
  const box = v.pick(104, 58);
  const x = (i: number) => spread(v.cx, s.values.length, v.pick(140, 72), i);
  const top = v.pick(190, 162);
  const total = { y: v.pick(404, 340), w: v.pick(380, 250), h: v.pick(116, 92) };
  const finished = s.at === null && s.added > 0;
  return (
    <>
      {s.at !== null ? (
        <Wire
          key="into"
          from={{ x: x(s.at), y: top + box / 2 + v.pick(12, 8) }}
          to={{ x: v.cx, y: total.y - total.h / 2 - v.pick(12, 8) }}
          tone="focus"
          active
          arrow
        />
      ) : null}
      {s.values.map((value, i) => (
        <Block
          key={`n${i}`}
          x={x(i)}
          y={top}
          w={box}
          h={box}
          depth={v.pick(12, 7)}
          size={v.pick(36, 22)}
          label={String(value)}
          tone={i === s.at ? "focus" : i < s.added ? "done" : "idle"}
          lift={i === s.at}
        />
      ))}
      {s.at !== null ? (
        <Pointer
          key="now"
          x={x(s.at)}
          y={top - box / 2 - v.pick(20, 14)}
          side="above"
          label={ko ? "지금" : "now"}
          mono={false}
          size={v.pick(20, 14)}
          tone="focus"
        />
      ) : null}
      <Block
        key="sum"
        x={v.cx}
        y={total.y}
        w={total.w}
        h={total.h}
        size={v.pick(40, 26)}
        label={`${ko ? "합" : "sum"} ${s.sum}`}
        sub={s.added > 0 ? formula(s.values.slice(0, s.added)) : undefined}
        mono={false}
        tone={finished ? "done" : "violet"}
        lift={finished}
      />
    </>
  );
}

export function ArraySumScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "수를 차례로 더하기" : "Adding numbers one by one"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
