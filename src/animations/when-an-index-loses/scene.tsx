"use client";

// 색인이 지는 때 (DB-003). 앞의 두 시나리오는 왼쪽이 색인(둘째에서는 모은 자리), 오른쪽이 표다.
// 청록이 고른 항목, 파랑이 지금 따라가는 항목과 읽는 페이지, 초록이 얻은 줄, 주황이 마지막에 센 횟수다.
// 셋째는 잰 시간의 막대이고 초록이 가장 빠른 것이다.
import { Block, Gauge, Pill, Say, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { byId, placeOf, placeText, tablePages } from "../pages-and-full-scan/orders";
import { pageHeight, rowAt, tablePage, type PageSize } from "../pages-and-full-scan/table-actors";
import {
  BY_PLACE,
  COUNT,
  ENTRIES,
  MEASURED,
  PICKED,
  RANGE,
  TABLE_PAGES,
  describe,
  fastest,
  scenarios,
  type ChartState,
  type ScanState,
} from "./frames";

function scan(s: ScanState, v: StageView, ko: boolean) {
  const size: PageSize = {
    w: v.pick(274, 186),
    head: v.pick(9, 7),
    rowH: v.pick(26, 21),
    gap: v.pick(5, 4),
    foot: v.pick(8, 6),
    text: v.pick(17, 13),
    name: v.pick(17, 12.5),
    side: v.pick(84, 52),
  };
  const between = 7;
  const heading = v.pick(29, 21);
  const bar = v.pick(0, 26);
  const under = v.pick(0, 9);
  const tall = TABLE_PAGES * pageHeight(size) + (TABLE_PAGES - 1) * between;
  const top = v.cy - (bar + under + heading + tall + under + bar) / 2;
  const body = top + bar + under + heading;
  const index = { x: v.pick(414, 80), w: v.pick(228, 144) };
  const table = { x: v.pick(790, 298) };
  const pageTop = (n: number) => body + (n - 1) * (pageHeight(size) + between);
  const pitch = (tall - v.pick(14, 10)) / COUNT;
  // 모은 자리를 다시 놓을 때는 고르지 않은 넷을 빼고, 가운데에 여덟 줄로 놓는다
  const list = s.ordered ? BY_PLACE : ENTRIES;
  const first = (COUNT - list.length) / 2;
  const seatY = (id: number) => body + v.pick(7, 5) + (first + list.indexOf(id) + 0.5) * pitch;
  const cell = { key: index.w * 0.36, place: index.w * 0.48 };
  const keyX = index.x - index.w / 2 + v.pick(12, 7) + cell.key / 2;
  const placeX = index.x + index.w / 2 - v.pick(16, 9) - cell.place / 2;
  const now = (id: number) =>
    s.reading !== null && (s.way === "each" ? id === s.got.at(-1) : placeOf(id).page === s.reading);
  const tone = (id: number): Tone =>
    now(id) ? "active" : s.got.includes(id) ? "done" : PICKED.includes(id) ? "teal" : "idle";
  const pill = { x: 144, size: v.pick(18, 13) };
  return (
    <>
      <Pill
        key="want"
        x={v.pick(pill.x, 104)}
        y={v.pick(v.cy - 62, top + bar / 2)}
        size={pill.size}
        tone="violet"
        text={
          ko
            ? `손님 ${RANGE.from}번 ~ ${RANGE.to}번`
            : v.pick(
                `customers ${RANGE.from} to ${RANGE.to}`,
                `customers ${RANGE.from}-${RANGE.to}`,
              )
        }
      />
      <Pill
        key="got"
        x={v.pick(pill.x, 296)}
        y={v.pick(v.cy, top + bar / 2)}
        size={pill.size}
        tone={s.got.length ? "done" : "idle"}
        text={ko ? `얻은 줄 ${s.got.length}` : `rows: ${s.got.length}`}
      />
      <Pill
        key="reads"
        x={v.pick(pill.x, v.cx)}
        y={v.pick(v.cy + 62, body + tall + under + bar / 2)}
        size={pill.size}
        tone={s.done ? "focus" : s.reads ? "active" : "idle"}
        text={ko ? `페이지를 읽은 횟수 ${s.reads}` : `table page reads: ${s.reads}`}
      />
      <Say
        key="index-name"
        x={index.x}
        y={body - heading / 2 - v.pick(2, 1)}
        size={v.pick(18, 13)}
        tone={s.ordered ? "teal" : undefined}
        text={
          s.ordered
            ? ko
              ? "모은 자리: 페이지 차례"
              : v.pick("places, in page order", "in page order")
            : ko
              ? "색인: 번호와 자리"
              : "index: value, place"
        }
      />
      <Say
        key="table-name"
        x={table.x}
        y={body - heading / 2 - v.pick(2, 1)}
        size={v.pick(18, 13)}
        text={ko ? "표: 들어온 차례" : "table: as it came"}
      />
      <Zone
        key="index"
        x={index.x}
        y={body + tall / 2}
        w={index.w}
        h={tall}
        on={!s.done && s.got.length === 0}
        tone="active"
      />
      {list.flatMap((id) =>
        [
          { key: "key", x: keyX, w: cell.key, label: String(byId(id).customer) },
          { key: "place", x: placeX, w: cell.place, label: placeText(id) },
        ].map((c) => (
          <Block
            key={`${c.key}${id}`}
            x={c.x}
            y={seatY(id)}
            w={c.w}
            h={pitch - v.pick(6, 5)}
            depth={v.pick(4, 3)}
            size={v.pick(16, 13)}
            tone={tone(id)}
            lift={now(id)}
            label={c.label}
          />
        )),
      )}
      {tablePages(COUNT).flatMap((orders, i) =>
        tablePage({
          n: i + 1,
          orders,
          x: table.x,
          top: pageTop(i + 1),
          size,
          ko,
          on: s.reading === i + 1,
          tone: (o) => (s.got.includes(o.id) ? "done" : "idle"),
          lift: (o) => s.got.includes(o.id) && now(o.id),
        }),
      )}
      {s.got.map((id) => (
        <Wire
          key={`go${id}`}
          from={{ x: index.x + index.w / 2 + v.pick(4, 1), y: seatY(id) }}
          to={{
            x: table.x - size.w / 2 - v.pick(3, 1),
            y: rowAt(size, pageTop(placeOf(id).page), placeOf(id).row),
          }}
          tone="active"
          active={now(id)}
          arrow
        />
      ))}
    </>
  );
}

function chart(s: ChartState, v: StageView, ko: boolean) {
  const m = s.shown === null ? null : MEASURED[s.shown];
  const most = Math.max(...MEASURED.flatMap((x) => [x.index, x.gather, x.scan]));
  const best = m ? fastest(m) : null;
  const names = {
    index: ko ? "색인을 하나씩 따라가기" : v.pick("follow the index one by one", "one by one"),
    gather: ko ? "자리를 모아서 가기" : v.pick("collect the places first", "collect first"),
    scan: ko ? "전체 스캔" : "full scan",
  };
  const step = v.pick(112, 98);
  const bar = v.pick(40, 30);
  const space = v.pick(66, 50);
  const top = v.cy - (bar + space + step * 2 + v.pick(17, 13)) / 2;
  return (
    <>
      <Pill
        key="share"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(22, 15)}
        tone={m ? "violet" : "idle"}
        text={
          m
            ? ko
              ? `고른 줄 ${m.percent}%: ${["1만", "10만", "50만"][s.shown!]} 줄`
              : `${m.percent}% of the rows: ${m.rows.toLocaleString("en-US")}`
            : ko
              ? "100만 줄 가운데 고르는 양"
              : "how many of the million rows"
        }
      />
      {(["index", "gather", "scan"] as const).map((way, i) => (
        <Gauge
          key={way}
          x={v.cx}
          y={top + bar + space + spread(step, 3, step, i)}
          w={v.pick(780, 356)}
          h={v.pick(34, 26)}
          size={v.pick(21, 15)}
          value={m ? m[way] / most : 0}
          tone={m ? (way === best ? "done" : "active") : "idle"}
          label={m ? `${names[way]}: ${m[way].toFixed(1)}${ko ? "ms" : " ms"}` : names[way]}
        />
      ))}
    </>
  );
}

export function WhenAnIndexLosesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "고르는 양에 따라 달라지는 가장 빠른 길" : "The fastest way depends on how many rows"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "scan" ? scan(s, v, ko) : chart(s, v, ko))}
    </ScenePlayer>
  );
}
