"use client";

// IP 가 하는 일: 가운데가 위아래 두 길로 갈라진 망. 번호가 적힌 상자 셋이 저마다 길을 골라 가고, B 위에 온 차례로 쌓인다.
import { Block, Cross, Device, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IpState, type Place } from "./frames";

const LINKS: readonly [Place, Place][] = [
  ["A", "R1"],
  ["R1", "R2"],
  ["R1", "R3"],
  ["R2", "R4"],
  ["R3", "R4"],
  ["R4", "B"],
];

function draw(s: IpState, v: StageView, ko: boolean) {
  const mid = v.pick(314, 262);
  const x: Record<Place, number> = v.pick(
    { A: 106, R1: 292, R2: 480, R3: 480, R4: 668, B: 854 },
    { A: 38, R1: 119, R2: 200, R3: 200, R4: 281, B: 362 },
  );
  const y: Record<Place, number> = {
    A: mid,
    R1: mid,
    R2: mid - v.pick(120, 104),
    R3: mid + v.pick(120, 104),
    R4: mid,
    B: mid,
  };
  const size = v.pick(100, 58);
  const w = v.pick(96, 48);
  const h = v.pick(60, 40);
  const pile = v.pick(71, 48);
  /** 장비 바로 위. 양 끝에서는 아래부터 쌓인다 */
  const above = (p: Place, slot = 0) => ({
    x: x[p],
    y: y[p] - v.pick(88, 58) - slot * pile,
  });
  const waiting = s.packets.filter((p) => p.state === "waiting");
  const slots = s.packets.map((p) => {
    if (p.state === "waiting") return waiting.indexOf(p);
    return p.state === "arrived" ? s.arrived.indexOf(p.n) : 0;
  });
  const used = (a: Place, b: Place) =>
    s.naming ||
    s.packets.some(
      (p) => p.path.length > 1 && p.path.some((at, i) => at === a && p.path[i + 1] === b),
    );
  return (
    <>
      {LINKS.map(([a, b]) => (
        <Wire
          key={`${a}${b}`}
          from={{ x: x[a], y: y[a] + v.pick(12, 7) }}
          to={{ x: x[b], y: y[b] + v.pick(12, 7) }}
          active={used(a, b)}
        />
      ))}
      {(Object.keys(x) as Place[]).map((p) => (
        <Device
          key={p}
          kind={p === "A" || p === "B" ? "pc" : "router"}
          x={x[p]}
          y={y[p]}
          size={size}
          label={p}
          labelSize={v.pick(21, 15)}
          tone={
            s.packets.some((q) => q.at === p && q.path.length > 1 && q.state !== "lost")
              ? "active"
              : p === "A" || p === "B"
                ? "active"
                : s.naming
                  ? "focus"
                  : "idle"
          }
          lift={
            (s.naming && p !== "A" && p !== "B") ||
            s.packets.some((q) => q.at === p && q.state === "reading")
          }
        />
      ))}
      {s.missing ? (
        <Block
          key="gap"
          {...above("B", s.arrived.length)}
          w={w}
          h={h}
          tone="ghost"
          label="?"
          size={v.pick(26, 19)}
        />
      ) : null}
      {s.packets.map((p, i) => {
        const at = above(p.at, slots[i]);
        const path = p.path.map((q, j) => (j === p.path.length - 1 ? at : above(q)));
        return (
          <Block
            key={`${p.n}${p.again ? "again" : ""}`}
            x={at.x}
            y={at.y}
            w={w}
            h={h}
            depth={v.pick(12, 8)}
            label={String(p.n)}
            sub={ko ? "B 에게" : "to B"}
            size={v.pick(30, 18)}
            tone={
              p.state === "lost"
                ? "danger"
                : p.state === "reading"
                  ? "focus"
                  : p.again && p.path.length > 1
                    ? "violet"
                    : p.state === "arrived"
                      ? "done"
                      : p.state === "moving"
                        ? "active"
                        : "idle"
            }
            lift={p.state === "reading" || (p.again && p.path.length > 1)}
            from={p.again ? above("A") : undefined}
            via={path.length > 1 ? path : undefined}
          />
        );
      })}
      {s.packets
        .filter((p) => p.state === "lost")
        .map((p) => (
          <Cross
            key="lost"
            x={above(p.at).x + v.pick(50, 26)}
            y={above(p.at).y - v.pick(24, 18)}
            r={v.pick(18, 12)}
            after={2}
          />
        ))}
    </>
  );
}

export function WhatIpDoesScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "IP 는 패킷을 하나씩 따로 나른다" : "IP carries every packet on its own"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
