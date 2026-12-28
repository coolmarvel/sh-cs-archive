"use client";

// 위의 띠가 로그이고, 아래의 수가 바이트 위치다. 띠의 위쪽 표지가 넣은 위치, 아래쪽 표지가 내린 위치다.
// 주황은 메모리에만 있는 것, 초록은 디스크에 내려간 것이다 (DB-007).
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { BYTES, START, describe, scenarios, type LsnState } from "./frames";

const TOTAL = BYTES.change * 2 + BYTES.commit;

function draw(s: LsnState, v: StageView, ko: boolean) {
  const scale = v.pick(3.9, 1.75);
  const width = (s.pages.length ? BYTES.change * 2 : TOTAL) * scale;
  const at = (lsn: number) => v.cx - width / 2 + (lsn - START) * scale;
  const tape = v.pick(166, 124);
  const h = v.pick(72, 50);
  const marks = [START, ...s.pieces.map((p) => p.to)];
  const bytes = (n: number) => (ko ? `${n}바이트` : `${n} bytes`);
  const pin = v.pick(17, 12);
  const status: { text: string; tone: Tone } | null = {
    none: null,
    works: { text: ko ? "T1 고치는 중" : "T1 running", tone: "active" as Tone },
    waits: { text: ko ? "T1 기다림" : "T1 waiting", tone: "focus" as Tone },
    committed: { text: ko ? "T1 확정" : "T1 committed", tone: "done" as Tone },
  }[s.tx];
  const low = v.pick(424, 360);
  const sums = [
    {
      key: "sum-insert",
      x: v.pick(196, 72),
      n: s.insert,
      name: ko ? "넣은 위치" : "insert",
      tone: "focus",
    },
    {
      key: "sum-flush",
      x: v.pick(480, 200),
      n: s.flush,
      name: ko ? "내린 위치" : "flush",
      tone: "done",
    },
    {
      key: "sum-left",
      x: v.pick(764, 328),
      n: s.insert - s.flush,
      name: ko
        ? v.narrow
          ? "메모리에만"
          : "메모리에만 있는 바이트"
        : v.narrow
          ? "memory only"
          : "bytes only in memory",
      tone: s.insert === s.flush ? "idle" : "focus",
    },
  ] as const;
  const pageX = (i: number) => v.pick([230, 730], [92, 308])[i];
  const pageY = { memory: v.pick(346, 282), disk: v.pick(462, 394) };
  const page = { w: v.pick(210, 128), h: v.pick(70, 50) };
  return [
    ...(s.pieces.length === 0
      ? [
          <Block
            key="empty-tape"
            x={v.cx}
            y={tape}
            w={width}
            h={h}
            tone="ghost"
            mono={false}
            size={v.pick(20, 13)}
            label={ko ? "여기부터 붙는다" : "new records go here"}
          />,
        ]
      : []),
    s.pieces.map((p) => (
      <Block
        key={`piece-${p.from}`}
        x={at((p.from + p.to) / 2)}
        y={tape}
        w={(p.to - p.from) * scale - 6}
        h={h}
        depth={v.pick(10, 6)}
        size={v.pick(24, 16)}
        mono={p.kind === "change"}
        tone={p.onDisk ? "done" : "focus"}
        lift={s.act === "append" && p.to === s.insert}
        label={p.text}
        sub={bytes(p.to - p.from)}
      />
    )),
    marks.map((m) => (
      <Say
        key={`mark-${m}`}
        x={at(m)}
        y={tape + h / 2 + v.pick(20, 13)}
        size={v.pick(17, 12)}
        mono
        text={String(m)}
      />
    )),
    <Pointer
      key="insert"
      x={at(s.insert)}
      y={tape - h / 2 - v.pick(12, 8)}
      side="above"
      size={pin}
      mono={!ko}
      tone="focus"
      label={ko ? (v.narrow ? "넣음" : "넣은 위치") : "insert"}
    />,
    <Pointer
      key="flush"
      x={at(s.flush)}
      y={tape + h / 2 + v.pick(34, 22)}
      side="below"
      size={pin}
      mono={!ko}
      tone="done"
      label={ko ? (v.narrow ? "내림" : "내린 위치") : "flush"}
    />,
    status ? (
      <Pill
        key="tx"
        x={v.cx}
        y={v.pick(44, 26)}
        size={v.pick(19, 13)}
        text={status.text}
        tone={status.tone}
      />
    ) : null,
    ...(s.pages.length
      ? s.pages.flatMap((p, i) => [
          <Block
            key={`memory-${p.name}`}
            x={pageX(i)}
            y={pageY.memory}
            {...page}
            depth={v.pick(11, 7)}
            size={v.pick(24, 16)}
            tone={p.written ? "idle" : "focus"}
            lift={s.trying?.page === p.name}
            label={`${p.name}=${p.value}`}
            sub={`LSN ${p.lsn}`}
          />,
          p.written ? (
            <Block
              key={`disk-${p.name}`}
              x={pageX(i)}
              y={pageY.disk}
              {...page}
              depth={v.pick(11, 7)}
              size={v.pick(24, 16)}
              tone="done"
              from={{ x: pageX(i), y: pageY.memory }}
              label={`${p.name}=${p.value}`}
              sub={`LSN ${p.lsn}`}
            />
          ) : (
            <Block
              key={`old-${p.name}`}
              x={pageX(i)}
              y={pageY.disk}
              {...page}
              tone="ghost"
              mono={false}
              size={v.pick(17, 12)}
              label={ko ? "디스크: 아직 옛 값" : "disk: old value"}
            />
          ),
          s.trying?.page === p.name && s.trying.ok ? (
            <Wire
              key={`try-${p.name}`}
              from={{ x: pageX(i), y: pageY.memory + page.h / 2 + 8 }}
              to={{ x: pageX(i), y: pageY.disk - page.h / 2 - 6 }}
              tone="active"
              active
              arrow
            />
          ) : null,
        ])
      : sums.map((n) => (
          <Block
            key={n.key}
            x={n.x}
            y={low}
            w={v.pick(236, 100)}
            h={v.pick(96, 74)}
            depth={v.pick(11, 7)}
            size={v.pick(34, 22)}
            tone={n.tone}
            label={String(n.n)}
            sub={n.name}
          />
        ))),
    ...(s.pages.length
      ? []
      : [
          <Say key="minus" x={v.pick(343, 139)} y={low} size={v.pick(34, 20)} text="-" />,
          <Say key="equals" x={v.pick(627, 267)} y={low} size={v.pick(34, 20)} text="=" />,
        ]),
    s.trying ? (
      <Pill
        key="verdict"
        x={v.cx}
        y={v.pick(404, 338)}
        size={v.pick(18, 13)}
        tone={s.trying.ok ? "done" : "danger"}
        text={s.trying.ok ? (ko ? "써도 된다" : "allowed") : ko ? "아직 안 된다" : "not yet"}
      />
    ) : null,
  ];
}

export function LogSequenceNumberScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "로그의 위치 둘과 페이지에 찍힌 LSN" : "Two log positions and the LSN on a page"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
