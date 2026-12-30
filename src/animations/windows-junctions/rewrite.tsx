"use client";

// 경로를 링크에 적힌 대로 고쳐 쓰는 그림 (OS-025). 위가 청한 경로, 가운데가 링크, 아래가 바꾼 경로다. 정션과 심볼릭 링크 레슨이 함께 쓴다.
import { Block, Cross, Pill, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { kept, split } from "./walk";

export type Words = (ko: string, en: string) => string;

/** 맨 위의 명령. 사람이 하는 일은 보통 글자로 적는다 */
export const bar = (text: string, v: StageView, y: number, mono = true) => (
  <Block
    key="bar"
    x={v.cx}
    y={y}
    w={v.pick(720, 376)}
    h={v.pick(52, 40)}
    size={v.pick(20, 13.5)}
    mono={mono}
    label={text}
    tone="dark"
  />
);

export interface Rewriting {
  /** 이 장면에서 가장 긴 경로. 칸의 자리를 여기에 맞춘다 */
  full: string;
  /** 청한 경로. 아직 청하지 않았으면 링크가 놓인 자리다 */
  asked: string;
  /** 링크가 놓인 칸(0부터)과 거기에 적힌 경로 */
  at: number;
  to: string;
  changed: string | null;
  /** 만듦, 짚는 중, 링크를 읽음, 고쳐 씀, 끝까지 짚음, 바꾼 경로가 없는 자리, 링크의 명단이 막음 */
  phase: "made" | "walk" | "read" | "change" | "open" | "lost" | "refused";
  /** 바꾼 경로에서 없는 칸 */
  lost?: number;
  note: string | null;
}

export function rewriting(
  s: Rewriting & { list?: string | null },
  v: StageView,
  words: { place: string; asked: string; changed: string; written: string; list?: string },
) {
  const size = v.pick(20, 12.5);
  const gap = v.pick(14, 6);
  const h = v.pick(56, 40);
  const zone = {
    x: v.cx,
    w: v.pick(720, 376),
    h: v.pick(116, 92),
    size: v.pick(18, 12.5),
    labelAt: "right" as const,
  };
  const ys = v.pick({ asked: 170, changed: 398 }, { asked: 146, changed: 328 });
  const drop = v.pick(14, 11);
  const mid = { y: v.pick(284, 236), h: v.pick(64, 52) };
  const widthOf = (name: string) =>
    Math.max(v.pick(84, 36), name.length * size * 0.6 + v.pick(34, 14));
  const total = (names: readonly string[]) =>
    names.reduce((sum, name) => sum + widthOf(name) + gap, -gap);
  const left = v.cx - total(split(s.full)) / 2;
  /** 두 줄의 왼쪽 끝을 맞춘 칸들 */
  const chips = (names: readonly string[]) =>
    names.map((name, i) => {
      const w = widthOf(name);
      const start = left + names.slice(0, i).reduce((sum, one) => sum + widthOf(one) + gap, 0);
      return { name, w, x: start + w / 2 };
    });
  const asked = chips(split(s.asked));
  const changed = s.changed ? chips(split(s.changed)) : [];
  const keep = kept(s.to, s.at);
  /** 바꾼 경로에서 청한 경로의 남은 칸이 시작하는 자리 */
  const rest = changed.length - (asked.length - s.at - 1);
  const written = s.list
    ? v.pick({ x: 320, w: 300 }, { x: 106, w: 180 })
    : { x: v.cx, w: v.pick(420, 280) };
  const own = v.pick({ x: 640, w: 300 }, { x: 294, w: 180 });
  const within = (x: number, box: { x: number; w: number }) =>
    Math.min(Math.max(x, box.x - box.w / 2 + 30), box.x + box.w / 2 - 30);
  const rowA = ys.asked + drop;
  const rowB = ys.changed + drop;
  const air = 4;
  const refused = s.phase === "refused";
  const rewritten = s.changed !== null;
  const reading = s.phase === "read" || rewritten;
  const down = (x: number) => ({
    from: { x, y: rowA + h / 2 + air },
    to: { x, y: mid.y - mid.h / 2 - air },
  });
  const barred = down(within(asked[s.at].x, own));
  const landing = rewritten ? within(changed[keep].x, written) : 0;
  const toneOf = (i: number): Tone => {
    if (s.phase === "change") return i >= keep && i < rest ? "violet" : "idle";
    if (s.phase === "lost" && s.lost !== undefined && i >= s.lost)
      return i === s.lost ? "danger" : "idle";
    return s.phase === "open" && i === changed.length - 1 ? "done" : "active";
  };
  return (
    <>
      <Zone
        key="asked"
        {...zone}
        y={ys.asked}
        label={s.phase === "made" ? words.place : words.asked}
      />
      <Zone key="changed" {...zone} y={ys.changed} label={words.changed} />
      {refused ? (
        <Wire key="barred" {...barred} free active broken tone="danger" />
      ) : (
        <Wire key="holds" {...down(within(asked[s.at].x, written))} free arrow active={reading} />
      )}
      {rewritten ? (
        <Wire
          key="replaces"
          from={{ x: landing, y: mid.y + mid.h / 2 + air }}
          to={{ x: landing, y: rowB - h / 2 - air }}
          free
          arrow
          active
        />
      ) : null}
      {asked.map(({ name, ...box }, i) => (
        <Block
          key={`asked-${i}`}
          {...box}
          y={rowA}
          h={h}
          size={size}
          label={name}
          tone={i === s.at ? "violet" : i < s.at && s.phase !== "made" ? "active" : "idle"}
          lift={i === s.at && (s.phase === "read" || refused)}
          dim={rewritten}
        />
      ))}
      <Block
        key={`written-${s.to}`}
        {...written}
        {...mid}
        size={size}
        label={s.to}
        sub={words.written}
        tone="violet"
        lift={s.phase === "read"}
        dim={refused}
      />
      {s.list ? (
        <Block
          key="own"
          {...own}
          {...mid}
          size={v.pick(18, 12.5)}
          label={s.list}
          sub={words.list}
          tone={refused ? "danger" : "idle"}
          lift={refused}
          dim={!refused && s.phase !== "made"}
        />
      ) : null}
      {changed.map(({ name, ...box }, i) => {
        const from =
          i < keep
            ? { x: asked[i].x, y: rowA }
            : i < rest
              ? { x: written.x, y: mid.y }
              : { x: asked[i - rest + s.at + 1].x, y: rowA };
        return (
          <Block
            key={`changed-${s.to}-${i}`}
            {...box}
            y={rowB}
            h={h}
            size={size}
            label={name}
            tone={toneOf(i)}
            lift={
              (s.phase === "open" && i === changed.length - 1) ||
              (s.phase === "lost" && i === s.lost)
            }
            dim={s.phase === "lost" && s.lost !== undefined && i > s.lost}
            from={from}
          />
        );
      })}
      {refused ? (
        <Cross
          key="stop"
          x={barred.from.x}
          y={(barred.from.y + barred.to.y) / 2}
          r={v.pick(11, 8)}
        />
      ) : null}
      {s.phase === "lost" && s.lost !== undefined ? (
        <Cross
          key="lost"
          x={changed[s.lost].x + changed[s.lost].w / 2}
          y={rowB - h / 2}
          r={v.pick(11, 8)}
        />
      ) : null}
      {s.note ? (
        <Pill
          key={s.note}
          x={v.cx}
          y={v.pick(490, 404)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={s.note}
          tone={refused || s.phase === "lost" ? "danger" : "done"}
        />
      ) : null}
    </>
  );
}
