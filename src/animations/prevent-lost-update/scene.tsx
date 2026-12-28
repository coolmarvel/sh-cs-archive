"use client";

// 갱신 손실을 막는 세 방법 (DB-004). T1 과 T2 사이에 데이터베이스가 있다. 쪽마다 위(좁은 화면은 왼쪽)가 읽은 값, 아래(오른쪽)가 쓸 값이다.
// 파란 구역이 이번에 움직인 쪽, 파란 상자가 보낸 문장, 초록이 확정된 A 와 다 들어간 돈, 회색이 읽어 둔 값과 아직 쓰지 않은 셈과 보내기 전의 문장, 보라가 확정 전에 쓴 값과 고친 줄이 하나라는 표시,
// 주황이 방금 읽거나 확정한 값과 화살표와 줄을 붙든 표시, 빨강이 기다림과 고친 줄이 없다는 표시다.
import { Block, Card, Pill, ScenePlayer, Wire, cardHeight } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { BOTH, PUTS, type Who } from "../lost-update/deposit";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import type { FixState } from "./fix";
import { describe, scenarios } from "./frames";

function draw(s: FixState, v: StageView, ko: boolean) {
  const seat = seats(v);
  const size = v.pick(22, 16);
  const small = v.pick(18, 13);
  const box = { w: v.pick(150, 104), h: v.pick(58, 44) };
  const sum = { w: v.pick(222, 178), h: v.pick(58, 44) };
  const versioned = s.way === "version";
  const cardSize = v.pick(20, 14);
  const cardH = cardHeight(2, cardSize);
  const valueH = versioned ? cardH : box.h;
  // 버전을 함께 적은 카드는 키가 커서 조금 내려 놓는다
  const low = versioned ? 7 : 0;
  const readAt = (w: Who): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy - 58 + low }, { x: v.cx - 118, y: seat.at(w).y + 2 });
  const sumAt = (w: Who | "db"): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy + 28 + low }, { x: v.cx + 50, y: seat.at(w).y - 6 });
  const noteAt = (w: Who | "db"): Point =>
    v.pick({ x: seat.at(w).x, y: v.cy + 102 + low / 2 }, { x: v.cx + 50, y: seat.at(w).y + 42 });
  const db = v.pick({ x: v.cx, y: v.cy - 58 + low }, { x: v.cx - 118, y: seat.at("db").y + 6 });
  const reads = s.did === "read";
  const commits = s.did === "commit";

  const value = (
    key: string,
    at: Point,
    label: string,
    version: number,
    tone: Tone,
    lift: boolean,
    dim = false,
  ) =>
    versioned ? (
      <Card
        key={key}
        x={at.x}
        y={at.y}
        w={box.w}
        size={cardSize}
        tone={tone}
        lift={lift}
        dim={dim}
        rows={[
          { value: label, mono: false },
          { value: ko ? `버전 ${version}` : `version ${version}`, mono: false },
        ]}
      />
    ) : (
      <Block
        key={key}
        x={at.x}
        y={at.y}
        w={box.w}
        h={box.h}
        size={size}
        mono={false}
        tone={tone}
        lift={lift}
        dim={dim}
        label={label}
      />
    );

  const side = (w: Who) => {
    const d = s.sides[w];
    const now = s.actor === w;
    // 상대가 확정하면 줄이 풀리니 더는 기다리지 않는다
    const freed = s.did === "commit" && !now;
    const note =
      d.phase === "wait" && !freed
        ? { tone: "danger" as const, text: ko ? "기다린다" : "waits" }
        : d.phase === "missed"
          ? { tone: "danger" as const, text: ko ? "고친 줄 0" : "0 rows changed" }
          : versioned && d.phase === "draft"
            ? { tone: "violet" as const, text: ko ? "고친 줄 1" : "1 row changed" }
            : null;
    if (s.way === "one") {
      const at = v.pick({ x: seat.at(w).x, y: v.cy - 15 }, { x: v.cx, y: seat.at(w).y + 4 });
      const sent = d.phase !== "idle";
      return [
        <Block
          key={`ask-${w}`}
          x={at.x}
          y={at.y}
          w={sum.w}
          h={sum.h}
          size={size}
          tone={sent ? "active" : "idle"}
          lift={now && s.did === "write"}
          dim={d.phase === "done"}
          label={`A = A + ${PUTS[w]}`}
        />,
        note ? (
          <Pill
            key={`note-${w}`}
            x={at.x}
            y={v.pick(v.cy + 102, seat.at(w).y + 46)}
            size={small}
            tone={note.tone}
            text={note.text}
          />
        ) : null,
      ];
    }
    const tone: Tone =
      d.plan === null
        ? "ghost"
        : d.phase === "draft"
          ? "violet"
          : d.phase === "missed"
            ? "danger"
            : "idle";
    return [
      d.read === null ? (
        <Block
          key={`read-${w}-none`}
          x={readAt(w).x}
          y={readAt(w).y}
          w={box.w}
          h={valueH}
          size={size}
          mono={false}
          tone="ghost"
          label={ko ? "읽은 값" : "read"}
        />
      ) : (
        value(
          `read-${w}`,
          readAt(w),
          ko ? `읽은 A ${d.read.a}` : `read ${d.read.a}`,
          d.read.version,
          now && reads ? "focus" : "idle",
          now && reads,
          d.phase === "done" || d.phase === "missed",
        )
      ),
      <Block
        key={`plan-${w}`}
        x={sumAt(w).x}
        y={sumAt(w).y}
        w={sum.w}
        h={sum.h}
        size={size}
        mono={false}
        tone={tone}
        lift={now && s.did === "write"}
        dim={d.phase === "done"}
        label={
          d.plan === null ? (ko ? "쓸 값" : "to write") : `${d.read!.a} + ${PUTS[w]} = ${d.plan}`
        }
      />,
      note ? (
        <Pill
          key={`note-${w}-${d.phase}`}
          x={noteAt(w).x}
          y={noteAt(w).y}
          size={small}
          tone={note.tone}
          text={note.text}
        />
      ) : null,
    ];
  };

  const line = (): { from: Point; to: Point; bend?: Point[] } | null => {
    const w = s.actor;
    if (w === null || s.sides[w].phase === "wait" || s.way === "one") return null;
    const dir = w === "T1" ? -1 : 1;
    if (reads)
      return {
        from: v.pick(
          { x: db.x + dir * (box.w / 2 + (dir > 0 ? 14 : 4)), y: db.y },
          { x: db.x, y: db.y + dir * (valueH / 2 + 6) },
        ),
        to: v.pick(
          { x: readAt(w).x - dir * (box.w / 2 + (dir < 0 ? 16 : 6)), y: db.y },
          { x: readAt(w).x, y: readAt(w).y - dir * (valueH / 2 + 6) },
        ),
      };
    if (commits)
      return {
        from: v.pick(
          { x: sumAt(w).x - dir * (sum.w / 2 + (dir < 0 ? 14 : 4)), y: sumAt(w).y - 10 },
          { x: sumAt(w).x + 80, y: sumAt(w).y - dir * (sum.h / 2 + 4) },
        ),
        bend: v.narrow ? [{ x: sumAt(w).x + 80, y: db.y }] : undefined,
        to: v.pick(
          { x: db.x + dir * (box.w / 2 + (dir > 0 ? 16 : 6)), y: db.y + 16 },
          { x: db.x + box.w / 2 + 16, y: db.y },
        ),
      };
    return null;
  };
  const wire = line();
  // 한 문장으로 맡기면 셈하는 자리가 데이터베이스 안에 있다
  const working = s.way === "one" && s.holder !== null ? s.sides[s.holder] : null;
  const held =
    s.way === "one" ? noteAt("db") : v.pick(sumAt("db"), { x: v.cx + 50, y: seat.at("db").y - 6 });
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
      {value("db", db, `A ${s.a}`, s.version, commits ? "focus" : "done", commits)}
      {s.way === "one" ? (
        <Block
          key="working"
          x={sumAt("db").x}
          y={sumAt("db").y}
          w={sum.w}
          h={sum.h}
          size={size}
          mono={false}
          tone={working ? "violet" : "ghost"}
          lift={working !== null && s.did === "write" && s.actor === s.holder}
          label={
            working && s.holder
              ? `${working.plan! - PUTS[s.holder]} + ${PUTS[s.holder]} = ${working.plan}`
              : ko
                ? "셈하는 자리"
                : "the sum goes here"
          }
        />
      ) : null}
      {side("T1")}
      {side("T2")}
      {s.holder ? (
        <Pill
          key={`held-${s.holder}`}
          x={held.x}
          y={held.y}
          size={small}
          tone="focus"
          text={ko ? `${s.holder} ${s.holder === "T1" ? "이" : "가"} 붙듦` : `held by ${s.holder}`}
        />
      ) : null}
      {s.result !== null ? (
        <Pill
          key="result"
          x={noteAt("db").x - v.pick(0, 14)}
          y={noteAt("db").y}
          size={small}
          tone={s.result === BOTH ? "done" : "danger"}
          text={ko ? `둘 다 들어가 ${s.result}` : `both are in: ${s.result}`}
        />
      ) : null}
      {wire ? (
        <Wire
          key={`${s.actor}-${s.did}-${s.a}-${s.version}`}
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

export function PreventLostUpdateScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 입금이 모두 들어가게 하는 세 방법" : "Three ways to get both deposits in"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
