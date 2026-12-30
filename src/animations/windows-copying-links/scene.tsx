"use client";

// 링크가 든 폴더 베끼기 (OS-025). 왼쪽(좁은 화면에서는 위)이 보내는 폴더, 오른쪽(아래)이 받는 폴더, 가운데가 정션이 가리키는 폴더다.
// 보라는 정션, 회색은 파일과 폴더, 파랑은 지금 지나가는 길, 주황은 방금 베낀 것, 빨강은 속이 빈 채로 생긴 폴더, 점선은 없는 자리다.
import { Block, Wire, Zone, scene, type StageView } from "@/components/stage";
import { pairBar, pairNote } from "../windows-links-over-network/pair";
import {
  describe,
  scenarios,
  type Copied,
  type CopyLinksState,
  type CopyState,
  type LoopState,
} from "./frames";

type Words = (ko: string, en: string) => string;

const AIR = 5;
const WIDE = {
  src: { x: 172, y: 286, w: 264, h: 300 },
  store: { x: 480, y: 216, w: 224, h: 160 },
  out: { x: 788, y: 286, w: 264, h: 300 },
  link: { x: 172, y: 228, w: 208, h: 84 },
  file: { x: 172, y: 368, w: 208, h: 84 },
  big: { x: 480, y: 228, w: 168, h: 84 },
  link2: { x: 788, y: 228, w: 208, h: 84 },
  file2: { x: 788, y: 368, w: 208, h: 84 },
};
const NARROW: typeof WIDE = {
  src: { x: 200, y: 112, w: 376, h: 92 },
  store: { x: 110, y: 230, w: 196, h: 92 },
  out: { x: 200, y: 348, w: 376, h: 92 },
  link: { x: 110, y: 121, w: 150, h: 46 },
  file: { x: 290, y: 121, w: 150, h: 46 },
  big: { x: 110, y: 239, w: 150, h: 46 },
  link2: { x: 110, y: 357, w: 150, h: 46 },
  file2: { x: 290, y: 357, w: 150, h: 46 },
};
type Spot = (typeof WIDE)["src"];

/** 넓은 화면에서는 오른쪽으로, 좁은 화면에서는 아래로 간다: 그쪽 변의 가운데 */
const near = (v: StageView, s: Spot) =>
  v.pick({ x: s.x - s.w / 2 - AIR, y: s.y }, { x: s.x, y: s.y - s.h / 2 - AIR });
const far = (v: StageView, s: Spot) =>
  v.pick({ x: s.x + s.w / 2 + AIR, y: s.y }, { x: s.x, y: s.y + s.h / 2 + AIR });
/** 구역의 테에서 끝나는 점. 상자와 같은 줄에 맞춘다 */
const edge = (v: StageView, zone: Spot, row: Spot, side: "near" | "far") => {
  const at = side === "near" ? near(v, zone) : far(v, zone);
  return v.pick({ x: at.x, y: row.y }, { x: row.x, y: at.y });
};
const zoneLook = (v: StageView) => ({
  size: v.pick(18, 12.5),
  labelAt: v.pick("center" as const, "left" as const),
});
const note = (s: CopyLinksState, v: StageView) =>
  pairNote(
    s.note && { text: s.note.text, tone: s.note.bad ? "danger" : "done" },
    v,
    v.pick(482, 418),
  );

