"use client";

// trylock 물러서기와 라이브락 (레슨 trylock-and-livelock).
// 위 줄: T1 카드, 잠금 A/B 구역, T2 카드(좁은 화면은 T1/T2 나란히 + 아래 잠금 구역). 아래: 시각·재시도 카운터 + 결과 알약.
import {
  Block,
  Card,
  Cross,
  Pill,
  ScenePlayer,
  Zone,
  cardHeight,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type TrylockState } from "./frames";

function actors(s: TrylockState, v: StageView, ko: boolean) {
  const cardSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const threadW = v.pick(262, 178);
  const threadH = cardHeight(2, cardSize, true);
  const lockZoneW = v.pick(244, 366);
  const lockZoneH = v.pick(154, 106);
  const statH = v.pick(52, 42);

  let t1Pos: { x: number; y: number };
  let t2Pos: { x: number; y: number };
  let lockPos: { x: number; y: number };
  let statY: number;
  let pillY: number;

  if (v.narrow) {
    const g = 16;
    const total = threadH + g + lockZoneH + g + statH + g + pillH;
    const top = (v.h - total) / 2;
    t1Pos = { x: v.cx - 94, y: top + threadH / 2 };
    t2Pos = { x: v.cx + 94, y: top + threadH / 2 };
    lockPos = { x: v.cx, y: top + threadH + g + lockZoneH / 2 };
    statY = top + threadH + g + lockZoneH + g + statH / 2;
    pillY = top + threadH + g + lockZoneH + g + statH + g + pillH / 2;
  } else {
    const row1H = Math.max(threadH, lockZoneH);
    const g1 = 40;
    const g2 = 28;
    const total = row1H + g1 + statH + g2 + pillH;
    const top = (v.h - total) / 2;
    const row1Y = top + row1H / 2;
    t1Pos = { x: v.cx - 296, y: row1Y };
    lockPos = { x: v.cx, y: row1Y };
    t2Pos = { x: v.cx + 296, y: row1Y };
    statY = top + row1H + g1 + statH / 2;
    pillY = top + row1H + g1 + statH + g2 + pillH / 2;
  }

  const lockW = v.pick(92, 136);
  const lockH = v.pick(66, 50);
  const lockGap = v.pick(110, 166);
  const lockY = lockPos.y + v.pick(14, 12);

  const lockTone = (own: string | null): Tone => {
    if (s.ebusyOn === "both") return "danger";
    if (own === "T1") return "active";
    if (own === "T2") return "teal";
    return "ghost";
  };

  return (
    <>
      <Zone
        key="lock-zone"
        x={lockPos.x}
        y={lockPos.y}
        w={lockZoneW}
        h={lockZoneH}
        label={ko ? "잠금 A, B" : "Locks A, B"}
        tone={s.ebusyOn ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.ebusyOn !== null || s.verdictTone === "done"}
      />
      {(["A", "B"] as const).map((lid, i) => {
        const own = lid === "A" ? s.ownerA : s.ownerB;
        const x = spread(lockPos.x, 2, lockGap, i);
        const showX =
          (lid === "A" && (s.ebusyOn === "T2" || s.ebusyOn === "both")) ||
          (lid === "B" && s.ebusyOn === "both");
        return (
          <Block
            key={`lock-${lid}`}
            x={x}
            y={lockY}
            w={lockW}
            h={lockH}
            depth={v.pick(8, 5)}
            tone={lockTone(own)}
            lift={s.liftedLock === lid}
            label={showX ? "" : lid}
            sub={
              showX
                ? undefined
                : own
                  ? ko
                    ? `주인 ${own}`
                    : `own ${own}`
                  : ko
                    ? "비어 있음"
                    : "free"
            }
            size={v.pick(18, 14)}
          />
        );
      })}
      {(s.ebusyOn === "T2" || s.ebusyOn === "both") && (
        <Cross key="cross-A" x={spread(lockPos.x, 2, lockGap, 0)} y={lockY} r={v.pick(16, 12)} />
      )}
      {s.ebusyOn === "both" && (
        <Cross key="cross-B" x={spread(lockPos.x, 2, lockGap, 1)} y={lockY} r={v.pick(16, 12)} />
      )}
      <Card
        key="card-T1"
        x={t1Pos.x}
        y={t1Pos.y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.t1Tone}
        title={ko ? "스레드 T1" : "Thread T1"}
        rows={[
          { name: ko ? "호출" : "call", value: s.t1Step },
          { name: ko ? "상태" : "state", value: s.t1State, mono: false },
        ]}
      />
      <Card
        key="card-T2"
        x={t2Pos.x}
        y={t2Pos.y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.t2Tone}
        title={ko ? "스레드 T2" : "Thread T2"}
        rows={[
          { name: ko ? "호출" : "call", value: s.t2Step },
          { name: ko ? "상태" : "state", value: s.t2State, mono: false },
        ]}
      />
      <Block
        key="stat-time"
        x={v.cx - v.pick(124, 92)}
        y={statY}
        w={v.pick(204, 162)}
        h={statH}
        depth={v.pick(6, 4)}
        tone="dark"
        label={ko ? `시각: ${s.timeMs} ms` : `Time: ${s.timeMs} ms`}
        size={v.pick(16, 12)}
      />
      <Block
        key="stat-retry"
        x={v.cx + v.pick(124, 92)}
        y={statY}
        w={v.pick(204, 162)}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.retries >= 4 ? "danger" : s.retries > 0 ? "focus" : "dark"}
        label={ko ? `EBUSY 재시도: ${s.retries}회` : `EBUSY retries: ${s.retries}`}
        size={v.pick(16, 12)}
      />
      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function TrylockAndLivelockScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "trylock 물러서기와 라이브락" : "trylock back-off and livelock"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
