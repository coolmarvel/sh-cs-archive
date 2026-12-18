"use client";

// UDP 로 보내기 (NET-003): 왼쪽 PC, 가운데 인터넷(구름), 오른쪽 서버. 엽서(데이터그램)가 구름을 지나간다.
// 아래는 두 이야기가 다르다: 보낼 글자와 읽은 글자, 또는 앱이 보는 시계.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { WORD, describe, scenarios, type LettersState, type RetryState } from "./frames";

const road = (v: StageView) => ({
  pc: v.pick({ x: 168, y: 170 }, { x: 60, y: 78 }),
  cloud: v.pick({ x: 480, y: 172 }, { x: 200, y: 84 }),
  server: v.pick({ x: 792, y: 170 }, { x: 340, y: 78 }),
});

/** 한 단계에 두 글자가 움직일 때 뒤엣것이 늦게 떠난다 */
const AFTER = [0, 0.7, 0, 0, 0.7];

function Letters({ s, v, ko }: { s: LettersState; v: StageView; ko: boolean }) {
  const { pc, cloud, server } = road(v);
  const gap = v.pick(60, 64);
  const y = v.pick({ out: 420, in: 420 }, { out: 244, in: 386 });
  const left = v.pick(196, 196);
  const right = v.pick(758, 196);
  const cell = v.pick(50, 44);
  const slot = (center: number, i: number) => center + (i - 2) * gap;
  const lift = cell / 2 + 2;
  const shelf = (i: number): Point => ({ x: slot(left, i), y: y.out - lift });
  const waiting = { x: cloud.x + v.pick(46, 36), y: cloud.y + v.pick(4, 4) };
  const at = (i: number): Point => {
    const spot = s.spots[i];
    if (spot === "read") return { x: slot(right, s.read.indexOf(i)), y: y.in - lift };
    if (spot === "lost") return { x: cloud.x - v.pick(46, 36), y: cloud.y - v.pick(2, 2) };
    if (spot === "cloud") return waiting;
    return shelf(i);
  };
  return (
    <>
      <Say
        key="out"
        x={left}
        y={y.out + v.pick(38, 28)}
        text={ko ? "보낼 글자" : "Letters to send"}
        size={v.pick(18, 14)}
        dim
      />
      <Say
        key="in"
        x={right}
        y={y.in + v.pick(38, 28)}
        text={ko ? "받는 앱이 읽은 글자" : "What the app has read"}
        size={v.pick(18, 14)}
        dim
      />
      <Shelf key="shelf-out" x={left} y={y.out + 5} w={gap * 5 + 8} />
      <Shelf key="shelf-in" x={right} y={y.in + 5} w={gap * 5 + 8} />
      {[...WORD].map((c, i) => {
        const spot = s.spots[i];
        const to = at(i);
        const late = s.read.some((r, k) => r === i && s.read.slice(0, k).some((q) => q > i));
        // 선반에서 PC 로 올라가 구름을 지나 서버로 내려간다
        const via =
          spot === "ready"
            ? undefined
            : spot === "read"
              ? [...(late ? [waiting] : [shelf(i), pc, cloud]), server, to]
              : [shelf(i), pc, to];
        return (
          <Block
            key={`letter-${i}`}
            x={to.x}
            y={to.y}
            w={cell}
            h={cell}
            tone={
              spot === "lost"
                ? "danger"
                : spot === "cloud"
                  ? "focus"
                  : spot === "read"
                    ? late
                      ? "focus"
                      : "done"
                    : "active"
            }
            label={c}
            size={v.pick(28, 25)}
            lift={spot === "cloud" || (s.done && spot === "read")}
            via={via}
            after={AFTER[i]}
          />
        );
      })}
      {s.gap ? (
        <Block
          key="gap"
          x={slot(right, WORD.length - 1)}
          y={y.in - lift}
          w={cell}
          h={cell}
          tone="ghost"
          label="?"
          size={v.pick(28, 25)}
          after={1}
        />
      ) : null}
      {s.spots.map((spot, i) =>
        spot === "lost" ? (
          <Cross
            key={`cross-${i}`}
            x={at(i).x + v.pick(24, 20)}
            y={at(i).y - v.pick(24, 20)}
            r={v.pick(15, 11)}
          />
        ) : null,
      )}
    </>
  );
}

