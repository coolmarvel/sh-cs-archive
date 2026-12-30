// RSTP (NET-017, CASE-714): 기다리는 대신 이웃에게 묻는다. 길은 ring.ts 가 셈하고, 어느 단계에도 열린 고리가 없는지는 시험이 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  LINKS,
  newNet,
  wayBetween,
  type HostId,
  type Link,
  type Port,
  type SwitchId,
} from "../switch-loop/ring";

/** 선이 끊긴 순간의 틈(초)은 어느 선이든 이보다 짧았다. ping 0.002초마다, 세 번씩 (Open vSwitch 3.1.0 셋, 2026-12-30) */
export const UNDER = 0.02;

/** 포트가 하는 일. closed 는 아직 열지 않은 포트다 */
export type Job = "root" | "designated" | "alternate" | "closed";
/** 데이터를 나르지 않는 일 */
export const SHUT: readonly Job[] = ["alternate", "closed"];

export interface Talk {
  from: SwitchId;
  to: SwitchId;
  what: "proposal" | "agreement" | "root2" | "root1";
}

export interface RapidState {
  links: readonly Link[];
  cut: Link | null;
  /** 곧 이을 선 */
  wish: Link | null;
  /** 이름표를 붙인 포트 */
  ports: Partial<Record<Port, Job>>;
  /** 이번에 바뀐 포트 */
  fresh: readonly Port[];
  alone: readonly HostId[];
  way: readonly (SwitchId | HostId)[];
  talk: Talk | null;
  /** 앞 레슨과 견주는 표에 적은 줄. 마지막 줄이 이번 것이다 */
  gaps: readonly ("near" | "far")[];
}

export function describe(s: RapidState): string {
  return [
    `links ${s.links.join(" ")}`,
    ...(s.cut ? [`cut ${s.cut}`] : []),
    ...(s.wish ? [`wish ${s.wish}`] : []),
    Object.entries(s.ports)
      .map(([port, job]) => `${port}=${job}`)
      .join(" "),
    ...(s.talk ? [`${s.talk.from}-${s.talk.to} says ${s.talk.what}`] : []),
    ...(s.alone.length ? [`cut off ${s.alone.join(" ")}`] : []),
    ...(s.way.length ? [`way ${s.way.join("-")}`] : []),
    ...(s.gaps.length ? [`gaps ${s.gaps.join(" ")}`] : []),
  ].join(" | ");
}

export const netOf = ({ links, ports }: Pick<RapidState, "links" | "ports">) =>
  newNet(
    links,
    (Object.keys(ports) as Port[]).filter((p) => SHUT.includes(ports[p]!)),
  );

