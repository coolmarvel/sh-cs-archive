"use client";

// 줄여서 보내기 (NET-019). 첫 장면: 페이지의 폭이 바이트이고, 아래의 네모 하나가 조각 하나다.
// 둘째 장면: 초록은 그대로 적은 글자, 점선은 가리키고 넘어간 글자, 주황은 지금 가리키는 곳이다.
import {
  Block,
  Board,
  Device,
  Say,
  Wire,
  Zone,
  lay,
  pillSize,
  scene,
  type Tone,
} from "@/components/stage";
import {
  FIRST,
  LINES,
  PAGE,
  TOKENS,
  describe,
  scenarios,
  segments,
  type CompressState,
} from "./frames";

const WORDS = { ask: "Accept-Encoding: gzip, br", answer: "Content-Encoding: gzip" } as const;
const MOST = segments(PAGE.plain.bytes);
/** 줄마다 첫 글자의 번호 */
const STARTS = LINES.map((_, i) => LINES.slice(0, i).join("").length);
const WIDEST = Math.max(...LINES.map((line) => line.length));

/** 글자 하나의 색: 지금 적는 곳, 지금 가리키는 곳, 이미 적은 글자, 가리키고 넘어간 글자 */
function toneAt(s: CompressState, i: number): { tone: Tone; lift?: boolean } {
  const index = TOKENS.findIndex(({ at, len }) => i >= at && i < at + len);
  if (index >= s.written) return { tone: "idle" };
  const now = TOKENS[s.written - 1];
  if (!s.sum && index >= s.before) return { tone: "active", lift: true };
  if (!s.sum && now.back !== undefined && i >= now.at - now.back && i < now.at - now.back + now.len)
    return { tone: "focus", lift: true };
  return { tone: TOKENS[index].back === undefined ? "done" : "ghost" };
}

