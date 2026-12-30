"use client";

// 고리로 이은 스위치 셋의 그림. "스위치 고리" 부터 "RSTP" 까지 같은 자리에 같은 모양으로 그린다.
// 위가 S1, 왼쪽 아래가 S2, 오른쪽 아래가 S3 이고 PC 는 바깥에 하나씩 꽂혀 있다. 고리의 안쪽은 장면마다 다르게 쓴다.
import {
  Block,
  Cross,
  Device,
  Say,
  Wire,
  pillSize,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  HOME,
  HOSTS,
  LINKS,
  SWITCHES,
  endsOf,
  linkOf,
  type Copy,
  type HostId,
  type Link,
  type Side,
  type SwitchId,
} from "./ring";

export function ringPlaces(v: StageView) {
  const sw: Record<SwitchId, Point> = v.pick(
    { 1: { x: 480, y: 172 }, 2: { x: 236, y: 430 }, 3: { x: 724, y: 430 } },
    { 1: { x: 200, y: 114 }, 2: { x: 64, y: 304 }, 3: { x: 336, y: 304 } },
  );
  const pc: Record<HostId, Point> = v.pick(
    { a: { x: 480, y: 70 }, b: { x: 76, y: 430 }, c: { x: 884, y: 430 } },
    { a: { x: 200, y: 34 }, b: { x: 64, y: 398 }, c: { x: 336, y: 398 } },
  );
  const middle: Record<Link, Point> = {
    12: { x: sw[2].x, y: (sw[1].y + sw[2].y) / 2 },
    13: { x: sw[3].x, y: (sw[1].y + sw[3].y) / 2 },
    23: { x: v.cx, y: sw[2].y },
  };
  /** 선이 꺾이는 자리. S2 와 S3 사이는 곧다 */
  const bend = (link: Link): Point[] => (link === "23" ? [] : [{ x: middle[link].x, y: sw[1].y }]);
  /** from 에서 to 로 가는 선의 자리들 */
  const track = (from: SwitchId, to: SwitchId): Point[] => {
    const link = linkOf(from, to);
    const points = [sw[endsOf(link)[0]], ...bend(link), sw[endsOf(link)[1]]];
    return from < to ? points : points.reverse();
  };
  return { sw, pc, middle, bend, track, inside: { x: v.cx, y: (sw[1].y + sw[2].y) / 2 } };
}

/** 선과 스위치와 PC. 선 위를 다니는 것은 이 다음에 그린다 */
export function Ring({
  v,
  links,
  cut = null,
  wish = null,
  lit = [],
  tones = {},
  lifted = [],
  dim = [],
  hosts = HOSTS,
  names = {},
}: {
  v: StageView;
  links: readonly Link[];
  /** 끊긴 선 */
  cut?: Link | null;
  /** 있었으면 하는 선: 점선 */
  wish?: Link | null;
  /** 빛이 지나가는 선: 스위치에서 스위치로, 또는 PC 로 */
  lit?: readonly { from: SwitchId | HostId; to: SwitchId | HostId; tone: Tone; key: string }[];
  tones?: Partial<Record<SwitchId | HostId, Tone>>;
  lifted?: readonly (SwitchId | HostId)[];
  dim?: readonly (SwitchId | HostId)[];
  hosts?: readonly HostId[];
  /** 이름에 덧붙일 말이 있는 스위치 ("S1 루트") */
  names?: Partial<Record<SwitchId, string>>;
}) {
  const at = ringPlaces(v);
  const spot = (n: SwitchId | HostId) => (typeof n === "number" ? at.sw[n] : at.pc[n]);
  return (
    <>
      {LINKS.filter((l) => links.includes(l) || l === cut || l === wish).map((link) => {
        const [one, two] = endsOf(link);
        return (
          <Wire
            key={`link-${link}`}
            from={at.sw[one]}
            to={at.sw[two]}
            bend={at.bend(link)}
            broken={!links.includes(link)}
            tone={link === cut ? "danger" : "idle"}
          />
        );
      })}
      {hosts.map((h) => (
        <Wire key={`link-${h}`} from={at.pc[h]} to={at.sw[HOME[h]]} />
      ))}
      {lit.map(({ from, to, tone, key }) => (
        <Wire
          key={key}
          from={spot(from)}
          to={spot(to)}
          bend={
            typeof from === "number" && typeof to === "number"
              ? at.track(from, to).slice(1, -1)
              : undefined
          }
          tone={tone}
          active
        />
      ))}
      {hosts.map((h) => (
        <Device
          key={h}
          kind="pc"
          {...at.pc[h]}
          size={v.pick(74, 44)}
          label={h === "a" ? undefined : h.toUpperCase()}
          labelSize={v.pick(20, 14)}
          tone={tones[h] ?? "idle"}
          lift={lifted.includes(h)}
          dim={dim.includes(h)}
        />
      ))}
      {/* A 와 S1 은 아래와 옆으로 선이 나가므로 이름을 오른쪽 위에 적는다 */}
      {hosts.includes("a") ? (
        <Say
          key="name-a"
          x={at.pc.a.x + v.pick(48, 30)}
          y={at.pc.a.y}
          text="A"
          size={v.pick(20, 14)}
          anchor="start"
        />
      ) : null}
      <Say
        key="name-1"
        x={at.sw[1].x + v.pick(60, 38)}
        y={at.sw[1].y - v.pick(36, 25)}
        text={names[1] ?? "S1"}
        size={v.pick(20, 14)}
        anchor="start"
      />
      {SWITCHES.map((n) => (
        <Device
          key={`sw-${n}`}
          kind="switch"
          {...at.sw[n]}
          size={v.pick(104, 62)}
          label={n === 1 ? undefined : (names[n] ?? `S${n}`)}
          labelSize={v.pick(20, 14)}
          tone={tones[n] ?? "idle"}
          lift={lifted.includes(n)}
          dim={dim.includes(n)}
        />
      ))}
      {cut ? <Cross key="cut" {...at.middle[cut]} r={v.pick(18, 12)} /> : null}
    </>
  );
}

