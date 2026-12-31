"use client";

// 답은 서버가 곧장 (NET-022): 파랑은 가는 조각과 물음, 청록은 돌아오는 답과 대답, 주황은 장비가 바꾼 MAC, 보라는 라우터가 적은 줄, 초록은 받은 것과 고르게 나뉜 것, 빨강은 한 서버에 몰린 것이다.
import {
  Block,
  Board,
  Card,
  Device,
  Gauge,
  Pill,
  Wire,
  Zone,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  HOSTS,
  MAC,
  SENT,
  VIP,
  describe,
  macOf,
  scenarios,
  type ArpState,
  type Host,
  type HopState,
  type LoadState,
} from "./frames";

type Node = "client" | "r" | "lb" | "s1";

/** 손님, 라우터, 장비, 서버의 세모꼴. 첫째와 셋째 시나리오가 함께 쓴다 */
function Triangle({
  v,
  ko,
  on,
  tones,
  lift,
  box,
  price = false,
}: {
  v: StageView;
  ko: boolean;
  /** 지나가는 선과 색. 차례는 [어디서, 어디로] */
  on: readonly { from: Node; to: Node; tone: Tone }[];
  tones: Partial<Record<Node, Tone>>;
  lift?: Node;
  /** 두 기계를 두른 네모의 이름표 */
  box: string;
  /** 그 네모가 치러야 할 조건이라고 짚는다 */
  price?: boolean;
}) {
  const at = triangleAt(v);
  const size = v.pick(80, 42);
  const pairs: readonly (readonly [Node, Node])[] = [
    ["client", "r"],
    ["r", "lb"],
    ["lb", "s1"],
    ["r", "s1"],
  ];
  const foot = { x: at.lb.x, y: at.lb.y + v.pick(108, 62) };
  return (
    <>
      <Zone
        key="same"
        x={at.lb.x}
        y={v.pick(264, 140)}
        w={v.pick(212, 150)}
        h={v.pick(446, 244)}
        label={box}
        size={v.pick(16, 12.5)}
        tone={price ? "focus" : "idle"}
        on={price}
      />
      {pairs.map(([a, b]) => {
        const hit = on.find((o) => (o.from === a && o.to === b) || (o.from === b && o.to === a));
        const flip = hit?.from === b;
        const start = a === "lb" ? foot : at[a];
        return (
          <Wire
            key={`${a}-${b}`}
            from={flip ? at[b] : start}
            to={flip ? start : at[b]}
            tone={hit?.tone ?? "idle"}
            active={hit !== undefined}
            arrow={hit !== undefined}
          />
        );
      })}
      <Device
        key="client"
        kind="pc"
        {...at.client}
        size={size}
        label={ko ? "손님" : "customer"}
        labelSize={v.pick(18, 14.3)}
        tone={tones.client ?? "idle"}
      />
      <Device
        key="r"
        kind="router"
        {...at.r}
        size={size}
        label={ko ? "라우터" : "router"}
        sub={`MAC ${MAC.r}`}
        labelSize={v.pick(18, 14.3)}
        tone={tones.r ?? "idle"}
      />
      <Device
        key="lb"
        kind="balancer"
        {...at.lb}
        size={size}
        label={ko ? "분산 장비" : "balancer"}
        sub={`MAC ${MAC.lb}`}
        labelSize={v.pick(18, 14.3)}
        tone={tones.lb ?? "idle"}
        lift={lift === "lb"}
      />
      <Device
        key="s1"
        kind="server"
        {...at.s1}
        size={size}
        label="s1"
        sub={`MAC ${MAC.s1}`}
        labelSize={v.pick(18, 14.3)}
        tone={tones.s1 ?? "idle"}
        lift={lift === "s1"}
      />
    </>
  );
}

const triangleAt = (v: StageView): Record<Node, Point> => ({
  client: { x: v.pick(88, 40), y: v.pick(244, 130) },
  r: { x: v.pick(252, 138), y: v.pick(244, 130) },
  lb: { x: v.pick(500, 308), y: v.pick(114, 66) },
  s1: { x: v.pick(500, 308), y: v.pick(374, 194) },
});

