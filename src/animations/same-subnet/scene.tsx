"use client";

// 같은 서브넷인가 (NET-006): 두 기계와 스위치, 위의 라우터. 울타리는 지금 판단하는 기계의 눈에 보이는 "내 망"이다.
// 주소와 선은 그대로인데 마스크가 바뀌면 울타리가 줄고 길이 달라진다.
import { Block, Card, Device, Pill, Say, ScenePlayer, Wire, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { IP, describe, scenarios, type Host } from "./frames";

export function SameSubnetScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 서브넷인지는 보내는 쪽의 마스크가 정한다" : "The sender's own mask decides"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const y = v.pick(356, 218);
        const spot = {
          a: { x: v.pick(176, 66), y },
          b: { x: v.pick(784, 334), y },
          router: { x: v.cx, y: v.pick(96, 68) },
          switch: { x: v.cx, y },
        };
        // 패킷이 서는 자리: 장비 옆의 선 위
        const stop = {
          a: { x: v.pick(294, 134), y },
          b: { x: v.pick(662, 265), y },
          router: { x: v.cx, y: v.pick(200, 132) },
        };
        const p = s.packet;
        const start = p
          ? p.from === "a" && p.at === "b" && s.views[0]?.same === false
            ? "router"
            : p.from
          : null;
        // 판단마다 울타리 하나. 넓은 것이 뒤로 가고, 둘 다 넓으면 하나만 그린다
        const wide = s.views.find((d) => d.same);
        const fences = [
          ...(wide ? [{ key: "wide", x: v.cx, w: v.pick(872, 380), same: true }] : []),
          ...s.views
            .filter((d) => !d.same)
            .map((d) => ({ key: "small", x: spot[d.host].x, w: v.pick(256, 108), same: false })),
        ];
        const both = s.views.length > 1;
        const lit = (h: Host) => p !== null && (start === h || p.at === h);
        // 좁은 쪽은 판단 카드가 아래 가운데에 하나, 둘이면 나란히 작게
        const cardAt = (h: Host) => (v.narrow ? (both ? { a: 98, b: 292 }[h] : 200) : spot[h].x);
        return (
          <>
            {fences.map((f) => (
              <Zone
                key={`fence-${f.key}`}
                x={f.x}
                y={v.pick(376, 228)}
                w={f.w}
                h={f.same ? v.pick(244, 152) : v.pick(220, 138)}
                tone={f.same ? "done" : "active"}
                on
              />
            ))}
            <Wire key="w-a" from={spot.a} to={spot.switch} active={lit("a")} />
            <Wire key="w-b" from={spot.b} to={spot.switch} active={lit("b")} />
            <Wire
              key="w-router"
              from={spot.switch}
              to={spot.router}
              active={start === "router" || p?.at === "router"}
            />
            <Device
              key="switch"
              kind="switch"
              x={spot.switch.x}
              y={spot.switch.y}
              size={v.pick(100, 54)}
              label={ko ? "스위치" : "Switch"}
              labelSize={v.pick(19, 13)}
              tone={p ? "active" : "idle"}
            />
            <Device
              key="router"
              kind="router"
              x={spot.router.x}
              y={spot.router.y}
              size={v.pick(104, 62)}
              tone={p?.at === "router" || start === "router" ? "active" : "idle"}
              lift={p?.at === "router"}
            />
            <Say
              key="router-name"
              x={spot.router.x + v.pick(68, 42)}
              y={spot.router.y + v.pick(16, 10)}
              text={ko ? "라우터" : "Router"}
              size={v.pick(20, 14)}
              anchor="start"
            />
            {(["a", "b"] as const).map((h) => (
              <Device
                key={h}
                kind="pc"
                x={spot[h].x}
                y={spot[h].y}
                size={v.pick(98, 56)}
                label={h.toUpperCase()}
                sub={`${IP[h]}/${s.masks[h]}`}
                labelSize={v.pick(22, 14.5)}
                tone={s.views.some((d) => d.host === h) || p?.at === h ? "active" : "idle"}
                lift={p ? p.at === h : s.views.some((d) => d.host === h)}
              />
            ))}
            {s.views.map((d) => (
              <Card
                key={`mask-${d.host}-${s.masks[d.host]}`}
                x={cardAt(d.host)}
                y={v.pick(118, 391)}
                w={v.pick(284, both ? 174 : 276)}
                size={v.pick(21, both ? 13 : 15)}
                tone="dark"
                title={
                  ko
                    ? `${d.host.toUpperCase()} 의 /${s.masks[d.host]} 로 뽑으면`
                    : `${d.host.toUpperCase()}'s /${s.masks[d.host]} mask gives`
                }
                from={spot[d.host]}
                lift={p === null}
                rows={[
                  { name: ko ? "나" : "Me", value: d.mine, tone: d.same ? "done" : "active" },
                  { name: ko ? "상대" : "Peer", value: d.peer, tone: d.same ? "done" : "danger" },
                ]}
              />
            ))}
            {s.views.map((d) => (
              <Pill
                key={`verdict-${d.host}`}
                x={cardAt(d.host)}
                y={v.pick(216, 320)}
                text={
                  d.same ? (ko ? "같은 서브넷" : "same subnet") : ko ? "다른 서브넷" : "different"
                }
                tone={d.same ? "done" : "danger"}
                size={v.pick(20, 13)}
                after={1}
              />
            ))}
            {p ? (
              <Block
                key={p.from === "a" ? "request" : "reply"}
                x={stop[p.at].x}
                y={stop[p.at].y}
                w={v.pick(100, 54)}
                h={v.pick(50, 30)}
                tone={p.from === "a" ? "focus" : "teal"}
                label={p.from === "a" ? (ko ? "요청" : "request") : ko ? "답장" : "reply"}
                mono={false}
                size={v.pick(23, 14)}
                lift
                from={spot[p.from]}
                via={
                  start === "router"
                    ? [stop.router, spot.switch, stop.b]
                    : p.at === "router"
                      ? [stop.a, spot.switch, stop.router]
                      : p.from === "a"
                        ? [stop.a, spot.switch, stop.b]
                        : [stop.b, spot.switch, stop.a]
                }
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
