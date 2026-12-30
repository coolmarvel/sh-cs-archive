// 고리로 이은 스위치 셋 (NET-017). 선 하나를 건너는 일을 한 번으로 세고, 그때마다 모든 스위치가 받은 프레임을 처리한다.
// 스위치의 규칙은 receive 하나다: 출발지를 표에 적고, 온 곳을 뺀 나머지로 내보낸다.

export type SwitchId = 1 | 2 | 3;
export type HostId = "a" | "b" | "c";
export type Side = SwitchId | HostId;
export const SWITCHES: readonly SwitchId[] = [1, 2, 3];
export const HOSTS: readonly HostId[] = ["a", "b", "c"];
/** PC 가 꽂힌 스위치 */
export const HOME: Record<HostId, SwitchId> = { a: 1, b: 2, c: 3 };

/** 스위치 사이의 선. 작은 번호를 앞에 적는다 */
export type Link = "12" | "13" | "23";
export const LINKS: readonly Link[] = ["12", "13", "23"];
export const linkOf = (a: SwitchId, b: SwitchId) => (a < b ? `${a}${b}` : `${b}${a}`) as Link;
export const endsOf = (link: Link) => [...link].map(Number) as [SwitchId, SwitchId];

/** 스위치 하나의 포트. "32" 는 S3 의 S2 쪽 포트 */
export type Port = `${SwitchId}${SwitchId}`;
export const portOf = (at: SwitchId, to: SwitchId) => `${at}${to}` as Port;

export interface Parcel {
  src: HostId;
  dst: HostId | "all";
}

/** 스위치 사이의 선을 건너는 프레임 하나. 같은 사본은 id 가 같다 */
export interface Copy extends Parcel {
  id: string;
  from: SwitchId;
  to: SwitchId;
  /** from 에게 온 쪽. 그림이 앞 단계의 자리에서 이어 가는 데 쓴다 */
  came: Side;
}

export interface Net {
  links: readonly Link[];
  /** 데이터를 나르지 않는 포트. 받지도 내보내지도 않는다 */
  shut: readonly Port[];
  /** 스위치마다의 MAC 표: 이 PC 의 말이 온 쪽 */
  tables: Record<SwitchId, Partial<Record<HostId, Side>>>;
}

export const newNet = (links: readonly Link[], shut: readonly Port[] = []): Net => ({
  links,
  shut,
  tables: { 1: {}, 2: {}, 3: {} },
});

/** 스위치 at 이 from 쪽에서 온 프레임을 받아 내보낼 곳들을 고른다 */
export function receive(net: Net, at: SwitchId, from: Side, { src, dst }: Parcel): Side[] {
  const closed = (to: Side) => typeof to === "number" && net.shut.includes(portOf(at, to));
  if (closed(from)) return [];
  net.tables[at][src] = from;
  const others = SWITCHES.filter((s) => s !== at && net.links.includes(linkOf(at, s)));
  const sides: Side[] = [HOSTS.find((h) => HOME[h] === at)!, ...others];
  const out = sides.filter((to) => to !== from && !closed(to));
  const known = dst === "all" ? undefined : net.tables[at][dst];
  return known === undefined ? out : out.filter((to) => to === known);
}

/** 한 번 건너기의 결과: 다음에 선을 건널 사본들과, 말을 들은 PC */
export interface Turn {
  copies: Copy[];
  heard: HostId[];
}

function pass(net: Net, at: SwitchId, from: Side, parcel: Parcel, id: string): Turn {
  const to = receive(net, at, from, parcel);
  const next = to.filter((side) => typeof side === "number");
  return {
    heard: to.filter((side) => typeof side === "string"),
    // 갈라질 때만 이름이 는다. 고리에서는 갈림길이 처음 한 번뿐이다
    copies: next.map((side) => ({
      src: parcel.src,
      dst: parcel.dst,
      from: at,
      to: side,
      came: from,
      id: next.length > 1 ? `${id}${side}` : id,
    })),
  };
}

/** PC 가 새 프레임을 보낸다 */
export const send = (net: Net, parcel: Parcel, id: string): Turn =>
  pass(net, HOME[parcel.src], parcel.src, parcel, id);

/** 선 위의 사본이 모두 건너편에 닿고, 스위치들이 다시 내보낸다 */
export function tick(net: Net, copies: readonly Copy[]): Turn {
  const turns = copies
    .filter((c) => net.links.includes(linkOf(c.from, c.to)))
    .map((c) => pass(net, c.to, c.from, c, c.id));
  return { copies: turns.flatMap((t) => t.copies), heard: turns.flatMap((t) => t.heard) };
}

/** 열린 포트만 지나 src 에서 dst 까지 가는 길. 없으면 null */
export function wayBetween(net: Net, src: HostId, dst: HostId): (SwitchId | HostId)[] | null {
  const seen: SwitchId[][] = [[HOME[src]]];
  for (const way of seen) {
    const at = way.at(-1)!;
    if (at === HOME[dst]) return [src, ...way, dst];
    for (const to of SWITCHES) {
      const open =
        to !== at &&
        net.links.includes(linkOf(at, to)) &&
        !net.shut.includes(portOf(at, to)) &&
        !net.shut.includes(portOf(to, at));
      if (open && !seen.some((w) => w.includes(to))) seen.push([...way, to]);
    }
  }
  return null;
}
