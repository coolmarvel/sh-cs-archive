"use client";

// 깨진 글자 읽기 (NET-026): 다른 표로 읽은 글을 같은 표로 되돌리고, 읽지 못한 표시를 저장한 글을 따라가고, 무늬 다섯을 견준다.
// 초록은 제대로 읽은 글, 빨강은 깨진 글, 회색은 바이트다.
import { Fragment } from "react";
import { Block, Board, Say, Wire, scene, type StageView } from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  AGAIN,
  KOREAN,
  KOREAN_BYTES,
  LATIN_LETTERS,
  PATTERNS,
  SAVED,
  UNREAD,
  WORD,
  WORD_BYTES,
  describe,
  scenarios,
  type BackState,
  type LostState,
  type PatternState,
} from "./frames";

function drawBack(s: BackState, v: StageView, ko: boolean) {
  const pitch = v.pick(110, 58);
  const left = v.pick(301, 55);
  const h = v.pick(76, 54);
  const w = v.pick(102, 53);
  const y = v.pick([106, 236, 412], [104, 210, 346]);
  const xOf = (i: number) => left + i * pitch;
  const right = s.at === "right";
  const names = [
    ko ? "쓴 글" : "written",
    ko ? "바이트" : "bytes",
    right
      ? ko
        ? "UTF-8 로 읽음"
        : "read as UTF-8"
      : ko
        ? "windows-1252 로 읽음"
        : "read as windows-1252",
  ];
  const read = s.at !== "bytes";
  const wires = { top: y[1] + h / 2 + v.pick(8, 5), low: y[2] - h / 2 - v.pick(8, 5) };
  const words = (key: string, line: number, tone: "dark" | "done") =>
    [...WORD].map((c, i) => (
      <Block
        key={`${key}-${i}`}
        x={xOf(i * 3 + 1)}
        y={line}
        w={2 * pitch + w}
        h={h}
        size={v.pick(38, 26)}
        mono={false}
        label={c}
        tone={tone}
      />
    ));
  return (
    <>
      {names.slice(0, read ? 3 : 2).map((name, i) => (
        <Say
          key={`name-${i}-${name}`}
          x={v.pick(48, xOf(0) - w / 2)}
          y={v.pick(y[i], y[i] + (i === 2 ? 43 : -41))}
          text={name}
          size={v.pick(18, 14)}
          anchor="start"
        />
      ))}
      {words("wrote", y[0], "dark")}
      {WORD_BYTES.map((b, i) => (
        <Block
          key={`byte-${i}`}
          x={xOf(i)}
          y={y[1]}
          w={w}
          h={h}
          size={v.pick(30, 20)}
          label={hex(b)}
          tone="idle"
          lift={s.at === "undo"}
        />
      ))}
      {read
        ? WORD_BYTES.map((_, i) =>
            right && i % 3 !== 1 ? null : (
              <Wire
                key={`wire-${s.at}-${i}`}
                from={{ x: xOf(i), y: s.at === "undo" ? wires.low : wires.top }}
                to={{ x: xOf(i), y: s.at === "undo" ? wires.top : wires.low }}
                arrow
                free
                tone={right ? "done" : s.at === "undo" ? "active" : "danger"}
                active
              />
            ),
          )
        : null}
      {right ? words("got", y[2], "done") : null}
      {read && !right
        ? LATIN_LETTERS.map((c, i) => (
            <Block
              key={`latin-${i}`}
              x={xOf(i)}
              y={y[2]}
              w={w}
              h={h}
              size={v.pick(36, 25)}
              mono={false}
              label={c}
              tone="danger"
            />
          ))
        : null}
    </>
  );
}

