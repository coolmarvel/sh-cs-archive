"use client";

// 글로 적은 구조 JSON (NET-027): 글을 읽으며 나무를 키우고, 큰 수를 담을 자리를 찾고, 글 속의 따옴표에 표시를 붙인다.
// 주황은 구조를 나타내는 기호(중괄호, 따옴표, 역슬래시), 파랑은 글, 청록은 수, 보라는 배열, 회색은 아직 읽지 않은 곳이다.
import {
  Block,
  Cells,
  Say,
  Wire,
  Zone,
  cellSpots,
  cover,
  scene,
  type Cell,
  type StageView,
} from "@/components/stage";
import {
  MEMBERS,
  NAIVE,
  PIECES,
  SAFE,
  SEATS,
  SENT,
  VALUE,
  describe,
  endOf,
  fits,
  held,
  kindOf,
  readPiece,
  scenarios,
  type JsonState,
  type NumberState,
  type QuoteState,
  type TreeState,
} from "./frames";

const KIND_TONES = { string: "active", number: "teal", array: "violet" } as const;

function drawTree(s: TreeState, v: StageView, ko: boolean) {
  const y = v.pick(
    { text: 84, root: 204, member: 330, item: 452 },
    { text: 66, root: 166, member: 270, item: 374 },
  );
  const size = v.pick(22, 12);
  const values = new Map(MEMBERS);
  const names = ko
    ? { string: "글", number: "수", array: "배열", object: "객체" }
    : { string: "string", number: "number", array: "array", object: "object" };
  const line: Cell[] = PIECES.map((piece, i) => {
    const member = "member" in piece ? piece.member : undefined;
    const read = readPiece(s, i);
    const comma = piece.text === ",";
    const now = s.closed ? i === PIECES.length - 1 : i === s.read * 2 - (s.read ? 1 : 0);
    return {
      label: piece.text,
      w: piece.text.length * size * 0.6 + (member ? v.pick(20, 11) : v.pick(14, 7.5)),
      tone: !read || comma ? "idle" : member ? KIND_TONES[kindOf(values.get(member)!)] : "focus",
      dim: !read,
      lift: now,
    };
  });
  const box = { w: v.pick(184, 108), h: v.pick(74, 50), size: v.pick(26, 17) };
  const at = (i: number) => v.cx + (i - 1) * v.pick(236, 124);
  const low = v.pick(12, 8);
  return (
    <>
      <Cells
        key="text"
        id="text"
        x={v.cx}
        y={y.text}
        w={0}
        near={v.pick(4, 3)}
        h={v.pick(50, 34)}
        size={size}
        cells={line}
      />
      {MEMBERS.slice(0, s.read).map(([name, value], i) => [
        <Wire
          key={`to-${name}`}
          from={{ x: v.cx, y: y.root }}
          to={{ x: at(i), y: y.member }}
          tone={KIND_TONES[kindOf(value)]}
          active
        />,
        ...(Array.isArray(value)
          ? value.map((item: string, k: number) => (
              <Wire
                key={`to-${name}-${item}`}
                from={{ x: at(i), y: y.member }}
                to={{ x: at(i) + (k - 0.5) * v.pick(120, 66), y: y.item }}
                tone="active"
                active
              />
            ))
          : []),
      ])}
      <Block
        key="root"
        x={v.cx}
        y={y.root}
        {...box}
        label={names.object}
        mono={false}
        tone={s.closed ? "done" : "focus"}
        lift={!s.closed && s.read === 0}
      />
      {MEMBERS.slice(0, s.read).map(([name, value], i) => {
        const kind = kindOf(value);
        const now = !s.closed && i === s.read - 1;
        return [
          <Block
            key={`member-${name}`}
            x={at(i)}
            y={y.member}
            {...box}
            label={kind === "array" ? names.array : String(value)}
            sub={kind === "array" ? name : `${name}, ${names[kind]}`}
            mono={false}
            tone={KIND_TONES[kind]}
            lift={now}
            from={{ x: v.cx, y: y.root + low }}
          />,
          ...(Array.isArray(value)
            ? value.map((item: string, k: number) => (
                <Block
                  key={`item-${item}`}
                  x={at(i) + (k - 0.5) * v.pick(120, 66)}
                  y={y.item}
                  w={v.pick(92, 54)}
                  h={v.pick(66, 46)}
                  size={v.pick(26, 17)}
                  label={item}
                  mono={false}
                  tone="active"
                  lift={now}
                  from={{ x: at(i), y: y.member + low }}
                />
              ))
            : []),
        ];
      })}
    </>
  );
}

