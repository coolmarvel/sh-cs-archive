"use client";

// UDP 소켓 (NET-013): 가운데가 우편함(소켓 하나), 왼쪽이 편지를 보내는 PC, 오른쪽이 프로그램이다.
// 편지는 아래부터 쌓이고, 먼저 온 맨 아래 것부터 나간다.
import { Block, Cross, Device, ScenePlayer, Wire, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PORT, describe, scenarios, type Peer } from "./frames";

const PEERS = ["A", "B", "C"] as const;
const TONE = { A: "active", B: "violet", C: "teal" } as const;

export function UdpSocketsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "우편함 하나로 모두를 받는다" : "One mailbox for everyone"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const two = !s.peers.includes("C") && s.peers.length === 2;
        const guest = (p: Peer): Point =>
          v.narrow
            ? { x: two ? 76 + PEERS.indexOf(p) * 112 : 56 + PEERS.indexOf(p) * 76, y: 58 }
            : { x: 130, y: two ? 150 + PEERS.indexOf(p) * 230 : 92 + PEERS.indexOf(p) * 168 };
        const box = v.pick({ x: 490, y: 276, w: 270, h: 370 }, { x: 132, y: 302, w: 220, h: 264 });
        const app: Point = v.pick({ x: 820, y: 262 }, { x: 326, y: 256 });
        const letterW = v.pick(206, 168);
        const letterH = v.pick(56, 44);
        const slot = (i: number): Point => ({
          x: box.x,
          y: box.y + box.h / 2 - v.pick(52, 40) - i * v.pick(72, 56),
        });
        const hand: Point = v.pick({ x: 790, y: 418 }, { x: 326, y: 354 });
        const door = (p: Peer): Point =>
          v.narrow
            ? { x: guest(p).x, y: box.y - box.h / 2 - 8 }
            : { x: box.x - box.w / 2, y: guest(p).y };
        const inside = s.box;
        return (
          <>
            {s.peers.map((p) => {
              const bad = s.dropped?.from === p;
              const live = s.now === p || s.now === "names" || s.reply === p;
              const a = v.pick(
                { x: guest(p).x + 62, y: guest(p).y },
                { x: guest(p).x, y: guest(p).y + 60 },
              );
              return (
                <Wire
                  key={`wire-${p}`}
                  from={s.reply === p ? door(p) : a}
                  to={s.reply === p ? a : door(p)}
                  tone={bad ? "danger" : TONE[p]}
                  active={live && !bad}
                  broken={bad}
                  dim={!live && !bad}
                  arrow={live || bad}
                />
              );
            })}
            <Wire
              key="app-wire"
              from={{ x: box.x + box.w / 2 + v.pick(12, 8), y: app.y }}
              to={{ x: app.x - v.pick(58, 36), y: app.y }}
              tone="active"
              active={s.now === "app"}
            />
            <Block
              key="box"
              x={box.x}
              y={box.y}
              w={box.w}
              h={box.h}
              depth={v.pick(18, 10)}
              tone="dark"
              lift={s.now === "box"}
              labelAt="top"
              label={ko ? `소켓 :${PORT}` : `Socket :${PORT}`}
              mono={false}
              size={v.pick(24, 16)}
            />
            <Block
              key="peer"
              x={box.x}
              y={box.y - box.h / 2 + v.pick(84, 58)}
              w={letterW}
              h={v.pick(44, 32)}
              depth={v.pick(7, 5)}
              tone={s.peer ? "focus" : "ghost"}
              lift={s.peer !== null && s.now === "box"}
              label={
                s.peer
                  ? ko
                    ? `상대는 ${s.peer} 만`
                    : `only from ${s.peer}`
                  : ko
                    ? "상대는 누구든"
                    : "from anyone"
              }
              mono={false}
              size={v.pick(19, 13.5)}
            />
            {s.peers.map((p) => (
              <Device
                key={`guest-${p}`}
                kind="pc"
                x={guest(p).x}
                y={guest(p).y}
                size={v.pick(84, 48)}
                label={`PC ${p}`}
                labelSize={v.pick(19, 13.5)}
                tone={s.dropped?.from === p ? "danger" : TONE[p]}
                lift={s.now === p}
              />
            ))}
            <Device
              key="app"
              kind="terminal"
              x={app.x}
              y={app.y}
              size={v.pick(100, 60)}
              label={ko ? "프로그램" : "Program"}
              labelSize={v.pick(19, 13.5)}
              tone={s.now === "app" ? "focus" : "done"}
              lift={s.now === "app"}
            />
            {inside.map((l, i) => (
              <Block
                key={`letter-${l.id}`}
                x={slot(i).x}
                y={slot(i).y}
                w={letterW}
                h={letterH}
                depth={v.pick(9, 6)}
                tone={TONE[l.from]}
                label={ko ? `${l.from} 가 보냄` : `From ${l.from}`}
                mono={false}
                size={v.pick(21, 14.5)}
                from={guest(l.from)}
                via={[door(l.from), slot(i)]}
              />
            ))}
            {s.inHand ? (
              <Block
                key={`letter-${s.inHand.id}`}
                x={hand.x}
                y={hand.y}
                w={v.pick(206, 120)}
                h={letterH}
                depth={v.pick(9, 6)}
                tone={TONE[s.inHand.from]}
                lift
                label={ko ? `${s.inHand.from} 가 보냄` : `From ${s.inHand.from}`}
                mono={false}
                size={v.pick(21, 14.5)}
              />
            ) : null}
            {s.reply ? (
              <Block
                key={`reply-${s.reply}`}
                x={v.pick((guest(s.reply).x + 62 + door(s.reply).x) / 2 + 8, guest(s.reply).x)}
                y={v.pick(guest(s.reply).y - 4, 142)}
                w={v.pick(96, 64)}
                h={v.pick(44, 28)}
                depth={v.pick(8, 5)}
                tone="focus"
                label={s.peer ? (ko ? "편지" : "Letter") : ko ? "답장" : "Reply"}
                mono={false}
                size={v.pick(20, 14)}
                from={app}
                via={[
                  { x: box.x, y: app.y },
                  {
                    x: v.pick((guest(s.reply).x + 62 + door(s.reply).x) / 2 + 8, guest(s.reply).x),
                    y: v.pick(guest(s.reply).y - 4, 142),
                  },
                ]}
              />
            ) : null}
            {s.dropped ? (
              <Cross
                key="drop"
                x={v.pick(
                  (guest(s.dropped.from).x + 62 + door(s.dropped.from).x) / 2,
                  door(s.dropped.from).x,
                )}
                y={v.pick(guest(s.dropped.from).y, 142)}
                r={v.pick(19, 13)}
                after={0.6}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
