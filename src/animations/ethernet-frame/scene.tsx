"use client";

// 이더넷 프레임 (NET-005). 첫 장면: 패킷 앞뒤로 칸이 기차처럼 붙고, 아래 막대가 최소 길이 64바이트까지 찬다.
// 둘째 장면: 글자 칸 다섯과 FCS. 받는 쪽이 다시 계산한 값을 FCS 바로 아래에 놓고 견준다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  MIN_FRAME,
  ORDER,
  SIZE,
  describe,
  scenarios,
  type BuildState,
  type CheckState,
  type Part,
} from "./frames";

const TONE: Record<Part, Tone> = {
  dst: "violet",
  src: "violet",
  type: "violet",
  data: "active",
  pad: "idle",
  fcs: "teal",
};

function drawBuild(s: BuildState, v: StageView, ko: boolean) {
  const name: Record<Part, [string, string]> = ko
    ? {
        dst: ["목적지", "B 의 MAC"],
        src: ["출발지", "A 의 MAC"],
        type: ["타입", "0x0800"],
        data: ["IP 패킷", "HELLO"],
        pad: ["0", "채움"],
        fcs: ["FCS", "검사 값"],
      }
    : {
        dst: ["To", "B's MAC"],
        src: ["From", "A's MAC"],
        type: ["Type", "0x0800"],
        data: ["IP packet", "HELLO"],
        pad: ["0", "pad"],
        fcs: ["FCS", "check"],
      };
  const bytes = (p: Part) => (ko ? `${SIZE[p]}바이트` : `${SIZE[p]} B`);
  const wide: Record<Part, number> = {
    dst: 138,
    src: 138,
    type: 112,
    data: 238,
    pad: 66,
    fcs: 120,
  };
  const gap = v.pick(8, 12);
  const long = (p: Part) => v.pick(wide[p], 41);
  const span = s.parts.reduce((n, p) => n + long(p) + gap, -gap);
  // 붙을 때마다 전체가 가운데로 다시 맞춰 선다. 좁은 쪽은 위에서 아래로 쌓는다
  let run = v.pick(v.cx, 176) - span / 2;
  const at = {} as Record<Part, number>;
  for (const p of s.parts) {
    at[p] = run + long(p) / 2;
    run += long(p) + gap;
  }
  const y = v.pick(214, 0);
  const place = (p: Part) => (v.narrow ? { x: 160, y: at[p] } : { x: at[p], y });
  const front = (p: Part) => ORDER.indexOf(p) < ORDER.indexOf("data");
  return (
    <>
      {s.parts.map((p) => {
        const { x, y: py } = place(p);
        const push = front(p) ? -1 : 1;
        const lit = s.added === p || (s.reading && p === "dst");
        return (
          <Block
            key={p}
            x={x}
            y={py}
            w={v.pick(wide[p], 216)}
            h={v.pick(126, 41)}
            depth={v.pick(14, 8)}
            tone={lit ? "focus" : TONE[p]}
            label={name[p][0]}
            sub={name[p][1]}
            size={v.pick(26, 16)}
            lift={lit}
            dim={s.reading && p !== "dst"}
            from={v.pick({ x: x + push * 150, y: py }, { x, y: py + push * 60 })}
          />
        );
      })}
      {s.parts.map((p) => {
        const { x, y: py } = place(p);
        return (
          <Say
            key={`size-${p}`}
            x={v.pick(x, 290)}
            y={v.pick(py + 92, py)}
            text={bytes(p)}
            size={v.pick(19, 14)}
            anchor={v.pick("middle", "start")}
            tone={s.added === p || (s.reading && p === "dst") ? "focus" : undefined}
            dim
          />
        );
      })}
      <Gauge
        key="total"
        x={v.cx}
        y={v.pick(424, 418)}
        w={v.pick(640, 330)}
        h={v.pick(40, 26)}
        value={s.total / MIN_FRAME}
        tone={s.total >= MIN_FRAME ? "done" : "active"}
        label={
          ko
            ? `지금까지 ${s.total}바이트 / 최소 ${MIN_FRAME}바이트`
            : `${s.total} bytes so far / ${MIN_FRAME} at least`
        }
        size={v.pick(20, 14)}
      />
    </>
  );
}