function Hop({ s, v, ko }: { s: HopState; v: StageView; ko: boolean }) {
  const back = s.kind === "answer";
  const tone: Tone = back ? "teal" : "active";
  const on = !s.frame
    ? []
    : back
      ? [
          { from: "s1" as const, to: "r" as const, tone },
          ...(s.at === "home" ? [{ from: "r" as const, to: "client" as const, tone }] : []),
        ]
      : [
          { from: "client" as const, to: "r" as const, tone },
          { from: "r" as const, to: "lb" as const, tone },
          ...(s.at === "s1" ? [{ from: "lb" as const, to: "s1" as const, tone }] : []),
        ];
  const tones: Partial<Record<Node, Tone>> = s.frame
    ? s.at === "home"
      ? { client: "done" }
      : { [s.at]: tone }
    : { lb: "active", s1: "active" };
  return (
    <>
      <Triangle
        v={v}
        ko={ko}
        on={on}
        tones={tones}
        lift={s.changed ? "lb" : undefined}
        box={ko ? `둘 다 ${VIP}` : `both ${VIP}`}
      />
      {s.frame ? (
        <Card
          key="frame"
          x={v.pick(776, v.cx)}
          y={v.pick(262, 372)}
          w={v.pick(284, 262)}
          size={v.pick(18, 13.5)}
          title={back ? (ko ? "답 조각" : "the answer") : ko ? "손님의 조각" : "the segment"}
          tone={s.at === "home" ? "done" : tone}
          rows={[
            {
              name: ko ? "받는 MAC" : "to MAC",
              value: s.at === "home" ? (ko ? "손님의 것" : "the customer's") : s.frame.mac,
              mono: s.at !== "home",
              tone: s.changed ? "focus" : undefined,
            },
            { name: ko ? "보낸 IP" : "from IP", value: s.frame.from },
            { name: ko ? "받는 IP" : "to IP", value: s.frame.to },
          ]}
        />
      ) : null}
    </>
  );
}

function Arp({ s, v, ko }: { s: ArpState; v: StageView; ko: boolean }) {
  const r: Point = { x: v.pick(228, 62), y: v.pick(202, 158) };
  const col = v.pick(650, 262);
  const spot = (id: Host): Point => ({
    x: col,
    y: v.pick(84, 44) + HOSTS.indexOf(id) * v.pick(118, 76),
  });
  const door = (id: Host): Point => ({ x: col - v.pick(92, 62), y: spot(id).y });
  const bus = col + v.pick(74, 42);
  const chip = { w: v.pick(96, 62), h: v.pick(36, 24), size: v.pick(16, 12) };
  const total = Object.values(s.took).reduce((a, b) => a + b, 0);
  const lone = s.known !== null && s.known !== "lb" && total > 0;
  const flow: Tone = lone ? "danger" : "done";
  const text = v.pick(17, 13);
  return (
    <>
      {HOSTS.map((id) => {
        const said = s.answers.includes(id);
        const goes = total > 0 && s.known === id;
        return (
          <Wire
            key={`r-${id}`}
            from={said ? spot(id) : r}
            to={said ? r : spot(id)}
            tone={said ? "teal" : goes ? flow : "active"}
            active={s.asking || said || goes}
            arrow={goes}
          />
        );
      })}
      {total > 0 && s.known === "lb"
        ? HOSTS.slice(1).map((id) => (
            <Wire
              key={`lb-${id}`}
              from={spot("lb")}
              bend={[
                { x: bus, y: spot("lb").y },
                { x: bus, y: spot(id).y },
              ]}
              to={spot(id)}
              tone="done"
              active
              arrow
            />
          ))
        : null}
      <Device
        key="r"
        kind="router"
        {...r}
        size={v.pick(88, 46)}
        label={ko ? "라우터" : "router"}
        labelSize={text}
        tone={s.asking ? "active" : s.known ? "violet" : "idle"}
        lift={s.asking}
      />
      {HOSTS.map((id) => (
        <Device
          key={id}
          kind={id === "lb" ? "balancer" : "server"}
          {...spot(id)}
          size={v.pick(60, 34)}
          label={id === "lb" ? (ko ? "분산 장비" : "balancer") : id}
          labelSize={text}
          tone={
            s.answers.includes(id)
              ? "teal"
              : total > 0 && (s.took[id] || (id === "lb" && s.known === "lb"))
                ? flow
                : "idle"
          }
          dim={s.quiet && id !== "lb" && s.answers.length > 0}
        />
      ))}
      {s.asking
        ? HOSTS.map((id) => (
            <Block
              key={`ask-${id}`}
              {...door(id)}
              {...chip}
              mono={false}
              label={ko ? "누구?" : "who?"}
              tone="active"
              from={r}
              via={[door(id)]}
            />
          ))
        : null}
      {s.answers.map((id, i) => (
        <Block
          key={`say-${id}`}
          {...door(id)}
          {...chip}
          label={`MAC ${MAC[id]}`}
          tone="teal"
          from={spot(id)}
          after={i * 0.4}
        />
      ))}
      {total > 0
        ? HOSTS.slice(1).map((id) => (
            <Pill
              key={`took-${id}`}
              x={col + v.pick(150, 96)}
              y={spot(id).y}
              size={v.pick(17, 12.5)}
              text={ko ? `연결 ${s.took[id] ?? 0}` : `took ${s.took[id] ?? 0}`}
              tone={s.took[id] ? flow : "idle"}
            />
          ))
        : null}
      <Board
        key="known"
        x={v.pick(240, v.cx)}
        y={v.pick(400, 394)}
        size={v.pick(16, 13)}
        slots={1}
        title={ko ? "라우터가 적은 것" : "What the router wrote"}
        cols={[
          { label: "IP", w: v.pick(130, 140) },
          { label: "MAC", w: v.pick(166, 166) },
        ]}
        rows={
          s.known
            ? [{ key: "vip", cells: [VIP, macOf(s.known)], tone: "violet", lift: total === 0 }]
            : []
        }
      />
    </>
  );
}

