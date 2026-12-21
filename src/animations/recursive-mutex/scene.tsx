"use client";

// 뮤텍스 종류 장면 (레슨 recursive-mutex). 위 가운데에 뮤텍스 m 의 카드(종류, 주인, 잠근 횟수), 아래 양옆에 T1 과 T2.
// 스레드 아래에는 마지막으로 부른 함수와 돌려받은 값(0 은 초록, 오류와 돌아오지 않음은 빨강)을 적는다.
// 이 단계에 부른 스레드에서 m 으로 선이 흐르고, 바뀐 칸은 카드에서 주황색으로 칠한다. 잠근 횟수는 재귀 종류만 세므로 다른 종류는 - 로 둔다.
import {
  Block,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  cardHeight,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type RelockState, type Who } from "./frames";

const WHO: readonly Who[] = ["T1", "T2"];

function resultText(s: RelockState, w: Who, ko: boolean): string | null {
  const c = s.last[w];
  if (!c) return null;
  if (c.result !== null) return c.result;
  if (s.stuckFor > 0)
    return ko ? `${s.stuckFor} 초째 돌아오지 않음` : `No return after ${s.stuckFor} s`;
  return ko ? "돌아오지 않음" : "No return";
}

function actors(s: RelockState, v: StageView, ko: boolean) {
  const cardSize = v.pick(20, 14);
  const cardW = v.pick(320, 220);
  const cardH = cardHeight(3, cardSize, true);
  const bw = v.pick(96, 64);
  const bh = v.pick(72, 52);
  const size = v.pick(22, 16);
  const callSize = v.pick(18, 13);
  const pillSize = v.pick(17, 12);
  const pillH = pillSize * 1.75;
  const wireGap = v.pick(64, 44);
  const gap1 = v.pick(22, 14);
  const gap2 = v.pick(12, 8);
  const total = cardH + wireGap + bh + gap1 + callSize + gap2 + pillH;
  const top = (v.h - total) / 2;
  const cardY = top + cardH / 2;
  const by = top + cardH + wireGap + bh / 2;
  const callY = by + bh / 2 + gap1 + callSize / 2;
  const pillY = callY + callSize / 2 + gap2 + pillH / 2;
  const dx = v.pick(230, 100);
  const xOf = (w: Who) => (w === "T1" ? v.cx - dx : v.cx + dx);

  const toneOf = (w: Who): Tone => {
    if (s.stuck && s.owner === w) return "danger";
    if (s.owner === w) return "active";
    return "idle";
  };
  const rows = [
    { name: ko ? "종류" : "type", value: s.kind },
    {
      name: ko ? "주인" : "owner",
      value: s.owner ?? "-",
      tone: s.changed.includes("owner") ? ("focus" as const) : undefined,
    },
    {
      name: ko ? "횟수" : "count",
      value: s.kind === "RECURSIVE" ? String(s.count) : "-",
      tone: s.changed.includes("count") ? ("focus" as const) : undefined,
    },
  ];

  return (
    <>
      {s.turn ? (
        <Wire
          key={`wire-${s.turn}`}
          from={{ x: xOf(s.turn), y: by - bh / 2 - v.pick(12, 8) }}
          to={{
            x: v.cx + (s.turn === "T1" ? -1 : 1) * v.pick(70, 40),
            y: cardY + cardH / 2 + v.pick(8, 6),
          }}
          active
          arrow
          tone={s.last[s.turn]?.result === "0" ? "active" : "danger"}
        />
      ) : null}
      <Card
        key="mutex"
        x={v.cx}
        y={cardY}
        w={cardW}
        rows={rows}
        title="m"
        size={cardSize}
        tone={s.owner ? "violet" : "dark"}
        depth={v.pick(12, 8)}
      />
      {WHO.flatMap((w) => {
        const c = s.last[w];
        const text = resultText(s, w, ko);
        return [
          <Block
            key={`th-${w}`}
            x={xOf(w)}
            y={by}
            w={bw}
            h={bh}
            depth={v.pick(12, 8)}
            tone={toneOf(w)}
            lift={s.turn === w}
            label={w}
            size={size}
          />,
          c ? (
            <Say key={`call-${w}`} x={xOf(w)} y={callY} text={`${c.op}(m)`} size={callSize} mono />
          ) : null,
          text ? (
            <Pill
              key={`res-${w}`}
              x={xOf(w)}
              y={pillY}
              text={text}
              tone={c?.result === "0" ? "done" : "danger"}
              size={pillSize}
              mono={c?.result !== null}
            />
          ) : null,
        ];
      })}
    </>
  );
}

export function RecursiveMutexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 스레드가 다시 잠그면" : "When the owner locks again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RelockState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
