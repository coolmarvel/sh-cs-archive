"use client";

// 바깥에서 보이는 내 주소 묻기 (NET-024): 파랑은 묻는 패킷, 청록은 답, 주황은 방금 적거나 고친 칸, 초록은 A 가 알아낸 주소, 빨강은 쓸모없어진 답이다.
import {
  Block,
  Card,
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
  COOKIE,
  INSIDE,
  SERVER,
  describe,
  hex,
  scenarios,
  type AskState,
  type Row,
} from "./frames";

export default scene(
  { ko: "바깥에서 보이는 내 주소 묻기", en: "Asking for my outside address" },
  { scenarios, describe },
  (s, v, ko) => {
    const last = s.nats.length + 1;
    const y = s.body ? v.pick(100, 66) : v.pick(134, 100);
    const spot = (i: number): Point => ({
      x: v.pick(128, 58) + (v.pick(704, 284) / last) * i,
      y,
    });
    const names = [
      "A",
      ...(s.nats.length === 1
        ? [ko ? "공유기" : "router"]
        : [ko ? "집 공유기" : "home", ko ? "사업자 NAT" : "provider"]),
      ko ? "서버" : "server",
    ];
    // 좁은 화면에 장비가 넷이면 주소가 서로 닿으니 적지 않는다
    const subs =
      s.body || (v.narrow && s.nats.length > 1)
        ? []
        : [INSIDE, ...s.nats, SERVER].map((a) => a.split(":")[0]);
    const answer = s.kind === "answer" || s.body !== null;
    const tone: Tone = answer ? "teal" : "active";
    const busy = (i: number): Tone => {
      if (i !== s.at) return "idle";
      if (i === 0 && s.known) return "done";
      if (i === 0 && s.body?.now) return s.body.veiled ? "done" : "danger";
      if (i === 0 && !s.packet) return "active";
      if (s.changed.length || s.looks || (s.body && !s.body.now)) return "focus";
      return s.packet || s.body ? tone : "idle";
    };
    return (
      <>
        {names.slice(1).map((name, i) => {
          // 묻는 패킷은 오른쪽으로, 답은 왼쪽으로 한 칸씩 간다. A 에 다다르면 온 길이 모두 빛난다
          const moving = s.body ? s.body.now !== null : s.packet !== null;
          const lit =
            moving && (answer ? s.at === 0 || (s.at === i && s.at < last) : s.at === i + 1);
          const [a, b] = [spot(i), spot(i + 1)];
          return (
            <Wire
              key={name}
              from={answer ? b : a}
              to={answer ? a : b}
              tone={tone}
              active={lit}
              arrow={lit}
            />
          );
        })}
        {names.map((name, i) => (
          <Device
            key={`d${i}`}
            kind={i === 0 ? "pc" : i === last ? "server" : "router"}
            {...spot(i)}
            size={v.pick(s.body ? 76 : 88, 46)}
            label={name}
            labelSize={v.pick(18, 14.3)}
            sub={subs[i]}
            tone={busy(i)}
            lift={i === s.at && busy(i) === "focus"}
          />
        ))}
        {s.body ? (
          <Bodies body={s.body} v={v} ko={ko} at={spot} />
        ) : (
          <>
            {s.packet ? (
              <Card
                key={s.kind}
                x={clamp(spot(s.at).x, v.pick(200, 126), v.pick(760, 274))}
                y={v.pick(332, 272)}
                w={v.pick(310, 232)}
                size={v.pick(19, 13.5)}
                tone={s.known ? "done" : tone}
                rows={[
                  {
                    name: ko ? "출발지" : "From",
                    value: s.packet.from,
                    tone: s.changed.includes("from") || s.looks ? "focus" : undefined,
                  },
                  {
                    name: ko ? "목적지" : "To",
                    value: s.packet.to,
                    tone: s.changed.includes("to") ? "focus" : undefined,
                  },
                  {
                    name: ko ? "본문" : "Body",
                    value: s.packet.body ?? (ko ? "내 주소는?" : "my address?"),
                    mono: s.packet.body !== null,
                    tone: s.known ? "done" : s.changed.includes("body") ? "focus" : undefined,
                  },
                ]}
              />
            ) : null}
            <Pill
              key="known"
              x={v.cx}
              y={v.pick(478, 408)}
              size={v.pick(17, 12.5)}
              tone={s.known ? "done" : "idle"}
              text={
                (ko ? "A 가 아는 바깥 주소: " : "A's outside address: ") +
                (s.known ?? (ko ? "모름" : "unknown"))
              }
            />
          </>
        )}
      </>
    );
  },
);

