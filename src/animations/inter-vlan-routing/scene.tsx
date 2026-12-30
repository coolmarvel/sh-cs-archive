"use client";

// VLAN 사이 라우팅 (NET-016): 아래에 PC, 스위치, 서버, 위에 라우터와 VLAN 마다의 주소. 올라가는 길은 왼쪽(보라, 10),
// 내려오는 길은 오른쪽(청록, 20)이다. 맨 아래는 지금 이 패킷의 칸 넷이고 바뀐 칸에 테를 두른다.
import {
  Block,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { IP, describe, scenarios, type RouteState } from "./frames";

export default scene(
  { ko: "VLAN 사이는 라우터가 잇는다", en: "A router joins the VLANs" },
  { scenarios, describe },
  (s, v, ko) => {
    const router = v.pick({ x: 480, y: 140 }, { x: 200, y: 84 });
    const hub = v.pick({ x: 480, y: 300 }, { x: 200, y: 206 });
    const a = v.pick({ x: 118, y: 300 }, { x: 60, y: 276 });
    const server = v.pick({ x: 842, y: 300 }, { x: 340, y: 276 });
    const side = v.pick(78, 50);
    const p10 = { x: hub.x - side, y: hub.y };
    const p20 = { x: hub.x + side, y: hub.y };
    const plate = v.pick({ w: 42, h: 36 }, { w: 30, h: 24 });
    const top = { x: hub.x, y: hub.y - v.pick(61, 39) };
    const spot: Record<NonNullable<RouteState["at"]>, Point> = v.pick(
      {
        a: { x: 280, y: 256 },
        up: { x: 368, y: 204 },
        router: { x: 480, y: 68 },
        down: { x: 592, y: 204 },
        server: { x: 680, y: 256 },
      },
      {
        a: { x: 64, y: 222 },
        up: { x: 126, y: 138 },
        router: { x: 200, y: 34 },
        down: { x: 274, y: 138 },
        server: { x: 336, y: 222 },
      },
    );
    // 패킷은 선과 장비를 따라간다
    const lift = { x: hub.x, y: spot.up.y };
    const path: Partial<Record<NonNullable<RouteState["at"]>, readonly Point[]>> = {
      up: [spot.a, p10, hub, lift, spot.up],
      router: s.inside
        ? [spot.a, p10, hub, router, spot.router]
        : [spot.up, lift, router, spot.router],
      down: [spot.router, router, lift, spot.down],
      server: [spot.down, lift, hub, p20, spot.server],
    };
    const { packet } = s;
    const past = s.at === "down" || s.at === "server";
    const tone: Tone = past ? "teal" : "violet";
    const cells = [
      {
        id: "tag" as const,
        label: packet.tag ? String(packet.tag) : ko ? "없음" : "none",
        sub: ko ? "태그" : "tag",
        w: v.pick(130, 62),
      },
      {
        id: "mac" as const,
        label: packet.mac === "router" ? (ko ? "라우터" : "router") : ko ? "서버" : "server",
        sub: ko ? "목적지 MAC" : "to MAC",
        w: v.pick(180, 88),
      },
      { id: "ip" as const, label: IP.server, sub: ko ? "목적지 IP" : "to IP", w: v.pick(240, 134) },
      { id: "ttl" as const, label: String(packet.ttl), sub: "TTL", w: v.pick(120, 58) },
    ];
    const gap = v.pick(10, 6);
    const span = cells.reduce((n, c) => n + c.w + gap, -gap);
    let run = v.cx - span / 2;
    const gates = [
      {
        id: "g10",
        x: router.x - v.pick(182, 128),
        ip: IP.gate10,
        vlan: 10,
        tone: "violet" as const,
      },
      { id: "g20", x: router.x + v.pick(182, 128), ip: IP.gate20, vlan: 20, tone: "teal" as const },
    ];
    return (
      <>
        {s.inside ? (
          <Zone
            key="box"
            x={v.cx}
            y={v.pick(194, 130)}
            w={v.pick(620, 384)}
            h={v.pick(328, 232)}
            label={ko ? "3계층 스위치" : "Layer 3 switch"}
            labelAt="left"
            on
          />
        ) : null}
        <Wire key="a" from={a} to={p10} />
        <Wire key="server" from={server} to={p20} />
        <Wire key="trunk" from={router} to={top} />
        {s.at === "a" ? <Wire key="go-a" from={a} to={p10} tone="violet" active /> : null}
        {s.at === "up" || (s.inside && s.at === "router") ? (
          <Wire key="go-up" from={top} to={router} tone="violet" active />
        ) : null}
        {s.at === "down" ? <Wire key="go-down" from={router} to={top} tone="teal" active /> : null}
        {s.at === "server" ? (
          <Wire key="go-server" from={p20} to={server} tone="teal" active />
        ) : null}
        <Device
          key="router"
          kind="router"
          {...router}
          size={v.pick(100, 58)}
          tone={s.at === "router" ? "active" : "idle"}
          lift={s.at === "router"}
        />
        {gates.map((g) => (
          <Block
            key={g.id}
            x={g.x}
            y={router.y}
            w={v.pick(200, 122)}
            h={v.pick(64, 42)}
            size={v.pick(20, 13)}
            label={g.ip}
            sub={ko ? `VLAN ${g.vlan} 쪽 주소` : `VLAN ${g.vlan} side`}
            tone={g.tone}
          />
        ))}
        <Device
          key="a-pc"
          kind="pc"
          {...a}
          size={v.pick(92, 50)}
          label={ko ? "급여 A" : "Payroll A"}
          sub={IP.a}
          labelSize={v.pick(19, 14.5)}
          tone="violet"
        />
        <Device
          key="server-box"
          kind="server"
          {...server}
          size={v.pick(92, 50)}
          label={ko ? "서버" : "Server"}
          sub={IP.server}
          labelSize={v.pick(19, 14.5)}
          tone="teal"
          lift={s.at === "server"}
          after={s.at === "server" ? 1 : 0}
        />
        <Device
          key="switch"
          kind="switch"
          {...hub}
          size={v.pick(116, 68)}
          tone={s.at && s.at !== "router" ? "active" : "idle"}
        />
        <Block key="p10" {...p10} {...plate} size={v.pick(19, 13)} label="10" tone="violet" />
        <Block key="p20" {...p20} {...plate} size={v.pick(19, 13)} label="20" tone="teal" />
        {s.inside ? null : (
          <Block
            key="top"
            {...top}
            w={v.pick(74, 56)}
            h={v.pick(34, 24)}
            size={v.pick(19, 13)}
            label="10 20"
            tone="dark"
          />
        )}
        {s.at ? (
          <Block
            key="packet"
            {...spot[s.at]}
            w={v.pick(124, 84)}
            h={v.pick(42, 28)}
            size={v.pick(18, 12.5)}
            label={ko ? "서버에게" : "to server"}
            mono={false}
            tone={tone}
            from={a}
            via={path[s.at]}
          />
        ) : null}
        {s.at
          ? cells.map((c) => {
              run += c.w + gap;
              const lit = c.id !== "ip" && s.changed.includes(c.id);
              return (
                <Block
                  key={`cell-${c.id}`}
                  x={run - gap - c.w / 2}
                  y={v.pick(458, 392)}
                  w={c.w}
                  h={v.pick(74, 48)}
                  size={v.pick(24, 14.5)}
                  label={c.label}
                  sub={c.sub}
                  tone={lit ? "focus" : s.at === "router" && c.id === "ip" ? "active" : "dark"}
                  lift={lit || (s.at === "router" && c.id === "ip")}
                />
              );
            })
          : null}
        {s.at ? (
          <Say
            key="now"
            x={v.cx}
            y={v.pick(404, 354)}
            text={ko ? "지금 이 패킷" : "This packet now"}
            size={v.pick(18, 13)}
            dim
          />
        ) : null}
        {s.note ? (
          <Pill
            key="note"
            x={v.cx}
            y={v.pick(450, 376)}
            text={s.note}
            tone="done"
            size={v.pick(21, 14)}
          />
        ) : null}
      </>
    );
  },
);
