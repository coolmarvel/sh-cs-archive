"use client";

// 당직 두 명 (DB-004). T1 과 T2 사이에 당직표가 있다. 쪽마다 위(좁은 화면은 왼쪽)가 센 수, 아래(오른쪽)가 고칠 줄이다.
// 파란 구역이 이번에 움직인 쪽, 초록이 당직인 줄과 지켜진 규칙과 빠지지 않는다는 결정, 회색이 쉬는 줄과 세어 둔 수, 보라가 확정 전의 변경,
// 주황이 방금 센 수와 방금 확정한 줄과 화살표와 줄을 붙든 표시, 청록이 누가 읽었고 누가 먼저여야 하는지, 빨강이 기다림과 오류와 깨진 규칙이다.
import { Block, Pill, Wire } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import { NAMES, WANTS, type CallState, type Name, type Who } from "./oncall";

/** 구역 셋 안의 자리. 회의실 예약 그림도 같은 자리를 쓴다 */
export function places(v: StageView) {
  const seat = seats(v);
  const w = v.pick(208, 160);
  const h = v.pick(54, 40);
  const left = v.cx - 92;
  const right = v.cx + 82;
  return {
    w,
    h,
    /** 표의 줄은 좁은 화면에서 조금 낮다 */
    rowH: v.pick(54, 36),
    size: v.pick(21, 14.5),
    small: v.pick(18, 13),
    count: (who: Who): Point =>
      v.pick({ x: seat.at(who).x, y: v.cy - 60 }, { x: left, y: seat.at(who).y + 2 }),
    change: (who: Who): Point =>
      v.pick({ x: seat.at(who).x, y: v.cy + 14 }, { x: right, y: seat.at(who).y + 2 }),
    note: (who: Who): Point =>
      v.pick({ x: seat.at(who).x, y: v.cy + 96 }, { x: right - 14, y: seat.at(who).y + 46 }),
    row: (i: number): Point =>
      v.pick({ x: v.cx, y: v.cy - 60 + i * 74 }, { x: left, y: seat.at("db").y - 12 + i * 47 }),
    db: v.pick({ x: v.cx, y: v.cy + 96 }, { x: right, y: seat.at("db").y + 12 }),
  };
}

/** 읽은 줄에서 센 자리로, 고칠 줄에서 표의 줄로 가는 화살표. row 는 표의 줄 자리다 */
export function flow(v: StageView, who: Who, kind: "read" | "write", row: Point) {
  const at = places(v);
  const dir = who === "T1" ? -1 : 1;
  if (kind === "read")
    return {
      from: v.pick(
        { x: row.x + dir * (at.w / 2 + (dir > 0 ? 13 : 4)), y: row.y },
        { x: row.x - 48, y: row.y + dir * (at.rowH / 2 + 5) },
      ),
      to: v.pick(
        { x: at.count(who).x - dir * (at.w / 2 + (dir < 0 ? 16 : 6)), y: at.count(who).y },
        { x: row.x - 48, y: at.count(who).y - dir * (at.h / 2 + 6) },
      ),
    };
  const from = at.change(who);
  return {
    from: v.pick(
      { x: from.x - dir * (at.w / 2 + (dir < 0 ? 13 : 4)), y: from.y },
      { x: from.x + 70, y: from.y - dir * (at.h / 2 + 5) },
    ),
    // 좁은 화면에서는 구역 이름을 피해 오른쪽으로 오르내리다가 꺾는다
    bend: v.narrow ? [{ x: from.x + 70, y: row.y }] : undefined,
    to: v.pick(
      {
        x: row.x + dir * (at.w / 2 + (dir > 0 ? 15 : 6)),
        y: row.y + Math.sign(from.y - row.y) * 10,
      },
      { x: row.x + at.w / 2 + 14, y: row.y },
    ),
  };
}

