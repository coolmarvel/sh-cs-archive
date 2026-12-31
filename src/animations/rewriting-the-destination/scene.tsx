"use client";

// 받는 주소를 고쳐 넘기기 (NET-022): 파랑은 가는 패킷, 청록은 돌아오는 답, 주황은 장비가 방금 고친 칸, 초록은 받은 것, 빨강은 거절이다.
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
import { SERVICE, describe, scenarios, type Spot } from "./frames";

export default scene(
  { ko: "받는 주소를 고쳐 넘기기", en: "Rewriting the destination" },
  { scenarios, describe },
  (s, v, ko) => {
    // R 이 없는 시나리오는 그만큼 위로 올려 가운데를 맞춘다
    const up = s.side ? 0 : v.pick(66, 46);
    const row = v.pick(236, 152) - up;
    const at: Record<Spot, Point> = {
      client: { x: v.pick(128, 46), y: row },
      lb: { x: v.cx, y: row },
      s1: { x: v.pick(832, 354), y: row },
      r: { x: v.cx, y: v.pick(82, 46) },
    };
    const size = v.pick(88, 48);
    const text = v.pick(18, 14.3);
    const card = {
      w: v.pick(292, 222),
      x: { client: v.pick(192, 123), r: v.cx, lb: v.cx, s1: v.pick(768, 277) },
    };
    const back = s.kind !== "ask";
    const tone: Tone = s.verdict === "refused" ? "danger" : back ? "teal" : "active";
    const seen = s.packet !== null;
    // 패킷이 지금 있는 곳까지 온 길
    const first = seen && (back ? s.at === "client" && !s.side : s.at === "lb");
    const second = seen && (back ? s.at === "lb" : s.at === "s1");
    const viaLb = s.at === "client" && back && s.side && s.verdict === "taken";
    const around = s.route || (s.side && back && (s.at === "r" || (s.at === "client" && !viaLb)));
    const home = around && s.at === "client";
    // 거절은 답이 온 길을 거꾸로 간다
    const no = s.kind === "refuse";
    const changed = (f: "from" | "to") => (s.changed.includes(f) ? ("focus" as const) : undefined);
    const light = (id: Spot): Tone =>
      s.at !== id || (!seen && !s.log.length && !s.route) ? "idle" : seen ? tone : "teal";
    return (
      <>
        <Wire
          key="client-lb"
          from={back ? at.lb : at.client}
          to={back ? at.client : at.lb}
          tone={tone}
          active={first || viaLb}
          arrow={first || viaLb}
        />
        <Wire
          key="lb-s1"
          from={back ? at.s1 : at.lb}
          to={back ? at.lb : at.s1}
          tone={tone}
          active={second}
          arrow={second}
        />
        {s.side ? (
          <>
            <Wire
              key="s1-r"
              from={no ? at.r : at.s1}
              bend={[{ x: at.s1.x, y: at.r.y }]}
              to={no ? at.s1 : at.r}
              tone={s.route ? "teal" : tone}
              active={around}
              arrow={around && (no || !home)}
            />
            <Wire
              key="r-client"
              from={no ? at.client : at.r}
              bend={[{ x: at.client.x, y: at.r.y }]}
              to={no ? at.r : at.client}
              tone={s.route ? "teal" : tone}
              active={s.route || home}
              arrow={!no && (s.route || home)}
            />
            <Device
              key="r"
              kind="router"
              {...at.r}
              size={v.pick(72, 40)}
              label="R"
              labelSize={text}
              tone={light("r")}
              lift={s.route}
            />
          </>
        ) : null}
        <Device
          key="client"
          kind="pc"
          {...at.client}
          size={size}
          label={ko ? "손님" : "customer"}
          labelSize={text}
          tone={s.verdict === "taken" ? "done" : light("client")}
        />
        <Device
          key="lb"
          kind="balancer"
          {...at.lb}
          size={size}
          label={ko ? "분산 장비" : "balancer"}
          labelSize={text}
          tone={light("lb")}
          lift={s.changed.length > 0}
        />
        <Device
          key="s1"
          kind="server"
          {...at.s1}
          size={size}
          label="s1"
          labelSize={text}
          tone={s.log.length ? "focus" : light("s1")}
        />
        {s.verdict === "refused" ? (
          <Cross
            key="no"
            x={at.client.x + size * 0.44}
            y={at.client.y - size * 0.36}
            r={v.pick(14, 9)}
          />
        ) : null}
        {s.packet ? (
          <Card
            key={s.kind}
            tone={s.verdict === "taken" ? "done" : tone}
            x={card.x[s.at]}
            y={v.pick(386, 276) - up}
            w={card.w}
            size={v.pick(19, 13.5)}
            title={no ? (ko ? "거절 (RST)" : "refusal (RST)") : undefined}
            rows={[
              { name: ko ? "보낸 쪽" : "From", value: s.packet.from, tone: changed("from") },
              { name: ko ? "받는 쪽" : "To", value: s.packet.to, tone: changed("to") },
            ]}
          />
        ) : null}
        {s.log.length ? (
          <Board
            key="log"
            x={v.pick(768, 277)}
            y={v.pick(414, 296)}
            size={v.pick(16, 12.5)}
            slots={3}
            title={ko ? "s1 의 접속 기록" : "s1's log"}
            cols={[{ label: ko ? "보낸 쪽" : "from", w: v.pick(220, 170) }]}
            rows={s.log.map((l, i) => ({ key: String(i), cells: [l], tone: "focus" as const }))}
          />
        ) : null}
        {s.log.length ? null : (
          <Pill
            key="wait"
            x={v.cx}
            y={v.pick(484, 398) - up}
            size={v.pick(17, 12.5)}
            text={
              s.verdict === "taken"
                ? ko
                  ? `기다리던 ${SERVICE} 의 답이다`
                  : `the answer from ${SERVICE} it wanted`
                : ko
                  ? `손님은 ${SERVICE} 의 답을 기다린다`
                  : `the customer waits for ${SERVICE}`
            }
            tone={s.verdict === "taken" ? "done" : s.verdict === "refused" ? "danger" : "idle"}
          />
        )}
      </>
    );
  },
);
