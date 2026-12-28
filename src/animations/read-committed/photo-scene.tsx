"use client";

// T1 의 스냅숏과 답, 데이터베이스의 확정된 값, T2 의 확정 전 변경을 나란히 그린다 (DB-004). READ COMMITTED 와 REPEATABLE READ 가 함께 쓴다.
// 파란 구역이 이번에 움직인 쪽, 초록이 확정된 값, 청록이 T1 의 스냅숏, 보라가 T2 의 확정 전 변경,
// 주황이 새로 찍는 스냅숏과 새로 받은 답과 새로 확정된 값, 빨강이 앞의 답과 어긋난 답이다.
import { Block, Card, Pill, Wire, cardHeight, spread } from "@/components/stage";
import type { CardRow, Point, StageView, Tone } from "@/components/stage";
import type { Rows } from "../transaction-all-or-nothing/store";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import { START, added, answerText, sum, type PhotoState } from "./photo";

const rowsOf = (s: PhotoState, r: Rows, ko: boolean): CardRow[] =>
  Object.entries(r).map(([k, n]) =>
    s.kind === "tasks"
      ? { name: ko ? `작업 ${k}` : `Task ${k}`, value: ko ? `${n}시간` : `${n} h`, mono: false }
      : { name: k, value: String(n) },
  );

export function drawPhoto(s: PhotoState, v: StageView, ko: boolean) {
  const seat = seats(v);
  const size = v.pick(21, 14);
  const w = v.pick(158, 116);
  const most = s.kind === "tasks" ? 3 : s.kind === "two" ? 2 : 1;
  const h = (rows: number, title: boolean) => cardHeight(rows, size, title);
  // 카드의 윗변을 맞춘다. 줄이 늘면 아래로 자란다
  const head = v.pick(52, 30);
  const place = (name: "T1" | "db" | "T2", rows: number, title: boolean): Point => ({
    x: v.pick(seat.at(name).x, name === "T1" ? v.cx - 122 : v.cx),
    y: v.pick(
      seat.top(name) + head + h(rows, title) / 2,
      seat.at(name).y + 13 + (h(rows, title) - h(most, title)) / 2,
    ),
  });
  const shown = s.photo ? Object.keys(s.photo).length : Object.keys(START[s.kind]).length;
  const photoAt = place("T1", shown, true);
  const dbRows = Object.keys(s.committed).length;
  const dbAt = place("db", dbRows, false);
  const t2At = place("T2", s.draft ? Object.keys(s.draft).length : 1, false);
  const committing = s.did === "commit";
  const reading = s.did === "read";

  const slots = s.asks;
  const wide =
    s.kind === "tasks" ? v.pick(112, 92) : s.kind === "two" ? v.pick(98, 78) : v.pick(70, 62);
  const total = added(s);
  const answerX = (i: number) =>
    spread(v.pick(seat.at("T1").x, v.cx + 72), slots, wide + v.pick(14, 9), i);
  const answerY = v.pick(
    v.cy + (s.kind === "two" ? 62 : 96),
    seat.at("T1").y + (s.kind === "two" ? -8 : 10),
  );
  const same = (i: number) =>
    s.kind === "two" ||
    answerText(s.kind, s.answers[i], ko) === answerText(s.kind, s.answers[0], ko);
  const answers = Array.from({ length: slots }, (_, i) => {
    const has = i < s.answers.length;
    const now = reading && i === s.answers.length - 1;
    const tone: Tone = !has ? "ghost" : !same(i) ? "danger" : now ? "focus" : "idle";
    return (
      <Block
        key={`answer-${i}`}
        x={answerX(i)}
        y={answerY}
        w={wide}
        h={v.pick(50, 38)}
        depth={v.pick(8, 6)}
        size={v.pick(20, 14)}
        mono={s.kind !== "tasks"}
        tone={tone}
        lift={now}
        label={has ? answerText(s.kind, s.answers[i], ko) : String(i + 1)}
      />
    );
  });
  return (
    <>
      {drawSeats(
        v,
        {
          T1: ko ? "T1: 읽는 쪽" : "T1, the reader",
          db: ko ? "데이터베이스: 확정된 값" : "Database: committed",
          T2: ko ? "T2: 고치는 쪽" : "T2, the writer",
        },
        {
          T1: s.actor === "T1" ? "active" : undefined,
          T2: s.actor === "T2" ? "active" : undefined,
        },
      )}
      <Card
        key="db"
        x={dbAt.x}
        y={dbAt.y}
        w={w}
        size={size}
        tone={committing ? "focus" : "done"}
        lift={committing}
        rows={rowsOf(s, s.committed, ko)}
      />
      {s.photo ? (
        <Card
          key={`photo-${s.shot}`}
          x={photoAt.x}
          y={photoAt.y}
          w={w}
          size={size}
          from={{ x: dbAt.x, y: dbAt.y }}
          tone={s.fresh ? "focus" : "teal"}
          lift={reading}
          title={ko ? `스냅숏 ${s.shot}` : `snapshot ${s.shot}`}
          rows={rowsOf(s, s.photo, ko)}
        />
      ) : (
        <Block
          key="no-photo"
          x={photoAt.x}
          y={photoAt.y}
          w={w}
          h={h(shown, true)}
          tone="ghost"
          mono={false}
          size={v.pick(17, 12.5)}
          label={ko ? "스냅숏 없음" : "no snapshot"}
        />
      )}
      {s.draft ? (
        <Card
          key="draft"
          x={t2At.x}
          y={t2At.y}
          w={w}
          size={size}
          tone="violet"
          lift={s.did === "draft"}
          rows={rowsOf(s, s.draft, ko)}
        />
      ) : (
        <Block
          key="no-draft"
          x={t2At.x}
          y={t2At.y}
          w={w}
          h={h(1, false)}
          tone="ghost"
          mono={false}
          size={v.pick(17, 12.5)}
          label={ko ? "변경 없음" : "no change"}
        />
      )}
      {answers}
      {total !== null ? (
        <Pill
          key="total"
          x={v.pick(seat.at("T1").x, v.cx + 72)}
          y={v.pick(v.cy + 114, seat.at("T1").y + 36)}
          size={v.pick(18, 13)}
          tone={total === sum(START.two) ? "done" : "danger"}
          text={ko ? `합 ${total}` : `total ${total}`}
        />
      ) : null}
      {reading && s.fresh ? (
        <Wire
          key={`shoot-${s.shot}`}
          from={v.pick({ x: dbAt.x - w / 2 - 4, y: dbAt.y }, { x: dbAt.x - w / 2 - 4, y: dbAt.y })}
          bend={v.narrow ? [{ x: photoAt.x - 40, y: dbAt.y }] : undefined}
          to={v.pick(
            { x: photoAt.x + w / 2 + 18, y: dbAt.y },
            { x: photoAt.x - 40, y: photoAt.y + h(shown, true) / 2 + 6 },
          )}
          tone="focus"
          active
          arrow
        />
      ) : null}
      {committing ? (
        <Wire
          key={`commit-${s.shot}`}
          from={v.pick({ x: t2At.x - w / 2 - 4, y: t2At.y }, { x: t2At.x + w / 2 + 4, y: t2At.y })}
          bend={
            v.narrow
              ? [
                  { x: v.cx + 130, y: t2At.y },
                  { x: v.cx + 130, y: dbAt.y },
                ]
              : undefined
          }
          to={v.pick({ x: dbAt.x + w / 2 + 18, y: t2At.y }, { x: dbAt.x + w / 2 + 16, y: dbAt.y })}
          tone="focus"
          active
          arrow
        />
      ) : null}
    </>
  );
}
