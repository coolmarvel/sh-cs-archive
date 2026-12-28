"use client";

// 덮는 색인 (DB-003). 왼쪽 색인은 손님 번호 차례, 오른쪽 표는 들어온 차례다.
// 보라가 묻는 것, 파랑이 지금 보는 항목과 읽는 페이지, 초록이 얻은 금액(표의 줄이 파랑이면 확인만 하는 것), 청록이 '모두에게 보임' 표시, 주황이 마지막에 센 페이지 수다.
import { Block, Pill, Say, ScenePlayer, Wire, Zone } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { byId, placeOf, placeText, tablePages } from "../pages-and-full-scan/orders";
import { pageHeight, rowAt, tablePage, type PageSize } from "../pages-and-full-scan/table-actors";
import {
  COUNT,
  ENTRIES,
  TABLE_PAGES,
  WANTED,
  amountOf,
  describe,
  scenarios,
  sum,
  type CoverState,
} from "./frames";

function draw(s: CoverState, v: StageView, ko: boolean) {
  const size: PageSize = {
    w: v.pick(274, 167),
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
  const index = { x: v.pick(421, 96), w: v.pick(286, 175) };
  const table = { x: v.pick(790, 307) };
  const flagX = v.pick(609, 204);
  const pageTop = (n: number) => body + (n - 1) * (pageHeight(size) + between);
  const pitch = (tall - v.pick(14, 10)) / COUNT;
  const seatY = (id: number) => body + v.pick(7, 5) + (ENTRIES.indexOf(id) + 0.5) * pitch;
  // 칸의 폭: 번호, 금액, 자리. 금액이 없으면 번호와 자리가 나눠 갖는다
  const pad = v.pick(12, 6);
  const gap = v.pick(8, 5);
  const room = index.w - pad * 2 - v.pick(4, 3);
  const shares = s.wide ? [0.27, 0.34, 0.39] : [0.45, 0.55];
  const cells = shares.length - 1;
  const cell = (i: number) => {
    const w = (room - gap * cells) * shares[i];
    const before = shares.slice(0, i).reduce((n, x) => n + (room - gap * cells) * x + gap, 0);
    return { w, x: index.x - index.w / 2 + pad + before + w / 2 };
  };
  const tone = (id: number): Tone => (id === s.at ? "active" : "idle");
  const from = (id: number) => s.taken.find((t) => t.id === id)?.from;
  /** 값은 색인에서 얻고, 보여도 되는 줄인지만 표에서 확인하는 중 */
  const checking = (id: number) => id === s.checked && s.reading !== null;
  const pageText = ko
    ? `읽은 표 ${s.read.length}페이지`
    : v.pick(`table pages read: ${s.read.length}`, `table pages: ${s.read.length}`);
  const pill = { x: v.pick(144, 0), size: v.pick(18, 13) };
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
            ? `${WANTED}번 손님의 금액 합`
            : v.pick(`total for customer ${WANTED}`, `total, customer ${WANTED}`)
        }
      />
      <Pill
        key="sum"
        x={v.pick(pill.x, 296)}
        y={v.pick(v.cy, top + bar / 2)}
        size={pill.size}
        tone={s.taken.length ? "done" : "idle"}
        text={ko ? `더한 금액 ${sum(s)}` : `added up: ${sum(s)}`}
      />
      <Pill
        key="pages"
        x={v.pick(pill.x, v.cx)}
        y={v.pick(v.cy + 62, body + tall + under + bar / 2)}
        size={pill.size}
        tone={s.done ? "focus" : s.read.length ? "active" : "idle"}
        text={pageText}
      />
      <Say
        key="index-name"
        x={index.x}
        y={body - heading / 2 - v.pick(2, 1)}
        size={v.pick(18, 13)}
        text={
          ko
            ? s.wide
              ? "색인: 손님, 금액, 자리"
              : "색인: 손님, 자리"
            : s.wide
              ? v.pick("index: customer, amount, place", "index with amounts")
              : "index: customer, place"
        }
      />
      <Say
        key="table-name"
        x={table.x}
        y={body - heading / 2 - v.pick(2, 1)}
        size={v.pick(18, 13)}
        text={
          ko ? "표: 주문, 손님, 금액" : v.pick("table: order, cust., amount", "table with amounts")
        }
      />
      {s.flags ? (
        <Say
          key="flag-name"
          x={flagX}
          y={body - heading / 2 - v.pick(2, 1)}
          size={v.pick(17, 12.5)}
          tone="teal"
          text={ko ? "표시" : "mark"}
        />
      ) : null}
      <Zone
        key="index"
        x={index.x}
        y={body + tall / 2}
        w={index.w}
        h={tall}
        on={s.at !== null}
        tone="active"
      />
      {ENTRIES.flatMap((id) => {
        const texts = s.wide
          ? [String(byId(id).customer), String(amountOf(id)), placeText(id)]
          : [String(byId(id).customer), placeText(id)];
        const keys = s.wide ? ["key", "amount", "place"] : ["key", "place"];
        return texts.map((label, i) => (
          <Block
            key={`${keys[i]}${id}`}
            x={cell(i).x}
            y={seatY(id)}
            w={cell(i).w}
            h={pitch - v.pick(6, 5)}
            depth={v.pick(4, 3)}
            size={v.pick(16, 13)}
            tone={keys[i] === "amount" && from(id) === "index" ? "done" : tone(id)}
            lift={id === s.at}
            label={label}
          />
        ));
      })}
      {tablePages(COUNT).flatMap((orders, i) =>
        tablePage({
          n: i + 1,
          orders,
          x: table.x,
          top: pageTop(i + 1),
          size,
          ko,
          on: s.reading === i + 1,
          text: (o) =>
            ko
              ? `#${o.id} ${o.customer}번 ${amountOf(o.id)}`
              : `#${o.id} no. ${o.customer} ${amountOf(o.id)}`,
          tone: (o) => (from(o.id) === "table" ? "done" : checking(o.id) ? "active" : "idle"),
          lift: (o) => o.id === s.at && (from(o.id) === "table" || checking(o.id)),
          dim: () => s.done && !s.read.includes(i + 1),
        }),
      )}
      {s.flags?.map((flag, i) => (
        <Block
          key={`flag${i + 1}`}
          x={flagX}
          y={pageTop(i + 1) + pageHeight(size) / 2}
          w={v.pick(56, 34)}
          h={v.pick(34, 26)}
          depth={v.pick(5, 3)}
          size={v.pick(16, 12.5)}
          mono={false}
          tone={flag ? "teal" : "ghost"}
          lift={s.cleaned === i + 1 || (s.at !== null && placeOf(s.at).page === i + 1)}
          label={flag ? (ko ? "있음" : "yes") : ko ? "없음" : "no"}
        />
      ))}
      {s.taken
        // 표시를 그릴 때는 표시가 색인과 표 사이에 있으니 화살표를 그리지 않는다
        .filter((t) => t.from === "table" && !s.flags)
        .map(({ id }) => (
          <Wire
            key={`go${id}`}
            from={{ x: index.x + index.w / 2 + v.pick(4, 1), y: seatY(id) }}
            to={{
              x: table.x - size.w / 2 - v.pick(3, 1),
              y: rowAt(size, pageTop(placeOf(id).page), placeOf(id).row),
            }}
            tone="done"
            active={id === s.at}
            arrow
          />
        ))}
    </>
  );
}

export function CoveringIndexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "표에 가지 않고 답하는 색인" : "An index that answers without the table"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
