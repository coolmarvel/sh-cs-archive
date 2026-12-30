// 스패닝 트리의 셈 (NET-017). 스위치는 이웃에게서 들은 알림(BPDU)과 제 처지만으로 정한다.
//   1. 들은 것 가운데 가장 작은 번호를 루트로 안다 (hear)
//   2. 루트로 가는 가장 나은 알림이 온 포트가 루트 포트다
//   3. 선마다 두 끝의 알림을 견주어 나은 쪽이 지정 포트다. 아무것도 못 된 포트를 막는다 (rolesOf)
import {
  LINKS,
  SWITCHES,
  endsOf,
  linkOf,
  portOf,
  type Link,
  type Port,
  type SwitchId,
} from "../switch-loop/ring";

/** 스위치의 번호(ID): 우선순위를 앞에, MAC 을 뒤에 둔다. 작은 쪽이 낫다 */
export interface BridgeId {
  priority: number;
  /** MAC 의 끝 두 글자. 앞은 모두 02:00:00:00:00 으로 같다 */
  mac: number;
}
export type Ids = Readonly<Record<SwitchId, BridgeId>>;

/** 아무것도 정하지 않으면 우선순위는 32768 이다 */
export const DEFAULT_PRIORITY = 32768;
export const PLAIN: Ids = {
  1: { priority: DEFAULT_PRIORITY, mac: 10 },
  2: { priority: DEFAULT_PRIORITY, mac: 20 },
  3: { priority: DEFAULT_PRIORITY, mac: 30 },
};

/** 알림 한 장의 네 칸. 앞 칸부터 견주어 처음 갈리는 칸의 작은 쪽이 낫다 */
export interface Bpdu {
  root: SwitchId;
  /** 보낸 스위치에서 루트까지의 비용 */
  cost: number;
  from: SwitchId;
  /** 보낸 포트의 번호 */
  port: number;
}

export const compareId = (a: BridgeId, b: BridgeId) => a.priority - b.priority || a.mac - b.mac;
export const compareBpdu = (ids: Ids, a: Bpdu, b: Bpdu) =>
  compareId(ids[a.root], ids[b.root]) ||
  a.cost - b.cost ||
  compareId(ids[a.from], ids[b.from]) ||
  a.port - b.port;

/** 포트 번호: 이웃의 번호가 작은 쪽부터 1, 2 */
const numberOf = (at: SwitchId, to: SwitchId) => SWITCHES.filter((s) => s !== at).indexOf(to) + 1;

/** 꽂힌 선과 그 비용 */
export type Costs = Readonly<Partial<Record<Link, number>>>;

/** 스위치 하나가 아는 것 */
export interface View {
  root: SwitchId;
  cost: number;
  /** 루트 쪽 이웃. 제가 루트면 null */
  via: SwitchId | null;
}
export type Views = Readonly<Record<SwitchId, View>>;

/** 막 켰을 때: 저마다 제가 루트다 */
export const alone = (): Views => ({
  1: { root: 1, cost: 0, via: null },
  2: { root: 2, cost: 0, via: null },
  3: { root: 3, cost: 0, via: null },
});

const neighbors = (at: SwitchId, costs: Costs) =>
  SWITCHES.filter((s) => s !== at && costs[linkOf(at, s)] !== undefined);
const noteOf = (views: Views, from: SwitchId, to: SwitchId): Bpdu => ({
  root: views[from].root,
  cost: views[from].cost,
  from,
  port: numberOf(from, to),
});

/** at 이 이웃의 알림을 모두 듣고 고쳐 적은 것 */
export function hear(ids: Ids, costs: Costs, views: Views, at: SwitchId): View {
  const self: Bpdu = { root: at, cost: 0, from: at, port: 0 };
  let best = self;
  for (const n of neighbors(at, costs)) {
    const note = noteOf(views, n, at);
    const here = { ...note, cost: note.cost + costs[linkOf(at, n)]! };
    if (compareBpdu(ids, here, best) < 0) best = here;
  }
  return best === self
    ? { root: at, cost: 0, via: null }
    : { root: best.root, cost: best.cost, via: best.from };
}

/** 알림을 주고받아 더 바뀌지 않을 때까지 */
export function settle(ids: Ids, costs: Costs, views: Views = alone()): Views {
  const next = {
    1: hear(ids, costs, views, 1),
    2: hear(ids, costs, views, 2),
    3: hear(ids, costs, views, 3),
  };
  return JSON.stringify(next) === JSON.stringify(views) ? next : settle(ids, costs, next);
}

export type Role = "root" | "designated" | "blocked";

/** 자리 잡은 뒤 포트마다의 역할 */
export function rolesOf(ids: Ids, costs: Costs, views: Views): Partial<Record<Port, Role>> {
  const roles: Partial<Record<Port, Role>> = {};
  for (const link of LINKS) {
    if (costs[link] === undefined) continue;
    const [a, b] = endsOf(link);
    const better = compareBpdu(ids, noteOf(views, a, b), noteOf(views, b, a)) < 0 ? a : b;
    const other = better === a ? b : a;
    roles[portOf(better, other)] = "designated";
    roles[portOf(other, better)] = views[other].via === better ? "root" : "blocked";
  }
  return roles;
}
