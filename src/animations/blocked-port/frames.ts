// 막을 포트 고르기 (NET-017, CASE-712): 루트 포트, 지정 포트를 고르고 남은 포트를 막는다. 역할은 tree.ts 가 셈하고,
// 막은 뒤에 말이 한 번씩만 들리는지는 ring.ts 로 다시 돌려 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { PLAIN, rolesOf, settle, type Costs, type Role, type Views } from "../root-bridge/tree";
import {
  LINKS,
  newNet,
  send,
  tick,
  type Copy,
  type HostId,
  type Link,
  type Port,
  type SwitchId,
} from "../switch-loop/ring";

export type Roles = Partial<Record<Port, Role>>;

/** 가운데 표: 무엇과 무엇을 견주나 */
export interface Compare {
  /** 고르는 스위치, 또는 두 끝이 겨루는 선 */
  about: SwitchId | Link;
  rows: readonly { name: string; cost: string; mac?: number }[];
  /** 나은 줄 */
  pick: number;
}

export interface TreeState {
  costs: Costs;
  /** 여기까지 정해진 포트 */
  roles: Roles;
  /** 이번에 정한 포트 */
  fresh: readonly Port[];
  compare: Compare | null;
  copies: readonly Copy[];
  /** 막힌 포트에서 버려진 사본 */
  dropped: Copy | null;
  hearing: readonly HostId[];
  /** 데이터가 지나가는 길의 선 */
  tree: boolean;
}

