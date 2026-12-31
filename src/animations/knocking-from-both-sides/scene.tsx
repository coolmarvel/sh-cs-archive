"use client";

// 양쪽에서 함께 두드리기 (NET-024): 파랑은 A 가, 보라는 B 가 보낸 것, 초록은 들어간 것, 빨강은 버려진 것이다. 표는 공유기 바로 아래에 있다.
import {
  Block,
  Board,
  Cross,
  Device,
  Pill,
  Wire,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { describe, scenarios, type Side } from "./frames";
import { Street, routerOf, streetAt, type Stop } from "./street";

const COLOR: Record<Side, Tone> = { a: "active", b: "violet" };
const SIDES: readonly Side[] = ["a", "b"];

export default scene(
  { ko: "양쪽에서 함께 두드리기", en: "Knocking from both sides" },
  { scenarios, describe },
  (s, v, ko) => {
    const size = v.pick(16, 12.5);
    if (s.intro) {
      const street = streetAt(v, v.pick(228, 204));
      const hub: Point = { x: v.cx, y: v.pick(92, 78) };
      const busy = (side: Side) => s.asking === side || s.told;
      return (
        <>
          {SIDES.map((side) => {
            const gate = street.at[routerOf(side)];
            // 물을 때는 S 쪽으로, 알려 줄 때는 S 에서 온다
            const [from, to] = s.told ? [hub, gate] : [gate, hub];
            return (
              <Wire
                key={`to-s-${side}`}
                from={from}
                bend={[{ x: gate.x, y: hub.y }]}
                to={to}
                tone={s.told ? "teal" : COLOR[side]}
                active={busy(side)}
                arrow={busy(side)}
              />
            );
          })}
          <Street
            street={street}
            v={v}
            ko={ko}
            between={false}
            tones={{
              a: s.told ? "done" : s.asking === "a" ? COLOR.a : "idle",
              b: s.told ? "done" : s.asking === "b" ? COLOR.b : "idle",
            }}
            lit={{
              ...(busy("a") && { "a-ra": { tone: s.told ? "teal" : COLOR.a, back: s.told } }),
              ...(busy("b") && { "rb-b": { tone: s.told ? "teal" : COLOR.b, back: !s.told } }),
            }}
          />
          <Device
            key="s"
            kind="server"
            {...hub}
            size={v.pick(84, 48)}
            label="S"
            labelSize={v.pick(18, 14.3)}
            tone={s.asking || s.told ? "focus" : "idle"}
          />
          <Board
            key="seen"
            x={v.cx}
            y={v.pick(430, 366)}
            size={size}
            slots={2}
            title={ko ? "S 가 본 바깥 주소" : "Outside addresses S has seen"}
            cols={[
              { label: ko ? "누구" : "who", w: v.pick(90, 70) },
              { label: ko ? "바깥 주소" : "outside address", w: v.pick(240, 190) },
            ]}
            rows={SIDES.filter((side) => s.seen[side]).map((side) => ({
              key: side,
              cells: [side.toUpperCase(), s.seen[side]!],
              tone: s.told ? ("done" as const) : s.asking === side ? COLOR[side] : undefined,
            }))}
          />
        </>
      );
    }

    const street = streetAt(v, v.pick(196, 166));
    const k = s.knock;
    const above = (id: Stop): Point => ({
      x: street.at[id].x,
      y: street.at[id].y - street.size / 2 - v.pick(36, 26),
    });
    const stop: Stop | null = k && (k.at.inside ? k.at.side : routerOf(k.at.side));
    // 이 패킷이 떠난 집에서 지금 있는 곳까지 온 길
    const order: Stop[] = k?.from === "b" ? ["b", "rb", "ra", "a"] : ["a", "ra", "rb", "b"];
    const passed = stop ? order.indexOf(stop) : 0;
    const road = (id: "a-ra" | "ra-rb" | "rb-b") => {
      if (s.open) return { tone: "done" as const, both: true };
      if (!k) return undefined;
      const [l, r] = id.split("-") as [Stop, Stop];
      const step = Math.max(order.indexOf(l), order.indexOf(r));
      return step <= passed ? { tone: COLOR[k.from], back: k.from === "b" } : undefined;
    };
    const color = (side: Side): Tone =>
      s.open || (k?.fate === "in" && k.at.side === side)
        ? "done"
        : k?.from === side && k.fate === "moving"
          ? COLOR[side]
          : "idle";
    const tally = SIDES.filter((side) => s.sent[side]).map((side) =>
      ko
        ? `${side.toUpperCase()} 가 보낸 ${s.sent[side]}개 중 ${s.got[side]}개`
        : `${s.got[side]} of ${s.sent[side]} from ${side.toUpperCase()}`,
    );
    const judged = k && k.fate !== "moving" ? k.at.side : null;
    const writing = k?.fate === "moving" ? k.from : null;
    return (
      <>
        <Street
          street={street}
          v={v}
          ko={ko}
          tones={{
            a: color("a"),
            b: color("b"),
            [routerOf(judged ?? writing ?? "a")]: !k
              ? "done"
              : k.fate === "dropped"
                ? "danger"
                : k.fate === "in"
                  ? "done"
                  : "focus",
            ...(s.open && { rb: "done" }),
          }}
          lifts={writing ? [routerOf(writing)] : []}
          lit={{ "a-ra": road("a-ra"), "ra-rb": road("ra-rb"), "rb-b": road("rb-b") }}
        />
        {SIDES.map((side) => {
          const peer = s.table[side];
          const hit = judged === side && k?.fate === "in";
          return (
            <Board
              key={`table-${side}`}
              x={v.pick(street.at[routerOf(side)].x, side === "a" ? 104 : 296)}
              y={v.pick(368, 318)}
              size={size}
              slots={1}
              title={ko ? "들여보낼 상대" : "Lets in"}
              cols={[{ label: ko ? "주소와 포트" : "address and port", w: v.pick(230, 176) }]}
              rows={
                peer
                  ? [
                      {
                        key: "peer",
                        cells: [peer],
                        tone: hit || s.open ? "done" : writing === side ? "focus" : undefined,
                        lift: hit,
                      },
                    ]
                  : []
              }
            />
          );
        })}
        {k && stop ? (
          <Block
            key={k.name}
            {...above(stop)}
            w={v.pick(64, 44)}
            h={v.pick(36, 26)}
            size={v.pick(17, 13)}
            label={k.name}
            tone={k.fate === "dropped" ? "danger" : k.fate === "in" ? "done" : COLOR[k.from]}
            from={above(k.from)}
          />
        ) : null}
        {k?.fate === "dropped" && stop ? (
          <Cross
            key={`no-${k.name}`}
            x={above(stop).x + v.pick(32, 22)}
            y={above(stop).y - v.pick(18, 13)}
            r={v.pick(12, 8)}
          />
        ) : null}
        <Pill
          key="got"
          x={v.cx}
          y={v.pick(482, 412)}
          size={v.pick(17, 12.5)}
          tone={s.got.a + s.got.b ? "done" : "idle"}
          text={(ko ? "들어간 것: " : "let in: ") + tally.join(", ")}
        />
      </>
    );
  },
);
