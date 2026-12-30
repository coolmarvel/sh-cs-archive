"use client";

// 정션 (OS-025). 보라는 정션과 거기에 적힌 경로, 파랑은 짚은 칸, 초록은 연 것이다. 빨강과 가위표는 끊기거나 막힌 길, 점선은 없는 자리다.
// 첫째와 셋째 장면은 위가 청한 경로, 가운데가 정션, 아래가 바꾼 경로다. 둘째 장면은 옛 자리의 폴더와 새 자리의 폴더다.
import { Block, Cross, Pill, Wire, Zone, scene, type StageView } from "@/components/stage";
import { NEW, OLD, describe, linkOf, outcome, scenarios, type MoveState } from "./frames";
import { bar, rewriting, type Words } from "./rewrite";

function move(s: MoveState, v: StageView, say: Words) {
  const places = v.pick(
    { old: { x: 250, y: 272 }, now: { x: 710, y: 272 } },
    { old: { x: 200, y: 162 }, now: { x: 200, y: 292 } },
  );
  const zone = { w: v.pick(400, 376), h: v.pick(270, 108), size: v.pick(18, 12.5) };
  /** 구역 안의 자리: 폴더 data 와 정션 link */
  const spot = v.pick(
    { data: { x: 0, y: -50, w: 330, h: 64 }, link: { x: 0, y: 64, w: 330, h: 76 } },
    { data: { x: -108, y: 12, w: 136, h: 54 }, link: { x: 90, y: 12, w: 180, h: 54 } },
  );
  const at = (place: keyof typeof places, item: keyof typeof spot) => ({
    ...spot[item],
    x: places[place].x + spot[item].x,
    y: places[place].y + spot[item].y,
  });
  const has = (path: string) => s.tree[path] !== undefined;
  const placeOf = (path: string) => (path.startsWith(NEW) ? "now" : "old") as keyof typeof places;
  const link = linkOf(s.tree);
  const from = at(placeOf(link.path), "link");
  const to = at(placeOf(link.to), "data");
  const same = placeOf(link.path) === placeOf(link.to);
  const air = 5;
  const wire = same
    ? v.pick(
        {
          from: { x: from.x, y: from.y - from.h / 2 - air },
          to: { x: to.x, y: to.y + to.h / 2 + air },
        },
        {
          from: { x: from.x - from.w / 2 - air, y: from.y },
          to: { x: to.x + to.w / 2 + air, y: to.y },
        },
      )
    : v.pick(
        {
          from: { x: from.x - from.w / 2 - air, y: from.y },
          to: { x: to.x + to.w / 2 + air, y: to.y },
        },
        {
          from: { x: from.x - 60, y: from.y - from.h / 2 - air },
          to: { x: to.x + to.w / 2 + air, y: to.y + 10 },
        },
      );
  const cut = !has(link.to);
  const got = outcome(s);
  const data = (place: "old" | "now") => {
    const base = place === "old" ? OLD : NEW;
    const file = s.tree[`${base}\\data\\in.txt`];
    if (file?.kind !== "file") return null;
    const mine = file.owner === "mine";
    return (
      <Block
        key={`data-${file.owner}`}
        {...at(place, "data")}
        size={v.pick(20, 13.5)}
        label="data"
        sub={mine ? say("내 in.txt", "my in.txt") : say("남의 in.txt", "another in.txt")}
        tone={got === file.owner ? (mine ? "done" : "danger") : "idle"}
        lift={s.hot === `${base}\\data`}
      />
    );
  };
  return (
    <>
      {bar(s.bar, v, v.pick(76, 74))}
      <Zone
        key="old"
        {...places.old}
        {...zone}
        labelAt="left"
        label={has(OLD) ? OLD : say(`${OLD}: 이제 없다`, `${OLD}: gone`)}
      />
      <Zone
        key="now"
        {...places.now}
        {...zone}
        labelAt="left"
        label={has(NEW) ? NEW : say(`${NEW}: 아직 없다`, `${NEW}: not there yet`)}
      />
      <Wire
        key={`leads-${link.to}`}
        {...wire}
        free
        arrow={!cut}
        broken={cut}
        active={cut || got !== null}
        tone={got === "none" || got === "other" ? "danger" : got === "mine" ? "done" : "active"}
      />
      {cut ? <Block key="nothing" {...to} label="" tone="ghost" /> : null}
      {data("old")}
      {data("now")}
      <Block
        key="link"
        {...from}
        size={v.pick(20, 13.5)}
        label="link"
        sub={link.to}
        tone="violet"
        lift={s.hot === link.path}
      />
      {got === "none" ? (
        <Cross
          key="stop"
          x={(wire.from.x + wire.to.x) / 2}
          y={(wire.from.y + wire.to.y) / 2}
          r={v.pick(12, 8)}
        />
      ) : null}
      {s.note ? (
        <Pill
          key={s.note}
          x={v.cx}
          y={v.pick(452, 384)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={s.note}
          tone={got === "mine" ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "폴더 자리에 놓은 표지판", en: "A signpost in place of a folder" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "move") return move(s, v, say);
    return (
      <>
        {bar(s.bar, v, v.pick(64, 60))}
        {rewriting(s, v, {
          place: say("정션이 놓인 자리", "where the junction is"),
          asked: say("청한 경로", "the path asked for"),
          changed: say("바꾼 경로", "the rewritten path"),
          written: say("정션에 적힌 경로", "path in the junction"),
          list: say("정션 자신의 명단", "the junction's own list"),
        })}
      </>
    );
  },
);
