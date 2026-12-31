"use client";

// 상대마다 문이 바뀌는 공유기 (NET-024): 파랑은 A 가, 보라는 B 가 보낸 것, 주황은 방금 내준 문, 초록은 들어간 것, 빨강은 버려진 것이다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { HOST, PEERS, describe, scenarios, type Peer } from "./frames";

export default scene(
  { ko: "상대마다 문이 바뀌는 공유기", en: "A router whose door moves" },
  { scenarios, describe },
  (s, v, ko) => {
    // 넓은 화면은 왼쪽에서 오른쪽으로, 좁은 화면은 위에서 아래로 나간다
    const lane: Record<Peer, number> = v.pick(
      { s1: 98, s2: 228, b: 358 },
      { s1: 66, s2: 200, b: 334 },
    );
    const a: Point = v.pick({ x: 96, y: lane.s2 }, { x: 66, y: 62 });
    const gate: Point = v.pick({ x: 296, y: lane.s2 }, { x: 200, y: 62 });
    const door = (to: Peer): Point =>
      s.moves
        ? v.pick({ x: 496, y: lane[to] }, { x: lane[to], y: 176 })
        : v.pick({ x: 456, y: lane.s2 }, { x: 200, y: 162 });
    const far = (to: Peer): Point => v.pick({ x: 712, y: lane[to] }, { x: lane[to], y: 262 });
    const home: Point = v.pick({ x: 864, y: lane.b }, { x: lane.b, y: 352 });
    const size = v.pick(76, 44);
    const text = v.pick(18, 14.3);
    const box = { w: v.pick(108, 74), h: v.pick(40, 28), size: v.pick(18, 13) };
    const k = s.knock;
    const back = k?.from === "b";
    const shown = s.moves ? s.doors : s.doors.slice(0, 1);
    // A 에게서 상대까지 이번 단계에 지나간 길
    const goes = (to: Peer) => (s.open ? to === "b" : s.calling === to);
    const reached = (to: Peer) => goes(to) && k?.fate !== "moving";
    const hue: Tone = s.open ? "done" : "active";
    const names: Record<Peer, string> = {
      s1: "S1",
      s2: "S2",
      b: ko ? "B 의 공유기" : "B's router",
    };
    // B 가 두드린 문. 그 문이 누구에게 열린 것이든 B 의 길에서 온다
    // 넓은 화면의 선은 모두 옆으로 떠나 옆으로 닿는다. 위아래로 떠나면 위쪽 길과 아래쪽 길의 모양이 달라진다
    const side = (p: Point, half: number, sign: 1 | -1): Point =>
      v.narrow ? p : { x: p.x + sign * half, y: p.y };
    const outOf = (p: Point, half: number) => side(p, half, 1);
    const into = (p: Point, half: number) => side(p, half, -1);
    const letIn = back && k.fate === "in";
    const target = back ? shown.find((d) => d.port === k.port) : undefined;
    const learned = s.waiting && !k && !s.open;
    const waits = `${HOST}${s.strict ? `:${s.told}` : ""}`;
    return (
      <>
        <Wire
          key="a-gate"
          from={letIn ? gate : a}
          to={letIn ? a : gate}
          tone={letIn ? "violet" : hue}
          active={s.calling !== null || s.open || letIn}
          arrow={s.calling !== null || letIn}
        />
        {shown.map((d) => (
          <Wire
            key={`gate-${d.port}`}
            from={outOf(gate, size / 2)}
            to={into(door(d.to), box.w / 2)}
            tone={letIn ? "violet" : hue}
            active={
              s.open || letIn
                ? !s.moves || d.to === "b"
                : !s.moves
                  ? s.calling !== null
                  : goes(d.to)
            }
          />
        ))}
        {PEERS.map((to) => {
          const mine = shown.find((d) => !s.moves || d.to === to);
          if (!mine || !s.doors.some((d) => d.to === to)) return null;
          return (
            <Wire
              key={`door-${to}`}
              from={back && to === "b" ? into(far(to), size / 2) : outOf(door(to), box.w / 2)}
              to={back && to === "b" ? outOf(door(to), box.w / 2) : into(far(to), size / 2)}
              tone={back && to === "b" ? "violet" : hue}
              active={(back && to === "b") || reached(to) || (goes(to) && s.open)}
              arrow={!s.open && ((back && to === "b") || reached(to))}
            />
          );
        })}
        {back && target && target.to !== "b" ? (
          <Wire
            key="stray"
            from={into(far("b"), size / 2)}
            to={v.pick({ x: door(target.to).x, y: door(target.to).y + box.h / 2 }, door(target.to))}
            tone="violet"
            active
            arrow
          />
        ) : null}
        <Wire
          key="home"
          from={back ? home : far("b")}
          to={back ? far("b") : home}
          tone={s.open ? "done" : back ? "violet" : "done"}
          active={s.open || back || (k?.from === "a" && k.fate === "in")}
          arrow={!s.open && (back || (k?.from === "a" && k.fate === "in"))}
        />
        <Device
          key="a"
          kind="pc"
          {...a}
          size={size}
          label="A"
          labelSize={text}
          tone={s.open || (back && k.fate === "in") ? "done" : s.calling ? "active" : "idle"}
        />
        <Device
          key="gate"
          kind="router"
          {...gate}
          size={size}
          label={ko ? "A 의 공유기" : "A's router"}
          labelSize={text}
          tone={
            back && k.fate === "dropped"
              ? "danger"
              : s.open || (back && k.fate === "in")
                ? "done"
                : s.calling
                  ? "focus"
                  : "idle"
          }
        />
        {PEERS.map((to) => (
          <Device
            key={to}
            kind={to === "b" ? "router" : "server"}
            {...far(to)}
            size={size}
            label={names[to]}
            labelSize={text}
            tone={
              to !== "b"
                ? s.calling === to
                  ? "active"
                  : "idle"
                : k?.from === "a" && k.fate === "dropped"
                  ? "danger"
                  : s.open || (k?.from === "a" && k.fate === "in")
                    ? "done"
                    : learned
                      ? "violet"
                      : "idle"
            }
          />
        ))}
        <Device
          key="b"
          kind="pc"
          {...home}
          size={size}
          label="B"
          labelSize={text}
          tone={s.open || (k?.from === "a" && k.fate === "in") ? "done" : back ? "violet" : "idle"}
        />
        {shown.map((d) => (
          <Block
            key={`door-${d.port}`}
            {...door(d.to)}
            {...box}
            label={String(d.port)}
            tone={
              back && target === d
                ? k.fate === "dropped"
                  ? "danger"
                  : "done"
                : s.open && (d.to === "b" || !s.moves)
                  ? "done"
                  : s.calling === d.to || (!s.moves && s.calling)
                    ? "focus"
                    : "dark"
            }
            lift={s.calling === d.to && !back}
          />
        ))}
        {k?.fate === "dropped" ? (
          <Cross
            key={`no-${k.from}`}
            x={back ? door(target!.to).x + box.w / 2 : far("b").x + size * 0.46}
            y={back ? door(target!.to).y - box.h / 2 : far("b").y - size * 0.36}
            r={v.pick(12, 8)}
          />
        ) : null}
        <Say
          key="doors"
          x={v.pick(door("s1").x, 314)}
          y={v.pick(door("s1").y - 40, gate.y)}
          text={
            v.narrow
              ? ko
                ? "네모: 바깥 포트"
                : "box: outside port"
              : ko
                ? "바깥 포트"
                : "outside port"
          }
          size={v.pick(16, 12.5)}
        />
        <Pill
          key="waits"
          x={v.cx}
          y={v.pick(482, 430)}
          size={v.pick(17, 12.5)}
          tone={s.open ? "done" : s.told ? "violet" : "idle"}
          text={
            s.waiting
              ? ko
                ? `B 의 공유기가 들여보낼 상대: ${waits}${s.strict ? "" : " 의 아무 포트"}`
                : `B's router lets in: ${waits}${s.strict ? "" : ", any port"}`
              : s.told
                ? ko
                  ? `B 가 들은 A 의 바깥 주소: ${HOST}:${s.told}`
                  : `B was told: ${HOST}:${s.told}`
                : ko
                  ? "B 는 아직 A 의 주소를 모른다"
                  : "B does not know A's address yet"
          }
        />
      </>
    );
  },
);
