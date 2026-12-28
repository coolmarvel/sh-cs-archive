"use client";

// 색인이 알아보는 조건 (DB-003). 잎 넷에 항목이 셋씩 차례대로 있다.
// 청록이 색인의 차례, 보라가 묻는 것, 파랑이 지금 읽는 잎과 항목, 초록이 찾은 항목, 주황이 멈춘 항목, 흐린 것이 읽고 버린 항목이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { leafSize, leaves } from "../multicolumn-index/leaf-actors";
import {
  LEAVES,
  PER_LEAF,
  describe,
  hits,
  leafOf,
  leavesRead,
  listOf,
  matches,
  monthOf,
  scenarios,
  type CondState,
} from "./frames";

function draw(s: CondState, v: StageView, ko: boolean) {
  const size = leafSize(v, LEAVES, PER_LEAF);
  const bar = v.pick(38, 27);
  const space = v.pick(34, 17);
  const top = v.cy - (bar + space + size.tall + space + bar) / 2;
  const body = top + bar + space;
  const end = body + size.tall + space + bar / 2;
  const list = listOf(s.list);
  const side = v.pick(200, 98);
  const pill = v.pick(20, 13);
  const read = (at: number) => at >= s.start && at < s.end;
  const now = (at: number) => s.now !== null && at >= s.now && at < s.end;
  const tone = (at: number): Tone =>
    at === s.stop
      ? "focus"
      : read(at) && matches(s.ask, list[at])
        ? "done"
        : now(at)
          ? "active"
          : "idle";
  const order = {
    names: ko ? "이름의 차례" : "in order of name",
    dates: ko ? "날짜의 차례" : "in order of date",
    months: ko ? "달의 차례" : "in order of month",
  }[s.list];
  const asked = {
    start: ko ? "mi 로 시작하는 이름" : v.pick("names that start with mi", "starts with mi"),
    end: ko ? "n 으로 끝나는 이름" : v.pick("names that end with n", "ends with n"),
    month: ko ? "5월의 주문 모두" : v.pick("every order placed in May", "every May"),
  }[s.ask];
  return (
    <>
      <Pill key="order" x={v.cx - side} y={top + bar / 2} size={pill} tone="teal" text={order} />
      <Pill key="asked" x={v.cx + side} y={top + bar / 2} size={pill} tone="violet" text={asked} />
      {leaves({
        v,
        top: body,
        perLeaf: PER_LEAF,
        mono: true,
        name: (n) => (ko ? `잎 ${n}` : `leaf ${n}`),
        on: (n) =>
          list.some((_, at) => leafOf(at) === n && now(at)) ||
          (s.stop !== null && leafOf(s.stop) === n && !s.done),
        leaves: Array.from({ length: LEAVES }, (_, n) =>
          list.slice(n * PER_LEAF, (n + 1) * PER_LEAF).map((value, i) => {
            const at = n * PER_LEAF + i;
            return {
              key: value,
              cells: [s.list === "months" ? `${monthOf(value)}: ${value}` : value],
              tone: tone(at),
              lift: now(at) && matches(s.ask, value),
              dim: read(at) && !now(at) && !matches(s.ask, value),
            };
          }),
        ),
      })}
      <Pill
        key="read"
        x={v.cx - side}
        y={end}
        size={pill}
        tone={s.done ? "focus" : leavesRead(s).length ? "active" : "idle"}
        text={ko ? `읽은 잎 ${leavesRead(s).length}` : `leaves read: ${leavesRead(s).length}`}
      />
      <Pill
        key="got"
        x={v.cx + side}
        y={end}
        size={pill}
        tone={hits(s).length ? "done" : "idle"}
        text={ko ? `찾은 항목 ${hits(s).length}` : `found: ${hits(s).length}`}
      />
    </>
  );
}

export function ConditionsAnIndexCanUseScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "색인의 차례에서 이어진 것과 흩어진 것"
          : "What sits together in an index, and what does not"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
