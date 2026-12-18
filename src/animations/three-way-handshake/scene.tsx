"use client";

// 3-way 핸드셰이크 (NET-001): 양옆의 두 대는 번호 자리 둘씩을 채우려 한다. 가운데 길로 봉투가 하나씩 건너간다.
// 보라색은 클라이언트의 번호, 청록색은 서버의 번호이고, 내 번호는 확인을 들으면 초록이 된다.
import { Block, Device, Pill, ScenePlayer, Wire, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Envelope } from "./frames";

export function ThreeWayHandshakeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "시작 번호를 알리고 확인받기" : "Announce a starting number, hear it confirmed"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const side = { client: v.pick(140, 66), server: v.pick(820, 334) };
        const deviceY = v.pick(122, 66);
        const pillY = v.pick(232, 142);
        const laneY = (i: number) =>
          s.lanes === 3
            ? v.pick(152, 196) + i * v.pick(118, 54)
            : v.pick(118, 188) + i * v.pick(101, 44);
        const env = v.pick(
          { w: 200, h: s.lanes === 3 ? 78 : 70 },
          { w: 148, h: s.lanes === 3 ? 42 : 36 },
        );
        const near = { client: v.pick(354, 92), server: v.pick(606, 308) };
        // 이번 단계에 봉투를 받는 쪽은 봉투가 닿은 뒤에 바뀐다
        const moving = s.envelopes.find((e) => e.id === s.now);
        const late = (who: "client" | "server") =>
          moving && !moving.stuck && moving.from !== who ? 1.4 : 0;
        const tone = (e: Envelope): Tone =>
          e.id === "rst" || e.id === "old" || e.id === "old-answer"
            ? "danger"
            : e.from === "client"
              ? "violet"
              : "teal";
        const slot = (who: "client" | "server", of: "client" | "server") => {
          const k = s[who];
          const n = who === of ? k.mine : k.peer;
          const x = v.pick(
            side[who],
            side[who] + (of === "client" ? -10 : 82) - (who === "server" ? 72 : 0),
          );
          const y = v.pick(of === "client" ? 318 : 408, 400);
          const sub = who === of ? (ko ? "내 번호" : "mine") : ko ? "상대 번호" : "peer's";
          const box = {
            depth: v.pick(13, 7),
            x,
            y,
            w: v.pick(160, 84),
            h: v.pick(74, 52),
            size: v.pick(26, 18),
          };
          if (n === null)
            return (
              <Block
                key={`${who}-${of}-empty`}
                {...box}
                tone="ghost"
                label="?"
                sub={sub}
                lift={s.look === "slots"}
              />
            );
          const good = who === of && k.confirmed;
          const wrong = n === 700;
          return (
            <Block
              key={`${who}-${of}`}
              {...box}
              tone={
                s.done || good ? "done" : wrong ? "danger" : of === "client" ? "violet" : "teal"
              }
              label={String(n)}
              sub={sub}
              lift={s.done}
              after={late(who)}
            />
          );
        };
        return (
          <>
            {Array.from({ length: s.lanes }, (_, i) => {
              const e = s.envelopes.find((x) => x.lane === i);
              if (!e) return null;
              const out = e.from === "client";
              const [l, r] = [near.client - env.w / 2 + 8, near.server + env.w / 2 - 8];
              return (
                <Wire
                  key={`lane-${i}-${e.id}`}
                  from={{ x: out ? l : r, y: laneY(i) }}
                  to={{ x: out ? r : l, y: laneY(i) }}
                  active={e.id === s.now && !e.stuck}
                  tone={tone(e)}
                />
              );
            })}
            {(["client", "server"] as const).map((who) => (
              <Device
                key={who}
                kind={who === "client" ? "pc" : "server"}
                x={side[who]}
                y={deviceY}
                size={v.pick(104, 64)}
                label={who === "client" ? (ko ? "클라이언트" : "Client") : ko ? "서버" : "Server"}
                labelSize={v.pick(20, 14)}
                tone={s[who].state === "ESTABLISHED" ? "done" : "active"}
                after={late(who)}
              />
            ))}
            {(["client", "server"] as const).map((who) => (
              <Pill
                key={`${who}-state`}
                x={side[who]}
                y={pillY}
                text={s[who].state}
                tone={
                  s.look === "states" ? "focus" : s[who].state === "ESTABLISHED" ? "done" : "idle"
                }
                size={v.pick(17, 12)}
                after={late(who)}
              />
            ))}
            {slot("client", "client")}
            {slot("client", "server")}
            {slot("server", "client")}
            {slot("server", "server")}
            {s.envelopes.map((e) => {
              const start = near[e.from];
              const end = near[e.from === "client" ? "server" : "client"];
              const x = e.stuck ? v.cx : end;
              const y = laneY(e.lane);
              const now = e.id === s.now;
              // 길 가운데에서 늦던 봉투는 그 자리에서 이어서 간다
              const resumed =
                now && !e.stuck && (e.id === "old" || (e.id === "syn" && s.lanes === 4));
              return (
                <Block
                  key={e.id}
                  x={x}
                  y={y}
                  w={env.w}
                  h={env.h}
                  depth={v.pick(13, 8)}
                  tone={e.stuck && e.id === "syn" ? "idle" : tone(e)}
                  label={e.flags}
                  sub={`seq ${e.seq}${e.ack === null ? "" : `  ack ${e.ack}`}`}
                  size={v.pick(27, 16)}
                  lift={now}
                  from={{ x: start, y }}
                  via={
                    now
                      ? [
                          { x: resumed ? v.cx : start, y },
                          { x, y },
                        ]
                      : undefined
                  }
                />
              );
            })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