function Retry({ s, v, ko }: { s: RetryState; v: StageView; ko: boolean }) {
  const { pc, cloud, server } = road(v);
  const p = s.packet;
  const high = v.pick(96, 0);
  const spot = {
    app: { x: pc.x, y: pc.y - high + v.pick(0, 100) },
    lost: { x: cloud.x, y: cloud.y - v.pick(0, 2) },
    server: { x: server.x, y: server.y - high + v.pick(0, 100) },
  };
  const to = p ? spot[p.at] : spot.app;
  const over = s.waited >= 1;
  return (
    <>
      <Gauge
        key="waited"
        x={v.pick(540, 200)}
        y={v.pick(416, 296)}
        w={v.pick(520, 336)}
        h={v.pick(40, 30)}
        value={s.waited}
        tone={over ? "danger" : s.answered ? "done" : "focus"}
        label={ko ? "앱이 답을 기다린 시간" : "How long the app has waited"}
        size={v.pick(19, 15)}
      />
      <Device
        key="clock"
        kind="clock"
        minutes={(p?.n === 2 ? 60 : 0) + s.waited * 60}
        x={v.pick(196, 200)}
        y={v.pick(404, 372)}
        size={v.pick(96, 76)}
        tone={over ? "danger" : "active"}
        lift={over}
      />
      {p ? (
        <Block
          key={`${p.what}-${p.n}`}
          x={to.x}
          y={to.y}
          w={v.pick(104, 76)}
          h={v.pick(54, 42)}
          tone={p.at === "lost" ? "danger" : p.what === "answer" ? "done" : "active"}
          label={p.what === "query" ? (ko ? "질의" : "query") : ko ? "답" : "answer"}
          mono={false}
          size={v.pick(24, 18)}
          lift={p.what === "answer"}
          from={p.what === "answer" ? spot.server : spot.app}
          via={
            p.at === "lost"
              ? [spot.app, pc, to]
              : p.at === "server"
                ? [spot.app, pc, cloud, server, to]
                : p.what === "answer"
                  ? [spot.server, server, cloud, pc, to]
                  : undefined
          }
        />
      ) : null}
      {p?.at === "lost" ? (
        <Cross key="cross" x={to.x + v.pick(50, 36)} y={to.y - v.pick(28, 22)} r={v.pick(17, 12)} />
      ) : null}
    </>
  );
}

export function UdpDeliveryScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "UDP: 보내고 나면 아무도 모른다" : "UDP: once sent, nobody keeps track"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const { pc, cloud, server } = road(v);
        const busy =
          s.kind === "letters"
            ? s.spots.some((x) => x !== "ready") && !s.gap
            : s.packet !== null && !(s.packet.what === "query" && s.packet.at === "app");
        return (
          <>
            <Wire key="w-pc" from={pc} to={{ x: cloud.x, y: pc.y }} active={busy} />
            <Wire
              key="w-server"
              from={{ x: cloud.x, y: server.y }}
              to={server}
              active={
                s.kind === "letters"
                  ? busy && s.spots.includes("read")
                  : s.packet?.at === "server" || s.packet?.what === "answer"
              }
            />
            <Device
              key="cloud"
              kind="cloud"
              x={cloud.x}
              y={cloud.y}
              size={v.pick(270, 150)}
              tone="idle"
            />
            <Device key="pc" kind="pc" x={pc.x} y={pc.y} size={v.pick(112, 70)} tone="active" />
            <Device
              key="server"
              kind="server"
              x={server.x}
              y={server.y}
              size={v.pick(112, 70)}
              tone={s.kind === "letters" && s.read.length > 0 ? "done" : "active"}
            />
            {s.kind === "letters" ? Letters({ s, v, ko }) : Retry({ s, v, ko })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
