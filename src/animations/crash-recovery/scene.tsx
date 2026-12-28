"use client";

// 첫 그림은 위가 메모리, 아래가 디스크이고 디스크의 페이지 밑에 로그가 한 줄로 놓인다.
// 파랑은 지금 읽는 기록과 읽어 온 페이지, 주황은 메모리에만 있는 것, 초록은 디스크에 있고 필요한 것,
// 회색은 옛 값이나 이미 다시 한 기록이다 (DB-007).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  drawRecord,
  drawRedo,
  drawTapeFloors,
  tapeFloors,
} from "@/animations/checkpoint/tape-floors";
import {
  describe,
  scenarios,
  type RecoveryState,
  type RedoState,
  type StampState,
  type UndoneState,
} from "./frames";

function drawRedoing(s: RedoState, v: StageView, ko: boolean) {
  const L = tapeFloors(v);
  const now = s.reading === null ? null : s.log[s.reading];
  const loading = now?.page ? s.pages.findIndex((p) => p.name === now.page) : -1;
  const found: { text: string; tone: Tone }[] = [
    ...s.committed.map((t) => ({ text: ko ? `${t} 있음` : `${t}: found`, tone: "done" as Tone })),
    ...(s.finished ? [{ text: ko ? "T2 없음" : "T2: none", tone: "danger" as Tone }] : []),
  ];
  return [
    drawTapeFloors(v, L, ko, s.alive),
    s.alive ? (
      <Say
        key="found"
        x={L.side}
        y={L.memory.y - v.pick(16, 16)}
        size={v.pick(19, 12)}
        text={ko ? "확정 기록" : v.narrow ? "commits" : "commit records"}
      />
    ) : null,
    s.alive && found.length === 0 ? (
      <Pill
        key="none"
        x={L.side}
        y={L.memory.y + v.pick(24, 9)}
        size={v.pick(18, 12)}
        tone="idle"
        text={ko ? "아직 못 봄" : "none yet"}
      />
    ) : null,
    found.map((f, i) => (
      <Pill
        key={f.text}
        x={L.side + v.pick(i * 130 - (found.length - 1) * 65, 0)}
        y={L.memory.y + v.pick(24, 9 + i * 26)}
        size={v.pick(18, 12)}
        tone={f.tone}
        text={f.text}
      />
    )),
    s.pages.flatMap((p, i) => [
      p.memory === null ? (
        <Block
          key={`empty-${p.name}`}
          x={L.pageX(i)}
          y={L.at.memory}
          {...L.page}
          tone="ghost"
          mono={false}
          size={v.pick(17, 12)}
          label={ko ? "비었음" : "empty"}
        />
      ) : (
        <Block
          key={`memory-${p.name}`}
          x={L.pageX(i)}
          y={L.at.memory}
          {...L.page}
          depth={v.pick(11, 7)}
          size={v.pick(26, 18)}
          tone="focus"
          lift={loading === i}
          from={{ x: L.pageX(i), y: L.at.disk }}
          label={p.memory}
          sub={p.name}
        />
      ),
      <Block
        key={`disk-${p.name}`}
        x={L.pageX(i)}
        y={L.at.disk}
        {...L.page}
        depth={v.pick(11, 7)}
        size={v.pick(26, 18)}
        tone="idle"
        label={p.disk}
        sub={p.name}
      />,
    ]),
    loading < 0 ? null : (
      <Wire
        key="load"
        from={{ x: L.pageX(loading), y: L.at.disk - L.page.h / 2 - v.pick(12, 8) }}
        to={{ x: L.pageX(loading), y: L.at.memory + L.page.h / 2 + v.pick(4, 4) }}
        tone="active"
        active
        arrow
      />
    ),
    s.log.map((r) =>
      drawRecord(
        v,
        L,
        r.id,
        { label: r.page ? `${r.page}=${r.value}` : ko ? "확정" : "commit", sub: r.tx },
        {
          tone:
            r.id === s.reading
              ? "active"
              : s.finished || (s.reading !== null && r.id < s.reading)
                ? "idle"
                : "done",
          lift: r.id === s.reading,
          mono: r.page !== undefined,
        },
      ),
    ),
    drawRedo(v, L, ko, 0),
  ];
}

