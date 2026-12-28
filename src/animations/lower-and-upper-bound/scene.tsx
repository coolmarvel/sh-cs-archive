"use client";

// 경계 찾기 (DSA-007). 청록 띠는 "아니오" 로 밝혀진 칸, 보라 띠는 "예" 로 밝혀진 칸, 색이 없는 칸은 아직 모르는 칸이다.
// 두 띠가 만나는 자리가 답이고, 초록 이름표가 그 번호를 가리킨다.
import {
  Block,
  Pointer,
  Say,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { VALUES, describe, scenarios, type BoundState } from "./frames";

function draw(s: BoundState, v: StageView, ko: boolean) {
  const n = VALUES.length;
  const gap = v.pick(104, 46);
  const cell = { w: gap - v.pick(8, 4), h: v.pick(88, 54) };
  const y = v.pick(270, 226);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const known = (i: number) => (i < s.lo ? "no" : i >= s.hi ? "yes" : null);
  const tone = (i: number): Tone => {
    if (i === s.mid) return "focus";
    const k = known(i);
    return k === "no" ? "teal" : k === "yes" ? "violet" : "idle";
  };
  const over = s.lo === s.hi;
  const band = (from: number, to: number) => ({
    x: (x(from) + x(to)) / 2,
    w: gap * (to - from + 1) - v.pick(2, 1),
  });
  const labelY = y - cell.h / 2 - v.pick(40, 32);
  return (
    <>
      <Say
        key="ask"
        x={v.cx}
        y={v.pick(78, 72)}
        size={v.pick(26, 17)}
        text={
          s.ask === "atLeast"
            ? ko
              ? `${s.key} 이상인가?`
              : `is it ${s.key} or more?`
            : ko
              ? `${s.key} 보다 큰가?`
              : `is it more than ${s.key}?`
        }
      />
      {s.lo > 0 ? (
        <Zone key="no" {...band(0, s.lo - 1)} y={y} h={cell.h + v.pick(28, 18)} tone="teal" on />
      ) : null}
      {s.hi < n ? (
        <Zone key="yes" {...band(s.hi, n - 1)} y={y} h={cell.h + v.pick(28, 18)} tone="violet" on />
      ) : null}
      {s.lo > 0 ? (
        <Say
          key="no-label"
          x={band(0, s.lo - 1).x}
          y={labelY}
          size={v.pick(20, 14)}
          text={ko ? "아니오" : "no"}
          tone="teal"
        />
      ) : null}
      {s.hi < n ? (
        <Say
          key="yes-label"
          x={band(s.hi, n - 1).x}
          y={labelY}
          size={v.pick(20, 14)}
          text={ko ? "예" : "yes"}
          tone="violet"
        />
      ) : null}
      {VALUES.map((value, i) => (
        <Block
          key={`cell${i}`}
          x={x(i)}
          y={y}
          {...cell}
          depth={v.pick(9, 5)}
          size={v.pick(28, 18)}
          label={String(value)}
          tone={tone(i)}
          lift={i === s.mid}
        />
      ))}
      {VALUES.map((_, i) => (
        <Say
          key={`no${i}`}
          x={x(i)}
          y={y + cell.h / 2 + v.pick(32, 23)}
          size={v.pick(16, 12)}
          mono
          text={String(i)}
          dim
        />
      ))}
      {over ? (
        <Pointer
          key="answer"
          x={s.lo < n ? x(s.lo) : x(n - 1) + gap}
          y={y + cell.h / 2 + v.pick(50, 38)}
          label={ko ? `답 ${s.lo}` : `answer ${s.lo}`}
          mono={false}
          size={v.pick(24, 16)}
          tone="done"
        />
      ) : (
        <Say
          key="unknown"
          x={v.cx}
          y={y + cell.h / 2 + v.pick(98, 78)}
          size={v.pick(20, 14)}
          text={
            ko
              ? `아직 모르는 칸 ${s.hi - s.lo}개`
              : `${s.hi - s.lo} ${s.hi - s.lo === 1 ? "cell" : "cells"} still unknown`
          }
          dim
        />
      )}
    </>
  );
}

export function LowerAndUpperBoundScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "아니오가 예로 바뀌는 자리" : "Where no turns into yes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
