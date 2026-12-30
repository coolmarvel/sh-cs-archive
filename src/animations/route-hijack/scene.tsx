"use client";

// 남의 주소를 알리면 (NET-020): 초록 구름과 초록 줄은 주인에게 보내는 네트워크, 빨강은 64505 에게 속은 네트워크다. 주황은 거짓 소식이다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Pill,
  Wire,
  scene,
  type Point,
  type StageView,
} from "@/components/stage";
import type { Asn } from "../path-vector/frames";
import {
  LIAR,
  OWNER,
  WATCHED,
  describe,
  fooled,
  scenarios,
  used,
  type HijackState,
  type Watched,
} from "./frames";

const NET = "203.0.113.0/24";
const PAIRS: readonly (readonly [Asn, Asn])[] = [
  [64501, 64502],
  [64502, 64504],
  [64501, 64503],
  [64502, 64505],
  [64503, 64505],
];

function draw(s: HijackState, v: StageView, ko: boolean) {
  const at: Record<Asn, Point> = v.pick(
    {
      64501: { x: 112, y: 248 },
      64502: { x: 430, y: 104 },
      64503: { x: 112, y: 416 },
      64504: { x: 836, y: 104 },
      64505: { x: 430, y: 416 },
    },
    {
      64501: { x: 44, y: 150 },
      64502: { x: 214, y: 50 },
      64503: { x: 44, y: 262 },
      64504: { x: 352, y: 50 },
      64505: { x: 214, y: 262 },
    },
  );
  const size = v.pick(80, 44);
  const foot = (n: Asn): Point => ({ x: at[n].x, y: at[n].y + v.pick(70, 44) });
  /** 두 네트워크를 잇는 선이 지나는 자리들. 앞의 것이 위나 왼쪽이다 */
  const dots = (a: Asn, b: Asn): Point[] => {
    const [p, q] = a < b ? [a, b] : [b, a];
    const line =
      p === 64501 && q === 64502
        ? [at[p], { x: at[p].x, y: at[q].y }, at[q]]
        : at[p].x === at[q].x
          ? [foot(p), at[q]]
          : [at[p], at[q]];
    return a < b ? line : line.reverse();
  };
  const mid = (a: Asn, b: Asn): Point => {
    const line = dots(a, b);
    const p = line[line.length - 2];
    const q = line[line.length - 1];
    // 화살촉이 가리지 않게 떠난 쪽에 조금 가깝게 둔다
    return { x: p.x + (q.x - p.x) * 0.45, y: p.y + (q.y - p.y) * 0.45 };
  };
  const crossed = (a: Asn, b: Asn) =>
    s.packets.find((w) =>
      w.some((n, i) => (n === a && w[i + 1] === b) || (n === b && w[i + 1] === a)),
    );
  /** 소식이 쉬는 자리. 좁은 화면의 세로줄에서는 확인표 밑으로 내린다 */
  const spot = (to: Asn): Point => {
    const p = mid(LIAR, to);
    return to === 64502 ? { x: p.x, y: v.pick(p.y, 212) } : p;
  };
  const box = { w: v.pick(124, 88), h: v.pick(56, 38), size: v.pick(20, 13.5) };
  const text = v.pick(16, 12.5);
  const word = (n: Asn) => {
    if (n === 64501) return ko ? "64501 나" : "64501 me";
    if (n === OWNER) return ko ? "64504 주인" : "64504 owner";
    return String(n);
  };
  const wide = s.half ? v.pick([74, 190, 136], [58, 146, 104]) : v.pick([74, 206], [58, 160]);
  return (
    <>
      {PAIRS.map(([a, b]) => {
        const lie = b === LIAR && s.news.some((m) => m.to === a);
        const refused = s.news.some((m) => m.refused);
        const packet = crossed(a, b);
        const back = lie || (packet && packet.indexOf(a) > packet.indexOf(b));
        const line = back ? dots(b, a) : dots(a, b);
        return (
          <Wire
            key={`${a}-${b}`}
            from={line[0]}
            to={line[line.length - 1]}
            bend={line.slice(1, -1)}
            tone={lie && !refused ? "focus" : lie || packet?.includes(LIAR) ? "danger" : "done"}
            active={lie || Boolean(packet)}
            arrow={lie || Boolean(packet)}
          />
        );
      })}
      {([64501, 64502, 64503, 64504, 64505] as const).map((n) => (
        <Device
          key={n}
          kind="cloud"
          {...at[n]}
          size={size}
          label={word(n)}
          labelSize={v.pick(18, 12)}
          tone={n === OWNER || n === LIAR ? "idle" : fooled(s.heard, n) ? "danger" : "done"}
          lift={s.look.includes(n as Watched)}
        />
      ))}
      <Pill
        key="net"
        x={v.pick(836, 328)}
        y={v.pick(196, 108)}
        size={v.pick(17, 12)}
        mono
        text={NET}
        tone="teal"
      />
      <Board
        key="tables"
        x={v.pick(724, 200)}
        y={v.pick(352, 382)}
        size={text}
        slots={3}
        cols={[
          { label: ko ? "번호" : "number", w: wide[0] },
          { label: ko ? "/24 로 가는 길" : "way to the /24", w: wide[1] },
          ...(s.half ? [{ label: ko ? "/25 로 가는 길" : "way to the /25", w: wide[2] }] : []),
        ]}
        rows={WATCHED.map((n) => ({
          key: String(n),
          cells: [
            String(n),
            (used(s.heard, n, 24) ?? []).join(" "),
            ...(s.half ? [(used(s.heard, n, 25) ?? []).join(" ")] : []),
          ],
          tone: fooled(s.heard, n) ? ("danger" as const) : ("done" as const),
          lift: s.look.includes(n),
        }))}
        mono
      />
      {s.roa ? (
        <Card
          key="roa"
          x={v.pick(260, 137)}
          y={v.pick(260, 140)}
          w={v.pick(190, 132)}
          size={v.pick(17, 12)}
          title={ko ? "확인표" : "signed table"}
          rows={[
            { value: NET, mono: true },
            { value: ko ? "주인 64504" : "owner 64504", mono: false },
            { value: ko ? "길어도 /24 까지" : "up to /24", mono: false },
          ]}
          tone="violet"
        />
      ) : null}
      {s.news.map((m) => (
        <Block
          key={`news-${m.to}-${m.bits}-${m.path.length}`}
          {...spot(m.to)}
          {...box}
          label={`/${m.bits}`}
          sub={m.path.join(" ")}
          tone={m.refused ? "danger" : "focus"}
          from={at[LIAR]}
        />
      ))}
      {s.news
        .filter((m) => m.refused)
        .map((m) => {
          const c = spot(m.to);
          return (
            <Cross key={`no-${m.to}`} x={c.x + box.w / 2} y={c.y - box.h / 2} r={v.pick(13, 9)} />
          );
        })}
      {s.packets.map((way) => {
        const legs = way.slice(1).map((n, i) => [way[i], n] as const);
        const last = legs[legs.length - 1];
        return (
          <Block
            key={`packet-${way.join("")}`}
            {...mid(...last)}
            w={v.pick(88, 50)}
            h={v.pick(36, 26)}
            size={v.pick(18, 12)}
            mono={false}
            label={ko ? "패킷" : "packet"}
            tone={way.includes(LIAR) ? "danger" : "active"}
            from={at[way[0]]}
            via={[...legs.slice(0, -1).flatMap(([a, b]) => dots(a, b)), mid(...last)]}
          />
        );
      })}
    </>
  );
}

export default scene(
  { ko: "남의 주소를 알리면", en: "Announcing someone else's address" },
  { scenarios, describe },
  draw,
);
