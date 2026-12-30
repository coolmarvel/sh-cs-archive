// 루트 뽑기 (NET-017, CASE-711): 저마다 제가 루트라고 알리고, 들은 것 가운데 가장 작은 번호를 따른다. 셈은 tree.ts 가 한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { SWITCHES, type SwitchId } from "../switch-loop/ring";
import type { Note } from "./claim";
import { PLAIN, alone, hear, settle, type Costs, type Ids, type Views } from "./tree";

/** 비용은 이 레슨에서 견주지 않는다. 모두 같다 */
const COSTS: Costs = { 12: 4, 13: 4, 23: 4 };

export interface ElectState {
  ids: Ids;
  /** 저마다 루트라고 아는 스위치 */
  belief: Readonly<Record<SwitchId, SwitchId>>;
  notes: readonly Note[];
  /** 지금 번호를 견주는 스위치 */
  judges: readonly SwitchId[];
  /** 표에서 보는 줄 */
  row: SwitchId | null;
  /** 뽑기가 끝났다 */
  settled: boolean;
}

export function describe(s: ElectState): string {
  return [
    `ids ${SWITCHES.map((n) => `${n}=${s.ids[n].priority}.${s.ids[n].mac}`).join(" ")}`,
    `root ${SWITCHES.map((n) => `${n}:${s.belief[n]}`).join(" ")}`,
    ...(s.notes.length
      ? [`notes ${s.notes.map((n) => `${n.from}-${n.to} says ${n.root}`).join(", ")}`]
      : []),
    ...(s.judges.length ? [`${s.judges.join(" ")} compares`] : []),
    ...(s.row ? [`looks at ${s.row}`] : []),
    ...(s.settled ? ["settled"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ElectState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(start: Views) {
    const frames: Frame<ElectState>[] = [];
    let ids = PLAIN;
    let views = start;
    return {
      frames,
      show: (next: Partial<ElectState>, ko: string, en: string) =>
        frames.push({
          state: {
            ids,
            belief: { 1: views[1].root, 2: views[2].root, 3: views[3].root },
            notes: [],
            judges: [],
            row: null,
            settled: false,
            ...next,
          },
          caption: say(ko, en),
        }),
      /** 스위치마다 지금 아는 루트를 알린다 */
      notes: (pairs: readonly (readonly [SwitchId, SwitchId])[]): Note[] =>
        pairs.map(([from, to]) => ({ from, to, root: views[from].root })),
      /** 처음에 나온 알림만 듣고 정한다 */
      judge: (at: SwitchId) => {
        views = { ...views, [at]: hear(ids, COSTS, start, at) };
      },
      setPriority: (at: SwitchId, priority: number) => {
        ids = { ...ids, [at]: { ...ids[at], priority } };
      },
      settle: () => {
        views = settle(ids, COSTS, views);
      },
      /** 번호가 바뀐 스위치가 제 표를 다시 본다 */
      claim: (at: SwitchId) => {
        views = { ...views, [at]: { root: at, cost: 0, via: null } };
      },
    };
  }

  const first = story(alone());
  first.show(
    {},
    "스위치마다 번호(ID)가 있습니다. 우선순위를 앞에, MAC 주소를 뒤에 붙인 값입니다.",
    "Every switch has an ID: its priority in front, its MAC address behind.",
  );
  first.show(
    {
      notes: first.notes([
        [1, 2],
        [2, 1],
        [1, 3],
        [3, 1],
        [2, 3],
        [3, 2],
      ]),
    },
    "막 켜진 스위치는 저마다 제가 루트라고 알립니다. 이 알림이 BPDU 입니다.",
    "Fresh from power-on, each one announces that it is the root. The announcement is a BPDU.",
  );
  first.judge(2);
  first.show(
    { judges: [2], row: 1 },
    "S2 가 견줍니다. 우선순위는 셋 다 같고, MAC 은 S1 이 가장 작습니다. S1 을 따릅니다.",
    "S2 compares. The priorities are equal and S1's MAC is the smallest, so S2 follows S1.",
  );
  first.judge(3);
  first.show(
    { judges: [3], row: 1 },
    "S3 도 똑같이 견주어 S1 을 따릅니다. 서로 묻지 않아도 답이 같습니다.",
    "S3 compares the same way and follows S1. No vote is needed: the answer is the same.",
  );
  first.judge(1);
  first.show(
    { judges: [1], row: 1 },
    "S1 이 들은 번호는 모두 저보다 큽니다. S1 은 제 주장을 그대로 둡니다. 루트입니다.",
    "Every number S1 hears is larger than its own. S1 keeps its claim: it is the root.",
  );
  first.show(
    {
      notes: first.notes([
        [1, 2],
        [1, 3],
        [2, 3],
      ]),
      settled: true,
    },
    "처음의 스패닝 트리에서는 루트만 2초마다 새 알림을 내고, 나머지는 이어 전합니다.",
    "In the original protocol only the root starts BPDUs, every 2 seconds. The others pass them along.",
  );

  const chosen = story(settle(PLAIN, COSTS));
  chosen.show(
    { settled: true, row: 1 },
    "아무것도 정하지 않으면 MAC 이 가장 작은 스위치가 루트입니다. 어느 것이 될지는 운입니다.",
    "Set nothing and the smallest MAC wins. Which switch that is comes down to luck.",
  );
  chosen.setPriority(3, 4096);
  chosen.show(
    { row: 3 },
    "S3 이 가장 튼튼한 스위치라면, S3 의 우선순위를 4096 으로 낮춥니다.",
    "If S3 is the sturdiest switch, lower S3's priority to 4096.",
  );
  chosen.claim(3);
  chosen.show(
    {
      notes: chosen.notes([
        [3, 1],
        [3, 2],
      ]),
      judges: [3],
    },
    "이제 S3 의 번호가 S1 보다 작습니다. S3 은 제가 루트라고 알립니다.",
    "S3's number is now smaller than S1's. S3 announces that it is the root.",
  );
  chosen.settle();
  chosen.show(
    { judges: [1, 2], row: 3 },
    "S1 과 S2 는 앞 칸부터 견줍니다. 4096 이 더 작으니 MAC 은 보지도 않습니다.",
    "S1 and S2 compare the front part first. 4096 is smaller, so the MACs do not matter.",
  );
  chosen.show(
    {
      notes: chosen.notes([
        [3, 1],
        [3, 2],
        [1, 2],
      ]),
      settled: true,
    },
    "알림은 S3 에서 시작합니다. 루트로 쓸 스위치는 이렇게 사람이 미리 정해 둡니다.",
    "BPDUs now start at S3. This is how people decide in advance which switch is the root.",
  );

  return [
    { label: say("저마다 내가 루트", "Everyone claims it"), frames: first.frames },
    { label: say("우선순위를 낮추면", "Lower a priority"), frames: chosen.frames },
  ];
}