function drawStamp(s: StampState, v: StageView, ko: boolean) {
  const zone = { y: v.pick(164, 122), w: v.pick(420, 182), h: v.pick(246, 212) };
  const x = (i: number) => v.pick([255, 705], [103, 297])[i];
  const slot = { w: v.pick(104, 50), h: v.pick(66, 46) };
  const gap = v.pick(122, 57);
  const rows = v.pick(146, 104);
  const lsn = v.pick(238, 188);
  const tape = v.pick(444, 366);
  const record = { w: v.pick(290, 170), h: v.pick(70, 56) };
  const recordX = (i: number) => v.pick([325, 635], [110, 290])[i];
  const verdict: { text: string; tone: Tone } | null = s.verdict
    ? {
        compare: { text: ko ? "견주는 중" : "comparing", tone: "active" as Tone },
        skip: { text: ko ? "건너뛴다" : "skip it", tone: "idle" as Tone },
        apply: { text: ko ? "다시 해야 한다" : "has to be redone", tone: "focus" as Tone },
        applied: { text: ko ? "다시 했다" : "redone", tone: "done" as Tone },
      }[s.verdict]
    : null;
  const page = s.reading === null ? null : s.log[s.reading].page;
  return [
    s.pages.flatMap((p, i) => {
      // A 의 마지막 책은 꺼지기 전에 내려간 새것이고, B 에 새로 넣은 책은 아직 메모리에만 있다
      const tone = (row: number): Tone =>
        row === 3 ? "done" : row === 5 ? "focus" : row > 0 ? "idle" : "ghost";
      return [
        <Zone
          key={`page-${p.name}`}
          x={x(i)}
          y={zone.y}
          w={zone.w}
          h={zone.h}
          size={v.pick(18, 13)}
          on={page === p.name}
          tone={page === p.name ? "active" : undefined}
          label={ko ? `페이지 ${p.name}` : `page ${p.name}`}
        />,
        [0, 1, 2].map((at) => {
          const row = p.rows[at];
          return (
            <Block
              key={row === undefined ? `empty-${p.name}-${at}` : `row-${row}`}
              x={x(i) + (at - 1) * gap}
              y={rows}
              {...slot}
              depth={v.pick(10, 6)}
              size={v.pick(21, 13)}
              mono={false}
              tone={tone(row ?? 0)}
              lift={row === 5}
              // 다시 한 기록에서 나온다
              from={row === 5 ? { x: recordX(1), y: tape } : undefined}
              label={row === undefined ? undefined : ko ? `책 ${row}` : `book ${row}`}
            />
          );
        }),
        <Block
          key={`lsn-${p.name}`}
          x={x(i)}
          y={lsn}
          w={v.pick(200, 124)}
          h={v.pick(50, 40)}
          depth={v.pick(9, 6)}
          size={v.pick(21, 14)}
          tone={p.name === "A" ? "done" : p.fresh ? "focus" : "idle"}
          lift={page === p.name}
          label={`LSN ${p.lsn}`}
        />,
      ];
    }),
    verdict ? (
      <Pill
        key="verdict"
        x={v.cx}
        y={v.pick(346, 274)}
        size={v.pick(20, 14)}
        text={verdict.text}
        tone={verdict.tone}
      />
    ) : null,
    <Shelf key="shelf" x={v.cx} y={tape + record.h / 2 + 5} w={v.pick(640, 366)} />,
    s.log.map((r, i) => (
      <Block
        key={`record-${r.end}`}
        x={recordX(i)}
        y={tape}
        {...record}
        depth={v.pick(10, 6)}
        size={v.pick(22, 15)}
        mono={false}
        tone={s.reading === i ? "active" : s.reading !== null && i < s.reading ? "idle" : "done"}
        lift={s.reading === i}
        label={ko ? `${r.page} 에 책 ${r.row} 넣기` : `book ${r.row} into ${r.page}`}
        sub={ko ? `끝 ${r.end}` : `ends at ${r.end}`}
      />
    )),
  ];
}

