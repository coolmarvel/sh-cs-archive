"use client";

// 흐름 제어와 혼잡 제어 (NET-014): 왼쪽 더미에서 오른쪽 더미로, 가운데의 네 칸을 지나간다.
// 첫 장면의 네 칸은 받는 버퍼, 둘째 장면의 네 칸은 라우터의 줄이다. 아래의 수 둘이 브레이크다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  spread,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SLOTS, describe, scenarios } from "./frames";

export function TcpWindowsScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "브레이크 둘: 받는 창과 혼잡 창" : "Two brakes: receive window, congestion window"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const size = v.pick(58, 33);
        const gap = v.pick(66, 37);
        const left = v.pick(130, 52);
        const right = v.pick(822, 343);
        const rowY = v.pick(92, 72);
        const slotY = v.pick(232, 168);
        const deviceY = v.pick(396, 266);
        const road = s.kind === "road";
        /** 두 칸씩 쌓은 더미. 보낼 더미는 1 이 맨 위, 도착한 더미는 1 이 맨 아래다 */
        const pile = (x: number, i: number, row = Math.floor(i / 2)): Point => ({
          x: spread(x, 2, gap, i % 2),
          y: rowY + row * gap,
        });
        const slot = (i: number): Point => ({
          x: spread(v.cx, SLOTS, v.pick(68, 39), i),
          y: slotY,
        });
        const middle = s.at.flatMap((p, i) => (p === "middle" ? [i] : []));
        const lost = s.at.flatMap((p, i) => (p === "lost" ? [i] : []));
        const flowing = middle.length > 0;
        const gate = { w: v.pick(166, 128), h: v.pick(78, 60), y: v.pick(404, 372) };
        const both = road && s.cwnd !== null;
        const gateX = (i: number) => (both ? spread(v.cx, 2, v.pick(186, 146), i) : v.cx);
        return (
          <>
            <Wire
              key="in"
              from={{ x: left + v.pick(84, 42), y: slotY }}
              to={{ x: slot(0).x - v.pick(44, 24), y: slotY }}
              active={flowing}
              arrow
            />
            <Wire
              key="out"
              from={{ x: slot(SLOTS - 1).x + v.pick(50, 26), y: slotY }}
              to={{ x: right - v.pick(84, 42), y: slotY }}
              active={s.at.includes("done")}
              tone="done"
              arrow
            />
            <Device
              key="sender"
              kind="pc"
              x={left}
              y={deviceY}
              size={v.pick(92, 58)}
              label={ko ? "보내는 쪽" : "Sender"}
              labelSize={v.pick(19, 14)}
            />
            <Device
              key="receiver"
              kind={road ? "server" : "terminal"}
              x={right}
              y={deviceY}
              size={v.pick(92, 58)}
              label={road ? (ko ? "받는 쪽" : "Receiver") : ko ? "받는 앱" : "Its app"}
              labelSize={v.pick(19, 14)}
              tone={s.at.includes("done") ? "done" : "idle"}
            />
            <Shelf
              key="shelf"
              x={v.cx}
              y={slotY + size / 2 + v.pick(8, 7)}
              w={v.pick(290, 164)}
              tone={lost.length ? "danger" : "dark"}
            />
            <Say
              key="place"
              x={v.cx}
              y={slotY + size / 2 + v.pick(40, 30)}
              text={
                road
                  ? ko
                    ? "라우터의 줄 4칸"
                    : "Router queue, 4 places"
                  : ko
                    ? "받는 버퍼 4칸"
                    : "Receive buffer, 4 places"
              }
              size={v.pick(19, 13)}
            />
            {Array.from({ length: SLOTS }, (_, i) => (
              <Block key={`slot-${i}`} {...slot(i)} w={size} h={size} tone="ghost" />
            ))}
            {s.at.map((p, i) => {
              const where =
                p === "send"
                  ? pile(left, i)
                  : p === "done"
                    ? pile(right, i, 3 - Math.floor(i / 2))
                    : p === "lost"
                      ? { x: slot(lost.indexOf(i)).x, y: slotY - v.pick(92, 58) }
                      : slot(SLOTS - 1 - middle.indexOf(i));
              return (
                <Block
                  key={`piece-${i}-${s.copy[i]}`}
                  {...where}
                  w={size}
                  h={size}
                  tone={p === "lost" ? "danger" : p === "done" ? "done" : "active"}
                  label={String(i + 1)}
                  size={v.pick(26, 17)}
                  after={p === "send" ? 0 : (i % 4) * 0.16}
                />
              );
            })}
            {lost.length ? (
              <Cross
                key="cross"
                x={v.cx}
                y={slotY - v.pick(136, 88)}
                r={v.pick(19, 13)}
                after={1.6}
              />
            ) : null}
            {s.rwnd !== null ? (
              <Block
                key="rwnd"
                x={gateX(0)}
                y={gate.y}
                w={gate.w}
                h={gate.h}
                mono={false}
                tone={s.look === "rwnd" ? "focus" : s.look === "min" ? "idle" : "violet"}
                label={String(s.rwnd)}
                sub={ko ? "받는 창" : "receive window"}
                size={v.pick(32, 24)}
                lift={s.look === "rwnd"}
                dim={s.look === "min"}
                from={{ x: road ? right : v.cx, y: road ? deviceY : slotY }}
              />
            ) : null}
            {s.cwnd !== null ? (
              <Block
                key="cwnd"
                x={gateX(1)}
                y={gate.y}
                w={gate.w}
                h={gate.h}
                mono={false}
                tone={s.look === "cwnd" || s.look === "min" ? "focus" : "teal"}
                label={String(s.cwnd)}
                sub={ko ? "혼잡 창" : v.pick("congestion window", "congestion")}
                size={v.pick(32, 24)}
                lift={s.look === "cwnd" || s.look === "min"}
                from={{ x: left, y: deviceY }}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