function drawCheck(s: CheckState, v: StageView, ko: boolean) {
  const bad = s.flipped;
  const top = v.pick(160, 124);
  const low = v.pick(398, 338);
  const h = v.pick(96, 62);
  const w = { head: v.pick(148, 64), letter: v.pick(76, 36), fcs: v.pick(184, 94) };
  const gap = v.pick(7, 4);
  const span = w.head + w.letter * 5 + w.fcs + gap * 6;
  const left = v.cx - span / 2;
  const headX = left + w.head / 2;
  const letterX = (i: number) => left + w.head + gap + i * (w.letter + gap) + w.letter / 2;
  const fcsX = left + span - w.fcs / 2;
  const chip = { x: v.pick(letterX(1), letterX(1) - 8), y: low };
  const tone: Tone = s.verdict === "ok" ? "done" : s.verdict === "drop" ? "danger" : "active";
  const depth = v.pick(12, 7);
  return (
    <>
      <Wire
        key="feed"
        from={{ x: chip.x, y: top + h / 2 }}
        to={{ x: chip.x, y: low }}
        active={s.computed !== null && s.verdict === null}
      />
      <Wire
        key="result"
        from={{ x: chip.x, y: low }}
        to={{ x: fcsX - w.fcs / 2, y: low }}
        active={s.computed !== null && s.verdict === null}
      />
      <Wire
        key="compare"
        from={{ x: fcsX, y: low - h / 2 }}
        to={{ x: fcsX, y: top + h / 2 }}
        tone={tone}
        active={s.verdict !== null}
        broken={s.computed === null}
      />
      <Block
        key="head"
        x={headX}
        y={top}
        w={w.head}
        h={h}
        depth={depth}
        tone={s.verdict === "ok" ? "done" : "violet"}
        dim={s.verdict === "drop"}
        label={ko ? "헤더" : "Headers"}
        mono={false}
        size={v.pick(24, 15)}
      />
      {s.letters.map((c, i) => {
        const last = i === s.letters.length - 1;
        return (
          <Block
            key={`letter-${i}`}
            x={letterX(i)}
            y={top}
            w={w.letter}
            h={h}
            depth={depth}
            tone={last && bad ? "danger" : s.verdict === "ok" ? "done" : "active"}
            dim={s.verdict === "drop"}
            lift={last && bad && s.verdict === null}
            label={c}
            size={v.pick(38, 22)}
          />
        );
      })}
      <Say
        key="bits"
        x={letterX(4)}
        y={top - h / 2 - v.pick(30, 22)}
        text={s.bits}
        size={v.pick(22, 14)}
        mono
        tone={bad ? "danger" : undefined}
        dim={!bad}
      />
      <Block
        key="fcs"
        x={fcsX}
        y={top}
        w={w.fcs}
        h={h}
        depth={depth}
        tone={s.verdict === "ok" ? "done" : "teal"}
        dim={s.verdict === "drop"}
        label={s.written}
        sub="FCS"
        size={v.pick(28, 15.5)}
      />
      <Device
        key="chip"
        kind="chip"
        x={chip.x}
        y={chip.y}
        size={v.pick(112, 70)}
        label={ko ? "CRC 계산" : "CRC"}
        labelSize={v.pick(19, 14)}
        tone={s.computed ? "active" : "idle"}
        lift={s.computed !== null && s.verdict === null}
      />
      {s.computed ? (
        <Block
          key={`computed-${bad}`}
          x={fcsX}
          y={low}
          w={w.fcs}
          h={h}
          depth={depth}
          tone={s.verdict ? tone : "focus"}
          label={s.computed}
          sub={ko ? "다시 계산" : "computed"}
          size={v.pick(28, 15.5)}
          from={chip}
          lift={s.verdict === null}
        />
      ) : (
        <Block
          key={`waiting-${bad}`}
          x={fcsX}
          y={low}
          w={w.fcs}
          h={h}
          tone="ghost"
          label="?"
          size={v.pick(28, 15.5)}
        />
      )}
      {s.verdict ? (
        <Pill
          key="verdict"
          x={fcsX}
          y={(top + low) / 2}
          text={s.verdict === "ok" ? (ko ? "같다" : "same") : ko ? "다르다" : "differs"}
          tone={tone}
          size={v.pick(20, 13)}
          after={1}
        />
      ) : null}
      {s.verdict === "drop" ? (
        <Cross key="cross" x={left + v.pick(0, 8)} y={top - h / 2} r={v.pick(24, 14)} />
      ) : null}
    </>
  );
}

export function EthernetFrameScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "이더넷 프레임: 패킷의 앞뒤" : "The Ethernet frame: around the packet"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => (s.kind === "build" ? drawBuild(s, v, ko) : drawCheck(s, v, ko))}
    </ScenePlayer>
  );
}
