"use client";

// CUBIC 과 BBR (NET-014): 첫 장면은 창의 곡선, 둘째 장면은 라우터의 줄과 길에 실린 조각이다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  spread,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  PIPE,
  QUEUE,
  W_MAX,
  cubic,
  describe,
  reno,
  scenarios,
  type CurveState,
  type PipeState,
} from "./frames";

const SECONDS = 16;
const LOW = 340;
const HIGH = 1150;

function Curve({ s, v, ko }: { s: CurveState; v: StageView; ko: boolean }) {
  const left = v.pick(150, 58);
  const right = v.pick(850, 362);
  const floor = v.pick(412, 372);
  const top = v.pick(100, 84);
  const x = (t: number) => left + ((right - left) * t) / SECONDS;
  const y = (w: number) => floor - ((floor - top) * (w - LOW)) / (HIGH - LOW);
  const lines = [
    { key: "reno", at: s.renoAt, f: reno, tone: "active", name: "Reno" },
    { key: "cubic", at: s.cubicAt, f: cubic, tone: "teal", name: "CUBIC" },
  ] as const;
  return (
    <>
      <Shelf key="floor" x={v.pick(v.cx, 200)} y={floor + v.pick(16, 12)} w={v.pick(800, 350)} />
      <Wire
        key="wmax"
        from={{ x: left - v.pick(40, 20), y: y(W_MAX) }}
        to={{ x: right + v.pick(40, 16), y: y(W_MAX) }}
        broken
      />
      <Say
        key="wmax-name"
        x={left - v.pick(40, 24)}
        y={y(W_MAX) - v.pick(18, 14)}
        text={ko ? "잃은 자리 1000" : "loss at 1000"}
        tone="danger"
        size={v.pick(20, 14)}
        anchor="start"
      />
      {lines.flatMap((line) =>
        line.at
          .slice(1)
          .map((t, i) => (
            <Wire
              key={`${line.key}-line-${t}`}
              from={{ x: x(line.at[i]), y: y(line.f(line.at[i])) }}
              to={{ x: x(t), y: y(line.f(t)) }}
              tone={line.tone}
              active
            />
          )),
      )}
      {lines.flatMap((line) =>
        line.at.map((t, i) => (
          <Block
            key={`${line.key}-${t}`}
            x={x(t)}
            y={y(line.f(t))}
            w={v.pick(26, 16)}
            h={v.pick(26, 16)}
            depth={v.pick(8, 5)}
            tone={line.tone}
            from={i ? { x: x(line.at[i - 1]), y: y(line.f(line.at[i - 1])) } : undefined}
            after={i ? 0.3 : 0}
          />
        )),
      )}
      {lines.map((line) => (
        <Say
          key={`${line.key}-name`}
          x={x(0) - v.pick(14, 10)}
          y={y(line.f(0)) + v.pick(36, 24)}
          text={`${line.name} ${line.f(0)}`}
          size={v.pick(20, 14)}
          anchor="start"
        />
      ))}
      {lines.map((line) => {
        const t = line.at.at(-1)!;
        return t === 0 ? null : (
          <Say
            key={`${line.key}-now`}
            x={x(t)}
            y={y(line.f(t)) + (line.key === "cubic" && t > 8 ? -1 : 1) * v.pick(34, 24)}
            text={String(Math.round(line.f(t)))}
            size={v.pick(22, 15)}
            tone="focus"
            mono
          />
        );
      })}
      {[0, 4, 8, 12, 16].map((t) => (
        <Say
          key={`tick-${t}`}
          x={x(t)}
          y={floor + v.pick(44, 34)}
          text={String(t)}
          size={v.pick(18, 13)}
          mono
        />
      ))}
      <Say
        key="axis"
        x={v.cx}
        y={floor + v.pick(72, 56)}
        text={ko ? "잃은 뒤 지난 시간 (초)" : "seconds since the loss"}
        size={v.pick(19, 14)}
      />
      <Say
        key="name"
        x={left - v.pick(90, 38)}
        y={v.pick(50, 36)}
        text={ko ? "혼잡 창 (조각 수)" : "congestion window (segments)"}
        size={v.pick(20, 14)}
        anchor="start"
      />
      {s.compare ? (
        <Say
          key="compare"
          x={right + v.pick(40, 20)}
          y={y(820)}
          text={ko ? "1000 까지: 9.1초와 50초" : "to 1000: 9.1 s and 50 s"}
          tone="focus"
          size={v.pick(24, 15)}
          anchor="end"
        />
      ) : null}
    </>
  );
}

