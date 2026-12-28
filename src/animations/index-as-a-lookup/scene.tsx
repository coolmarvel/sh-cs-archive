"use client";

// 색인은 따로 적어 둔 찾아보기 (DB-003). 왼쪽 색인은 손님 번호 차례, 오른쪽 표는 들어온 차례다.
// 파랑이 지금 짚은 항목과 읽는 페이지, 초록이 찾던 것, 주황이 찾는 번호보다 커서 멈춘 항목, 보라가 찾는 것과 새 주문, 점선이 빈자리다.
import { Block, Pill, Say, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { byId, placeOf, placeText, tablePages } from "../pages-and-full-scan/orders";
import { pageHeight, rowAt, tablePage, type PageSize } from "../pages-and-full-scan/table-actors";
import { describe, pagesRead, scenarios, type LookupState } from "./frames";

function draw(s: LookupState, v: StageView, ko: boolean) {
  const size: PageSize = {
    w: v.pick(290, 192),
    head: v.pick(9, 7),
    rowH: v.pick(26, 23),
    gap: v.pick(5, 4),
    foot: v.pick(8, 6),
    text: v.pick(17, 13),
    name: v.pick(17, 12.5),
    side: v.pick(84, 52),
  };
  const pages = 4;
  const between = v.pick(7, 7);
  const heading = v.pick(29, 21);
  const bar = v.pick(0, 26);
  const under = v.pick(0, 10);
  const tall = pages * pageHeight(size) + (pages - 1) * between;
  const top = v.cy - (bar + under + heading + tall) / 2;
  const body = top + bar + under + heading;
  const index = { x: v.pick(400, 82), w: v.pick(232, 148) };
  const table = { x: v.pick(772, 294) };
  const pageTop = (n: number) => body + (n - 1) * (pageHeight(size) + between);
  // 색인은 열세 줄 자리. 한 자리는 사이를 벌릴 때 쓴다
  const seats = 13;
  const pitch = (tall - v.pick(14, 10)) / seats;
  const seatY = (i: number) => body + v.pick(7, 5) + (i + 0.5) * pitch;
  const cell = { h: pitch - v.pick(6, 5), key: index.w * 0.36, place: index.w * 0.48 };
  const keyX = index.x - index.w / 2 + v.pick(12, 7) + cell.key / 2;
  const placeX = index.x + index.w / 2 - v.pick(16, 9) - cell.place / 2;
  const seat = (i: number) => (s.gap && i >= s.gap.at ? i + 1 : i);
  const read = pagesRead(s);
  const entryTone = (id: number): Tone =>
    id === s.stop
      ? "focus"
      : s.met.includes(id)
        ? "done"
        : id === s.at
          ? "active"
          : id === s.fresh
            ? "violet"
            : "idle";
  const now = s.at !== null && s.met.includes(s.at) ? s.at : null;
  const wanted =
    s.target !== null
      ? ko
        ? `찾는 손님 ${s.target}`
        : v.pick(`looking for customer ${s.target}`, `customer ${s.target}?`)
      : ko
        ? `새 주문 #${s.fresh}, 손님 ${byId(s.fresh!).customer}`
        : v.pick(
            `new order #${s.fresh}, cust. ${byId(s.fresh!).customer}`,
            `new: #${s.fresh}, cust. ${byId(s.fresh!).customer}`,
          );
  const outcome: { text: string; tone: Tone } =
    s.target !== null
      ? {
          text: ko
            ? s.verdict === "missing"
              ? `없음, 표는 ${read.length}페이지`
              : `읽은 표 ${read.length}페이지`
            : s.verdict === "missing"
              ? v.pick(`none, ${read.length} table pages`, `none, ${read.length} pages`)
              : v.pick(`table pages read: ${read.length}`, `pages read: ${read.length}`),
          tone: s.verdict === "missing" ? "focus" : read.length ? "done" : "idle",
        }
      : {
          text: ko
            ? `쓴 곳 ${s.verdict === "added" ? 2 : s.rows === 12 ? 1 : 0}`
            : `places written: ${s.verdict === "added" ? 2 : s.rows === 12 ? 1 : 0}`,
          tone: s.rows === 12 ? "violet" : "idle",
        };
  return (
    <>
      <Pill
        key="wanted"
        x={v.pick(152, 102)}
        y={v.pick(v.cy - 34, top + bar / 2)}
        size={v.pick(18, 13)}
        tone="violet"
        text={wanted}
      />
      <Pill
        key="outcome"
        x={v.pick(152, 298)}
        y={v.pick(v.cy + 34, top + bar / 2)}
        size={v.pick(18, 13)}
        tone={outcome.tone}
        text={outcome.text}
      />
      <Say
        key="index-name"
        x={index.x}
        y={body - heading / 2 - v.pick(2, 1)}
        size={v.pick(18, 13)}
        text={ko ? "색인: 번호와 자리" : "index: value, place"}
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
        on={s.at !== null || s.stop !== null || s.gap !== null}
        tone="active"
      />
      {s.gap ? (
        <Block
          key="gap"
          x={index.x}
          y={seatY(s.gap.at)}
          w={index.w - v.pick(24, 14)}
          h={cell.h}
          size={v.pick(16, 13)}
          tone="ghost"
          label={String(s.gap.customer)}
        />
      ) : null}
      {s.entries.flatMap((id, i) => [
        <Block
          key={`key${id}`}
          x={keyX}
          y={seatY(seat(i))}
          w={cell.key}
          h={cell.h}
          depth={v.pick(4, 3)}
          size={v.pick(16, 13)}
          tone={entryTone(id)}
          lift={id === s.at || id === s.stop}
          label={String(byId(id).customer)}
          from={id === s.fresh ? { x: keyX, y: seatY(s.entries.indexOf(id)) } : undefined}
        />,
        <Block
          key={`place${id}`}
          x={placeX}
          y={seatY(seat(i))}
          w={cell.place}
          h={cell.h}
          depth={v.pick(4, 3)}
          size={v.pick(16, 13)}
          tone={entryTone(id)}
          lift={id === s.at || id === s.stop}
          label={placeText(id)}
          from={id === s.fresh ? { x: placeX, y: seatY(s.entries.indexOf(id)) } : undefined}
        />,
      ])}
      {tablePages(s.rows).flatMap((orders, i) =>
        tablePage({
          n: i + 1,
          orders,
          x: table.x,
          top: pageTop(i + 1),
          size,
          ko,
          on: now !== null && placeOf(now).page === i + 1,
          tone: (o) => (s.met.includes(o.id) ? "done" : o.id === s.fresh ? "violet" : "idle"),
          lift: (o) => o.id === now,
          dim: (o) =>
            s.target !== null && s.verdict !== "searching" && !read.includes(placeOf(o.id).page),
        }),
      )}
      {s.met.map((id) => (
        <Wire
          key={`go${id}`}
          from={{
            x: index.x + index.w / 2 + v.pick(4, 1),
            y: seatY(seat(s.entries.indexOf(id))),
          }}
          to={{
            x: table.x - size.w / 2 - v.pick(3, 1),
            y: rowAt(size, pageTop(placeOf(id).page), placeOf(id).row),
          }}
          tone="done"
          active={id === now}
          arrow
        />
      ))}
    </>
  );
}

export function IndexAsALookupScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "번호 차례로 적은 색인과 들어온 차례의 표"
          : "An index in number order, a table in order of arrival"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