function drawNumber(s: NumberState, v: StageView, ko: boolean) {
  const y = v.pick({ sent: 108, seats: 286, got: 442 }, { sent: 78, seats: 232, got: 376 });
  const wide = { w: v.pick(420, 270), h: v.pick(84, 60), size: v.pick(30, 19) };
  const cell = { w: v.pick(96, 48), near: v.pick(8, 4), h: v.pick(62, 44) };
  const spots = cellSpots({ x: v.cx, ...cell, cells: SEATS.map(() => ({})) });
  const seat = (digits: string) => spots[SEATS.indexOf(digits)].x;
  const text = s.at === "text";
  const moved = s.at === "moved";
  const got = text ? `"${SENT}"` : held(SENT);
  return (
    <>
      <Block
        key={`sent-${text}`}
        x={v.cx}
        y={y.sent}
        {...wide}
        label={text ? `"${SENT}"` : SENT}
        sub={
          ko ? (text ? "글로 보냄" : "수로 보냄") : text ? "sent as a string" : "sent as a number"
        }
        tone={text ? "active" : "teal"}
      />
      {s.at === "sent" || text ? null : (
        <>
          <Cells
            key="seats"
            id="seat"
            x={v.cx}
            y={y.seats}
            {...cell}
            size={v.pick(22, 14)}
            footSize={v.pick(20, 14)}
            cells={SEATS.map((digits) => {
              const mine = digits === held(SENT);
              return {
                label: moved && mine ? "992" : "",
                tone: !fits(digits) ? "ghost" : moved && mine ? "danger" : "idle",
                lift: moved && mine,
                foot: digits.slice(-3),
              } satisfies Cell;
            })}
          />
          <Say
            key="seats-name"
            x={spots[0].x - cell.w / 2}
            y={y.seats - v.pick(52, 36)}
            text={ko ? "받는 쪽의 칸(끝 세 자리)" : "the receiver's cells (last three digits)"}
            size={v.pick(19, 13)}
            anchor="start"
          />
        </>
      )}
      {moved || text ? (
        <>
          <Wire
            key={`way-${text}`}
            from={{
              x: moved ? seat(held(SENT)) : v.cx,
              y: text ? y.sent + wide.h / 2 + 8 : y.seats + v.pick(66, 48),
            }}
            to={{ x: v.cx, y: y.got - wide.h / 2 - v.pick(8, 6) }}
            arrow
            free
            tone={text ? "done" : "danger"}
            active
          />
          <Block
            key={`got-${text}`}
            x={v.cx}
            y={y.got}
            {...wide}
            label={got}
            sub={ko ? "받는 쪽이 읽은 것" : "what the receiver reads"}
            tone={text ? "done" : "danger"}
          />
        </>
      ) : null}
    </>
  );
}

function drawQuote(s: QuoteState, v: StageView, ko: boolean) {
  const y = v.pick({ value: 134, text: 274, got: 418 }, { value: 104, text: 226, got: 350 });
  const cell = { w: v.pick(58, 28), near: v.pick(5, 3), h: v.pick(66, 44), size: v.pick(28, 16) };
  const small = v.pick(19, 13);
  const text = s.at === "naive" ? NAIVE : SAFE;
  const end = endOf(text);
  const good = end === text.length - 1;
  const spots = cellSpots({ x: v.cx, ...cell, cells: [...text].map(() => ({})) });
  const plain = cellSpots({ x: v.cx, ...cell, cells: [...VALUE].map(() => ({})) });
  const reading = s.at === "naive" || s.at === "read";
  const span = cover(spots, 0, end);
  const name = (id: string, at: { x: number; w: number }, top: number, words: string) => (
    <Say
      key={id}
      x={at.x - at.w / 2}
      y={top - v.pick(52, 36)}
      text={words}
      size={small}
      anchor="start"
    />
  );
  const got = good ? VALUE : text.slice(1, end);
  /** 글자가 처음의 글에서 몇 번째인가. 붙인 기호면 null */
  const origin = [...text].map((c, i) => {
    if (i === 0 || i === text.length - 1 || (c === "\\" && good)) return null;
    return i - 1 - (text.slice(0, i).match(/\\/g)?.length ?? 0);
  });
  return (
    <>
      {name("value-name", plain[0], y.value, ko ? "보낼 글" : "text to send")}
      <Cells
        key="value"
        id="value"
        x={v.cx}
        y={y.value}
        {...cell}
        cells={[...VALUE].map((c) => ({ label: c === " " ? "" : c, tone: "active" as const }))}
      />
      {s.at === "value" ? null : (
        <>
          {reading ? (
            <Zone
              key={`read-${s.at}`}
              x={span.x}
              y={y.text}
              w={span.w + v.pick(10, 5)}
              h={cell.h + v.pick(20, 14)}
              tone={good ? "done" : "danger"}
              on
            />
          ) : null}
          {name(
            `text-name`,
            spots[0],
            y.text - v.pick(4, 2),
            ko ? "JSON 으로 적은 것" : "written as JSON",
          )}
          <Cells
            key={`text-${good}`}
            id="char"
            x={v.cx}
            y={y.text}
            {...cell}
            cells={[...text].map((c, i): Cell => {
              const from = origin[i];
              return {
                label: c === " " ? "" : c,
                tone: s.at === "naive" && i > end ? "danger" : from === null ? "focus" : "active",
                lift: s.at === "escaped" && c === "\\",
                from: from === null ? undefined : { x: plain[from].x, y: y.value },
              };
            })}
          />
        </>
      )}
      {reading ? (
        <>
          {name(
            `got-name`,
            {
              x: v.cx - (got.length * (cell.w + cell.near) - cell.near) / 2 + cell.w / 2,
              w: cell.w,
            },
            y.got,
            ko ? "읽어 낸 글" : "text as read",
          )}
          <Cells
            key={`got-${s.at}`}
            id="got"
            x={v.cx}
            y={y.got}
            {...cell}
            cells={[...got].map((c) => ({
              label: c === " " ? "" : c,
              tone: good ? ("done" as const) : ("danger" as const),
            }))}
          />
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "글로 적은 구조, JSON", en: "Structure written as JSON" },
  { scenarios, describe },
  (s: JsonState, v, ko) =>
    s.kind === "tree"
      ? drawTree(s, v, ko)
      : s.kind === "number"
        ? drawNumber(s, v, ko)
        : drawQuote(s, v, ko),
);
