"use client";

// 네이글과 지연 ACK (NET-014): 위는 클라이언트, 아래는 서버의 시간 줄. 화살표는 패킷, 줄 위의 막대는 기다린 시간이다.
import { Block, Device, Gauge, Pill, Say, ScenePlayer, Wire, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Message } from "./frames";

const TONE: Record<Message["kind"], Tone> = { data: "active", ack: "violet", reply: "done" };

export function NagleDelayedAckScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "작은 조각 모으기와 ACK 미루기" : "Holding small segments, delaying ACKs"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const left = v.pick(170, 34);
        const right = v.pick(884, 368);
        const topY = v.pick(146, 138);
        const lowY = v.pick(376, 330);
        const x = (t: number) => left + ((right - left) * t) / s.span;
        const lane = (side: "client" | "server") => (side === "client" ? topY : lowY);
        const ticks = new Map<string, { side: "client" | "server"; at: number }>();
        for (const m of s.messages) {
          const a = m.back ? "server" : "client";
          const b = m.back ? "client" : "server";
          ticks.set(`${a}-${m.from}`, { side: a, at: m.from });
          ticks.set(`${b}-${m.to}`, { side: b, at: m.to });
        }
        return (
          <>
            {(["client", "server"] as const).map((side) => (
              <Wire
                key={`lane-${side}`}
                from={{ x: left, y: lane(side) }}
                to={{ x: right + v.pick(16, 10), y: lane(side) }}
                arrow
              />
            ))}
            <Device
              key="client"
              kind="pc"
              x={v.pick(92, 40)}
              y={v.pick(topY - 8, 54)}
              size={v.pick(78, 46)}
              label={v.pick(ko ? "클라이언트" : "Client", "")}
              labelSize={v.pick(19, 14)}
            />
            <Device
              key="server"
              kind="server"
              x={v.pick(92, 40)}
              y={v.pick(lowY - 8, 406)}
              size={v.pick(78, 46)}
              label={v.pick(ko ? "서버" : "Server", "")}
              labelSize={v.pick(19, 14)}
            />
            {v.narrow ? (
              <>
                <Say
                  key="client-name"
                  x={74}
                  y={54}
                  text={ko ? "클라이언트" : "Client"}
                  size={14}
                  anchor="start"
                />
                <Say
                  key="server-name"
                  x={74}
                  y={408}
                  text={ko ? "서버" : "Server"}
                  size={14}
                  anchor="start"
                />
              </>
            ) : null}
            {s.waits.map((w) => (
              <Gauge
                key={`wait-${w.side}`}
                x={(x(w.from) + x(w.to)) / 2}
                y={lane(w.side)}
                w={x(w.to) - x(w.from)}
                h={v.pick(20, 14)}
                value={1}
                tone="focus"
              />
            ))}
            {s.waits.map((w) => (
              <Say
                key={`why-${w.side}`}
                x={(x(w.from) + x(w.to)) / 2}
                y={lane(w.side) + (w.side === "client" ? -1 : 1) * v.pick(30, 22)}
                text={w.text}
                tone="focus"
                size={v.pick(20, 13)}
              />
            ))}
            {s.messages.map((m) => {
              const from = { x: x(m.from), y: lane(m.back ? "server" : "client") };
              const to = { x: x(m.to), y: lane(m.back ? "client" : "server") };
              return (
                <Wire
                  key={`wire-${m.id}`}
                  from={from}
                  to={to}
                  tone={TONE[m.kind]}
                  active={m.to === s.now}
                  arrow
                />
              );
            })}
            {s.messages.map((m, i) => {
              const twin = s.messages.length > 1 && s.messages[1].id === "body" && i < 2;
              const part = twin ? (i === 0 ? 0.7 : 0.3) : 0.5;
              const y0 = lane(m.back ? "server" : "client");
              const y1 = lane(m.back ? "client" : "server");
              return (
                <Block
                  key={`message-${m.id}`}
                  x={x(m.from + (m.to - m.from) * part)}
                  y={y0 + (y1 - y0) * part}
                  w={v.pick(88, 46)}
                  h={v.pick(44, 32)}
                  tone={TONE[m.kind]}
                  label={m.text}
                  size={v.pick(20, 13)}
                  mono={false}
                  from={{ x: x(m.from), y: y0 }}
                />
              );
            })}
            {[...ticks.entries()].map(([key, t]) => (
              <Say
                key={key}
                x={x(t.at)}
                y={
                  lane(t.side) +
                  (t.side === "client" ? -1 : 1) *
                    (s.waits.some((w) => w.side === t.side) ? v.pick(58, 42) : v.pick(30, 22))
                }
                text={String(t.at)}
                size={v.pick(18, 12)}
                mono
              />
            ))}
            <Say
              key="unit"
              x={right}
              y={lowY + v.pick(30, 22)}
              text={
                s.unit === "ms" ? (ko ? "시간 (ms)" : "time (ms)") : ko ? "시간 (초)" : "time (s)"
              }
              size={v.pick(18, 13)}
              anchor="end"
            />
            {s.result ? (
              <Pill
                key="result"
                x={v.pick(v.cx + 46, 252)}
                y={v.pick(478, 408)}
                text={s.result}
                tone={s.result.includes("->") ? "done" : "danger"}
                size={v.pick(24, 16)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
