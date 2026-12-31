"use client";

// 128글자의 표 (NET-025): 표에서 줄과 칸으로 번호를 찾고, 두 글자의 비트를 위아래로 견주고, 터미널의 커서를 따라간다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { bits, hex, hexOf } from "@/lib/bytes";
import {
  COLUMNS,
  cellOf,
  changed,
  describe,
  lettersIn,
  nameOf,
  reached,
  rowOf,
  scenarios,
  type Coded,
  type FindState,
  type PairState,
  type ScreenState,
} from "./frames";

function drawFind(s: FindState, v: StageView, ko: boolean) {
  const pitch = v.pick(48, 21.5);
  const line = v.pick(37, 25);
  const size = v.pick(19, 12.5);
  const head = v.pick(62, 32);
  // 왼쪽에 줄 번호가 들어갈 만큼 오른쪽으로 민다
  const mid = v.cx + v.pick(20, 9);
  const xOf = (cell: number) => spread(mid, 16, pitch, cell);
  const yOf = (row: number) => head + line * (row + 1);
  const row = rowOf(s.code);
  const cell = cellOf(s.code);
  const seen = { row: reached(s, "row"), cell: reached(s, "cell") };
  const letter = String.fromCharCode(s.code);

  // 아래: 줄과 칸이 번호가 되고, 비트가 되고, 바이트가 된다
  const low = v.pick({ y: 452, bits: 452 }, { y: 304, bits: 394 });
  const digit = { w: v.pick(58, 40), h: v.pick(56, 38), size: v.pick(30, 20) };
  const digits = lay(v.pick(296, v.cx), [digit.w, digit.w], v.pick(6, 5));
  const bit = { w: v.pick(42, 32), h: v.pick(56, 38), size: v.pick(26, 17) };
  const bitsAt = lay(
    v.pick(666, v.cx),
    Array.from({ length: 8 }, () => bit.w),
    [v.pick(16, 11), ...[0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? v.pick(16, 11) : v.pick(5, 4)))],
  );
  const start = { x: xOf(cell), y: yOf(row) };
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <Say
          key={`col-${i}`}
          x={xOf(i)}
          y={head}
          text={hexOf(i, 1)}
          size={size}
          mono
          tone={seen.cell && i === cell ? "teal" : undefined}
        />
      ))}
      {Array.from({ length: 8 }, (_, r) => (
        <Say
          key={`row-${r}`}
          x={xOf(0) - v.pick(48, 21)}
          y={yOf(r)}
          text={String(r)}
          size={size}
          mono
          tone={seen.row && r === row ? "active" : undefined}
        />
      ))}
      {Array.from({ length: 8 }, (_, r) => (
        <Zone
          key={`bar-${r}`}
          x={mid}
          y={yOf(r)}
          w={pitch * 16 + v.pick(4, 6)}
          h={line - v.pick(5, 4)}
          tone="active"
          on={seen.row && r === row}
        />
      ))}
      {[0, 1].map((r) => (
        <Say
          key={`control-${r}`}
          x={mid}
          y={yOf(r)}
          text={ko ? "제어 문자" : "control characters"}
          size={v.pick(17, 12.5)}
          dim={seen.row}
        />
      ))}
      {Array.from({ length: 8 }, (_, r) =>
        lettersIn(r).map((text, i) =>
          seen.cell && r === row && i === cell ? null : (
            <Say
              key={`letter-${r}-${i}`}
              x={xOf(i)}
              y={yOf(r)}
              text={text}
              size={size}
              mono
              dim={seen.row && r !== row}
            />
          ),
        ),
      )}
      {seen.cell ? (
        <Block
          key="found"
          {...start}
          w={v.pick(36, 19)}
          h={line - v.pick(5, 4)}
          size={size}
          label={letter}
          tone="focus"
          lift
        />
      ) : null}
      {reached(s, "bits") && !v.narrow ? (
        <Wire
          key="open"
          from={{ x: digits[1].x, y: low.y }}
          to={{ x: bitsAt[s.at === "byte" ? 0 : 1].x, y: low.bits }}
          arrow
          straight
          tone="idle"
        />
      ) : null}
      {reached(s, "bits") && v.narrow
        ? [2, 5.5].map((at, i) => (
            <Wire
              key={`open-${i}`}
              from={{ x: digits[i].x, y: low.y }}
              to={{ x: (bitsAt[Math.floor(at)].x + bitsAt[Math.ceil(at)].x) / 2, y: low.bits }}
              tone="idle"
            />
          ))
        : null}
      <Block
        key="letter"
        x={digits[0].x - v.pick(116, 78)}
        y={low.y}
        w={digit.w}
        h={digit.h}
        size={digit.size}
        label={letter}
        tone="focus"
      />
      {([row, cell] as const).map((n, i) => (
        <Block
          key={`digit-${i}`}
          {...digits[i]}
          y={low.y}
          h={digit.h}
          size={digit.size}
          label={(i ? seen.cell : seen.row) ? hexOf(n, 1) : ""}
          tone={(i ? seen.cell : seen.row) ? (i ? "teal" : "active") : "ghost"}
          lift={s.at === "join"}
        />
      ))}
      {reached(s, "bits")
        ? [...bits(s.code)].map((b, i) =>
            i === 0 && s.at !== "byte" ? null : (
              <Block
                key={`bit-${i}`}
                {...bitsAt[i]}
                y={low.bits}
                h={bit.h}
                size={bit.size}
                label={b}
                tone={i === 0 ? "focus" : i < 4 ? "active" : "teal"}
                lift={i === 0}
                from={i ? { x: digits[i < 4 ? 0 : 1].x, y: low.y } : undefined}
              />
            ),
          )
        : null}
    </>
  );
}

