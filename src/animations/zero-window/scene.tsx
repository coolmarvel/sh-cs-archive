"use client";

// 창 0 과 창 탐색 (NET-014): 물탱크 둘 사이로 길이 하나 있다. 왼쪽 아래는 들은 창, 오른쪽 아래는 진짜 빈자리.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { RECV_MAX, SEND_MAX, describe, free, scenarios } from "./frames";

export function ZeroWindowScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "찬 탱크 둘과 창 탐색" : "Two full tanks and a window probe"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const tank = { w: v.pick(150, 96), h: v.pick(230, 150), y: v.pick(190, 190) };
        const send: Point = { x: v.pick(298, 78), y: tank.y };
        const recv: Point = { x: v.pick(662, 322), y: tank.y };
        const writer: Point = v.pick<Point>({ x: 112, y: tank.y }, { x: send.x, y: 58 });
        const reader: Point = v.pick<Point>({ x: 848, y: tank.y }, { x: recv.x, y: 58 });
        const roadY = tank.y + v.pick(40, 20);
        const lowY = v.pick(418, 350);
        const m = s.message;
        const back = m?.text === "window";
        const roadFrom = send.x + tank.w / 2 + v.pick(16, 10);
        const roadTo = recv.x - tank.w / 2 - v.pick(10, 6);
        const water = (key: string, at: Point, amount: number, max: number, full: Tone) => {
          const inner = tank.h - v.pick(16, 12);
          const h = Math.max((inner * amount) / max, v.pick(6, 5));
          return (
            <Block
              key={key}
              x={at.x}
              y={at.y + inner / 2 - h / 2}
              w={tank.w - v.pick(18, 14)}
              h={h}
              tone={amount === max ? "danger" : full}
              label={amount ? `${amount} KB` : undefined}
              size={v.pick(24, 17)}
              mono={false}
            />
          );
        };
        const text = !m
          ? ""
          : m.text === "data"
            ? ko
              ? "자료"
              : "data"
            : m.text === "probe"
              ? ko
                ? "창 탐색"
                : "probe"
              : `${ko ? "창" : v.pick("window", "win")} ${m.window}`;
        const stopX = m?.lost ? v.cx : back ? roadFrom + v.pick(58, 34) : roadTo - v.pick(58, 34);
        return (
          <>
            <Device
              key="writer"
              kind="terminal"
              {...writer}
              size={v.pick(88, 48)}
              tone={s.writing ? "active" : "idle"}
              label={ko ? "쓰는 앱" : "Writer"}
              labelSize={v.pick(20, 14)}
            />
            <Device
              key="reader"
              kind="terminal"
              {...reader}
              size={v.pick(88, 48)}
              tone={s.reading ? "done" : "idle"}
              label={ko ? "읽는 앱" : "Reader"}
              labelSize={v.pick(20, 14)}
            />
            <Zone
              key="send-tank"
              {...send}
              w={tank.w}
              h={tank.h}
              tone={s.send === SEND_MAX ? "danger" : "active"}
              on={s.send === SEND_MAX}
            />
            <Zone
              key="recv-tank"
              {...recv}
              w={tank.w}
              h={tank.h}
              tone={s.recv === RECV_MAX ? "danger" : "teal"}
              on={s.recv === RECV_MAX}
            />
            <Say
              key="send-name"
              x={send.x}
              y={tank.y + tank.h / 2 + v.pick(26, 20)}
              text={ko ? "보내는 버퍼" : "Send buffer"}
              size={v.pick(19, 14)}
            />
            <Say
              key="recv-name"
              x={recv.x}
              y={tank.y + tank.h / 2 + v.pick(26, 20)}
              text={ko ? "받는 버퍼" : "Receive buffer"}
              size={v.pick(19, 14)}
            />
            {water("send-water", send, s.send, SEND_MAX, "active")}
            {water("recv-water", recv, s.recv, RECV_MAX, "teal")}
            <Wire
              key="road"
              from={{ x: back ? roadTo : roadFrom, y: roadY }}
              to={{ x: back ? roadFrom : roadTo, y: roadY }}
              active={Boolean(m) && !m?.lost}
              tone={back ? "violet" : "active"}
              arrow
            />
            {m ? (
              <Block
                key={`message-${m.text}`}
                x={stopX}
                y={roadY - v.pick(44, 32)}
                w={v.pick(112, 66)}
                h={v.pick(48, 34)}
                mono={false}
                tone={m.lost ? "danger" : back ? "violet" : m.text === "probe" ? "focus" : "active"}
                label={text}
                size={v.pick(21, 14)}
                from={{ x: back ? recv.x : send.x, y: roadY - v.pick(44, 32) }}
              />
            ) : null}
            {m?.lost ? (
              <Cross key="cross" x={v.cx} y={roadY - v.pick(80, 60)} r={v.pick(18, 12)} />
            ) : null}
            <Block
              key="known"
              x={v.pick(send.x, 84)}
              y={lowY}
              w={v.pick(200, 122)}
              h={v.pick(74, 56)}
              mono={false}
              tone={s.known === 0 ? "danger" : "violet"}
              label={`${s.known} KB`}
              sub={ko ? "들은 창" : "window heard"}
              size={v.pick(28, 20)}
              after={back ? 1 : 0}
            />
            <Block
              key="free"
              x={v.pick(recv.x, 316)}
              y={lowY}
              w={v.pick(200, 122)}
              h={v.pick(74, 56)}
              mono={false}
              tone={free(s) === 0 ? "danger" : "teal"}
              label={`${free(s)} KB`}
              sub={ko ? "진짜 빈자리" : "really free"}
              size={v.pick(28, 20)}
            />
            {s.timer === null ? null : (
              <Device
                key="clock"
                kind="clock"
                x={v.cx}
                y={v.pick(404, 338)}
                size={v.pick(84, 50)}
                tone="focus"
                minutes={s.timer * 40}
                label={ko ? `persist ${s.timer}초` : `persist ${s.timer} s`}
                labelSize={v.pick(20, 14)}
              />
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}
