"use client";

// 위에서 아래로 프로그램의 메모리, 운영체제의 메모리, 저장 장치다.
// 주황은 전원이 나가면 사라질 글, 초록은 저장 장치에 내려간 글, 회색은 이미 내려간 글의 복사본, 점선은 빈자리다 (DB-007).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FlushState, type Layer } from "./frames";

const LAYERS: readonly Layer[] = ["program", "system", "disk"];

function draw(s: FlushState, v: StageView, ko: boolean) {
  const floor = { w: v.pick(880, 368), h: v.pick(136, 128) };
  const y = (l: Layer) => v.cy + (LAYERS.indexOf(l) - 1) * v.pick(162, 144);
  const box = { x: v.pick(300, 104), w: v.pick(220, 136), h: v.pick(62, 48) };
  const row = (l: Layer) => y(l) + v.pick(16, 14);
  const side = v.pick(640, 286);
  const alive = (l: Layer) => l === "disk" || s.on[l];
  const name = {
    program: ko ? "프로그램의 메모리" : "program memory",
    system: ko ? "운영체제의 메모리" : "operating system memory",
    disk: ko ? "저장 장치" : "storage device",
  };
  const answer: { text: string; tone: Tone } | null = {
    none: null,
    written: { text: ko ? "'썼다' 는 답" : "told: written", tone: "active" as Tone },
    waiting: { text: ko ? "기다리는 중" : "waiting", tone: "focus" as Tone },
    flushed: { text: ko ? "'내렸다' 는 답" : "told: flushed", tone: "done" as Tone },
    found: { text: ko ? "파일에 있음" : "in the file", tone: "done" as Tone },
    missing: { text: ko ? "파일에 없음" : "not in the file", tone: "danger" as Tone },
  }[s.answer];
  const tone = (l: Layer): Tone => (l === "disk" ? "done" : s.has.disk ? "idle" : "focus");
  const lift = {
    program: s.act === "wants" || s.act === "reads",
    system: s.act === "writes",
    disk: s.act === "saved" || s.act === "later",
  };
  const down = (from: Layer, to: Layer) => ({
    from: { x: box.x, y: row(from) + box.h / 2 + 8 },
    to: { x: box.x, y: row(to) - box.h / 2 - v.pick(15, 11) },
  });
  const up = (from: Layer, to: Layer) => ({
    from: { x: box.x, y: row(from) - box.h / 2 - v.pick(15, 11) },
    to: { x: box.x, y: row(to) + box.h / 2 + 8 },
  });
  const moves =
    s.act === "writes"
      ? [{ ...down("program", "system"), tone: "active" as Tone }]
      : s.act === "flushes" || s.act === "saved" || s.act === "later"
        ? [{ ...down("system", "disk"), tone: "active" as Tone }]
        : s.act === "reads" && s.answer === "found"
          ? [
              ...(s.fetched ? [{ ...up("disk", "system"), tone: "done" as Tone }] : []),
              { ...up("system", "program"), tone: "done" as Tone },
            ]
          : [];
  // 새로 나타나는 글은 온 곳에서 온다. 읽을 때는 아래에서, 쓰고 내릴 때는 위에서 온다
  const origin = (l: Layer): Layer | null =>
    s.act === "reads"
      ? l === "program"
        ? "system"
        : "disk"
      : l === "program"
        ? null
        : l === "system"
          ? "program"
          : "system";
  const from = (l: Layer) => {
    const o = origin(l);
    return o ? { x: box.x, y: row(o) } : undefined;
  };
  return [
    LAYERS.map((l) => (
      <Zone
        key={`zone-${l}`}
        x={v.cx}
        y={y(l)}
        {...floor}
        size={v.pick(18, 13)}
        label={alive(l) ? name[l] : `${name[l]}${ko ? ": 꺼짐" : ": off"}`}
        on={!alive(l)}
        tone={alive(l) ? undefined : "danger"}
      />
    )),
    LAYERS.map((l) =>
      s.has[l] ? (
        <Block
          key={`note-${l}`}
          x={box.x}
          y={row(l)}
          w={box.w}
          h={box.h}
          depth={v.pick(11, 7)}
          size={v.pick(25, 17)}
          mono={false}
          tone={tone(l)}
          lift={lift[l]}
          label={ko ? "주문 7" : "order 7"}
          from={from(l)}
        />
      ) : (
        <Block
          key={`empty-${l}`}
          x={box.x}
          y={row(l)}
          w={box.w}
          h={box.h}
          tone="ghost"
          size={v.pick(17, 12)}
          mono={false}
          label={ko ? "없음" : "nothing"}
        />
      ),
    ),
    moves.map((m) => (
      <Wire key={`${m.from.y}-${m.to.y}`} from={m.from} to={m.to} tone={m.tone} active arrow />
    )),
    answer ? (
      <Pill
        key="answer"
        x={side}
        y={row("program")}
        size={v.pick(20, 13)}
        text={answer.text}
        tone={answer.tone}
      />
    ) : null,
    <Say
      key="system-note"
      x={side}
      y={row("system")}
      size={v.pick(19, 13)}
      dim
      text={ko ? "전원이 나가면 사라진다" : "lost in a power cut"}
    />,
    <Say
      key="disk-note"
      x={side}
      y={row("disk")}
      size={v.pick(19, 13)}
      dim
      text={ko ? "전원이 나가도 남는다" : "survives a power cut"}
    />,
  ];
}

export function WriteAndFlushScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "쓰기와 내리기가 닿는 곳" : "How far a write and a flush reach"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
