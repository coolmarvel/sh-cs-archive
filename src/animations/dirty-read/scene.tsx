"use client";

// 더티 읽기와 더티 쓰기 (DB-004). T1 과 T2 사이에 데이터베이스가 있다. 파란 구역이 이번에 움직인 쪽, 보라가 확정 전 값,
// 초록이 확정된 값과 맞는 결정, 주황이 읽어 간 값과 화살표와 줄을 붙든 표시, 빨강이 버려진 값과 틀린 결정이다.
import { Block, Cross, Pill, ScenePlayer, Wire } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import { ASKED, OTHER, describe, scenarios, type DirtyState } from "./frames";

function draw(s: DirtyState, v: StageView, ko: boolean) {
  const seat = seats(v);
  const w = v.pick(150, 128);
  const h = v.pick(68, 52);
  // 확정 전 값에서 T2 로 곧장 가는 화살표가 확정된 값 옆을 지나가도록, 데이터베이스의 A 만 비켜 놓는다
  const t1 = v.pick(
    { x: seat.at("T1").x, y: v.cy + 20 },
    { x: v.cx - 100, y: seat.at("T1").y + 12 },
  );
  const db = v.pick({ x: v.cx, y: v.cy - 56 }, { x: v.cx + 88, y: seat.at("db").y + 12 });
  const t2 = v.pick(
    { x: seat.at("T2").x, y: v.cy + 20 },
    { x: v.cx - 100, y: seat.at("T2").y + 12 },
  );
  const note = v.pick({ x: t2.x, y: v.cy + 98 }, { x: v.cx + 90, y: t2.y });
  const hold = v.pick({ x: v.cx, y: v.cy + 34 }, { x: v.cx - 100, y: db.y });
  const { event } = s;
  const t1Acts = event === "draft" || event === "rollback";
  const t2Acts = ["read", "decide", "wait", "write", "commit"].includes(event);
  const fooled = event === "rollback" && s.pay === true;
  const held = s.job === "write" && s.drafts.T1 !== null;
  const size = v.pick(26, 19);

  const slot = (key: string, at: Point, label: string, tone: Tone, lift = false) => (
    <Block
      key={key}
      x={at.x}
      y={at.y}
      w={w}
      h={h}
      size={size}
      label={label}
      tone={tone}
      lift={lift}
    />
  );
  const mine: { label: string; tone: Tone; lift: boolean } =
    s.job === "write"
      ? s.drafts.T2 !== null
        ? { label: `A ${s.drafts.T2}`, tone: "violet", lift: event === "write" }
        : {
            label: event === "wait" || event === "rollback" ? `A ${OTHER}` : "A",
            tone: "ghost",
            lift: false,
          }
      : s.got === null
        ? { label: "A", tone: "ghost", lift: false }
        : { label: `A ${s.got}`, tone: fooled ? "danger" : "focus", lift: event === "read" };
  const right = { x: v.pick(w / 2 + 14, 0), y: v.pick(0, h / 2 + 4) };
  // 좁은 화면에서는 구역 이름을 피해 옆으로 갔다가 세로로 꺾는다
  const wire = (key: string, from: Point, to: Point, corner?: Point) => (
    <Wire
      key={key}
      from={from}
      to={to}
      bend={v.narrow && corner ? [corner] : undefined}
      tone="focus"
      active
      arrow
    />
  );
  const corner = { x: t2.x, y: db.y };
  return (
    <>
      {drawSeats(
        v,
        {
          T1: ko ? "T1: A 를 고친다" : "T1 changes A",
          db: ko ? "데이터베이스: 확정된 값" : "Database: committed",
          T2:
            s.job === "write"
              ? ko
                ? "T2: A 를 고친다"
                : "T2 changes A"
              : ko
                ? `T2: ${ASKED} 을 내줄지 정한다`
                : `T2: pay out ${ASKED}?`,
        },
        { T1: t1Acts ? "active" : undefined, T2: t2Acts ? "active" : undefined },
      )}
      {slot(
        "draft-1",
        t1,
        s.drafts.T1 === null ? "A" : `A ${s.drafts.T1}`,
        s.drafts.T1 === null ? "ghost" : "violet",
        event === "draft",
      )}
      {slot("db", db, `A ${s.a}`, event === "commit" ? "focus" : "done", event === "commit")}
      {slot("t2", t2, mine.label, mine.tone, mine.lift)}
      {event === "rollback" ? <Cross key="undo" x={t1.x} y={t1.y} r={v.pick(22, 17)} /> : null}
      {event === "read" && s.job === "dirty"
        ? wire(
            "dirty",
            { x: t1.x + right.x, y: t1.y + right.y },
            v.pick({ x: t2.x - w / 2 - 6, y: t2.y }, { x: t2.x, y: t2.y - h / 2 - 6 }),
          )
        : null}
      {event === "read" && s.job === "statement"
        ? wire(
            "clean",
            v.pick({ x: db.x + w / 2 + 14, y: db.y + 8 }, { x: db.x - w / 2 - 4, y: db.y }),
            v.pick({ x: t2.x - w / 2 - 6, y: t2.y }, { x: t2.x, y: t2.y - h / 2 - 6 }),
            corner,
          )
        : null}
      {event === "commit"
        ? wire(
            "commit",
            v.pick({ x: t2.x - w / 2 - 4, y: t2.y }, { x: t2.x, y: t2.y - h / 2 - 4 }),
            v.pick({ x: db.x + w / 2 + 16, y: db.y + 8 }, { x: db.x - w / 2 - 6, y: db.y }),
            corner,
          )
        : null}
      {s.pay !== null ? (
        <Pill
          key="pay"
          x={note.x}
          y={note.y}
          size={v.pick(18, 13)}
          tone={fooled ? "danger" : event === "rollback" ? "done" : "active"}
          text={
            s.pay
              ? ko
                ? `${ASKED} 을 내준다`
                : `pays ${ASKED}`
              : ko
                ? "내주지 않는다"
                : "does not pay"
          }
        />
      ) : null}
      {event === "wait" ? (
        <Pill
          key="wait"
          x={note.x}
          y={note.y}
          size={v.pick(18, 13)}
          tone="danger"
          text={ko ? "기다린다" : "waits"}
        />
      ) : null}
      {held ? (
        <Pill
          key="held"
          x={hold.x}
          y={hold.y}
          size={v.pick(18, 13)}
          tone="focus"
          text={ko ? "T1 이 붙듦" : "held by T1"}
        />
      ) : null}
    </>
  );
}

export function DirtyReadScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "확정 전 값을 읽기와 덮어쓰기" : "Reading and overwriting uncommitted values"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