function drawPair(s: PairState, v: StageView) {
  const y = v.pick({ top: 158, bottom: 306, note: 432 }, { top: 124, bottom: 246, note: 352 });
  const name = { w: v.pick(150, 104), h: v.pick(78, 50) };
  const code = { w: v.pick(78, 48), h: v.pick(62, 40) };
  const bit = { w: v.pick(50, 30), h: v.pick(62, 40), gap: v.pick(6, 4) };
  // 넓은 쪽은 이름, 번호, 비트가 한 줄. 좁은 쪽은 이름과 번호가 비트 위에 선다
  const wide = lay(v.cx, [name.w, code.w, 8 * bit.w + 7 * bit.gap], v.pick(30, 0));
  const spots = lay(
    v.pick(wide[2].x, v.cx),
    Array.from({ length: 8 }, () => bit.w),
    bit.gap,
  );
  const lift = v.pick(0, 52);
  const line = (c: Coded, at: "top" | "bottom") => {
    const other = at === "top" ? s.bottom : s.top;
    const differs = other ? changed(c.code, other.code) : [];
    return (
      <>
        <Block
          key={`${at}-name`}
          x={v.pick(wide[0].x, v.cx - 36)}
          y={y[at] - lift}
          {...name}
          h={v.pick(name.h, 44)}
          size={v.pick(28, 18)}
          mono={c.name.length < 3}
          label={c.name}
          tone={at === "top" ? "idle" : "done"}
        />
        <Block
          key={`${at}-code`}
          x={v.pick(wide[1].x, v.cx + 60)}
          y={y[at] - lift}
          {...code}
          h={v.pick(code.h, 44)}
          size={v.pick(28, 18)}
          label={hex(c.code)}
          tone={at === "top" ? "idle" : "done"}
        />
        {[...bits(c.code)].map((b, i) => {
          const tone: Tone = s.same.includes(i)
            ? "teal"
            : differs.includes(i)
              ? "focus"
              : b === "1"
                ? "active"
                : "dark";
          return (
            <Block
              key={`${at}-bit-${i}`}
              {...spots[i]}
              y={y[at]}
              h={bit.h}
              size={v.pick(28, 17)}
              label={b}
              tone={tone}
              lift={at === "bottom" && differs.includes(i)}
            />
          );
        })}
      </>
    );
  };
  return (
    <>
      {line(s.top, "top")}
      {s.bottom ? line(s.bottom, "bottom") : null}
      <Pill
        key="note"
        x={v.cx}
        y={y.note}
        text={s.note}
        size={v.pick(24, 16)}
        mono
        tone={s.bottom ? "done" : "idle"}
      />
    </>
  );
}

function drawScreen(s: ScreenState, v: StageView, ko: boolean) {
  const y = v.pick(
    { name: 92, bytes: 144, title: 246, cells: 304, did: 440 },
    { name: 72, bytes: 114, title: 200, cells: 244, did: 372 },
  );
  const byte = { w: v.pick(76, 50), h: v.pick(56, 38) };
  const cell = { w: v.pick(58, 27), h: v.pick(66, 42) };
  const pitch = v.pick(64, 30.5);
  const now = s.read - 1;
  return (
    <>
      <Say
        key="bytes-name"
        x={v.cx}
        y={y.name}
        text={ko ? "보낸 바이트" : "bytes sent"}
        size={v.pick(20, 14)}
      />
      {s.bytes.map((b, i) => (
        <Block
          key={`byte-${i}`}
          x={spread(v.cx, s.bytes.length, v.pick(90, 57), i)}
          y={y.bytes}
          {...byte}
          size={v.pick(26, 17)}
          label={hex(b)}
          tone={i === now ? "focus" : "idle"}
          lift={i === now}
          dim={i < now}
        />
      ))}
      <Say
        key="screen-name"
        x={v.cx}
        y={y.title}
        text={ko ? "터미널 화면" : "terminal screen"}
        size={v.pick(20, 14)}
      />
      {s.cells.map((c, i) => (
        <Block
          key={`cell-${i}`}
          x={spread(v.cx, COLUMNS, pitch, i)}
          y={y.cells}
          {...cell}
          size={v.pick(28, 18)}
          label={c || undefined}
          tone={s.drew && i === s.cursor - 1 ? "done" : "dark"}
          lift={s.drew && i === s.cursor - 1}
        />
      ))}
      <Pointer
        key="cursor"
        x={spread(v.cx, COLUMNS, pitch, s.cursor)}
        y={y.cells + cell.h / 2 + v.pick(8, 6)}
        label={v.narrow ? String(s.cursor) : ko ? `커서 ${s.cursor}` : `cursor ${s.cursor}`}
        mono={v.narrow}
        size={v.pick(20, 15)}
        tone="active"
      />
      {s.read ? (
        <Pill
          key="did"
          x={v.cx}
          y={y.did}
          text={`${hex(s.bytes[now])} = ${s.drew ? s.cells[s.cursor - 1] : nameOf(s.bytes[now], ko)}`}
          size={v.pick(24, 16)}
          tone={s.drew ? "done" : "active"}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "128글자의 표", en: "The table of 128 characters" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "find"
      ? drawFind(s, v, ko)
      : s.kind === "pair"
        ? drawPair(s, v)
        : drawScreen(s, v, ko),
);