function drawLost(s: LostState, v: StageView, ko: boolean) {
  const cell = v.pick(38.6, 20.8);
  const air = v.pick(5, 2.6);
  const left = v.pick(216, 13);
  const h = v.pick(54, 34);
  const y = v.pick([74, 136, 236, 336, 436], [98, 136, 204, 272, 340]);
  const small = v.pick(18, 13.5);
  /** 열여덟 칸 가운데 span 칸을 쓰는 i 번째 상자 */
  const box = (span: number, i: number) => ({
    x: left + (i + 0.5) * span * cell,
    w: span * cell - air,
    h,
  });
  const names = ko
    ? ["EUC-KR 로 적음", "UTF-8 로 읽음", "UTF-8 로 저장", "EUC-KR 로 읽음"]
    : ["written in EUC-KR", "read as UTF-8", "saved in UTF-8", "read as EUC-KR"];
  const nameY = v.pick(
    [(y[0] + y[1]) / 2, y[2], y[3], y[4]],
    [y[0], y[2], y[3], y[4]].map((n) => n - 29),
  );
  const rows = [
    {
      key: "wrote",
      at: 1,
      y: y[0],
      items: [...KOREAN],
      tone: "dark" as const,
      size: v.pick(28, 19),
    },
    {
      key: "bytes",
      at: 1,
      y: y[1],
      items: KOREAN_BYTES.map(hex),
      tone: "idle" as const,
      size: v.pick(24, 16),
    },
    { key: "unread", at: 2, y: y[2], items: UNREAD, tone: "danger" as const, size: v.pick(34, 22) },
    {
      key: "saved",
      at: 3,
      y: y[3],
      items: SAVED.map(hex),
      tone: "idle" as const,
      size: v.pick(20, 12),
    },
    { key: "again", at: 4, y: y[4], items: AGAIN, tone: "danger" as const, size: v.pick(28, 19) },
  ];
  return (
    <>
      {names.slice(0, s.rows).map((name, i) => (
        <Say
          key={`name-${i}`}
          x={v.pick(48, left)}
          y={nameY[i]}
          text={name}
          size={small}
          anchor="start"
        />
      ))}
      {rows
        .filter((row) => row.at <= s.rows)
        .map((row) => (
          <Fragment key={row.key}>
            {row.items.map((item, i) => (
              <Block
                key={`${row.key}-${i}`}
                {...box(18 / row.items.length, i)}
                y={row.y}
                size={row.size}
                mono={row.key === "bytes" || row.key === "saved" || row.key === "unread"}
                label={s.gone && row.key === "bytes" ? "" : item}
                tone={s.gone && row.key === "bytes" ? "ghost" : row.tone}
                lift={s.gone && row.key === "saved" && !v.narrow}
              />
            ))}
          </Fragment>
        ))}
    </>
  );
}

function drawPatterns(s: PatternState, v: StageView, ko: boolean) {
  const undo = {
    yes: ko ? "됨" : "yes",
    file: ko ? "파일이 있으면" : "with the file",
    no: ko ? "안 됨" : "no",
  };
  const wrote = (w: string) => (w === "saved" ? (ko ? "위의 것을 저장" : "the one above") : w);
  const widths = v.pick([220, 210, 210, 210], [70, 96, 111, 97]);
  const cols = ko
    ? ["보이는 글", "적은 표", "읽은 표", "되돌리기"]
    : ["on screen", "written in", "read as", "undo"];
  return (
    <Board
      key="patterns"
      x={v.cx}
      y={v.cy}
      cols={cols.map((label, i) => ({ label, w: widths[i] }))}
      rows={PATTERNS.slice(0, s.rows).map((p, i) => ({
        key: String(i),
        cells: [p.seen, wrote(p.wrote), p.read, undo[p.undo]],
        tone: p.undo === "no" ? "danger" : "dark",
        lift: i === s.rows - 1,
      }))}
      slots={PATTERNS.length}
      size={v.pick(25, 15.5)}
      mono={false}
    />
  );
}

export default scene(
  { ko: "깨진 글자 읽기", en: "Reading garbled text" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "back"
      ? drawBack(s, v, ko)
      : s.kind === "lost"
        ? drawLost(s, v, ko)
        : drawPatterns(s, v, ko),
);