function copying(s: CopyState, v: StageView, say: Words) {
  const p = v.pick(WIDE, NARROW);
  const size = v.pick(20, 13);
  const look: Record<Copied, { tone: "focus" | "violet" | "danger" | "ghost"; sub: string }> = {
    folder: { tone: "focus", sub: say("폴더, big.txt", "folder, big.txt") },
    junction: { tone: "violet", sub: String.raw`C:\store` },
    empty: { tone: "danger", sub: say("빈 폴더", "empty folder") },
    skipped: { tone: "ghost", sub: say("없다", "not there") },
  };
  const gone = say("없다", "gone");
  const inside = s.now === "inside";
  return (
    <>
      {pairBar(s.bar, v, s.plain)}
      <Zone
        key="src"
        {...p.src}
        {...zoneLook(v)}
        label={s.stays ? String.raw`C:\src` : String.raw`C:\src ${say("(옮겨 갔다)", "(moved)")}`}
      />
      <Zone key="store" {...p.store} {...zoneLook(v)} label={String.raw`C:\store`} />
      <Zone key="out" {...p.out} {...zoneLook(v)} label={s.to} />
      {s.stays && !inside ? (
        <Wire
          key="points"
          from={far(v, p.link)}
          to={edge(v, p.store, p.link, "near")}
          free
          arrow
          active
          tone="violet"
        />
      ) : null}
      {inside ? (
        <>
          <Wire key="in" from={far(v, p.link)} to={near(v, p.big)} free arrow active />
          <Wire key="on" from={far(v, p.big)} to={near(v, p.link2)} free arrow active />
        </>
      ) : null}
      {s.copy === "junction" ? (
        <Wire
          key={`points-${s.to}`}
          from={near(v, p.link2)}
          to={edge(v, p.store, p.link2, "far")}
          free
          arrow
          active
          tone="violet"
        />
      ) : null}
      <Block
        key="link"
        {...p.link}
        size={size}
        label="link"
        sub={s.stays ? String.raw`C:\store` : gone}
        tone={s.stays ? "violet" : "ghost"}
        lift={s.now !== null}
      />
      <Block
        key="file"
        {...p.file}
        size={size}
        label="a.txt"
        sub={s.stays ? say("파일", "file") : gone}
        tone={s.stays ? "idle" : "ghost"}
      />
      <Block
        key="big"
        {...p.big}
        size={size}
        label="big.txt"
        sub={say("파일", "file")}
        tone={inside ? "active" : "idle"}
      />
      {s.copy ? (
        <Block
          key={`link-${s.to}`}
          {...p.link2}
          size={size}
          label="link"
          sub={look[s.copy].sub}
          tone={look[s.copy].tone}
          from={s.copy === "folder" ? p.big : s.copy === "skipped" ? undefined : p.link}
        />
      ) : null}
      {s.file ? (
        <Block
          key={`file-${s.to}`}
          {...p.file2}
          size={size}
          label="a.txt"
          sub={say("파일", "file")}
          tone={s.now ? "focus" : "idle"}
          from={p.file}
        />
      ) : null}
      {note(s, v)}
    </>
  );
}

function looping(s: LoopState, v: StageView, say: Words) {
  const p = v.pick(WIDE, NARROW);
  const size = v.pick(20, 13);
  const out = v.pick(p.out, { x: 200, y: 299, w: 376, h: 190 });
  const row = v.pick({ y: 210, step: 60, w: 216, h: 48 }, { y: 251, step: 38, w: 330, h: 31 });
  // 정션이 가리키는 곳은 제가 든 폴더: 나갔다가 같은 구역으로 돌아온다
  const back = v.pick(
    {
      bend: [
        { x: 342, y: 228 },
        { x: 342, y: 162 },
      ],
      to: { x: 309, y: 162 },
    },
    {
      bend: [
        { x: 110, y: 182 },
        { x: 46, y: 182 },
      ],
      to: { x: 46, y: 163 },
    },
  );
  return (
    <>
      {pairBar(s.bar, v)}
      <Zone key="src" {...p.src} {...zoneLook(v)} label={String.raw`C:\loop`} />
      <Zone key="out" {...out} {...zoneLook(v)} label={s.to} />
      <Wire
        key="points"
        from={far(v, p.link)}
        to={back.to}
        bend={back.bend}
        free
        arrow
        active
        tone={s.going ? "active" : "violet"}
      />
      {s.going ? (
        <Wire
          key={`copy-${s.names.length}`}
          from={far(v, p.file)}
          to={edge(v, out, p.file, "near")}
          free
          arrow
          active
        />
      ) : null}
      <Block
        key="link"
        {...p.link}
        size={size}
        label="self"
        sub={String.raw`C:\loop`}
        tone="violet"
        lift={s.going}
      />
      <Block
        key="file"
        {...p.file}
        size={size}
        label="a.txt"
        sub={say("파일", "file")}
        tone="idle"
      />
      {s.names.map((name, i) => (
        <Block
          key={`${s.to}-${name}`}
          x={out.x}
          y={row.y + row.step * i}
          w={row.w}
          h={row.h}
          size={v.pick(17, 13)}
          label={name}
          tone={s.going && i === s.names.length - 1 ? "focus" : "idle"}
          from={p.file}
        />
      ))}
      {s.all ? (
        <Block
          key="all"
          x={out.x}
          y={row.y + row.step * s.names.length}
          w={row.w}
          h={row.h}
          size={v.pick(17, 13)}
          mono={false}
          label={say(`... 모두 ${s.all}개`, `... ${s.all} in all`)}
          tone="danger"
        />
      ) : null}
      {note(s, v)}
    </>
  );
}

export default scene(
  { ko: "링크가 든 폴더 베끼기", en: "Copying a folder with links in it" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.kind === "copy" ? copying(s, v, say) : looping(s, v, say);
  },
);
