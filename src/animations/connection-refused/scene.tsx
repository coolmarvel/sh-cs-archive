"use client";

// 연결이 안 될 때 (NET-001): 위는 SYN 이 가는 길, 아래는 기다린 시간이 벽돌로 쌓이는 줄. 벽돌의 길이가 초에 비례한다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function ConnectionRefusedScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const sec = (n: number) => (ko ? `${n}초` : `${n} s`);
  return (
    <ScenePlayer
      title={ko ? "거절은 바로, 침묵은 오래 걸린다" : "A refusal is quick, silence is slow"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const y = v.pick(158, 106);
        const client = { x: v.pick(140, 60), y };
        const server = { x: v.pick(820, 340), y };
        const door = { x: v.pick(640, 248), y };
        const silent = s.kind === "silent";
        const p = s.packet;
        const doorW = silent ? v.pick(58, 34) : v.pick(176, 104);
        const shelf = v.pick(430, 346);
        const left = v.pick(112, 50);
        const scale = v.pick(736, 300) / 131;
        const brickH = v.pick(66, 48);
        const reach = v.pick(58, 34);
        const size = v.pick({ w: 108, h: 56 }, { w: 62, h: 36 });
        const inFront = { x: door.x - v.pick(silent ? 96 : 168, silent ? 52 : 0), y };
        const start = p?.flags === "RST" ? { x: door.x, y } : { x: client.x + reach, y };
        const stop =
          p?.flags === "RST"
            ? { x: client.x + v.pick(130, 74), y }
            : silent
              ? inFront
              : { x: door.x - v.pick(150, 92), y };
        return (
          <>
            <Wire
              key="road"
              from={{ x: client.x + reach, y }}
              to={{ x: door.x - doorW / 2, y }}
              active={p !== null}
              tone={p?.flags === "RST" ? "danger" : "active"}
            />
            <Wire
              key="inside"
              from={{ x: door.x + doorW / 2, y }}
              to={{ x: server.x - v.pick(44, 26), y }}
              dim={silent}
            />
            <Device
              key="client"
              kind="pc"
              x={client.x}
              y={y}
              size={v.pick(108, 62)}
              label={ko ? "클라이언트" : "Client"}
              labelSize={v.pick(20, 14)}
              tone={s.verdict ? "danger" : "active"}
            />
            <Device
              key="server"
              kind="server"
              x={server.x}
              y={y}
              size={v.pick(108, 62)}
              label={ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone={silent ? "idle" : "active"}
              dim={silent}
            />
            {silent ? (
              <Block
                key="wall"
                x={door.x}
                y={y}
                w={doorW}
                h={v.pick(170, 104)}
                depth={v.pick(16, 10)}
                tone="dark"
              />
            ) : (
              <Block
                key="port"
                x={door.x}
                y={y}
                w={doorW}
                h={v.pick(88, 56)}
                tone="ghost"
                label={ko ? "81번 포트" : "Port 81"}
                sub={ko ? "듣는 앱 없음" : "no listener"}
                size={v.pick(24, 15)}
              />
            )}
            {silent ? (
              <Pill
                key="wall-name"
                x={door.x}
                y={y + v.pick(112, 72)}
                text={ko ? "방화벽" : "Firewall"}
                tone="idle"
                size={v.pick(18, 13)}
              />
            ) : null}
            <Shelf key="time" x={v.cx} y={shelf} w={v.pick(776, 324)} />
            <Say
              key="time-name"
              x={v.cx}
              y={shelf + v.pick(34, 26)}
              text={ko ? "기다린 시간" : "Time waited"}
              size={v.pick(18, 13)}
            />
            {s.bricks.map((b, i) => {
              const before = s.bricks.slice(0, i).reduce((a, x) => a + x.seconds * x.times, 0);
              const w = b.seconds * b.times * scale - v.pick(3, 1.5);
              const named = w > v.pick(40, 34);
              return (
                <Block
                  key={`wait-${b.seconds}`}
                  x={left + before * scale + w / 2}
                  y={shelf - 5 - brickH / 2}
                  w={w}
                  h={brickH}
                  depth={v.pick(9, 6)}
                  tone={i === s.bricks.length - 1 ? "focus" : "idle"}
                  label={named ? sec(b.seconds * b.times) : undefined}
                  mono={false}
                  size={v.pick(22, 14)}
                />
              );
            })}
            {s.elapsed === null ? null : (
              <Pointer
                key="now"
                x={left + s.elapsed * scale}
                y={shelf - 5 - (s.elapsed ? brickH : 0) - v.pick(12, 9)}
                side="above"
                label={sec(s.elapsed)}
                mono={false}
                tone={s.verdict === "timeout" ? "danger" : "active"}
                size={v.pick(22, 14)}
              />
            )}
            {p ? (
              <Block
                key={`${p.flags}-${s.sent}`}
                x={stop.x}
                y={stop.y}
                w={size.w}
                h={size.h}
                tone={p.flags === "RST" || p.lost ? "danger" : "active"}
                label={p.flags}
                size={v.pick(24, 16)}
                lift={p.flags === "RST"}
                from={start}
                via={[start, stop]}
              />
            ) : null}
            {p?.lost ? (
              <Cross
                key={`lost-${s.sent}`}
                x={stop.x + size.w / 2}
                y={stop.y - size.h / 2}
                r={v.pick(18, 12)}
                after={1.8}
              />
            ) : null}
            {s.verdict ? (
              <Pill
                key="verdict"
                x={v.pick(s.verdict === "refused" ? 392 : 400, s.verdict === "refused" ? 200 : 126)}
                y={v.pick(y, 46)}
                text={s.verdict === "refused" ? "Connection refused" : "Connection timed out"}
                tone="danger"
                size={v.pick(21, 12.5)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
