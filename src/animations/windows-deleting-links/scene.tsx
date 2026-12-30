"use client";

// 링크 지우기 (OS-025). 왼쪽이 정션이 든 폴더, 오른쪽이 정션이 가리키는 폴더다. 보라는 정션, 회색은 파일, 파랑은 링크를 지나가는 길,
// 주황은 방금 바뀐 것, 빨강과 가위표는 지워지는 진짜 파일, 점선은 사라진 자리다.
import { Block, Cross, Wire, scene, type StageView, type Tone } from "@/components/stage";
import { pair, pairFrame, pairNote } from "../windows-links-over-network/pair";
import { describe, scenarios, type DeleteState, type Spot } from "./frames";

const TONE: Record<Spot, Tone> = { here: "idle", changed: "focus", hit: "danger", gone: "ghost" };

function draw(s: DeleteState, v: StageView, ko: boolean) {
  const say = (a: string, b: string) => (ko ? a : b);
  const p = pair(v);
  const file = (key: string, label: string, at: typeof p.a, spot: Spot, sub: string) => (
    <Block
      key={key}
      {...at}
      size={p.size}
      label={label}
      sub={spot === "gone" ? say("없다", "gone") : sub}
      tone={TONE[spot]}
    />
  );
  const through = s.link === "passed";
  // 지나가는 길은 닿는 것마다 하나씩. 둘이면 링크에서 조금 벌려 나간다
  const ways = [
    { key: "to-a", spot: s.a, y: p.c.y },
    { key: "to-deep", spot: s.deep, y: p.d.y },
  ].filter(({ spot }) => through && (spot === "hit" || spot === "changed"));
  const spread = v.pick(26, 20);
  const marks = [
    { key: "x-a", at: p.c, spot: s.a },
    { key: "x-deep", at: p.d, spot: s.deep },
  ].filter(({ spot }) => spot === "hit");
  return (
    <>
      {pairFrame(
        {
          bar: s.bar,
          left: s.lab ? String.raw`C:\lab` : String.raw`C:\lab ${say("(지워졌다)", "(deleted)")}`,
          right: String.raw`C:\data`,
        },
        v,
      )}
      {s.link !== "gone" && !through ? (
        <Wire
          key="points"
          from={{ x: p.out, y: p.a.y }}
          to={{ x: p.edge, y: p.a.y }}
          free
          arrow
          tone="violet"
          active
        />
      ) : null}
      {ways.map(({ key, y }, i) => (
        <Wire
          key={key}
          from={{ x: p.out, y: p.a.y + (ways.length > 1 ? (i - 0.5) * spread : 0) }}
          to={{ x: p.in, y: y + (ways.length > 1 && i === 0 ? -spread / 2 : 0) }}
          free
          arrow
          active
        />
      ))}
      <Block
        key="link"
        {...p.a}
        size={p.size}
        label="j"
        sub={s.link === "gone" ? say("없다", "gone") : String.raw`C:\data`}
        tone={s.link === "gone" ? "ghost" : "violet"}
        lift={s.link === "picked"}
      />
      {file("own", "one.txt", p.b, s.own, say("파일", "file"))}
      {file("a", "a.txt", p.c, s.a, say("파일", "file"))}
      {file("deep", "deep", p.d, s.deep, say("폴더", "folder"))}
      {marks.map(({ key, at }) => (
        <Cross
          key={key}
          x={at.x + at.w / 2 - v.pick(4, 2)}
          y={at.y - at.h / 2 + v.pick(4, 2)}
          r={v.pick(12, 9)}
        />
      ))}
      {pairNote(
        s.note && {
          text: s.note.text,
          tone: s.note.bad === null ? "focus" : s.note.bad ? "danger" : "done",
        },
        v,
      )}
    </>
  );
}

export default scene({ ko: "링크 지우기", en: "Deleting a link" }, { scenarios, describe }, draw);
