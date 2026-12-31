"use client";

// URL 의 글자 (NET-018): 글자 하나가 바이트를 거쳐 % 표기가 되는 길, 값 안의 & 를 자르고 되돌리는 차례, 이름이 xn-- 가 되는 셈.
import { Fragment } from "react";
import {
  Block,
  Board,
  Device,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { textUnits } from "@/components/stage/view";
import { codePoint } from "@/lib/bytes";
import {
  BASIC,
  HOST,
  INSERT,
  LABEL,
  REST,
  WORD,
  bytesOf,
  describe,
  past,
  percentOf,
  reached,
  scenarios,
  type HostState,
  type LetterState,
  type QueryState,
} from "./frames";
import { FIRST, PREFIX, dnsName } from "./punycode";

/** 고정폭 글자를 담는 상자의 폭 */
const fit = (v: StageView, text: string, size: number) =>
  Math.max(textUnits(text, true) * size + v.pick(26, 14), size * 1.9);

function drawLetter(s: LetterState, v: StageView, ko: boolean) {
  const side = v.pick(272, 113);
  const at = { browser: v.cx - side, server: v.cx + side };
  const rows = v.pick(
    { letter: 146, bytes: 244, percent: 342 },
    { letter: 106, bytes: 184, percent: 262 },
  );
  const zone = { w: v.pick(320, 158), h: v.pick(336, 262), y: v.pick(230, 170) };
  const floor = v.pick(462, 376);
  const cell = { w: v.pick(82, 44), h: v.pick(56, 34), size: v.pick(24, 14) };
  const bytes = bytesOf(s.letter);
  const cells = (x: number) =>
    lay(
      x,
      bytes.map(() => cell.w),
      v.pick(10, 4),
    );
  const wide = cell.w * bytes.length + v.pick(10, 4) * (bytes.length - 1);
  const request = `/${percentOf(s.letter).join("")}`;
  const now = (step: LetterState["at"]): Tone => (s.at === step ? "active" : "idle");

  /** 한쪽의 세 줄. 브라우저는 위에서 아래로, 서버는 아래에서 위로 채운다 */
  const column = (who: "browser" | "server") => {
    const mine = who === "browser";
    const x = at[who];
    const shown = {
      letter: mine || reached(s, "back"),
      bytes: reached(s, mine ? "bytes" : "bytes-back"),
      percent: reached(s, mine ? "percent" : "sent"),
    };
    const letterTone: Tone = mine ? (s.at === "letter" ? "danger" : now("code")) : "done";
    return (
      <Fragment key={who}>
        {cells(x).map((c, i) => (
          <Fragment key={`${who}-${i}`}>
            {shown.letter && shown.bytes ? (
              <Wire
                key={`${who}-up-${i}`}
                from={{ x: c.x, y: mine ? rows.letter : rows.bytes }}
                to={{ x: c.x, y: mine ? rows.bytes : rows.letter }}
                arrow
                straight
                tone="idle"
              />
            ) : null}
            {shown.bytes && shown.percent ? (
              <Wire
                key={`${who}-down-${i}`}
                from={{ x: c.x, y: mine ? rows.bytes : rows.percent }}
                to={{ x: c.x, y: mine ? rows.percent : rows.bytes }}
                arrow
                straight
                tone="idle"
              />
            ) : null}
          </Fragment>
        ))}
        {shown.letter ? (
          <Block
            key={`${who}-letter`}
            x={x}
            y={rows.letter}
            w={wide}
            h={cell.h + v.pick(8, 12)}
            size={v.pick(28, 16)}
            mono={false}
            label={s.letter}
            sub={mine && reached(s, "code") ? codePoint(s.letter) : undefined}
            tone={letterTone}
            lift={(mine && (s.at === "letter" || s.at === "code")) || !mine}
            from={mine ? undefined : { x, y: rows.bytes }}
          />
        ) : null}
        {cells(x).map((c, i) =>
          shown.bytes ? (
            <Block
              key={`${who}-byte-${i}`}
              {...c}
              y={rows.bytes}
              h={cell.h}
              size={cell.size}
              label={bytes[i]}
              tone={now(mine ? "bytes" : "bytes-back")}
              lift={s.at === (mine ? "bytes" : "bytes-back")}
              from={{ x: c.x, y: mine ? rows.letter : rows.percent }}
            />
          ) : null,
        )}
        {cells(x).map((c, i) =>
          shown.percent ? (
            <Block
              key={`${who}-percent-${i}`}
              {...c}
              y={rows.percent}
              h={cell.h}
              size={cell.size}
              label={`%${bytes[i]}`}
              tone={mine && s.at === "percent" ? "active" : "violet"}
              lift={mine && s.at === "percent"}
              from={mine ? { x: c.x, y: rows.bytes } : { x: c.x, y: floor }}
              after={mine ? 0 : 1}
            />
          ) : null,
        )}
      </Fragment>
    );
  };

  const names = [
    { key: "letter", text: ko ? "글자" : "letter", on: true },
    { key: "bytes", text: ko ? "바이트" : "bytes", on: reached(s, "bytes") },
    { key: "percent", text: ko ? "% 표기" : "with %", on: reached(s, "percent") },
  ] as const;
  const under = { y: zone.y + zone.h / 2 };
  return (
    <>
      {(["browser", "server"] as const).map((who) => (
        <Zone
          key={`zone-${who}`}
          x={at[who]}
          {...zone}
          label={who === "browser" ? (ko ? "브라우저" : "browser") : ko ? "웹 서버" : "web server"}
          size={v.pick(20, 13)}
          on={who === "server" ? reached(s, "sent") : !reached(s, "bytes-back")}
        />
      ))}
      <Wire
        key="way"
        from={{ x: at.browser, ...under }}
        to={{ x: at.server, ...under }}
        bend={[
          { x: at.browser, y: floor },
          { x: at.server, y: floor },
        ]}
        tone="violet"
        active={s.at === "sent"}
        arrow
        free
      />
      {names.map(({ key, text, on }) =>
        on ? (
          <Say key={`name-${key}`} x={v.cx} y={rows[key]} text={text} size={v.pick(20, 12.5)} />
        ) : null,
      )}
      {column("browser")}
      {column("server")}
      {reached(s, "sent") ? (
        <Block
          key="request"
          x={v.cx}
          y={floor}
          w={fit(v, request, v.pick(22, 14))}
          h={v.pick(48, 30)}
          size={v.pick(22, 14)}
          label={request}
          tone="violet"
          via={[
            { x: at.browser, ...under },
            { x: at.browser, y: floor },
            { x: v.cx, y: floor },
          ]}
        />
      ) : null}
    </>
  );
}

function drawQuery(s: QueryState, v: StageView, ko: boolean) {
  const size = v.pick(28, 17);
  const y = v.pick({ box: 104, tokens: 226, board: 400 }, { box: 98, tokens: 194, board: 330 });
  const mid = s.tokens.length - 2;
  const gaps = s.tokens.map((_, i) =>
    s.split && (i === mid || i === mid - 1) ? v.pick(34, 20) : v.pick(8, 5),
  );
  const spots = lay(
    v.cx,
    s.tokens.map((t) => fit(v, t, size)),
    gaps,
  );
  const mood: Tone = { plain: "idle", bad: "danger", good: "done" }[s.mood] as Tone;
  const box = { x: spots[mid].x, y: y.box, h: v.pick(60, 38) };
  return (
    <>
      <Wire key="fill" from={box} to={{ x: box.x, y: y.tokens }} arrow straight tone="idle" />
      <Say
        key="box-name"
        x={box.x}
        y={box.y - v.pick(50, 33)}
        text={ko ? "검색 칸에 적은 말" : "typed into the search box"}
        size={v.pick(19, 13)}
      />
      <Block key="box" {...box} w={fit(v, WORD, size)} size={size} label={WORD} />
      {s.tokens.map((token, i) => (
        <Block
          key={`token-${i}`}
          {...spots[i]}
          y={y.tokens}
          h={v.pick(60, 38)}
          size={size}
          label={token}
          tone={
            i === mid
              ? s.split
                ? "danger"
                : s.lit === i
                  ? token === "%26"
                    ? "active"
                    : "danger"
                  : "violet"
              : "violet"
          }
          lift={s.lit === i || (s.split && i === mid)}
        />
      ))}
      <Board
        key="read"
        x={v.cx}
        y={y.board}
        size={v.pick(21, 14)}
        title={ko ? "서버가 읽은 것" : "What the server reads"}
        slots={2}
        cols={[
          { label: ko ? "이름" : "name", w: v.pick(170, 110) },
          { label: ko ? "값" : "value", w: v.pick(250, 170) },
        ]}
        rows={(s.read ?? []).map(({ name, value }, i) => ({
          key: `read-${i}`,
          cells: [name, value || (ko ? "(빈 값)" : "(empty)")],
          tone: mood,
          lift: s.mood === "good",
        }))}
      />
    </>
  );
}

function drawHost(s: HostState, v: StageView, ko: boolean) {
  const size = v.pick(28, 17);
  const h = v.pick(58, 36);
  const w = v.pick(52, 30);
  const { code, slots, slot, steps, signs } = INSERT;
  const maths = s.at === "number" || s.at === "signs";
  const tall = maths || past(s, "dns");
  const rows = tall
    ? v.pick([104, 236, 396], [76, 186, 326])
    : past(s, "basic")
      ? v.pick([186, 334], [160, 280])
      : [v.cy, v.cy, v.cy];
  const [top, below, foot] = rows;
  const rest = fit(v, REST, size);

  // 윗줄: 친 이름. ü 가 빠져나갈 자리다
  const typed = lay(v.cx, [...Array.from(LABEL, () => w), rest], v.pick(8, 4));
  const from = { x: typed[LABEL.indexOf(INSERT.letter)].x, y: top };

  // 아랫줄: 쓸 수 있는 글자, 끼울 자리, 그리고 완성된 이름
  const open = s.at === "place" || s.at === "number";
  const joined = past(s, "prefix");
  const letters = Array.from(BASIC);
  const narrowSlot = v.pick(34, 21);
  const basic = open
    ? lay(v.cx, [narrowSlot, ...letters.flatMap(() => [w, narrowSlot])], v.pick(9, 4))
    : [];
  // 좁은 화면에서는 완성된 이름이 한 줄에 들어가게 조금 줄인다
  const packed = v.pick(size, 14);
  const sign = v.pick(44, 21);
  const whole = lay(
    v.cx,
    [
      fit(v, PREFIX, packed),
      ...letters.map(() => v.pick(w, 24)),
      sign,
      ...signs.map(() => sign),
      fit(v, REST, packed),
    ],
    v.pick(6, 2.5),
  );
  const plain = lay(
    v.cx,
    letters.map(() => w),
    v.pick(8, 4),
  );
  const letterAt = (i: number) => (open ? basic[2 * i + 1] : joined ? whole[i + 1] : plain[i]);

  // 셈: 번호와 자리를 수 하나로, 그 수를 글자로
  const note = v.pick(20, 13);
  const sum = [
    {
      text: `${code} - ${FIRST}`,
      sub: ko ? "글자의 번호" : "character",
      w: v.pick(170, 96),
    },
    { text: `${slots}`, sub: ko ? "자리 수" : "places", w: v.pick(104, 58) },
    { text: `${slot}`, sub: ko ? "들어갈 자리" : "its place", w: v.pick(124, 78) },
    { text: `${steps}`, sub: undefined, w: v.pick(110, 62) },
  ];
  const sumAt = lay(
    v.cx,
    sum.map((part) => part.w),
    v.pick(40, 20),
  );
  const parts = [
    { text: `${steps}`, w: v.pick(110, 62) },
    ...signs.map((one) => ({
      text: one.sign,
      w: v.pick(one.weight === 35 ? 124 : 92, one.weight === 35 ? 74 : 52),
    })),
  ];
  const partsAt = lay(
    v.cx,
    parts.map((part) => part.w),
    v.pick(40, 20),
  );
  const between = (spots: { x: number; w: number }[], marks: readonly string[]) =>
    marks.map((mark, i) => (
      <Say
        key={`mark-${s.at}-${i}`}
        x={(spots[i].x + spots[i].w / 2 + spots[i + 1].x - spots[i + 1].w / 2) / 2}
        y={foot}
        text={mark}
        size={v.pick(26, 16)}
        mono
      />
    ));
  const tallBlock = v.pick(78, 50);

  const pc: Point = { x: v.pick(170, 48), y: foot };
  const dns: Point = { x: v.pick(790, 352), y: foot };
  const asked = dnsName(HOST);
  return (
    <>
      {past(s, "dns") ? <Wire key="ask" from={pc} to={dns} active tone="teal" /> : null}
      {typed.map((c, i) => {
        const letter = LABEL[i];
        const out = letter === INSERT.letter;
        return (
          <Block
            key={`typed-${i}`}
            {...c}
            y={top}
            h={h}
            size={size}
            label={letter ?? REST}
            tone={out && !joined ? "focus" : "idle"}
            lift={out && (s.at === "name" || s.at === "basic")}
          />
        );
      })}
      {past(s, "basic")
        ? letters.map((letter, i) => (
            <Block
              key={`basic-${i}`}
              {...letterAt(i)}
              y={below}
              h={h}
              size={joined ? packed : size}
              label={letter}
              tone={s.at === "basic" ? "active" : joined ? "teal" : "idle"}
              from={{ x: typed[LABEL.indexOf(letter)].x, y: top }}
            />
          ))
        : null}
      {open
        ? Array.from({ length: slots }, (_, i) => (
            <Fragment key={`slot-${i}`}>
              <Block
                key={`slot-${i}`}
                {...basic[2 * i]}
                y={below}
                h={h}
                size={v.pick(24, 14)}
                label={i === slot ? INSERT.letter : undefined}
                tone={i === slot ? "focus" : "ghost"}
                lift={i === slot && s.at === "place"}
                from={i === slot ? from : undefined}
              />
              <Say
                key={`slot-no-${i}`}
                x={basic[2 * i].x}
                y={below + v.pick(48, 31)}
                text={`${i}`}
                size={v.pick(18, 12.5)}
                mono
              />
            </Fragment>
          ))
        : null}
      {s.at === "number" ? (
        <>
          {sum.map((part, i) => (
            <Block
              key={`sum-${i}`}
              {...sumAt[i]}
              y={foot}
              h={tallBlock}
              size={v.pick(24, 14)}
              label={part.text}
              sub={part.sub}
              tone={i === 3 ? "active" : "idle"}
              lift={i === 3}
            />
          ))}
          {between(sumAt, ["x", "+", "="])}
        </>
      ) : null}
      {s.at === "signs" ? (
        <>
          {parts.map((part, i) => (
            <Block
              key={i ? `sign-${i - 1}` : "sum-3"}
              {...partsAt[i]}
              y={foot}
              h={tallBlock}
              size={v.pick(24, 14)}
              label={part.text}
              sub={
                i
                  ? signs[i - 1].weight === 35
                    ? `${signs[i - 1].value} x ${signs[i - 1].weight}`
                    : `${signs[i - 1].value}`
                  : undefined
              }
              tone={i ? "teal" : "active"}
              lift={i > 0}
            />
          ))}
          {between(partsAt, ["=", "+", "+"])}
        </>
      ) : null}
      {joined ? (
        <>
          {[PREFIX, "-", ...signs.map((one) => one.sign), REST].map((text, i) => {
            const spot = whole[i === 0 ? 0 : letters.length + i];
            const last = i === signs.length + 2;
            return (
              <Block
                key={i > 1 && !last ? `sign-${i - 2}` : `joined-${i}`}
                {...spot}
                y={below}
                h={h}
                size={packed}
                label={text}
                tone={last ? "idle" : "teal"}
                lift={s.at === "prefix" && i === 0}
              />
            );
          })}
        </>
      ) : null}
      {past(s, "dns") ? (
        <>
          <Device
            key="pc"
            kind="pc"
            {...pc}
            size={v.pick(84, 46)}
            label={ko ? "브라우저" : "browser"}
            labelSize={note}
            tone="active"
          />
          <Device
            key="dns"
            kind="server"
            {...dns}
            size={v.pick(76, 42)}
            label="DNS"
            labelSize={note}
            tone="active"
          />
          <Block
            key="asked"
            x={v.cx}
            y={foot}
            w={fit(v, asked, v.pick(22, 13))}
            h={v.pick(50, 32)}
            size={v.pick(22, 13)}
            label={asked}
            tone="teal"
            via={[pc, { x: v.cx, y: foot }]}
          />
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "URL 의 글자", en: "Characters in a URL" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "letter"
      ? drawLetter(s, v, ko)
      : s.kind === "query"
        ? drawQuery(s, v, ko)
        : drawHost(s, v, ko),
);