function drawUndone(s: UndoneState, v: StageView, ko: boolean) {
  const zone = { y: v.pick(308, 266), w: v.pick(420, 182), h: v.pick(340, 316) };
  const x = (i: number) => v.pick([255, 705], [103, 297])[i];
  const box = { w: v.pick(150, 74), h: v.pick(86, 58) };
  const gap = v.pick(110, 45);
  const row = v.pick(284, 246);
  const low = v.pick(424, 372);
  const seen = [s.postgres === "skipped", s.innodb === "restored"];
  const old = ko ? "옛 값" : "old value";
  return [
    <Pill
      key="t2"
      x={v.cx}
      y={v.pick(78, 60)}
      size={v.pick(21, 14)}
      tone={s.known ? "danger" : "idle"}
      text={
        s.known
          ? ko
            ? "T2 의 확정 기록이 없다"
            : "no commit record for T2"
          : ko
            ? "로그를 끝까지 다시 했다"
            : "the whole log has been redone"
      }
    />,
    ["PostgreSQL", "InnoDB"].map((name, i) => (
      <Zone
        key={name}
        x={x(i)}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        size={v.pick(19, 14)}
        label={name}
      />
    )),
    <Say
      key="at-postgres"
      x={x(0)}
      y={row - v.pick(84, 58)}
      size={v.pick(17, 12)}
      dim
      text={ko ? "페이지 C 의 두 버전" : v.narrow ? "versions of C" : "two versions on page C"}
    />,
    <Say
      key="at-innodb"
      x={x(1)}
      y={row - v.pick(84, 58)}
      size={v.pick(17, 12)}
      dim
      text={ko ? "언두 로그와 페이지 C" : "undo log, page C"}
    />,
    <Block
      key="pg-old"
      x={x(0) - gap}
      y={row}
      {...box}
      size={v.pick(28, 19)}
      depth={v.pick(12, 7)}
      tone="idle"
      lift={seen[0]}
      label="100"
      sub={old}
    />,
    <Block
      key="pg-new"
      x={x(0) + gap}
      y={row}
      {...box}
      size={v.pick(28, 19)}
      depth={v.pick(12, 7)}
      tone={s.known ? "danger" : "focus"}
      dim={seen[0]}
      label="50"
      sub="T2"
    />,
    <Block
      key="undo"
      x={x(1) - gap}
      y={row}
      {...box}
      size={v.pick(28, 19)}
      depth={v.pick(12, 7)}
      tone="idle"
      label="100"
      sub={old}
    />,
    <Block
      key="inno"
      x={x(1) + gap}
      y={row}
      {...box}
      size={v.pick(28, 19)}
      depth={v.pick(12, 7)}
      tone={seen[1] ? "idle" : s.known ? "danger" : "focus"}
      lift={seen[1]}
      label={seen[1] ? "100" : "50"}
      sub={seen[1] ? "C" : "T2"}
    />,
    seen[1] && !v.narrow ? (
      <Wire
        key="back"
        from={{ x: x(1) - gap + box.w / 2 + 18, y: row }}
        to={{ x: x(1) + gap - box.w / 2 - 4, y: row }}
        tone="active"
        active
        arrow
      />
    ) : null,
    seen.map((done, i) => (
      <Pill
        key={`seen-${i}`}
        x={x(i)}
        y={low}
        size={v.pick(21, 13)}
        tone={done ? "done" : "idle"}
        text={
          ko ? `보이는 값 ${done ? "100" : "아직 모름"}` : done ? "you see 100" : "not decided yet"
        }
      />
    )),
  ];
}

export function CrashRecoveryScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "로그로 되살리기" : "Bringing it back from the log"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RecoveryState, v) =>
        s.kind === "redo"
          ? drawRedoing(s, v, ko)
          : s.kind === "stamp"
            ? drawStamp(s, v, ko)
            : drawUndone(s, v, ko)
      }
    </ScenePlayer>
  );
}
