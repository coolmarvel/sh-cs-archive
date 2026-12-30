"use client";

// 다시 갈 때 (NET-019): 위는 지난번에 남은 것 셋, 아래는 처음 갔을 때와 다시 갈 때의 시간이다.
// 둘째 장면은 기억마다의 기한을 막대로 놓고, 언제 다시 가느냐에 따라 무엇이 남는지 본다.
import { Block, Board, Waterfall, scene, waterfallHeight, type Tone } from "@/components/stage";
import { LAB } from "../first-visit/frames";
import type { Leg } from "../first-visit/visit";
import { again, took, type Memory } from "./again";
import { LASTS, RETURNS, describe, left, scenarios } from "./frames";

const TONE: Partial<Record<Leg, Tone>> = { dns: "teal", tcp: "violet", tls: "violet" };
const NAME: Partial<Record<Leg, readonly [ko: string, en: string]>> = {
  dns: ["이름", "name"],
  tcp: ["연결", "open"],
  tls: ["열쇠", "keys"],
  ask: ["요청 + 앱", "ask + app"],
  rest: ["나머지", "the rest"],
};
const MEMORY: Record<Memory, readonly [ko: string, en: string]> = {
  address: ["주소", "address"],
  connection: ["열린 연결", "open connection"],
  copy: ["사본", "copy"],
};
/** 기한 막대의 끝 (초) */
const LONG = 600;

export default scene(
  { ko: "다시 갈 때 남아 있는 것", en: "What is left when you come back" },
  { scenarios, describe },
  (s, v, ko) => {
    const pick = (pair: readonly [string, string] | undefined) => pair?.[ko ? 0 : 1] ?? "";
    if (s.view === "later") {
      const alive = (memory: Memory) => s.kept.includes(memory);
      const bar = (memory: Memory, until: number, limit: string) => ({
        id: memory,
        name: `${pick(MEMORY[memory])}, ${limit}`,
        bars: [
          {
            id: "last",
            from: 0,
            until,
            tone: alive(memory) ? ("done" as const) : ("idle" as const),
          },
        ],
      });
      const rows = [
        bar("connection", LASTS.connection, ko ? "75초" : "75 s"),
        bar("address", LASTS.address, ko ? "5분" : "5 min"),
        bar("copy", LONG, ko ? "바뀔 때까지" : "until it changes"),
      ];
      const said = (at: number) => {
        if (at === 0) return ko ? "방금" : "just now";
        if (at < 60) return ko ? `${at}초 뒤` : `${at} s later`;
        return ko ? `${at / 60}분 뒤` : `${at / 60} min later`;
      };
      const size = v.pick(20, 13);
      const kept = (memories: readonly Memory[]) =>
        memories.map((memory) => pick(MEMORY[memory])).join(", ") || (ko ? "없음" : "nothing");
      if (s.sum)
        return (
          <Board
            key="all"
            x={v.cx}
            y={v.cy}
            size={v.pick(20, 12.5)}
            mono={false}
            cols={[
              { label: ko ? "다시 간 때" : "Back", w: v.pick(230, 112) },
              { label: ko ? "남은 기억" : "Still remembered", w: v.pick(380, 186) },
              { label: ko ? "다시 여는 데" : "Opening", w: v.pick(190, 78) },
            ]}
            rows={RETURNS.map(({ since, changed }) => ({
              key: `${since}-${changed}`,
              cells: [
                changed ? (ko ? "페이지도 바뀜" : "page changed") : said(since),
                kept(left(since, changed)),
                `${took(LAB, left(since, changed))} ms`,
              ],
              tone: since === RETURNS[0].since ? "done" : "idle",
            }))}
          />
        );
      const head = v.pick(96, 64);
      const gap = v.pick(40, 34);
      const top = v.cy - (head + gap + waterfallHeight(v, rows.length)) / 2;
      return (
        <>
          <Board
            key="now"
            x={v.cx}
            y={top + head / 2}
            size={size}
            mono={false}
            cols={[
              { label: ko ? "남은 기억" : "Still remembered", w: v.pick(420, 236) },
              { label: ko ? "다시 여는 데" : "Opening again", w: v.pick(220, 126) },
            ]}
            rows={[
              {
                key: "now",
                cells: [kept(s.kept), `${took(LAB, s.kept)} ms`],
                tone: "focus",
              },
            ]}
          />
          <Waterfall
            top={top + head + gap}
            rows={rows}
            end={LONG}
            ticks={[60, 300, 600].map((at) => ({
              at,
              text: ko ? `${at / 60}분` : `${at / 60} min`,
            }))}
            now={s.since}
            clock={said}
          />
        </>
      );
    }

    const visitRow = (id: string, name: string, kept: readonly Memory[]) => ({
      id,
      name,
      bars: again(LAB, kept).map(({ leg, from, until }) => ({
        id: leg,
        from,
        until,
        label: pick(NAME[leg]),
        tone: s.sum && id === "again" ? ("done" as const) : (TONE[leg] ?? "active"),
        lift: s.sum && id === "again",
      })),
      note: `${took(LAB, kept)} ms`,
    });
    const rows = [
      visitRow("first", ko ? "처음" : "first", []),
      visitRow("again", ko ? "다시" : "again", s.kept),
    ];
    const card = v.pick({ w: 250, h: 66, gap: 24 }, { w: 118, h: 44, gap: 10 });
    const gap = v.pick(56, 48);
    const top = v.cy - (card.h + gap + waterfallHeight(v, rows.length, { now: false })) / 2;
    return (
      <>
        {(["address", "connection", "copy"] as const).map((memory, i) => (
          <Block
            key={`memory-${memory}`}
            x={v.cx + (i - 1) * (card.w + card.gap)}
            y={top + card.h / 2}
            w={card.w}
            h={card.h}
            label={pick(MEMORY[memory])}
            size={v.pick(21, 13)}
            mono={false}
            tone={s.kept.includes(memory) ? "done" : "ghost"}
          />
        ))}
        <Waterfall
          top={top + card.h + gap}
          rows={rows}
          end={took(LAB, [])}
          ticks={v.pick([0, 100, 200, 300, 400, 500], [0, 200, 400])}
          room={v.pick(84, 54)}
        />
      </>
    );
  },
);
