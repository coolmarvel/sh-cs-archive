"use client";

// 될 만한 길을 모두 적어 놓고 (NET-024): 파랑은 A 가, 보라는 B 가 두드린 것, 빨강은 사라지거나 버려진 것, 주황은 방금 적었거나 답을 기다리는 줄, 초록은 답이 온 길이다.
import {
  Board,
  Cross,
  Device,
  Wire,
  scene,
  type BoardRow,
  type Point,
  type Tone,
} from "@/components/stage";
import { other, type Side } from "../knocking-from-both-sides/frames";
import { Street, routerOf, streetAt, type Stop } from "../knocking-from-both-sides/street";
import { WAYS, describe, scenarios, type Result, type Way } from "./frames";

const SIDES: readonly Side[] = ["a", "b"];
const COLOR: Record<Side, Tone> = { a: "active", b: "violet" };
type Road = "a-ra" | "ra-rb" | "rb-b";
type Glow = { tone: Tone; back?: boolean; both?: boolean };

export default scene(
  { ko: "될 만한 길을 모두 적어 놓고", en: "Trying every way" },
  { scenarios, describe },
  (s, v, ko) => {
    const street = streetAt(v, v.pick(222, 196));
    const hub: Point = { x: v.cx, y: v.pick(88, 72) };
    const wayName: Record<Way, string> = {
      inside: ko ? "안쪽" : "inside",
      outside: ko ? "바깥" : "outside",
      relay: ko ? "중계" : "relay",
    };
    const said: Record<Result, string> = {
      none: ko ? "아직" : "not yet",
      asking: ko ? "묻는 중" : "asking",
      lost: ko ? "답 없음" : "silent",
      works: ko ? "됨" : "works",
      unused: ko ? "쓰지 않음" : "unused",
    };
    const g = s.gather;
    const k = s.knock;
    const size = v.pick(16, 12);

    // 서버와 두 공유기를 잇는 선. 모을 때는 묻는 쪽만, 중계로 가는 길에서는 둘 다 빛난다
    const overHub = k?.way === "relay" || s.chosen === "relay";
    const hubGlow = (side: Side): Glow | null => {
      if (s.chosen === "relay") return { tone: "done", both: true };
      if (overHub) return { tone: COLOR.a, back: side === "b" };
      if (g?.swapped) return { tone: "teal", back: true };
      return g?.now === side && g.count[side] > 1 ? { tone: "teal", back: true } : null;
    };
    const lit: Partial<Record<Road, Glow>> = {};
    for (const side of SIDES) {
      const road: Road = side === "a" ? "a-ra" : "rb-b";
      const glow = hubGlow(side);
      if (g && glow) lit[road] = { tone: glow.tone, back: side === "a" };
    }
    if (k) {
      const back = k.from === "b";
      const glow: Glow = { tone: COLOR[k.from], back };
      lit[back ? "rb-b" : "a-ra"] = glow;
      if (k.way === "outside") lit["ra-rb"] = glow;
      if (k.end === "in") lit[back ? "a-ra" : "rb-b"] = glow;
    }
    if (s.chosen) {
      const glow: Glow = { tone: "done", both: true };
      lit["a-ra"] = lit["rb-b"] = glow;
      if (s.chosen === "outside") lit["ra-rb"] = glow;
    }
    const goal: Stop | null = !k ? null : k.end === "in" ? other(k.from) : routerOf(other(k.from));
    const tones: Partial<Record<Stop, Tone>> = s.chosen
      ? { a: "done", b: "done" }
      : k
        ? {
            [k.from]: COLOR[k.from],
            ...(k.end !== "vanished" && { [goal!]: k.end === "in" ? "done" : "danger" }),
          }
        : g?.now
          ? { [g.now]: "focus" }
          : g?.swapped
            ? { a: "done", b: "done" }
            : {};

    const middle: Point = { x: v.cx, y: street.at.ra.y };
    const vanished = k?.end === "vanished";
    const listOf = (side: Side): BoardRow[] =>
      WAYS.slice(0, g ? g.count[side] : 3).map((way, i) => ({
        key: way,
        cells: [wayName[way], s.lists[side][way]],
        tone: g?.swapped
          ? "done"
          : g?.now === side && (side === "b" || i === g.count.a - 1)
            ? "focus"
            : undefined,
      }));
    const judged: Partial<Record<Result, Tone>> = {
      asking: "focus",
      lost: "danger",
      works: "done",
    };
    return (
      <>
        {SIDES.map((side) => {
          const gate = street.at[routerOf(side)];
          const glow = hubGlow(side);
          const [from, to] = glow?.back ? [hub, gate] : [gate, hub];
          return (
            <Wire
              key={`hub-${side}`}
              from={from}
              bend={[{ x: gate.x, y: hub.y }]}
              to={to}
              tone={glow?.tone}
              active={glow !== null}
              arrow={glow !== null && !glow.both}
            />
          );
        })}
        {vanished ? (
          <Wire
            key="astray"
            from={street.at.ra}
            to={{ x: middle.x - v.pick(20, 12), y: middle.y }}
            tone="danger"
            active
            broken
          />
        ) : null}
        <Street street={street} v={v} ko={ko} between={!g && !vanished} tones={tones} lit={lit} />
        <Device
          key="hub"
          kind="server"
          {...hub}
          size={v.pick(80, 46)}
          label={g ? (ko ? "서버" : "server") : ko ? "중계 서버" : "relay"}
          labelSize={v.pick(18, 14.3)}
          tone={
            s.chosen === "relay" ? "done" : SIDES.some((side) => hubGlow(side)) ? "teal" : "idle"
          }
        />
        {vanished ? (
          <Cross key="gone" {...middle} r={v.pick(12, 8)} />
        ) : k?.end === "dropped" ? (
          <Cross
            key={`drop-${k.from}`}
            x={street.at[goal!].x + street.size * 0.46}
            y={street.at[goal!].y - street.size * 0.4}
            r={v.pick(12, 8)}
          />
        ) : null}
        {g ? (
          SIDES.map((side) => (
            <Board
              key={`list-${side}`}
              x={v.cx + ((side === "a") === g.swapped ? 1 : -1) * v.pick(210, 97)}
              y={v.pick(420, 352)}
              size={size}
              // 좁은 화면에서는 고정폭 글자 열여덟 자와 영어 낱말이 한 줄에 들어가지 않는다
              mono={!v.narrow}
              slots={3}
              title={ko ? `${side.toUpperCase()} 의 목록` : `${side.toUpperCase()}'s list`}
              cols={[
                { label: ko ? "어디" : "which", w: v.pick(100, 54) },
                { label: ko ? "주소와 포트" : "address and port", w: v.pick(230, 128) },
              ]}
              rows={listOf(side)}
            />
          ))
        ) : (
          <Board
            key="checks"
            x={v.cx}
            y={v.pick(420, 352)}
            size={v.pick(16, 12.5)}
            slots={3}
            title={ko ? "A 가 두드릴 B 의 주소" : "B's addresses for A to knock on"}
            cols={[
              { label: ko ? "어디" : "which", w: v.pick(110, 64) },
              { label: ko ? "주소와 포트" : "address and port", w: v.pick(230, 164) },
              { label: ko ? "답" : "answer", w: v.pick(130, 84) },
            ]}
            rows={WAYS.map((way) => ({
              key: way,
              cells: [wayName[way], s.lists.b[way], said[s.results[way]]],
              // 고른 뒤에는 고른 줄만 빛난다
              tone: s.chosen && s.chosen !== way ? undefined : judged[s.results[way]],
              lift: s.chosen === way,
              dim: s.chosen !== null && s.chosen !== way,
            }))}
          />
        )}
      </>
    );
  },
);