function Load({ s, v, ko }: { s: LoadState; v: StageView; ko: boolean }) {
  const tone: Tone = "teal";
  const on =
    s.mode === "rewrite"
      ? [
          { from: "s1" as const, to: "lb" as const, tone },
          { from: "lb" as const, to: "r" as const, tone },
          { from: "r" as const, to: "client" as const, tone },
        ]
      : s.mode === "direct"
        ? [
            { from: "s1" as const, to: "r" as const, tone },
            { from: "r" as const, to: "client" as const, tone },
          ]
        : [];
  const bytes = (n: number) =>
    n ? (ko ? `${n.toLocaleString("en-US")}바이트` : `${n.toLocaleString("en-US")} bytes`) : "";
  const x = v.pick(776, v.cx);
  const bars = [
    {
      id: "rewrite" as const,
      name: ko ? "고쳐 넘기기" : "rewriting",
      y: v.pick(236, 356),
      tone: "focus" as const,
    },
    {
      id: "direct" as const,
      name: ko ? "곧장 답하기" : "answering directly",
      y: v.pick(356, 424),
      tone: "done" as const,
    },
  ];
  return (
    <>
      <Triangle
        v={v}
        ko={ko}
        on={on}
        tones={
          s.mode === "rewrite"
            ? { lb: "focus", s1: tone }
            : s.mode === "direct"
              ? { s1: tone, ...(s.done ? { lb: "done" as const, s1: "done" as const } : {}) }
              : {}
        }
        lift={s.mode === "rewrite" ? "lb" : undefined}
        box={ko ? "같은 망" : "one network"}
        price={s.done}
      />
      {bars.map((b) => (
        <Gauge
          key={`bar-${b.id}`}
          x={x}
          y={b.y}
          w={v.pick(290, 330)}
          h={v.pick(26, 17)}
          value={s.sent[b.id] / SENT.rewrite}
          tone={b.tone}
          label={s.sent[b.id] ? `${b.name}: ${bytes(s.sent[b.id])}` : b.name}
          size={v.pick(18, 13)}
        />
      ))}
      <Pill
        key="what"
        x={x}
        y={v.pick(140, 306)}
        size={v.pick(16, 12)}
        text={ko ? "장비가 내보낸 양" : "sent by the balancer"}
        tone="idle"
      />
    </>
  );
}

export default scene(
  { ko: "답은 서버가 곧장 보내기", en: "Servers that answer directly" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "hop" ? (
      <Hop s={s} v={v} ko={ko} />
    ) : s.view === "arp" ? (
      <Arp s={s} v={v} ko={ko} />
    ) : (
      <Load s={s} v={v} ko={ko} />
    ),
);