export function describe(s: TreeState): string {
  return [
    `cost ${LINKS.map((l) => `${l}=${s.costs[l]}`).join(" ")}`,
    `ports ${
      Object.entries(s.roles)
        .map(([port, role]) => `${port}=${role}`)
        .join(" ") || "undecided"
    }`,
    ...(s.compare
      ? [
          `compares ${s.compare.rows
            .map((r) => `${r.name} ${r.cost}${r.mac ? `.${r.mac}` : ""}`)
            .join(" / ")} picks ${s.compare.pick}`,
        ]
      : []),
    ...(s.copies.length
      ? [`crossing ${s.copies.map((c) => `${c.src}>${c.dst} ${c.from}-${c.to}`).join(", ")}`]
      : []),
    ...(s.dropped ? [`dropped at ${s.dropped.to}`] : []),
    ...(s.hearing.length ? [`heard by ${s.hearing.join(" ")}`] : []),
    ...(s.tree ? ["a tree"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TreeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(costs: Costs) {
    const views: Views = settle(PLAIN, costs);
    const final = rolesOf(PLAIN, costs, views);
    const frames: Frame<TreeState>[] = [];
    const shut = (Object.keys(final) as Port[]).filter((p) => final[p] === "blocked");
    const net = newNet(LINKS, shut);
    let roles: Roles = {};
    let copies: Copy[] = [];
    const show = (next: Partial<TreeState>, ko: string, en: string) =>
      frames.push({
        state: {
          costs,
          roles,
          fresh: [],
          compare: null,
          copies,
          dropped: null,
          hearing: [],
          tree: false,
          ...next,
        },
        caption: say(ko, en),
      });
    return {
      frames,
      views,
      show,
      /** 셈한 역할 가운데 이 포트들을 이번에 밝힌다 */
      decide: (...ports: Port[]) => {
        roles = { ...roles, ...Object.fromEntries(ports.map((p) => [p, final[p]])) };
        return ports;
      },
      speak: (src: HostId, dst: HostId | "all") => {
        copies = send(net, { src, dst }, "q").copies;
      },
      /** 막힌 포트에 닿은 사본은 버려진다 */
      go: () => {
        const lost = copies.find((c) => shut.includes(`${c.to}${c.from}` as Port)) ?? null;
        const turn = tick(net, copies);
        copies = turn.copies;
        return { hearing: turn.heard, dropped: lost };
      },
    };
  }

  const viaOther = say("S2 를 거쳐", "through S2");
  const straight = say("곧장", "straight");

  const even = story({ 12: 4, 13: 4, 23: 4 });
  even.show(
    {},
    "루트는 S1 입니다. 선에는 비용이 있고 빠를수록 작습니다. 여기서는 모두 4 입니다.",
    "S1 is the root. Each cable has a cost, lower for faster ones. Here they are all 4.",
  );
  even.show(
    {
      fresh: even.decide("21", "31"),
      compare: {
        about: 3,
        rows: [
          { name: straight, cost: "4" },
          { name: viaOther, cost: "4 + 4 = 8" },
        ],
        pick: 0,
      },
    },
    "S2 와 S3 은 루트로 가는 가장 싼 포트를 하나씩 고릅니다. 이것이 루트 포트입니다.",
    "S2 and S3 each pick their cheapest port towards the root. That is the root port.",
  );
  even.show(
    {
      fresh: even.decide("12", "13"),
      compare: {
        about: "12",
        rows: [
          { name: "S1", cost: String(even.views[1].cost), mac: PLAIN[1].mac },
          { name: "S2", cost: String(even.views[2].cost), mac: PLAIN[2].mac },
        ],
        pick: 0,
      },
    },
    "다음은 선마다 한쪽 끝을 고릅니다. 루트까지 0 인 S1 쪽이 이깁니다. 이것이 지정 포트입니다.",
    "Next, each cable picks one end. S1's end wins, 0 from the root. It is the designated port.",
  );
  even.show(
    {
      fresh: even.decide("23"),
      compare: {
        about: "23",
        rows: [
          { name: "S2", cost: String(even.views[2].cost), mac: PLAIN[2].mac },
          { name: "S3", cost: String(even.views[3].cost), mac: PLAIN[3].mac },
        ],
        pick: 0,
      },
    },
    "S2 와 S3 사이는 루트까지의 비용이 4 로 같습니다. 번호가 작은 S2 쪽이 지정 포트입니다.",
    "Between S2 and S3 the cost to the root ties at 4. S2 has the smaller ID, so its end wins.",
  );
  even.show(
    { fresh: even.decide("32") },
    "S3 의 포트 하나가 아무것도 못 되고 남았습니다. 이 포트를 막습니다.",
    "One port on S3 is left with no job. That port is blocked.",
  );
  even.speak("a", "all");
  even.show(
    {},
    "A 의 질문을 다시 보내 봅니다. S1 이 사본 둘을 내보냅니다.",
    "Try A's question again. S1 sends out two copies.",
  );
  even.show(
    even.go(),
    "B 와 C 가 한 번씩 듣습니다. S2 는 S3 쪽으로도 하나 내보냅니다.",
    "B and C hear it once each. S2 sends one more towards S3.",
  );
  even.show(
    even.go(),
    "막힌 포트는 받지 않습니다. 사본은 여기서 버려지고 더 돌지 않습니다.",
    "A blocked port takes nothing in. The copy is dropped here and goes no further.",
  );
  even.show(
    { tree: true },
    "모든 스위치에 닿으면서 고리가 없습니다. 이 모양이 이름 그대로 스패닝 트리입니다.",
    "Every switch is reached and there is no ring. That shape is what a spanning tree is.",
  );

  const slow = story({ 12: 4, 13: 19, 23: 4 });
  slow.show(
    {},
    "이번에는 S1 과 S3 사이만 느린 선입니다. 비용이 19 입니다.",
    "This time the cable between S1 and S3 is a slow one. Its cost is 19.",
  );
  slow.show(
    {
      fresh: slow.decide("21", "32"),
      compare: {
        about: 3,
        rows: [
          { name: straight, cost: "19" },
          { name: viaOther, cost: "4 + 4 = 8" },
        ],
        pick: 1,
      },
    },
    "S3 은 곧장 가면 19, S2 를 거치면 8 입니다. 돌아가는 쪽이 루트 포트가 됩니다.",
    "For S3 the straight way costs 19 and the way through S2 costs 8. The detour wins.",
  );
  slow.show(
    {
      fresh: slow.decide("12", "13", "23"),
      compare: {
        about: "23",
        rows: [
          { name: "S2", cost: String(slow.views[2].cost), mac: PLAIN[2].mac },
          { name: "S3", cost: String(slow.views[3].cost), mac: PLAIN[3].mac },
        ],
        pick: 0,
      },
    },
    "선마다 루트에 가까운 쪽이 지정 포트입니다. S1 의 두 포트와 S2 의 S3 쪽 포트입니다.",
    "On each cable the end nearer the root is designated: both of S1's, and S2's towards S3.",
  );
  slow.show(
    { fresh: slow.decide("31") },
    "남은 것은 S3 의 느린 선 쪽 포트입니다. 이번에는 여기를 막습니다.",
    "What is left is S3's port on the slow cable. This time, that one is blocked.",
  );
  slow.show(
    { tree: true },
    "막을 곳을 사람이 고르지 않았습니다. 루트의 자리와 선의 비용이 정했습니다.",
    "Nobody chose which port to block. The root's place and the cable costs decided it.",
  );

  return [
    { label: say("비용이 같으면", "Equal costs"), frames: even.frames },
    { label: say("느린 선이 있으면", "One slow cable"), frames: slow.frames },
  ];
}
