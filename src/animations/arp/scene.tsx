"use client";

// ARP (NET-005): 왼쪽에 묻는 A, 가운데 스위치, 오른쪽에 세 장비. 질문은 세 갈래로 퍼지고 주인만 불이 켜진다.
// A 위의 카드가 A 가 아는 것이다. 좁은 쪽은 위에서 아래로 흐른다. 이름은 길을 비켜 두어 패킷이 덮지 않는다.
import {
  Block,
  Card,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type Point,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { HOSTS, OTHERS, describe, scenarios, type HostId } from "./frames";

const PACKET_TONE: Record<"question" | "answer" | "data", Tone> = {
  question: "focus",
  answer: "done",
  data: "active",
};

export function ArpScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "ARP: 이 IP 를 쓰는 분?" : "ARP: who has this IP?"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const a = v.pick({ x: 178, y: 392 }, { x: 200, y: 168 });
        const hub = v.pick({ x: 522, y: 392 }, { x: 200, y: 262 });
        const side: Record<string, Point> = {
          b: v.pick({ x: 840, y: 92 }, { x: 64, y: 368 }),
          c: v.pick({ x: 840, y: 242 }, { x: 200, y: 368 }),
          r: v.pick({ x: 840, y: 392 }, { x: 336, y: 368 }),
        };
        // 갈래 위에서 패킷이 멈추는 자리
        const stop: Record<string, Point> = {
          b: v.pick({ x: 692, y: 92 }, { x: 64, y: 316 }),
          c: v.pick({ x: 692, y: 242 }, { x: 200, y: 316 }),
          r: v.pick({ x: 692, y: 392 }, { x: 336, y: 316 }),
        };
        const door = v.pick({ x: 340, y: 392 }, { x: 200, y: 216 });
        const spot = (at: string) => (at === "door" ? door : stop[at]);
        const bend = (h: HostId): Point =>
          v.pick({ x: 580, y: side[h].y }, { x: side[h].x, y: 290 });
        // 좁은 쪽에서 답 상자는 장비보다 넓다. 가장자리 장비에서 떠날 때 무대 밖으로 나가지 않게 안쪽에서 출발한다
        const inside = (at: Point): Point =>
          v.pick(at, { x: Math.min(312, Math.max(83, at.x)), y: at.y });
        // 패킷은 날아가지 않고 선을 따라간다
        const route = (from: HostId | "switch", to: string): Point[] => [
          ...(from === "a"
            ? [a]
            : from === "switch"
              ? []
              : [inside(side[from]), inside(bend(from))]),
          ...(from === "a" && to === "door" ? [] : [hub]),
          ...(to === "door" ? [] : [bend(to as HostId)]),
          spot(to),
        ];
        const targets = !p ? [] : p.at === "all" ? OTHERS : [p.at];
        const size = v.pick(18, 12.5);
        const packetW =
          p?.kind === "data"
            ? v.pick(110, 76)
            : p?.kind === "answer"
              ? v.pick(192, 142)
              : v.pick(164, 104);
        const tone = (h: HostId): Tone =>
          s.owner === h ? "done" : s.ignored.includes(h) ? "idle" : "active";
        return (
          <>
            <Wire key="w-a" from={a} to={hub} />
            {OTHERS.map((h) => (
              <Wire
                key={`w-${h}`}
                from={hub}
                bend={[bend(h)]}
                to={side[h]}
                dim={s.ignored.includes(h)}
              />
            ))}
            {/* 빛은 패킷이 가는 쪽으로 흘러야 해서, 지금 쓰는 길만 그 방향으로 한 번 더 그린다 */}
            {p && p.from !== "switch" ? (
              <Wire
                key={`flow-a-${p.from === "a" ? "out" : "in"}`}
                from={p.from === "a" ? a : hub}
                to={p.from === "a" ? hub : a}
                tone={PACKET_TONE[p.kind]}
                active
              />
            ) : null}
            {p
              ? OTHERS.map((h) =>
                  p.at === "all" || p.at === h ? (
                    <Wire
                      key={`flow-${h}-out`}
                      from={hub}
                      bend={[bend(h)]}
                      to={side[h]}
                      tone={PACKET_TONE[p.kind]}
                      active
                    />
                  ) : p.at === "door" && p.from === h ? (
                    <Wire
                      key={`flow-${h}-in`}
                      from={side[h]}
                      bend={[bend(h)]}
                      to={hub}
                      tone={PACKET_TONE[p.kind]}
                      active
                    />
                  ) : null,
                )
              : null}
            {/* 장비보다 먼저 그린다: 패킷은 스위치 뒤로 지나간다 */}
            {p
              ? targets.map((h) => (
                  <Block
                    key={`${p.kind}-${h === "door" ? "a" : h}`}
                    x={spot(h).x}
                    y={spot(h).y}
                    w={packetW}
                    h={v.pick(48, 28)}
                    depth={v.pick(9, 5)}
                    tone={PACKET_TONE[p.kind]}
                    label={p.text}
                    mono={p.kind !== "data"}
                    size={size}
                    from={route(p.from, h)[0]}
                    via={route(p.from, h)}
                  />
                ))
              : null}
            <Device
              key="a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={v.pick(104, 56)}
              label={v.narrow ? undefined : "A"}
              sub={v.narrow ? undefined : HOSTS.a.ip}
              labelSize={20}
              tone={s.mac ? "done" : "active"}
              lift={p === null && s.owner === null}
            />
            {v.narrow ? <Say key="a-name" x={142} y={168} text="A" size={16} anchor="end" /> : null}
            <Device
              key="switch"
              kind="switch"
              x={hub.x}
              y={hub.y}
              size={v.pick(118, 72)}
              label={v.narrow ? undefined : ko ? "스위치" : "Switch"}
              labelSize={18}
              tone={p ? PACKET_TONE[p.kind] : "idle"}
            />
            {v.narrow ? (
              <Say
                key="switch-name"
                x={290}
                y={234}
                text={ko ? "스위치" : "Switch"}
                size={14}
                anchor="start"
              />
            ) : null}
            {OTHERS.map((h) => (
              <Device
                key={h}
                kind={h === "r" ? "router" : "pc"}
                x={side[h].x}
                y={side[h].y}
                size={v.pick(84, 54)}
                label={h === "r" ? (ko ? "라우터" : "Router") : h.toUpperCase()}
                sub={HOSTS[h].ip}
                labelSize={v.pick(18, 14.5)}
                tone={tone(h)}
                lift={s.owner === h}
                dim={s.ignored.includes(h)}
                after={s.owner === h && p === null ? 1 : 0}
              />
            ))}
            <Card
              key="note"
              x={v.pick(190, 200)}
              y={v.pick(182, 72)}
              w={v.pick(292, 236)}
              size={v.pick(18, 13.5)}
              tone="dark"
              title={ko ? "A 가 아는 것" : "What A knows"}
              rows={[
                { name: ko ? "목적지" : "To", value: s.dest },
                {
                  name: ko ? "물을 IP" : "Ask for",
                  value: s.ask ?? "?",
                  tone:
                    s.ask && s.mac === null && !s.owner && (p === null || p.at === "door")
                      ? "focus"
                      : undefined,
                },
                {
                  name: "MAC",
                  value: s.mac ?? "?",
                  tone: s.mac ? "done" : undefined,
                },
              ]}
            />
            {s.noted && p === null && s.mac === null ? (
              <Pill
                key="noted"
                x={stop.b.x}
                y={stop.b.y}
                text={ko ? "A 를 적음" : "knows A"}
                tone="done"
                size={v.pick(19, 13)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
