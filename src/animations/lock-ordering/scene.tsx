"use client";

// 잠금 순서로 순환 대기 깨기 (레슨 lock-ordering).
// 위 줄: 두 스레드 카드(T1, T2). 가운데: 순위 순서로 놓인 잠금 블록(a1, a2 또는 A, B, C)과 순서 화살표. 아래: 결과 알약.
import {
  Block,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type LockOrderState } from "./frames";

function actors(s: LockOrderState, v: StageView, ko: boolean) {
  const cardSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const threadW = v.pick(310, 164);
  const threadH = cardHeight(2, cardSize, true);
  const zoneW = v.pick(740, 366);
  const zoneH = v.pick(164, 152);
  const g1 = v.pick(30, 16);
  const g2 = v.pick(28, 16);
  const total = threadH + g1 + zoneH + g2 + pillH;
  const top = (v.h - total) / 2;

  const row1Y = top + threadH / 2;
  const t1X = v.cx - v.pick(195, 102);
  const t2X = v.cx + v.pick(195, 102);
  const zoneY = top + threadH + g1 + zoneH / 2;
  const pillY = top + threadH + g1 + zoneH + g2 + pillH / 2;

  const count = s.locks.length;
  const lockW = v.pick(count === 2 ? 176 : 150, count === 2 ? 132 : 98);
  const lockH = v.pick(68, 52);
  const lockGap = v.pick(count === 2 ? 290 : 230, count === 2 ? 172 : 116);
  const lockY = zoneY + v.pick(10, 8);

  const lockPos: Record<string, { x: number; y: number }> = {};
  s.locks.forEach((lk, i) => {
    lockPos[lk.id] = { x: spread(v.cx, count, lockGap, i), y: lockY };
  });

  const zoneTitle =
    s.mode === "id-order"
      ? ko
        ? "잠금 순서: 작은 ID -> 큰 ID (a1 < a2)"
        : "Lock order: smaller ID first (a1 < a2)"
      : ko
        ? "계층 순서: A(1) -> B(2) -> C(3)"
        : "Hierarchy order: A(1) -> B(2) -> C(3)";

  return (
    <>
      <Card
        key="card-T1"
        x={t1X}
        y={row1Y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.t1Tone}
        title={s.t1Title}
        rows={[
          { name: ko ? "동작" : "step", value: s.t1Step },
          { name: ko ? "상태" : "state", value: s.t1State, mono: false },
        ]}
      />
      <Card
        key="card-T2"
        x={t2X}
        y={row1Y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.t2Tone}
        title={s.t2Title}
        rows={[
          { name: ko ? "동작" : "step", value: s.t2Step },
          { name: ko ? "상태" : "state", value: s.t2State, mono: false },
        ]}
      />
      <Zone
        key="order-zone"
        x={v.cx}
        y={zoneY}
        w={zoneW}
        h={zoneH}
        label={zoneTitle}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      {s.locks.map((lk) => {
        const p = lockPos[lk.id];
        return (
          <Block
            key={`lock-${lk.id}`}
            x={p.x}
            y={p.y}
            w={lockW}
            h={lockH}
            depth={v.pick(8, 5)}
            tone={lk.tone}
            lift={Boolean(lk.lift)}
            label={`${lk.id} (${lk.rank})`}
            sub={
              lk.owner ? (ko ? `주인 ${lk.owner}` : `own ${lk.owner}`) : ko ? "비어 있음" : "free"
            }
            size={v.pick(16, 12)}
          />
        );
      })}
      {s.mode === "id-order" &&
        s.edges.map((e, idx) => (
          <g key={`wait-${idx}`}>
            <Wire
              from={{ x: t2X - threadW / 2 - v.pick(6, 4), y: row1Y }}
              to={{ x: t1X + threadW / 2 + v.pick(6, 4), y: row1Y }}
              tone={e.tone}
              arrow
            />
            {!v.narrow && e.label && (
              <Say x={v.cx} y={row1Y - 22} text={e.label} tone={e.tone} size={15} />
            )}
          </g>
        ))}
      {s.mode === "partial-break" &&
        s.edges.map((e, idx) => {
          const p1 = lockPos[e.from];
          const p2 = lockPos[e.to];
          if (!p1 || !p2) return null;
          const isSkip = (e.from === "A" && e.to === "C") || (e.from === "C" && e.to === "A");
          if (isSkip) {
            const oy = e.from === "A" ? -lockH / 2 - v.pick(16, 14) : lockH / 2 + v.pick(16, 14);
            return (
              <Wire
                key={`ord-${idx}`}
                from={{ x: p1.x, y: p1.y + oy }}
                to={{ x: p2.x, y: p2.y + oy }}
                tone={e.tone}
                arrow
                broken={Boolean(e.dashed)}
              />
            );
          }
          return (
            <Wire
              key={`ord-${idx}`}
              from={{ x: p1.x + lockW / 2 + 6, y: p1.y }}
              to={{ x: p2.x - lockW / 2 - 6, y: p2.y }}
              tone={e.tone}
              arrow
            />
          );
        })}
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

export function LockOrderingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "잠금 순서로 순환 대기 깨기" : "Breaking circular wait with lock ordering"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