/** watched 가 false 면 누가 읽었고 누가 먼저여야 하는지를 적지 않는다 */
export function drawCall(s: CallState, v: StageView, ko: boolean, watched = true) {
  const at = places(v);
  const counting = (s.did === "count" || s.did === "again") && s.actor !== null;
  const committing =
    s.did === "commit" && s.actor !== null && s.sides[s.actor].phase === "done" ? s.actor : null;
  const row = (name: Name, i: number) => {
    const on = s.rows[name] === 1;
    const now = committing !== null && WANTS[committing] === name;
    return (
      <Block
        key={`row-${name}`}
        x={at.row(i).x}
        y={at.row(i).y}
        w={at.w}
        h={at.rowH}
        size={at.size}
        mono={false}
        tone={now ? "focus" : on ? "done" : "idle"}
        lift={now}
        label={ko ? `${name} ${on ? "당직" : "쉼"}` : `${name} ${on ? "on call" : "off"}`}
      />
    );
  };
  const note = (w: Who): { tone: Exclude<Tone, "ghost" | "dark">; text: string } | null => {
    const { phase } = s.sides[w];
    const first = s.order.find(([, b]) => b === w)?.[0];
    // 상대가 확정하면 줄이 풀리니 더는 기다리지 않는다
    if (phase === "wait")
      return committing === null ? { tone: "danger", text: ko ? "기다린다" : "waits" } : null;
    if (phase === "failed") {
      const code = s.guard === "share" ? 1213 : 40001;
      return { tone: "danger", text: ko ? `오류 ${code}` : `error ${code}` };
    }
    if (phase === "stays")
      return { tone: "done", text: ko ? `${WANTS[w]} 는 남는다` : `${WANTS[w]} stays` };
    if (watched && first !== undefined)
      return {
        tone: s.order.length > 1 ? "danger" : "teal",
        text: ko
          ? `${first} ${first === "T1" ? "이" : "가"} 먼저여야 함`
          : `${first} must come first`,
      };
    return null;
  };
  const side = (w: Who) => {
    const d = s.sides[w];
    const now = s.actor === w;
    const told = note(w);
    const over = d.phase === "done" || d.phase === "failed";
    const fresh = now && counting && d.count !== null;
    return [
      <Block
        key={`count-${w}`}
        x={at.count(w).x}
        y={at.count(w).y}
        w={at.w}
        h={at.h}
        size={at.size}
        mono={false}
        tone={d.count === null ? "ghost" : fresh ? "focus" : "idle"}
        lift={fresh}
        dim={over || d.phase === "stays"}
        label={
          d.count === null
            ? ko
              ? "센 당직"
              : "count"
            : ko
              ? `센 당직 ${d.count}명`
              : `counted ${d.count}`
        }
      />,
      <Block
        key={`change-${w}`}
        x={at.change(w).x}
        y={at.change(w).y}
        w={at.w}
        h={at.h}
        size={at.size}
        mono={false}
        tone={
          !d.change
            ? "ghost"
            : d.phase === "draft"
              ? "violet"
              : d.phase === "failed"
                ? "danger"
                : "idle"
        }
        lift={now && (s.did === "write" || s.did === "resend")}
        dim={d.change && d.phase === "done"}
        label={d.change ? (ko ? `${WANTS[w]} 쉼` : `${WANTS[w]} off`) : ko ? "고칠 줄" : "change"}
      />,
      told ? (
        <Pill
          key={`note-${w}-${told.text}`}
          x={at.note(w).x}
          y={at.note(w).y}
          size={at.small}
          tone={told.tone}
          text={told.text}
        />
      ) : null,
    ];
  };
  const holders = [...new Set(s.held.map((h) => h.who))];
  const names = holders.join(", ");
  const heldText = ko ? `붙든 쪽: ${names}` : `held by ${names}`;
  // 화살표는 지금 당직인 줄에서 나온다. 좁은 화면의 T2 는 아래에 있어 아랫줄에서 나온다
  const seen = Math.max(
    0,
    NAMES.findIndex((n) => s.rows[n] === 1),
  );
  const reading = watched && s.guard === "watch" && !s.over ? s.readers : [];
  const wire =
    counting && s.actor !== null && s.sides[s.actor].phase === "counted"
      ? flow(v, s.actor, "read", at.row(v.narrow && s.actor === "T2" ? 1 : seen))
      : committing !== null && s.sides[committing].change
        ? flow(v, committing, "write", at.row(NAMES.indexOf(WANTS[committing])))
        : null;
  return (
    <>
      {drawSeats(
        v,
        {
          T1: ko ? "T1: kim 을 빼려 한다" : "T1 wants kim off",
          db: ko ? "데이터베이스: 당직표" : "Database: on-call table",
          T2: ko ? "T2: lee 를 빼려 한다" : "T2 wants lee off",
        },
        s.actor ? { [s.actor]: "active" } : {},
      )}
      {NAMES.map(row)}
      {side("T1")}
      {side("T2")}
      {holders.length ? (
        <Pill
          key={`held-${names}`}
          x={at.db.x}
          y={at.db.y}
          size={at.small}
          tone="focus"
          text={heldText}
        />
      ) : null}
      {reading.length ? (
        <Pill
          key={`read-${reading.join()}`}
          x={at.db.x}
          y={at.db.y}
          size={at.small}
          tone="teal"
          text={ko ? `읽은 쪽: ${reading.join(", ")}` : `read by ${reading.join(", ")}`}
        />
      ) : null}
      {s.over ? (
        <Pill
          key="result"
          x={at.db.x}
          y={at.db.y}
          size={at.small}
          tone={s.onCall > 0 ? "done" : "danger"}
          text={ko ? `당직 ${s.onCall}명` : `${s.onCall} on call`}
        />
      ) : null}
      {wire ? (
        <Wire
          key={`${s.actor}-${s.did}-${s.onCall}`}
          from={wire.from}
          bend={wire.bend}
          to={wire.to}
          tone="focus"
          active
          arrow
        />
      ) : null}
    </>
  );
}
