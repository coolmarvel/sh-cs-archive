"use client";

// 두 입금 (DB-004). T1 과 T2 의 구역마다 위(좁은 화면은 왼쪽)가 읽은 값, 아래(오른쪽)가 셈한 값이다.
// 파란 구역이 이번에 움직인 쪽, 초록이 확정된 A 와 다 들어간 돈, 회색이 읽어 둔 값과 아직 쓰지 않은 셈, 보라가 확정 전에 쓴 값,
// 주황이 방금 읽거나 확정한 값과 화살표와 줄을 붙든 표시, 빨강이 기다림과 실패와 사라진 돈이다.
import { Block, Pill, Wire } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import { BOTH, PUTS, type DepositState, type Side, type Who } from "./deposit";

export function drawDeposit(s: DepositState, v: StageView, ko: boolean) {
  const seat = seats(v);
  const readBox = { w: v.pick(150, 104), h: v.pick(58, 44) };
  const planBox = { w: v.pick(222, 178), h: v.pick(58, 44) };
  const size = v.pick(22, 16);
  const readAt = (w: Who): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy - 58 }, { x: v.cx - 118, y: seat.at(w).y - 6 });
  const planAt = (w: Who): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy + 28 }, { x: v.cx + 50, y: seat.at(w).y - 6 });
  const noteAt = (w: Who): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy + 102 }, { x: v.cx + 50, y: seat.at(w).y + 42 });
  const db = v.pick({ x: v.cx, y: v.cy - 58 }, { x: v.cx - 118, y: seat.at("db").y + 6 });
  const heldAt = v.pick({ x: v.cx, y: v.cy + 28 }, { x: v.cx + 50, y: seat.at("db").y - 6 });
  const resultAt = v.pick({ x: v.cx, y: v.cy + 102 }, { x: v.cx + 40, y: seat.at("db").y + 30 });
  const reads = s.did === "read" || s.did === "again";
  const commits = s.did === "commit";

  const plan = (w: Who, d: Side): { tone: Tone; label: string } => {
    if (d.plan === null) return { tone: "ghost", label: ko ? "쓸 값" : "to write" };
    const label = `${d.read} + ${PUTS[w]} = ${d.plan}`;
    if (d.phase === "draft") return { tone: "violet", label };
    if (d.phase === "failed") return { tone: "danger", label };
    return { tone: "idle", label };
  };
  const side = (w: Who) => {
    const d = s.sides[w];
    const p = plan(w, d);
    const now = s.actor === w;
    // 상대가 확정하면 줄이 풀리니 더는 기다리지 않는다
    const freed = commits && !now;
    const at = readAt(w);
    return [
      <Block
        key={`read-${w}`}
        x={at.x}
        y={at.y}
        w={readBox.w}
        h={readBox.h}
        size={size}
        mono={false}
        tone={d.read === null ? "ghost" : now && reads ? "focus" : "idle"}
        lift={now && reads}
        dim={d.phase === "done" || d.phase === "failed"}
        label={
          d.read === null ? (ko ? "읽은 값" : "read") : ko ? `읽은 A ${d.read}` : `read ${d.read}`
        }
      />,
      <Block
        key={`plan-${w}`}
        x={planAt(w).x}
        y={planAt(w).y}
        w={planBox.w}
        h={planBox.h}
        size={size}
        mono={false}
        tone={p.tone}
        lift={now && (s.did === "write" || s.did === "go")}
        dim={d.phase === "done"}
        label={p.label}
      />,
      d.phase === "failed" || (d.phase === "wait" && !freed) ? (
        <Pill
          key={`note-${w}-${d.phase}`}
          x={noteAt(w).x}
          y={noteAt(w).y}
          size={v.pick(18, 13)}
          tone="danger"
          text={
            d.phase === "wait" ? (ko ? "기다린다" : "waits") : ko ? "오류 40001" : "error 40001"
          }
        />
      ) : null,
    ];
  };
  const flow = (w: Who): { from: Point; to: Point; bend?: Point[] } | null => {
    const dir = w === "T1" ? -1 : 1;
    const dbEdge = v.pick(
      { x: db.x + dir * (readBox.w / 2 + (dir > 0 ? 14 : 4)), y: db.y },
      { x: db.x, y: db.y + dir * (readBox.h / 2 + 6) },
    );
    if (reads)
      return {
        from: dbEdge,
        to: v.pick(
          { x: readAt(w).x - dir * (readBox.w / 2 + (dir < 0 ? 16 : 6)), y: db.y },
          { x: readAt(w).x, y: readAt(w).y - dir * (readBox.h / 2 + 6) },
        ),
      };
    if (commits)
      return {
        from: v.pick(
          { x: planAt(w).x - dir * (planBox.w / 2 + (dir < 0 ? 14 : 4)), y: planAt(w).y - 10 },
          { x: planAt(w).x + 75, y: planAt(w).y - dir * (planBox.h / 2 + 4) },
        ),
        // 좁은 화면에서는 구역 이름을 피해 오른쪽으로 내려갔다가 꺾는다
        bend: v.narrow ? [{ x: planAt(w).x + 75, y: db.y }] : undefined,
        to: v.pick(
          { x: db.x + dir * (readBox.w / 2 + (dir > 0 ? 16 : 6)), y: db.y + 16 },
          { x: db.x + readBox.w / 2 + 16, y: db.y },
        ),
      };
    return null;
  };
  const line = s.actor ? flow(s.actor) : null;
  return (
    <>
      {drawSeats(
        v,
        {
          T1: ko ? `T1: ${PUTS.T1} 을 넣는다` : `T1 puts in ${PUTS.T1}`,
          db: ko ? "데이터베이스: 확정된 값" : "Database: committed",
          T2: ko ? `T2: ${PUTS.T2} 을 넣는다` : `T2 puts in ${PUTS.T2}`,
        },
        s.actor ? { [s.actor]: "active" } : {},
      )}
      <Block
        key="db"
        x={db.x}
        y={db.y}
        w={readBox.w}
        h={readBox.h}
        size={v.pick(25, 18)}
        tone={commits ? "focus" : "done"}
        lift={commits}
        label={`A ${s.a}`}
      />
      {side("T1")}
      {side("T2")}
      {s.holder ? (
        <Pill
          key={`held-${s.holder}`}
          x={heldAt.x}
          y={heldAt.y}
          size={v.pick(18, 13)}
          tone="focus"
          text={ko ? `${s.holder} ${s.holder === "T1" ? "이" : "가"} 붙듦` : `held by ${s.holder}`}
        />
      ) : null}
      {s.lost !== null ? (
        <Pill
          key="result"
          x={resultAt.x}
          y={resultAt.y}
          size={v.pick(18, 13)}
          tone={s.lost > 0 ? "danger" : "done"}
          text={
            s.lost > 0
              ? ko
                ? `${s.lost} 이 사라짐`
                : `${s.lost} is lost`
              : ko
                ? `둘 다 들어가 ${BOTH}`
                : `both are in: ${BOTH}`
          }
        />
      ) : null}
      {line ? (
        <Wire
          key={`${s.actor}-${s.did}-${s.a}`}
          from={line.from}
          bend={line.bend}
          to={line.to}
          tone="focus"
          active
          arrow
        />
      ) : null}
    </>
  );
}