export default scene(
  { ko: "줄여서 보내기", en: "Compressing the response" },
  { scenarios, describe },
  (s, v, ko) => {
    const name = v.pick(18, 12.5);
    if (s.view === "repeat") {
      const cell = v.pick(
        { w: 40, h: 42, gap: 7, line: 12 },
        { w: 18.5, h: 25, gap: 3.4, line: 8 },
      );
      const grid = LINES.length * cell.h + (LINES.length - 1) * cell.line;
      const size = v.pick(16, 12);
      const chips = TOKENS.map(({ back, len, text }) =>
        back === undefined
          ? { text: text.trim(), mono: true, tone: "done" as const }
          : {
              text: ko ? `${back}칸 앞 ${len}자` : `${back} back, ${len} long`,
              mono: false,
              tone: "focus" as const,
            },
      ).map((chip) => ({ ...chip, w: pillSize(chip.text, size, chip.mono).w }));
      const shelves: number[][] = v.pick(
        [[0, 1, 2, 3, 4, 5, 6]],
        [
          [0, 1],
          [2, 3, 4],
          [5, 6],
        ],
      );
      const chip = v.pick({ h: 42, gap: 10, line: 0 }, { h: 26, gap: 8, line: 9 });
      const under = shelves.length * chip.h + (shelves.length - 1) * chip.line;
      const apart = v.pick(78, 52);
      const top = v.cy - (grid + apart + under) / 2;
      const left = v.cx - (WIDEST * cell.w + (WIDEST - 1) * cell.gap) / 2;
      const below = top + grid + apart;
      return (
        <>
          {LINES.flatMap((line, row) =>
            [...line].map((letter, col) => {
              const i = STARTS[row] + col;
              return (
                <Block
                  key={`letter-${i}`}
                  x={left + cell.w / 2 + col * (cell.w + cell.gap)}
                  y={top + cell.h / 2 + row * (cell.h + cell.line)}
                  w={cell.w}
                  h={cell.h}
                  size={v.pick(20, 13)}
                  label={letter === " " ? undefined : letter}
                  {...toneAt(s, i)}
                />
              );
            }),
          )}
          <Say
            key="title"
            x={v.cx}
            y={below - v.pick(26, 17)}
            text={ko ? "적은 것" : "Written down"}
            size={name}
          />
          {shelves.flatMap((shelf, row) =>
            lay(
              v.cx,
              shelf.map((i) => chips[i].w),
              chip.gap,
            ).map(({ x }, k) => {
              const i = shelf[k];
              return (
                <Block
                  key={`chip-${i}`}
                  x={x}
                  y={below + chip.h / 2 + row * (chip.h + chip.line)}
                  w={chips[i].w}
                  h={chip.h}
                  size={size}
                  mono={chips[i].mono}
                  label={i < s.written ? chips[i].text : undefined}
                  tone={i < s.written ? chips[i].tone : "ghost"}
                  lift={!s.sum && i >= s.before && i < s.written}
                />
              );
            }),
          )}
        </>
      );
    }

    const y = v.pick(112, 58);
    const me = { x: v.pick(140, 46), y };
    const web = { x: v.pick(820, 354), y };
    const size = v.pick(18, 12);
    const bytes = s.small ? PAGE.gzip.bytes : PAGE.plain.bytes;
    const shown = s.opened ? PAGE.plain.bytes : bytes;
    const full = v.pick(300, 150);
    const page = {
      x: s.opened ? v.pick(190, 87) : s.talk === "answer" ? v.cx : v.pick(770, 313),
      y: v.pick(236, 138),
      w: (full * shown) / PAGE.plain.bytes,
      h: v.pick(44, 28),
    };
    const said = (n: number) => `${n.toLocaleString("en-US")}${ko ? "바이트" : " bytes"}`;
    const slot = v.pick({ w: 26, h: 34, gap: 7 }, { w: 21, h: 24, gap: 5.5 });
    const rounds = [
      { id: "first", count: FIRST, label: ko ? "첫 번째 왕복" : "First round trip" },
      { id: "second", count: MOST - FIRST, label: ko ? "두 번째 왕복" : "Second round trip" },
    ];
    const wide = rounds.map(
      ({ count }) => count * slot.w + (count - 1) * slot.gap + v.pick(40, 24),
    );
    const zone = v.pick({ y: 398, h: 104 }, { y: 256, h: 66 });
    const places = v.narrow ? [v.cx, v.cx] : lay(v.cx, wide, 26).map(({ x }) => x);
    return (
      <>
        <Wire key="line" from={me} to={web} />
        {s.talk ? (
          <Wire
            key={`lit-${s.talk}`}
            from={s.talk === "ask" ? me : web}
            to={s.talk === "ask" ? web : me}
            tone="active"
            active
          />
        ) : null}
        <Device
          key="me"
          kind="pc"
          {...me}
          size={v.pick(84, 42)}
          label={ko ? "브라우저" : "browser"}
          labelSize={name}
        />
        <Device
          key="web"
          kind="server"
          {...web}
          size={v.pick(84, 42)}
          label={ko ? "웹 서버" : "web server"}
          labelSize={name}
        />
        {s.talk ? (
          <Block
            key={`word-${s.talk}`}
            x={v.cx}
            y={y}
            from={s.talk === "ask" ? me : web}
            w={pillSize(WORDS[s.talk], size, true).w + v.pick(2, 4)}
            h={v.pick(42, 26)}
            size={size}
            label={WORDS[s.talk]}
            tone="active"
          />
        ) : null}
        <Block
          key="page"
          {...page}
          tone={s.opened ? "done" : s.small ? "focus" : "idle"}
          label={s.small && !s.opened ? v.pick("gzip", undefined) : ko ? "페이지" : "page"}
          mono={s.small && !s.opened}
          size={v.pick(16, 12)}
        />
        <Say
          key="bytes"
          x={page.x}
          y={page.y + page.h / 2 + v.pick(22, 14)}
          text={said(shown)}
          size={name}
        />
        {s.sum ? (
          <Board
            key="both"
            x={v.cx}
            y={v.pick(412, 330)}
            size={v.pick(20, 12.5)}
            mono={false}
            cols={[
              { label: ko ? "보낸 것" : "Sent", w: v.pick(200, 86) },
              { label: ko ? "바이트" : "Bytes", w: v.pick(180, 90) },
              { label: ko ? "조각" : "Segments", w: v.pick(160, 86) },
              { label: ko ? "다 받은 때" : "All here at", w: v.pick(200, 100) },
            ]}
            rows={(["plain", "gzip"] as const).map((kind) => ({
              key: kind,
              cells: [
                kind === "gzip" ? "gzip" : ko ? "그대로" : "as is",
                PAGE[kind].bytes.toLocaleString("en-US"),
                String(segments(PAGE[kind].bytes)),
                `${PAGE[kind].ms} ms`,
              ],
              tone: kind === "gzip" ? "done" : "idle",
            }))}
          />
        ) : (
          rounds.map(({ id, count, label }, r) => {
            const x = places[r];
            const top = v.narrow ? zone.y + r * 96 : zone.y;
            return [
              <Zone key={id} x={x} y={top} w={wide[r]} h={zone.h} label={label} size={name} />,
              ...lay(
                x,
                Array.from({ length: count }, () => slot.w),
                slot.gap,
              ).map(({ x: at }, i) => {
                const nth = r * FIRST + i;
                const there = nth < segments(bytes);
                return (
                  <Block
                    key={`segment-${nth}`}
                    x={at}
                    y={top + v.pick(18, 11)}
                    w={slot.w}
                    h={slot.h}
                    tone={there ? (s.opened ? "done" : s.small ? "focus" : "idle") : "ghost"}
                  />
                );
              }),
            ];
          })
        )}
      </>
    );
  },
);
