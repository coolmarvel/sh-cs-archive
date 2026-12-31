"use client";

// 가운데서 건네받기 (NET-024): 파랑은 A 가 보낸 것, 보라는 B 의 것, 청록은 서버가 보낸 것, 주황은 방금 적힌 것과 덧붙은 바이트, 빨강은 거절되거나 버려진 것이다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  B,
  CHANNEL,
  EXTRA,
  PER_SECOND,
  PLACE,
  VOICE,
  describe,
  scenarios,
  type Mail,
  type RelayState,
  type Said,
} from "./frames";

type Stop = "a" | "ra" | "t" | "rb" | "b";
const LINE: readonly Stop[] = ["a", "ra", "t", "rb", "b"];

export default scene(
  { ko: "가운데서 건네받기", en: "A relay in the middle" },
  { scenarios, describe },
  (s, v, ko) => {
    if (s.sizes) return <Sizes sizes={s.sizes} v={v} ko={ko} />;
    const y = v.pick(116, 92);
    const at = (id: Stop): Point => ({
      x: v.pick(110, 42) + v.pick(185, 79) * LINE.indexOf(id),
      y,
    });
    const size = v.pick(80, 40);
    const m = s.mail;
    const color = (mail: Mail): Tone =>
      mail.fate !== "ok"
        ? "danger"
        : mail.way[0] === "t"
          ? "teal"
          : mail.way[0] === "a"
            ? "active"
            : "violet";
    const lit = (l: Stop, r: Stop) => {
      if (!m) return false;
      const [from, to] = m.way.map((w) => LINE.indexOf(w));
      const [low, high] = [Math.min(from, to), Math.max(from, to)];
      return LINE.indexOf(l) >= low && LINE.indexOf(r) <= high;
    };
    const back = m ? LINE.indexOf(m.way[0]) > LINE.indexOf(m.way[1]) : false;
    const names: Record<Stop, string> = {
      a: "A",
      ra: ko ? "공유기" : "router",
      t: ko ? "중계 서버" : "relay",
      rb: ko ? "공유기" : "router",
      b: "B",
    };
    const tone = (id: Stop): Tone => {
      if (!m) return "idle";
      if (m.way[1] === id) return m.fate !== "ok" ? "danger" : "done";
      if (m.way[0] === id) return color({ ...m, fate: "ok" });
      return "idle";
    };
    const goal = m ? at(m.way[1]) : at("t");
    const cardW = v.pick(330, 252);
    const x = Math.min(
      v.w - v.pick(40, 12) - cardW / 2,
      Math.max(v.pick(40, 12) + cardW / 2, goal.x),
    );
    return (
      <>
        {LINE.slice(1).map((r, i) => {
          const l = LINE[i];
          const on = lit(l, r);
          return (
            <Wire
              key={`${l}-${r}`}
              from={back ? at(r) : at(l)}
              to={back ? at(l) : at(r)}
              tone={m ? color(m) : undefined}
              active={on}
              arrow={on}
            />
          );
        })}
        {LINE.map((id) => (
          <Device
            key={id}
            kind={id === "t" ? "server" : id === "a" || id === "b" ? "pc" : "router"}
            {...at(id)}
            size={size}
            label={names[id]}
            labelSize={v.pick(18, 14.3)}
            tone={tone(id)}
            lift={id === "t" && s.fresh !== null}
          />
        ))}
        {m ? (
          <Card
            key={m.id}
            x={x}
            y={v.pick(278, 232)}
            w={cardW}
            size={v.pick(18, 13)}
            tone={color(m)}
            rows={[
              { name: ko ? "출발지" : "From", value: m.from },
              { name: ko ? "목적지" : "To", value: m.to },
              { name: ko ? "본문" : "Body", value: words(m.said, ko), mono: false },
            ]}
            from={{ x: at(m.way[0]).x, y: v.pick(278, 232) }}
          />
        ) : null}
        {m && m.fate !== "ok" ? (
          <Cross
            key={`no-${m.id}`}
            x={goal.x + size * 0.46}
            y={goal.y - size * 0.4}
            r={v.pick(12, 8)}
          />
        ) : null}
        <Board
          key="kept"
          x={v.cx}
          y={v.pick(436, 372)}
          size={v.pick(16, 12.5)}
          slots={2}
          title={ko ? "서버가 A 에게 맡아 둔 것" : "What the server keeps for A"}
          cols={[
            { label: ko ? "무엇" : "what", w: v.pick(130, 76) },
            { label: ko ? "값" : "value", w: v.pick(240, 176) },
            { label: ko ? "동안" : "for", w: v.pick(100, 62) },
          ]}
          rows={[
            ...(s.place
              ? [
                  {
                    key: "place",
                    cells: [ko ? "자리" : "place", PLACE, ko ? "10분" : "10 min"],
                    tone: s.fresh === "place" ? ("focus" as const) : undefined,
                  },
                ]
              : []),
            ...(s.allowed
              ? [
                  {
                    key: "allowed",
                    cells: [ko ? "허락" : "allowed", B.split(":")[0], ko ? "5분" : "5 min"],
                    tone:
                      s.fresh === "allowed"
                        ? ("focus" as const)
                        : m?.way[0] === "b"
                          ? ("done" as const)
                          : undefined,
                  },
                ]
              : []),
          ]}
        />
      </>
    );
  },
);