export function scenarios(locale: Locale): Scenario<RapidState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  /** who 는 A 에게 말을 거는 PC */
  function story(who: HostId, links: readonly Link[], first: RapidState["ports"]) {
    const frames: Frame<RapidState>[] = [];
    let now = { links, ports: first };
    return {
      frames,
      cable: (next: readonly Link[]) => {
        now = { ...now, links: next };
      },
      show: (change: RapidState["ports"], next: Partial<RapidState>, ko: string, en: string) => {
        now = { ...now, ports: { ...now.ports, ...change } };
        const way = wayBetween(netOf(now), who, "a");
        frames.push({
          state: {
            ...now,
            cut: null,
            wish: null,
            fresh: Object.keys(change) as Port[],
            alone: way ? [] : [who],
            way: way ?? [],
            talk: null,
            gaps: [],
            ...next,
          },
          caption: say(ko, en),
        });
      },
    };
  }

  const near = story("c", LINKS, { 31: "root", 32: "alternate" });
  near.show(
    {},
    {},
    "RSTP 는 막은 포트를 예비 포트로 적어 둡니다. 루트로 가는 두 번째 길이라는 뜻입니다.",
    "RSTP keeps the blocked port on file as an alternate: a second way to the root.",
  );
  near.cable(["12", "23"]);
  near.show(
    { 31: "closed" },
    { cut: "13", fresh: [] },
    "S1 과 S3 사이가 끊깁니다. C 는 길을 잃었습니다.",
    "The S1-S3 cable breaks. C has lost its way to A.",
  );
  near.show(
    { 32: "root" },
    { cut: "13" },
    "S3 은 예비 포트를 바로 루트 포트로 올립니다. 옛 길이 끊겼으니 고리가 생길 리 없습니다.",
    "S3 promotes the alternate to root port at once. The old way is gone, so no ring can form.",
  );
  near.show(
    {},
    { cut: "13", gaps: ["near"] },
    "실험에서 끊긴 틈은 0.02초가 안 됐습니다. 앞 레슨의 기다리기로는 31.0초였습니다.",
    "In our test the gap stayed under 0.02 seconds. Waiting it out took 31.0 seconds.",
  );

  const plug = story("c", ["12", "23"], { 32: "root" });
  plug.show(
    {},
    { wish: "13" },
    "S1 과 S3 사이에 새 선을 꽂으려 합니다. 그냥 열어 버리면 고리가 됩니다.",
    "We are about to plug a new cable in between S1 and S3. Just open it, and we have a ring.",
  );
  plug.cable(LINKS);
  plug.show(
    { 13: "closed", 31: "closed" },
    { talk: { from: 1, to: 3, what: "proposal" } },
    "두 끝은 닫힌 채로 시작합니다. S1 이 선을 열어도 되는지 묻습니다. 이것이 제안입니다.",
    "Both ends start closed. S1 asks whether this cable may be opened. That is a proposal.",
  );
  plug.show(
    { 32: "alternate" },
    {},
    "S3 이 보니 루트로 가는 더 가까운 길입니다. 대답하기 전에 S2 쪽 포트부터 닫습니다.",
    "For S3 this is a shorter way to the root. Before it answers, it closes the port to S2.",
  );
  plug.show(
    { 31: "root" },
    { talk: { from: 3, to: 1, what: "agreement" } },
    "이제 고리가 될 곳이 없습니다. S3 은 새 포트를 열고 동의를 보냅니다.",
    "Now there is nowhere for a ring to form. S3 opens the new port and sends its agreement.",
  );
  plug.show(
    { 13: "designated" },
    {},
    "S1 은 동의를 받자마자 엽니다. 실험에서는 선을 꽂고 0.003초 뒤였습니다.",
    "S1 opens its end as soon as the agreement arrives: 0.003 seconds after plugging in, in our test.",
  );

  const far = story("b", ["13", "23"], { 32: "alternate" });
  far.show(
    {},
    { cut: "12", talk: { from: 2, to: 3, what: "root2" } },
    "S1 과 S2 사이가 끊기고 S2 가 제가 루트라고 알립니다. 여기까지는 앞 레슨과 같습니다.",
    "The S1-S2 cable breaks and S2 claims to be the root. So far, just like the last lesson.",
  );
  far.show(
    { 32: "closed" },
    { cut: "12", talk: { from: 3, to: 2, what: "root1" } },
    "S3 은 늘 알려 주던 S2 의 말이니 바로 믿습니다. 그리고 루트는 S1 이라고 제안합니다.",
    "S3 believes it at once, since S2 is its usual source. It proposes S1 as the root.",
  );
  far.show(
    {},
    { cut: "12", talk: { from: 2, to: 3, what: "agreement" } },
    "S2 가 견주어 보니 S1 이 더 낫습니다. 받아들이고 동의를 보냅니다.",
    "S2 compares, finds S1 better, accepts it and sends its agreement.",
  );
  far.show(
    { 32: "designated" },
    { cut: "12" },
    "S3 이 포트를 엽니다. B 의 말이 S3 을 거쳐 갑니다. 50초가 걸리던 일입니다.",
    "S3 opens the port, and B's words go through S3. This is what used to take 50 seconds.",
  );
  far.show(
    {},
    { cut: "12", gaps: ["near", "far"] },
    "0.02초도 끊기지 않았습니다. 시간을 재며 기다리던 일을 이웃에게 묻는 일로 바꾼 덕분입니다.",
    "The gap stayed under 0.02 seconds, because asking the neighbour replaced the clock.",
  );

  return [
    { label: say("예비 포트", "The alternate"), frames: near.frames },
    { label: say("새 선을 꽂으면", "A new cable"), frames: plug.frames },
    { label: say("먼 선이 끊기면", "A far cable"), frames: far.frames },
  ];
}
