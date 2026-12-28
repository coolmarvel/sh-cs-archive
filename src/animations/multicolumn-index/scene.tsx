"use client";

// 여러 열의 색인 (DB-003). 잎 넷에 항목이 셋씩 있고 항목마다 손님 번호와 날짜가 적혀 있다.
// 보라가 묻는 것, 파랑이 지금 읽는 잎과 항목, 초록이 얻은 항목, 청록이 차례를 짚어 보이는 항목, 주황이 멈춘 항목,
// 흐린 것이 읽고 버린 항목이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ENTRIES,
  LEAVES,
  PER_LEAF,
  describe,
  fits,
  hits,
  leafOf,
  leavesRead,
  looked,
  scenarios,
  sorted,
  type MultiState,
} from "./frames";
import { leafSize, leaves } from "./leaf-actors";

function draw(s: MultiState, v: StageView, ko: boolean) {
  const size = leafSize(v, LEAVES, PER_LEAF);
  const bar = v.pick(38, 27);
  const space = v.pick(34, 17);
  const top = v.cy - (bar + space + size.tall + space + bar) / 2;
  const body = top + bar + space;
  const end = body + size.tall + space + bar / 2;
  const seats = sorted(s.order);
  const read = (at: number) => at >= s.start && at < s.end;
  const q = s.question;
  const asked = q
    ? q.customer === null
      ? ko
        ? `${q.from}일의 주문 모두`
        : `every order of day ${q.from}`
      : ko
        ? `${q.customer}번의 ${q.from}일 ~ ${q.to}일`
        : v.pick(
            `customer ${q.customer}, days ${q.from} to ${q.to}`,
            `cust. ${q.customer}, days ${q.from}-${q.to}`,
          )
    : "";
  const tone = (at: number, id: number): Tone =>
    at === s.stop
      ? "focus"
      : read(at) && q && fits(ENTRIES[id], q)
        ? "done"
        : s.now.includes(at)
          ? "active"
          : s.mark === ENTRIES[id].customer
            ? "teal"
            : "idle";
  return (
    <>
      <Pill
        key="order"
        x={v.cx - v.pick(200, 98)}
        y={top + bar / 2}
        size={v.pick(20, 13)}
        tone="teal"
        text={
          ko
            ? s.order === "customer"
              ? "손님, 날짜의 차례"
              : "날짜, 손님의 차례"
            : s.order === "customer"
              ? v.pick("in order of customer, day", "by customer, day")
              : v.pick("in order of day, customer", "by day, customer")
        }
      />
      <Pill
        key="asked"
        x={v.cx + v.pick(200, 98)}
        y={top + bar / 2}
        size={v.pick(20, 13)}
        tone="violet"
        text={asked}
      />
      {leaves({
        v,
        top: body,
        perLeaf: PER_LEAF,
        name: (n) => (ko ? `잎 ${n}` : `leaf ${n}`),
        on: (n) =>
          s.now.some((at) => leafOf(at) === n) ||
          (s.stop !== null && leafOf(s.stop) === n && !s.done),
        leaves: Array.from({ length: LEAVES }, (_, n) =>
          seats.slice(n * PER_LEAF, (n + 1) * PER_LEAF).map((id, i) => {
            const at = n * PER_LEAF + i;
            const e = ENTRIES[id];
            const cells = [
              ko ? `${e.customer}번` : `no. ${e.customer}`,
              ko ? `${e.day}일` : `day ${e.day}`,
            ];
            return {
              key: `entry${id}`,
              cells: s.order === "customer" ? cells : cells.toReversed(),
              tone: tone(at, id),
              lift: s.now.includes(at) && q !== null && fits(e, q),
              dim: read(at) && !s.now.includes(at) && !(q && fits(e, q)),
            };
          }),
        ),
      })}
      <Pill
        key="looked"
        x={v.cx - v.pick(200, 98)}
        y={end}
        size={v.pick(20, 13)}
        tone={s.done ? "focus" : looked(s) ? "active" : "idle"}
        text={
          ko
            ? `읽은 잎 ${leavesRead(s).length}, 본 항목 ${looked(s)}`
            : v.pick(
                `leaves read: ${leavesRead(s).length}, entries: ${looked(s)}`,
                `leaves: ${leavesRead(s).length}, entries: ${looked(s)}`,
              )
        }
      />
      <Pill
        key="got"
        x={v.cx + v.pick(200, 98)}
        y={end}
        size={v.pick(20, 13)}
        tone={hits(s).length ? "done" : "idle"}
        text={ko ? `얻은 항목 ${hits(s).length}` : `answers: ${hits(s).length}`}
      />
    </>
  );
}

export function MulticolumnIndexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 열로 차례를 세운 색인" : "An index in order of two columns"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
