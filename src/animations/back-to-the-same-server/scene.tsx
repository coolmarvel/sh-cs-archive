"use client";

// 지난번 그 서버로 (NET-023): 파랑은 누른 것이 가는 길과 알아본 화면, 빨강은 모르는 손님과 꺼진 서버, 보라는 로그인한 기억, 주황은 쿠키, 초록은 끝까지 알아본 모습이다.
import { Block, Cross, Device, Pill, Wire, Zone, scene, type Tone } from "@/components/stage";
import { SERVERS } from "../taking-a-server-out/frames";
import { BalancerSign, Road, Store, Visitor, hallAt } from "../taking-a-server-out/hall";
import { describe, known, scenarios } from "./frames";

export default scene(
  { ko: "지난번 그 서버로", en: "Back to the same server" },
  { scenarios, describe },
  (s, v, ko) => {
    const pc = v.pick(58, 42);
    const drop = v.pick(44, 34);
    const hall = hallAt(v, {
      head: pc + drop,
      icon: v.pick(60, 42),
      fall: v.pick(66, 56),
      room: { w: v.pick(236, 116), h: s.way === "store" ? v.pick(100, 92) : v.pick(104, 122) },
      store:
        s.way === "store"
          ? { wire: v.pick(32, 32), icon: v.pick(52, 38), name: v.pick(26, 20) }
          : null,
    });
    const face = { x: v.cx, y: hall.top + pc / 2 };
    const ok = known(s);
    const tone: Tone = ok ? (s.done ? "done" : "active") : "danger";
    const size = v.pick(54, 36);
    return (
      <>
        <Wire
          key="ask"
          from={{ x: v.cx, y: face.y + pc * 0.5 + v.pick(7, 5) }}
          to={{ x: v.cx, y: hall.lb.y - hall.icon * 0.5 }}
          tone={tone}
          active
          free
        />
        {SERVERS.filter((id) => id !== s.down).map((id) => (
          <Road key={`road-${id}`} hall={hall} id={id} tone={tone} active={id === s.to} />
        ))}
        <Store
          hall={hall}
          v={v}
          label={ko ? "저장소 (로그인 기억)" : "store (signed-in list)"}
          tones={{ [s.to]: s.done ? "done" : "violet" }}
          tone={s.done ? "done" : "violet"}
        />
        <Device key="pc" kind="pc" {...face} size={pc} tone={tone} />
        <Pill
          key="screen"
          x={v.cx + v.pick(176, 114)}
          y={face.y}
          size={v.pick(17, 13)}
          text={
            ok ? (ko ? "로그인된 화면" : "signed in") : ko ? "다시 로그인하세요" : "please sign in"
          }
          tone={tone}
        />
        {s.cookie ? (
          <Block
            key={`cookie-${s.cookie}`}
            x={v.cx - v.pick(130, 92)}
            y={face.y}
            w={v.pick(110, 74)}
            h={v.pick(34, 26)}
            size={v.pick(17, 13)}
            label={`SRV=${s.cookie}`}
            tone="focus"
            from={hall.lb}
          />
        ) : null}
        <BalancerSign hall={hall} v={v} ko={ko} />
        {SERVERS.map((id) => {
          const at = hall.at(id);
          const down = s.down === id;
          const alone = s.way === "store";
          const here = {
            x: at.x - (alone ? 0 : v.pick(66, 0)),
            y: at.y + v.pick(12, alone ? 6 : -14),
          };
          const holds = s.memory === id && !down;
          return [
            <Zone
              key={`room-${id}`}
              {...at}
              {...hall.room}
              label={down ? (ko ? `${id} (꺼짐)` : `${id} (off)`) : id}
              size={v.pick(17, 13)}
            />,
            <Device
              key={`server-${id}`}
              kind="server"
              {...here}
              size={size}
              tone={down ? "danger" : id === s.to ? tone : "idle"}
              dim={down}
            />,
            down ? (
              <Cross
                key={`off-${id}`}
                x={here.x + size * 0.5}
                y={here.y - size * 0.4}
                r={v.pick(11, 8)}
              />
            ) : null,
            alone ? null : (
              <Block
                key={`memory-${id}`}
                x={at.x + v.pick(38, 0)}
                y={at.y + v.pick(12, 32)}
                w={v.pick(124, 96)}
                h={v.pick(38, 28)}
                size={v.pick(16, 12.5)}
                mono={false}
                label={
                  holds ? (ko ? "로그인 기억" : "signed-in list") : ko ? "기억 없음" : "nothing"
                }
                tone={holds ? "violet" : "ghost"}
              />
            ),
          ];
        })}
        <Visitor
          key={`click-${s.click}`}
          name={`click-${s.click}`}
          hall={hall}
          v={v}
          id={s.to}
          text={
            s.click === 1
              ? ko
                ? "로그인"
                : "sign in"
              : ko
                ? `누름 ${s.click}`
                : `click ${s.click}`
          }
          tone={tone}
          start={face}
        />
      </>
    );
  },
);
