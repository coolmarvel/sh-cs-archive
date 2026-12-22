"use client";

// 반대 순서로 잠그면 왜 영원히 멈추나 (레슨 opposite-lock-order).
// 넓은 무대: 위 줄(T1 카드, 잠금 A/B 구역, T2 카드), 아래 줄(기다림 그래프 구역 + 결과 알약).
// 좁은 무대: T1/T2 카드 나란히 -> 잠금 A/B 구역 -> 기다림 그래프 구역 -> 알약.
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
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  scenarios,
  type LockId,
  type OppositeLockState,
  type ThreadStatus,
} from "./frames";

function statusLabel(st: ThreadStatus, ko: boolean): string {
  if (st === "wait") return ko ? "잠듦(대기)" : "sleeping";
  if (st === "run") return ko ? "실행" : "running";
  if (st === "done") return ko ? "끝" : "done";
  return ko ? "준비" : "ready";
}

function threadTone(st: ThreadStatus, active: boolean, cycle: boolean): Tone {
  if (cycle && st === "wait") return "danger";
  if (st === "wait") return "focus";
  if (st === "done") return "done";
  if (active) return "active";
  return "idle";
}

function actors(s: OppositeLockState, v: StageView, ko: boolean) {
  const cardSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const threadW = v.pick(250, 178);
  const threadH = cardHeight(2, cardSize, true);
  const lockZoneW = v.pick(236, 366);
  const lockZoneH = v.pick(154, 92);
  const graphW = v.pick(520, 366);
  const graphH = v.pick(136, 108);

  let t1Pos: { x: number; y: number };
  let t2Pos: { x: number; y: number };
  let lockPos: { x: number; y: number };
  let graphPos: { x: number; y: number };
  let pillY: number;

  if (v.narrow) {
    const g = 14;
    const total = threadH + g + lockZoneH + g + graphH + g + pillH;
    const top = (v.h - total) / 2;
    t1Pos = { x: v.cx - 94, y: top + threadH / 2 };
    t2Pos = { x: v.cx + 94, y: top + threadH / 2 };
    lockPos = { x: v.cx, y: top + threadH + g + lockZoneH / 2 };
    graphPos = { x: v.cx, y: top + threadH + g + lockZoneH + g + graphH / 2 };
    pillY = top + threadH + g + lockZoneH + g + graphH + g + pillH / 2;
  } else {
    const row1H = Math.max(threadH, lockZoneH);
    const g1 = 36;
    const g2 = 28;
    const total = row1H + g1 + graphH + g2 + pillH;
    const top = (v.h - total) / 2;
    const row1Y = top + row1H / 2;
    t1Pos = { x: v.cx - 294, y: row1Y };
    lockPos = { x: v.cx, y: row1Y };
    t2Pos = { x: v.cx + 294, y: row1Y };
    graphPos = { x: v.cx, y: top + row1H + g1 + graphH / 2 };
    pillY = top + row1H + g1 + graphH + g2 + pillH / 2;
  }

  const lockW = v.pick(88, 136);
  const lockH = v.pick(66, 46);
  const lockGap = v.pick(106, 166);
  const lockY = lockPos.y + v.pick(14, 12);

  const nodeW = v.pick(92, 74);
  const nodeH = v.pick(44, 34);
  const nodeOffset = v.pick(130, 102);
  const nodeY = graphPos.y + v.pick(12, 10);
  const n1 = { x: graphPos.x - nodeOffset, y: nodeY };
  const n2 = { x: graphPos.x + nodeOffset, y: nodeY };

  const has12 = s.edges.some((e) => e.from === "T1" && e.to === "T2");
  const has21 = s.edges.some((e) => e.from === "T2" && e.to === "T1");

  const pillTone: Tone = s.cycle
    ? "danger"
    : s.t1.status === "done" && s.t2.status === "done"
      ? "done"
      : s.edges.length > 0
        ? "focus"
        : "idle";
  const pillText = s.cycle
    ? ko
      ? `t=${s.timeMs}ms | 교착 상태: T1 <-> T2 고리 닫힘`
      : `t=${s.timeMs}ms | Deadlock: T1 <-> T2 cycle closed`
    : s.t1.status === "done" && s.t2.status === "done"
      ? ko
        ? `t=${s.timeMs}ms | 이번 판은 끝남 (위험 그대로)`
        : `t=${s.timeMs}ms | Done this run (bug remains)`
      : s.edges.length > 0
        ? ko
          ? `t=${s.timeMs}ms | T1 이 T2 의 잠금 B 를 기다림`
          : `t=${s.timeMs}ms | T1 waits for B owned by T2`
        : ko
          ? `t=${s.timeMs}ms | 고리 없음`
          : `t=${s.timeMs}ms | No wait cycle`;

  return (
    <>
      <Zone
        key="lock-zone"
        x={lockPos.x}
        y={lockPos.y}
        w={lockZoneW}
        h={lockZoneH}
        label={ko ? "잠금 A, B" : "Locks A, B"}
        tone={s.cycle ? "danger" : s.changedLock ? "active" : "idle"}
        on={s.cycle || s.changedLock !== null}
      />
      {(["A", "B"] as LockId[]).map((lid, i) => {
        const own = s.owner[lid];
        const tone: Tone = s.cycle
          ? "danger"
          : own === "T1"
            ? "active"
            : own === "T2"
              ? "teal"
              : "ghost";
        return (
          <Block
            key={`lock-${lid}`}
            x={spread(lockPos.x, 2, lockGap, i)}
            y={lockY}
            w={lockW}
            h={lockH}
            depth={v.pick(8, 5)}
            tone={tone}
            lift={s.changedLock === lid}
            label={lid}
            sub={own ? (ko ? `주인 ${own}` : `own ${own}`) : ko ? "비어 있음" : "free"}
            size={v.pick(18, 14)}
          />
        );
      })}
      <Card
        key="card-T1"
        x={t1Pos.x}
        y={t1Pos.y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={threadTone(s.t1.status, s.actor === "T1" || s.actor === "both", s.cycle)}
        lift={s.actor === "T1"}
        title={ko ? "스레드 T1 (A -> B)" : "Thread T1 (A -> B)"}
        rows={[
          {
            name: ko ? "동작" : "step",
            value: s.t1.step,
            tone: s.actor === "T1" ? "focus" : undefined,
          },
          {
            name: ko ? "상태" : "state",
            value: statusLabel(s.t1.status, ko),
            mono: false,
            tone:
              s.t1.status === "wait"
                ? s.cycle
                  ? "danger"
                  : "focus"
                : s.t1.status === "done"
                  ? "done"
                  : undefined,
          },
        ]}
      />
      <Card
        key="card-T2"
        x={t2Pos.x}
        y={t2Pos.y}
        w={threadW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={threadTone(s.t2.status, s.actor === "T2" || s.actor === "both", s.cycle)}
        lift={s.actor === "T2"}
        title={ko ? "스레드 T2 (B -> A)" : "Thread T2 (B -> A)"}
        rows={[
          {
            name: ko ? "동작" : "step",
            value: s.t2.step,
            tone: s.actor === "T2" ? "focus" : undefined,
          },
          {
            name: ko ? "상태" : "state",
            value: statusLabel(s.t2.status, ko),
            mono: false,
            tone:
              s.t2.status === "wait"
                ? s.cycle
                  ? "danger"
                  : "focus"
                : s.t2.status === "done"
                  ? "done"
                  : undefined,
          },
        ]}
      />
      <Zone
        key="graph-zone"
        x={graphPos.x}
        y={graphPos.y}
        w={graphW}
        h={graphH}
        label={ko ? "기다림 관계" : "Who waits for whom"}
        tone={s.cycle ? "danger" : s.edges.length > 0 ? "focus" : "idle"}
        on={s.edges.length > 0}
      />
      <Block
        key="node-T1"
        x={n1.x}
        y={n1.y}
        w={nodeW}
        h={nodeH}
        depth={v.pick(7, 5)}
        tone={s.cycle ? "danger" : s.t1.status === "done" ? "done" : "active"}
        label="T1"
        size={v.pick(16, 13)}
      />
      <Block
        key="node-T2"
        x={n2.x}
        y={n2.y}
        w={nodeW}
        h={nodeH}
        depth={v.pick(7, 5)}
        tone={s.cycle ? "danger" : s.t2.status === "done" ? "done" : "teal"}
        label="T2"
        size={v.pick(16, 13)}
      />
      {has12 && (
        <>
          <Wire
            key="edge-12"
            from={{ x: n1.x + nodeW / 2 + 6, y: n1.y - v.pick(9, 7) }}
            to={{ x: n2.x - nodeW / 2 - 6, y: n2.y - v.pick(9, 7) }}
            tone={s.cycle ? "danger" : "focus"}
            arrow
          />
          <Say
            key="lbl-12"
            x={graphPos.x}
            y={n1.y - v.pick(26, 20)}
            text={ko ? "B 대기" : "wants B"}
            tone={s.cycle ? "danger" : "focus"}
            size={v.pick(15, 12)}
          />
        </>
      )}
      {has21 && (
        <>
          <Wire
            key="edge-21"
            from={{ x: n2.x - nodeW / 2 - 6, y: n2.y + v.pick(9, 7) }}
            to={{ x: n1.x + nodeW / 2 + 6, y: n1.y + v.pick(9, 7) }}
            tone="danger"
            arrow
          />
          <Say
            key="lbl-21"
            x={graphPos.x}
            y={n1.y + v.pick(26, 20)}
            text={ko ? "A 대기" : "wants A"}
            tone="danger"
            size={v.pick(15, 12)}
          />
        </>
      )}
      <Pill key="verdict" x={v.cx} y={pillY} size={pillSize} tone={pillTone} text={pillText} />
    </>
  );
}

export function OppositeLockOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "반대 순서 잠금과 교착 상태" : "Opposite lock order and deadlock"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