function Pipe({ s, v, ko }: { s: PipeState; v: StageView; ko: boolean }) {
  const size = v.pick(56, 34);
  const gap = v.pick(68, 41);
  const roadY = v.pick(188, 176);
  const pc: Point = { x: v.pick(96, 44), y: v.pick(roadY, 62) };
  const server: Point = { x: v.pick(864, 356), y: v.pick(roadY, 62) };
  const queueX = v.pick(300, 106);
  const pipeX = v.pick(626, 294);
  const onRoad = Math.min(s.inflight, PIPE);
  const waiting = s.inflight - onRoad;
  const at = (i: number): Point =>
    i < PIPE
      ? { x: spread(pipeX, PIPE, gap, PIPE - 1 - i), y: roadY }
      : i < PIPE + QUEUE
        ? { x: spread(queueX, QUEUE, gap, QUEUE - 1 - (i - PIPE)), y: roadY }
        : { x: queueX, y: roadY - v.pick(82, 54) };
  const boxY = v.pick(408, 360);
  const box = { w: v.pick(290, 164), h: v.pick(88, 66) };
  const ms = Math.round(s.rtt * 1000);
  return (
    <>
      <Device
        key="pc"
        kind="pc"
        {...pc}
        size={v.pick(80, 46)}
        label={ko ? "보내는 쪽" : "Sender"}
        labelSize={v.pick(19, 14)}
      />
      <Device
        key="server"
        kind="server"
        {...server}
        size={v.pick(80, 46)}
        label={ko ? "받는 쪽" : "Receiver"}
        labelSize={v.pick(19, 14)}
      />
      <Shelf
        key="queue"
        x={queueX}
        y={roadY + size / 2 + v.pick(8, 7)}
        w={v.pick(284, 168)}
        tone={waiting === QUEUE ? "danger" : "dark"}
      />
      {Array.from({ length: QUEUE }, (_, i) => (
        <Block key={`slot-${i}`} {...at(PIPE + i)} w={size} h={size} tone="ghost" />
      ))}
      <Say
        key="queue-name"
        x={queueX}
        y={roadY + size / 2 + v.pick(42, 32)}
        text={
          ko ? `라우터의 줄 ${waiting}` : v.pick(`Router queue: ${waiting}`, `Queue: ${waiting}`)
        }
        size={v.pick(20, 14)}
      />
      <Zone
        key="pipe"
        x={pipeX}
        y={roadY}
        w={v.pick(292, 168)}
        h={size + v.pick(34, 22)}
        tone="active"
        on={onRoad === PIPE}
      />
      <Say
        key="pipe-name"
        x={pipeX}
        y={roadY + size / 2 + v.pick(42, 32)}
        text={ko ? `길 위 ${onRoad} / ${PIPE}` : `On the road: ${onRoad} / ${PIPE}`}
        size={v.pick(20, 14)}
      />
      {Array.from({ length: s.inflight + s.dropped }, (_, i) => (
        <Block
          key={`piece-${i}`}
          {...at(i)}
          w={size}
          h={size}
          tone={i >= PIPE + QUEUE ? "danger" : i >= PIPE ? "focus" : "active"}
          from={pc}
          after={i * 0.12}
        />
      ))}
      {s.dropped ? (
        <Cross key="cross" x={queueX} y={roadY - v.pick(114, 76)} r={v.pick(17, 11)} after={1.8} />
      ) : null}
      <Block
        key="rate"
        x={spread(v.pick(v.cx, 197), 2, v.pick(330, 182), 0)}
        y={boxY}
        {...box}
        mono={false}
        tone={s.measured ? "focus" : "teal"}
        lift={s.measured}
        label={ko ? `초당 ${s.rate}개` : `${s.rate} per second`}
        sub={ko ? "닿는 속도" : "delivery rate"}
        size={v.pick(28, 18)}
      />
      <Block
        key="rtt"
        x={spread(v.pick(v.cx, 197), 2, v.pick(330, 182), 1)}
        y={boxY}
        {...box}
        mono={false}
        tone={s.measured ? "focus" : ms > 100 ? "danger" : "teal"}
        lift={s.measured}
        label={`${ms} ms`}
        sub={ko ? "왕복 시간" : "round trip"}
        size={v.pick(28, 18)}
      />
    </>
  );
}

export function CubicBbrScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "손실로 재는 CUBIC, 속도를 재는 BBR" : "CUBIC waits for loss, BBR measures"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) =>
        s.kind === "curve" ? <Curve s={s} v={v} ko={ko} /> : <Pipe s={s} v={v} ko={ko} />
      }
    </ScenePlayer>
  );
}
