"use client";

// FIN: 연결 끊기 (NET-001): 방향마다 관이 하나. FIN 은 관을 지나가 그 끝에 마개로 남고, 확인이 오면 관이 닫힌다.
import { Block, Device, Pill, ScenePlayer, Wire, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Who } from "./frames";

export function TcpCloseScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "길은 둘, 닫는 것도 따로" : "Two pipes, closed one by one"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const device = {
          client: v.pick({ x: 120, y: 236 }, { x: 72, y: 66 }),
          server: v.pick({ x: 840, y: 236 }, { x: 328, y: 66 }),
        };
        const pipe = { w: v.pick(500, 372), h: v.pick(128, 90) };
        const y = { client: v.pick(130, 220), server: v.pick(410, 394) };
        const lane = (y.client + y.server) / 2;
        const inside = v.pick(16, 11);
        const reach = pipe.w / 2 - v.pick(80, 58);
        const block = v.pick({ w: 124, h: 62 }, { w: 90, h: 44 });
        // 위쪽 관은 오른쪽으로, 아래쪽 관은 왼쪽으로 흐른다
        const dir = (who: Who) => (who === "client" ? 1 : -1);
        const end = (who: Who) => ({ x: v.cx + dir(who) * reach, y: y[who] + inside });
        const begin = (who: Who) => ({ x: v.cx - dir(who) * reach, y: y[who] + inside });
        return (
          <>
            {(["client", "server"] as const).map((who) => {
              const open = s.pipes[who] === "open";
              return (
                <Zone
                  key={`pipe-${who}`}
                  x={v.cx}
                  y={y[who]}
                  w={pipe.w}
                  h={pipe.h}
                  on={open}
                  tone={who === "client" ? "violet" : "teal"}
                  label={
                    who === "client"
                      ? ko
                        ? "서버로 가는 길"
                        : "To the server"
                      : ko
                        ? "클라이언트로 가는 길"
                        : "To the client"
                  }
                  size={v.pick(19, 13.5)}
                />
              );
            })}
            {(["client", "server"] as const).map((who) =>
              s.pipes[who] === "closed" ? null : (
                <Wire
                  key={`flow-${who}`}
                  from={{ x: v.cx - dir(who) * (pipe.w / 2 - 20), y: y[who] + inside }}
                  to={{ x: v.cx + dir(who) * (pipe.w / 2 - 20), y: y[who] + inside }}
                  tone={who === "client" ? "violet" : "teal"}
                  active={s.pipes[who] === "open"}
                  arrow={s.pipes[who] === "open"}
                />
              ),
            )}
            {(["client", "server"] as const).map((who) => (
              <Device
                key={who}
                kind={who === "client" ? "pc" : "server"}
                x={device[who].x}
                y={device[who].y}
                size={v.pick(104, 62)}
                label={who === "client" ? (ko ? "클라이언트" : "Client") : ko ? "서버" : "Server"}
                labelSize={v.pick(20, 14)}
                tone={
                  s[who] === "ESTABLISHED" ? "active" : s[who] === "TIME-WAIT" ? "focus" : "idle"
                }
              />
            ))}
            {(["client", "server"] as const).map((who) => (
              <Pill
                key={`state-${who}`}
                x={device[who].x}
                y={device[who].y + v.pick(112, 76)}
                text={s[who]}
                tone={s[who] === "ESTABLISHED" ? "done" : s[who] === "TIME-WAIT" ? "focus" : "idle"}
                size={v.pick(18, 13)}
              />
            ))}
            {(["client", "server"] as const).map((who) => {
              const now = s.mail.find((m) => m.from === who && m.fin);
              if (s.pipes[who] === "open") return null;
              return (
                <Block
                  key={`plug-${who}`}
                  x={end(who).x}
                  y={end(who).y}
                  w={block.w}
                  h={block.h}
                  depth={v.pick(12, 7)}
                  tone={now ? "active" : "idle"}
                  label={now ? now.text : "FIN"}
                  size={v.pick(22, 14.5)}
                  lift={now !== undefined}
                  from={begin(who)}
                />
              );
            })}
            {(["client", "server"] as const).map((who) =>
              s.pipes[who] === "closed" ? (
                <Pill
                  key={`closed-${who}`}
                  x={v.cx - dir(who) * v.pick(60, 46)}
                  y={y[who] + inside}
                  text={ko ? "닫힘" : "closed"}
                  tone="idle"
                  size={v.pick(20, 14)}
                  after={1}
                />
              ) : null,
            )}
            {s.mail
              .filter((m) => !m.fin)
              .map((m) => {
                const data = !m.text.includes("ACK");
                const from = data
                  ? begin(m.from)
                  : {
                      x: v.cx - dir(m.from) * reach,
                      y: lane + (s.mail.length > 1 ? -dir(m.from) * v.pick(36, 20) : 0),
                    };
                return (
                  <Block
                    key={`${m.from}-${m.text}-${s.client}-${s.server}`}
                    x={data ? end(m.from).x : v.cx + dir(m.from) * v.pick(120, 80)}
                    y={from.y}
                    w={block.w}
                    h={data ? block.h : v.pick(54, 32)}
                    depth={v.pick(12, 7)}
                    tone={data ? "teal" : "done"}
                    label={m.text}
                    size={v.pick(22, 14.5)}
                    lift
                    from={from}
                  />
                );
              })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
