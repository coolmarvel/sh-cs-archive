"use client";

// 불변식: 있다면 이 안에 있다 (DSA-007). 띠가 lo 와 hi 사이, 곧 약속의 구간이다. 주황은 이번 바퀴에 본 칸이다.
// 끝나지 않거나 한 칸을 남기고 멈추면 띠와 알약이 빨강이 된다. 약속의 말은 그때도 맞으므로 그대로 파랑이다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { VALUES, describe, scenarios, type PromiseState } from "./frames";

function draw(s: PromiseState, v: StageView, ko: boolean) {
  const gap = v.pick(104, 45);
  const cell = { w: gap - v.pick(8, 4), h: v.pick(88, 54) };
  const y = v.pick(262, 224);
  const x = (i: number) => spread(v.cx, VALUES.length, gap, i);
  const same = s.lo === s.hi;
  const bad = (s.way === "stuck" && s.round > 3) || (s.way === "early" && s.answer === -1);
  const inside = (i: number) => i >= s.lo && i <= s.hi;
  const tone = (i: number): Tone => {
    if (s.answer === i) return "done";
    if (s.way === "early" && s.answer === -1 && VALUES[i] === s.key) return "danger";
    if (i === s.mid) return "focus";
    return inside(i) ? "active" : "idle";
  };
  const under = y + cell.h / 2 + v.pick(48, 38);
  return (
    <>
      <Say
        key="promise"
        x={v.cx}
        y={v.pick(74, 66)}
        size={v.pick(24, 14)}
        text={
          ko
            ? `찾는 값 ${s.key}: 있다면 lo 와 hi 사이에 있다`
            : `if ${s.key} exists, it is between lo and hi`
        }
        tone="active"
      />
      <Zone
        key="range"
        x={(x(s.lo) + x(s.hi)) / 2}
        y={y}
        w={gap * (s.hi - s.lo + 1) + v.pick(10, 5)}
        h={cell.h + v.pick(30, 20)}
        tone={bad ? "danger" : s.answer !== null && s.answer >= 0 ? "done" : "active"}
        on
      />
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
          dim={!inside(i) && i !== s.mid}
          lift={i === s.mid || s.answer === i}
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
      {s.mid !== null ? (
        <Pointer
          key="mid"
          x={x(s.mid)}
          y={y - cell.h / 2 - v.pick(24, 17)}
          side="above"
          label={`mid ${s.mid}`}
          size={v.pick(20, 14)}
          tone="focus"
        />
      ) : null}
      <Pointer
        key="lo"
        x={x(s.lo)}
        y={under}
        label={same ? `lo hi ${s.lo}` : `lo ${s.lo}`}
        size={v.pick(20, 12)}
        tone="violet"
      />
      {same ? null : (
        <Pointer
          key="hi"
          x={x(s.hi)}
          y={under}
          label={`hi ${s.hi}`}
          size={v.pick(20, 12)}
          tone="violet"
        />
      )}
      <Pill
        key="round"
        x={v.cx}
        y={v.pick(470, 396)}
        text={
          s.answer !== null && s.answer >= 0
            ? ko
              ? `${s.round}바퀴, ${s.answer}번에서 찾음`
              : `round ${s.round}, found at ${s.answer}`
            : s.answer === -1
              ? ko
                ? "없다고 답함"
                : "says it is missing"
              : s.round === 0
                ? ko
                  ? "시작"
                  : "start"
                : ko
                  ? `${s.round.toLocaleString("en-US")}바퀴`
                  : `round ${s.round.toLocaleString("en-US")}`
        }
        size={v.pick(22, 15)}
        tone={bad ? "danger" : s.answer !== null ? "done" : "idle"}
      />
    </>
  );
}

export function BinarySearchInvariantScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "lo 와 hi 가 지키는 약속" : "The promise that lo and hi keep"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