const words = (said: Said, ko: boolean): string =>
  ({
    ask: ko ? "자리 하나 주세요" : "a place, please",
    who: ko ? "401, 누구신가요" : "401, who are you?",
    ask2: ko ? "자리 하나, 이름, 확인값" : "a place, name, check value",
    place: ko ? `당신의 자리는 ${PLACE}` : `yours is ${PLACE}`,
    allow: ko ? "203.0.113.9 를 허락해 주세요" : "please allow 203.0.113.9",
    raw: ko ? "목소리" : "voice",
    wrapped: ko ? `${B} 이 보낸 목소리` : `voice from ${B}`,
    reply: ko ? `${B} 에게 갈 목소리` : `voice for ${B}`,
  })[said];

/** 바이트를 길이로: 목소리 160바이트에 무엇이 얼마나 덧붙나 */
function Sizes({
  sizes,
  v,
  ko,
}: {
  sizes: NonNullable<RelayState["sizes"]>;
  v: StageView;
  ko: boolean;
}) {
  const unit = v.pick(3.6, 1.78);
  const h = v.pick(52, 40);
  const left = v.cx - ((VOICE + EXTRA.note) * unit) / 2;
  const bars: { id: string; y: number; extra: number; name: string; total: string; on: boolean }[] =
    [
      {
        id: "bare",
        y: v.pick(98, 72),
        extra: 0,
        name: ko ? "목소리만" : "voice alone",
        total: "160",
        on: true,
      },
      {
        id: "note",
        y: v.pick(214, 176),
        extra: EXTRA.note,
        name: ko ? "주소까지 적어 싸면" : "wrapped with the address",
        total: "36 + 160 = 196",
        on: sizes.note,
      },
      {
        id: "channel",
        y: v.pick(330, 280),
        extra: EXTRA.channel,
        name: ko ? `번호 ${CHANNEL} 만 적으면` : `with the number ${CHANNEL}`,
        total: "4 + 160 = 164",
        on: sizes.channel,
      },
    ];
  return (
    <>
      {bars.flatMap(({ id, y, extra, name, total, on }) => {
        // 덧붙은 것은 목소리 바로 앞에 4 만큼 띄워 붙인다
        const start = left - 4 + (EXTRA.note - extra) * unit;
        return [
          <Say
            key={`${id}-name`}
            x={left}
            y={y - h / 2 - v.pick(20, 15)}
            text={name}
            size={v.pick(17, 13)}
            anchor="start"
            dim={!on}
          />,
          <Say
            key={`${id}-total`}
            x={left + (VOICE + EXTRA.note) * unit}
            y={y - h / 2 - v.pick(20, 15)}
            text={on ? total : ""}
            size={v.pick(17, 13)}
            anchor="end"
            mono
          />,
          extra ? (
            <Block
              key={`${id}-extra`}
              x={start + (extra * unit) / 2}
              y={y}
              w={extra * unit}
              h={h}
              tone={on ? "focus" : "ghost"}
              label=""
            />
          ) : null,
          <Block
            key={`${id}-voice`}
            x={left + EXTRA.note * unit + (VOICE * unit) / 2}
            y={y}
            w={VOICE * unit}
            h={h}
            size={v.pick(18, 13.5)}
            tone={on ? "active" : "ghost"}
            label={on ? (ko ? "목소리 160바이트" : "160 bytes of voice") : ""}
            mono={false}
          />,
        ];
      })}
      <Pill
        key="sum"
        x={v.cx}
        y={v.pick(450, 388)}
        size={v.pick(17, 12.5)}
        mono={false}
        tone={sizes.second ? "done" : sizes.bound ? "focus" : "idle"}
        text={
          sizes.second
            ? ko
              ? `1초에 ${PER_SECOND}조각: 덧붙는 것 ${(EXTRA.note * PER_SECOND).toLocaleString("en-US")}바이트에서 ${EXTRA.channel * PER_SECOND}바이트로`
              : `${PER_SECOND} pieces a second: ${(EXTRA.note * PER_SECOND).toLocaleString("en-US")} extra bytes become ${EXTRA.channel * PER_SECOND}`
            : sizes.bound
              ? `${CHANNEL} = ${B}`
              : ko
                ? "받을 사람을 어떻게 적을까"
                : "how to say whom it is for"
        }
      />
    </>
  );
}
