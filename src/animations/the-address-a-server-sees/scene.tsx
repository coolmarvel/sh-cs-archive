"use client";

// 서버가 보는 손님의 주소 (NET-022): 파랑은 지나가는 연결, 주황은 첫 줄에 적은 주소, 초록은 제대로 남은 기록, 빨강은 잘못 남은 기록과 거절이다.
import {
  Board,
  Card,
  Cross,
  Device,
  Pill,
  Wire,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { ADDRESS, PEER, STRANGER, TALK, describe, scenarios } from "./frames";

export default scene(
  { ko: "서버가 보는 손님의 주소", en: "The address a server sees" },
  { scenarios, describe },
  (s, v, ko) => {
    const row = v.pick(238, 102);
    const at: Record<"a" | "b" | "lb" | "s1", Point> = {
      a: { x: v.pick(110, 58), y: v.pick(126, 46) },
      b: { x: v.pick(110, 58), y: v.pick(350, 178) },
      lb: { x: v.pick(338, 200), y: row },
      s1: { x: v.pick(570, 340), y: row },
    };
    const size = v.pick(80, 42);
    const text = v.pick(18, 14.3);
    const bad = s.verdict === "400" || s.verdict === "cut";
    const forged = s.who === "x" && s.read;
    const tone: Tone = bad || forged ? "danger" : "active";
    const guest = s.who === "a" || s.who === "b";
    const foot = { x: at.s1.x, y: at.s1.y + v.pick(74, 42) };
    const second = s.stranger
      ? { label: ko ? "남" : "stranger", sub: STRANGER }
      : { label: ko ? "손님" : "customer", sub: ADDRESS.b };
    // 기록에 남은 주소가 손님의 것인가
    const right = (address: string) => address === ADDRESS.a || address === ADDRESS.b;
    return (
      <>
        <Wire key="a-lb" from={at.a} to={at.lb} tone="active" active={s.who === "a"} />
        {s.stranger ? (
          <Wire
            key="x-s1"
            from={at.b}
            bend={[{ x: at.s1.x, y: at.b.y }]}
            to={foot}
            tone="danger"
            active={s.who === "x"}
            arrow={s.who === "x"}
          />
        ) : (
          <Wire key="b-lb" from={at.b} to={at.lb} tone="active" active={s.who === "b"} />
        )}
        <Wire
          key="lb-s1"
          from={at.lb}
          to={at.s1}
          tone={s.blocked ? "danger" : tone}
          active={guest || s.blocked !== null}
          arrow={guest}
        />
        <Device
          key="a"
          kind="pc"
          {...at.a}
          size={size}
          label={ko ? "손님" : "customer"}
          sub={ADDRESS.a}
          labelSize={text}
          tone={s.who === "a" ? "active" : "idle"}
          dim={s.blocked !== null}
        />
        <Device
          key={s.stranger ? "x" : "b"}
          kind="pc"
          {...at.b}
          size={size}
          label={second.label}
          sub={second.sub}
          labelSize={text}
          tone={s.who === "x" ? "danger" : s.who === "b" ? "active" : "idle"}
          dim={s.blocked !== null}
        />
        <Device
          key="lb"
          kind="balancer"
          {...at.lb}
          size={v.pick(88, 46)}
          label={ko ? "분산 장비" : "balancer"}
          sub={PEER}
          labelSize={text}
          tone={guest ? "active" : "idle"}
          lift={guest && s.line !== null && !s.read}
        />
        <Device
          key="s1"
          kind="server"
          {...at.s1}
          size={size}
          label="s1"
          labelSize={text}
          tone={s.read ? (bad || forged ? "danger" : "active") : "idle"}
          lift={s.read}
        />
        {s.blocked ? (
          <Cross key="blocked" x={(at.lb.x + at.s1.x) / 2} y={row} r={v.pick(17, 11)} />
        ) : null}
        {bad ? (
          <Pill
            key={`verdict-${s.verdict}`}
            x={at.s1.x}
            y={row - v.pick(76, 46)}
            size={v.pick(17, 12.5)}
            text={s.verdict === "400" ? "400" : ko ? "끊음" : "cut off"}
            tone="danger"
          />
        ) : s.reads ? (
          <Pill
            key="reads"
            x={at.s1.x}
            y={row - v.pick(76, 46)}
            size={v.pick(16, 12)}
            text={ko ? "첫 줄을 읽는다" : "reads line 1"}
            tone="violet"
          />
        ) : null}
        <Board
          key="log"
          x={v.pick(804, v.cx)}
          y={v.pick(238, 268)}
          size={v.pick(17, 12.5)}
          slots={2}
          title={ko ? "s1 의 기록" : "s1's log"}
          cols={[{ label: ko ? "손님" : "customer", w: v.pick(200, 200) }]}
          rows={s.log.map((address, i) => ({
            key: `${i}`,
            cells: [address],
            tone: right(address) ? "done" : "danger",
            lift: s.read && s.verdict !== "cut" && i === s.log.length - 1,
          }))}
        />
        {s.who ? (
          <Card
            key={`talk-${s.who}-${s.reads}-${s.line}`}
            x={v.pick(500, v.cx)}
            y={v.pick(452, 386)}
            w={v.pick(608, 372)}
            size={v.pick(17, 12)}
            title={
              ko
                ? `${s.who === "x" ? STRANGER : PEER} 에서 온 연결`
                : `connection from ${s.who === "x" ? STRANGER : PEER}`
            }
            tone={s.who === "x" ? "danger" : "active"}
            from={s.who === "x" ? at.b : at.lb}
            rows={(s.line ? [s.line, TALK] : [TALK]).map((value, i) => ({
              // 좁은 화면에서는 첫 줄이 상자의 폭을 다 쓴다
              name: v.narrow ? undefined : ko ? ["첫 줄", "다음 줄"][i] : `line ${i + 1}`,
              value,
              tone: s.line && i === 0 ? ("focus" as const) : undefined,
            }))}
          />
        ) : null}
      </>
    );
  },
);