/** 스위치 사이의 선을 건너는 말 하나 */
export interface Word {
  id: string;
  from: SwitchId;
  to: SwitchId;
  text: string;
  tone: Tone;
  /** 앞 단계에 온 쪽. 거기서부터 이어 간다. 없으면 보낸 스위치에서 나온다 */
  came?: Side;
}

type Hop = Pick<Word, "from" | "to">;

/** 선 위의 자리. 마주 오는 것이 있으면 보낸 쪽에 가까이 선다 */
function onLink(v: StageView, { from, to }: Hop, all: readonly Hop[]): Point {
  const at = ringPlaces(v);
  const link = linkOf(from, to);
  const { x, y } = at.middle[link];
  if (!all.some((o) => o.from === to && o.to === from)) return { x, y };
  return link === "23"
    ? { x: x + Math.sign(at.sw[from].x - x) * v.pick(72, 40), y }
    : { x, y: y + (from === 1 ? -1 : 1) * v.pick(36, 22) };
}

/** 앞 단계의 자리에서 보낸 스위치를 지나 지금 자리까지. 위쪽 두 선은 S1 쪽으로 드나들 때만 모서리를 돈다 */
function wayTo(v: StageView, word: Word, all: readonly Word[]): Point[] {
  const at = ringPlaces(v);
  const { came, from, to } = word;
  const corner = (link: Link) => (from === 1 ? at.bend(link) : []);
  const before = (w: Word): Hop[] =>
    typeof w.came === "number" ? [{ from: w.came, to: w.from }] : [];
  return [
    ...(typeof came === "string" ? [at.pc[came]] : []),
    ...before(word).flatMap((hop) => [
      onLink(v, hop, all.flatMap(before)),
      ...corner(linkOf(hop.from, hop.to)),
    ]),
    at.sw[from],
    ...corner(linkOf(from, to)),
    onLink(v, word, all),
  ];
}

export const wordBox = (v: StageView) => v.pick({ w: 116, h: 42 }, { w: 64, h: 26 });

/** 선 위의 말들. 같은 이름의 말은 선을 따라 다음 자리로 간다 */
export function Words({
  v,
  words,
  lost = null,
  short = 0,
}: {
  v: StageView;
  words: readonly Word[];
  /** 받은 스위치 앞에서 버려진 말 */
  lost?: Word | null;
  /** 버려진 말이 스위치에서 더 떨어져 서는 거리. 포트에 붙은 이름표를 비킨다 */
  short?: number;
}) {
  const at = ringPlaces(v);
  const box = wordBox(v);
  const size = v.pick(18, 12);
  const side = lost?.to === 3 ? -1 : 1;
  const stop = lost && {
    x: at.sw[lost.to].x + side * (v.pick(126, 72) + short),
    y: at.sw[lost.to].y,
  };
  // 버려진 말도 같은 목록에 둔다. 그래야 앞 단계에 건너던 상자가 그대로 스위치 앞까지 간다
  const all = lost ? [...words, lost] : words;
  return (
    <>
      {all.map((word) => {
        const way =
          stop && word === lost
            ? [at.middle[linkOf(word.from, word.to)], stop]
            : wayTo(v, word, words);
        return (
          <Block
            key={word.id}
            {...way.at(-1)!}
            {...box}
            w={Math.max(box.w, pillSize(word.text, size, false).w - size / 2)}
            label={word.text}
            mono={false}
            size={size}
            tone={word === lost ? "danger" : word.tone}
            via={way}
          />
        );
      })}
      {stop ? (
        <Cross
          key="lost"
          x={stop.x + side * (box.w / 2 + v.pick(0, 4))}
          y={stop.y - box.h / 2 - v.pick(2, 4)}
          r={v.pick(15, 10)}
        />
      ) : null}
    </>
  );
}

/** 처음에 S2 로 간 사본은 보라, S3 으로 간 사본은 청록, 한 PC 에게 가는 말은 주황 */
const copyTone = ({ id, dst }: Copy): Tone =>
  dst !== "all" ? "focus" : id.endsWith("2") ? "violet" : "teal";
/** 사본을 선 위의 말로 */
export const asWord = (c: Copy, text: string): Word => ({
  id: c.id,
  from: c.from,
  to: c.to,
  came: c.came,
  tone: copyTone(c),
  text,
});

/** 들은 PC 로 가는 빛 */
export const heardBy = (hosts: readonly HostId[]) =>
  [...new Set(hosts)].map((h) => ({
    from: HOME[h],
    to: h,
    tone: "active" as const,
    key: `lit-${h}`,
  }));
/** 말이 건너는 선의 빛. 이름에 선을 넣어, 다음 선으로 옮겨 갈 때 비스듬히 끌려가지 않고 새로 켜지게 한다 */
export const crossing = (words: readonly Word[]) =>
  words.map(({ id, from, to, tone }) => ({ from, to, tone, key: `lit-${id}-${from}${to}` }));
/** 스위치들을 차례로 지나는 길의 빛 */
export const route = (stops: readonly (SwitchId | HostId)[], tone: Tone = "done") =>
  stops.slice(1).map((to, i) => ({ from: stops[i], to, tone, key: `route-${stops[i]}${to}` }));