const STAGES = ["read", "passed", "wrote"] as const;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

/** 답의 본문이 서버, 공유기, A 를 지나며 어떻게 되는지. 장비 바로 아래에 한 줄씩 */
function Bodies({
  body,
  v,
  ko,
  at,
}: {
  body: NonNullable<AskState["body"]>;
  v: StageView;
  ko: boolean;
  at: (i: number) => Point;
}) {
  const w = v.pick(176, 106);
  const h = v.pick(46, 36);
  const x = (i: number) => clamp(at(i).x, v.pick(40, 12) + w / 2, v.w - v.pick(40, 12) - w / 2);
  const key = hex(COOKIE);
  const lines: { id: "plain" | "veiled"; name: string; y: number; row: Row | null }[] = [
    {
      id: "plain",
      name: ko ? "주소를 그대로 적으면" : "the address written as is",
      y: v.pick(264, 210),
      row: body.plain,
    },
    {
      id: "veiled",
      name: ko ? "XOR 해서 가려 적으면" : "the address veiled with XOR",
      y: v.pick(382, 318),
      row: body.veiled,
    },
  ];
  const newest = body.veiled ? "veiled" : "plain";
  const sum = () => {
    if (!body.now)
      return ko
        ? "198.51.100.40 이 보이면 192.168.0.10 으로 고친다"
        : "sees 198.51.100.40, writes 192.168.0.10";
    if (body.veiled)
      return body.now === "read"
        ? `${body.veiled.wrote} XOR ${key} = ${body.plain!.wrote}`
        : `${body.plain!.wrote} XOR ${key} = ${body.veiled.wrote}`;
    return body.now === "wrote" ? "198.51.100.40 = c6 33 64 28" : "192.168.0.10 = c0 a8 00 0a";
  };
  return (
    <>
      {lines.flatMap(({ id, name, y, row }) => {
        // 장비의 차례와 같다: A 가 읽은 것, 공유기를 지난 것, 서버가 적은 것
        const cells = [row?.read, row?.passed, row?.wrote];
        const color = (i: number): Tone => {
          if (!cells[i]) return "ghost";
          if (id === "plain") return i < 2 ? "danger" : "teal";
          return i === 0 ? "done" : "teal";
        };
        return [
          ...[1, 0].map((i) => (
            <Wire
              key={`${id}-w${i}`}
              from={{ x: x(i + 1), y }}
              to={{ x: x(i), y }}
              tone={id === "plain" ? "danger" : "teal"}
              active={Boolean(cells[i])}
              arrow={Boolean(cells[i])}
            />
          )),
          <Say
            key={`${id}-name`}
            x={v.cx}
            y={y - v.pick(42, 32)}
            text={name}
            size={v.pick(17, 13)}
            dim={!row}
          />,
          ...cells.map((text, i) => (
            <Block
              key={`${id}-${i}`}
              x={x(i)}
              y={y}
              w={w}
              h={h}
              size={v.pick(17, 12)}
              label={text ?? ""}
              tone={color(i)}
              lift={newest === id && body.now === STAGES[i]}
            />
          )),
        ];
      })}
      <Pill
        key="sum"
        x={v.cx}
        y={v.pick(482, 406)}
        size={v.pick(17, 12.5)}
        mono={body.now !== null}
        text={sum()}
        tone={
          !body.now
            ? "focus"
            : body.veiled
              ? body.now === "read"
                ? "done"
                : "teal"
              : body.now === "wrote"
                ? "teal"
                : "danger"
        }
      />
    </>
  );
}
