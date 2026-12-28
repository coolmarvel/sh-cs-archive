"use client";

// 가운데를 구하다 넘친다 (DSA-007). 가로 선이 그 정수가 담을 수 있는 수의 줄이고, 아래로 도는 선이 넘쳤을 때 이어지는 길이다.
// 보라는 두 수, 주황은 가는 중, 빨강은 틀린 값, 초록은 맞는 가운데다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  comma,
  describe,
  mark,
  maxOf,
  minOf,
  results,
  scenarios,
  type OverflowState,
} from "./frames";

function draw(s: OverflowState, v: StageView, ko: boolean) {
  const r = results(s.bits);
  const min = minOf(s.bits);
  const max = maxOf(s.bits);
  const leftX = v.pick(110, 52);
  const rightX = v.pick(850, 348);
  const y = v.pick(286, 238);
  const x = (n: number) => leftX + ((n - min) / (max - min)) * (rightX - leftX);
  const now = mark(s);
  const tone: Tone = (
    { start: "violet", reach: "focus", wrapped: "danger", halved: "danger", safe: "done" } as const
  )[s.step];
  const went = s.step === "wrapped" || s.step === "halved";
  const loop = y + v.pick(96, 76);
  const box = { w: v.pick(250, 152), h: v.pick(74, 52) };
  const formula = {
    start: "(lo + hi) / 2 = ?",
    reach: "lo + hi = ?",
    wrapped: `lo + hi = ${comma(r.sum)}`,
    halved: `(lo + hi) / 2 = ${comma(r.bad)}`,
    safe: `lo + (hi - lo) / 2 = ${comma(r.good)}`,
  }[s.step];
  return (
    <>
      {(["lo", "hi"] as const).map((name, i) => (
        <Block
          key={name}
          x={v.cx + (i ? 1 : -1) * v.pick(144, 84)}
          y={v.pick(92, 82)}
          {...box}
          depth={v.pick(8, 5)}
          size={v.pick(24, 15)}
          label={comma(r[name])}
          sub={name}
          tone="violet"
        />
      ))}
      <Wire key="line" from={{ x: leftX, y }} to={{ x: rightX, y }} tone="idle" />
      <Wire
        key="loop"
        from={{ x: rightX, y: y + v.pick(44, 36) }}
        bend={[
          { x: rightX, y: loop },
          { x: leftX, y: loop },
        ]}
        to={{ x: leftX, y: y + v.pick(44, 36) }}
        tone={went ? "danger" : "idle"}
        active={went}
        dim={!went}
        arrow
      />
      {[min, 0, max].map((n) => (
        <Say
          key={`tick${n}`}
          x={x(n)}
          y={y + v.pick(26, 21)}
          size={v.pick(18, 12)}
          mono
          text={
            s.bits === 8 || n === 0
              ? String(n)
              : ko
                ? n < 0
                  ? "약 -21억"
                  : "약 21억"
                : n < 0
                  ? "-2.1 billion"
                  : "2.1 billion"
          }
          dim
        />
      ))}
      <Say
        key="after"
        x={v.cx}
        y={loop - v.pick(20, 16)}
        size={v.pick(20, 13)}
        text={
          s.bits === 8
            ? ko
              ? "127 다음은 -128"
              : "after 127 comes -128"
            : ko
              ? "가장 큰 수 다음은 가장 작은 수"
              : "after the largest comes the smallest"
        }
        tone={went ? "danger" : undefined}
        dim={!went}
      />
      <Pointer
        key="now"
        x={x(now)}
        y={y - v.pick(8, 6)}
        side="above"
        label={comma(now)}
        size={v.pick(24, 14)}
        tone={tone}
      />
      <Pill
        key="formula"
        x={v.cx}
        y={v.pick(466, 392)}
        text={formula}
        size={v.pick(24, 15)}
        mono
        tone={tone}
      />
    </>
  );
}

export function MidpointOverflowScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "정해진 크기를 넘은 합" : "A sum that does not fit"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
